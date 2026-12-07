import { ItineraryRequest, StoredTrip } from './models';
import { addDays } from './trip-utils';

export const SAMPLE_REQUEST: ItineraryRequest = {
  destination: 'Seattle, Washington', startDate: '2026-12-10', days: 3,
  styles: ['relaxed', 'photography', 'food'], budgetLevel: 'medium', pace: 'light', transportation: 'driving'
};

/**
 * The planner passes a start date a few days out so the sample always falls inside the
 * 16-day forecast window. Tests call it without arguments and get the fixed contract date.
 */
export function createSampleTrip(startDate = SAMPLE_REQUEST.startDate): StoredTrip {
  const now = new Date().toISOString();
  return {
    id: 'draft', createdAt: now, updatedAt: now, source: 'sample', preferences: { ...SAMPLE_REQUEST, startDate },
    destination: 'Seattle, Washington',
    summary: 'A relaxed three-day Seattle route built around waterfront views, local food, and easy photo stops.',
    lodgingSuggestions: [
      { name: 'The Edgewater Hotel', neighborhood: 'Downtown Waterfront', costLevel: '$$$', reason: 'Waterfront views and a short ride from several planned stops.' },
      { name: 'The Maxwell Hotel', neighborhood: 'Queen Anne', costLevel: '$$', reason: 'A colorful home base near Seattle Center and transit.' }
    ],
    days: [
      { day: 1, date: startDate, walkingMilesEstimate: 2.5, stops: [
        { id: 'day1-stop1', name: 'Pike Place Market', category: 'attraction', startTime: '09:30', durationMinutes: 90, estimatedCostUSD: 0, reason: 'A lively start for food browsing and candid photos.' },
        { id: 'day1-stop2', name: 'Pike Place Chowder', category: 'restaurant', startTime: '12:00', durationMinutes: 75, estimatedCostUSD: 35, reason: 'A popular casual lunch inside the market area.' },
        { id: 'day1-stop3', name: 'Olympic Sculpture Park', category: 'attraction', startTime: '14:30', durationMinutes: 90, estimatedCostUSD: 0, reason: 'Waterfront views with an easy, scenic walk.' }
      ]},
      { day: 2, date: addDays(startDate, 1), walkingMilesEstimate: 2.2, stops: [
        { id: 'day2-stop1', name: 'Chihuly Garden and Glass', category: 'attraction', startTime: '10:00', durationMinutes: 90, estimatedCostUSD: 35, reason: 'Colorful indoor exhibits for a relaxed photo morning.' },
        { id: 'day2-stop2', name: 'Tilikum Place Cafe', category: 'restaurant', startTime: '12:15', durationMinutes: 75, estimatedCostUSD: 30, reason: 'A neighborhood lunch close to Seattle Center.' },
        { id: 'day2-stop3', name: 'Kerry Park', category: 'attraction', startTime: '15:00', durationMinutes: 60, estimatedCostUSD: 0, reason: 'A classic skyline viewpoint requiring little walking.' }
      ]},
      { day: 3, date: addDays(startDate, 2), walkingMilesEstimate: 2.4, stops: [
        { id: 'day3-stop1', name: 'Museum of Pop Culture', category: 'attraction', startTime: '10:00', durationMinutes: 120, estimatedCostUSD: 35, reason: 'An indoor cultural stop in a photogenic building.' },
        { id: 'day3-stop2', name: 'Serious Pie Downtown', category: 'restaurant', startTime: '12:45', durationMinutes: 75, estimatedCostUSD: 28, reason: 'A central lunch that fits the moderate budget.' },
        { id: 'day3-stop3', name: 'Seattle Central Library', category: 'attraction', startTime: '15:00', durationMinutes: 75, estimatedCostUSD: 0, reason: 'Striking architecture and a calm final stop.' }
      ]}
    ]
  };
}
