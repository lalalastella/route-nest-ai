import { createSampleTrip } from '../../sample-trip';
import { ResourceLinks } from './resource-links';

describe('ResourceLinks', () => {
  it('builds destination-specific external links', () => {
    const component = new ResourceLinks();
    component.trip = createSampleTrip();
    expect(component.flightsUrl).toContain('Seattle%2C%20Washington');
    expect(component.hotelsUrl).toContain('Seattle%2C%20Washington');
    expect(component.airbnbUrl).toContain('Seattle%2C%20Washington');
    expect(component.googleHotelsUrl).toContain('Seattle%2C%20Washington');
    expect(component.redditUrl).toContain('Seattle%2C%20Washington');
  });

  it('uses intermediate stops as driving waypoints', () => {
    const component = new ResourceLinks();
    component.trip = createSampleTrip();
    expect(component.mapsUrl).toContain('travelmode=driving');
    expect(component.mapsUrl).toContain('waypoints=Pike+Place+Chowder');
  });

  it('omits waypoints for transit compatibility', () => {
    const component = new ResourceLinks();
    component.trip = createSampleTrip();
    component.trip.preferences.transportation = 'transit';
    expect(component.mapsUrl).toContain('travelmode=transit');
    expect(component.mapsUrl).not.toContain('waypoints=');
  });
});

describe('ResourceLinks with trip details', () => {
  it('fills in the trip dates and party size on booking searches', () => {
    const component = new ResourceLinks();
    component.trip = { ...createSampleTrip(), budget: { travelers: 2, flightsUSD: null, hotelPerNightUSD: null } };
    expect(component.hotelsUrl).toContain('checkin=2026-12-10&checkout=2026-12-13&group_adults=2');
    expect(component.airbnbUrl).toContain('checkin=2026-12-10&checkout=2026-12-13&adults=2');
    expect(decodeURIComponent(component.flightsUrl)).toContain('on 2026-12-10 through 2026-12-13 for 2 adults');
    expect(component.datesNote).toBe('Dec 10 to Dec 13, 3 nights, 2 travelers');
  });

  it('routes Day 1 from the chosen hotel and back', () => {
    const component = new ResourceLinks();
    component.trip = { ...createSampleTrip(), stayAt: 'The Maxwell Hotel' };
    const url = new URL(component.mapsUrl);
    expect(url.searchParams.get('origin')).toBe('The Maxwell Hotel, Seattle, Washington');
    expect(url.searchParams.get('destination')).toBe('The Maxwell Hotel, Seattle, Washington');
    expect(url.searchParams.get('waypoints')?.split('|')).toHaveLength(3);
  });
});
