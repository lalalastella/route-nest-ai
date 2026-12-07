import { CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { StoredTrip, TripBudget } from '../../models';
import { tripDates } from '../../trip-utils';

const MAX_TRAVELERS = 9;

@Component({
  selector: 'app-trip-budget',
  imports: [CurrencyPipe],
  template: `
    <section class="budget-panel" aria-labelledby="budget-title">
      <div class="section-heading compact">
        <div><p class="eyebrow">Budget</p><h2 id="budget-title">What the whole trip costs</h2></div>
        <small>Type in the prices you find on the booking sites. They stay in this browser.</small>
      </div>
      <div class="budget-layout">
        <div class="budget-fields">
          <label class="field">
            <span>Travelers</span>
            <input type="number" inputmode="numeric" min="1" [max]="maxTravelers" step="1" [value]="budget.travelers" (wheel)="stopWheel($event)" (input)="update('travelers', $event)" />
          </label>
          <label class="field">
            <span>Flights, round trip for everyone</span>
            <span class="money-input"><span aria-hidden="true">$</span><input type="number" inputmode="decimal" min="0" step="1" placeholder="0" [value]="budget.flightsUSD ?? ''" (wheel)="stopWheel($event)" (input)="update('flightsUSD', $event)" /></span>
          </label>
          <label class="field">
            <span>Hotel per night{{ stayAt ? ' at ' + stayAt : '' }}</span>
            <span class="money-input"><span aria-hidden="true">$</span><input type="number" inputmode="decimal" min="0" step="1" placeholder="0" [value]="budget.hotelPerNightUSD ?? ''" (wheel)="stopWheel($event)" (input)="update('hotelPerNightUSD', $event)" /></span>
          </label>
        </div>
        <dl class="budget-summary">
          <div><dt>Activities <small>{{ activitiesPerPerson | currency:'USD':'symbol':'1.0-0' }} × {{ budget.travelers }} {{ budget.travelers === 1 ? 'person' : 'people' }}</small></dt><dd>{{ activitiesTotal | currency:'USD':'symbol':'1.0-0' }}</dd></div>
          <div><dt>Flights</dt><dd>{{ budget.flightsUSD === null ? 'Not added' : (budget.flightsUSD | currency:'USD':'symbol':'1.0-0') }}</dd></div>
          <div><dt>Hotel <small>{{ nights }} {{ nights === 1 ? 'night' : 'nights' }}</small></dt><dd>{{ budget.hotelPerNightUSD === null ? 'Not added' : (hotelTotal | currency:'USD':'symbol':'1.0-0') }}</dd></div>
          <div class="budget-total"><dt>Total</dt><dd aria-live="polite">{{ total | currency:'USD':'symbol':'1.0-0' }}</dd></div>
        </dl>
      </div>
      <p class="external-note">Activity prices are estimates per person. Food beyond the planned meals isn't included.</p>
    </section>
  `
})
export class TripBudgetPanel {
  @Input({ required: true }) trip!: StoredTrip;
  @Output() budgetChange = new EventEmitter<TripBudget>();
  readonly maxTravelers = MAX_TRAVELERS;

  get budget(): TripBudget { return this.trip.budget ?? { travelers: 1, flightsUSD: null, hotelPerNightUSD: null }; }
  get stayAt(): string | undefined { return this.trip.stayAt; }
  get nights(): number { return tripDates(this.trip).nights; }
  get activitiesPerPerson(): number { return this.trip.days.flatMap((day) => day.stops).reduce((sum, stop) => sum + stop.estimatedCostUSD, 0); }
  get activitiesTotal(): number { return this.activitiesPerPerson * this.budget.travelers; }
  get hotelTotal(): number { return (this.budget.hotelPerNightUSD ?? 0) * this.nights; }
  get total(): number { return this.activitiesTotal + (this.budget.flightsUSD ?? 0) + this.hotelTotal; }

  /** Scrolling the page over a focused number field would otherwise change the price. */
  stopWheel(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (document.activeElement === input) input.blur();
  }

  update(field: keyof TripBudget, event: Event): void {
    const input = event.target as HTMLInputElement;
    const raw = input.value.trim();
    const value = raw === '' ? null : Number(raw);
    const next = { ...this.budget };
    if (field === 'travelers') {
      // An empty box is someone retyping; wait for a number before changing the count.
      if (value === null || !Number.isFinite(value)) return;
      next.travelers = Math.min(Math.max(Math.round(value), 1), MAX_TRAVELERS);
      // Show the number the totals actually use (0 becomes 1, 12 becomes 9).
      if (next.travelers !== value) input.value = String(next.travelers);
    } else if (value === null || !Number.isFinite(value) || value < 0) {
      next[field] = null;
      if (raw !== '') input.value = '';
    } else {
      next[field] = Math.round(value * 100) / 100;
    }
    this.budgetChange.emit(next);
  }
}
