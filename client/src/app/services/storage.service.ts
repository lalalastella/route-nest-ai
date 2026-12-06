import { Injectable } from '@angular/core';
import { StoredTrip } from '../models';

const SAVED_KEY = 'routenest.savedTrips.v1';
const DRAFT_KEY = 'routenest.draft.v1';

@Injectable({ providedIn: 'root' })
export class StorageService {
  saveDraft(trip: StoredTrip): void {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...trip, id: 'draft', updatedAt: new Date().toISOString() }));
  }

  getTrip(id: string): StoredTrip | null {
    if (id === 'draft') return this.readOne(DRAFT_KEY);
    return this.getSavedTrips().find((trip) => trip.id === id) ?? null;
  }

  saveTrip(trip: StoredTrip): StoredTrip {
    const now = new Date().toISOString();
    const saved: StoredTrip = {
      ...trip,
      id: trip.id === 'draft' ? `trip-${crypto.randomUUID()}` : trip.id,
      createdAt: trip.id === 'draft' ? now : trip.createdAt,
      updatedAt: now
    };
    const trips = this.getSavedTrips().filter((item) => item.id !== saved.id);
    localStorage.setItem(SAVED_KEY, JSON.stringify([saved, ...trips]));
    return saved;
  }

  updateTrip(trip: StoredTrip): void {
    if (trip.id === 'draft') {
      this.saveDraft(trip);
      return;
    }
    const trips = this.getSavedTrips().map((item) => item.id === trip.id ? { ...trip, updatedAt: new Date().toISOString() } : item);
    localStorage.setItem(SAVED_KEY, JSON.stringify(trips));
  }

  getSavedTrips(): StoredTrip[] {
    try {
      const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }

  deleteTrip(id: string): void {
    localStorage.setItem(SAVED_KEY, JSON.stringify(this.getSavedTrips().filter((trip) => trip.id !== id)));
  }

  private readOne(key: string): StoredTrip | null {
    try { return JSON.parse(localStorage.getItem(key) ?? 'null'); }
    catch { return null; }
  }
}
