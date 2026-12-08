import pool from './db.js';
import {MEMBER_OF} from './access.js';
import {select} from './post.js';

/**
 * Groups the authenticated member owns or belongs to, by name.
 * @param {object} req request, with the authenticated member in req.user
 * @param {object} res response
 */
export async function list(req, res) {
  const {rows} = await pool.query(
      `SELECT g.id, g.data->>'name' AS name,` +
      ` g.data->>'description' AS description FROM grp g` +
      ` WHERE ${MEMBER_OF} ORDER BY g.data->>'name'`,
      [req.user.id]);
  res.status(200).json(rows);
}

/**
 * Posts in one group, most recent first. Only the group's owner and
 * members may read them.
 * @param {object} req request, with the group id in req.params.id
 * @param {object} res response
 */
export async function posts(req, res) {
  const {rows} = await pool.query(
      `SELECT ${MEMBER_OF} AS allowed FROM grp g WHERE g.id = $2`,
      [req.user.id, req.params.id]);
  if (!rows.length) {
    res.status(404).json({message: 'Group not found', status: 404});
  } else if (!rows[0].allowed) {
    res.status(403).json({message: 'Not a member of this group', status: 403});
  } else {
    res.status(200).json(await select('p.grp = $1', [req.params.id]));
  }
}
