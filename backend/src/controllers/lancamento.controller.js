const { randomUUID } = require('crypto');
const LancamentoModel = require('../models/lancamento.model');
const CartaoModel     = require('../models/cartao.model');
const CategoriaModel  = require('../models/categoria.model');

const TAXA_JUROS_PADRAO = 2.99; // % a.m. — Tabela Price
const TIPOS_VALIDOS     = ['ENTRADA', 'SAIDA_FIXA', 'SAIDA_VARIAVEL'];
const MEIOS_VALIDOS     = ['DINHEIRO', 'DEBITO', 'CREDITO', 'PIX', 'BOLETO', 'TRANSFERENCIA'];

// Valida o corpo de criar/atualizar. Retorna a mensagem do erro ou null.
// `parcial` = atualização (tipo não é editável; data passa a ser obrigatória).
async function validarLancamento(dados, id_user, { parcial = false } = {}) {
  const valor = Number(dados.valor);
  if (dados.valor === undefined || dados.valor === '' || !Number.isFinite(valor) || valor <= 0) {
    return 'Informe um valor maior que zero';
  }

  if (!parcial) {
    if (!dados.tipo)                         return 'Informe o tipo do lançamento';
    if (!TIPOS_VALIDOS.includes(dados.tipo)) return `Tipo inválido. Use: ${TIPOS_VALIDOS.join(', ')}`;
  }

  if (dados.data_lancamento !== undefined && dados.data_lancamento !== null) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dados.data_lancamento)) || isNaN(Date.parse(dados.data_lancamento))) {
      return 'Data inválida (use AAAA-MM-DD)';
    }
  } else if (parcial) {
    return 'Informe a data';
  }

  if (dados.meio_pagamento && !MEIOS_VALIDOS.includes(dados.meio_pagamento)) {
    return `Meio de pagamento inválido. Use: ${MEIOS_VALIDOS.join(', ')}`;
  }

  // id_categoria é NOT NULL na tabela e precisa ser do próprio usuário
  const idCat = Number(dados.id_categoria);
  if (dados.id_categoria === undefined || dados.id_categoria === null || dados.id_categoria === '') {
    return 'Selecione uma categoria';
  }
  if (!Number.isInteger(idCat) || idCat <= 0)                   return 'Categoria inválida';
  if (!(await CategoriaModel.pertenceAoUsuario(idCat, id_user))) return 'Categoria não encontrada';

  return null;
}

// Erros do Postgres que na verdade são dados inválidos do cliente → 400 em vez de 500
function erroDeDados(err) {
  switch (err.code) {
    case '23502': return 'Campo obrigatório ausente';          // not_null_violation
    case '23503': return 'Referência inválida (categoria, conta ou cartão inexistente)'; // foreign_key_violation
    case '23514': return 'Valor fora do permitido';            // check_violation (valor > 0)
    case '22P02': return 'Formato de dado inválido';           // invalid_text_representation
    case '22007':
    case '22008': return 'Data inválida';                      // invalid_datetime_format
    default:      return null;
  }
}

// Tabela Price: PMT = PV * i / (1 - (1+i)^-n)
function calcularPMT(valor, taxaMensal, parcelas) {
  if (taxaMensal === 0) return Math.round((valor / parcelas) * 100) / 100;
  const i   = taxaMensal / 100;
  const pmt = valor * (i * Math.pow(1 + i, parcelas)) / (Math.pow(1 + i, parcelas) - 1);
  return Math.round(pmt * 100) / 100;
}

async function criar(req, res) {
  try {
    const dados    = { ...req.body };
    dados.id_user  = req.user.id_user;

    const erro = await validarLancamento(dados, dados.id_user);
    if (erro) return res.status(400).json({ erro });

    const totalParcelas = parseInt(dados.total_parcelas) || 1;
    const ehParcelado   = totalParcelas > 1 && dados.meio_pagamento === 'CREDITO' && dados.id_cartao;

    if (!ehParcelado) {
      const { rows } = await LancamentoModel.criarLancamento(dados);
      return res.status(201).json(rows[0]);
    }

    const { rows: cartaoRows } = await CartaoModel.buscarPorId(dados.id_cartao, dados.id_user);
    if (!cartaoRows.length) {
      return res.status(400).json({ erro: 'Cartão não encontrado' });
    }

    const taxaMensal = dados.tem_juros ? TAXA_JUROS_PADRAO : 0;
    const pmt        = calcularPMT(parseFloat(dados.valor), taxaMensal, totalParcelas);
    const grupoId    = randomUUID();

    // Determina o mês inicial com base no fechamento da fatura
    // Se hoje já passou do dia de fechamento → fatura fechada → começa no próximo mês
    const rawFechamento  = cartaoRows[0].data_fechamento;
    const diaFechamento  = new Date(
      typeof rawFechamento === 'string' ? rawFechamento + 'T12:00:00' : rawFechamento
    ).getDate();
    const hoje = new Date();
    let mesInicio = hoje.getMonth();
    let anoInicio = hoje.getFullYear();
    if (hoje.getDate() > diaFechamento) {
      mesInicio++;
      if (mesInicio > 11) { mesInicio = 0; anoInicio++; }
    }

    const lista = [];
    for (let i = 0; i < totalParcelas; i++) {
      const d = new Date(anoInicio, mesInicio + i, 1);
      lista.push({
        ...dados,
        valor:           pmt,
        data_lancamento: d.toISOString().split('T')[0],
        grupo_parcelas:  grupoId,
        parcela_atual:   i + 1,
        total_parcelas:  totalParcelas,
      });
    }

    const { rows } = await LancamentoModel.criarLote(lista);
    res.status(201).json(rows);
  } catch (err) {
    const msg = erroDeDados(err);
    if (msg) return res.status(400).json({ erro: msg });
    console.error('Erro ao criar lançamento:', err);
    res.status(500).json({ erro: 'Erro interno ao criar lançamento' });
  }
}

async function listar(req, res) {
  try {
    const id_user  = req.user.id_user;
    const { tipo } = req.query;

    const { rows } = await LancamentoModel.listarLancamentos({ tipo, id_user });
    res.json(rows);
  } catch (err) {
    console.error('Erro ao listar lançamentos:', err);
    res.status(500).json({ erro: 'Erro interno ao listar lançamentos' });
  }
}

async function deletar(req, res) {
  try {
    const { id }           = req.params;
    const id_user          = req.user.id_user;
    const { subsequentes } = req.query;

    if (subsequentes === 'true') {
      const { rows } = await LancamentoModel.deletarSubsequentes(id, id_user);
      if (!rows.length) return res.status(404).json({ erro: 'Lançamento não encontrado' });
      return res.json({ mensagem: `${rows.length} parcela(s) removida(s)`, lancamentos: rows });
    }

    const { rows } = await LancamentoModel.deletarLancamento(id, id_user);
    if (rows.length === 0) return res.status(404).json({ erro: 'Lançamento não encontrado' });
    res.json({ mensagem: 'Lançamento removido com sucesso', lancamento: rows[0] });
  } catch (err) {
    console.error('Erro ao deletar lançamento:', err);
    res.status(500).json({ erro: 'Erro interno ao deletar lançamento' });
  }
}

async function atualizar(req, res) {
  try {
    const { id }    = req.params;
    const id_user   = req.user.id_user;
    const { grupo } = req.query;

    const erro = await validarLancamento(req.body, id_user, { parcial: true });
    if (erro) return res.status(400).json({ erro });

    if (grupo === 'true') {
      const { rows } = await LancamentoModel.atualizarGrupo(id, id_user, req.body);
      if (!rows.length) return res.status(404).json({ erro: 'Lançamento não encontrado' });
      return res.json(rows);
    }

    const { rows } = await LancamentoModel.atualizarLancamento(id, id_user, req.body);
    if (!rows.length) return res.status(404).json({ erro: 'Lançamento não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    const msg = erroDeDados(err);
    if (msg) return res.status(400).json({ erro: msg });
    console.error('Erro ao atualizar lançamento:', err);
    res.status(500).json({ erro: 'Erro interno ao atualizar lançamento' });
  }
}

module.exports = { criar, listar, atualizar, deletar };
