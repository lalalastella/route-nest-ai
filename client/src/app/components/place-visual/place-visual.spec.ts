import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { PlaceImageData } from '../../models';
import { ApiService } from '../../services/api.service';
import { PlaceVisual } from './place-visual';

describe('PlaceVisual', () => {
  let fixture: ComponentFixture<PlaceVisual>;
  let response: Subject<PlaceImageData>;

  beforeEach(async () => {
    response = new Subject<PlaceImageData>();
    await TestBed.configureTestingModule({
      imports: [PlaceVisual],
      providers: [{ provide: ApiService, useValue: { getPlaceImage: () => response.asObservable() } }]
    }).compileComponents();
    fixture = TestBed.createComponent(PlaceVisual);
    fixture.componentRef.setInput('name', 'Pike Place Market');
    fixture.componentRef.setInput('destination', 'Seattle, Washington');
    fixture.detectChanges();
  });

  it('replaces its loading state when an async image response arrives', async () => {
    expect(fixture.nativeElement.textContent).toContain('Loading a visual for Pike Place Market');
    response.next({
      query: 'Pike Place Market', imageStatus: 'available', imageUrl: 'https://example.com/market.jpg',
      sourcePageUrl: 'https://example.com/source', sourceTitle: 'Pike Place Market', attribution: 'Wikipedia / Wikimedia Commons'
    });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('img')?.getAttribute('src')).toBe('https://example.com/market.jpg');
    expect(fixture.nativeElement.textContent).toContain('Wikipedia / Wikimedia Commons');
  });
});
