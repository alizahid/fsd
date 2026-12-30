# Rakh Branch Canal and its crossings

The two banks follow the OpenStreetMap Canal Expressway centre lines. The canal uses a 24 m water ribbon with separate embankments. [Crossing positions](../blocks/canal.json) are in metres from Ghanta Ghar. Overture transportation segments were compared against the newer Geofabrik road extract. The two datasets shared most of the same centre lines. Drawing both would duplicate roads.

- [NESPAK's project report](https://nespak.com.pk/pdf/NR-Oct-Dec-2018.pdf#page=10) describes the pair of Kashmir Bridge underpasses. The blue portal lettering and the low-poly mountains and pines recall [photographs of the wall paintings](https://x.com/DCFaisalabad/status/1548882926749863936).
- [Coverage of the Abdullahpur interchange](https://www.brecorder.com/news/4183651) informs the crossing near Jaranwala Road.
- [The Jhal project study](https://www.researchgate.net/publication/319178412_Guidelines_for_Environmental_Impact_Assessment_of_JHAL_flyover_and_underpass_project_in_Faisalabad) describes the flyover and underpasses. The model separates the descending canal roads, the bridge across the water and the elevated curve to Samundri Road.
- [Reporting on the Canal Expressway](https://tribune.com.pk/story/916158/infrastructure-canal-expressway-to-open-in-october-says-dco) informed the Gatwala crossing at Sheikhupura Road. The two banks are offset differently here.

[Road preparation](../scripts/transport.py) samples elevation at intervals of up to 8 m on graded segments. It clips the ground around each trench, retaining the crossing road above it. The viewer builds ramps, walls, side rails, bridge slabs, lamps and [portal models](../src/blocks/canal.ts). Lane widths, 5.85 m nominal depth, approach lengths, bridge spans, signs and artwork are approximations. Traffic is illustrative and stationary. This pass covers four crossings. Smaller connections, side roads, other flyovers and recent construction can still differ from the map.
