# Residential streets across Faisalabad

Select **Search the city** and scroll to **Residential streets**, or open the [street gallery](gallery.html#s3). The 76 cameras include streets in Malik Pur, Gokhowal, Ahmadabad, Ali Housing Colony, D Type Colony, Waris Pura and Muneerabad.

For an example of the narrow plots, open [West Malik Pur](http://127.0.0.1:5173/?camera=5126.58,-3807.54,0.4108,0.46,54,4.1). Compare the original irregular outlines in [Partab Nagar](http://127.0.0.1:5173/?camera=-2192.5,938.5,0.4299,0.349,33,3.6) and [the southern village](http://127.0.0.1:5173/?camera=2900.8,9163.3,-2.6435,0.48,47,3.6). The [latest sixteen views](gallery.html#street-60) cover tight terraces, one-storey streets, wider gardens and villas.

## From aerial patterns to house designs

All 248 kilometre sheets touching the reference boundary have an architectural observation and a preferred mix. [House mix](http://127.0.0.1:5173/blocks.html?inspect=houses#-2_1) shows the assigned mix for each roof and opens it in the viewer. The [sector table](city-survey.md#residential-architecture) links the imagery and photographic evidence for the four districts. Each local preference influences several designs, so adjoining houses can share materials while varying the gate, porch, upper bay, railings, stair room and planting.

Each entry in the regional house files contains an observation, a default and zero or more areas. An area is an array starting with a design name followed by coordinate pairs in metres east and south from the northwest corner of that sheet. The [compiler](../scripts/residences.py) uses the footprint centroid. Areas in a sheet may share edges. They cannot overlap in area.

| Local mix | Typical design cues |
| --- | --- |
| `old` | Small iron gates, grilles, plaster and shaded openings |
| `brick` | Warmer exposed walls, cement bands and screened terraces |
| `terrace` | Mixed urban houses with upper galleries and railings |
| `classic` | Moulded columns, curved or paired arches and decorative metalwork |
| `villa` | Framed bays, wood accents, glass panels and deeper porches |
| `court` | Walled yards with recessed rooms and small openings |
| `plain` | Simpler frontage where residential use is uncertain |

## Individual designs and street context

The [individual survey](city-survey.md#individual-house-designs) covers 42,787 existing building parts. Of these, 34,498 take a fitted model and 8,289 retain the original roof outline. Each entry in the four regional `-doors.json` files begins with a sheet note. The following records hold the building index, the first outline vertex in city metres, the design family, bay variant, gate pattern, detail choice and gate side. A positive side places the gate on the left when facing the house from the road. The [compiler](../scripts/houseplans.py) checks the index and vertex together to catch shifted assignments on a new import.

The [elevation details](../src/housing/elevations.ts) vary with the local plan. On suitable fitted plots at least 12.7 m deep, the front room steps back to allow a walled sitting garden, planted strip and a second entrance. Shallow houses retain their tighter street frontage. Some balconies have a segmented curved slab and matching metalwork. Different entrance surrounds use small checked tiles, stone bands or decorative inserts. Shaded sitting areas share the roof with the stair enclosure where space allows. These modelling changes also reach generated plans.

For every eligible part, the compiler records a family, upper bay, metalwork, detail, gate side, finish and a digit for each wall. Fitted walls run left, rear, right, front. Other walls follow the footprint order. The six finish sets in each family allow adjacent houses to vary while keeping local materials consistent.

- **0** keeps a side closed where the wall is short, too close to another building or at an uncertain tile seam.
- **1** allows small service openings on a wall with a clear central strip 2.22 m wide and 1.18 m deep.
- **2** indicates a mapped road facing that strip with clearance to the centreline. A sufficiently wide corner can take a [second bay](../src/housing/bays.ts).

The entrance test compares two 1.72 m wide approaches extending 2.8 m from the front wall. It favours the open side when only one passes. It tests an approximate centre of access, so the check cannot guarantee that an entire driveway is clear. The compiler also compares nearby, similarly oriented fronts within 17 m and varies repeated design choices. Across the city and outer buffer, it adjusted 52,095 combinations of bay, metalwork or detail and changed 11,293 repeated finishes. The two counts can overlap.

The [house map](http://127.0.0.1:5173/blocks.html?inspect=houses#1_4/17/1669) shows a selected roof in Waris Pura. The dark outlines identify individual choices, while the fills preserve the earlier neighbourhood map. Designs become simpler as the camera moves out. Street images in the gallery use the full models.

## What the counts mean

The map combines OSM, Google and Microsoft footprints. A building part can represent one home, part of a home, a merged roof or a misclassified building. The counts below describe model geometry. They cannot be used for a housing census.

| Treatment | One storey | Two storeys | Total |
| --- | ---: | ---: | ---: |
| Narrow or short plots | 38,347 | 146,938 | 185,285 |
| Amina and Ayesha house designs | 600 | 4,140 | 4,740 |
| Original outline with residential walls | 96,087 | 175,372 | 271,459 |
| Total | 135,034 | 326,450 | 461,484 |

The table covers the full 25 × 25 km map including the outskirts. Of the 461,484 parts, 339,878 lie on the reviewed sheets. The other 121,606 use a conservative default in the outer map buffer. Of all parts, 22,762 have explicitly plotted outlines and 10,738 are subdivisions inferred from merged roofs. See the [city survey](city-survey.md) for the tests and sources. Another 48 houses are built directly into the Madina Town models and six into Eden Garden. Abdullah Gardens has its own [267-house survey](abdullah-survey.md), counted separately. Its [Amina](amina-homes.md) and [Ayesha](ayesha-homes.md) studies inform the wider city. The same family of designs appears on other streets with compatible dimensions. The 76 review locations were chosen for legible views of street-facing buildings. They do not represent average map quality.

## How buildings reach the map

1. [Composition](../scripts/compose.py) clips the base data around custom blocks, applies place corrections and passes eligible building parts to [the street and footprint fitter](../scripts/housing.py). It processes residential and unclassified parts, leaving explicit heights of 9 m or more, other uses and custom sites alone. Unclassified uses are an important source of error.
2. A citywide street index looks across tile boundaries. The nearest point on an eligible mapped road gives the expected frontage direction. At 34,523 parts the nearest road is more than 48 m away. A fitted building there favours its narrow end. Corner buildings, private lanes and service roads can produce the wrong entrance even at short distances.
3. A minimum-area enclosing rectangle establishes the axes. The fitter contracts it and checks polygon coverage. It accepts widths of 4.3–27 m and depths of 6–40 m. The largest houses use the full Abdullah Gardens designs when they fit the supported 12–24 m width and 20–40 m depth range. The remaining fitted plots use [compact houses](../src/housing/streets.ts) and [narrow houses](../src/housing/row.ts) with shaded entrances, terraces, ironwork, restrained side openings, rooftop stairs, water tanks, solar panels or washing lines. Larger objects are simplified with distance.
4. The [entrance model](../src/housing/entrance.ts) shares paving, planters and utility cabinets with the pilot. The fitter measures space across the frontage against road edges and checks for intersections with other building parts in the tile. It permits 131,624 entrances with 0.6–6 m of clearance. Borders between tiles, overlapping aprons, footpath furniture and foliage still need spot checks.
5. Irregular, tiny and oversized buildings retain their outlines. At close range the [wall generator](../src/housing/fringe.ts) chooses a street elevation for a gate and windows, with vents, pipes, shades or a limited number of smaller openings on the other sides. A second street-facing wing can receive a matching bay. Another 95,240 original outlines have space for entrance paving. These use the same entrance details as the fitted homes. The clearance test skips tile seams and checks the neighbouring building outlines, road buffers and inside corners. It cannot establish ownership or actual driveway access.
6. The roof fitter found room for a single stair enclosure on 209,677 of the 271,459 original outlines. It tests the entire rotated clearance rectangle against the roof, including concave edges. On 178,632 it also found a second, separate space. The [roof models](../src/housing/craft.ts) use those spaces selectively for stair rooms, elevated or detached tanks, solar stands, washing lines and pots. Some roofs stay open. These counts describe possible placements.
7. The [geometry tests](../scripts/check-houses.mjs) exercise a range of plot dimensions and styles, verify the component bounds and compare every additional approach with the actual wall selected by the viewer. The [data tests](../scripts/verify.mjs) check house assignments and roof rectangles on the composed tiles.

## Review and refresh

The underlying elevation estimates mostly come from a 2023 raster. A 5.25 m threshold separates the one- and two-storey treatments. The upper stair room is an architectural detail. The selected fronts have individual design choices. The renderer generates finishes and roof objects from the plan and available space. Other houses use neighbourhood preferences and geometry checks throughout. Road proximity cannot confirm an address, driveway or facade. New imagery is particularly useful for finding new construction, gaps and merged roofs.

Run `.venv/bin/python scripts/residences.py faisalabad --check` to recompute roof and frontage placements, check for stale tiles and print coverage inside the city outline without changing the map.

Use **Map layers → Copy camera link** to record a discrepancy. Check the linked satellite view, street photos and dated local references before committing a site override. The geometry and tests can be regenerated using the [rebuild instructions](../README.md#rebuild-data). Setting `lowRiseHomes` in another city's configuration enables the same treatment after recomposition. Calibrate the height thresholds and plot sizes against local examples before using them in a new city.

## Repeating the house survey

The [previous selection IDs](../surveys/faisalabad/door-baseline.json) preserve the order of the first 5,641 designs. Before starting another distinct pass, snapshot the current ordered `doors` arrays, one per sheet, using an empty array on sheets without selections. The review build checks this prefix. Append the new choices in street order after checking neighbouring roofs, road access, earlier plots and custom sites. The first five characters in each compiled plan encode the individual choice. Later characters describe the finish and walls.

With the current footprints already composed, refresh the data, review map and [coverage inventory](house-coverage.csv) together.

```sh
.venv/bin/python scripts/residences.py faisalabad
node scripts/review.mjs faisalabad
.venv/bin/python scripts/house-coverage.py faisalabad > docs/house-coverage.csv
.venv/bin/python scripts/residences.py faisalabad --check
npm test
npm run build
```
