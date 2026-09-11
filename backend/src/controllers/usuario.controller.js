const usuarioModel   = require('../models/usuario.model');
const CategoriaModel = require('../models/categoria.model');
const db = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'financas_secret_key';
const JWT_EXPIRES = '8h';

// Criar
async function criar(req, res) {
  try {
    const { nome, cpf, email, data_nascimento, password } = req.body;

    if (!nome || !cpf || !email || !data_nascimento || !password) {
      return res.status(400).json({ mensagem: "Todos os campos são obrigatórios" });
    }

    const cpfExiste = await db.query(
      "SELECT id_pessoa FROM pessoa WHERE cpf = $1", [cpf]
    );

    if (cpfExiste.rows.length > 0) {
      return res.status(400).json({ mensagem: "CPF já cadastrado" });
    }

    const senhaHash = await bcrypt.hash(password, 10);

    // pessoa + usuário + categorias padrão em uma transação:
    // ou o usuário nasce completo, ou nada é gravado
    const client = await db.connect();
    let usuario;
    try {
      await client.query('BEGIN');

      const pessoa = await client.query(
        `INSERT INTO pessoa (nome, cpf, email, data_nascimento)
         VALUES ($1,$2,$3,$4) RETURNING id_pessoa`,
        [nome, cpf, email, data_nascimento]
      );
      const id_pessoa = pessoa.rows[0].id_pessoa;

      const { rows } = await client.query(
        `INSERT INTO usuario (id_pessoa, password)
         VALUES ($1,$2) RETURNING *`,
        [id_pessoa, senhaHash]
      );
      usuario = rows[0];

      await CategoriaModel.criarPadrao(usuario.id_user, client);

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    // nunca devolver o hash da senha
    const { password: _senha, ...usuarioSemSenha } = usuario;
    res.status(201).json({
      mensagem: "Usuário criado com sucesso",
      usuario: usuarioSemSenha
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: erro.message });
  }
}

// Listar
async function listar(req, res) {
  try {
    const resultado = await usuarioModel.listar();
    res.json(resultado.rows);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
}

// Buscar por ID
async function buscarPorId(req, res) {
  try {
    const { id } = req.params;
    const resultado = await usuarioModel.buscarPorId(id);

    if (resultado.rows.length === 0) {
      return res.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    res.json(resultado.rows[0]);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
}

// Atualizar senha
async function atualizar(req, res) {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ mensagem: "Password é obrigatório" });
    }

    const resultado = await usuarioModel.atualizar(id, req.body);

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    res.json(resultado.rows[0]);
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
}

// Remover
async function remover(req, res) {
  try {
    const { id } = req.params;
    const resultado = await usuarioModel.remover(id);

    if (resultado.rowCount === 0) {
      return res.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    res.json({ mensagem: "Usuário removido com sucesso" });
  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
}

// Login — gera JWT com id_user, nome e email
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensagem: "Email e senha são obrigatórios" });
    }

    const resultado = await db.query(`
      SELECT
        u.id_user,
        u.password,
        p.nome,
        p.email
      FROM usuario u
      JOIN pessoa p ON p.id_pessoa = u.id_pessoa
      WHERE p.email = $1
    `, [email]);

    if (resultado.rows.length === 0) {
      return res.status(401).json({ mensagem: "Usuário não encontrado" });
    }

    const usuario = resultado.rows[0];
    const senhaCorreta = await bcrypt.compare(password, usuario.password);

    if (!senhaCorreta) {
      return res.status(401).json({ mensagem: "Senha incorreta" });
    }

    // Gera o token com os dados do usuário
    const token = jwt.sign(
      {
        id_user: usuario.id_user,
        nome:    usuario.nome,
        email:   usuario.email,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: {
        id:    usuario.id_user,
        nome:  usuario.nome,
        email: usuario.email,
      }
    });

  } catch (erro) {
    res.status(500).json({ erro: erro.message });
  }
}

async function alterarNome(req, res) {
  try {
    const id_user = req.user.id_user;
    const { nome } = req.body;
    if (!nome?.trim()) return res.status(400).json({ erro: 'Nome obrigatório' });
    const { rows } = await usuarioModel.atualizarNome(id_user, nome.trim());
    res.json({ nome: rows[0].nome });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function alterarEmail(req, res) {
  try {
    const id_user = req.user.id_user;
    const { email } = req.body;
    if (!email?.trim()) return res.status(400).json({ erro: 'Email obrigatório' });
    const existe = await db.query(
      `SELECT id_pessoa FROM pessoa
       WHERE email = $1
         AND id_pessoa != (SELECT id_pessoa FROM usuario WHERE id_user = $2)`,
      [email.trim(), id_user]
    );
    if (existe.rows.length > 0) return res.status(400).json({ erro: 'Email já cadastrado por outro usuário' });
    const { rows } = await usuarioModel.atualizarEmail(id_user, email.trim());
    res.json({ email: rows[0].email });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

function senhaForte(senha) {
  if (senha.length < 9 || senha.length > 15) return false;
  if (!/[a-z]/.test(senha)) return false;
  if (!/[A-Z]/.test(senha)) return false;
  if (!/[0-9]/.test(senha) && !/[^A-Za-z0-9]/.test(senha)) return false;
  return true;
}

async function alterarSenha(req, res) {
  try {
    const id_user = req.user.id_user;
    const { senhaAtual, novaSenha } = req.body;
    if (!senhaAtual || !novaSenha) return res.status(400).json({ erro: 'Todos os campos são obrigatórios' });
    if (!senhaForte(novaSenha)) {
      return res.status(400).json({
        erro: 'A nova senha deve ter de 9 a 15 caracteres, com letras maiúsculas e minúsculas, e números ou caracteres especiais'
      });
    }

    const { rows } = await db.query('SELECT password FROM usuario WHERE id_user = $1', [id_user]);
    if (!rows.length) return res.status(404).json({ erro: 'Usuário não encontrado' });

    const correta = await bcrypt.compare(senhaAtual, rows[0].password);
    if (!correta) return res.status(401).json({ erro: 'Senha atual incorreta' });

    const hash = await bcrypt.hash(novaSenha, 10);
    await usuarioModel.atualizarSenha(id_user, hash);
    res.json({ mensagem: 'Senha alterada com sucesso' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

async function verificarSenha(req, res) {
  try {
    const id_user     = req.user.id_user;
    const { password } = req.body;
    if (!password) return res.status(400).json({ erro: 'Senha obrigatória' });

    const { rows } = await db.query('SELECT password FROM usuario WHERE id_user = $1', [id_user]);
    if (!rows.length) return res.status(404).json({ erro: 'Usuário não encontrado' });

    const correta = await bcrypt.compare(password, rows[0].password);
    if (!correta) return res.status(401).json({ erro: 'Senha incorreta' });

    res.json({ valido: true });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
}

module.exports = { criar, listar, buscarPorId, atualizar, remover, login, verificarSenha, alterarNome, alterarEmail, alterarSenha };