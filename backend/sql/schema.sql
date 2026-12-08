-- Every table holds only an id, foreign keys and a JSONB document.
DROP TABLE IF EXISTS post;
DROP TABLE IF EXISTS membership;
DROP TABLE IF EXISTS grp;
DROP TABLE IF EXISTS member;

-- Members; the password is held as a bcrypt hash produced by pgcrypto.
CREATE TABLE member(id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(), data jsonb);

-- Groups ("group" is reserved in SQL) are owned by the member who made them.
-- The JSONB document holds the name and a short description.
CREATE TABLE grp(
  id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  owner UUID REFERENCES member(id) ON DELETE CASCADE,
  data jsonb
);

-- Join table linking members to the groups they belong to.
CREATE TABLE membership(
  id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  member UUID REFERENCES member(id) ON DELETE CASCADE,
  grp UUID REFERENCES grp(id) ON DELETE CASCADE
);

-- Posts belong to the member who wrote them and, optionally, to a group.
-- The JSONB document holds the content, the time it was posted and
-- whether it is public.
CREATE TABLE post(
  id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  member UUID REFERENCES member(id) ON DELETE CASCADE,
  grp UUID REFERENCES grp(id) ON DELETE CASCADE,
  data jsonb
);
