import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';
import {Searchbar} from '../../view/searchbar/searchbar/searchbar';

@Component({
  imports: [
    Searchbar
  ],
  selector: 'app-startpage',
  styleUrl: './startpage.css',
  templateUrl: './startpage.html',
})
export class Startpage {

  private router = inject(Router);

  constructor() {}

  onSuggestionSelected(item: { id: string; name: string }) {
    // Navigation zur Detailseite mit der ID des Vorschlags
    this.router.navigate(['/location', item.id]);
  }

}
