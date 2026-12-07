-- Members are stored with only an id and a JSONB document;
-- the password is held as a bcrypt hash produced by pgcrypto.
DROP TABLE IF EXISTS post;
DROP TABLE IF EXISTS member;
CREATE TABLE member(id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(), data jsonb);

-- Posts belong to the member who wrote them. The JSONB document holds
-- the content, the time it was posted and whether it is public.
CREATE TABLE post(
  id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(),
  member UUID REFERENCES member(id) ON DELETE CASCADE,
  data jsonb
);
