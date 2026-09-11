const db = require('../config/database');

// Categorias criadas para todo usuário novo (ver usuario.controller.criar).
// Mesma lista do backend/seed.sql — manter os dois em sincronia.
const CATEGORIAS_PADRAO = {
  ENTRADA:        ['Salário', 'Freelance', 'Dividendos', 'Aluguel recebido', 'Rendimento', 'Outros (entrada)'],
  SAIDA_FIXA:     ['Luz', 'Água', 'Internet', 'Aluguel', 'Supermercado', 'Matrícula', 'Plano de saúde', 'Combustível', 'Outros (fixo)'],
  SAIDA_VARIAVEL: ['Lazer', 'Restaurante', 'Roupas', 'Viagem', 'Farmácia', 'Beleza', 'Delivery', 'Assinatura', 'Presente', 'Outros (variável)'],
};

function criar(dados) {
  return db.query(
    `INSERT INTO categoria (nome, tipo, id_user)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [dados.nome, dados.tipo, dados.id_user]
  );
}

// Insere as categorias padrão para um usuário. Aceita um client de transação
// (usado no cadastro) ou usa o pool. Ignora as que já existirem.
function criarPadrao(id_user, client = db) {
  const valores = [];
  const params  = [id_user];
  for (const [tipo, nomes] of Object.entries(CATEGORIAS_PADRAO)) {
    for (const nome of nomes) {
      params.push(nome, tipo);
      // casts explícitos: parâmetros dentro de VALUES viram text sem eles
      valores.push(`($1::int, $${params.length - 1}::varchar, $${params.length}::varchar)`);
    }
  }
  return client.query(
    `INSERT INTO categoria (id_user, nome, tipo)
     SELECT v.id_user, v.nome, v.tipo
     FROM (VALUES ${valores.join(', ')}) AS v(id_user, nome, tipo)
     WHERE NOT EXISTS (
       SELECT 1 FROM categoria c
       WHERE c.id_user = v.id_user AND c.nome = v.nome AND c.tipo = v.tipo
     )
     RETURNING *`,
    params
  );
}

// Lista as categorias do usuário, com filtro opcional por tipo
function listar({ tipo, id_user }) {
  const params = [id_user];
  let where    = 'WHERE id_user = $1';

  if (tipo) {
    params.push(tipo);
    where += ` AND tipo = $${params.length}`;
  }

  return db.query(
    `SELECT * FROM categoria ${where} ORDER BY nome ASC`,
    params
  );
}

// true se a categoria existe e pertence ao usuário
async function pertenceAoUsuario(id_categoria, id_user) {
  const { rows } = await db.query(
    `SELECT 1 FROM categoria WHERE id_categoria = $1 AND id_user = $2`,
    [id_categoria, id_user]
  );
  return rows.length > 0;
}

function atualizar(id, id_user, dados) {
  return db.query(
    `UPDATE categoria
     SET nome = $1, tipo = $2
     WHERE id_categoria = $3 AND id_user = $4
     RETURNING *`,
    [dados.nome, dados.tipo, id, id_user]
  );
}

function remover(id, id_user) {
  return db.query(
    `DELETE FROM categoria WHERE id_categoria = $1 AND id_user = $2
     RETURNING *`,
    [id, id_user]
  );
}

module.exports = { CATEGORIAS_PADRAO, criar, criarPadrao, listar, pertenceAoUsuario, atualizar, remover };
