import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export type MetricType = 'temp' | 'pressure' | 'humidity';

interface Metric {
  readonly label: string;
  readonly unit: string;
  readonly color: string;
  readonly min: number;
  readonly max: number;
  readonly values: readonly number[];
}

interface Point {
  readonly x: number;
  readonly y: number;
}

const CHART = { width: 300, height: 72, padding: 8 } as const;

export const METRIC_TABS: readonly { key: MetricType; label: string }[] = [
  { key: 'temp', label: 'Temperatur' },
  { key: 'pressure', label: 'Luftdruck' },
  { key: 'humidity', label: 'Feuchte' },
];

/** Mock-Messwerte für einen Tag (ein Punkt pro zwei Stunden). */
const METRICS: Record<MetricType, Metric> = {
  temp: {
    label: 'Temperatur',
    unit: '°C',
    color: '#ff9f0a',
    min: 12,
    max: 30,
    values: [16.2, 16.8, 18.1, 20.4, 22.9, 24.6, 25.8, 26.1, 24.7, 22.3, 19.8, 17.4],
  },
  pressure: {
    label: 'Luftdruck',
    unit: 'hPa',
    color: '#30d158',
    min: 1000,
    max: 1020,
    values: [1014, 1014, 1013, 1013, 1012, 1012, 1011, 1012, 1013, 1014, 1015, 1015],
  },
  humidity: {
    label: 'Luftfeuchte',
    unit: '%',
    color: '#0a84ff',
    min: 30,
    max: 70,
    values: [62, 60, 57, 53, 49, 45, 43, 44, 48, 53, 58, 61],
  },
};

function format(value: number): string {
  return Number(value.toFixed(2)).toString();
}

const decimalFormatter = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const integerFormatter = new Intl.NumberFormat('de-DE', {
  maximumFractionDigits: 0,
});

function toPoints(values: readonly number[], min: number, max: number): Point[] {
  const steps = Math.max(values.length - 1, 1);
  const innerWidth = CHART.width - CHART.padding * 2;
  const innerHeight = CHART.height - CHART.padding * 2;

  return values.map((value, index) => ({
    x: CHART.padding + (index * innerWidth) / steps,
    y: CHART.padding + (1 - (value - min) / (max - min)) * innerHeight,
  }));
}

/** Wandelt die Messpunkte in einen geglätteten SVG-Pfad (Catmull-Rom als Bézier). */
function toSmoothPath(points: readonly Point[]): string {
  if (points.length < 2) {
    return '';
  }

  const commands = [`M ${format(points[0].x)} ${format(points[0].y)}`];

  for (let index = 0; index < points.length - 1; index++) {
    const previous = points[index - 1] ?? points[index];
    const current = points[index];
    const next = points[index + 1];
    const afterNext = points[index + 2] ?? next;

    const control1x = current.x + (next.x - previous.x) / 6;
    const control1y = current.y + (next.y - previous.y) / 6;
    const control2x = next.x - (afterNext.x - current.x) / 6;
    const control2y = next.y - (afterNext.y - current.y) / 6;

    commands.push(
      `C ${format(control1x)} ${format(control1y)} ${format(control2x)} ${format(control2y)} ${format(next.x)} ${format(next.y)}`,
    );
  }

  return commands.join(' ');
}

function toAreaPath(points: readonly Point[]): string {
  const line = toSmoothPath(points);
  if (!line) {
    return '';
  }

  const first = points[0];
  const last = points[points.length - 1];

  return `${line} L ${format(last.x)} ${CHART.height} L ${format(first.x)} ${CHART.height} Z`;
}

@Component({
  selector: 'app-statgraph',
  templateUrl: './statgraph.html',
  styleUrl: './statgraph.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Statgraph {
  /** Ausgewählte Stunde (0–23) aus dem Zeit-Slider. */
  readonly hour = input(12);

  readonly selectedMetric = signal<MetricType>('temp');
  readonly tabs = METRIC_TABS;
  readonly chart = CHART;

  readonly currentMetric = computed(() => METRICS[this.selectedMetric()]);

  readonly points = computed(() => {
    const metric = this.currentMetric();
    return toPoints(metric.values, metric.min, metric.max);
  });

  readonly linePath = computed(() => toSmoothPath(this.points()));
  readonly areaPath = computed(() => toAreaPath(this.points()));

  private readonly markerIndex = computed(() => {
    const count = this.currentMetric().values.length;
    const ratio = Math.min(Math.max(this.hour(), 0), 23) / 23;
    return Math.round(ratio * (count - 1));
  });

  readonly marker = computed(() => this.points()[this.markerIndex()]);

  readonly readingLabel = computed(() => {
    const metric = this.currentMetric();
    const value = metric.values[this.markerIndex()];
    const formatter = metric.unit === 'hPa' ? integerFormatter : decimalFormatter;

    return `${formatter.format(value)} ${metric.unit}`;
  });

  readonly hourLabel = computed(() => `${String(this.hour()).padStart(2, '0')}:00`);

  selectMetric(metric: MetricType): void {
    this.selectedMetric.set(metric);
  }
}
