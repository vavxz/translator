import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { loadConfig } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createTranslationRouter } from './routes/translationRoutes.js';
import { createTranslationService } from './services/translationService.js';

export function createApp({
  config = loadConfig(),
  translationService = null,
} = {}) {
  const app = express();
  const service = translationService || createTranslationService({ config });

  app.use(helmet());

  const allowedOrigins = config.frontendOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
    })
  );

  app.use(express.json({ limit: '64kb' }));

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please wait a moment before translating again.',
      },
    },
  });

  app.use('/api', apiLimiter, createTranslationRouter(service));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
