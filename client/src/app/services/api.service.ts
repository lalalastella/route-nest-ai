import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { ApiFailure, ApiSuccess, ItineraryData, ItineraryRequest, PlaceImageData, WeatherData } from '../models';

export interface FriendlyApiError { code: string; message: string; retryable: boolean; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  generateItinerary(request: ItineraryRequest): Observable<ItineraryData> {
    return this.http.post<ApiSuccess<ItineraryData> | ApiFailure>('/api/itinerary', request).pipe(
      map((response) => {
        if (!response.ok) throw response.error;
        return response.data;
      }),
      catchError((error) => throwError(() => this.toFriendlyError(error)))
    );
  }

  getWeather(city: string, startDate: string, endDate: string): Observable<WeatherData> {
    const params = new HttpParams().set('city', city).set('startDate', startDate).set('endDate', endDate);
    return this.http.get<ApiSuccess<WeatherData> | ApiFailure>('/api/weather', { params }).pipe(
      map((response) => {
        if (!response.ok) throw response.error;
        return response.data;
      }),
      catchError((error) => throwError(() => this.toFriendlyError(error)))
    );
  }

  getPlaceImage(query: string, destination: string): Observable<PlaceImageData> {
    const params = new HttpParams().set('query', query).set('destination', destination);
    return this.http.get<ApiSuccess<PlaceImageData> | ApiFailure>('/api/place-image', { params }).pipe(
      map((response) => {
        if (!response.ok) throw response.error;
        return response.data;
      }),
      catchError(() => [{ query, imageStatus: 'unavailable' as const }])
    );
  }

  private toFriendlyError(error: HttpErrorResponse | FriendlyApiError): FriendlyApiError {
    if ('code' in error && 'retryable' in error) return error;
    const apiError = error.error?.error;
    if (apiError?.message) return apiError;
    return { code: 'NETWORK_ERROR', message: 'The planner could not reach the server. Check that it is running, then retry.', retryable: true };
  }
}
