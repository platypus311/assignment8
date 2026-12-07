import pool from './db.js';

/**
 * @param {string} email member email address
 * @param {string} password plain text password to check
 * @returns {Promise<object|undefined>} member id and name, if valid
 */
export async function authenticate(email, password) {
  const select =
    `SELECT id, data->>'name' AS name FROM member` +
    ` WHERE data->>'email' = $1` +
    ` AND data->>'pwhash' = crypt($2, data->>'pwhash')`;
  const {rows} = await pool.query(select, [email, password]);
  return rows[0];
}

/**
 * @param {string} id member id
 * @returns {Promise<object|undefined>} member id and name, if found
 */
export async function find(id) {
  const select = `SELECT id, data->>'name' AS name FROM member WHERE id = $1`;
  const {rows} = await pool.query(select, [id]);
  return rows[0];
}
