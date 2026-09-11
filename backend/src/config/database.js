require('dotenv').config();
const { Pool } = require('pg');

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
