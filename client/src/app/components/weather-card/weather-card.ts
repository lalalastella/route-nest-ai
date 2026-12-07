import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { WeatherData } from '../../models';
import { describeWeather } from '../../trip-utils';

@Component({
  selector: 'app-weather-card',
  imports: [DatePipe, DecimalPipe],
  template: `
    <section class="weather-panel" aria-labelledby="weather-title">
      <div class="section-heading compact">
        <div><p class="eyebrow">Forecast</p><h2 id="weather-title">Weather</h2></div>
        @if (loading) { <span class="loading-chip" role="status">Loading forecast…</span> }
      </div>
      @if (errorMessage) {
        <p class="inline-notice" role="status">{{ errorMessage }}</p>
      } @else if (weather?.forecastStatus === 'unavailable') {
        <p class="inline-notice">No forecast for these dates yet. Forecasts only reach about two weeks ahead.</p>
      } @else if (weather?.days?.length) {
        <div class="weather-grid">
          @for (day of weather!.days; track day.date) {
            <article>
              <span class="weather-icon" aria-hidden="true">{{ describe(day.weatherCode).icon }}</span>
              <strong>{{ day.date | date:'EEE, MMM d':'UTC' }}</strong>
              <span>{{ describe(day.weatherCode).label }}</span>
              <span>High {{ day.temperatureMaxF | number:'1.0-0' }}° · Low {{ day.temperatureMinF | number:'1.0-0' }}°F</span>
              <small>{{ day.precipitationProbabilityMax }}% chance of rain or snow</small>
            </article>
          }
        </div>
      } @else if (!loading) {
        <p class="inline-notice">No weather data yet.</p>
      }
    </section>
  `
})
export class WeatherCard {
  @Input() weather?: WeatherData;
  @Input() loading = false;
  @Input() errorMessage = '';

  readonly describe = describeWeather;
}
