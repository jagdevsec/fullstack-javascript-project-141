// @ts-check

import { and, eq, inArray } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import i18next from 'i18next';
import _ from 'lodash';
import { labels, taskLabels, taskStatuses, tasks, users } from '../db/schema.js';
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

// Agrega a cada tarea la lista de sus etiquetas, con una sola consulta para todas.
const withLabels = async (db, rows) => {
  const ids = rows.map(({ task }) => task.id);
  const links =
    ids.length === 0
      ? []
      : await db
          .select({ taskId: taskLabels.taskId, label: labels })
          .from(taskLabels)
          .innerJoin(labels, eq(taskLabels.labelId, labels.id))
          .where(inArray(taskLabels.taskId, ids))
          .orderBy(labels.id);
  const labelsByTask = _.groupBy(links, 'taskId');

  return rows.map(({ task, status, creator, executor }) => ({
    ...task,
    status,
    creator,
    executor,
    labels: (labelsByTask[task.id] ?? []).map(({ label }) => label),
  }));
};

/**
 * Lee el filtro de la query string de /tasks. Los valores vacíos o no numéricos se ignoran.
 * @param {Record<string, any>} [query]
 * @param {number | null} [currentUserId]
 */
export const parseFilter = (query = {}, currentUserId = null) => ({
  status: toId(query.status),
  executor: toId(query.executor),
  label: toId(query.label),
  isCreatorUser: Boolean(query.isCreatorUser) && currentUserId !== null,
  currentUserId,
});

// Cada parte del filtro que tiene valor se convierte en una condición; se combinan con AND.
const buildConditions = (db, filter) =>
  [
    filter.status !== null && eq(tasks.statusId, filter.status),
    filter.executor !== null && eq(tasks.executorId, filter.executor),
    filter.label !== null &&
      inArray(
        tasks.id,
        db
          .select({ taskId: taskLabels.taskId })
          .from(taskLabels)
          .where(eq(taskLabels.labelId, filter.label)),
      ),
    filter.isCreatorUser && eq(tasks.creatorId, filter.currentUserId),
  ].filter(Boolean);

/**
 * @param {any} db
 * @param {ReturnType<typeof parseFilter>} [filter]
 */
export const findAll = async (db, filter = parseFilter()) => {
  const rows = await selectWithRelations(db)
    .where(and(...buildConditions(db, filter)))
    .orderBy(tasks.id);
  return withLabels(db, rows);
};

export const findById = async (db, id) => {
  const rows = await selectWithRelations(db).where(eq(tasks.id, id));
  const [task] = await withLabels(db, rows);
  return task;
};

export const findByName = async (db, name) => {
  const [task] = await db.select().from(tasks).where(eq(tasks.name, name));
  return task;
};

export const findLabelIds = async (db, taskId) => {
  const rows = await db
    .select({ labelId: taskLabels.labelId })
    .from(taskLabels)
    .where(eq(taskLabels.taskId, taskId))
    .orderBy(taskLabels.labelId);
  return rows.map(({ labelId }) => labelId);
};

// Los ids llegan del formulario como texto; una opción vacía significa «sin valor».
const toId = (value) => {
  const id = Number(value);
  return value === '' || value === undefined || value === null || !Number.isInteger(id) ? null : id;
};

// Un select multiple manda un valor suelto si se elige una sola opción.
const toIds = (value) => {
  const ids = _.castArray(value ?? [])
    .map(toId)
    .filter((id) => id !== null);
  return _.uniq(ids);
};

// Solo los campos que se rellenan en el formulario.
export const normalize = (data) => ({
  name: String(data?.name ?? '').trim(),
  description: String(data?.description ?? '').trim(),
  statusId: toId(data?.statusId),
  executorId: toId(data?.executorId),
  labels: toIds(data?.labels),
});

const toRow = ({ name, description, statusId, executorId }) => ({
  name,
  description: description === '' ? null : description,
  statusId,
  executorId,
});

const linkLabels = async (tx, taskId, labelIds) => {
  if (labelIds.length > 0) {
    await tx.insert(taskLabels).values(labelIds.map((labelId) => ({ taskId, labelId })));
  }
};

// La tarea y sus etiquetas se guardan juntas: o todo o nada.
export const create = (db, data, creatorId) =>
  db.transaction(async (tx) => {
    const [{ id }] = await tx
      .insert(tasks)
      .values({ ...toRow(data), creatorId })
      .returning({ id: tasks.id });
    await linkLabels(tx, id, data.labels);
    return id;
  });

export const update = (db, id, data) =>
  db.transaction(async (tx) => {
    await tx
      .update(tasks)
      .set({ ...toRow(data), updatedAt: new Date() })
      .where(eq(tasks.id, id));
    await tx.delete(taskLabels).where(eq(taskLabels.taskId, id));
    await linkLabels(tx, id, data.labels);
  });

// Las filas de task_labels se borran en cascada desde la base.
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

  if (data.labels.length > 0) {
    const found = await db
      .select({ id: labels.id })
      .from(labels)
      .where(inArray(labels.id, data.labels));
    if (found.length !== data.labels.length) {
      errors.labels = [{ message: i18next.t('validation.tasks.labelsMissing') }];
    }
  }

  return errors;
};
