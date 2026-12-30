# Additional housing rows in eastern Faisalabad

[Placements and masks](../blocks/east-infill.json) · [Reproduction and review script](../scripts/east-infill.py) · [Eastern aerial observations](../surveys/faisalabad/east-aerial.json)

The previous sheet index showed nine eastern kilometre cells with more than 1,700 building parts and no explicitly fitted plots. For each cell I rotated the Esri World Imagery view onto the local road grid and overlaid mapped road lines at the same scale. That made it possible to distinguish a thin roof strip facing a side lane from a much deeper industrial building. I selected 108 rectangular areas of repeated housing and chose the facing streets, limits and approximate frontage spacing for each. Three areas produced no accepted plots. The other 105 yielded 5,985 fitted lots.

| Sheet and overhead reference | Closely spaced homes | Review point (x, z) | Local observations |
|---|---:|---:|---|
| [4_−4](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.45027336,73.12645975,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 290 | 3575, −4080 | A narrow cluster above the long shed roofs and shorter, opposing runs around the two central cross streets. The tree enclosure beyond the transport crossing is left alone. |
| [4_−3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.42321708,73.12645975,31.45027336&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 726 | 4045, −2639 | The streets change direction around the dark grove. Eight long runs east of the grove end abruptly at an open rectangle. |
| [4_−2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.42321708,73.12645975,31.45027336&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 1,747 | 4306, −2406 | A consistent pattern of paired small houses continues for several blocks south of the triangular junction. Wider roofs on the canal side interrupt that pattern. |
| [5_0](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.39616080,73.15803925,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 671 | 4589, −157 | Lots on the west side back onto each other along the long axis. East of the fork they face the shorter transverse roads. The central open patch stays clear. |
| [6_0](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.39616080,73.15803925,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 508 | 6061, −265 | Two tight strips flank a very broad green corridor. Separate roof groups in the upper half follow the other street axis. |
| [5_1](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.39616080,73.15803925,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 1,141 | 5178, 1305 | Parallel cross lanes end at a rectangular open area. The northeast field edge and small green by the fork break the regular pattern. |
| [5_2](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.39616080,73.15803925,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 426 | 5298, 1868 | Repeated short rows face the smaller streets between two arterial routes. The large canopy west of the junction and long green patches to the east are retained. |
| [4_3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.36910453,73.12645975,31.39616080&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 315 | 4131, 2558 | The short northern cross streets have tightly spaced roofs. South of the main road the runs shorten further beside the sheds and yards. |
| [6_3](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.36910453,73.15803925,31.39616080&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 161 | 6159, 2543 | The eastern grid has broader frontages. Only one slender western group is included between the large agricultural parcels. |

## Placement checks

The script samples each frontage against two actual mapped streets. It interpolates the road centre lines, accounts for street widths and sets opposite front doors toward opposite streets. Individual widths vary around a manually selected module. The combined imported housing footprints must cover at least 64.5% of the proposed lot and at least 45 m². A ray from the lot centre in its final facing direction must intersect a mapped street within 18 m.

The generator excludes other masks, fitted plots, mapped nonresidential buildings, large roof groups, parks, roads and water. It checks city and sheet bounds, overlaps with every approved plot and whether a mask intrudes on another approved plot. The one- or two-storey choice uses a weighted height estimate for each lot. The images do not establish individual floor counts, exact gates, legal boundaries or occupancy. Dates of acquisition for the aerial views are unverified.

The linked images cover 3 km mosaics. To reproduce a rotated reference locally with the cached imagery and road extract available, run the following from the project root.

```sh
.venv/bin/python scripts/east-infill.py --review 4_-2 | base64 --decode > /tmp/east-review.jpg
```

Run the script without arguments after preparing the base and composing the other registered areas to regenerate the JSON. It only changes this block. Existing approved plots take priority if another block has since been added.
