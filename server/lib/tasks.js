// @ts-check

import { eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import i18next from 'i18next';
import { taskStatuses, tasks, users } from '../db/schema.js';
import { findById as findStatusById } from './statuses.js';
import { findById as findUserById } from './users.js';

const creators = alias(users, 'creators');
const executors = alias(users, 'executors');

// Tareas junto con su estado, su autor y su ejecutor (que puede no existir).
const selectWithRelations = (db) =>
  db
    .select({
      task: tasks,
      status: taskStatuses,
      creator: creators,
      executor: executors,
    })
    .from(tasks)
    .innerJoin(taskStatuses, eq(tasks.statusId, taskStatuses.id))
    .innerJoin(creators, eq(tasks.creatorId, creators.id))
    .leftJoin(executors, eq(tasks.executorId, executors.id));

const flatten = ({ task, status, creator, executor }) => ({ ...task, status, creator, executor });

export const findAll = async (db) => {
  const rows = await selectWithRelations(db).orderBy(tasks.id);
  return rows.map(flatten);
};

export const findById = async (db, id) => {
  const [row] = await selectWithRelations(db).where(eq(tasks.id, id));
  return row ? flatten(row) : undefined;
};

export const findByName = async (db, name) => {
  const [task] = await db.select().from(tasks).where(eq(tasks.name, name));
  return task;
};

// Los ids llegan del formulario como texto; una opción vacía significa «sin valor».
const toId = (value) => {
  const id = Number(value);
  return value === '' || value === undefined || value === null || !Number.isInteger(id) ? null : id;
};

// Solo los campos que se rellenan en el formulario.
export const normalize = (data) => ({
  name: String(data?.name ?? '').trim(),
  description: String(data?.description ?? '').trim(),
  statusId: toId(data?.statusId),
  executorId: toId(data?.executorId),
});

const toRow = ({ name, description, statusId, executorId }) => ({
  name,
  description: description === '' ? null : description,
  statusId,
  executorId,
});

export const create = (db, data, creatorId) =>
  db.insert(tasks).values({ ...toRow(data), creatorId });

export const update = (db, id, data) =>
  db
    .update(tasks)
    .set({ ...toRow(data), updatedAt: new Date() })
    .where(eq(tasks.id, id));

export const remove = (db, id) => db.delete(tasks).where(eq(tasks.id, id));

/**
 * Devuelve los errores en la forma { campo: [{ message }] }; un objeto vacío significa que los datos son válidos.
 * @param {any} db
 * @param {ReturnType<typeof normalize>} data
 */
export const validate = async (db, data) => {
  const errors = {};
  const required = [{ message: i18next.t('validation.required') }];

  if (data.name.length === 0) {
    errors.name = required;
  }

  if (data.statusId === null || !(await findStatusById(db, data.statusId))) {
    errors.statusId = required;
  }

  if (data.executorId !== null && !(await findUserById(db, data.executorId))) {
    errors.executorId = [{ message: i18next.t('validation.tasks.executorMissing') }];
  }

  return errors;
};
