import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ItineraryRequest, TravelStyle } from '../../models';
import { createSampleTrip } from '../../sample-trip';
import { ApiService, FriendlyApiError } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-plan-page',
  imports: [ReactiveFormsModule],
  templateUrl: './plan-page.html'
})
export class PlanPage {
  private readonly api = inject(ApiService);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);
  @ViewChild('errorSummary') errorSummary?: ElementRef<HTMLElement>;

  readonly styleOptions: Array<{ value: TravelStyle; label: string }> = [
    { value: 'relaxed', label: 'Comfort & ease' }, { value: 'photography', label: 'Scenic photos' },
    { value: 'food', label: 'Local food' }, { value: 'landmarks', label: 'Landmarks' },
    { value: 'nature', label: 'Nature' }, { value: 'culture', label: 'Arts & culture' }
  ];
  readonly minDate = new Date().toISOString().slice(0, 10);
  loading = false;
  apiError: FriendlyApiError | null = null;
  submitted = false;

  readonly form = new FormGroup({
    destination: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    startDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    days: new FormControl(3, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(3)] }),
    styles: new FormGroup({
      relaxed: new FormControl(true, { nonNullable: true }), photography: new FormControl(true, { nonNullable: true }),
      food: new FormControl(true, { nonNullable: true }), landmarks: new FormControl(false, { nonNullable: true }),
      nature: new FormControl(false, { nonNullable: true }), culture: new FormControl(false, { nonNullable: true })
    }),
    budgetLevel: new FormControl<'low' | 'medium' | 'high'>('medium', { nonNullable: true }),
    pace: new FormControl<'light' | 'moderate' | 'active'>('light', { nonNullable: true }),
    transportation: new FormControl<'driving' | 'walking' | 'transit'>('driving', { nonNullable: true })
  });

  get noStyleSelected(): boolean { return !Object.values(this.form.controls.styles.getRawValue()).some(Boolean); }
  get hasErrors(): boolean { return this.submitted && (this.form.invalid || this.noStyleSelected); }

  submit(): void {
    this.submitted = true;
    this.apiError = null;
    if (this.form.invalid || this.noStyleSelected) {
      queueMicrotask(() => this.errorSummary?.nativeElement.focus());
      return;
    }
    const request = this.toRequest();
    this.loading = true;
    this.api.generateItinerary(request).pipe(finalize(() => this.loading = false)).subscribe({
      next: (data) => {
        const now = new Date().toISOString();
        this.storage.saveDraft({ ...data, id: 'draft', createdAt: now, updatedAt: now, source: 'ai', preferences: request });
        this.router.navigate(['/itinerary', 'draft']);
      },
      error: (error: FriendlyApiError) => {
        this.apiError = error;
        queueMicrotask(() => this.errorSummary?.nativeElement.focus());
      }
    });
  }

  loadSample(): void {
    this.storage.saveDraft(createSampleTrip());
    this.router.navigate(['/itinerary', 'draft']);
  }

  focusField(id: string, event: Event): void {
    event.preventDefault();
    document.getElementById(id)?.focus();
  }

  private toRequest(): ItineraryRequest {
    const value = this.form.getRawValue();
    const styles = Object.entries(value.styles).filter(([, selected]) => selected).map(([style]) => style as TravelStyle);
    return { destination: value.destination.trim(), startDate: value.startDate, days: value.days as 1 | 2 | 3, styles, budgetLevel: value.budgetLevel, pace: value.pace, transportation: value.transportation };
  }
}
