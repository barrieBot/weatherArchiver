import {Component, computed, signal} from '@angular/core';

type MetricType = 'temp' | 'pressure' | 'humidity';

@Component({
  imports: [],
  selector: 'app-statgraph',
  styleUrl: './statgraph.css',
  templateUrl: './statgraph.html',
})
export class Statgraph {



  selectedMetric = signal<MetricType>('temp');



  // Dummy-Daten für die 3 Metriken (können später von einem Service kommen)
  private datasets = {
    temp: { label: '21.5 °C (Durchschnitt)', points: '0,50 50,40 100,25 150,35 200,20 250,30 300,15', color: '#FF9F0A' },
    pressure: { label: '1013 hPa (Stabil)', points: '0,30 50,32 100,31 150,29 200,30 250,28 300,30', color: '#30D158' },
    humidity: { label: '48% (Angenehm)', points: '0,20 50,25 100,40 150,45 200,35 250,50 300,45', color: '#0A84FF' }
  };

  // Gibt den Text für den aktuellen Wert zurück
  currentMetricLabel = computed(() => {
    return this.datasets[this.selectedMetric()].label;
  });

  // Gibt die SVG-Koordinaten für den Liniengraphen zurück
  graphPoints = computed(() => {
    return this.datasets[this.selectedMetric()].points;
  });

  // Gibt die passende Linienfarbe zurück
  lineColor = computed(() => {
    return this.datasets[this.selectedMetric()].color;
  });

  // Methode zum Umschalten per Tab-Klick
  selectMetric(metric: MetricType) {
    this.selectedMetric.set(metric);
  }

}
