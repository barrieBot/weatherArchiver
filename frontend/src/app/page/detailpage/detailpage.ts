import {Component, signal} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Camviewer} from '../../view/camviewer/camviewer/camviewer';
import {Camactions} from '../../view/camactions/camactions/camactions';

@Component({
  imports: [
    Camviewer,
    Camactions
  ],
  selector: 'app-detailpage',
  styleUrl: './detailpage.css',
  templateUrl: './detailpage.html',
})
export class Detailpage {

  cameraId = signal<string | null>(null);

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.cameraId.set(id);
  }

  goBack() {
    this.router.navigate(['/']);
  }

}
