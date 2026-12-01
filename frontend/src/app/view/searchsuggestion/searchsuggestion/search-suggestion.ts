import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { CameraLocation } from '../../../shared/locations';

@Component({
  selector: 'app-search-suggestion',
  templateUrl: './search-suggestion.html',
  styleUrl: './search-suggestion.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchSuggestion {
  readonly suggestions = input<readonly CameraLocation[]>([]);
  readonly activeIndex = input(0);

  readonly suggestionSelected = output<CameraLocation>();
  readonly activeIndexChange = output<number>();

  select(location: CameraLocation): void {
    this.suggestionSelected.emit(location);
  }
}
