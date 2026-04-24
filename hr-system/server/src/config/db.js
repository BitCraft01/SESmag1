const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD || undefined,
  port: process.env.DB_PORT
});

pool.query(`
  SELECT 
    current_user, 
    current_database(), 
    current_schema(), 
    to_regclass('public.users')
`)
  .then(res => console.log("DB CHECK:", res.rows[0]))
  .catch(err => console.error("DB CHECK ERROR:", err));

module.exports = pool;