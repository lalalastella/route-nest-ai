import { TestBed } from '@angular/core/testing';
import { createSampleTrip } from '../sample-trip';
import { installMemoryStorage } from '../testing/memory-storage';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    installMemoryStorage();
    service = TestBed.inject(StorageService);
  });

  it('persists and restores a draft', () => {
    service.saveDraft(createSampleTrip());
    expect(service.getTrip('draft')?.destination).toBe('Seattle, Washington');
    expect(service.getTrip('draft')?.days.length).toBe(3);
  });

  it('copies a draft to a stable saved id', () => {
    const saved = service.saveTrip(createSampleTrip());
    expect(saved.id).not.toBe('draft');
    expect(service.getSavedTrips()).toHaveLength(1);
    expect(service.getTrip(saved.id)?.id).toBe(saved.id);
  });

  it('deletes only the selected saved trip', () => {
    const first = service.saveTrip(createSampleTrip());
    const second = service.saveTrip({ ...createSampleTrip(), id: 'draft', destination: 'Portland, Oregon' });
    service.deleteTrip(first.id);
    expect(service.getSavedTrips().map((trip) => trip.id)).toEqual([second.id]);
  });
});
