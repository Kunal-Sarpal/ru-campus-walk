# Campus map geometry

Data: `campus.geo.json` (local metres, x = east, z = south, origin 28.9840 N, 77.0906 E). Compiled 2026-12-29.

## Location check

| Source | Position | Result |
|---|---|---|
| OpenStreetMap way 1418186593, "Rishihood University" | 28.98228-28.98564 N, 77.08943-77.09181 E | Campus outline |
| MSM Unify listing (via web search snippet) | 28.9828518, 77.0900037 | Falls inside the outline, on `block-sw` |
| Satellite imagery | Same place | Walled campus whose walls, gates and drives line up with OSM |

Careers360 gives the address as NH-44 (GT Road), near Bahalgarh Chowk, Sonipat 131021. OSM uses postcode 131001.

## Sources

- **OpenStreetMap**, Overpass extract dated 2026-12-28: outline, gates, approach road, highway, surrounding roads, parks, one neighbouring building, and the "Rishihood Gym" point. OSM has **no buildings, courts, trees or water on campus**.
- **Esri World Imagery** (Vantor/Maxar), about 0.3-0.5 m source resolution, viewed at about 0.52 m per pixel. Dates from Esri metadata: 2023-02-27, 2024-03-08, 2025-01-25. The January date looks odd against the harvested fields in the picture, so treat it as unverified.
- **Copernicus Sentinel-2 L2A**, 10 m, 2025-06 to 2026-12: used only to see what changed after the detailed imagery.

No imagery is stored in this project.

## Method

1. OSM coordinates were converted to local metres with WGS84 radii.
2. All campus buildings, courts, lawns, drives and trees were traced by eye.
3. Tall buildings lean in satellite pictures. The 2024 and 2025 images lean in opposite directions, so footprints were placed at the estimated ground position, not the visible roof. Expect them to look offset from the roofs in any single image.
4. Heights come from shadow length and from the amount of lean. The time of day is not published; about 11:00-11:30 IST was assumed. **Every floor count and height is INFERRED**, using about 3.3 m per storey for towers and 4 m for the front blocks.
5. The file was checked for valid polygons, unique ids and building overlaps, then plotted over the 2024 and 2025 images.

## Accuracy

| Item | Estimate |
|---|---|
| Ground features (courts, drives, walls) | about 2-3 m relative; Esri states 5 m absolute |
| Main building footprints | about 2-3 m |
| `tower-w3` | about 4 m; traced while under construction |
| `new-structure-w` | about 8 m; seen only at 10 m resolution |
| Tower heights | about +/-4 m, or 1-2 floors |
| Other heights | about +/-3 m |
| Trees | Rows are real; individual positions are evenly spaced approximations |

These are judgement-based estimates, not survey results.

## Size

- OSM outline: 7.6 ha (18.8 acres).
- Outline used here (`boundary`): 8.9 ha (22.1 acres). It follows the walls and adds the southern parcel with the parking, a lawn and two small blocks. That parcel's ownership is inferred from the shared approach road.
- Listings say 25 acres (one says 26.5). The remaining difference is unexplained.
- Overall extent: about 230 m east-west by 425 m north-south.

## Layout

- **Approach:** a private road runs about 230 m east from NH-44, then splits around a planted median. Parking is to the south-east. The main gate is on the north side at about (46, 168).
- **Main drive:** runs north from the gate at about x = 53, the full length of the campus.
- **Front pair:** `block-ne` and `block-se` face the drive across a V-shaped forecourt with a planted island and a white entrance canopy. A narrow link joins them.
- **Behind them:** a paved court, then the large `block-sw`.
- **West edge, south to north:** `block-sw`, `tower-w2`, `tower-w3`, `tower-nw`. The three towers are long north-south slabs of about 10 floors.
- **Centre, south to north:** lawn with one large tree, former construction yard, large grass field.
- **East side, south to north:** open grass field with paved seating by the drive, two tennis courts, two basketball courts, `sports-block`, then the north-east field.
- **West strip:** a separate walled strip with a low solar-roofed building and a shed.
- **Surroundings:** warehouses to the west, scrub to the north, farmland to the east, a crop field against the west wall.
- **Water:** no outdoor pool or pond is visible. The OSM gym point lists swimming, so any pool is probably indoors.

## Names

Only one building carries a name: `sports-block` is labelled "Rishihood Gym" because that OSM point lies inside it. All other names are `null`.

## Changes since the detailed imagery

- `tower-w3` was a building site in the detailed image and now appears complete.
- The north-east field had a salmon-red surface by December 2026, possibly new courts or turf.
- A bright roof appeared west of the wall between 2026-11-09 and 2026-12-14 (`new-structure-w`), outside the OSM outline.

## Licence duties

- **OSM (ODbL 1.0):** show "© OpenStreetMap contributors" with a link to https://www.openstreetmap.org/copyright in the public app. `campus.geo.json` mixes in OSM data, so if it is published or shipped to users, plan to offer that file under ODbL too.
- **Esri World Imagery (checked 2026-12-29):** do not ship tiles or use them as textures.
  - Esri's "World Imagery Map: Data Collection and Editing Uses Permitted" lets users trace features into vector data and share that data publicly through their own or another open data site. Source: https://www.arcgis.com/home/item.html?id=8e90a00a0a6845a49262e0b756f57a10
  - Not settled: it is written for users of ArcGIS apps, and this tracing was not done in one. It also does not mention games. Esri's FAQ (April 2025) bars commercial use of its Living Atlas content without a licence.
  - So for launch: keep the project free and non-commercial, offer the outline data as an open ODbL download, and credit "Building outlines traced with reference to Esri World Imagery (Esri, Vantor, Earthstar Geographics, and the GIS User Community)".
  - To remove the doubt: ask Esri, or replace the outlines with on-site measurements or a university site plan used with permission.
- **Sentinel-2:** credit "Contains modified Copernicus Sentinel data 2025-2026" if anything derived from it is shown.

## Open questions

1. Which of `tower-nw`, `tower-w3` and `tower-w2` are hostels, and what are they called?
2. What are `block-sw`, `block-ne` and `block-se` used for, and where are the mess, library and auditorium?
3. What is `annex-w`? What are `shed-nw`, `shed-ne` and `cabin-e`?
4. Do `block-s1` and `block-s2` belong to the university, and are they occupied?
5. Real floor counts, especially for the towers. A photo of each facade would settle this.
6. What are the north-east field and the former construction yard today?
7. Is the dark curved feature by the gate (`amphitheatre`) steps, a wall or a hedge?
8. Is `link-front` a raised bridge or a ground-level corridor?
