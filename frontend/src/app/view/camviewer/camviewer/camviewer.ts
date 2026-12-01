import {Component, computed, input} from '@angular/core';

@Component({
  imports: [],
  selector: 'app-camviewer',
  styleUrl: './camviewer.css',
  templateUrl: './camviewer.html',
})
export class Camviewer {

  // Input-Signal empfängt die ID aus der Detailpage
  cameraId = input<string | null>(null);

  // Generiert je nach ID eine andere Hintergrundfarbe
  backgroundColor = computed(() => {
    const id = this.cameraId();
    switch (id) {
      case '1': return '#1a365d';
      case '2': return '#22543d';
      case '3': return '#742a2a';
      case '4': return '#553c9a';
      default: return '#111111';
    }
  });

}
