import {Component, computed, signal} from '@angular/core';
import {Statgraph} from '../../statgraph/statgraph/statgraph';

@Component({
  imports: [
    Statgraph
  ],
  selector: 'app-camactions',
  styleUrl: './camactions.css',
  templateUrl: './camactions.html',
})
export class Camactions {

  currentHour = signal<number>(12);

  formattedTime = computed(() => {
    const hour = this.currentHour();
    const formatted = hour < 10 ? `0${hour}:00` : `${hour}:00`;
    return `${formatted} Uhr`;
  });

  onTimeChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.currentHour.set(Number(inputElement.value));
  }
}
