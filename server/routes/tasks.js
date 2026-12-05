// @ts-check

import _ from 'lodash';
import i18next from 'i18next';
import {
  create,
  findAll,
  findById,
  normalize,
  parseFilter,
  remove,
  update,
  validate,
} from '../lib/tasks.js';
import { findAll as findAllStatuses } from '../lib/statuses.js';
import { findAll as findAllUsers } from '../lib/users.js';
import { findAll as findAllLabels } from '../lib/labels.js';
import { requireNumericId, requireSignedIn } from '../lib/guards.js';

export default (app) => {
  const signedIn = { preHandler: [requireSignedIn(app)] };
  const signedInWithId = { preHandler: [requireSignedIn(app), requireNumericId(app)] };

  // Busca la tarea de la ruta o responde 404.
  const loadTask = async (req) => {
    const task = await findById(app.db, Number(req.params.id));
    if (!task) {
      throw app.httpErrors.notFound();
    }
    return task;
  };

  // Opciones de las listas de selección (formulario de la tarea y filtro).
  const renderForm = async (reply, view, locals) => {
    const [statuses, users, labels] = await Promise.all([
      findAllStatuses(app.db),
      findAllUsers(app.db),
      findAllLabels(app.db),
    ]);
    reply.render(view, { statuses, users, labels, ...locals });
    return reply;
  };

  app
    .get('/tasks', { name: 'tasks', ...signedIn }, async (req, reply) => {
      const filter = parseFilter(req.query, req.user.id);
      const tasks = await findAll(app.db, filter);
      return renderForm(reply, 'tasks/index', { tasks, filter });
    })
    .get('/tasks/new', { name: 'newTask', ...signedIn }, (_req, reply) =>
      renderForm(reply, 'tasks/new', { task: {} }),
    )
    .get('/tasks/:id', { name: 'task', ...signedInWithId }, async (req, reply) => {
      const task = await loadTask(req);
      reply.render('tasks/show', { task });
      return reply;
    })
    .get('/tasks/:id/edit', { name: 'editTask', ...signedInWithId }, async (req, reply) => {
      const task = await loadTask(req);
      // el formulario trabaja con los ids de las etiquetas
      const formValues = { ...task, labels: task.labels.map(({ id }) => id) };
      return renderForm(reply, 'tasks/edit', { task: formValues });
    })
    .post('/tasks', signedIn, async (req, reply) => {
      const data = normalize(req.body?.data);
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.tasks.create.error'));
        return renderForm(reply, 'tasks/new', { task: data, errors });
      }

      await create(app.db, data, req.user.id);
      req.flash('info', i18next.t('flash.tasks.create.success'));
      reply.redirect(app.reverse('tasks'));
      return reply;
    })
    .patch('/tasks/:id', signedInWithId, async (req, reply) => {
      const { id } = await loadTask(req);
      const data = normalize(req.body?.data);
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.tasks.update.error'));
        return renderForm(reply, 'tasks/edit', { task: { id, ...data }, errors });
      }

      await update(app.db, id, data);
      req.flash('info', i18next.t('flash.tasks.update.success'));
      reply.redirect(app.reverse('tasks'));
      return reply;
    })
    .delete('/tasks/:id', signedInWithId, async (req, reply) => {
      const task = await loadTask(req);
      if (task.creatorId !== req.user.id) {
        req.flash('error', i18next.t('flash.tasks.delete.forbidden'));
        reply.redirect(app.reverse('tasks'));
        return reply;
      }

      await remove(app.db, task.id);
      req.flash('info', i18next.t('flash.tasks.delete.success'));
      reply.redirect(app.reverse('tasks'));
      return reply;
    });
};
