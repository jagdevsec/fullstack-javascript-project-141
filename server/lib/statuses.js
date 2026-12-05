// @ts-check

import { eq } from 'drizzle-orm';
import i18next from 'i18next';
import { taskStatuses } from '../db/schema.js';

export const findAll = (db) => db.select().from(taskStatuses).orderBy(taskStatuses.id);

export const findById = async (db, id) => {
  const [status] = await db.select().from(taskStatuses).where(eq(taskStatuses.id, id));
  return status;
};

export const findByName = async (db, name) => {
  const [status] = await db.select().from(taskStatuses).where(eq(taskStatuses.name, name));
  return status;
};

// Solo los campos que se rellenan en el formulario.
export const normalize = (data) => ({
  name: String(data?.name ?? '').trim(),
});

export const create = (db, data) => db.insert(taskStatuses).values(data);

export const update = (db, id, data) =>
  db
    .update(taskStatuses)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(taskStatuses.id, id));

export const remove = (db, id) => db.delete(taskStatuses).where(eq(taskStatuses.id, id));

/**
 * Devuelve los errores en la forma { campo: [{ message }] }; un objeto vacío significa que los datos son válidos.
 * @param {ReturnType<typeof normalize>} data
 */
export const validate = (data) => {
  const errors = {};
  if (data.name.length === 0) {
    errors.name = [{ message: i18next.t('validation.required') }];
  }
  return errors;
};
