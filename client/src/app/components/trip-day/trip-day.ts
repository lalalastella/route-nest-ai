import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ItineraryDay } from '../../models';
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
          <h2 [id]="'day-' + day.day">{{ day.date | date:'EEEE, MMMM d':'UTC' }}</h2>
        </div>
        <div class="day-totals">
          <span>{{ day.walkingMilesEstimate | number:'1.1-1' }} mi <small>walking estimate</small></span>
          <span>{{ dayCost | currency:'USD':'symbol':'1.0-0' }} <small>activities</small></span>
        </div>
      </header>
      <div class="route-line">
        @for (stop of day.stops; track stop.id) {
          <app-place-card [stop]="stop" [destination]="destination" (remove)="removeStop.emit($event)" />
        }
      </div>
    </section>
  `
})
export class TripDay {
  @Input({ required: true }) day!: ItineraryDay;
  @Input({ required: true }) destination = '';
  @Output() removeStop = new EventEmitter<string>();

  get dayCost(): number { return this.day.stops.reduce((sum, stop) => sum + stop.estimatedCostUSD, 0); }
}
