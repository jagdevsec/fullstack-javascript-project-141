// @ts-check

import * as Sentry from '@sentry/node';

// El DSN llega por la variable de entorno SENTRY_DSN; sin ella (o en las pruebas) Sentry no se activa.
const dsn = process.env.SENTRY_DSN;
const mode = process.env.NODE_ENV || 'development';

export const isErrorTrackingEnabled = Boolean(dsn) && mode !== 'test';

if (isErrorTrackingEnabled) {
  Sentry.init({
    dsn,
    environment: mode,
    // Solo nos interesan los errores, no las métricas de rendimiento.
    tracesSampleRate: 0,
  });
}

/**
 * Conecta Sentry como manejador de errores de Fastify: los errores no controlados
 * (respuestas 5xx) se envían al servicio.
 */
export const setUpErrorTracking = (app) => {
  if (isErrorTrackingEnabled) {
    Sentry.setupFastifyErrorHandler(app);
  }
};
