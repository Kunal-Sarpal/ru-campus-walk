// Writes public/campus-outlines.json, the open (ODbL) download of the map data the world is built from.
// Runs before every build, so the download always matches docs/research/campus.geo.json.
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const src = JSON.parse(readFileSync(new URL('docs/research/campus.geo.json', root), 'utf8'))
const pick = (list, keys) => list.map((x) => Object.fromEntries(keys.filter((k) => x[k] !== undefined).map((k) => [k, x[k]])))

const out = {
  title: 'Campus outlines used by Rishihood Campus World (unofficial student project)',
  licence: 'Open Database License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/',
  attribution: '© OpenStreetMap contributors, https://www.openstreetmap.org/copyright',
  imagery: 'Building outlines traced with reference to Esri World Imagery (Esri, Vantor, Earthstar Geographics, and the GIS User Community). Contains modified Copernicus Sentinel data 2025-2026',
  accuracy: 'Traced by eye and simplified. Not a survey. Do not use for navigation or construction.',
  origin: src.origin,
  axes: src.axes,
  boundary: src.boundary,
  gates: pick(src.gates, ['id', 'position']),
  buildings: pick(src.buildings, ['id', 'name', 'footprint', 'floors', 'heightM', 'confidence']),
  roads: pick(src.roads, ['id', 'kind', 'width', 'points']),
  areas: pick(src.areas, ['id', 'kind', 'polygon', 'confidence', 'surface']),
  trees: src.trees,
}
writeFileSync(new URL('public/campus-outlines.json', root), JSON.stringify(out))
