// @ts-check

import fastify from 'fastify';

import init from '../server/plugin.js';
import { runMigrations } from '../server/db/index.js';
import { findByName, findLabelIds } from '../server/lib/tasks.js';
import { findByName as findLabelByName } from '../server/lib/labels.js';
import { findByName as findStatusByName } from '../server/lib/statuses.js';
import { findByEmail } from '../server/lib/users.js';
import { getTestData, resetData, signIn } from './helpers/index.js';

describe('test tasks CRUD', () => {
  let app;
  let cookies;
  let currentUser;
  let existingTask;
  const testData = getTestData();

  // Pasa los nombres de las fixtures a los ids que espera el formulario.
  const toFormData = async ({ statusName, executorEmail, labelNames = [], ...task }) => {
    const status = statusName ? await findStatusByName(app.db, statusName) : null;
    const executor = executorEmail ? await findByEmail(app.db, executorEmail) : null;
    const labels = await Promise.all(labelNames.map((name) => findLabelByName(app.db, name)));
    return {
      ...task,
      statusId: status ? String(status.id) : '',
      executorId: executor ? String(executor.id) : '',
      labels: labels.map(({ id }) => String(id)),
    };
  };

  const labelIdsOf = async (names) => {
    const labels = await Promise.all(names.map((name) => findLabelByName(app.db, name)));
    return labels.map(({ id }) => id).toSorted((a, b) => a - b);
  };

  const createOwnTask = async () => {
    const data = await toFormData(testData.tasks.new);
    await app.inject({
      method: 'POST',
      url: app.reverse('tasks'),
      payload: { data },
      cookies,
    });
    return findByName(app.db, testData.tasks.new.name);
  };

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
    existingTask = await findByName(app.db, testData.tasks.existing.name);
  });

  it('index', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingTask.name);
    expect(response.body).toContain('Elbert Abshire');
  });

  describe('filter', () => {
    const otherTaskName = 'Actualizar dependencias';

    const getIndex = (query) =>
      app.inject({
        method: 'GET',
        url: app.reverse('tasks'),
        query,
        cookies,
      });

    it('shows the filter form', async () => {
      const response = await getIndex({});

      expect(response.statusCode).toBe(200);
      expect(response.body).toContain('name="status"');
      expect(response.body).toContain('name="executor"');
      expect(response.body).toContain('name="label"');
      expect(response.body).toContain('name="isCreatorUser"');
    });

    it('by status', async () => {
      const status = await findStatusByName(app.db, 'en progreso');
      const response = await getIndex({ status: String(status.id) });

      expect(response.statusCode).toBe(200);
      expect(response.body).toContain(otherTaskName);
      expect(response.body).not.toContain(existingTask.name);
    });

    it('by executor', async () => {
      const executor = await findByEmail(app.db, 'nona_murray@yahoo.com');
      const response = await getIndex({ executor: String(executor.id) });

      expect(response.body).toContain(existingTask.name);
      expect(response.body).not.toContain(otherTaskName);
    });

    it('by label', async () => {
      const label = await findLabelByName(app.db, 'error');
      const response = await getIndex({ label: String(label.id) });

      expect(response.body).toContain(existingTask.name);
      expect(response.body).not.toContain(otherTaskName);
    });

    it('only my tasks', async () => {
      const ownTask = await createOwnTask();
      const response = await getIndex({ isCreatorUser: 'on' });

      expect(response.body).toContain(ownTask.name);
      expect(response.body).not.toContain(existingTask.name);
      expect(response.body).not.toContain(otherTaskName);
    });

    it('combines conditions', async () => {
      const status = await findStatusByName(app.db, 'nuevo');
      const label = await findLabelByName(app.db, 'documentación');
      const response = await getIndex({ status: String(status.id), label: String(label.id) });

      expect(response.statusCode).toBe(200);
      expect(response.body).not.toContain(existingTask.name);
      expect(response.body).not.toContain(otherTaskName);
    });

    it('ignores empty values', async () => {
      const response = await getIndex({ status: '', executor: '', label: '' });

      expect(response.body).toContain(existingTask.name);
      expect(response.body).toContain(otherTaskName);
    });
  });

  it('index as guest', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('new', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newTask'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('name="data[statusId]"');
    expect(response.body).toContain('Nona Murray');
  });

  it('show', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('task', { id: String(existingTask.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingTask.description);
    expect(response.body).toContain('Nona Murray');
  });

  it('show missing task', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('task', { id: '999999' }),
      cookies,
    });

    expect(response.statusCode).toBe(404);
  });

  it('create', async () => {
    const params = testData.tasks.new;
    const data = await toFormData(params);
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('tasks'),
      payload: { data },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('tasks'));
    const task = await findByName(app.db, params.name);
    expect(task).toMatchObject({
      description: params.description,
      statusId: Number(data.statusId),
      executorId: Number(data.executorId),
      creatorId: currentUser.id,
    });
    expect(await findLabelIds(app.db, task.id)).toEqual(await labelIdsOf(params.labelNames));
  });

  it('create with invalid data', async () => {
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('tasks'),
      payload: { data: testData.tasks.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain('No se pudo crear la tarea');
  });

  it('create as guest', async () => {
    const data = await toFormData(testData.tasks.new);
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('tasks'),
      payload: { data },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
    expect(await findByName(app.db, testData.tasks.new.name)).toBeUndefined();
  });

  it('edit', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editTask', { id: String(existingTask.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(existingTask.name);
  });

  it('update a task of another author', async () => {
    const params = testData.tasks.updated;
    const data = await toFormData(params);
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('task', { id: String(existingTask.id) }),
      payload: { data },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('tasks'));
    expect(await findByName(app.db, params.name)).toMatchObject({
      id: existingTask.id,
      description: null,
      statusId: Number(data.statusId),
      executorId: null,
      creatorId: existingTask.creatorId,
    });
    expect(await findLabelIds(app.db, existingTask.id)).toEqual(
      await labelIdsOf(params.labelNames),
    );
  });

  it('update with invalid data', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('task', { id: String(existingTask.id) }),
      payload: { data: testData.tasks.invalid },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(await findByName(app.db, existingTask.name)).toBeDefined();
  });

  it('delete own task', async () => {
    const task = await createOwnTask();
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('task', { id: String(task.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('tasks'));
    expect(await findByName(app.db, task.name)).toBeUndefined();
  });

  it('delete a task of another author', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('task', { id: String(existingTask.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('tasks'));
    expect(await findByName(app.db, existingTask.name)).toBeDefined();
  });

  it('cannot delete a status used by a task', async () => {
    const status = await findStatusByName(app.db, testData.statuses.inUse.name);
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('status', { id: String(status.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(await findStatusByName(app.db, status.name)).toBeDefined();
  });

  it('show labels and select them when editing', async () => {
    const label = await findLabelByName(app.db, 'funcionalidad');
    const show = await app.inject({
      method: 'GET',
      url: app.reverse('task', { id: String(existingTask.id) }),
      cookies,
    });
    expect(show.body).toContain(label.name);

    const edit = await app.inject({
      method: 'GET',
      url: app.reverse('editTask', { id: String(existingTask.id) }),
      cookies,
    });
    expect(edit.body).toContain('name="data[labels]" multiple');
    expect(edit.body).toContain(`<option value="${label.id}" selected>`);
  });

  it('cannot delete a label used by a task', async () => {
    const label = await findLabelByName(app.db, testData.labels.inUse.name);
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('label', { id: String(label.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(await findLabelByName(app.db, label.name)).toBeDefined();
  });

  it('cannot delete a user with tasks', async () => {
    await createOwnTask();
    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('user', { id: String(currentUser.id) }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(await findByEmail(app.db, currentUser.email)).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
