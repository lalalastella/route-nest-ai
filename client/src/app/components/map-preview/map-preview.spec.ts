import { TestBed } from '@angular/core/testing';
import { MapPreview, buildOpenStreetMapEmbedUrl } from './map-preview';

describe('MapPreview', () => {
  it('builds a bounded OpenStreetMap embed with a destination marker', () => {
    const url = new URL(buildOpenStreetMapEmbedUrl(47.6062, -122.3321));
    expect(url.hostname).toBe('www.openstreetmap.org');
    expect(url.pathname).toBe('/export/embed.html');
    expect(url.searchParams.get('marker')).toBe('47.60620,-122.33210');
    expect(url.searchParams.get('bbox')?.split(',')).toHaveLength(4);
  });

  it('directs users to Google Maps when coordinates cannot load', async () => {
    await TestBed.configureTestingModule({ imports: [MapPreview] }).compileComponents();
    const fixture = TestBed.createComponent(MapPreview);
    fixture.componentRef.setInput('destination', 'Seattle, Washington');
    fixture.componentRef.setInput('errorMessage', 'Weather could not load.');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Map preview is unavailable right now');
    expect(fixture.nativeElement.querySelector('a')?.getAttribute('href')).toContain('Seattle%2C%20Washington');
  });
});
