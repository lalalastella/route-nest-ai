import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Subject, of } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';
import { installMemoryStorage } from '../../testing/memory-storage';
import { addDays, localDateString } from '../../trip-utils';
import { PlanPage } from './plan-page';

describe('PlanPage', () => {
  let fixture: ComponentFixture<PlanPage>;
  let page: PlanPage;
  let generateItinerary: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    installMemoryStorage();
    generateItinerary = vi.fn();
    await TestBed.configureTestingModule({
      imports: [PlanPage],
      providers: [provideRouter([]), { provide: ApiService, useValue: { generateItinerary, getPlaceImage: (query: string) => of({ query, imageStatus: 'unavailable' }) } }]
    }).compileComponents();
    fixture = TestBed.createComponent(PlanPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows the server error once a planning request fails, without another click', async () => {
    const response = new Subject<never>();
    generateItinerary.mockReturnValue(response);
    page.form.controls.destination.setValue('Portland, Oregon');
    page.form.controls.startDate.setValue(addDays(localDateString(), 3));
    page.submit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.planner-card button').textContent).toContain('Planning your trip');
    response.error({ code: 'AI_NOT_CONFIGURED', message: 'AI generation is not configured. Load the Sample Trip instead.', retryable: false });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('#error-summary').textContent).toContain('Load the Sample Trip instead.');
    expect(fixture.nativeElement.querySelector('.planner-card button').textContent).toContain('Plan my trip');
  });

  it('rejects a destination that is only spaces', () => {
    page.form.controls.destination.setValue('   ');
    page.form.controls.startDate.setValue(localDateString());
    page.submit();
    fixture.detectChanges();
    expect(generateItinerary).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('#error-summary').textContent).toContain('Enter a destination.');
    expect(fixture.nativeElement.querySelector('#destination').getAttribute('aria-invalid')).toBe('true');
  });

  it('rejects a typed start date in the past', () => {
    page.form.controls.destination.setValue('Seattle');
    page.form.controls.startDate.setValue('2020-01-01');
    page.submit();
    fixture.detectChanges();
    expect(generateItinerary).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('#startDate-error').textContent).toContain('Choose today or a later start date.');
  });

  it('opens the sample trip with dates inside the forecast window', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    page.loadSample();
    const draft = TestBed.inject(StorageService).getTrip('draft')!;
    expect(draft.source).toBe('sample');
    expect(draft.days[0].date).toBe(addDays(localDateString(), 2));
    expect(draft.preferences.startDate).toBe(draft.days[0].date);
    expect(navigate).toHaveBeenCalledWith(['/itinerary', 'draft']);
  });
});
