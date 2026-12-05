// @ts-check

import fastify from 'fastify';

import init from '../server/plugin.js';
import { runMigrations } from '../server/db/index.js';
import { findByName } from '../server/lib/labels.js';
import { getTestData, resetData, signIn } from './helpers/index.js';

describe('test labels CRUD', () => {
  let app;
  let cookies;
  let existingLabel;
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
    existingLabel = await findByName(app.db, testData.labels.existing.name);
  });

  it('index', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('labels'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingLabel.name);
  });

  it('index as guest', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('labels'),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('new', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newLabel'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('name="data[name]"');
  });

  it('create', async () => {
    const params = testData.labels.new;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('labels'),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('labels'));
    expect(await findByName(app.db, params.name)).toMatchObject(params);
  });

  it('create with invalid data', async () => {
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('labels'),
      payload: { data: testData.labels.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('No se pudo crear la etiqueta');
  });

  it('create as guest', async () => {
    const params = testData.labels.new;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('labels'),
      payload: { data: params },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    expect(await findByName(app.db, params.name)).toBeUndefined();
  });

  it('edit', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editLabel', { id: String(existingLabel.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingLabel.name);
  });

  it('edit missing status', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editLabel', { id: '999999' }),
      cookies,
    });

    expect(response.statusCode).toBe(404);
  });

  it('update', async () => {
    const params = testData.labels.updated;
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('label', { id: String(existingLabel.id) }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('labels'));
    expect(await findByName(app.db, params.name)).toMatchObject({ id: existingLabel.id });
  });

  it('update with invalid data', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('label', { id: String(existingLabel.id) }),
      payload: { data: testData.labels.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(await findByName(app.db, existingLabel.name)).toBeDefined();
  });

  it('delete', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('label', { id: String(existingLabel.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('labels'));
    expect(await findByName(app.db, existingLabel.name)).toBeUndefined();
  });

  it('delete as guest', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('label', { id: String(existingLabel.id) }),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    expect(await findByName(app.db, existingLabel.name)).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
