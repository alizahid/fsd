# Ayesha Block · imagery and geometry check

**Decision as of 24 December 2026, Pakistan time.** Keep the pilot. Pause expansion until a recent, detailed image and independent ground views can resolve the block around the mosque. No changes to the rendered map have been made as part of this check.

## What needs to be resolved

The relevant landmark is [the mosque inside Ayesha Block](http://127.0.0.1:5173/?place=ayesha&view=mosque), approximately 31.44925 N, 73.16831 E in the current model. The mosque outside the entrance is a separate site. [Open north-up](http://127.0.0.1:5173/?camera=8480,-3320,0,1.570786,1110,0) to compare the two sides of the avenue.

The local report describes a park south of the mosque, a walking track, a tennis court and a possible second court. A road separates the green from homes facing it. The type of second court, the extent of the existing green and the possible new row of houses remain unsettled. Keep these as separate observations. [The developer](https://abdullahgardens.com/) mentions tennis facilities but does not establish this particular layout.

## Recent high-resolution leads

A search in [Apollo Image Hunter](https://imagehunter.apollomapping.com/v2/home) using the [0.55 km² search polygon](ayesha-imagery.geojson) returned the following records. The box spans 31.4450 to 31.4520 N and 73.1645 to 73.1720 E. It includes both sides of the mosque, part of the avenue and the approach to the residential rows. Search by catalog ID to reproduce the lookup. The catalog preview was too coarse to trace individual features.

| Pléiades Neo 4 catalog ID | Capture time on 20 Nov 2026 UTC | Off vertical | Nominal resolution | Reported scene cloud | Catalog flag |
| --- | --- | ---: | ---: | ---: | --- |
| ACQ_PNEO4_07825008506775 | 05:55:59 | 5.0° | 30 cm | 0.0% | Stereo |
| ACQ_PNEO4_07825008506773 | 05:55:34 | 13.0° | 30 cm | 0.0% | Stereo |
| ACQ_PNEO4_07825008506776 | 05:56:12 | 13.5° | 30 cm | 0.0% | Tri-stereo |

These are catalog matches, not full-resolution imagery. The first choice is the 5° scene for a plan. Its preview appeared to cut off near the eastern side of the search rectangle. Confirm all required areas are inside usable pixels. Verify overlap, stereo compatibility, camera models, haze and shadow quality with the provider before buying any elevation product. An archive flag alone does not establish a usable matched set. The catalog also listed 30 cm imagery on 7 November 2026, including a 4.2° candidate.

Ask for a native-resolution sample around the mosque and both possible green spaces. Request the actual capture date, orthorectified RGB GeoTIFF, projection, positional accuracy, order minimum and rights to make, retain and publish derived geometry. A 30 cm pixel does not imply 30 cm positional accuracy. Check fixed road intersections and corners for displacement. An ordinary RGB tile gives outlines and context. [Airbus stereo imagery](https://www.space-solutions.airbus.com/imagery/our-optical-and-radar-satellite-imagery/pleiades-neo/) or a [surface model](https://www.space-solutions.airbus.com/imagery/airbus-3d-world-portfolio/3d-dsm/) plus local ground elevations can improve roof heights. Those products require separate coverage and price checks.

[Apollo’s advertised entry rate](https://apollomapping.com/pleiades-neo-satellite) for this archive product is USD 22.50/km² with a 25 km² minimum per area and date. The multiplication yields USD 562.50 at the lowest listed rate. That is an illustrative minimum for one date and product, not a quote for these acquisitions or a stereo model. No order, account, quote request or purchase was made. Before committing to a large order, seek a sample, smaller licensed crop or a recent overhead survey from the society.

## What the free sources can tell us

- [Esri World Imagery metadata](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/9/query?geometry=73.163%2C31.444%2C73.174%2C31.455&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&returnGeometry=false&outFields=*&f=json) returned the same 18 January 2020 WorldView-3 source at metadata layers 9 through 12. The source pixel size was 0.31 m. Use it for historical comparison.
- [Google Open Buildings Temporal](https://sites.research.google/gr/open-buildings/temporal/) ends in 2023 for this dataset. Its effective resolution is about 4 m. Individual parapets, stairs and a newly built first floor cannot be assumed accurate.
- The [Overture 16 December 2026 release](https://stac.overturemaps.org/2026-12-16.0/) in the project has 475 raw building records whose centroids lie within the society outline. Of these, 323 are from Google, 135 from Microsoft and 17 from OSM, using the first source field. Zero have a non-null height, floor count or roof shape in this extract. These are footprint records before filtering, clipping or procedural plot generation. A [building record](https://docs.overturemaps.org/schema/reference/buildings/building/) is not necessarily one house.

Two dated Sentinel-2 scenes show substantial vegetation in the interior of the mapped Ayesha park. The comparison below uses the median normalized difference vegetation index (NDVI). Higher values typically indicate more live vegetation. It does not identify park ownership, a sports court, a particular roof or the material under a tree.

| Scene | Mapped green interior | Row A | Row B |
| --- | ---: | ---: | ---: |
| [15 Dec 2026](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_43RCQ_20261215_0_L2A) | 0.628 | 0.126 | 0.154 |
| [20 Dec 2026](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2B_43RCQ_20261220_0_L2A) | 0.572 | 0.142 | 0.150 |

[Reproduce the check](../scripts/ayesha_check.py) using `.venv/bin/python scripts/ayesha_check.py` with the project source cache and public Sentinel access. Samples are native 10 m pixels. An 8 m inward buffer on the OSM green limits edge mixing. Only vegetation and non-vegetated land classes in the scene classification layer were retained. There are 42, 34 and 31 samples respectively per date. The two comparison strips are adjacent residential rows in the current model. The result argues against replacing the whole green with roofs without more evidence. It cannot rule out a partial change at the edge or confirm where the new courts are.

## Pilot acceptance before expanding

1. Use the actual acquisition date, source ID and licensed extent for each observation. Align the aerial to several independent junctions. Explicitly distinguish north from the avenue direction.
2. Mark the mosque, old green, walking loop, both possible courts, dividing road and new roof edges. Cross-check using a recent dated drone pass and at least one ground view showing gates and driveways. Resolve disagreements before labelling them confirmed.
3. Check the house fronts on the disputed lane against a street-level view. A road midpoint alone is insufficient evidence for a corner property.
4. Maintain a separate Pakistani house library with rights-cleared references. Group photographs by property, record city, neighbourhood, plot size, visible side, floors, setbacks, car porch, terrace, roof stair room, tanks, solar panels, party walls and vents. Record unknown values explicitly. Keep examples of the same house together when testing the generator. Match regional style without treating a similar listing as evidence for a specific address.
5. Review a north-up plan and views from both directions of travel with a local resident. If the park, road alignment and row orientation remain wrong, stop citywide work until the observation gap is resolved.
