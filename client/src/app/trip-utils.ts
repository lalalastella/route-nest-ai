import { ItineraryDay, StopMove, StoredTrip, Stop, Transportation } from './models';

/** YYYY-MM-DD in the traveler's own time zone (toISOString() would give the UTC date). */
export function localDateString(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/**
 * Google Maps directions link for one day's stops, in order.
 * With a home base (the hotel), the route leaves from it and comes back to it.
 * Transit directions do not support waypoints, so only two points are sent: hotel to first stop,
 * or first stop to last stop.
 */
export function buildRouteUrl(stops: Stop[], destination: string, transportation: Transportation, base?: string): string {
  if (!stops.length) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(base ? `${base}, ${destination}` : destination)}`;
  const place = (name: string) => `${name}, ${destination}`;
  const names = stops.map((stop) => stop.name);
  const points = base ? [base, ...names, base] : names;
  if (transportation === 'transit') points.splice(2);
  const params = new URLSearchParams({ api: '1', origin: place(points[0]), destination: place(points.at(-1)!), travelmode: transportation });
  if (points.length > 2) params.set('waypoints', points.slice(1, -1).map(place).join('|'));
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/** The trip's first sight, or its first stop if it has no sights. Used as the trip's cover photo. */
export function coverStopName(trip: StoredTrip): string | null {
  const stops = trip.days.flatMap((day) => day.stops);
  return (stops.find((stop) => stop.category === 'attraction') ?? stops[0])?.name ?? null;
}

/** Check in on Day 1, check out the morning after the last day. */
export function tripDates(trip: StoredTrip): { checkIn: string; checkOut: string; nights: number } {
  const checkIn = trip.days[0]?.date ?? trip.preferences.startDate;
  const nights = Math.max(trip.days.length, 1);
  return { checkIn, checkOut: addDays(checkIn, nights), nights };
}

export function travelersFor(trip: StoredTrip): number {
  return trip.budget?.travelers ?? 1;
}

export function bookingLinks(trip: StoredTrip) {
  const { checkIn, checkOut } = tripDates(trip);
  const adults = String(travelersFor(trip));
  const city = trip.destination;
  const flightQuery = `Flights to ${city} on ${checkIn} through ${checkOut}${adults === '1' ? '' : ` for ${adults} adults`}`;
  return {
    flights: `https://www.google.com/travel/flights?q=${encodeURIComponent(flightQuery)}`,
    hotels: hotelSearchUrl(city, trip),
    airbnb: `https://www.airbnb.com/s/homes?${queryString({ query: city, checkin: checkIn, checkout: checkOut, adults })}`,
    googleHotels: `https://www.google.com/travel/search?q=${encodeURIComponent(`Hotels in ${city} ${checkIn} to ${checkOut}`)}`
  };
}

/** Booking.com search with the trip's dates and party size. Pass a hotel name to look up that one hotel. */
export function hotelSearchUrl(query: string, trip: StoredTrip): string {
  const { checkIn, checkOut } = tripDates(trip);
  const params = queryString({
    ss: query, checkin: checkIn, checkout: checkOut,
    group_adults: String(travelersFor(trip)), no_rooms: '1', group_children: '0'
  });
  return `https://www.booking.com/searchresults.html?${params}`;
}

/** Like URLSearchParams, but spaces become %20 instead of +, which every booking site reads the same way. */
function queryString(params: Record<string, string>): string {
  return Object.entries(params).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');
}

/**
 * Returns new days with one stop moved. Within a day the time slots stay put and the stops trade places,
 * so the day still reads in time order. A stop sent to another day goes last, 30 minutes after the
 * previous last stop ends.
 */
export function moveStop(days: ItineraryDay[], move: StopMove): ItineraryDay[] {
  const from = days.find((day) => day.stops.some((stop) => stop.id === move.id));
  if (!from) return days;
  const index = from.stops.findIndex((stop) => stop.id === move.id);

  if (move.to === 'up' || move.to === 'down') {
    const other = index + (move.to === 'up' ? -1 : 1);
    if (other < 0 || other >= from.stops.length) return days;
    const stops = [...from.stops];
    [stops[index], stops[other]] = [
      { ...stops[other], startTime: stops[index].startTime },
      { ...stops[index], startTime: stops[other].startTime }
    ];
    return days.map((day) => day === from ? { ...day, stops } : day);
  }

  const target = days.find((day) => day.day === move.to);
  if (!target || target === from) return days;
  const stop = from.stops[index];
  const last = target.stops.at(-1);
  const moved = last ? { ...stop, startTime: timeAfter(last) } : stop;
  return days.map((day) => {
    if (day === from) return { ...day, stops: day.stops.filter((item) => item.id !== stop.id) };
    if (day === target) return { ...day, stops: [...day.stops, moved] };
    return day;
  });
}

function timeAfter(stop: Stop): string {
  const [hours, minutes] = stop.startTime.split(':').map(Number);
  const raw = hours * 60 + minutes + stop.durationMinutes + 30;
  const total = Math.min(Math.ceil(raw / 15) * 15, 23 * 60 + 45);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Rain or snow at or above this chance gets a heads-up on the day. */
export const WET_DAY_CHANCE = 50;

const OUTDOOR_WORDS = /\b(park|gardens|beach|trail|pier|waterfront|viewpoint|lookout|overlook|zoo|lake|falls|bridge|plaza|boardwalk|harbor|canyon|hike)\b/i;

/** A guess from the name only; the API doesn't say whether a stop is indoors. */
export function looksOutdoors(stop: Stop): boolean {
  return stop.category === 'attraction' && OUTDOOR_WORDS.test(stop.name);
}

/** An .ics file with one event per stop. Times are "floating", so they read as local time at the destination. */
export function buildCalendar(trip: StoredTrip, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const events = trip.days.flatMap((day) => day.stops.map((stop) => {
    const start = calendarTime(day.date, stop.startTime, 0);
    const end = calendarTime(day.date, stop.startTime, stop.durationMinutes);
    return [
      'BEGIN:VEVENT',
      `UID:${stop.id}-${trip.id}@routenest`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeText(stop.name)}`,
      `LOCATION:${escapeText(`${stop.name}, ${trip.destination}`)}`,
      `DESCRIPTION:${escapeText(`Day ${day.day} of your ${trip.destination} trip. ${stop.reason}`)}`,
      'END:VEVENT'
    ];
  }));
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RouteNest AI//Trip//EN', 'CALSCALE:GREGORIAN', ...events.flat(), 'END:VCALENDAR'];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

function calendarTime(date: string, time: string, plusMinutes: number): string {
  const [hours, minutes] = time.split(':').map(Number);
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCMinutes(hours * 60 + minutes + plusMinutes);
  return value.toISOString().slice(0, 19).replace(/[-:]/g, '');
}

function escapeText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/**
 * iCalendar lines may be at most 75 bytes; longer ones continue on a line that starts with a space.
 * Count bytes, not characters, so a name like "Café" doesn't push a line over, and never split a character.
 */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = parts.length ? 74 : 75;
    if (bytes + size > limit) { parts.push(current); current = ''; bytes = 0; }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/** WMO weather codes as returned by Open-Meteo. */
export function describeWeather(code: number): { icon: string; label: string } {
  const { icon, label } = weatherFor(code);
  // U+FE0E asks for the plain text glyph, so ☔ and ❄ don't turn into color emoji next to ☀.
  return { icon: `${icon}\uFE0E`, label };
}

function weatherFor(code: number): { icon: string; label: string } {
  if (code === 0) return { icon: '☀', label: 'Clear' };
  if (code <= 2) return { icon: '◒', label: 'Partly cloudy' };
  if (code === 3) return { icon: '☁', label: 'Overcast' };
  if (code === 45 || code === 48) return { icon: '≋', label: 'Fog' };
  if (code >= 51 && code <= 57) return { icon: '☂', label: 'Drizzle' };
  if (code >= 61 && code <= 67) return { icon: '☔', label: 'Rain' };
  if (code >= 71 && code <= 77) return { icon: '❄', label: 'Snow' };
  if (code >= 80 && code <= 82) return { icon: '☔', label: 'Rain showers' };
  if (code === 85 || code === 86) return { icon: '❄', label: 'Snow showers' };
  if (code >= 95) return { icon: 'ϟ', label: 'Thunderstorms' };
  return { icon: '◒', label: 'Mixed conditions' };
}
