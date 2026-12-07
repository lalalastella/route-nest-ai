import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ItineraryRequest, TravelStyle } from '../../models';
import { createSampleTrip } from '../../sample-trip';
import { PlaceVisual } from '../../components/place-visual/place-visual';
import { ApiService, FriendlyApiError } from '../../services/api.service';
import { StorageService } from '../../services/storage.service';
import { addDays, localDateString } from '../../trip-utils';

// The API trims the destination and requires 2–100 characters, so "   " should not pass here either.
export function destinationValidator(control: AbstractControl<string>): ValidationErrors | null {
  const length = (control.value ?? '').trim().length;
  if (!length) return { required: true };
  if (length < 2) return { tooShort: true };
  if (length > 100) return { tooLong: true };
  return null;
}

// The date input's min attribute only limits the picker; typed dates still need checking.
export function notBeforeToday(control: AbstractControl<string>): ValidationErrors | null {
  if (!control.value) return null;
  return control.value < localDateString() ? { past: true } : null;
}

@Component({
  selector: 'app-plan-page',
  imports: [ReactiveFormsModule, PlaceVisual],
  templateUrl: './plan-page.html'
})
export class PlanPage {
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);

  readonly styleOptions: Array<{ value: TravelStyle; label: string }> = [
    { value: 'relaxed', label: 'Comfort & ease' }, { value: 'photography', label: 'Scenic photos' },
    { value: 'food', label: 'Local food' }, { value: 'landmarks', label: 'Landmarks' },
    { value: 'nature', label: 'Nature' }, { value: 'culture', label: 'Arts & culture' }
  ];
  readonly minDate = localDateString();
  loading = false;
  apiError: FriendlyApiError | null = null;
  submitted = false;

  readonly form = new FormGroup({
    destination: new FormControl('', { nonNullable: true, validators: [destinationValidator] }),
    startDate: new FormControl('', { nonNullable: true, validators: [Validators.required, notBeforeToday] }),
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

  get destinationError(): string {
    const errors = this.form.controls.destination.errors;
    if (!errors) return '';
    if (errors['tooShort']) return 'Destination needs at least 2 characters.';
    if (errors['tooLong']) return 'Keep the destination under 100 characters.';
    return 'Enter a destination.';
  }

  get startDateError(): string {
    const errors = this.form.controls.startDate.errors;
    if (!errors) return '';
    return errors['past'] ? 'Choose today or a later start date.' : 'Choose a start date.';
  }

  submit(): void {
    if (this.loading) return;
    this.submitted = true;
    this.apiError = null;
    if (this.form.invalid || this.noStyleSelected) {
      this.focusErrorSummary();
      return;
    }
    const request = this.toRequest();
    this.loading = true;
    // The app runs without zone.js, so tell Angular to redraw once the request settles.
    this.api.generateItinerary(request).pipe(finalize(() => { this.loading = false; this.changeDetector.markForCheck(); })).subscribe({
      next: (data) => {
        const now = new Date().toISOString();
        this.storage.saveDraft({ ...data, id: 'draft', createdAt: now, updatedAt: now, source: 'ai', preferences: request });
        this.router.navigate(['/itinerary', 'draft']);
      },
      error: (error: FriendlyApiError) => {
        this.apiError = error;
        this.focusErrorSummary();
      }
    });
  }

  loadSample(): void {
    this.storage.saveDraft(createSampleTrip(addDays(localDateString(), 2)));
    this.router.navigate(['/itinerary', 'draft']);
  }

  focusField(id: string, event: Event): void {
    event.preventDefault();
    document.getElementById(id)?.focus();
  }

  private focusErrorSummary(): void {
    setTimeout(() => document.getElementById('error-summary')?.focus());
  }

  private toRequest(): ItineraryRequest {
    const value = this.form.getRawValue();
    const styles = Object.entries(value.styles).filter(([, selected]) => selected).map(([style]) => style as TravelStyle);
    return { destination: value.destination.trim(), startDate: value.startDate, days: value.days as 1 | 2 | 3, styles, budgetLevel: value.budgetLevel, pace: value.pace, transportation: value.transportation };
  }
}
