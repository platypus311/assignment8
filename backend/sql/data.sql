-- Mandatory accounts; passwords are hashed, never stored in plain text.
INSERT INTO member(data) VALUES (jsonb_build_object('email', 'molly@books.com', 'name', 'Molly Member', 'pwhash', crypt('mollymember', gen_salt('bf'))));
INSERT INTO member(data) VALUES (jsonb_build_object('email', 'anna@books.com', 'name', 'Anna Admin', 'pwhash', crypt('annaadmin', gen_salt('bf'))));

-- More members, so the feed has several authors.
INSERT INTO member(data) VALUES (jsonb_build_object('email', 'sam@books.com', 'name', 'Sam Slug', 'pwhash', crypt('samslug', gen_salt('bf'))));
INSERT INTO member(data) VALUES (jsonb_build_object('email', 'rita@books.com', 'name', 'Rita Redwood', 'pwhash', crypt('ritaredwood', gen_salt('bf'))));

-- Posts: public ones are visible to every member, private ones only to their author.
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'First sunny morning in weeks, walking to class along the meadow trail.', 'posted', '2026-11-02T16:05:00.000Z', 'public', true) FROM member WHERE data->>'email' = 'sam@books.com';
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'Anyone up for a study group before the final? Library, third floor, Thursday at six.', 'posted', '2026-11-20T02:30:00.000Z', 'public', true) FROM member WHERE data->>'email' = 'rita@books.com';
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'Finished the book club pick a week early. No spoilers, but the last chapter was worth the wait.', 'posted', '2026-11-25T19:45:00.000Z', 'public', true) FROM member WHERE data->>'email' = 'molly@books.com';
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'Note to self: return the overdue library books before Friday.', 'posted', '2026-11-28T15:10:00.000Z', 'public', false) FROM member WHERE data->>'email' = 'molly@books.com';
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'Reminder that the reading room closes early over the holiday weekend. Plan your study time accordingly and check the posted hours before heading over, since the side entrance will also be locked from Wednesday evening until Monday morning.', 'posted', '2026-12-01T17:00:00.000Z', 'public', true) FROM member WHERE data->>'email' = 'anna@books.com';
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'Draft announcement for next month, not ready to share yet.', 'posted', '2026-12-03T21:20:00.000Z', 'public', false) FROM member WHERE data->>'email' = 'anna@books.com';
INSERT INTO post(member, data) SELECT id, jsonb_build_object('content', 'Saw a banana slug the size of my hand on the way home tonight.', 'posted', '2026-12-05T04:15:00.000Z', 'public', true) FROM member WHERE data->>'email' = 'sam@books.com';
