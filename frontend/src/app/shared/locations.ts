/**
 * Zentrale Mock-Daten für Orte und ihre Kameras.
 * Wird von Suche, Detailseite und Kamera-Ansicht gemeinsam genutzt.
 */
export interface CameraLocation {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly camera: string;
  /** Farbverlauf für den Kamera-Platzhalter (Start, Ende). */
  readonly gradient: readonly [string, string];
}

export const LOCATIONS: readonly CameraLocation[] = [
  {
    id: '1',
    name: 'Wien',
    region: 'Wien, Österreich',
    camera: 'Stephansplatz',
    gradient: ['#123050', '#2b6cb0'],
  },
  {
    id: '2',
    name: 'Linz',
    region: 'Oberösterreich',
    camera: 'Hauptplatz',
    gradient: ['#1c3a2b', '#2f855a'],
  },
  {
    id: '3',
    name: 'Graz',
    region: 'Steiermark',
    camera: 'Schlossberg',
    gradient: ['#5a2323', '#c05621'],
  },
  {
    id: '4',
    name: 'Paris',
    region: 'Île-de-France',
    camera: 'Montmartre',
    gradient: ['#3c2a63', '#805ad5'],
  },
];

export function findLocation(id: string | null | undefined): CameraLocation | undefined {
  return LOCATIONS.find((location) => location.id === id);
}
