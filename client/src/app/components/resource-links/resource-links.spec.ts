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
