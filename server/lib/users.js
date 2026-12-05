// @ts-check

import { eq } from 'drizzle-orm';
import i18next from 'i18next';
import { users } from '../db/schema.js';
import encrypt from './secure.js';

const minPasswordLength = 3;
const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const findByEmail = async (db, email) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
};

export const findById = async (db, id) => {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
};

export const findAll = (db) => db.select().from(users).orderBy(users.id);

export const getFullName = ({ firstName, lastName }) => `${firstName} ${lastName}`;

export const verifyPassword = (user, password) => encrypt(password) === user.passwordDigest;

// Solo los campos que el usuario puede rellenar en el formulario.
export const normalize = (data) => ({
  firstName: String(data?.firstName ?? '').trim(),
  lastName: String(data?.lastName ?? '').trim(),
  email: String(data?.email ?? '').trim(),
  password: String(data?.password ?? ''),
});

const toRow = ({ firstName, lastName, email, password }) => ({
  firstName,
  lastName,
  email,
  passwordDigest: encrypt(password),
});

export const create = (db, data) => db.insert(users).values(toRow(data));

export const update = (db, id, data) =>
  db
    .update(users)
    .set({ ...toRow(data), updatedAt: new Date() })
    .where(eq(users.id, id));

export const remove = (db, id) => db.delete(users).where(eq(users.id, id));

/**
 * Devuelve los errores en la forma { campo: [{ message }] }; un objeto vacío significa que los datos son válidos.
 * currentId es el id del usuario que se edita: su propio correo no cuenta como ocupado.
 * @param {any} db
 * @param {ReturnType<typeof normalize>} data
 * @param {number | null} [currentId]
 */
export const validate = async (db, data, currentId = null) => {
  const errors = {};
  const addError = (field, key) => {
    errors[field] = [{ message: i18next.t(key) }];
  };

  if (data.firstName.length === 0) {
    addError('firstName', 'validation.required');
  }

  if (data.lastName.length === 0) {
    addError('lastName', 'validation.required');
  }

  if (data.email.length === 0) {
    addError('email', 'validation.required');
  } else if (!emailFormat.test(data.email)) {
    addError('email', 'validation.users.emailFormat');
  } else {
    const owner = await findByEmail(db, data.email);
    if (owner && owner.id !== currentId) {
      addError('email', 'validation.users.emailTaken');
    }
  }

  if (data.password.length < minPasswordLength) {
    addError('password', 'validation.users.passwordLength');
  }

  return errors;
};
