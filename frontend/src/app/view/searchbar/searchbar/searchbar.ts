import {Component, computed, output, signal} from '@angular/core';
import {Searchsugestion} from '../../searchsuggestion/searchsugestion/searchsugestion';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';

@Component({
  imports: [
    Searchsugestion,
    FormsModule,
    CommonModule
  ],
  selector: 'app-searchbar',
  styleUrl: './searchbar.css',
  templateUrl: './searchbar.html',
})
export class Searchbar {


  searchQuery = signal<string>('');

  suggestionSelected = output<{ id: string; name: string }>();

  private mockSuggestions = [
    { id: '1', name: 'Wien' },
    { id: '2', name: 'Linz' },
    { id: '3', name: 'Graz' },
    { id: '4', name: 'Paris' }
  ];


  filteredSuggestions = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    if (!query) return [];
    return this.mockSuggestions.filter(item =>
      item.name.toLowerCase().includes(query)
    );
  });

  onSearchChange(value: string) {
    this.searchQuery.set(value);
  }

  onSuggestionSelected(item: { id: string; name: string }) {
    this.suggestionSelected.emit(item);
  }

}
