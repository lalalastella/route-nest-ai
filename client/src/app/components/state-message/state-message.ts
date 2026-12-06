import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-state-message',
  template: `
    <section class="state-message" [class.error]="kind === 'error'" [attr.role]="kind === 'error' ? 'alert' : 'status'">
      <span class="state-icon" aria-hidden="true">{{ icon }}</span>
      <div>
        <h2>{{ title }}</h2>
        <p>{{ message }}</p>
      </div>
    </section>
  `
})
export class StateMessage {
  @Input({ required: true }) title = '';
  @Input({ required: true }) message = '';
  @Input() kind: 'empty' | 'loading' | 'error' = 'empty';

  get icon(): string {
    return this.kind === 'loading' ? '↻' : this.kind === 'error' ? '!' : '⌖';
  }
}
