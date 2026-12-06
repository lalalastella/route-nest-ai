import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/plan" aria-label="RouteNest home">
        <span class="brand-mark" aria-hidden="true">⌁</span>
        <span>RouteNest <b>AI</b></span>
      </a>
      <nav aria-label="Primary navigation">
        <a routerLink="/plan" routerLinkActive="active">Plan trip</a>
        <a routerLink="/saved" routerLinkActive="active">Saved trips</a>
      </nav>
    </header>
  `
})
export class AppHeader {}
