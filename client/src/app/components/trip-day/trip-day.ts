import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ItineraryDay, Stop, StopMove, Transportation, WeatherDay } from '../../models';
import { WET_DAY_CHANCE, buildRouteUrl, looksOutdoors } from '../../trip-utils';
import { PlaceCard } from '../place-card/place-card';

@Component({
  selector: 'app-trip-day',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, PlaceCard],
  template: `
    <section class="trip-day" [attr.aria-labelledby]="'day-' + day.day">
      <header class="day-header">
        <div class="day-number" aria-hidden="true">{{ day.day }}</div>
        <div>
          <p class="eyebrow">Day {{ day.day }}</p>
          <h2 [id]="'day-' + day.day" tabindex="-1">{{ day.date | date:'EEEE, MMMM d':'UTC' }}</h2>
        </div>
        <div class="day-totals">
          <span>{{ day.walkingMilesEstimate | number:'1.1-1' }} mi <small>walking, est.</small></span>
          <span>{{ dayCost | currency:'USD':'symbol':'1.0-0' }} <small>activities</small></span><span>{{ day.stops.length }} <small>{{ day.stops.length === 1 ? 'stop' : 'stops' }}</small></span>
        </div>
      </header>
      @if (isWet) {
        <p class="day-weather-note"><span class="note-icon" aria-hidden="true">☂&#xFE0E;</span> {{ weather!.precipitationProbabilityMax }}% chance of rain or snow this day. Have an indoor backup in mind for the outdoor stops.</p>
      }
      @if (day.stops.length) {
        <div class="route-line">
          @for (stop of day.stops; track stop.id; let first = $first, last = $last) {
            <app-place-card [stop]="stop" [destination]="destination" [first]="first" [last]="last" [otherDays]="otherDays"
              [wetChance]="wetChanceFor(stop)" (remove)="removeStop.emit($event)" (move)="moveStop.emit($event)" />
          }
        </div>
        <p class="day-route">
          <a class="day-route-link" [href]="routeUrl" target="_blank" rel="noopener noreferrer">
            Open Day {{ day.day }} in Google Maps<span class="sr-only"> (opens in a new tab)</span> ↗
          </a>
          @if (stayAt) { <small>Starts and ends at {{ stayAt }}</small> }
        </p>
      } @else {
        <p class="day-empty">No stops left for this day. You can move one here from another day.</p>
      }
    </section>
  `
})
export class TripDay {
  @Input({ required: true }) day!: ItineraryDay;
  @Input({ required: true }) destination = '';
  @Input() transportation: Transportation = 'driving';
  /** Hotel the traveler picked; the day's map route leaves from and returns to it. */
  @Input() stayAt?: string;
  @Input() weather?: WeatherDay;
  @Input() dayNumbers: number[] = [];
  @Output() removeStop = new EventEmitter<string>();
  @Output() moveStop = new EventEmitter<StopMove>();

  get dayCost(): number { return this.day.stops.reduce((sum, stop) => sum + stop.estimatedCostUSD, 0); }
  get routeUrl(): string { return buildRouteUrl(this.day.stops, this.destination, this.transportation, this.stayAt); }
  get otherDays(): number[] { return this.dayNumbers.filter((day) => day !== this.day.day); }
  get isWet(): boolean { return (this.weather?.precipitationProbabilityMax ?? 0) >= WET_DAY_CHANCE; }
  wetChanceFor(stop: Stop): number | null { return this.isWet && looksOutdoors(stop) ? this.weather!.precipitationProbabilityMax : null; }
}
