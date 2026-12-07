import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { createSampleTrip } from '../../sample-trip';
import { StorageService } from '../../services/storage.service';
import { installMemoryStorage } from '../../testing/memory-storage';
import { SavedPage } from './saved-page';

const nextTick = () => new Promise((resolve) => setTimeout(resolve));

describe('SavedPage', () => {
  let fixture: ComponentFixture<SavedPage>;
  let storage: StorageService;
  let seattleId: string;
  let portlandId: string;

  beforeEach(async () => {
    installMemoryStorage();
    await TestBed.configureTestingModule({ imports: [SavedPage], providers: [provideRouter([])] }).compileComponents();
    storage = TestBed.inject(StorageService);
    portlandId = storage.saveTrip({ ...createSampleTrip(), destination: 'Portland, Oregon' }).id;
    seattleId = storage.saveTrip(createSampleTrip()).id;
    fixture = TestBed.createComponent(SavedPage);
    fixture.detectChanges();
  });

  const query = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement | null;

  it('asks before deleting and keeps the trip when cancelled', async () => {
    query(`#delete-${seattleId}`)!.click();
    fixture.detectChanges();
    await nextTick();
    expect(storage.getSavedTrips()).toHaveLength(2);
    expect(document.activeElement?.id).toBe(`confirm-delete-${seattleId}`);

    query('.confirm .text-button')!.click();
    fixture.detectChanges();
    await nextTick();
    expect(storage.getSavedTrips()).toHaveLength(2);
    expect(document.activeElement?.id).toBe(`delete-${seattleId}`);
  });

  it('deletes after confirmation and moves focus to the next card', async () => {
    query(`#delete-${seattleId}`)!.click();
    fixture.detectChanges();
    query(`#confirm-delete-${seattleId}`)!.click();
    fixture.detectChanges();
    await nextTick();
    expect(storage.getSavedTrips().map((trip) => trip.id)).toEqual([portlandId]);
    expect(document.activeElement?.id).toBe(`open-${portlandId}`);
    expect(query('[role="status"]')!.textContent?.trim()).toBe('Deleted Seattle, Washington.');
  });

  it('labels each card action with its destination', () => {
    expect(query(`#open-${portlandId}`)!.getAttribute('aria-label')).toBe('Open Portland, Oregon trip');
    expect(query(`#delete-${portlandId}`)!.getAttribute('aria-label')).toBe('Delete Portland, Oregon trip');
  });
});
