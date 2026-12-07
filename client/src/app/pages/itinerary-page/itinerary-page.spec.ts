import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { createSampleTrip } from '../../sample-trip';
import { ApiService } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';
import { installMemoryStorage } from '../../testing/memory-storage';
import { ItineraryPage } from './itinerary-page';

const nextTick = () => new Promise((resolve) => setTimeout(resolve));

describe('ItineraryPage', () => {
  let fixture: ComponentFixture<ItineraryPage>;
  let page: ItineraryPage;
  let storage: StorageService;

  beforeEach(async () => {
    installMemoryStorage();
    await TestBed.configureTestingModule({
      imports: [ItineraryPage],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'draft' }) } } },
        {
          provide: ApiService,
          useValue: {
            getWeather: () => of({ location: { name: 'Seattle', state: 'Washington', country: 'United States', latitude: 47.6, longitude: -122.3 }, forecastStatus: 'unavailable', days: [] }),
            getPlaceImage: (query: string) => of({ query, imageStatus: 'unavailable' })
          }
        }
      ]
    }).compileComponents();
    storage = TestBed.inject(StorageService);
    storage.saveDraft(createSampleTrip());
    fixture = TestBed.createComponent(ItineraryPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
  });

  const removeButton = (stopId: string) =>
    fixture.nativeElement.querySelector(`[data-stop-id="${stopId}"] .remove-button`) as HTMLButtonElement;

  it('updates the total, keeps focus nearby, and can undo a removal', async () => {
    expect(page.totalCost).toBe(163);
    removeButton('day1-stop2').click();
    fixture.detectChanges();
    await nextTick();

    expect(page.totalCost).toBe(128);
    expect(storage.getTrip('draft')!.days[0].stops.map((stop) => stop.id)).toEqual(['day1-stop1', 'day1-stop3']);
    expect(document.activeElement).toBe(removeButton('day1-stop3'));
    expect(fixture.nativeElement.querySelector('.save-status').textContent).toContain('Removed Pike Place Chowder');

    (fixture.nativeElement.querySelector('.save-status button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await nextTick();
    expect(page.totalCost).toBe(163);
    expect(document.activeElement).toBe(removeButton('day1-stop2'));
    expect(fixture.nativeElement.querySelector('.save-status').textContent).toContain('Pike Place Chowder is back.');
  });

  it('summarizes the trip in the hero and links to each day', () => {
    const text = (selector: string) => [...fixture.nativeElement.querySelectorAll(selector)].map((item: Element) => item.textContent?.trim());
    expect(text('.hero-stats dt')).toEqual(['Days', 'Stops', 'Activities']);
    expect(text('.hero-stats dd')).toEqual(['3', '9', '$163']);
    expect(fixture.nativeElement.querySelector('.hero-prefs').textContent.trim()).toBe('Easy pace · Driving · Mid-range');
    expect(fixture.nativeElement.querySelector('.hero-dates').textContent).not.toContain('Sample');
    const dayLinks = fixture.nativeElement.querySelectorAll('.day-jump a');
    expect(dayLinks).toHaveLength(3);
    expect(dayLinks[1].getAttribute('href')).toBe('#day-2');
  });

  it('shows an empty day and focuses its heading after the last stop is removed', async () => {
    for (const id of ['day1-stop1', 'day1-stop2', 'day1-stop3']) {
      removeButton(id).click();
      fixture.detectChanges();
    }
    await nextTick();
    expect(fixture.nativeElement.querySelector('.day-empty')?.textContent).toContain('No stops left');
    expect(document.activeElement?.id).toBe('day-1');
  });

  it('saves a draft under a new id without moving focus to the top', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    page.removeStop('day1-stop1');
    page.save();
    expect(page.trip!.id).toMatch(/^trip-/);
    expect(page.lastRemoved).toBeNull();
    expect(storage.getSavedTrips()).toHaveLength(1);
    expect(navigate).toHaveBeenCalledWith(['/itinerary', page.trip!.id], { replaceUrl: true, state: { keepFocus: true } });
  });

  it('shows one date for a one-day trip', () => {
    const sample = createSampleTrip();
    storage.saveDraft({ ...sample, days: sample.days.slice(0, 1) });
    fixture = TestBed.createComponent(ItineraryPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.hero-dates').textContent.trim()).not.toContain(' to ');
  });

  const query = <T extends Element>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
  const status = () => query<HTMLElement>('.save-status').textContent ?? '';

  it('moves a stop earlier and keeps focus on a usable button', async () => {
    query<HTMLButtonElement>('[data-stop-id="day1-stop2"] .move-up').click();
    fixture.detectChanges();
    await nextTick();
    expect(page.trip!.days[0].stops.map((stop) => stop.id)).toEqual(['day1-stop2', 'day1-stop1', 'day1-stop3']);
    // It's now first, so "earlier" is disabled and focus lands on "later".
    expect(query<HTMLButtonElement>('[data-stop-id="day1-stop2"] .move-up').disabled).toBe(true);
    expect(document.activeElement).toBe(query('[data-stop-id="day1-stop2"] .move-down'));
    expect(status()).toContain('Moved Pike Place Chowder earlier.');
  });

  it('keeps focus on "later" when a stop moves down but is not yet last', async () => {
    query<HTMLButtonElement>('[data-stop-id="day1-stop1"] .move-down').click();
    fixture.detectChanges();
    await nextTick();
    expect(page.trip!.days[0].stops.map((stop) => stop.id)).toEqual(['day1-stop2', 'day1-stop1', 'day1-stop3']);
    expect(document.activeElement).toBe(query('[data-stop-id="day1-stop1"] .move-down'));
  });

  it('moves a stop to another day from the menu', async () => {
    const select = query<HTMLSelectElement>('[data-stop-id="day1-stop1"] .move-day');
    expect([...select.options].map((option) => option.textContent)).toEqual(['Move to…', 'Day 2', 'Day 3']);
    select.value = '3';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await nextTick();
    expect(storage.getTrip('draft')!.days[2].stops.at(-1)!.id).toBe('day1-stop1');
    expect(document.activeElement).toBe(query('[data-stop-id="day1-stop1"] .move-day'));
    expect(status()).toContain('Moved Pike Place Market to Day 3.');
  });

  it('uses the chosen hotel as the start and end of each day', () => {
    const stay = fixture.nativeElement.querySelectorAll('.stay-button')[1] as HTMLButtonElement;
    stay.click();
    fixture.detectChanges();
    expect(stay.getAttribute('aria-pressed')).toBe('true');
    expect(storage.getTrip('draft')!.stayAt).toBe('The Maxwell Hotel');
    const route = new URL(query<HTMLAnchorElement>('.day-route-link').href);
    expect(route.searchParams.get('origin')).toBe('The Maxwell Hotel, Seattle, Washington');
    expect(query('.day-route small').textContent).toContain('Starts and ends at The Maxwell Hotel');
    const prices = query<HTMLAnchorElement>('.lodging-actions a').href;
    expect(prices).toContain('ss=The%20Edgewater%20Hotel');
    expect(prices).toContain('checkin=2026-12-10');
  });

  it('adds flights and hotel nights to the budget', () => {
    const inputs = fixture.nativeElement.querySelectorAll('.budget-fields input') as NodeListOf<HTMLInputElement>;
    const type = (input: HTMLInputElement, value: string) => { input.value = value; input.dispatchEvent(new Event('input')); fixture.detectChanges(); };
    type(inputs[0], '2');
    type(inputs[1], '600');
    type(inputs[2], '180');
    // 163 per person x 2 + 600 flights + 180 x 3 nights
    expect(query('.budget-total dd').textContent?.trim()).toBe('$1,466');
    expect(storage.getTrip('draft')!.budget).toEqual({ travelers: 2, flightsUSD: 600, hotelPerNightUSD: 180 });
  });

  it('shows the traveler count the total actually uses', () => {
    const [travelers, flights] = fixture.nativeElement.querySelectorAll('.budget-fields input') as NodeListOf<HTMLInputElement>;
    travelers.value = '0';
    travelers.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(travelers.value).toBe('1');
    flights.value = '-40';
    flights.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(flights.value).toBe('');
    expect(storage.getTrip('draft')!.budget).toEqual({ travelers: 1, flightsUSD: null, hotelPerNightUSD: null });
  });

  it('flags outdoor stops on a rainy day', () => {
    const sample = createSampleTrip();
    const weather = {
      location: { name: 'Seattle', state: 'Washington', country: 'United States', latitude: 47.6, longitude: -122.3 },
      forecastStatus: 'available' as const,
      days: sample.days.map((day, index) => ({ date: day.date, temperatureMaxF: 48, temperatureMinF: 39, precipitationProbabilityMax: index === 0 ? 70 : 10, weatherCode: 61 }))
    };
    storage.saveDraft({ ...sample, weather });
    fixture = TestBed.createComponent(ItineraryPage);
    fixture.detectChanges();
    const notes = fixture.nativeElement.querySelectorAll('.day-weather-note');
    expect(notes).toHaveLength(1);
    expect(notes[0].textContent).toContain('70% chance of rain or snow');
    expect(query('[data-stop-id="day1-stop3"] .wet-note')).not.toBeNull();
    expect(query('[data-stop-id="day1-stop1"] .wet-note')).toBeNull();
  });

  it('downloads a calendar file', () => {
    const create = vi.fn(() => 'blob:trip');
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    page.downloadCalendar();
    expect(create).toHaveBeenCalledOnce();
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('seattle-trip.ics');
    expect(page.savedMessage).toContain('9 stops');
    click.mockRestore();
  });
});
