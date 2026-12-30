# Individually designed house fronts in eastern Faisalabad

[House records](../surveys/faisalabad/east-doors.json) · [Earlier neighbourhood study](east-houses.md) · [Aerial observations](../surveys/faisalabad/east-aerial.json)

I checked all 67 eastern sheets and selected **12,667 house fronts on 56 sheets**. Of these, 8,095 are on previously drawn plots. The earlier 4,572 cover 338 street stretches and three review blocks on 55 sheets. The first round covered 61 stretches. I went back for 33 more, looking especially for different kinds of homes in the same neighbourhood. For instance, on 4_0 compare the short notches along the wider road near (4163, 412) with the deeper homes either side of the narrow lane near (4323, −189).

The street and footprint geometry determine where a front can go. A photograph of a similar local house can suggest how to treat that front. **Gate position, finish, balcony, grille and roof details are illustrative choices.** The overheads do not establish those details, current occupancy or the exact number of dwellings behind a shared roof. This pass preserves the existing footprint, storey estimate and bearing and adds no buildings.

## How I selected the first 4,572 houses

I overlaid the mapped centre lines and surrounding roofs on Esri World Imagery, then rotated the crops along the street and labelled individual frontage widths. The links in the table open the larger mosaics. Capture dates are unknown. The aerials can be blurry or misaligned with the footprints, especially at the urban fringe.

I looked for groups facing the same mapped street and gave priority to compact or irregular shapes and homes outside the earlier style polygons. I excluded previously placed home coordinates, the protected Abdullah Gardens area, buildings marked with source 0 and homes outside the mapped city outline. I chose the combinations of architectural family, variant, metalwork, detail and gate side individually, including deliberate pairs of entrances at shared walls. A small rendering at a distance may show only the roof and main colours.

Among the first 1,036 homes, 749 fall outside the previous neighbourhood style polygons, 545 have an estimated front edge under eight metres and 337 have more than four footprint vertices. The figures overlap. Another useful distinction is that 542 use the original outline and bearing rather than a fitted rectangle.

For the first two rounds I checked the building index and first coordinate pair against the house record in the local city tile using [the plan validator](../scripts/houseplans.py). A second check projected a 1.56 m wide approach from an estimated gate centre toward the mapped road centre, using the local tile's footprints and fitted rectangles. I moved three gates to the other side and dropped sixteen choices with an obstruction on both sides. All retained records passed. The check approximates approach clearance and does not account for parked vehicles, trees, street furniture or geometry beyond the tile edge.

## Single-storey follow-up

The third round adds 148 low homes on 19 further street stretches. These groups are marked “Low homes” in the table. On 4_4 I used paired openings across a nearly uniform block, while the much thinner fronts on 5_0 suit single steel doors. On 7_3 four broad low plots contrast with two smaller plots opposite. The low homes near Bajwa Chowk and in Peoples Colony below informed the use of flush grilles and long boundary walls.

I excluded earlier choices and hand-placed plots, then tested the combined records on each changed sheet with the project house plan checker. It checks a 1.72 m wide, 2.8 m deep approach in front of the selected gate. I reversed two gate positions and excluded three choices that failed on both sides. Storey count follows the source geometry.

## Photographic references

The [neighbourhood study](east-houses.md) lists the earlier twelve views, including Saeed Colony, Rachna Town and Eden Valley. I also inspected these eight exterior photographs. The links identify the advertised areas. None of the listings was treated as proof of a specific modelled address.

- A [Malikpura house](https://www.zameen.com/Property/faisalabad_lahore_sheikhupura_faisalabad_road_sardar_colony_malikpura_sheikhpura_and_lahore_road_faisalabad-8890134-8542-1.html) has a narrow metal gate and a much taller screened opening above. A [Bajwa Chowk home](https://www.zameen.com/Property/faisalabad_satiana_road_gulshan_rehman_road_bajwa_chowk_house_for_sale-5018709-534-1.html) has one barred window beside a dark gate and a plain wall. Both are useful for narrow homes where multiple bays would crowd the front.
- A [small Eden Gardens home](https://www.zameen.com/Property/faisalabad_eden_gardens_2_5_marla_beautiful_house_with_basement_is_for_sale-26853100-8296-1.html) shows a projecting frame above a metal lattice. The [Eden Executive house](https://www.zameen.com/Property/eden_gardens_eden_executive_house_for_sale__eden_executive_e_block-8461741-10765-1.html) offsets a dark slatted gate against pale cladding. A [TECH Town frontage](https://www.zameen.com/Property/satiana_road_tech_town__tnt_colony__tnt_royal_block_satiana_road_tech_town__tnt_colony_-6593924-419-1.html) has a deep covered opening beside a solid side bay. These prompted different treatments of equally wide plots.
- A [house near Abdullahpur](https://www.zameen.com/Property/faisalabad_abdullahpur_10_marla_double_storey_house_for_sale_2_abdullahpur_road_canal_road_fsd-53151360-4892-1.html) has exposed brick above a much more elaborate lower wall. A [Peoples Colony frontage](https://www.zameen.com/Property/faisalabad_peoples_colony_no_1_house_no_540_for_sale_in_people_colony_no_1_abdullahpur_faisalabad-8769745-535-1.html) is almost all boundary wall apart from one gate. A [Garden Colony lane](https://www.zameen.com/Property/faisalabad_satiana_road_5_marla_house_for_sale_in_garden_colony_gali_no_9_near_gul_bahar_near_satiana_road_gate_satiana_road_faisalabad-12128975-534-1.html) shows close-set gates, grille work and a shaded upper terrace.

## Side streets and wider plots

Two further sweeps added **3,223 individually selected entrances on 225 street stretches across 47 sheets**. In the first sweep I inspected 92 street-aligned overhead strips and kept 1,116 choices from 82 strips. The second covered 146 more strips and kept 2,107 choices from 143. I left out roofs in previously modelled sites, strips with unclear occupation, areas beyond the city limit and plots that touched an existing model mask. The additions use existing residential footprints. This is still a sample of the eastern housing stock.

I used the road axis, the existing front edge and neighbouring outlines to draw up candidate strips. I reviewed both sides in street order, choosing individual designs and left or right gates from a set of 26 combinations of wall family, massing, metalwork and details per sweep. This lets two neighbours share a building tradition without matching every element. The renderer assigns the precise colour. There are 1,789 new frontage estimates under 8 m and 758 at least 10 m wide. The new records include 305 low homes and 782 footprints with more than four vertices. Of the additions, 1,235 sit outside the earlier local style polygons.

I checked for an unobstructed strip from the estimated gate towards the road and tested the combined records with [house_plans](../scripts/houseplans.py). One gate changed sides during the checks and one failed on both approaches. I dropped that choice. Each recorded coordinate pair still matches the first vertex of the original house. None of the 1,184 earlier records changed.

### Where to compare the new work

| Street centre in scene metres | What to look for |
|---|---|
| 4896, −4016 | In Malik Pur the smooth front line along one kerb faces much wider interrupted roofs across the road. Look for compact painted grilles in the closely spaced row and fewer, broader entrances opposite. |
| 3917, −1084 and 4198, −557 | Compare an uneven set of rear wings, short door bays and occasional framed porches with a more regular Madina Town lane running the other way. |
| 6732, −975 | The smaller stepped homes between two regular blocks near Eden Garden have slim metal gates beside deeper balconies. |
| 8373, −724 | Two crossings divide a discontinuous low frontage around Dogran Wala. Look for the long screened walls at the larger turns. |
| 4751, −281 and 4730, −310 | The narrow parallel streets have very regular existing subdivisions. Their exact plot splits are inferred. Varying the style and gate side keeps the pairs legible. |
| 3547, 3696 and 3630, 3562 | A low continuous line near Rachna Town gives way to isolated deeper parcels on another axis. The larger stepped fronts use more elaborate surrounds. |

### Additional exterior checks

- In [Al Najaf Colony](https://www.zameen.com/Property/faisalabad_d_ground_al_najaf_colony_d_ground_double_story_house_available_for_sale-7206515-537-1.html) the porch sits recessed beneath a broad tiled upper face. A [D Ground listing](https://www.feeta.pk/faisalabad/sale/10-marla-house-ideal-location.html) has a simple painted gate underneath a much lighter railing. I used both approaches on broader plots around the tree-lined grids.
- A [Bilal Garden frontage](https://www.zameen.com/Property/faisalabad_lower_canal_road_bilal_garden_lower_canal_road_jarranwala_road_faisalabad_near_dhudiwala-17095996-12189-1.html) has a single grilled window next to a deeply framed timber-coloured gate. A [small single-storey house on the Sargodha Road side](https://www.zameen.com/Property/faisalabad_mian_zulfiqar_ali_shahid_road_3_3_marla_single_story_house_for_sale_umar_farooq_block_lasani_puli_sargodha_road-52830160-13743-1.html) shows a painted grille and a very short canopy. The [Akbar Colony photo](https://www.zameen.com/Property/faisalabad_akbar_colony_akbar_colony_jaranwala_road_house_for_sale-6002180-4901-1.html) shows a high barred transom over ridged metal leaves. These examples informed the tight low frontages.
- A [Wapda City house](https://www.zameen.com/Property/faisalabad_wapda_city_1_kanal_house_for_sale-4218726-501-1.html) shows a long garden wall, a shaded terrace and a broad gate to one side. I used it as a regional comparison for wider plots. It does not establish the gate position of any specific eastern home.

## The blocks around three street views

I reviewed a 220 m square around each chosen entrance with the overhead and footprint plan aligned to the frontage. The 165 additional designs include homes opposite the camera house and along adjoining side streets. These views overlap earlier study areas. All 4,407 earlier selections remain unchanged.

- **View 66, Khayban Colony villa** · 40 homes. The turn breaks up a row of broad plots. I gave some a recessed porch like the Al Najaf example and others a longer enclosure with an offset gate like the Wapda City house.
- **View 67, Amin Town balconies** · 80 homes. The lines on either side of the crossing continue into much tighter parallel rows. The narrow iron openings in Malikpura and near Bajwa Chowk suggested a mix of tall screens and simpler ground-floor gates here.
- **View 68, Saeed Colony gardens** · 45 homes. Short, closely spaced fronts alternate with larger notched plots. I mixed framed and moulded surrounds using the [Saeed Colony examples](east-houses.md), leaving doubtful inward-facing splits alone.

I excluded masked sites, early fitted plots and any footprint extending beyond the city outline. The house plan check prompted eight gate reversals and seven omissions where neither approach was clear. Interior and ambiguous plots can still use the general neighbourhood treatment. The review covered the mapped street geometry. The camera views do not establish the real appearance of every home.

## Doors on previously drawn plots

The [plotted houses](../public/cities/faisalabad/plots.json) already have outlines, heights and a street direction. I checked the eastern plots separately against the original block files, mapped roads and Esri aerials. For the underlying plot studies see [inner streets](east-infill.md), [paired streets](east-streets.md), [outlying groups](east-edges.md), [Eden](east-rows.md), [eastern detail](east-detail.md) and [Madina Town](madina-core.md).

I reviewed 1,386 street-aligned crops, including small groups and isolated homes. The crops show each street running across the image, with the two facing rows ordered by position along it. I used the roof spacing, estimated front width, storey count and nearby turns to choose individual entries from 26 combinations of style, variant, metalwork and detailing. The gate side was chosen separately. A total of 1,317 crops contributed designs in 348 of the 200 m review cells.

The strongest change is on 4_-2, where 209 additions fall in cell 11, 200 in cell 6, 185 in cell 17, 130 in cell 16 and 111 in cell 21. The first three have long runs of similar narrow homes. I used the Malikpura and Mansoorabad examples for screened upper openings and exposed masonry. Towards the open gaps on 5_1, cell 21 gained 101 entrances, including simple metal doors on low homes. Broader planned streets elsewhere draw on the Saeed Colony and Eden Valley examples. The aerials support the street pattern. Gate positions and finishes remain design interpretations.

Of 8,534 eastern plots I excluded 23 flagged for uncertain access, one extending beyond the boundary and 159 where the surrounding roofs or approaches were unclear. The [plan check](../scripts/houseplans.py) required 150 gate reversals and rejected a further 256 plots with neither side clear. **8,095 passed on 51 sheets**, including 1,033 low houses, 6,763 with a fitted front under 8 m, and 192 at least 10 m wide. These groups overlap. Existing unselected houses retain their prior treatment.

I matched all four vertices to the plot register within its 5 cm rounding tolerance and required an exact match with the source block geometry. I checked the bearing, city boundary, [access flags](../surveys/faisalabad/access.json), neighbouring model masks and landmark centres. A block's own mask can cover its replacement plots. I preserved every earlier selection and sheet note. This pass only adds design choices to the survey.

The cell below has the most added entrances on its sheet. The last column describes the wider sheet. The earlier table farther down gives the original counts and links to the imagery.

| Sheet | Plots reviewed | New doors | All selected doors | Example cell | Frontage observations |
|---|---:|---:|---:|---:|---|
| 4_-4 | 290 | 288 | 384 | 11 | Grilled openings on the tight side of the crossing give way to simpler walls alongside the longer roofs. |
| 5_-4 | 199 | 165 | 410 | 17 | Small end bays near the bend in Malik Pur face deeper paired homes with taller screens. |
| 6_-4 | 235 | 187 | 346 | 5 | Low, shallow fronts on the east side of Malik Pur favour a single opening. I left uncertain gaps at the turn. |
| 7_-4 | 166 | 147 | 238 | 7 | Two closely spaced runs continue past interrupted side streets. Offset balcony frames face simpler bays. |
| 8_-4 | 13 | 12 | 20 | 0 | Only a few short returns remain near the sheet edge. A single entrance takes most of each narrow street wall. |
| 10_-4 | 19 | 18 | 42 | 9 | Small frontages bunch up at one crossing and break apart along the adjoining road. |
| 4_-3 | 726 | 707 | 1028 | 18 | Long lines near the grove alternate exposed and plastered upper walls. Low fronts gather on the opposite side of one cross street. |
| 5_-3 | 55 | 54 | 100 | 4 | The closest pairs have little room between entrances. Short canopies separate the doors visually. |
| 6_-3 | 19 | 18 | 42 | 13 | Roofs along the two parallel roads sit in much wider plots. I used framed porches where the approach is visible. |
| 7_-3 | 116 | 106 | 156 | 13 | At the shift from parallel streets to cross lanes I mixed narrow terraces with plain low gates. |
| 8_-3 | 101 | 98 | 144 | 10 | Taller, deeper roof strips on the field side take recessed openings. The Abdullah Gardens model remains separate. |
| 4_-2 | 1747 | 1707 | 1883 | 11 | Long double rows below the junction have small frontages and very few breaks. Larger openings return where the rows shorten. |
| 5_-2 | 44 | 44 | 136 | 16 | Scattered detached plots on the leafy grid take broad gates and shaded upper openings. |
| 6_-2 | 59 | 59 | 71 | 5 | Mainly isolated roof pairs in the wider grid. Paired entrances share a wall where the neighbouring lots support it. |
| 7_-2 | 20 | 15 | 51 | 11 | The largest group faces a long open strip. A few outer plots have weak roof evidence. |
| 8_-2 | 153 | 139 | 196 | 11 | A long pair of rows breaks into widely separated garden plots. I kept the breaks at the open parcels. |
| 9_-2 | 32 | 30 | 59 | 23 | Short, low roof groups line the cross lanes. I chose single gates and mostly solid lower walls. |
| 4_-1 | 67 | 65 | 304 | 4 | The deeper plots on the north side take a mix of arched and angular surrounds. |
| 5_-1 | 6 | 5 | 260 | 0 | Five additions continue the line beside the seam near Saeed Colony. |
| 6_-1 | 82 | 74 | 197 | 19 | Broad plots on the larger route take offset gates. Shorter plots behind them use lighter screens. |
| 7_-1 | 77 | 67 | 182 | 15 | The long straight row facing open ground has room for several deeper framed porches. |
| 8_-1 | 6 | 4 | 101 | 0 | Frontages near the sheet corner are unusually wide. The design leaves most of the boundary wall solid. |
| 9_-1 | 29 | 28 | 42 | 2 | Low houses at the field edge take simple gates alongside a few taller, narrow bays. |
| 4_0 | 14 | 14 | 214 | 18 | The two opposing groups by the Madina Town crossing have broad fronts. I separated entrances from balcony frames. |
| 5_0 | 671 | 658 | 950 | 5 | Short streets branch off the longer bands of back-to-back plots. At the ends I used enclosed walls and shorter lintels. |
| 6_0 | 508 | 497 | 616 | 11 | Long side bays alternate with small openings on either side of the open corridor. The ends remain incomplete. |
| 7_0 | 96 | 85 | 98 | 1 | Several short groups near the fork line up with rectangular garden plots. I favoured shaded porches here. |
| 8_0 | 59 | 57 | 89 | 2 | Most of these low plots share the same two short lanes. Slatted metal and solid doors break up the line. |
| 9_0 | 1 | 1 | 5 | 18 | One low plot fronts a straight street. Its single opening is deliberately simple. |
| 10_0 | 9 | 9 | 12 | 1 | The short cluster of low roofs beside the crossing suggests a mix of exposed brick and plain plaster. |
| 4_1 | 88 | 58 | 223 | 22 | The busy diagonal strip has short opposing groups. A number of approaches were too tight to use. |
| 5_1 | 1141 | 1108 | 1222 | 2 | Close pairs beside the opening contrast with longer fronts along the field edge. The image tone changes abruptly here. |
| 6_1 | 134 | 122 | 191 | 15 | Deeper interruptions in the parallel lanes leave space for different gate positions beside the straight paired rows. |
| 7_1 | 142 | 135 | 170 | 24 | The approach to the longer planned blocks includes shorter and lower groups near the corner. |
| 8_1 | 9 | 9 | 9 | 8 | I used offset gates on the deeper northern plots and lighter screens on the four homes grouped to the southwest. |
| 4_2 | 4 | 2 | 178 | 2 | Only two doors near the crossing passed all checks. I kept the differences small. |
| 5_2 | 426 | 412 | 522 | 13 | Short runs of narrow plastered and brick fronts face each other between the larger roads. |
| 6_2 | 44 | 40 | 167 | 9 | Closely spaced gates flank the smaller cross streets. Single-storey openings sit alongside deeper terraces. |
| 7_2 | 40 | 31 | 174 | 0 | Low houses dominate the short west runs near open ground. The sparse ends need better images. |
| 4_3 | 315 | 306 | 428 | 3 | Several parallel lines end at the same crossing. Simple steel doors sit below mixed upper ledges. |
| 5_3 | 62 | 61 | 114 | 10 | Shorter bays follow the curve. The larger lots along the wider streets allow broader framed entrances. |
| 6_3 | 161 | 154 | 239 | 3 | Groups of low homes near the junction take plain metalwork. The more widely spaced roof pairs suggest enclosed courts. |
| 7_3 | 31 | 30 | 54 | 0 | Only the short strip inside the city limit is covered. Its closer gates meet the larger gaps along the outer road. |
| 4_4 | 126 | 109 | 265 | 21 | Scattered opposing pairs along the interrupted diagonal call for a mix of plain and more deeply set gates. |
| 5_4 | 51 | 43 | 80 | 2 | Developed groups are interrupted by vacant plots. I used longer walls and avoided unclear sites. |
| 6_4 | 11 | 7 | 14 | 7 | Short groups near open land have narrow lower openings. Several isolated roofs are hard to distinguish. |
| 4_5 | 30 | 23 | 77 | 1 | Small paired groups at the ends of the cross lanes take screened entries and irregularly spaced shaded openings. |
| 5_5 | 42 | 40 | 58 | 21 | Wider tree-lined groups near the crossing have room for a gate on one side and a long wall on the other. |
| 4_6 | 10 | 6 | 13 | 11 | Isolated roofs near fields suggest enclosed fronts. I kept the detail sparse on uncertain approaches. |
| 5_6 | 44 | 38 | 62 | 15 | The short village streets carry close low walls around the bend with a few deeper plots opposite. |
| 4_7 | 4 | 3 | 6 | 4 | Only a few roof outlines face the street at the edge. I kept a single opening on each. |

## Earlier review locations

Each pair is the centre of a reviewed street stretch or block in scene metres, east and south of the origin. The number in parentheses counts individually selected homes in that group. A centre can occur more than once if separate passes covered different houses along the same road. The 12 sheets with observations alone in the earlier passes retain those notes. The exception in the later count is 8_1. Its nine [previously traced plots](east-edges.md) were outside the earlier selection by design. I chose doors on those plots and left the uncertain traces alone.

| Sheet and aerial | Earlier subtotal | First three rounds | New sweeps and review blocks | Observation from the new sweeps |
|---|---:|---|---|---|
| [4_-4][1] | 96 | 3853, -4307 (15) · 3792, -3938 (11) | 4455, -3789 (12) · 3823, -4212 (10) · 3998, -3989 (14) · 4138, -3608 (13) · 3646, -3719 (10) · 3661, -3542 (11) | The shop and shed belts thin out into short pairs of domestic roof bars near minor crossings. |
| [5_-4][2] | 245 | 4544, -3767 (18) · 4674, -3812 (19) · Low homes 5076, -4115 (19) | 4896, -4016 (32) · 4893, -3957 (29) · 4914, -3931 (25) · 4850, -4011 (24) · 4750, -3999 (22) · 4903, -3871 (16) · 4991, -3743 (23) · 4645, -3831 (18) | Two parallel runs have near-continuous small doors along one kerb and deep overlapping returns opposite. |
| [6_-4][2] | 159 | 6047, -4072 (9) · 5879, -4055 (12) · Low homes 6227, -4158 (7) | 5732, -4215 (17) · 5839, -4115 (13) · 5718, -4273 (19) · 5871, -4103 (19) · 5771, -4365 (17) · 5777, -4264 (15) · 5859, -4240 (15) · 5637, -3631 (16) | Several L-shaped street walls follow staggered lane mouths. Wider mouths take a more enclosed gate. |
| [7_-4][2] | 91 | 6571, -4283 (13) · 6961, -4459 (12) | 6897, -4334 (10) · 6881, -4368 (10) · 7000, -4429 (10) · 6789, -4433 (10) · 6865, -4214 (11) · 6548, -4332 (15) | A few broad plots face narrower packed returns on the other side of a lateral road. |
| [8_-4][5] | 8 | 7887, -4428 (4) | 8128, -4441 (4) | A single four-house group breaks the long field edge along a wider road. |
| [9_-4][5] | 3 | 8563, -4460 (3) | — | No further group selected. |
| [10_-4][5] | 24 | 10432, -4330 (8) | 10248, -4453 (10) · 10378, -4440 (6) | Short paired fronts with intervening gaps are visible only in the upper part. |
| [11_-4][8] | 5 | 10689, -4462 (5) | — | No further group selected. |
| [4_-3][9] | 321 | 3851, -2993 (12) · 4453, -2883 (16) · Low homes 4104, -2922 (6) | 3946, -3050 (25) · 3865, -2955 (26) · 4149, -2773 (31) · 4172, -2898 (27) · 3891, -2935 (20) · 3961, -2864 (21) · 4180, -2858 (20) · 3932, -2882 (19) · 4301, -2785 (18) · View 67 3952, -2894 (80) | The closest roof bars repeat on several parallel streets, with scattered deeper plots near the end. |
| [5_-3][10] | 46 | 5188, -3358 (11) | 5460, -3340 (9) · 5446, -3371 (9) · 4938, -3322 (8) · 4917, -2703 (9) | Two thin paired openings recur near a short branch. Leave the power grounds intact. |
| [6_-3][10] | 24 | 5720, -3295 (6) | 5659, -3308 (12) · 5678, -3279 (6) | Three broad transverse roof mouths give way to much lower staggered plans with short openings opposite. |
| [7_-3][10] | 50 | 7392, -2800 (10) · 7142, -2963 (8) | 7147, -2865 (6) · 7162, -3023 (6) · 7450, -2946 (11) · 7427, -2891 (9) | Paired house ends turn across the road, leaving triangular corners and gaps between the groups. |
| [8_-3][13] | 46 | 7760, -3133 (10) · Low homes 7855, -2536 (5) | 7564, -2844 (15) · 7704, -2902 (8) · 7631, -2862 (8) | Side roads interrupt short rows with shallow returns and one wider court near the southern edge. |
| [9_-3][13] | 7 | 8769, -2706 (4) | 9101, -3119 (3) | Only a few isolated paired frontage edges beyond the protected site have plausible openings. |
| [10_-3][13] | 0 | Long farm strips and isolated traces do not form a street row. | — | No further group selected. |
| [11_-3][16] | 0 | The in-bounds field edge contains no paired domestic frontage. | — | No further group selected. |
| [4_-2][9] | 176 | 4170, -2194 (17) · 4180, -2051 (15) | 3699, -2345 (22) · 3663, -2353 (20) · 3628, -2455 (9) · 3572, -2390 (10) · 4261, -2293 (19) · 3744, -2464 (10) · 3969, -1688 (19) · 3994, -1666 (18) · 3900, -1558 (17) | Most frontages line one kerb. A shorter group bends away at the western junction. |
| [5_-2][10] | 92 | 5002, -2468 (7) | 4658, -2337 (7) · 4571, -2419 (8) · 5356, -1750 (10) · 4868, -1824 (11) · 5101, -1698 (9) · View 66 4841, -1865 (40) | Larger notched roofs between cross streets face scattered compact doors along narrow parcels. |
| [6_-2][10] | 12 | 5592, -1983 (4) | 6283, -1636 (8) | A small elbow cluster faces a house across the street. The nearby pale broad-roof group was inconclusive. |
| [7_-2][10] | 36 | 7401, -1911 (9) · 6738, -2058 (10) | 7262, -2069 (8) · 7136, -2057 (9) | The deeper square homes meet parallel streets on either side of a break in the grid. |
| [8_-2][13] | 57 | 7554, -2057 (11) · 7550, -2290 (8) | 7716, -2377 (9) · 7559, -2369 (10) · 7707, -2441 (9) · 7560, -2323 (10) | Several short low ends interrupt framed porches alongside two T junctions. |
| [9_-2][13] | 29 | 9092, -1602 (9) · Low homes 9156, -1592 (8) | 9014, -1529 (7) · 8881, -1604 (5) | Low groups run around field edges. Keep entrances to long compounds away from the sharp turns. |
| [10_-2][13] | 0 | A few detached compounds break the strips of farmland. No two neighbouring fronts meet a mapped side lane. | — | No further group selected. |
| [11_-2][16] | 0 | Pale graded lanes are beyond the city outline. No local street pair is visible. | — | No further group selected. |
| [4_-1][9] | 239 | 4305, -664 (23) · 4120, -1117 (19) | 3917, -1084 (29) · 4198, -557 (22) · 4448, -825 (24) · 3915, -1133 (16) · 4137, -1082 (23) · 4424, -853 (22) · 4281, -692 (22) · 4362, -620 (20) · 4448, -657 (19) | The finer grain of the eastern lanes contrasts with the wide garden returns closer to the canal. |
| [5_-1][10] | 255 | 4663, -617 (17) · 4578, -806 (13) | 4587, -695 (39) · 4549, -709 (32) · 4689, -592 (27) · 4713, -684 (18) · 4687, -760 (12) · 4616, -675 (19) · 4539, -758 (15) · 4773, -562 (18) · View 68 4566, -777 (45) | Paired rectangular frontages alternate with staggered shallow bays beyond a crossing. |
| [6_-1][10] | 123 | 5704, -733 (13) · 5543, -832 (8) | 6145, -696 (15) · 6238, -542 (16) · 6263, -569 (16) · 6169, -672 (14) · 6292, -589 (13) · 5972, -660 (11) · 6406, -950 (17) | The broad adjacent houses break at pockets of small angled and notched frontage. |
| [7_-1][10] | 115 | 6548, -590 (11) · 6652, -709 (11) | 6732, -975 (14) · 6623, -964 (15) · 6645, -937 (15) · 6595, -991 (13) · 6607, -828 (11) · 6812, -1436 (15) · 7391, -1111 (10) | Small paired turns separate groups of modern detached porches set back from the kerb. |
| [8_-1][13] | 97 | 8176, -600 (13) · 8367, -752 (13) · Low homes 7891, -661 (6) | 8373, -724 (15) · 8257, -716 (10) · 8255, -755 (14) · 8302, -642 (12) · 7547, -1203 (14) | Several shorter gated walls interrupt wide compounds on both sides of a dogleg roadway. |
| [9_-1][13] | 14 | 8553, -896 (10) | 9001, -1452 (4) | Only a short grouping beside the dirt-lane junction had adequate approach clearance. |
| [10_-1][13] | 3 | 9745, -1190 (3) | — | No further group selected. |
| [11_-1][16] | 0 | Field tracks and the graded area near the main road provide no defensible pair of occupied plots. | — | No further group selected. |
| [4_0][33] | 200 | 4163, 412 (20) · 4323, -189 (16) · 4249, 318 (16) | 4412, -108 (28) · 4393, -141 (27) · 4455, -2 (11) · 4472, -34 (9) · 4416, -225 (15) · 4424, -71 (14) · 4474, -229 (11) · 4238, 438 (17) · 3974, 243 (16) | Wide regular lanes transition to small doorstep fronts near the eastern edge of the Madina Town grid. |
| [5_0][34] | 292 | 4574, -464 (13) · 5464, -236 (16) · Low homes 5179, 463 (8) | 4751, -281 (40) · 4730, -310 (37) · 4887, -433 (39) · 4570, 71 (34) · 4690, -175 (16) · 4668, -342 (22) · 4693, -320 (20) · 4768, -250 (21) · 4851, -445 (26) | Several nearly parallel lanes show very even repeated units. Keep the grille and gate direction changes visible. |
| [6_0][34] | 119 | 5547, -327 (18) · 6375, -452 (15) · 5788, -170 (11) · Low homes 6068, 363 (6) | 5543, -269 (14) · 5677, -368 (11) · 5653, -142 (8) · 5760, 153 (10) · 6181, -355 (8) · 5933, -75 (9) · 5760, -252 (9) | A handful of broad plots sit beside the thinner bars along angled cross streets. |
| [7_0][34] | 13 | 6531, -376 (9) | 6725, -396 (4) | The open edge was inconclusive. A small separated group to its west has clearer occupied plots. |
| [8_0][37] | 32 | 7969, -413 (10) | 7893, -211 (9) · 7960, -352 (4) · 8166, -436 (9) | A short series of low stepped compounds follows the road into a field break. |
| [9_0][37] | 4 | 9206, 144 (4) | — | No further group selected. |
| [10_0][37] | 3 | 9808, -483 (3) | — | No further group selected. |
| [11_0][40] | 0 | The boundary turns across cultivated land. There is no consistent in-bounds frontage here. | — | No further group selected. |
| [4_1][33] | 165 | 4263, 881 (16) · 4193, 956 (19) · 4233, 718 (15) | 4273, 800 (19) · 4217, 932 (20) · 4240, 906 (20) · 4268, 842 (18) · 4283, 760 (10) · 4164, 701 (16) · 4154, 738 (12) | Broader mouths and shorter doorway edges meet along a tree-lined avenue interrupted by junctions. |
| [5_1][34] | 114 | 5096, 1283 (17) · 5126, 619 (12) · Low homes 5451, 1263 (5) | 5155, 601 (15) · 5101, 549 (6) · 4797, 609 (17) · 4650, 551 (15) · 4995, 1398 (10) · 4980, 983 (17) | Pair simple iron gates along the narrow bars and change to panelled entries on the wider return plots. |
| [6_1][34] | 69 | 5532, 746 (12) · 5911, 1439 (9) · Low homes 5553, 1284 (9) | 5788, 1015 (10) · 6001, 1446 (9) · 5724, 1435 (9) · 6076, 1295 (11) | The visibly occupied strips end abruptly against broad agricultural gaps. |
| [7_1][34] | 35 | 6542, 1285 (12) · 7020, 1176 (8) · Low homes 6953, 1475 (6) | 6947, 1429 (9) | The thin plots at the southern junction meet a wide stepped frontage opposite. |
| [8_1][37] | 0 | Roof candidates along the triangular enclave appear over bare or hazy strips in the overhead. The mapped fronts alone are not enough to place individual details. | — | No further group selected. |
| [9_1][37] | 0 | Rows outside the diagonal limit are visible, but the city-side wedge is open. | — | No further group selected. |
| [4_2][33] | 176 | 3919, 1566 (19) · 4148, 1949 (12) | 3888, 1551 (22) · 3970, 1610 (16) · 3975, 2175 (20) · 3997, 1631 (14) · 3945, 1588 (13) · 4059, 1551 (11) · 3588, 2413 (16) · 4016, 1659 (18) · 3631, 2340 (15) | Broad garden entrances punctuate smaller attached groups along the side lanes around Al Najaf. |
| [5_2][34] | 110 | 4840, 2183 (14) · 5372, 2184 (14) · Low homes 4618, 1524 (5) | 5396, 1999 (16) · 5443, 1892 (10) · 5377, 2102 (12) · 4543, 1676 (14) · 4595, 1764 (14) · 5385, 1546 (11) | Deep narrow bars and wide U plans face each other beside short perpendicular approaches. |
| [6_2][34] | 127 | 6239, 2379 (12) · 5567, 1936 (10) · 5563, 2378 (12) · Low homes 6062, 2318 (8) | 5963, 2078 (17) · 5611, 1862 (14) · 6127, 1791 (16) · 5933, 2313 (15) · 5816, 1548 (11) · 6338, 1656 (12) | Small attached parcels repeatedly lead to larger detached fronts across the next crossing. |
| [7_2][34] | 143 | 7099, 1933 (13) · 6871, 1930 (11) · Low homes 7314, 1739 (10) | 6856, 1963 (14) · 6735, 1869 (12) · 6714, 2379 (18) · 6909, 1777 (10) · 6839, 1992 (9) · 6998, 1673 (11) · 6717, 2471 (10) · 7055, 1989 (12) · 7118, 1632 (13) | Several wider streets have low transverse roofs between deeper compounds. |
| [8_2][37] | 0 | A fingertip of dense roofs is inside the boundary. The identifiable street runs continue beyond it. | — | No further group selected. |
| [4_3][52] | 122 | 3930, 2537 (13) · 4216, 2770 (11) · 4449, 3430 (11) | 3591, 2620 (13) · 3672, 2535 (9) · 3632, 2543 (10) · 3968, 2551 (18) · 4248, 2571 (12) · 4020, 2688 (12) · 3899, 2685 (13) | A few residential groups wrap around sharp corners and short perpendicular lanes by larger grounds. |
| [5_3][53] | 53 | 4790, 3416 (9) · 4533, 2794 (7) · Low homes 4610, 2965 (8) | 4820, 2593 (9) · 4946, 2587 (9) · 4547, 3157 (11) | Loose clusters sit at the ends of field lanes with marked gaps opposite. |
| [6_3][53] | 85 | 6091, 3219 (10) · 6279, 3009 (10) · Low homes 6140, 2808 (7) | 5919, 2564 (11) · 6026, 2522 (8) · 6125, 3094 (11) · 6445, 2797 (9) · 5884, 3361 (10) · 6452, 2740 (9) | Low courts meet narrower paired doors near the densely occupied edges of the fields. |
| [7_3][53] | 24 | 6721, 2538 (6) · Low homes 6565, 2761 (6) | 6518, 2717 (5) · 6528, 2617 (7) | Only the small northwest wedge inside the boundary has adjacent occupied fronts. |
| [4_4][52] | 156 | 4097, 4106 (13) · 3792, 4240 (12) · 4300, 3808 (12) · Low homes 3529, 3666 (13) | 3547, 3696 (14) · 3630, 3562 (14) · 3573, 3638 (9) · 3542, 3546 (9) · 3568, 3723 (14) · 3820, 4173 (17) · 3762, 4257 (15) · 3914, 4031 (14) | The low houses in a continuous line contrast with deeper terraced plots on nearby lanes. |
| [5_4][53] | 37 | 4962, 4399 (13) · 4588, 4344 (6) · Low homes 5031, 4346 (6) | 5056, 3644 (12) | A tilted set of detached plots with repeated gaps meets a broad road. |
| [6_4][53] | 7 | 6005, 3819 (7) | — | No further group selected. |
| [4_5][52] | 54 | 3897, 4589 (7) · 4444, 5169 (7) | 4268, 5340 (12) · 4386, 5318 (6) · 4288, 5395 (11) · 4030, 4971 (11) | A generous set of porch widths lines both sides of the planted avenue. |
| [5_5][53] | 18 | 4643, 5459 (7) · 4539, 5370 (6) | 4963, 5236 (5) | Two adjacent stepped plots beside the highway sit opposite sparse short returns. |
| [6_5][53] | 0 | The large roundabout and the evident neighbourhood fall beyond the city limit. No clear street pair inside. | — | No further group selected. |
| [4_6][62] | 7 | 4142, 5596 (7) | — | No further group selected. |
| [5_6][63] | 24 | 4580, 6331 (11) · 4672, 6122 (6) | 4592, 6238 (7) | The corner crossing separates wide staggered enclosures from much smaller stepped houses. |
| [4_7][62] | 3 | 4444, 6523 (3) | — | No further group selected. |
| [5_7][63] | 7 | 4538, 6555 (4) | 4537, 6524 (3) | Three short frontage ends fit between the corner and the boundary. |
| [4_8][62] | 0 | Tracks between strips of farmland have isolated enclosures and no supported adjacent row. | — | No further group selected. |
| [4_9][67] | 0 | The city outline clips a field junction. The few visible compounds provide no settled frontage. | — | No further group selected. |

[1]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.45027336,73.12645975,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[2]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.45027336,73.15803925,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[5]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.15803925,31.45027336,73.18961876,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[8]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.18961876,31.45027336,73.22119826,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[9]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.42321708,73.12645975,31.45027336&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[10]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.42321708,73.15803925,31.45027336&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[13]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.15803925,31.42321708,73.18961876,31.45027336&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[16]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.18961876,31.42321708,73.22119826,31.45027336&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[33]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.39616080,73.12645975,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[34]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.39616080,73.15803925,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[37]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.15803925,31.39616080,73.18961876,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[40]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.18961876,31.39616080,73.22119826,31.42321708&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[52]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.36910453,73.12645975,31.39616080&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[53]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.36910453,73.15803925,31.39616080&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[62]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.34204825,73.12645975,31.36910453&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[63]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.34204825,73.15803925,31.36910453&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
[67]: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.31499197,73.12645975,31.34204825&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image
