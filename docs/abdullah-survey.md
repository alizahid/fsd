# Abdullah Gardens · residential survey and model

[Open the map at the avenue](http://127.0.0.1:5173/?place=ayesha&view=terraces) · [Review all 19 renders](abdullah.html)

This pilot covers the East Canal Road development. Its mapped outline is about 0.56 km². The neighborhood frame follows the divided avenue, so the top of the plan points toward Amina Block. Use the compass to orient north.

![Modeled park, houses, empty plots and divided roads](views/abdullah-aerial.jpg)

## How the references changed the scene

| Evidence | What it informed |
| --- | --- |
| [Esri World Imagery over the site](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.1625,31.44345,73.1745,31.45545&bboxSR=4326&imageSR=3857&size=1330,1557&format=jpg&f=image) | A visual comparison of light roof clusters, rectangular green spaces, agricultural strips and open ground. The mosaic date varies. No Esri imagery is distributed with the model. |
| [OpenStreetMap extract](https://download.geofabrik.de/asia/pakistan.html), [Overture Maps release](https://stac.overturemaps.org/2026-12-16.0/) and [Microsoft footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) | Outer boundary, roads, park paths and roof evidence. The release date does not indicate when every roof was observed. |
| [Society plan](https://www.scribd.com/document/667289985/A-G-1) and [plot marketing material](https://www.feeta.pk/faisalabad/sale/10-marla-and-1-kanal-plots-for-sale-in-abdullah-garden-canal-road-fsd.html) | Plot orientation, different lot sizes, double avenues and open greens. A development plan can include streets and plots that are still unbuilt. |
| [Ayesha park-side plot dimensions](https://www.lamudi.pk/property/abdullah-gardens-30-marla-plot-for-sale-in-green-enclave-near-to-park-abdullah-garden-ayesha-block-east-canal-road-faisalabad-48202815.html) | The advertised 65 by 120 feet is about 19.8 by 36.6 m. The avenue row opposite the park-facing properties is modeled at about 19.7 by 39 m per plot. This is a comparison of scale only. |
| [2025 neighborhood tour at 5:05](https://www.youtube.com/watch?v=IWsa_geMQeE&t=305s) and [7:20](https://www.youtube.com/watch?v=IWsa_geMQeE&t=440s) | Open turf and planted edges, a single gatehouse, slatted canopy, dark gate leaves and an asymmetric stone end wall. |
| [Street elevations at 7:36](https://www.youtube.com/watch?v=IWsa_geMQeE&t=456s) and [drone views at 8:30](https://www.youtube.com/watch?v=IWsa_geMQeE&t=510s) and [9:10](https://www.youtube.com/watch?v=IWsa_geMQeE&t=550s) | Setback terraces over carports, deep lawns, a paired compound, a loop path, flat parapet roofs, a small enclosed stair, tanks and raised solar racks. The aerial footage establishes examples of architectural form. It does not locate those particular homes in the fitted rows. |

The [gate, shops, mosque and parks](abdullah.md), [contemporary houses and compounds](ayesha-homes.md) and [classical houses](amina-homes.md) have separate photographic reference notes.

## What is estimated

The [placement script](../scripts/abdullah.py) uses 82 individually laid out frontage runs. It checks them against the neighborhood boundary, one another and the street centerlines. Some short connecting lanes are inferred where the mapped network ends. The wide plots around the core, narrower southern rows, Amina frontage and eastern edge have separate dimensions and orientations.

There were 503 base roof pieces with centers in the boundary before the replacement. The script intersects the union of those shapes with each plot. It places a home where the overlap reaches 56 m² and 19% of the plot, or 12.5% for a large compound. Developed plot rectangles contain about 81% of the input roof area. This number describes the fit of the plots, not the accuracy of the modeled buildings. It excludes the separate gate, shops and mosque. Roof fragments, recent construction and properties along the edges can be missed.

Of 411 fitted plots, 144 are left open and 267 have residences. Those comprise 167 contemporary houses, 94 classical houses and six larger compounds. Three of the compounds have paired wings. There are 32 single-storey plots and 235 two-storey plots. Heights come from area-weighted mapped or [Google Open Buildings Temporal](https://sites.research.google/gr/open-buildings/temporal/) estimates, with a 6.2 m threshold, seeded fallback where missing and two storeys on the large estates. The roof stair room is additional. The floor cap follows the local design brief. No legal or individual property status is inferred.

The exact parcel divisions, façade assignment, solar installations, landscaping, parked vehicles, occupancy and current development state remain uncertain. The easiest checks for local review are the [side street](http://127.0.0.1:5173/?place=ayesha&view=lane), [park-facing row](http://127.0.0.1:5173/?place=ayesha&view=park-row), [Amina verandas](http://127.0.0.1:5173/?place=amina&view=arcades) and [top-down layout](http://127.0.0.1:5173/?place=abdullah&view=plan).

## Rebuild

The checked-in site file is sufficient for viewing. With the geographic cache available, run the following from the project root after editing the frontage runs.

```sh
.venv/bin/python scripts/abdullah.py
.venv/bin/python scripts/compose.py faisalabad
npm test
npm run build
```

A full Faisalabad import also runs the fitting step. The site draws nearby houses in 135 m groups. Leaving the area releases those groups. The base housing treatment outside the pilot and its nearby streets remains unchanged.

## Entrance and Canal Road update

The [Google Maps overhead view of the entrance](https://www.google.com/maps/@31.451415,73.167645,20z/data=!3m1!1e3) and the [developer’s exterior photo](https://abdullahgardens.com/wp-content/uploads/2024/03/Abdullah-Gardens.jpg) agree with the narrow cross-boulevard height signature discussed in the [gate notes](abdullah.md). The approach makes two turns. The canopy stands across the avenue after the second turn, facing northwest toward the connector. The nearby office spur previously served as the entry. Use [the bend](http://127.0.0.1:5173/?place=abdullah&view=junction) to judge alignment and [the gate](http://127.0.0.1:5173/?place=abdullah&view=gate) for the elevation.

| Site and sources | Evidence used | Unknowns |
| --- | --- | --- |
| [McDonald’s Canal Road Branch](https://www.google.com/maps/place/McDonald's+Canal+Road+Branch/@31.4547781,73.1620497,18z/data=!4m6!3m5!1s0x392269001d465567:0x34b6b19fb37e692c!8m2!3d31.4547781!4d73.1620497!16s%2Fg%2F11zx43hpky) · [Sitara Square](https://sitarabuilders.com/projects/sitara-square) | The commercial [satellite view](https://www.google.com/maps/@31.45515,73.1632,18z/data=!3m1!1e3) predates the completed branch. A customer photo labelled August 2026 shows a tall red pier, dark fascia, narrow pale canopy, McCafé lettering, terrace pergola, parasols and yellow arches. | The pin anchors the site. Building depth, signs away from the front, rear parking and circulation are illustrative. |
| [KFC Canal Road](https://www.google.com/maps/place/Kfc+Canal+Road+Faisalabad/@31.45576,73.1646977,733m/data=!3m2!1e3!4b1!4m6!3m5!1s0x392269eba91dcb09:0x7d8b19b553fd695b!8m2!3d31.45576!4d73.1646977!16s%2Fg%2F11n39h8y8x) | A customer photo labelled January 2026 shows a two-level glazed façade, diagonal red portal, dark sign pier, pale trim and planters. The pin lies across the approach road from the McDonald’s site. | Terrace layout, service elevations, heights and exact setbacks are estimated. |
| [Approach road and bend](https://www.google.com/maps/@31.4524992,73.1668791,18z/data=!3m1!1e3) · [local padel directory](https://padelsp.com/blog/padel-courts-faisalabad) | Sports grounds, Jamia Masjid Naseem Ghafoor, a turn into a cross street, strips of agriculture and light industrial roofs guide the layout. | The court count, enclosure, prayer hall elevation, dome, planting and field boundaries use lower-confidence approximations. The society’s interior park mosque is a separate building. |

The gallery dates are displayed labels. The listings supplied no reliable camera bearing, embedded GPS position for the photographer or precise capture time. Street View did not show a continuous drive along the frontage during the check. The models face the service road using its mapped direction. No Google imagery is embedded or shipped.

**Deferred sites.** A local report puts Tim Hortons west of McDonald’s. Its completion, exact parcel and current exterior are uncertain. Keep it and the unfinished shop row out of the 3D scene until a recent view confirms the completed buildings. A lease announcement alone is insufficient. Elsewhere [Gatwala Commercial Hub](residentia.md) is also deferred. During import, explicit construction and proposal tags are excluded. Untagged satellite footprints may still include work sites.

## Houses beyond the gate

Both house generators and the larger compounds now have separate rear, side and rooftop treatments. The [contemporary](ayesha-homes.md) and [classical](amina-homes.md) reference reviews covered 227 and 313 thumbnail entries respectively, including repeats, interiors and renders. This is a sample of features rather than a count of distinct surveyed houses.

Base residential parts within 1,150 m of the pilot centre at (8430, −3550) keep their mapped outlines and any explicit height. For inferred heights, the renderer uses one or two storeys. A nearby street facing the exterior of an edge guides the single entrance. A short edge or a street across a tile boundary can cause mistakes. Plain party walls, drain pipes, high vents, grilles and service windows replace tiled window bands. The interior's 267 custom homes have more detailed plots and setbacks. [Compare the backs](http://127.0.0.1:5173/?place=ayesha&view=returns) and [the transition at the edge](http://127.0.0.1:5173/?place=ayesha&view=edge).

## Repeatable block review

[Ahmed Galal’s illustrated Dubai workflow](https://www.ahmedgalal.com/isometric/making-of/) informed the use of repeatable views at different scales and checks across adjoining areas. The [31-cell worksheet](faisalabad-abdullah-grid.md) and [GeoJSON](faisalabad-abdullah-grid.geojson) use a fixed city grid. These are review assignments. They do not certify a full photographic survey of every property.

1. Pick a cell and check the aerial, road geometry, plot gaps and shadows against its plan. Check the surrounding 30 m for crossings and duplicated buildings.
2. Verify nearby place names and branch addresses. Search the same area for recent additions missing from the imported index. Compare dated place photos with satellite imagery, then try panoramas, developer photos, local listings and drone views. Record a link and source date separately from a capture date. Record camera position, heading and time only when supported by the source.
3. Give the best available evidence for each decision. Aerial imagery often gives useful orientation and site extent while recent local photographs can establish a completed exterior. Keep work sites out of the scene and record uncertainties in the survey notes. Never substitute a different branch photo for a local observation.
4. Reserve a completed custom site in the block mask before composing. Review both fixed views and the neighbouring cells. Use **Map layers → Copy camera link** to attach a specific view to the next correction. A copied link saves pose and target and starts with landmark labels hidden. Screen size, lighting and layer settings may differ between viewers.

Regenerate the worksheet from checked-in geometry with `.venv/bin/python scripts/survey.py faisalabad abdullah`. The script accepts any registered city and block with masks. It uses local indexed places and creates manual lookup links. It does not fetch Google Places photographs, determine construction status from images or require an API key.
