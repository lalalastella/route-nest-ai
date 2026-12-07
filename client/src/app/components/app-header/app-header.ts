import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/plan" aria-label="RouteNest home">
        <img class="brand-mark" src="/brand/routenest-mark.svg" alt="" width="38" height="38" />
        <span>RouteNest <b>AI</b></span>
      </a>
      <nav aria-label="Primary navigation">
        <a routerLink="/plan" routerLinkActive="active" ariaCurrentWhenActive="page">Plan trip</a>
        <a routerLink="/saved" routerLinkActive="active" ariaCurrentWhenActive="page">Saved trips</a>
      </nav>
    </header>
  `
})
export class AppHeader {}
