import { createSampleTrip } from './sample-trip';
import { addDays, buildCalendar, buildRouteUrl, describeWeather, localDateString, looksOutdoors, moveStop, plural } from './trip-utils';

describe('trip utils', () => {
  it('uses the local calendar date, not the UTC one', () => {
    // 11:30 PM local time is already "tomorrow" in UTC for U.S. time zones.
    expect(localDateString(new Date(2026, 11, 6, 23, 30))).toBe('2026-12-06');
  });

  it('adds days across a month boundary', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('pluralizes counts', () => {
    expect(plural(1, 'day')).toBe('1 day');
    expect(plural(3, 'day')).toBe('3 days');
  });

  it('rebuilds a day route from the remaining stops', () => {
    const stops = createSampleTrip().days[0].stops.slice(1);
    const url = buildRouteUrl(stops, 'Seattle, Washington', 'walking');
    expect(url).toContain('origin=Pike+Place+Chowder');
    expect(url).toContain('travelmode=walking');
    expect(url).not.toContain('Pike+Place+Market');
  });

  it('falls back to a destination search when a day has no stops', () => {
    expect(buildRouteUrl([], 'Seattle, Washington', 'driving')).toBe('https://www.google.com/maps/search/?api=1&query=Seattle%2C%20Washington');
  });

  it('labels showers and fog instead of calling them thunderstorms', () => {
    expect(describeWeather(80).label).toBe('Rain showers');
    expect(describeWeather(85).label).toBe('Snow showers');
    expect(describeWeather(45).label).toBe('Fog');
    expect(describeWeather(95).label).toBe('Thunderstorms');
  });

  it('sends transit riders from the hotel to the first stop only', () => {
    const stops = createSampleTrip().days[0].stops;
    const url = new URL(buildRouteUrl(stops, 'Seattle, Washington', 'transit', 'The Maxwell Hotel'));
    expect(url.searchParams.get('origin')).toBe('The Maxwell Hotel, Seattle, Washington');
    expect(url.searchParams.get('destination')).toBe('Pike Place Market, Seattle, Washington');
    expect(url.searchParams.has('waypoints')).toBe(false);
  });

  it('swaps two stops but keeps the day in time order', () => {
    const days = moveStop(createSampleTrip().days, { id: 'day1-stop2', to: 'up' });
    expect(days[0].stops.map((stop) => [stop.id, stop.startTime])).toEqual([
      ['day1-stop2', '09:30'], ['day1-stop1', '12:00'], ['day1-stop3', '14:30']
    ]);
  });

  it('ignores a move past the top of the day', () => {
    const original = createSampleTrip().days;
    expect(moveStop(original, { id: 'day1-stop1', to: 'up' })).toBe(original);
  });

  it('moves a stop to the end of another day, after the last stop there', () => {
    const days = moveStop(createSampleTrip().days, { id: 'day1-stop3', to: 2 });
    expect(days[0].stops).toHaveLength(2);
    // Kerry Park starts 15:00 and lasts an hour, plus 30 minutes to get there.
    expect(days[1].stops.at(-1)).toMatchObject({ id: 'day1-stop3', startTime: '16:30' });
  });

  it('guesses outdoor stops from the name only for attractions', () => {
    const [market, chowder, park] = createSampleTrip().days[0].stops;
    expect(looksOutdoors(park)).toBe(true);
    expect(looksOutdoors(market)).toBe(false);
    expect(looksOutdoors(chowder)).toBe(false);
  });

  it('writes one calendar event per stop with escaped text', () => {
    const trip = createSampleTrip();
    const ics = buildCalendar(trip, new Date('2026-12-01T08:00:00Z'));
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(9);
    expect(ics).toContain('DTSTART:20261210T093000');
    expect(ics).toContain('DTEND:20261210T110000');
    expect(ics).toContain('LOCATION:Pike Place Market\\, Seattle\\, Washington');
    expect(ics.split('\r\n').every((line) => line.length <= 75)).toBe(true);
  });

  it('folds long calendar lines by bytes without splitting accented letters', () => {
    const trip = createSampleTrip();
    trip.days[0].stops[0] = { ...trip.days[0].stops[0], name: 'Café ' + 'é'.repeat(60) };
    const ics = buildCalendar(trip);
    const encoder = new TextEncoder();
    expect(ics.split('\r\n').every((line) => encoder.encode(line).length <= 75)).toBe(true);
    // Unfolding gives back the original text.
    expect(ics.replace(/\r\n /g, '')).toContain(`SUMMARY:Café ${'é'.repeat(60)}`);
  });
});
