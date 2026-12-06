import { CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Stop } from '../../models';
import { PlaceVisual } from '../place-visual/place-visual';

@Component({
  selector: 'app-place-card',
  imports: [CurrencyPipe, PlaceVisual],
  template: `
    <article class="place-card">
      <div class="place-time" aria-label="Start time {{ stop.startTime }}">{{ stop.startTime }}</div>
      <div class="place-body">
        <app-place-visual [name]="stop.name" [destination]="destination" />
        <div class="place-copy">
          <div class="place-heading">
            <div>
              <span class="category">{{ stop.category }}</span>
              <h3>{{ stop.name }}</h3>
            </div>
            <button class="icon-button" type="button" (click)="remove.emit(stop.id)" [attr.aria-label]="'Remove ' + stop.name">×</button>
          </div>
          <p>{{ stop.reason }}</p>
          <div class="place-meta">
            <span>{{ durationLabel }}</span>
            <span>{{ stop.estimatedCostUSD | currency:'USD':'symbol':'1.0-0' }} estimate</span>
          </div>
        </div>
      </div>
    </article>
  `
})
export class PlaceCard {
  @Input({ required: true }) stop!: Stop;
  @Input({ required: true }) destination = '';
  @Output() remove = new EventEmitter<string>();

  get durationLabel(): string {
    const hours = Math.floor(this.stop.durationMinutes / 60);
    const minutes = this.stop.durationMinutes % 60;
    return [hours ? `${hours} hr` : '', minutes ? `${minutes} min` : ''].filter(Boolean).join(' ');
  }
}
