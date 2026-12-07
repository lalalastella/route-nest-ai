import { AppError } from './errors.js';
import { PACE_STOP_LIMIT, validateGeneratedItinerary } from './validation.js';

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

const itinerarySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['summary', 'lodgingSuggestions', 'days'],
  properties: {
    summary: { type: 'string' },
    lodgingSuggestions: {
      type: 'array', minItems: 1, maxItems: 2,
      items: {
        type: 'object', additionalProperties: false,
        required: ['name', 'neighborhood', 'costLevel', 'reason'],
        properties: {
          name: { type: 'string' }, neighborhood: { type: 'string' },
          costLevel: { type: 'string', enum: ['$', '$$', '$$$'] }, reason: { type: 'string' }
        }
      }
    },
    days: {
      type: 'array',
      items: {
        type: 'object', additionalProperties: false,
        required: ['day', 'date', 'walkingMilesEstimate', 'stops'],
        properties: {
          day: { type: 'integer' }, date: { type: 'string' }, walkingMilesEstimate: { type: 'number', minimum: 0 },
          stops: {
            type: 'array',
            items: {
              type: 'object', additionalProperties: false,
              required: ['id', 'name', 'category', 'startTime', 'durationMinutes', 'estimatedCostUSD', 'reason'],
              properties: {
                id: { type: 'string' }, name: { type: 'string' }, category: { type: 'string', enum: ['attraction', 'restaurant'] },
                startTime: { type: 'string' }, durationMinutes: { type: 'integer', minimum: 15 },
                estimatedCostUSD: { type: 'number', minimum: 0 }, reason: { type: 'string' }
              }
            }
          }
        }
      }
    }
  }
};

function buildMessages(request, previousError) {
  const constraint = `Create exactly ${request.days} day(s), starting ${request.startDate}, with no more than ${PACE_STOP_LIMIT[request.pace]} stops per day. Each day must contain at least one attraction and one restaurant. Use real, well-known places; do not invent street addresses. Keep activities between 09:00 and 20:00. IDs must be unique.`;
  return [
    { role: 'system', content: 'You are RouteNest, a careful U.S. travel planner. Return only data matching the supplied JSON schema. Costs and walking miles are estimates.' },
    { role: 'user', content: `${constraint}\nDestination: ${request.destination}\nStyles: ${request.styles.join(', ')}\nBudget: ${request.budgetLevel}\nPace: ${request.pace}\nTransportation: ${request.transportation}${previousError ? `\nCorrect this validation problem from the prior attempt: ${previousError}` : ''}` }
  ];
}

async function callOpenAI(request, previousError, { fetchImpl, apiKey, model, timeoutMs }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(OPENAI_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: buildMessages(request, previousError),
        temperature: 0.5,
        response_format: { type: 'json_schema', json_schema: { name: 'routenest_itinerary', strict: true, schema: itinerarySchema } }
      }),
      signal: controller.signal
    });
    if (!response.ok) throw new AppError('AI_UNAVAILABLE', 'The itinerary service is temporarily unavailable.', 503, true);
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (!content) throw new Error('The AI returned no itinerary.');
    return JSON.parse(content);
  } catch (error) {
    if (error?.name === 'AbortError') throw new AppError('AI_TIMEOUT', 'Itinerary generation took too long. Please retry.', 504, true, error);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateItinerary(request, options = {}) {
  const apiKey = options.apiKey ?? process.env.OPENAI_API_KEY;
  if (!apiKey) throw new AppError('AI_NOT_CONFIGURED', 'AI generation is not configured. Load the Sample Trip instead.', 503, false);
  const config = {
    apiKey,
    fetchImpl: options.fetchImpl ?? fetch,
    model: options.model ?? process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
    timeoutMs: options.timeoutMs ?? 45000
  };

  let validationMessage = '';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const generated = await callOpenAI(request, validationMessage, config);
      return validateGeneratedItinerary(generated, request);
    } catch (error) {
      if (error instanceof AppError) throw error;
      validationMessage = error instanceof Error ? error.message : 'Invalid JSON response.';
    }
  }
  throw new AppError('AI_INVALID_RESPONSE', 'The generated itinerary did not pass validation. Please retry.', 502, true);
}
