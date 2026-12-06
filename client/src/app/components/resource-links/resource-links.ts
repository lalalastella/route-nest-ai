import { Component, Input } from '@angular/core';
import { StoredTrip } from '../../models';

@Component({
  selector: 'app-resource-links',
  template: `
    <section class="resource-panel" aria-labelledby="resources-title">
      <div class="section-heading compact">
        <div><p class="eyebrow">Continue planning</p><h2 id="resources-title">Book and research</h2></div>
      </div>
      <div class="resource-grid">
        <a [href]="flightsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">✈</span><b>Flights</b><small>Google Flights</small></a>
        <a [href]="hotelsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌂</span><b>Hotels</b><small>Booking.com</small></a>
        <a [href]="airbnbUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌂</span><b>Vacation stays</b><small>Airbnb</small></a>
        <a [href]="googleHotelsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▦</span><b>Compare hotels</b><small>Google Hotels</small></a>
        <a [href]="mapsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌖</span><b>Day 1 route</b><small>Google Maps</small></a>
        <a [href]="redditUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">◎</span><b>Traveler tips</b><small>Reddit search</small></a>
      </div>
      <p class="external-note">Links open external sites. Prices and availability are confirmed there, not inside RouteNest.</p>
    </section>
  `
})
export class ResourceLinks {
  @Input({ required: true }) trip!: StoredTrip;

  private get destination(): string { return encodeURIComponent(this.trip.destination); }
  get flightsUrl(): string { return `https://www.google.com/travel/flights?q=Flights%20to%20${this.destination}`; }
  get hotelsUrl(): string { return `https://www.booking.com/searchresults.html?ss=${this.destination}`; }
  get airbnbUrl(): string { return `https://www.airbnb.com/s/homes?query=${this.destination}`; }
  get googleHotelsUrl(): string { return `https://www.google.com/travel/search?q=Hotels%20in%20${this.destination}`; }
  get redditUrl(): string { return `https://www.reddit.com/search/?q=${this.destination}%20travel%20tips`; }
  get mapsUrl(): string {
    const stops = this.trip.days[0]?.stops ?? [];
    if (!stops.length) return `https://www.google.com/maps/search/?api=1&query=${this.destination}`;
    const params = new URLSearchParams({ api: '1', origin: `${stops[0].name}, ${this.trip.destination}`, destination: `${stops.at(-1)!.name}, ${this.trip.destination}`, travelmode: this.trip.preferences.transportation });
    if (this.trip.preferences.transportation !== 'transit' && stops.length > 2) params.set('waypoints', stops.slice(1, -1).map((stop) => `${stop.name}, ${this.trip.destination}`).join('|'));
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }
}
