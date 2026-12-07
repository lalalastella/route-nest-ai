import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlaceVisual } from '../../components/place-visual/place-visual';
import { StateMessage } from '../../components/state-message/state-message';
import { StoredTrip } from '../../models';
import { StorageService } from '../../services/storage.service';
import { coverStopName, plural } from '../../trip-utils';

@Component({
  selector: 'app-saved-page',
  imports: [DatePipe, PlaceVisual, RouterLink, StateMessage],
  templateUrl: './saved-page.html'
})
export class SavedPage {
  private readonly storage = inject(StorageService);
  trips: StoredTrip[] = this.storage.getSavedTrips();
  status = '';
  /** Id of the card currently asking "Delete this trip?". */
  confirmingId: string | null = null;

  readonly plural = plural;

  /** First attraction (or any stop) gives the card its photo. */
  coverStop(trip: StoredTrip): string | null { return coverStopName(trip); }

  stopTotal(trip: StoredTrip): number { return trip.days.reduce((sum, day) => sum + day.stops.length, 0); }

  askDelete(id: string): void {
    this.confirmingId = id;
    this.focusAfterRender(`#confirm-delete-${id}`);
  }

  cancelDelete(id: string): void {
    this.confirmingId = null;
    this.focusAfterRender(`#delete-${id}`);
  }

  deleteTrip(id: string, destination: string): void {
    const index = this.trips.findIndex((trip) => trip.id === id);
    this.storage.deleteTrip(id);
    this.trips = this.storage.getSavedTrips();
    this.confirmingId = null;
    this.status = `Deleted ${destination}.`;
    // Move focus to the card that slid into this spot (or the one before it); with none left, the page heading.
    const next = this.trips[index] ?? this.trips[index - 1];
    this.focusAfterRender(next ? `#open-${next.id}` : 'main h1');
  }

  private focusAfterRender(selector: string): void {
    setTimeout(() => document.querySelector<HTMLElement>(selector)?.focus());
  }
}
