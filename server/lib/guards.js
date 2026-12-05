// @ts-check

import i18next from 'i18next';

/**
 * preHandler que deja pasar solo a usuarios con sesión iniciada;
 * a los invitados los lleva a la página principal con un mensaje.
 */
export const requireSignedIn = (app) => async (req, reply) => {
  if (!req.isAuthenticated()) {
    req.flash('error', i18next.t('flash.authError'));
    return reply.redirect(app.reverse('root'));
  }
  return undefined;
};

/**
 * preHandler que responde 404 si el parámetro :id no es un número entero.
 */
export const requireNumericId = (app) => async (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw app.httpErrors.notFound();
  }
};
