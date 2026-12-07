import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the shared header and skip link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('RouteNest AI');
    expect(compiled.querySelector('.skip-link')?.getAttribute('href')).toBe('#main-content');
  });

  it('moves focus to main content from the skip link without leaving the page', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const main = document.createElement('main');
    main.id = 'main-content';
    main.tabIndex = -1;
    main.scrollIntoView = () => {};
    document.body.appendChild(main);

    const event = new MouseEvent('click', { cancelable: true });
    (fixture.nativeElement as HTMLElement).querySelector('.skip-link')!.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(main);
    main.remove();
  });
});
