import { Routes } from '@angular/router';
import {Startpage} from './page/startpage/startpage';
import {Detailpage} from './page/detailpage/detailpage';

export const routes: Routes = [
  {path: '', component: Startpage},
  {path: 'location/:id', component: Detailpage},
  {path: '**', redirectTo: '', pathMatch: 'full'},
];
