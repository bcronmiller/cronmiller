# Map geometry generator

Builds `src/app/_components/geometry.ts` (the migration map's coastline, arcs and stop positions).
It is a one-off build step. Its packages are **not** dependencies of the site.

```sh
mkdir /tmp/geo && cd /tmp/geo && cp <repo>/scripts/map-geometry/generate.mjs .
npm init -y && npm i d3-geo@3.1.2 topojson-client@3.1.0 world-atlas@2.0.2
H=520 RES=110m OUT=<repo>/src/app/_components/geometry.ts node generate.mjs
```

Data: Natural Earth 1:110m land (public domain), packaged by world-atlas (ISC).
