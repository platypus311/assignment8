/**
 * SQL condition, over a group aliased "g", that holds when the member
 * whose id is the first query parameter owns or belongs to the group.
 */
export const MEMBER_OF =
  `(g.owner = $1 OR EXISTS (SELECT 1 FROM membership ms` +
  ` WHERE ms.grp = g.id AND ms.member = $1))`;
