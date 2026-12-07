import { Component, Input } from '@angular/core';
import { StoredTrip } from '../../models';
import { bookingLinks, buildRouteUrl, tripDates } from '../../trip-utils';

@Component({
  selector: 'app-resource-links',
  template: `
    <section class="resource-panel" aria-labelledby="resources-title">
      <div class="section-heading compact">
        <div><p class="eyebrow">Before you go</p><h2 id="resources-title">Book and read up</h2></div>
      </div>
      <div class="resource-grid">
        <a [href]="flightsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">✈</span><b>Flights</b><small>Google Flights</small></a>
        <a [href]="hotelsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌂</span><b>Hotels</b><small>Booking.com</small></a>
        <a [href]="airbnbUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌂</span><b>Vacation stays</b><small>Airbnb</small></a>
        <a [href]="googleHotelsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▦</span><b>Compare hotels</b><small>Google Hotels</small></a>
        <a [href]="mapsUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌖</span><b>{{ mapsDayLabel }}</b><small>Google Maps</small></a>
        <a [href]="redditUrl" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">◎</span><b>Tips from travelers</b><small>Reddit</small></a>
      </div>
      <p class="external-note">Flight, hotel and rental searches open in a new tab with your dates filled in: {{ datesNote }}.</p>
    </section>
  `
})
export class ResourceLinks {
  @Input({ required: true }) trip!: StoredTrip;

  private get destination(): string { return encodeURIComponent(this.trip.destination); }
  get flightsUrl(): string { return bookingLinks(this.trip).flights; }
  get hotelsUrl(): string { return bookingLinks(this.trip).hotels; }
  get airbnbUrl(): string { return bookingLinks(this.trip).airbnb; }
  get googleHotelsUrl(): string { return bookingLinks(this.trip).googleHotels; }
  get redditUrl(): string { return `https://www.reddit.com/search/?q=${this.destination}%20travel%20tips`; }
  get datesNote(): string {
    const { checkIn, checkOut, nights } = tripDates(this.trip);
    const format = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    const people = this.trip.budget?.travelers ?? 1;
    return `${format(checkIn)} to ${format(checkOut)}, ${nights} ${nights === 1 ? 'night' : 'nights'}, ${people} ${people === 1 ? 'traveler' : 'travelers'}`;
  }
  get mapsUrl(): string {
    // The Day 1 card follows the first day that still has stops, so it never points at an empty route.
    const day = this.trip.days.find((item) => item.stops.length) ?? this.trip.days[0];
    return buildRouteUrl(day?.stops ?? [], this.trip.destination, this.trip.preferences.transportation, this.trip.stayAt);
  }
  get mapsDayLabel(): string {
    const day = this.trip.days.find((item) => item.stops.length);
    return day ? `Day ${day.day} route` : 'Destination map';
  }
}
