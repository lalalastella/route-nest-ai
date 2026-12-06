import { Routes } from '@angular/router';
import { ItineraryPage } from './pages/itinerary-page/itinerary-page';
import { PlanPage } from './pages/plan-page/plan-page';
import { SavedPage } from './pages/saved-page/saved-page';

export const routes: Routes = [
  { path: 'plan', component: PlanPage, title: 'Plan a trip · RouteNest AI' },
  { path: 'itinerary/:id', component: ItineraryPage, title: 'Your itinerary · RouteNest AI' },
  { path: 'saved', component: SavedPage, title: 'Saved trips · RouteNest AI' },
  { path: '', pathMatch: 'full', redirectTo: 'plan' },
  { path: '**', redirectTo: 'plan' }
];
