// @ts-check

import { eq } from 'drizzle-orm';
import i18next from 'i18next';
import { labels } from '../db/schema.js';

export const findAll = (db) => db.select().from(labels).orderBy(labels.id);

export const findById = async (db, id) => {
  const [label] = await db.select().from(labels).where(eq(labels.id, id));
  return label;
};

export const findByName = async (db, name) => {
  const [label] = await db.select().from(labels).where(eq(labels.name, name));
  return label;
};

// Solo los campos que se rellenan en el formulario.
export const normalize = (data) => ({
  name: String(data?.name ?? '').trim(),
});

export const create = (db, data) => db.insert(labels).values(data);

export const update = (db, id, data) =>
  db
    .update(labels)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(labels.id, id));

export const remove = (db, id) => db.delete(labels).where(eq(labels.id, id));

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
