import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ResourceLinks } from '../../components/resource-links/resource-links';
import { MapPreview } from '../../components/map-preview/map-preview';
import { PlaceVisual } from '../../components/place-visual/place-visual';
import { StateMessage } from '../../components/state-message/state-message';
import { TripBudgetPanel } from '../../components/trip-budget/trip-budget';
import { TripDay } from '../../components/trip-day/trip-day';
import { WeatherCard } from '../../components/weather-card/weather-card';
import { StopMove, StoredTrip, TripBudget, WeatherDay } from '../../models';
import { ApiService } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';
import { buildCalendar, coverStopName, hotelSearchUrl, moveStop, plural } from '../../trip-utils';

@Component({
  selector: 'app-itinerary-page',
  imports: [CurrencyPipe, DatePipe, RouterLink, MapPreview, PlaceVisual, ResourceLinks, StateMessage, TripBudgetPanel, TripDay, WeatherCard],
  templateUrl: './itinerary-page.html'
})
export class ItineraryPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storage = inject(StorageService);
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  trip: StoredTrip | null = null;
  weatherLoading = false;
  weatherError = '';
  savedMessage = '';
  /** Snapshot taken before the most recent removal, so one accidental click can be undone. */
  lastRemoved: { trip: StoredTrip; stopId: string } | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? 'draft';
    this.trip = this.storage.getTrip(id);
    if (this.trip && !this.trip.weather) this.loadWeather();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  get totalCost(): number { return this.trip?.days.flatMap((day) => day.stops).reduce((sum, stop) => sum + stop.estimatedCostUSD, 0) ?? 0; }
  get stopTotal(): number { return this.trip?.days.reduce((sum, day) => sum + day.stops.length, 0) ?? 0; }
  get paceLabel(): string { return { light: 'Easy pace', moderate: 'Moderate pace', active: 'Busy days' }[this.trip?.preferences.pace ?? 'light']; }
  get transportLabel(): string { return { driving: 'Driving', walking: 'On foot', transit: 'Public transit' }[this.trip?.preferences.transportation ?? 'driving']; }
  get budgetLabel(): string { return { low: 'Budget-friendly', medium: 'Mid-range', high: 'Splurge' }[this.trip?.preferences.budgetLevel ?? 'medium']; }
  get coverStop(): string | null { return this.trip ? coverStopName(this.trip) : null; }
  get dayNumbers(): number[] { return this.trip?.days.map((day) => day.day) ?? []; }
  get dateRange(): string {
    if (!this.trip?.days.length) return '';
    const first = new Date(`${this.trip.days[0].date}T00:00:00Z`);
    const last = new Date(`${this.trip.days.at(-1)!.date}T00:00:00Z`);
    const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return first.getTime() === last.getTime() ? format.format(first) : `${format.format(first)} to ${format.format(last)}`;
  }

  removeStop(id: string): void {
    if (!this.trip) return;
    const day = this.trip.days.find((item) => item.stops.some((stop) => stop.id === id));
    if (!day) return;
    const index = day.stops.findIndex((stop) => stop.id === id);
    const removed = day.stops[index];
    // Keep keyboard users in place: next stop in the same day, else the previous one, else the day heading.
    const neighbor = day.stops[index + 1] ?? day.stops[index - 1];

    this.lastRemoved = { trip: this.trip, stopId: id };
    this.trip = { ...this.trip, days: this.trip.days.map((item) => ({ ...item, stops: item.stops.filter((stop) => stop.id !== id) })) };
    this.storage.updateTrip(this.trip);
    this.savedMessage = `Removed ${removed.name}.`;
    this.focusAfterRender(neighbor ? `[data-stop-id="${neighbor.id}"] .remove-button` : `#day-${day.day}`);
  }

  undoRemove(): void {
    if (!this.lastRemoved) return;
    const { trip, stopId } = this.lastRemoved;
    const name = trip.days.flatMap((day) => day.stops).find((stop) => stop.id === stopId)?.name ?? 'The stop';
    // Restore the stops only; a save in between may have given the trip a new id.
    this.trip = { ...this.trip!, days: trip.days };
    this.storage.updateTrip(this.trip);
    this.lastRemoved = null;
    this.savedMessage = `${name} is back.`;
    this.focusAfterRender(`[data-stop-id="${stopId}"] .remove-button`);
  }

  moveStop(move: StopMove): void {
    if (!this.trip) return;
    const stop = this.trip.days.flatMap((day) => day.stops).find((item) => item.id === move.id);
    const days = moveStop(this.trip.days, move);
    if (!stop || days === this.trip.days) return;
    this.trip = { ...this.trip, days };
    this.storage.updateTrip(this.trip);
    // Undo only covers removals; after a move it would also roll the move back.
    this.lastRemoved = null;
    const card = `[data-stop-id="${move.id}"]`;
    if (typeof move.to === 'number') {
      this.savedMessage = `Moved ${stop.name} to Day ${move.to}.`;
      this.focusAfterRender(`${card} .move-day`);
    } else {
      this.savedMessage = `Moved ${stop.name} ${move.to === 'up' ? 'earlier' : 'later'}.`;
      // Stay on the button just pressed, unless the stop hit the top or bottom of the day and it's now disabled.
      const direction = move.to;
      setTimeout(() => {
        const pressed = document.querySelector<HTMLButtonElement>(`${card} .move-${direction}`);
        const other = document.querySelector<HTMLButtonElement>(`${card} .move-${direction === 'up' ? 'down' : 'up'}`);
        (pressed && !pressed.disabled ? pressed : other)?.focus();
      });
    }
  }

  toggleStay(name: string): void {
    if (!this.trip) return;
    const stayAt = this.trip.stayAt === name ? undefined : name;
    this.trip = { ...this.trip, stayAt };
    this.storage.updateTrip(this.trip);
    this.savedMessage = stayAt ? `Staying at ${name}. Each day's map route now starts and ends there.` : `${name} is no longer your hotel.`;
  }

  updateBudget(budget: TripBudget): void {
    if (!this.trip) return;
    this.trip = { ...this.trip, budget };
    this.storage.updateTrip(this.trip);
  }

  hotelUrl(name: string): string { return this.trip ? hotelSearchUrl(`${name}, ${this.trip.destination}`, this.trip) : ''; }

  weatherFor(date: string): WeatherDay | undefined {
    return this.trip?.weather?.forecastStatus === 'available' ? this.trip.weather.days.find((day) => day.date === date) : undefined;
  }

  downloadCalendar(): void {
    if (!this.trip) return;
    const blob = new Blob([buildCalendar(this.trip)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.trip.destination.split(',')[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-trip.ics`;
    link.click();
    // Some browsers start the download asynchronously, so give them a moment before freeing the file.
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    this.savedMessage = `Downloaded a calendar file with ${plural(this.stopTotal, 'stop')}. Open it to add them to your calendar.`;
  }

  save(): void {
    if (!this.trip) return;
    const wasDraft = this.trip.id === 'draft';
    this.trip = this.storage.saveTrip(this.trip);
    this.lastRemoved = null;
    this.savedMessage = wasDraft ? 'Saved. You can find it under Saved trips.' : 'Changes saved.';
    if (wasDraft) this.router.navigate(['/itinerary', this.trip.id], { replaceUrl: true, state: { keepFocus: true } });
  }

  // Same base-href problem as the skip link: scroll and focus by hand instead of following the hash.
  jumpToDay(day: number, event: Event): void {
    event.preventDefault();
    const heading = document.getElementById(`day-${day}`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  private focusAfterRender(selector: string): void {
    setTimeout(() => document.querySelector<HTMLElement>(selector)?.focus());
  }

  private loadWeather(): void {
    if (!this.trip) return;
    this.weatherLoading = true;
    const endDate = this.trip.days.at(-1)?.date ?? this.trip.preferences.startDate;
    this.api.getWeather(this.trip.destination, this.trip.preferences.startDate, endDate).pipe(takeUntil(this.destroy$)).subscribe({
      next: (weather) => {
        if (!this.trip) return;
        this.trip = { ...this.trip, weather };
        this.storage.updateTrip(this.trip);
        this.weatherLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.weatherError = "Couldn't load the weather. The rest of your trip is fine.";
        this.weatherLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
