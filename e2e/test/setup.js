import 'dotenv/config';
import {beforeAll, afterAll} from 'vitest';
import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import backend from '../../backend/src/app.js';

const dist = path.join(
    path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');

let frontend;

/*
 * The backend is started on its usual port and the built frontend is
 * served on the port the backend allows cross origin requests from,
 * with every unknown path falling back to index.html so deep links work.
 */
beforeAll(async () => {
  backend.listen(3010);
  const app = express();
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile(path.join(dist, 'index.html')));
  frontend = app.listen(3000);
});

afterAll(async () => {
  await new Promise((resolve) => backend.close(resolve));
  await new Promise((resolve) => frontend.close(resolve));
});
