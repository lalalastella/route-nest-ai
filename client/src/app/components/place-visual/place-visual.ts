import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { PlaceImageData } from '../../models';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-place-visual',
  template: `
    <div class="place-visual" [class.lodging-visual]="variant === 'lodging'">
      @if (loading) {
        <div class="visual-skeleton" aria-hidden="true"><span></span></div>
        <span class="sr-only">Loading a visual for {{ name }}</span>
      } @else if (image?.imageStatus === 'available' && image?.imageUrl && !imageFailed) {
        <img [src]="image!.imageUrl" [alt]="'Travel view associated with ' + image!.sourceTitle" loading="lazy" referrerpolicy="no-referrer" (error)="imageFailed = true" />
        <a class="visual-credit" [href]="image!.sourcePageUrl" target="_blank" rel="noopener noreferrer">
          {{ image!.attribution }} · {{ image!.sourceTitle }}
        </a>
      } @else {
        <div class="visual-fallback" role="img" [attr.aria-label]="'No verified photo available for ' + name">
          <span></span><span></span><i></i>
          <b>{{ variant === 'lodging' ? 'Stay view' : 'Route view' }}</b>
        </div>
      }
    </div>
  `
})
export class PlaceVisual implements OnChanges, OnDestroy {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private request?: Subscription;

  @Input({ required: true }) name = '';
  @Input({ required: true }) destination = '';
  @Input() variant: 'place' | 'lodging' = 'place';

  image: PlaceImageData | null = null;
  loading = true;
  imageFailed = false;

  ngOnChanges(): void {
    if (!this.name || !this.destination) return;
    this.request?.unsubscribe();
    this.loading = true;
    this.image = null;
    this.imageFailed = false;
    this.request = this.api.getPlaceImage(this.name, this.destination).subscribe((image) => {
      this.image = image;
      this.loading = false;
      this.changeDetector.markForCheck();
    });
  }

  ngOnDestroy(): void { this.request?.unsubscribe(); }
}
