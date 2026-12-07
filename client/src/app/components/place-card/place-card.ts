import { CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Stop, StopMove } from '../../models';
import { PlaceVisual } from '../place-visual/place-visual';

@Component({
  selector: 'app-place-card',
  imports: [CurrencyPipe, PlaceVisual],
  template: `
    <article class="place-card" [attr.data-stop-id]="stop.id">
      <time class="place-time" [attr.datetime]="stop.startTime"><span class="sr-only">Starts at </span>{{ stop.startTime }}</time>
      <div class="place-body">
        <app-place-visual [name]="stop.name" [destination]="destination" />
        <div class="place-copy">
          <div class="place-heading">
            <div>
              <span class="category" [class.food]="stop.category === 'restaurant'">{{ stop.category === 'restaurant' ? 'Food' : 'See & do' }}</span>
              <h3>{{ stop.name }}</h3>
            </div>
            <button class="icon-button remove-button" type="button" (click)="remove.emit(stop.id)" [attr.aria-label]="'Remove ' + stop.name" title="Remove stop">×</button>
          </div>
          <p>{{ stop.reason }}</p>
          @if (wetChance !== null) {
            <p class="wet-note"><span class="note-icon" aria-hidden="true">☂&#xFE0E;</span> Looks like an outdoor stop, and there's a {{ wetChance }}% chance of rain or snow.</p>
          }
          <div class="place-footer">
            <div class="place-meta">
              <span>{{ durationLabel }}</span>
              <span>{{ stop.estimatedCostUSD ? (stop.estimatedCostUSD | currency:'USD':'symbol':'1.0-0') + ' est.' : 'Free' }}</span>
            </div>
            <div class="stop-tools">
              <button class="icon-button move move-up" type="button" [disabled]="first" (click)="move.emit({ id: stop.id, to: 'up' })" [attr.aria-label]="'Move ' + stop.name + ' earlier'" title="Move earlier">↑</button>
              <button class="icon-button move move-down" type="button" [disabled]="last" (click)="move.emit({ id: stop.id, to: 'down' })" [attr.aria-label]="'Move ' + stop.name + ' later'" title="Move later">↓</button>
              @if (otherDays.length) {
                <label class="sr-only" [for]="'move-' + stop.id">Move {{ stop.name }} to another day</label>
                <select class="move-day" [id]="'move-' + stop.id" (change)="moveToDay($event)">
                  <option value="">Move to…</option>
                  @for (day of otherDays; track day) { <option [value]="day">Day {{ day }}</option> }
                </select>
              }
            </div>
          </div>
        </div>
      </div>
    </article>
  `
})
export class PlaceCard {
  @Input({ required: true }) stop!: Stop;
  @Input({ required: true }) destination = '';
  @Input() first = false;
  @Input() last = false;
  @Input() otherDays: number[] = [];
  /** Chance of rain or snow, set only for outdoor-looking stops on a wet day. */
  @Input() wetChance: number | null = null;
  @Output() remove = new EventEmitter<string>();
  @Output() move = new EventEmitter<StopMove>();

  get durationLabel(): string {
    const hours = Math.floor(this.stop.durationMinutes / 60);
    const minutes = this.stop.durationMinutes % 60;
    return [hours ? `${hours} hr` : '', minutes ? `${minutes} min` : ''].filter(Boolean).join(' ');
  }

  moveToDay(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const day = Number(select.value);
    select.value = '';
    if (day) this.move.emit({ id: this.stop.id, to: day });
  }
}
