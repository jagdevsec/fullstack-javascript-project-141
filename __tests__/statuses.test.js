// @ts-check

import fastify from 'fastify';

import init from '../server/plugin.js';
import { runMigrations } from '../server/db/index.js';
import { findByName } from '../server/lib/statuses.js';
import { getTestData, resetData, signIn } from './helpers/index.js';

describe('test statuses CRUD', () => {
  let app;
  let cookies;
  let existingStatus;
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
    existingStatus = await findByName(app.db, testData.statuses.existing.name);
  });

  it('index', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('statuses'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingStatus.name);
  });

  it('index as guest', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('statuses'),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('new', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newStatus'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('name="data[name]"');
  });

  it('create', async () => {
    const params = testData.statuses.new;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('statuses'));
    expect(await findByName(app.db, params.name)).toMatchObject(params);
  });

  it('create with invalid data', async () => {
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: { data: testData.statuses.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('No se pudo crear el estado');
  });

  it('create as guest', async () => {
    const params = testData.statuses.new;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: { data: params },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    expect(await findByName(app.db, params.name)).toBeUndefined();
  });

  it('edit', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editStatus', { id: String(existingStatus.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingStatus.name);
  });

  it('edit missing status', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editStatus', { id: '999999' }),
      cookies,
    });

    expect(response.statusCode).toBe(404);
  });

  it('update', async () => {
    const params = testData.statuses.updated;
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('status', { id: String(existingStatus.id) }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('statuses'));
    expect(await findByName(app.db, params.name)).toMatchObject({ id: existingStatus.id });
  });

  it('update with invalid data', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('status', { id: String(existingStatus.id) }),
      payload: { data: testData.statuses.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(await findByName(app.db, existingStatus.name)).toBeDefined();
  });

  it('delete', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('status', { id: String(existingStatus.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('statuses'));
    expect(await findByName(app.db, existingStatus.name)).toBeUndefined();
  });

  it('delete as guest', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('status', { id: String(existingStatus.id) }),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    expect(await findByName(app.db, existingStatus.name)).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
