const CategoriaModel = require('../models/categoria.model');

const TIPOS_VALIDOS = ['ENTRADA', 'SAIDA_FIXA', 'SAIDA_VARIAVEL'];

// Todas as rotas passam pelo autenticar — o usuário vem do token, nunca do body/query
async function criar(req, res) {
  try {
    const id_user = req.user.id_user;
    const { nome, tipo } = req.body;

    if (!nome?.trim() || !tipo) {
      return res.status(400).json({ erro: 'Dados obrigatórios: nome, tipo' });
    }
    if (!TIPOS_VALIDOS.includes(tipo)) {
      return res.status(400).json({ erro: `Tipo inválido. Use: ${TIPOS_VALIDOS.join(', ')}` });
    }

    const { rows } = await CategoriaModel.criar({ nome: nome.trim(), tipo, id_user });
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Erro ao criar categoria:', err);
    res.status(500).json({ erro: 'Erro interno ao criar categoria' });
  }
}

async function listar(req, res) {
  try {
    const { tipo } = req.query;
    const { rows } = await CategoriaModel.listar({ tipo, id_user: req.user.id_user });
    res.json(rows);
  } catch (err) {
    console.error('Erro ao listar categorias:', err);
    res.status(500).json({ erro: 'Erro interno ao listar categorias' });
  }
}

async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { nome, tipo } = req.body;

    if (!nome?.trim() || !tipo) {
      return res.status(400).json({ erro: 'Dados obrigatórios: nome, tipo' });
    }
    if (!TIPOS_VALIDOS.includes(tipo)) {
      return res.status(400).json({ erro: `Tipo inválido. Use: ${TIPOS_VALIDOS.join(', ')}` });
    }

    const { rows } = await CategoriaModel.atualizar(id, req.user.id_user, { nome: nome.trim(), tipo });
    if (!rows.length) return res.status(404).json({ erro: 'Categoria não encontrada' });
    res.json({ mensagem: 'Atualizado com sucesso' });
  } catch (err) {
    console.error('Erro ao atualizar categoria:', err);
    res.status(500).json({ erro: 'Erro interno ao atualizar categoria' });
  }
}

async function remover(req, res) {
  try {
    const { id } = req.params;
    const { rows } = await CategoriaModel.remover(id, req.user.id_user);
    if (!rows.length) return res.status(404).json({ erro: 'Categoria não encontrada' });
    res.json({ mensagem: 'Removido com sucesso' });
  } catch (err) {
    // 23503 = lançamentos ainda apontam para esta categoria
    if (err.code === '23503') {
      return res.status(400).json({ erro: 'Categoria em uso por lançamentos — não pode ser removida' });
    }
    console.error('Erro ao remover categoria:', err);
    res.status(500).json({ erro: 'Erro interno ao remover categoria' });
  }
}

module.exports = { criar, listar, atualizar, remover };
