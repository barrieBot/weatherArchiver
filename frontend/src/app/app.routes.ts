import { Routes } from '@angular/router';
import { Detailpage } from './page/detailpage/detailpage';
import { Startpage } from './page/startpage/startpage';

export const routes: Routes = [
  { path: '', component: Startpage, title: 'Weather Archiver' },
  { path: 'location/:id', component: Detailpage, title: 'Kamera · Weather Archiver' },
  { path: '**', redirectTo: '' },
];
