const pool = require('./db');

async function testConnection() {
  try {
    const res = await pool.query('SELECT NOW()'); // consulta simples
    console.log('Conexão OK! Data/Hora do Postgres:', res.rows[0].now);
    process.exit(0);
  } catch (err) {
    console.error('Erro ao conectar no Postgres:', err);
    process.exit(1);
  }
}

testConnection();
