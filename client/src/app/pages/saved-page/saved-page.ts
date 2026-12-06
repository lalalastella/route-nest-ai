import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StateMessage } from '../../components/state-message/state-message';
import { StoredTrip } from '../../models';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-saved-page',
  imports: [DatePipe, RouterLink, StateMessage],
  templateUrl: './saved-page.html'
})
export class SavedPage {
  private readonly storage = inject(StorageService);
  trips: StoredTrip[] = this.storage.getSavedTrips();
  status = '';

  deleteTrip(id: string, destination: string): void {
    this.storage.deleteTrip(id);
    this.trips = this.storage.getSavedTrips();
    this.status = `${destination} was removed from saved trips.`;
  }
}
