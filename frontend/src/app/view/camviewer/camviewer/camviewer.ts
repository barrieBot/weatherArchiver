import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { findLocation } from '../../../shared/locations';

@Component({
  selector: 'app-camviewer',
  templateUrl: './camviewer.html',
  styleUrl: './camviewer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Camviewer {
  /** ID des Ortes, die von der Detailseite übergeben wird. */
  readonly cameraId = input<string | null>(null);

  readonly location = computed(() => findLocation(this.cameraId()));

  readonly background = computed(() => {
    const [from, to] = this.location()?.gradient ?? ['#101418', '#1e2733'];
    return `linear-gradient(160deg, ${from} 0%, ${to} 100%)`;
  });
}
