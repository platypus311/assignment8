-- Mandatory accounts; passwords are hashed, never stored in plain text.
INSERT INTO member(data) VALUES (jsonb_build_object('email', 'molly@books.com', 'name', 'Molly Member', 'pwhash', crypt('mollymember', gen_salt('bf'))));
INSERT INTO member(data) VALUES (jsonb_build_object('email', 'anna@books.com', 'name', 'Anna Admin', 'pwhash', crypt('annaadmin', gen_salt('bf'))));
