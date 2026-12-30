# Additional northern residential streets

The northern atlas had eight cells above 1,300 mapped building parts with no individual replacement plots at the start of this pass. The [new block](../blocks/north-infill.json) gives 479 homes explicit street directions across those eight cells. This is a set of targeted street corrections. Other streets in each cell retain their citywide treatments.

Each source link opens the surrounding 3 km Esri World Imagery sheet. The study centres use the viewer's east and south coordinates in metres.

| Cell | Centre | Homes | Street evidence and decision |
| --- | --- | ---: | --- |
| [3_-10](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.50438591,73.12645975,31.53144219&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 2582, −10359 | 36 | The city takes in only the western sliver. Two short runs face opposite ways across the lane beside a skew junction. The field and commercial edge remain outside the replacement. |
| [2_-7](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.47732963,73.12645975,31.50438591&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 1783, −6785 | 54 | A narrow block widens near a fork. Rows face the long side streets in its western section and the cross streets farther east. The field to the southwest stays open. |
| [0_-6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.06330075,31.45027336,73.09488025,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 47, −6324 | 52 | Small roofs cluster along the short streets east of the arterial above the factories. Two street ends interrupt the terrace runs. |
| [4_-6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.45027336,73.12645975,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 4214, −5834 | 74 | The street pattern changes from long strips at the field margin to short, nearly square blocks farther east. Adjacent runs follow this turn. |
| [5_-6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.45027336,73.15803925,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 4731, −5939 | 60 | West of the divided corridor the roofs form staggered runs with frequent changes in lane direction. The pale open yards stay clear. |
| [6_-6](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.45027336,73.15803925,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 5692, −5813 | 67 | Southwest of the Gatti junction, six narrow bands of roofs face closely spaced lanes. A longer row on the west turns across the grid. |
| [2_-5](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.45027336,73.12645975,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 1730, −4987 | 83 | Parallel terraces surround a much larger courtyard and a separate green plot. The study avoids both compounds and the existing district treatment farther south. |
| [7_-5](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.45027336,73.15803925,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 6860, −5252 | 53 | Four lanes north of the campus contain narrow housing. The large nonresidential footprints were retained. |

## Evidence and checks

I compared each rotated aerial crop against the project's road lines and roof polygons, marked the occupied runs and reviewed the resulting plot overlays. The imagery has uneven resolution and no verified capture dates. Exact front doors, lot lines and dwelling counts remain estimates.

The [generator](../scripts/north-infill.py) checks each proposed frontage against a mapped road within 7 m, keeps the house footprint at least 55 cm beyond the nominal road edge and rejects plots with less than 16% mapped residential roof coverage. It checks the city boundary, registered homes and site masks, nonresidential footprints, mapped parks and all other new houses. The 137 single-storey and 342 two-storey interpretations follow the height of the base roof with the largest overlap. A 5.25 m cutoff separates the two groups.

Run `.venv/bin/python scripts/north-infill.py` after the geographic base and other registered blocks are available and before composition. To review the shorter rows, centre on (5692, −5813) and (1730, −4987) with a distance of 108 m, yaw −0.35 and tilt 0.53.
