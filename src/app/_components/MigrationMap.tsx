import type { CSSProperties } from 'react'
import './migration-map.css'
import { ScrollScrub } from './ScrollScrub'
import {
  ARC_1700S_PATH,
  ARC_1800S_PATH,
  GRATICULE_PATH,
  LAND_PATH,
  MAP_VIEWBOX,
} from './geometry'
import { ARC_1700S_RANGE, ARC_1800S_RANGE, STOPS } from './stops'

type StyleVars = CSSProperties & Record<`--${string}`, string | number>

const rangeVars = ([from, to]: readonly [number, number]): StyleVars => ({
  '--from': from,
  '--span': to - from,
})

export function MigrationMap() {
  return (
    <section id="migration-map" className="mm" aria-labelledby="mm-heading">
      <ScrollScrub targetId="migration-map" />
      <div className="mm__intro">
        <h2 id="mm-heading" className="text-2xl font-bold mb-4 text-gray-100">
          The name on the map
        </h2>
        <p className="text-gray-300 text-lg leading-relaxed">
          Scroll to follow the two waves described above. The arcs are schematic, not documented journeys. Cronmiller families came at different times from different German regions, and there is no single Cronmiller immigration.
        </p>
      </div>

      <div className="mm__track">
        <div className="mm__stage">
          <svg
            className="mm__svg"
            viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-labelledby="mm-title mm-desc"
          >
            <title id="mm-title">Map of the North Atlantic</title>
            <desc id="mm-desc">
              Two schematic arcs link Germany and the northeastern United States. The stops are listed below the map.
            </desc>
            <path className="mm__graticule" d={GRATICULE_PATH} />
            <path className="mm__land" d={LAND_PATH} />
            <path
              className="mm__arc mm__arc--1700s"
              d={ARC_1700S_PATH}
              pathLength={1}
              style={rangeVars(ARC_1700S_RANGE)}
            />
            <path
              className="mm__arc mm__arc--1800s"
              d={ARC_1800S_PATH}
              pathLength={1}
              style={rangeVars(ARC_1800S_RANGE)}
            />
            {STOPS.map((stop) => (
              <circle
                key={stop.id}
                className={`mm__dot mm__dot--${stop.id}`}
                cx={stop.point[0]}
                cy={stop.point[1]}
                r={8}
                style={{ '--at': stop.appearAt } as StyleVars}
              />
            ))}
          </svg>

          <ol className="mm__stops">
            {STOPS.map((stop, index) => (
              <li
                key={stop.id}
                className={`mm__stop mm__stop--${stop.id}`}
                style={
                  {
                    '--at': index === 0 ? -0.1 : stop.appearAt,
                    '--until': stop.handoverAt,
                  } as StyleVars
                }
              >
                <p className="mm__stop-label">{stop.label}</p>
                <h3 className="mm__stop-title">{stop.title}</h3>
                <p className="mm__stop-body">{stop.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
