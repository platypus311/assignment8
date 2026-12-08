import pool from './db.js';
import {MEMBER_OF} from './access.js';

/**
 * Posts matching a condition, most recent first, shaped for the API.
 * @param {string} where SQL condition over post "p" and its group "g"
 * @param {Array} params query parameters
 * @returns {Promise<Array<object>>} posts
 */
export async function select(where, params) {
  const sql =
    `SELECT p.id, m.data->>'name' AS author, p.data->>'content' AS content,` +
    ` p.data->>'posted' AS posted, g.id AS gid, g.data->>'name' AS gname` +
    ` FROM post p JOIN member m ON m.id = p.member` +
    ` LEFT JOIN grp g ON g.id = p.grp` +
    ` WHERE ${where} ORDER BY p.data->>'posted' DESC`;
  const {rows} = await pool.query(sql, params);
  return rows.map(({id, author, content, posted, gid, gname}) => {
    const post = {id, author: {name: author}, content, posted};
    if (gid) {
      post.group = {id: gid, name: gname};
    }
    return post;
  });
}

/**
 * Posts the member may see: every public post, their own private ones
 * and those in groups they own or belong to, most recent first.
 * @param {object} req request, with the authenticated member in req.user
 * @param {object} res response
 */
export async function feed(req, res) {
  const where =
    `(p.data->>'public')::boolean OR p.member = $1 OR ${MEMBER_OF}`;
  res.status(200).json(await select(where, [req.user.id]));
}
