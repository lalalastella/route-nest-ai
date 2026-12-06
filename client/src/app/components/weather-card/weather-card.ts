import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { WeatherData } from '../../models';

@Component({
  selector: 'app-weather-card',
  imports: [DatePipe],
  template: `
    <section class="weather-panel" aria-labelledby="weather-title">
      <div class="section-heading compact">
        <div><p class="eyebrow">Pack with context</p><h2 id="weather-title">Trip weather</h2></div>
        @if (loading) { <span class="loading-chip" role="status">Loading forecast…</span> }
      </div>
      @if (errorMessage) {
        <p class="inline-notice" role="status">{{ errorMessage }}</p>
      } @else if (weather?.forecastStatus === 'unavailable') {
        <p class="inline-notice">Forecast unavailable for these dates. Your itinerary is still ready.</p>
      } @else if (weather?.days?.length) {
        <div class="weather-grid">
          @for (day of weather!.days; track day.date) {
            <article>
              <span class="weather-icon" aria-hidden="true">{{ weatherIcon(day.weatherCode) }}</span>
              <strong>{{ day.date | date:'EEE':'UTC' }}</strong>
              <span>{{ day.temperatureMaxF }}° / {{ day.temperatureMinF }}°F</span>
              <small>{{ day.precipitationProbabilityMax }}% rain</small>
            </article>
          }
        </div>
      } @else if (!loading) {
        <p class="inline-notice">Weather will appear when this itinerary opens.</p>
      }
    </section>
  `
})
export class WeatherCard {
  @Input() weather?: WeatherData;
  @Input() loading = false;
  @Input() errorMessage = '';

  weatherIcon(code: number): string {
    if (code === 0) return '☀';
    if (code <= 3) return '◒';
    if (code <= 57) return '☂';
    if (code <= 67) return '☔';
    if (code <= 77) return '❄';
    return 'ϟ';
  }
}
