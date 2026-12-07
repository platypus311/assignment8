import pool from './db.js';

/**
 * Posts the member may see: every public post plus their own private
 * ones, most recent first.
 * @param {object} req request, with the authenticated member in req.user
 * @param {object} res response
 */
export async function feed(req, res) {
  const select =
    `SELECT p.id, m.data->>'name' AS author,` +
    ` p.data->>'content' AS content, p.data->>'posted' AS posted` +
    ` FROM post p JOIN member m ON m.id = p.member` +
    ` WHERE (p.data->>'public')::boolean OR p.member = $1` +
    ` ORDER BY p.data->>'posted' DESC`;
  const {rows} = await pool.query(select, [req.user.id]);
  res.status(200).json(rows.map(({id, author, content, posted}) =>
    ({id, author: {name: author}, content, posted})));
}
