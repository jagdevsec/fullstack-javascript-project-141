// @ts-check

import _ from 'lodash';
import i18next from 'i18next';
import { create, findAll, normalize, remove, update, validate } from '../lib/users.js';

// Lo que se vuelve a mostrar en el formulario: nunca la contraseña.
const toFormValues = (data) => _.omit(data, ['password', 'passwordDigest']);

export default (app) => {
  // Solo para usuarios con sesión iniciada.
  const requireSignedIn = async (req, reply) => {
    if (!req.isAuthenticated()) {
      req.flash('error', i18next.t('flash.authError'));
      return reply.redirect(app.reverse('root'));
    }
    return undefined;
  };

  // Un usuario solo puede editar o eliminar su propia cuenta.
  const requireSameUser = async (req, reply) => {
    if (Number(req.params.id) !== req.user.id) {
      req.flash('error', i18next.t('flash.users.forbidden'));
      return reply.redirect(app.reverse('users'));
    }
    return undefined;
  };

  const ownAccountOnly = { preHandler: [requireSignedIn, requireSameUser] };

  app
    .get('/users', { name: 'users' }, async (_req, reply) => {
      const users = await findAll(app.db);
      reply.render('users/index', { users });
      return reply;
    })
    .get('/users/new', { name: 'newUser' }, (_req, reply) => {
      reply.render('users/new', { user: {} });
    })
    .get('/users/:id/edit', { name: 'editUser', ...ownAccountOnly }, async (req, reply) => {
      reply.render('users/edit', { user: toFormValues(req.user) });
      return reply;
    })
    .post('/users', async (req, reply) => {
      const data = normalize(req.body?.data);
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.users.create.error'));
        reply.render('users/new', { user: toFormValues(data), errors });
        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.users.create.success'));
      reply.redirect(app.reverse('root'));
      return reply;
    })
    .patch('/users/:id', { name: 'user', ...ownAccountOnly }, async (req, reply) => {
      const { id } = req.user;
      const data = normalize(req.body?.data);
      const errors = await validate(app.db, data, id);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.users.update.error'));
        reply.render('users/edit', { user: { id, ...toFormValues(data) }, errors });
        return reply;
      }

      await update(app.db, id, data);
      req.flash('info', i18next.t('flash.users.update.success'));
      reply.redirect(app.reverse('users'));
      return reply;
    })
    .delete('/users/:id', ownAccountOnly, async (req, reply) => {
      try {
        await remove(app.db, req.user.id);
      } catch (e) {
        req.log.error(e);
        req.flash('error', i18next.t('flash.users.delete.error'));
        reply.redirect(app.reverse('users'));
        return reply;
      }

      await req.logOut();
      req.flash('info', i18next.t('flash.users.delete.success'));
      reply.redirect(app.reverse('users'));
      return reply;
    });
};
