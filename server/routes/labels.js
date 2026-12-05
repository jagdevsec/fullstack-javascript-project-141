// @ts-check

import _ from 'lodash';
import i18next from 'i18next';
import { create, findAll, findById, normalize, remove, update, validate } from '../lib/labels.js';
import { requireNumericId, requireSignedIn } from '../lib/guards.js';

export default (app) => {
  const signedIn = { preHandler: [requireSignedIn(app)] };
  const signedInWithId = { preHandler: [requireSignedIn(app), requireNumericId(app)] };

  // Busca el estado de la ruta o responde 404.
  const loadLabel = async (req) => {
    const label = await findById(app.db, Number(req.params.id));
    if (!label) {
      throw app.httpErrors.notFound();
    }
    return label;
  };

  app
    .get('/labels', { name: 'labels', ...signedIn }, async (_req, reply) => {
      const labels = await findAll(app.db);
      reply.render('labels/index', { labels });
      return reply;
    })
    .get('/labels/new', { name: 'newLabel', ...signedIn }, (_req, reply) => {
      reply.render('labels/new', { label: {} });
    })
    .get('/labels/:id/edit', { name: 'editLabel', ...signedInWithId }, async (req, reply) => {
      const label = await loadLabel(req);
      reply.render('labels/edit', { label });
      return reply;
    })
    .post('/labels', signedIn, async (req, reply) => {
      const data = normalize(req.body?.data);
      const errors = validate(data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.labels.create.error'));
        reply.render('labels/new', { label: data, errors });
        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.labels.create.success'));
      reply.redirect(app.reverse('labels'));
      return reply;
    })
    .patch('/labels/:id', { name: 'label', ...signedInWithId }, async (req, reply) => {
      const { id } = await loadLabel(req);
      const data = normalize(req.body?.data);
      const errors = validate(data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.labels.update.error'));
        reply.render('labels/edit', { label: { id, ...data }, errors });
        return reply;
      }

      await update(app.db, id, data);
      req.flash('info', i18next.t('flash.labels.update.success'));
      reply.redirect(app.reverse('labels'));
      return reply;
    })
    .delete('/labels/:id', signedInWithId, async (req, reply) => {
      const { id } = await loadLabel(req);
      try {
        await remove(app.db, id);
        req.flash('info', i18next.t('flash.labels.delete.success'));
      } catch (e) {
        // Por ejemplo, si la etiqueta está asignada a alguna tarea.
        req.log.error(e);
        req.flash('error', i18next.t('flash.labels.delete.error'));
      }
      reply.redirect(app.reverse('labels'));
      return reply;
    });
};
