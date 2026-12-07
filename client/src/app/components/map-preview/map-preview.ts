import { Component, Input, OnChanges, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { WeatherData } from '../../models';

export function buildOpenStreetMapEmbedUrl(latitude: number, longitude: number): string {
  const longitudeDelta = 0.09;
  const latitudeDelta = 0.055;
  const bbox = [longitude - longitudeDelta, latitude - latitudeDelta, longitude + longitudeDelta, latitude + latitudeDelta]
    .map((value) => value.toFixed(5)).join(',');
  const params = new URLSearchParams({ bbox, layer: 'mapnik', marker: `${latitude.toFixed(5)},${longitude.toFixed(5)}` });
  return `https://www.openstreetmap.org/export/embed.html?${params}`;
}

@Component({
  selector: 'app-map-preview',
  template: `
    <section class="map-panel" aria-labelledby="map-title">
      <div class="section-heading compact">
        <div><p class="eyebrow">Map</p><h2 id="map-title">Around {{ cityName }}</h2></div>
        <a [href]="googleMapsUrl" target="_blank" rel="noopener noreferrer">Open in Google Maps<span class="sr-only"> (opens in a new tab)</span> ↗</a>
      </div>
      @if (mapUrl) {
        <div class="map-frame">
          <iframe [src]="mapUrl" [title]="'OpenStreetMap preview of ' + destination" loading="lazy" referrerpolicy="no-referrer"></iframe>
          <div class="map-label"><b>{{ destination }}</b><span>{{ coordinateLabel }}</span></div>
        </div>
        <p class="map-credit">Map data © OpenStreetMap contributors.</p>
      } @else {
        <div class="map-waiting" role="status">
          {{ errorMessage ? "The map didn't load. You can still open it in Google Maps." : 'Loading the map…' }}
        </div>
      }
    </section>
  `
})
export class MapPreview implements OnChanges {
  private readonly sanitizer = inject(DomSanitizer);
  @Input({ required: true }) destination = '';
  @Input() weather?: WeatherData;
  @Input() errorMessage = '';

  mapUrl: SafeResourceUrl | null = null;
  coordinateLabel = '';

  get cityName(): string { return this.destination.split(',')[0].trim(); }

  get googleMapsUrl(): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(this.destination)}`;
  }

  ngOnChanges(): void {
    const location = this.weather?.location;
    if (!location || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) {
      this.mapUrl = null;
      this.coordinateLabel = '';
      return;
    }
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(buildOpenStreetMapEmbedUrl(location.latitude, location.longitude));
    this.coordinateLabel = `${Math.abs(location.latitude).toFixed(3)}° ${location.latitude >= 0 ? 'N' : 'S'} · ${Math.abs(location.longitude).toFixed(3)}° ${location.longitude >= 0 ? 'E' : 'W'}`;
  }
}
