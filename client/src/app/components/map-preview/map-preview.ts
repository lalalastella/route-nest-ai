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
        <div><p class="eyebrow">Find your bearings</p><h2 id="map-title">Destination map</h2></div>
        <a [href]="googleMapsUrl" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
      </div>
      @if (mapUrl) {
        <div class="map-frame">
          <iframe [src]="mapUrl" [title]="'OpenStreetMap preview of ' + destination" loading="lazy" referrerpolicy="no-referrer"></iframe>
          <div class="map-label"><b>{{ destination }}</b><span>{{ coordinateLabel }}</span></div>
        </div>
        <p class="map-credit">Interactive preview © OpenStreetMap contributors. Routes and booking details are confirmed externally.</p>
      } @else {
        <div class="map-waiting" role="status">
          {{ errorMessage ? 'Map preview is unavailable right now. Open Google Maps to continue.' : 'Map preview appears when destination coordinates finish loading.' }}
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
