import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Statgraph } from '../../statgraph/statgraph/statgraph';

const LAST_HOUR = 23;

@Component({
  selector: 'app-camactions',
  imports: [Statgraph],
  templateUrl: './camactions.html',
  styleUrl: './camactions.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Camactions {
  readonly currentHour = signal(12);

  readonly formattedTime = computed(() => `${String(this.currentHour()).padStart(2, '0')}:00 Uhr`);

  /** Füllt den Slider-Track bis zur aktuellen Stunde. */
  readonly sliderBackground = computed(() => {
    const progress = (this.currentHour() / LAST_HOUR) * 100;
    return `linear-gradient(to right, #ffffff 0%, #ffffff ${progress}%, rgba(255, 255, 255, 0.22) ${progress}%, rgba(255, 255, 255, 0.22) 100%)`;
  });

  onTimeChange(event: Event): void {
    this.currentHour.set(Number((event.target as HTMLInputElement).value));
  }
}
