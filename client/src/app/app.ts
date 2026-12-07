import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AppHeader } from './components/app-header/app-header';

@Component({
  selector: 'app-root',
  imports: [AppHeader, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private firstNavigation = true;

  constructor() {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      // On first load the browser already starts at the top of the document; moving focus
      // there would only scroll the heading under the sticky header.
      if (this.firstNavigation) { this.firstNavigation = false; return; }
      // Saving a draft swaps the URL to the new trip id but keeps the same page, so focus stays put.
      if (this.router.lastSuccessfulNavigation()?.extras.state?.['keepFocus']) return;
      setTimeout(() => {
        window.scrollTo({ top: 0 });
        document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
      });
    });
  }

  // A plain href="#main-content" resolves against <base href="/"> and would reload the planner,
  // so the skip link moves focus itself.
  skipToMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('main-content');
    if (!main) return;
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  }
}
