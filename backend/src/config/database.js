require('dotenv').config();
const { Pool, types } = require('pg');

// Colunas DATE voltam como texto "AAAA-MM-DD" em vez de Date JS.
// O pg converteria para meia-noite no fuso do servidor; no Render (UTC)
// isso chegava no navegador brasileiro como o dia anterior às 21h.
types.setTypeParser(types.builtins.DATE, (v) => v);

// Em produção (Render) a conexão vem inteira em DATABASE_URL e exige SSL.
// Localmente continua com as variáveis DB_* do .env.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      port: process.env.DB_PORT,
    });

pool.on('connect', () => {
  console.log('🔥 Conectado ao PostgreSQL');
});

module.exports = pool;
