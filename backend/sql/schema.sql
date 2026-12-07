-- Members are stored with only an id and a JSONB document;
-- the password is held as a bcrypt hash produced by pgcrypto.
DROP TABLE IF EXISTS member;
CREATE TABLE member(id UUID UNIQUE PRIMARY KEY DEFAULT gen_random_uuid(), data jsonb);
