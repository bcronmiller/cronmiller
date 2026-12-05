import { STOP_POINTS } from './geometry'

/**
 * Stops on the migration map. Every caption is drawn from text already on the
 * homepage ("What the name means", "Spellings, and where they cluster",
 * "Coming to America", "Researching your Cronmiller line").
 * `appearAt` is scroll progress (0 to 1) when the stop fades in.
 */
export type MapStop = {
  id: 'kronmuhle' | 'philadelphia' | 'hamburg-bremen' | 'new-york'
  label: string
  title: string
  body: string
  point: readonly [number, number]
  appearAt: number
  /** Scroll progress where this caption hands over to the next one. */
  handoverAt: number
}

export const STOPS: readonly MapStop[] = [
  {
    id: 'kronmuhle',
    label: 'Kronmühle places',
    title: 'Bavaria and Baden-Württemberg',
    body: 'Several places called Kronmühle are recorded here. About four-fifths of the people named Kronmüller in Germany today live in Baden-Württemberg, with a smaller share in Bavaria.',
    point: STOP_POINTS.kron,
    appearAt: 0.02,
    handoverAt: 0.38,
  },
  {
    id: 'philadelphia',
    label: '1700s',
    title: 'Philadelphia',
    body: 'Immigrants often called Palatines entered mainly through Philadelphia and settled in Pennsylvania and nearby colonies.',
    point: STOP_POINTS.phila,
    appearAt: 0.38,
    handoverAt: 0.5,
  },
  {
    id: 'hamburg-bremen',
    label: '1800s',
    title: 'Hamburg and Bremen',
    body: 'A much larger migration followed, driven by hardship, political upheaval, and the chance of land. Passenger lists were prepared at the port of departure, as with the Hamburg and Bremen lists.',
    point: STOP_POINTS.hb,
    appearAt: 0.5,
    handoverAt: 0.84,
  },
  {
    id: 'new-york',
    label: '1800s',
    title: 'New York',
    body: 'Ellis Island and Castle Garden arrival records. United States officials did not assign new surnames to arrivals.',
    point: STOP_POINTS.nyc,
    appearAt: 0.84,
    handoverAt: 2,
  },
]

/** Scroll progress ranges over which each arc is drawn. */
export const ARC_1700S_RANGE = [0.08, 0.36] as const
export const ARC_1800S_RANGE = [0.54, 0.82] as const
