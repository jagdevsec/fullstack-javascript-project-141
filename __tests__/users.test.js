// @ts-check

import _ from 'lodash';
import fastify from 'fastify';

import init from '../server/plugin.js';
import encrypt from '../server/lib/secure.js';
import { runMigrations } from '../server/db/index.js';
import { findByEmail } from '../server/lib/users.js';
import { getTestData, resetData, signIn } from './helpers/index.js';

describe('test users CRUD', () => {
  let app;
  let cookies;
  let currentUser;
  let otherUser;
  const testData = getTestData();

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { target: 'pino-pretty' },
    });
    await init(app);
    await runMigrations(app.db);
  });

  beforeEach(async () => {
    await resetData(app);
    cookies = await signIn(app, testData.users.existing);
    currentUser = await findByEmail(app.db, testData.users.existing.email);
    otherUser = await findByEmail(app.db, testData.users.other.email);
  });

  it('index', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('users'),
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('Lawrence Kulas');
    expect(response.body).toContain(testData.users.existing.email);
  });

  it('new', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newUser'),
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('id="data_firstName"');
    expect(response.body).toContain('name="data[lastName]"');
  });

  it('create', async () => {
    const params = testData.users.new;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('users'),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    const expected = {
      ..._.omit(params, 'password'),
      passwordDigest: encrypt(params.password),
    };
    const user = await findByEmail(app.db, params.email);
    expect(user).toMatchObject(expected);
  });

  it('create with invalid data', async () => {
    const params = testData.users.invalid;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('users'),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('No se pudo registrar el usuario');
    expect(await findByEmail(app.db, params.email)).toBeUndefined();
  });

  it('create with taken email', async () => {
    const params = { ...testData.users.new, email: testData.users.existing.email };
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('users'),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('Este correo electrónico ya está registrado');
  });

  it('edit own user', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editUser', { id: String(currentUser.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(currentUser.email);
  });

  it('edit another user', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editUser', { id: String(otherUser.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));
  });

  it('edit as guest', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editUser', { id: String(currentUser.id) }),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('update own user', async () => {
    const params = testData.users.updated;
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: String(currentUser.id) }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));
    const user = await findByEmail(app.db, params.email);
    expect(user).toMatchObject({
      id: currentUser.id,
      ..._.omit(params, 'password'),
      passwordDigest: encrypt(params.password),
    });
  });

  it('update own user with invalid data', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: String(currentUser.id) }),
      payload: { data: testData.users.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    const user = await findByEmail(app.db, currentUser.email);
    expect(user).toMatchObject(_.omit(currentUser, 'updatedAt'));
  });

  it('update another user', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: String(otherUser.id) }),
      payload: { data: testData.users.updated },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));
    const user = await findByEmail(app.db, otherUser.email);
    expect(user).toMatchObject(otherUser);
  });

  it('delete own user', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('user', { id: String(currentUser.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));
    expect(await findByEmail(app.db, currentUser.email)).toBeUndefined();
  });

  it('delete another user', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('user', { id: String(otherUser.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));
    expect(await findByEmail(app.db, otherUser.email)).toBeDefined();
  });

  it('delete as guest', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('user', { id: String(currentUser.id) }),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    expect(await findByEmail(app.db, currentUser.email)).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
