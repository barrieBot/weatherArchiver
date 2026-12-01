import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { LOCATIONS, type CameraLocation } from '../../../shared/locations';
import { SearchSuggestion } from '../../searchsuggestion/searchsuggestion/search-suggestion';

@Component({
  selector: 'app-searchbar',
  imports: [SearchSuggestion],
  templateUrl: './searchbar.html',
  styleUrl: './searchbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Searchbar {
  readonly searchQuery = signal('');
  readonly activeIndex = signal(0);

  readonly suggestionSelected = output<CameraLocation>();

  readonly filteredSuggestions = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    if (!query) {
      return [];
    }
    return LOCATIONS.filter((location) =>
      `${location.name} ${location.region} ${location.camera}`.toLowerCase().includes(query),
    );
  });

  readonly showSuggestions = computed(
    () => this.searchQuery().trim().length > 0 && this.filteredSuggestions().length > 0,
  );

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.clear();
      return;
    }

    if (!this.showSuggestions()) {
      return;
    }

    const lastIndex = this.filteredSuggestions().length - 1;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.activeIndex.update((index) => Math.min(index + 1, lastIndex));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((index) => Math.max(index - 1, 0));
        break;
      case 'Enter':
        event.preventDefault();
        this.select(this.filteredSuggestions()[this.activeIndex()]);
        break;
      default:
        break;
    }
  }

  select(location: CameraLocation | undefined): void {
    if (!location) {
      return;
    }
    this.suggestionSelected.emit(location);
  }

  clear(): void {
    this.searchQuery.set('');
    this.activeIndex.set(0);
  }
}
