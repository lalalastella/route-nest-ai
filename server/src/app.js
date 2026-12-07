import cors from 'cors';
import express from 'express';
import { generateItinerary } from './ai.js';
import { errorEnvelope } from './errors.js';
import { getPlaceImage } from './place-image.js';
import { validateItineraryRequest, validatePlaceImageQuery, validateWeatherQuery } from './validation.js';
import { getWeather } from './weather.js';

export function createApp(dependencies = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:4200' }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_request, response) => response.json({ ok: true, data: { status: 'ready' } }));

  app.post('/api/itinerary', async (request, response, next) => {
    try {
      const input = validateItineraryRequest(request.body);
      const data = await (dependencies.generateItinerary ?? generateItinerary)(input);
      response.json({ ok: true, data });
    } catch (error) { next(error); }
  });

  app.get('/api/weather', async (request, response, next) => {
    try {
      const input = validateWeatherQuery(request.query);
      const data = await (dependencies.getWeather ?? getWeather)(input);
      response.json({ ok: true, data });
    } catch (error) { next(error); }
  });

  app.get('/api/place-image', async (request, response, next) => {
    try {
      const input = validatePlaceImageQuery(request.query);
      const data = await (dependencies.getPlaceImage ?? getPlaceImage)(input);
      response.json({ ok: true, data });
    } catch (error) { next(error); }
  });

  app.use((_request, response) => response.status(404).json({
    ok: false,
    error: { code: 'NOT_FOUND', message: 'API route not found.', retryable: false }
  }));

  app.use((error, _request, response, _next) => {
    const result = errorEnvelope(error);
    response.status(result.status).json(result.body);
  });

  return app;
}
