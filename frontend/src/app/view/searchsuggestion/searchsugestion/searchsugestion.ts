import {Component, input, output} from '@angular/core';

@Component({
  imports: [],
  selector: 'app-searchsugestion',
  styleUrl: './searchsugestion.css',
  templateUrl: './searchsugestion.html',
})
export class Searchsugestion {

  suggestions = input<{ id: string; name: string }[]>([]);

  suggestionSelected = output<{ id: string; name: string }>();

  selectItem(item: { id: string; name: string }) {
    this.suggestionSelected.emit(item);
  }

}
