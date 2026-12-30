# Four Faisalabad university districts

These views open the local viewer with the camera facing each public approach. They cover selected buildings, grounds and entrances inside the larger campuses. Surrounding streets and other buildings come from the regular city layers.

[Placement and masks](../blocks/campuses.json) use the city's metre grid, with east along x and south along z. The [models](../src/blocks/campuses.ts) use a separate rotated grid per campus. The table gives the local origin in city metres and the site coordinates of the camera target. The camera yaw is offset to show the depth of the buildings.

| View | City origin x, z | Local +z faces | Target in site metres |
| --- | --- | --- | --- |
| [GCUF old college](http://127.0.0.1:5173/?place=gcuf) | −878, 287 | Southeast, 0.836 rad | 1, 8 |
| [National Textile University](http://127.0.0.1:5173/?place=ntu) | 6596, −4789 | South-southeast, 0.220 rad | 4, 8 |
| [Faisalabad Medical University](http://127.0.0.1:5173/?place=fmu) | 454, −3740 | Southwest, −0.713 rad | 76, 14 |
| [GC Women University](http://127.0.0.1:5173/?place=gcwuf) | 3880, 74 | Southwest, −0.736 rad | −18, 123 |

## How the sites were placed

I compared building outlines and road centre lines in the local [OpenStreetMap Pakistan extract](https://download.geofabrik.de/asia/pakistan.html) with the project's [Overture](https://stac.overturemaps.org/2026-12-16.0/) building layer. I checked roof shapes, paths and open areas against [Esri World Imagery](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer). The photographs below informed the visible elevations. No satellite tiles or photographs ship in the models.

**GCUF** · The H-shaped footprint faces the service drive that meets Kotwali Road between the gardens. [GCUF's old campus photograph](https://gcuf23f96798a0.blob.core.windows.net/blobgcuf23f96798a0/2025/08/gcuf-old-campus.jpg), [Associated Press of Pakistan](https://www.app.com.pk/wp-content/uploads/2025/01/The-Government-College-University-Faisalabad-GCUF.jpg) and the [college façade on Commons](https://upload.wikimedia.org/wikipedia/commons/5/52/Government_college_FSD.jpeg) informed the terracotta arcades, pale bases, clock and flag, upper vents and fountain court. The wings project about 22 m beyond the middle arcade.

**NTU** · The public entrance is the projection on the long south elevation opposite the planted loop. Compare the [aerial view](https://photo-cdn.urdupoint.com/media/2019/10/_3/730x425/pic_1570820418.jpg), [NTU frontage](https://textalks.com/wp-content/uploads/2022/01/fgg.jpg) and [entrance close-up](https://photo-cdn.urdupoint.com/media/2019/09/_2/740x404/pic_1567510777.jpg). The two sides have different details. A cream lattice fills the bays on the left and the folded shade runs along the right. Behind the front range are long workshop roof ridges and a classroom wing.

**FMU** · The small entrance loop aligns with the [administration pavilion](https://jaamiah.com/wp-content/uploads/2019/05/Faisalabad-Medical-University-Faisalabad-Campus-Image.png). The [auditorium](https://jaamiah.com/wp-content/uploads/2019/05/Faisalabad-Medical-University.jpg) sits separately to the northeast, facing the landscaped walk. The [purple entrance board](https://photo-cdn.urdupoint.com/media/2021/11/_2/740x404/pic_1636027802.jpg) retains the Punjab Medical College name. The precise gate plane along that drive is estimated.

**GCWUF** · At Madina Town I placed the [double brick portal](https://www.brecorder.com/news/40235510) on the approach aligned to the [red and white frontage](https://photo-cdn.urdupoint.com/media/2020/08/_2/740x404/pic_1597411913.jpg), with the [inner lawn and galleries](https://photo-cdn.urdupoint.com/media/2019/08/_3/730x425/pic_1565192154.jpg) behind it. Two service links meet this edge. This is the least certain gate assignment, so both entrances remain open.

## Accuracy limits

The aerial mosaic's capture dates for these sites are unverified. Publication dates on photos may differ from their capture dates. The placements preserve mapped axes and approximate spans. Heights, bay counts, rear walls, roof equipment, vegetation, paving and signage are artistic estimates. The photographs do not establish the exact building assignment of every elevation. New imagery would be most useful at the two GCWUF entrances and FMU's approach.
