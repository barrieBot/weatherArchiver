import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { findLocation } from '../../shared/locations';
import { Camactions } from '../../view/camactions/camactions/camactions';
import { Camviewer } from '../../view/camviewer/camviewer/camviewer';

@Component({
  selector: 'app-detailpage',
  imports: [Camviewer, Camactions],
  templateUrl: './detailpage.html',
  styleUrl: './detailpage.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Detailpage {
  private readonly router = inject(Router);
  private readonly locationId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id'))),
    { initialValue: null },
  );

  readonly location = computed(() => findLocation(this.locationId()));

  goBack(): void {
    void this.router.navigate(['/']);
  }
}
