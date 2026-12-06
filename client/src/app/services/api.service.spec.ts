import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { SAMPLE_REQUEST, createSampleTrip } from '../sample-trip';
import { ApiService } from './api.service';

describe('ApiService', () => {
  let service: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the frozen request and unwraps itinerary data', async () => {
    const expected = createSampleTrip();
    const result = firstValueFrom(service.generateItinerary(SAMPLE_REQUEST));
    const request = http.expectOne('/api/itinerary');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(SAMPLE_REQUEST);
    request.flush({ ok: true, data: expected });
    expect((await result).destination).toBe('Seattle, Washington');
  });

  it('preserves the backend retryable error contract', async () => {
    const result = firstValueFrom(service.generateItinerary(SAMPLE_REQUEST));
    const request = http.expectOne('/api/itinerary');
    request.flush(
      { ok: false, error: { code: 'AI_TIMEOUT', message: 'Generation timed out.', retryable: true } },
      { status: 504, statusText: 'Gateway Timeout' }
    );
    await expect(result).rejects.toEqual({ code: 'AI_TIMEOUT', message: 'Generation timed out.', retryable: true });
  });

  it('encodes all weather query parameters', async () => {
    const result = firstValueFrom(service.getWeather('Seattle, Washington', '2026-12-10', '2026-12-12'));
    const request = http.expectOne((candidate) => candidate.url === '/api/weather');
    expect(request.request.params.get('city')).toBe('Seattle, Washington');
    expect(request.request.params.get('startDate')).toBe('2026-12-10');
    expect(request.request.params.get('endDate')).toBe('2026-12-12');
    request.flush({ ok: true, data: { location: {}, forecastStatus: 'unavailable', days: [] } });
    expect((await result).forecastStatus).toBe('unavailable');
  });

  it('requests a destination-aware place image and tolerates unavailable visuals', async () => {
    const result = firstValueFrom(service.getPlaceImage('Pike Place Market', 'Seattle, Washington'));
    const request = http.expectOne((candidate) => candidate.url === '/api/place-image');
    expect(request.request.params.get('query')).toBe('Pike Place Market');
    expect(request.request.params.get('destination')).toBe('Seattle, Washington');
    request.flush({ ok: true, data: { query: 'Pike Place Market', imageStatus: 'unavailable' } });
    expect((await result).imageStatus).toBe('unavailable');
  });
});
