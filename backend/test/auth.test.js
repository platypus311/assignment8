import {it, expect, beforeAll, afterAll, describe} from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';
import * as db from './db.js';
import app from '../src/app.js';

let server;
let request;

beforeAll(async () => {
  server = app.listen();
  request = supertest(server);
  await db.reset();
});

afterAll(async () => {
  db.close();
  await server.close();
});

const molly = {email: 'molly@books.com', password: 'mollymember'};
const anna = {email: 'anna@books.com', password: 'annaadmin'};

const sessionCookie = async (credentials) => {
  const res = await request.post('/api/v0/login').send(credentials);
  return res.headers['set-cookie'][0].split(';')[0];
};

describe('POST /login', () => {
  it('logs in Molly and sets an HttpOnly cookie', async () => {
    const res = await request.post('/api/v0/login').send(molly);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({name: 'Molly Member'});
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/);
  });

  it('logs in Anna', async () => {
    const res = await request.post('/api/v0/login').send(anna);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Anna Admin');
  });

  it('rejects a wrong password', async () => {
    const res = await request.post('/api/v0/login')
        .send({...molly, password: 'annaadmin'});
    expect(res.status).toBe(401);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('rejects an unknown email', async () => {
    const res = await request.post('/api/v0/login')
        .send({email: 'nobody@books.com', password: 'nobody'});
    expect(res.status).toBe(401);
  });

  it('rejects a malformed email', async () => {
    const res = await request.post('/api/v0/login')
        .send({email: 'molly', password: 'mollymember'});
    expect(res.status).toBe(400);
  });

  it('rejects unexpected properties', async () => {
    const res = await request.post('/api/v0/login')
        .send({...molly, role: 'admin'});
    expect(res.status).toBe(400);
  });

  it('rejects a missing password', async () => {
    const res = await request.post('/api/v0/login')
        .send({email: molly.email});
    expect(res.status).toBe(400);
  });
});

describe('GET /me', () => {
  it('returns the logged in member', async () => {
    const cookie = await sessionCookie(molly);
    const res = await request.get('/api/v0/me').set('Cookie', cookie);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({name: 'Molly Member'});
  });

  it('rejects a request without a cookie', async () => {
    const res = await request.get('/api/v0/me');
    expect(res.status).toBe(401);
  });

  it('rejects a forged token', async () => {
    const res = await request.get('/api/v0/me').set('Cookie', 'token=forged');
    expect(res.status).toBe(401);
  });

  it('rejects a token signed with another secret', async () => {
    const token = jwt.sign({id: '00000000-0000-0000-0000-000000000000'}, 'x');
    const res = await request.get('/api/v0/me')
        .set('Cookie', `token=${token}`);
    expect(res.status).toBe(401);
  });

  it('rejects a valid token for a member that does not exist', async () => {
    const token = jwt.sign(
        {id: '00000000-0000-0000-0000-000000000000'}, process.env.SECRET);
    const res = await request.get('/api/v0/me')
        .set('Cookie', `token=${token}`);
    expect(res.status).toBe(401);
  });
});

describe('POST /logout', () => {
  it('clears the session cookie', async () => {
    const res = await request.post('/api/v0/logout');
    expect(res.status).toBe(204);
    expect(res.headers['set-cookie'][0]).toMatch(/^token=;/);
  });
});
