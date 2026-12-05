// @ts-check

import { URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { labels, taskLabels, taskStatuses, tasks, users } from '../../server/db/schema.js';

const getFixturePath = (filename) => path.join('..', '..', '__fixtures__', filename);
const readFixture = (filename) =>
  fs.readFileSync(new URL(getFixturePath(filename), import.meta.url), 'utf-8').trim();
const getFixtureData = (filename) => JSON.parse(readFixture(filename));

export const getTestData = () => getFixtureData('testData.json');

export const prepareData = async (app) => {
  // tomamos los datos de las fixtures y llenamos la base
  const insertedUsers = await app.db.insert(users).values(getFixtureData('users.json')).returning();
  const insertedStatuses = await app.db
    .insert(taskStatuses)
    .values(getFixtureData('statuses.json'))
    .returning();
  const insertedLabels = await app.db
    .insert(labels)
    .values(getFixtureData('labels.json'))
    .returning();

  // en las fixtures de tareas las relaciones van por correo y por nombre, porque los ids cambian
  const userIds = new Map(insertedUsers.map(({ id, email }) => [email, id]));
  const statusIds = new Map(insertedStatuses.map(({ id, name }) => [name, id]));
  const labelIds = new Map(insertedLabels.map(({ id, name }) => [name, id]));
  const taskFixtures = getFixtureData('tasks.json');
  const taskRows = taskFixtures.map(
    ({ statusName, creatorEmail, executorEmail, labelNames: _labelNames, ...task }) => ({
      ...task,
      statusId: statusIds.get(statusName),
      creatorId: userIds.get(creatorEmail),
      executorId: executorEmail ? userIds.get(executorEmail) : null,
    }),
  );
  const insertedTasks = await app.db.insert(tasks).values(taskRows).returning();

  const links = taskFixtures.flatMap(({ labelNames = [] }, index) =>
    labelNames.map((name) => ({ taskId: insertedTasks[index].id, labelId: labelIds.get(name) })),
  );
  if (links.length > 0) {
    await app.db.insert(taskLabels).values(links);
  }
};

// Deja la base como al principio, para que las pruebas no dependan unas de otras.
export const resetData = async (app) => {
  await app.db.delete(tasks);
  await app.db.delete(labels);
  await app.db.delete(taskStatuses);
  await app.db.delete(users);
  await prepareData(app);
};

// Inicia sesión y devuelve las cookies para las siguientes solicitudes.
export const signIn = async (app, credentials) => {
  const response = await app.inject({
    method: 'POST',
    url: app.reverse('session'),
    payload: { data: credentials },
  });
  const [{ name, value }] = response.cookies;
  return { [name]: value };
};
