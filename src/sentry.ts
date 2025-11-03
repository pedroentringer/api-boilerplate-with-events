import * as Sentry from '@sentry/node';

// Determina o ambiente de forma mais robusta
const isProduction = process.env.NODE_ENV === 'production';
const isDevelopment = process.env.NODE_ENV === 'development';

Sentry.init({
  enabled: isProduction,
  dsn:
    process.env.SENTRY_DSN ||
    'https://94ff8f961f7614788cbbf94f7dd7aeb9@o4509010352799744.ingest.us.sentry.io/4509592929828864',

  // Ambiente (development, staging, production)
  environment: process.env.NODE_ENV || 'development',

  // Release version
  release: process.env.APP_VERSION || '1.0.0',

  // Configurações de performance
  tracesSampleRate: isProduction ? 0.1 : 1.0,

  // Configurações de debug
  debug: isDevelopment,

  // Configurações de PII (Personal Identifiable Information)
  sendDefaultPii: isDevelopment,

  // Configurações de breadcrumbs
  beforeSend(event) {
    // Remove informações sensíveis antes de enviar
    if (event.request?.headers) {
      delete event.request.headers.authorization;
      delete event.request.headers['x-api-token'];
      delete event.request.headers['Authorization'];
      delete event.request.headers['X-API-Token'];
    }

    // Filtra eventos em desenvolvimento
    if (isDevelopment && event.level === 'info') {
      return null;
    }

    return event;
  },

  // Configurações de contexto
  initialScope: {
    tags: {
      service: 'lattechat-api',
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    },
  },

  // Configurações adicionais para produção
  ...(isProduction && {
    // Em produção, captura apenas erros não tratados
    autoSessionTracking: false,
    // Configurações de rate limiting
    maxBreadcrumbs: 50,
  }),
});
