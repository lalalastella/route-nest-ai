import { CurrencyPipe, UpperCasePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ResourceLinks } from '../../components/resource-links/resource-links';
import { MapPreview } from '../../components/map-preview/map-preview';
import { PlaceVisual } from '../../components/place-visual/place-visual';
import { StateMessage } from '../../components/state-message/state-message';
import { TripDay } from '../../components/trip-day/trip-day';
import { WeatherCard } from '../../components/weather-card/weather-card';
import { StoredTrip } from '../../models';
import { ApiService } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-itinerary-page',
  imports: [CurrencyPipe, UpperCasePipe, RouterLink, MapPreview, PlaceVisual, ResourceLinks, StateMessage, TripDay, WeatherCard],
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

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? 'draft';
    this.trip = this.storage.getTrip(id);
    if (this.trip && !this.trip.weather) this.loadWeather();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  get totalCost(): number { return this.trip?.days.flatMap((day) => day.stops).reduce((sum, stop) => sum + stop.estimatedCostUSD, 0) ?? 0; }
  get dateRange(): string {
    if (!this.trip?.days.length) return '';
    const first = new Date(`${this.trip.days[0].date}T00:00:00Z`);
    const last = new Date(`${this.trip.days.at(-1)!.date}T00:00:00Z`);
    const format = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    return `${format.format(first)} – ${format.format(last)}`;
  }

  removeStop(id: string): void {
    if (!this.trip) return;
    this.trip = { ...this.trip, days: this.trip.days.map((day) => ({ ...day, stops: day.stops.filter((stop) => stop.id !== id) })) };
    this.storage.updateTrip(this.trip);
    this.savedMessage = 'Stop removed. Route and cost updated.';
  }

  save(): void {
    if (!this.trip) return;
    this.trip = this.storage.saveTrip(this.trip);
    this.savedMessage = 'Trip saved to this browser.';
    this.router.navigate(['/itinerary', this.trip.id], { replaceUrl: true });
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
        this.weatherError = 'Weather could not load right now. Your itinerary is unaffected.';
        this.weatherLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }
}
