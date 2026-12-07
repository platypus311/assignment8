import pg from 'pg';

const {POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD} = process.env;

const pool = new pg.Pool({
  database: POSTGRES_DB,
  user: POSTGRES_USER,
  password: POSTGRES_PASSWORD,
  host: 'localhost',
  port: 5432,
});

export default pool;
