// @ts-check

import _ from 'lodash';
import i18next from 'i18next';
import { create, findAll, findById, normalize, remove, update, validate } from '../lib/statuses.js';
import { requireNumericId, requireSignedIn } from '../lib/guards.js';

export default (app) => {
  const signedIn = { preHandler: [requireSignedIn(app)] };
  const signedInWithId = { preHandler: [requireSignedIn(app), requireNumericId(app)] };

  // Busca el estado de la ruta o responde 404.
  const loadStatus = async (req) => {
    const status = await findById(app.db, Number(req.params.id));
    if (!status) {
      throw app.httpErrors.notFound();
    }
    return status;
  };

  app
    .get('/statuses', { name: 'statuses', ...signedIn }, async (_req, reply) => {
      const statuses = await findAll(app.db);
      reply.render('statuses/index', { statuses });
      return reply;
    })
    .get('/statuses/new', { name: 'newStatus', ...signedIn }, (_req, reply) => {
      reply.render('statuses/new', { status: {} });
    })
    .get('/statuses/:id/edit', { name: 'editStatus', ...signedInWithId }, async (req, reply) => {
      const status = await loadStatus(req);
      reply.render('statuses/edit', { status });
      return reply;
    })
    .post('/statuses', signedIn, async (req, reply) => {
      const data = normalize(req.body?.data);
      const errors = validate(data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.statuses.create.error'));
        reply.render('statuses/new', { status: data, errors });
        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.statuses.create.success'));
      reply.redirect(app.reverse('statuses'));
      return reply;
    })
    .patch('/statuses/:id', { name: 'status', ...signedInWithId }, async (req, reply) => {
      const { id } = await loadStatus(req);
      const data = normalize(req.body?.data);
      const errors = validate(data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.statuses.update.error'));
        reply.render('statuses/edit', { status: { id, ...data }, errors });
        return reply;
      }

      await update(app.db, id, data);
      req.flash('info', i18next.t('flash.statuses.update.success'));
      reply.redirect(app.reverse('statuses'));
      return reply;
    })
    .delete('/statuses/:id', signedInWithId, async (req, reply) => {
      const { id } = await loadStatus(req);
      try {
        await remove(app.db, id);
        req.flash('info', i18next.t('flash.statuses.delete.success'));
      } catch (e) {
        // Por ejemplo, si el estado está asignado a alguna tarea.
        req.log.error(e);
        req.flash('error', i18next.t('flash.statuses.delete.error'));
      }
      reply.redirect(app.reverse('statuses'));
      return reply;
    });
};
