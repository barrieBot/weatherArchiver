import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Searchbar } from '../../view/searchbar/searchbar/searchbar';
import type { CameraLocation } from '../../shared/locations';

@Component({
  selector: 'app-startpage',
  imports: [Searchbar],
  templateUrl: './startpage.html',
  styleUrl: './startpage.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Startpage {
  private readonly router = inject(Router);

  onSuggestionSelected(location: CameraLocation): void {
    void this.router.navigate(['/location', location.id]);
  }
}
