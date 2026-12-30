# Faisalabad · City Atlas

A stylized, interactive 3D map centred on Ghanta Ghar, 31.4187077° N, 73.0790905° E. Open the [167-view gallery](docs/gallery.html) for a visual tour. The map, models, illustrations and fonts are served locally. Viewing requires no map token or Python environment.

![Ghanta Ghar and the eight bazaars](docs/faisalabad.png)

## Run

The frontend uses Vite 7, vanilla TypeScript, Three.js, HTML and CSS. Use Node 22.12 or later and a modern WebGL 2 browser with DecompressionStream support.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The gallery’s Explore links assume [port 5173](http://127.0.0.1:5173/). Use `npm test` for checks across every city's data, `npm run build` for TypeScript and the static site, and `npm run preview` to serve the build. Deploy the contents of `dist/` at a web root.

- Drag to pan. Scroll, pinch or double-click to zoom at the pointer. Shift-double-click zooms out. The +/− buttons zoom at the centre. Right-drag, middle-drag, Ctrl-drag or Shift-drag to rotate and tilt around the point you grabbed. Shift-scroll rotates at the pointer. On a touchscreen, double-tap, pinch around the midpoint, twist to rotate or slide two fingers vertically to tilt. Zoom out to see the whole city. Use the compass to restore north. Use Q/E, arrows and +/− when the map has focus.
- Select Faisalabad for the full overview. Click anywhere on the map to move there. Copper dots jump to featured views. The green outline is a reference boundary from [OpenStreetMap's Faisalabad City Tehsil](https://www.openstreetmap.org/relation/16108315).
- Search with Ctrl/⌘ K for landmarks, streets, localities and shops, including selected Urdu names. Search results and featured views have direct links, such as [Kashmir Underpass](http://127.0.0.1:5173/?place=kashmir). Use Map layers → Copy camera link to save a precise camera pose, or open the same target in Google satellite imagery or Street View.
- Press Play to orbit the current location. Drag, press Esc or use Pause to stop. Open the sun menu to change scene lighting or choose an interface theme. Auto follows your device. Light and Dark are saved in this browser and also apply to the block review map. Turn on Local places from the layers menu.

## Deploy

### Render on Git push

The [Render Blueprint](render.yaml) deploys `faisalabad-atlas` as a static site from `main`. It uses Node 24, runs `npm ci --include=dev && npm run build` and publishes only `dist/`. The build uses the prepared map data in Git. No Python environment, secrets or running server are needed.

1. Push `main` to a GitHub, GitLab or Bitbucket repository accessible to Render.
2. In the [Render dashboard](https://dashboard.render.com/), select **New → Blueprint**, connect the repository and select `main`. Keep the default `render.yaml` path and automatic sync enabled.
3. Review the single static site and click **Deploy Blueprint**. Once live, check the home page and `/blocks.html` on the assigned domain.

Subsequent pushes to `main` trigger a build automatically. The [Blueprint](https://render.com/docs/blueprint-spec) sets a one-year browser cache for content-hashed files under `/assets/` and revalidates city manifests under `/cities/`. Keep these settings aligned with [the headers for other hosts](public/_headers).

### Local preview and ZIP upload

Run `npm ci` and `npm run package` at the project root. This builds the site into `dist/`, checks every map tile against its source and verifies the contents of `city-atlas.zip`. Use `npm run preview` to test the result locally. The Python pipeline is only needed to regenerate source data.

- For [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), open Workers & Pages → Create application → Get started → Drag and drop your files. Name the project, upload `city-atlas.zip` and deploy. For updates, upload a fresh ZIP to the same project.
- On another static host, serve the contents of `dist/` at the domain root over HTTPS. Enable gzip or Brotli for HTML, CSS, JS and JSON. Serve the binary tile files as ordinary static files. The viewer decompresses them itself. Keep the license files and use the [cache rules](public/_headers) for hashed assets and city manifests. Hosts without support for `_headers` need equivalent rules in their own configuration.

The viewer fetches nearby tiles on demand. The production build scales down the background textures and keeps the full building data. With Playwright and Chrome available, run `node scripts/check-bandwidth.mjs` after building to measure cold loads in the local production preview. It checks a 1 MB response body budget for the initial view and a sample street. Other locations and camera angles load different amounts.

## City tour

Open search with an empty query to browse 85 featured places by category, two extra Ghanta Ghar views and 76 residential streets. Try the [clock face](http://127.0.0.1:5173/?camera=0,0,0.22,0.09,29,19), [eight bazaars](http://127.0.0.1:5173/?camera=0,0,0.06,1.46,436,0), [GCUF](http://127.0.0.1:5173/?place=gcuf), [Jinnah Garden](http://127.0.0.1:5173/?place=garden) and [Gulberg](http://127.0.0.1:5173/?camera=-1896.3,-826.3,-1.309,0.37,34,3.4).

[Citywide housing](docs/housing.md) explains the footprint fitting and the limits of inferring entrances. The local [gallery](docs/gallery.html) contains images from the production build. To refresh it after a build, make Playwright and Chrome available and run `node scripts/gallery.mjs faisalabad`. Use `--html` as the final argument to regenerate only the page. With the same tools, `node scripts/check-interaction.mjs` tests pointer and touch input, tour selection and the review map against a production build. The gesture reference is [Google Maps controls](https://developers.google.com/maps/documentation/android-sdk/controls).

## Madina Town and city blocks

Start the [14-stop tour in Block Y](http://127.0.0.1:5173/?place=madinay), compare the [west terraces](http://127.0.0.1:5173/?place=madinay&view=west-homes) and [park row](http://127.0.0.1:5173/?place=parkRowWest&view=corner), or inspect [Hockey Stadium](http://127.0.0.1:5173/?place=hockey) and [Mujahid Hospital](http://127.0.0.1:5173/?place=mujahid). The tour menu includes four extra close views. Its stops and optional camera overrides come from the city configuration.

The [block review map](http://127.0.0.1:5173/blocks.html#4_0) covers 248 one-kilometre sheets intersecting the city outline. [Inspect the plots in Kahkashan Colony](http://127.0.0.1:5173/blocks.html?inspect#5_1) or select a 200 m square and compare it with the matching satellite view. The [survey guide](docs/city-survey.md) distinguishes sector observations, fitted houses and individually modelled sites.

[Review the house mix in Partab Nagar](http://127.0.0.1:5173/blocks.html?inspect=houses#-2_1) or [open the same neighbourhood in 3D](http://127.0.0.1:5173/?camera=-2192.5,938.5,0.4299,0.349,33,3.6). The layer covers 339,878 eligible building parts on the 248 sheets. Click a roof to open its street view. The legend describes the inferred architectural mix.

The latest [street studies](docs/city-survey.md#individual-house-designs) add 37,146 individual designs on 207 sheets, bringing the total to 42,787. Open [Latest pass](http://127.0.0.1:5173/blocks.html?inspect=latest#2_-2/19/2963) to isolate the new selections. Choose **Next** or **View in 3D**. [House mix](http://127.0.0.1:5173/blocks.html?inspect=houses#1_4) shows earlier selections too. Gate placement, floor counts and architectural details are estimates.

[Browse the 16 new views](docs/gallery.html#street-60) or compare [Gulistan Colony balconies](http://127.0.0.1:5173/?camera=2427,-1849,-0.083,0.235,18,3.65), [Yaseen Abad single-storey homes](http://127.0.0.1:5173/?camera=1953,4309,-3.33,0.235,17,2.45), [Khayban Colony villas](http://127.0.0.1:5173/?camera=4841,-1865,-1.378,0.235,25,3.65) and [Muneerabad verandas](http://127.0.0.1:5173/?camera=-3788,-995,3.486,0.214,18,3.24). The [coverage map](http://127.0.0.1:5173/docs/house-coverage.html) shows the latest additions and the remaining work in 200 m squares. [Download the counts](docs/house-coverage.csv).

## Abdullah Gardens review

[Start at the corrected entrance](http://127.0.0.1:5173/?place=abdullah&view=gate), [compare the terraces](http://127.0.0.1:5173/?place=ayesha&view=terraces) or [open the 19-view gallery](docs/abdullah.html). Select Abdullah Gardens, Ayesha Block or Amina Block in the place strip to show the tour controls. Use the arrows or the list to compare homes at street and roof level. These 267 residential plots are drawn separately from the base building parts below. The other 144 plots in the fitted rows are left open. See the [placement notes and sources](docs/abdullah-survey.md).

## Coverage and confidence

The 24 × 24 km navigation area contains the mapped city reference outline with extra land around the edges. It is a square with another half tile of drawing space on each side. Each of the 625 one-kilometre tiles streams on demand. Residential details load in 80 m cells, and other facade details in 100 m cells.

The December 2026 import contributed 409,114 source footprints before custom replacements. Of these, 3,743 are from OpenStreetMap, 225,268 from Google via Overture, 169,258 from Microsoft via Overture and 10,845 from additional Microsoft detections. Clipping around roads, splitting some merged roofs into plausible plots and reserving custom sites yielded 488,619 base building parts. These totals count geometry. A single physical building can contribute more than one part.

Height information is retained per part. There are 293 mapped heights or floor counts, 418,928 estimates from Google’s 2023 height raster, and 69,398 estimated heights from plot models and building use. The importer takes a local maximum over a 3 × 3 window on a grid sampled at 4 m. This reduces attenuation at the edges of narrow roofs but can transfer height from adjacent towers and understate taller buildings. The site models have their own dimensions. OpenStreetMap supplies most road alignments. The import also produced 4,625 searchable place records, 328 named roads and 71,501 satellite-guided and locally placed tree positions, alongside additional trees generated in parks and along roads.

Citywide architecture uses mapped perimeters, land use, local points, road proximity and procedural detail. Homes, mills, retail, civic buildings and mosques have different treatments. Individual shopfronts, vehicles, roofs, ornaments, trees, stall placement and street furniture are illustrative. Coverage can be uneven. Exterior-ring imports lose some courtyards and complex multipolygons. Construction, vacant lots and fused roofs remain common sources of error. The ground is level except for modeled grade separations. This project is intended for visual exploration.

### Custom blocks and reference notes

| Area | Research and assumptions |
| --- | --- |
| Citywide street survey | [Aerial notes and plot review](docs/city-survey.md) · [Central and southern sites](docs/centre-detail.md) · [East](docs/east-detail.md) · [West](docs/west-detail.md) · [North](docs/north-detail.md) |
| Madina Town | [Block Y and Green Belt Road](docs/madina-core.md) · [Western streets and stadium](docs/madina-west.md) · [Boulevard Mall, Saeed Colony and Quba Park](docs/madina-north.md) |
| Civil Lines | [Divisional Public School and Lyallpur Golf Club](docs/civil-lines.md) |
| Residential blocks | [Gulberg and nearby colonies](docs/west-rows.md) · [Eden Valley](docs/east-rows.md) · [Khayaban Gardens](docs/north-rows.md) |
| Outer districts | [Samanabad](docs/samanabad.md) · [METRO and Toyota](docs/fringe.md) |
| Old City | [Ghanta Ghar, bazaar corners, Qaisery Gate and Gumti](docs/heritage.md) |
| Parks and sports | [Jinnah Garden, Lyall Memorial, Iqbal Stadium, Sindbad, Kaleem Shaheed Park and Dhobi Ghat](docs/parks.md) |
| Universities | [GCUF, NTU, FMU and GCWUF](docs/campuses.md) |
| Towers and monuments | [Sitara Tower, BC Tower, Kashmir Park and Babar Chowk](docs/civic.md) |
| Canal Road | [Kashmir, Abdullahpur, Jhal and Gatwala](docs/canal.md) |
| East | [Abdullah Gardens, Ayesha and Amina](docs/abdullah.md) · [Lyallpur Galleria](docs/galleria.md) |
| Southeast | [Kohinoor, Al-Fatah and D Ground](docs/kohinoor.md) · [Paradise Tower, Technical Mosque and Hotel One](docs/paradise.md) |
| Centre | [Lyallpur Museum, library and Zila Council](docs/central.md) · [Mezan Executive Tower and State Life](docs/liaqat.md) · [Railway Station and GTS Chowk](docs/station.md) |
| North | [Nishatabad, Crescent Textile Mills and GTPS](docs/north.md) |
| South | [Gateway Towers and Punjab Beverages](docs/south.md) |
| West | [University of Agriculture and airport](docs/west.md) |

The [historic places guide](https://faisalabad.punjab.gov.pk/important-places) gives background on the Clock Tower, bazaars, Qaisery Gate and Gumti. The [landmark registry](src/landmarks.ts) loads each block from its own module. Ordinary streets are generated from geodata and have not all been manually inspected.

## Block research

The [Abdullah Gardens worksheet](docs/faisalabad-abdullah-grid.md) links 31 adjoining areas to plan views, 3D cameras, satellite imagery, Street View and nearby place searches. Regenerate it with `.venv/bin/python scripts/survey.py faisalabad abdullah`. The [survey notes](docs/abdullah-survey.md) cover the entrance, McDonald’s, KFC, surrounding houses and source limitations. Exclude incomplete projects from the viewer. Keep site evidence in the notes, as for [Gatwala Commercial Hub](docs/residentia.md).

## Rebuild data

From the project root, with curl and Python 3.12 installed, run the following commands. The source downloads use public endpoints. The prepared files under `public/cities/` are sufficient to run the viewer.

```sh
python3.12 -m venv .venv
.venv/bin/pip install -r scripts/requirements.txt
.venv/bin/python scripts/fetch.py faisalabad
.venv/bin/python scripts/overture.py faisalabad
.venv/bin/python scripts/vegetation.py faisalabad
.venv/bin/python scripts/heights.py faisalabad
.venv/bin/python scripts/prepare.py faisalabad
.venv/bin/python scripts/check-plots.py faisalabad
node scripts/review.mjs faisalabad
npm test
npm run build
```

`prepare.py` extracts geographic data, profiles roads and writes base tiles to `.cache/faisalabad-base`. For Faisalabad it fits the Abdullah Gardens rows with [abdullah.py](scripts/abdullah.py). It calls `compose.py` to apply the block replacements and draw the overview. For just a mask, place correction or short connecting road, rerun `.venv/bin/python scripts/compose.py faisalabad` then `.venv/bin/python scripts/check-plots.py faisalabad` followed by `node scripts/review.mjs faisalabad`. For grades, changes to the study area or new source snapshots, rebuild the geographic base. Styling and model code update directly through Vite.

For house survey edits alone, run the following against the existing composed map. The full build already runs the residential step through `compose.py`.

```sh
.venv/bin/python scripts/residences.py faisalabad
node scripts/review.mjs faisalabad
npm test
npm run build
```

Downloads are cached under `.cache/`. Move that directory aside before changing origins or refreshing source files. Overture's release, the Sentinel scene and height manifests are pinned in [the city configuration](cities/faisalabad.json). Update these when switching dates. Geofabrik and Microsoft endpoints offer their latest snapshots, which can change results between imports. Overture segment files were used for comparison. The viewer uses the more recent local OSM extract for roads.

## Add Lahore, Islamabad, Karachi or another city

1. Add a JSON file under `cities/` named after the new slug. The selector discovers it automatically. This is an example initial study area.

```json
{
  "name": "Lahore",
  "native": "لاہور",
  "region": "Punjab, Pakistan",
  "origin": [74.31, 31.58],
  "radiusKm": 18,
  "lowRiseHomes": true,
  "overture": "2026-12-16.0",
  "landmarks": [],
  "blocks": [],
  "streets": []
}
```

2. Choose a whole-kilometre half-width that covers the desired extent. For a single closed OSM boundary way, set the optional `boundaryWay` to its numeric ID. Testing checks that it fits within camera limits. The `sentinel` scene ID and `heightManifests` are optional and must match the new area. The vegetation adapter expects one scene to cover the study area. Omit it or mosaic additional scenes for cities spanning tiles.
3. Substitute `lahore` in the commands above, skipping downloads for optional fields that are absent. Visit `/?city=lahore`. Include `public/cities/lahore/` when sharing the project. The fetcher currently targets Pakistan.
4. Use metres east and south of the WGS84 origin. Compute `x = (lon − lon0) × 111320 × cos(lat0 × π / 180)` and `z = (lat0 − lat) × 110880`. Set the home landmark at the origin. Camera distance and focusY are in metres, yaw and tilt in radians. The height field anchors the label.
5. For a detailed site create a unique `blocks/<key>.json` with places, exclusion masks, optional tree masks, overrides and access roads. Add its key to the city's blocks. Export geometry functions matching the place model IDs from `src/blocks/<key>.ts`. Models are local to each place. Masks use city coordinates. Add a small illustration in `src/art.ts` and record sources under `docs/`. [Galleria](blocks/galleria.json) is a compact example. Road grading includes Faisalabad-specific exceptions in [transport.py](scripts/transport.py).

6. Optional `placeOrder` and `collections` fields control the shortcut strip and search groups. When present, each lists every landmark ID once. Use `details` and `neighborhoods` for named camera poses in the form `[x, z, yaw, tilt, distance, focusY]`. These also populate the review gallery. Set `lowRiseHomes` to enable street-facing homes and calibrate plot sizes to the local housing stock. Optional `houseRegions` entries point to `surveys/<slug>/<region>-houses.json` alongside the regular survey files. The [housing guide](docs/housing.md) describes their format.

## Sources and credits

- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [Geofabrik Pakistan](https://download.geofabrik.de/asia/pakistan/). The processed map database under `public/cities/` is provided under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The tiles, index and processing scripts are included.
- [Overture Maps Foundation](https://docs.overturemaps.org/attribution/), [16 December 2026 release](https://docs.overturemaps.org/blog/2026/12/16/release-notes/), including Google Open Buildings, Microsoft footprints, land cover and places. See [Apache 2.0](public/APACHE.txt) and [CDLA Permissive 2.0](public/CDLA.txt).
- [Google Research Open Buildings Temporal v1](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1), 2023 building heights, ODbL. [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), CDLA Permissive 2.0.
- Contains modified Copernicus Sentinel data (2026). [Sentinel-2 L2A, 15 December 2026](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_43RCQ_20261215_0_L2A). Red and near-infrared bands guide the palette and vegetation density. No photo tiles are served at runtime.
