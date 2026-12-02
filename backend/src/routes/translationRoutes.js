import { Router } from 'express';
import { SUPPORTED_LANGUAGES } from '../config/languages.js';

export function createTranslationRouter(translationService) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json(translationService.getHealthStatus());
  });

  router.get('/languages', (_req, res) => {
    res.json({ languages: SUPPORTED_LANGUAGES });
  });

  router.post('/translate', async (req, res, next) => {
    try {
      const { text, sourceLanguage = 'auto', targetLanguage } = req.body || {};
      const result = await translationService.translate({
        text,
        sourceLanguage,
        targetLanguage,
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.post('/detect', async (req, res, next) => {
    try {
      const { text } = req.body || {};
      const result = await translationService.detect({ text });
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
