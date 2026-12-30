# Northern Faisalabad, street by street

The [entrance survey](../surveys/faisalabad/north-doors.json) covers **6,699 individually selected homes on 53 sheets**. The first 4,997 came from 1,403 street groups. Closer review of three areas added 132 individual choices, followed by 1,570 choices on previously hand-drawn plots. Of the selected footprints, 2,308 use irregular walls and 4,391 have a fitted plan. A total of 1,549 are single-storey and 2,544 have their centres outside the smaller polygons of the [neighbourhood survey](north-houses.md).

## How I selected a run

I compared [north-up imagery](../surveys/faisalabad/north-aerial.json) with the mapped roofs and local roads, then viewed individual streets turned so the selected fronts faced the bottom of the crop. A wider crop showed whether the apparent houses belonged to another use, such as a mill or a hardstand. The [sheet register](../public/cities/faisalabad/sheets.json) records the imagery references. The Esri mosaics are of mixed quality and their local capture dates are uncertain.

Geometry filtering suggested street groups by the direction of each existing front edge, its distance to a nearby mapped lane, and gaps between properties. I reviewed the groups, excluding the long parallel bays at the industrial edge, isolated divided rectangles and several poorly resolved groups on the boundary. I then chose a style, bay variant, gate, detail and entry side for each retained footprint in sequence. The first two rounds retained 1,317 homes after excluding ten at unclear sheet edges. A third review focused on the short walls and recessed entries of single-storey homes. It added 186 selections across 71 new groups on 35 sheets.

Near (−1172, −7392), the three slim low plots each have about four metres of frontage. The [Lasani Puli example](https://www.zameen.com/Property/faisalabad_mian_zulfiqar_ali_shahid_road_3_3_marla_single_story_house_for_sale_umar_farooq_block_lasani_puli_sargodha_road-52830160-13743-1.html) shows how a single painted gate and a small inset fit a short wall. At (6365, −5252), the low houses have broader openings. The central property extends farther back from the road, allowing a walled entrance between the shallower fronts.

The plans retain existing directions and heights. The gate side and finishes are illustrated interpretations. Neither hinges, entry widths nor colours can be identified reliably from the overheads. These records add no new houses and make no claim about current occupancy. Metalwork and small details vary with house type and distance from the camera.

## Additional streets and cross-streets

Two further sweeps added **3,494 homes on 44 sheets**. I excluded the previously studied runs and the earlier replacement plots. For the remaining homes, I compared the likely front wall with a local road segment, keeping candidates with a gap of 0.35 to 5.5 m from its modelled edge. I reviewed the rotated aerial crops with the fitted and irregular walls, building heights, frontage widths and nearby streets overlaid. I used a separate set of 26 combinations of house type, bay, metalwork and detail in each sweep and chose the combination and gate side for each home from left to right.

| Sweep | Groups reviewed | Groups retained | Homes retained |
| --- | ---: | ---: | ---: |
| Longer streets and initial short rows | 457 | 424 | 1,763 |
| Further groups of two or three, including cross-streets | 736 | 630 | 1,731 |

The new choices include 824 front walls under six metres wide and 1,063 at least eleven metres wide. The wider outlines can include fused roofs, especially where several adjoining rectangles have exactly the same dimensions. I used a mix of walled, brick and terrace forms in those areas. A broad roof alone gives little reason to draw a villa. The numbers count existing model footprints, and the overheads cannot establish property lines or the number of households.

### New review locations

| Sheet | Front centre and viewing side | What to inspect |
| --- | --- | --- |
| `1_-10` | 569, −10032 from the northeast, then 590, −9988 from the southeast | Four mostly brick or older fronts turn into a short cross-street group where a wider end plot carries the moulded bay. |
| `-1_-7` | −627, −6899 from the east-southeast | Five very similar 6.8 m single-storey fronts and a 3.5 m end. The gate pairs and brick returns vary along the row. |
| `1_-5` | 1126, −4965 from the southeast | A plain 5.2 m frontage sits between a modern frame and the first of two moulded fronts. Compare the broad gate and the narrow painted frontage in the [Muslim Town examples](north-houses.md#façade-references). |
| `2_-5` | 1718, −5217 from the northeast, then 1754, −5203 from the northwest | A five-house group steps down from 8.2 to 5.4 m of frontage. A wider framed corner and a short 5.5 m opening share the nearby return street. |
| `5_-6` | 4876, −5851 from the northwest, then 4871, −5824 from the southwest | Four narrow fronts on one axis. On the perpendicular lane a taller central home sits between two lower houses with similar wall treatments. |
| `6_-5` | 6410, −5208 from the northwest, then 6425, −5258 from the northeast | The irregular strip has two narrow gates and a deeper end property. The nearby five-house group steps down to three single-storey properties. |

## Completing the streets around three views

I compared 204 m square aerial crops with the existing front edges and street layouts. The close review included both sides of each lane, junctions, and the next parallel streets. I selected 132 additional fronts, of which 34 are single-storey and 81 have irregular plans. Twenty lie within 50 m of the three view centres. Many houses on the central lanes already had individual choices, particularly at the northern cross street.

| View | Centre | Additions | Frontages to follow |
| --- | --- | ---: | --- |
| 63 · Yousaf Abad gardens | 6304, −5249 | 41 | Follow the diagonal northeast. On one side, a 4.6 m low front and a brick neighbour extend the run. Opposite them, two broad low fronts have distinct walled entrances before a taller moulded front. |
| 64 · Northern cross street | 2035, −4657 | 27 | The next lane southeast has a 13.7 m moulded front between a 4.9 m brick frontage and a 7.7 m terrace. The central lane already had choices along both sides. |
| 65 · Ghaziabad lane | 2785, −4679 | 64 | A low walled home faces the selected terrace from the northwest. Around the turn, a second low compound faces northeast. Keep the much larger green enclosure across the road clear. |

The remaining gaps include broad connected roofs, internal or rear walls, and small outbuildings without a clear route to a lane. I checked a narrow line of approach from each added front to a mapped street, excluded previous replacement plots and site masks, and dropped seven candidates with over 0.01 m² of overlap with another selected plan. All three sheets passed the gate clearance tests again. This checks access in the model. Only ground photographs tied to the properties could confirm the real entrances.

## Previously drawn plots

The [plot register](../public/cities/faisalabad/plots.json) contains 1,874 houses on 52 northern sheets. For these plots I compared the original outline and bearing with the current tile and the local aerial, including a wider view when a row approached open land. The overlay showed the mapped street, frontage width, building height and any one-sided constraint on gate access. I reviewed 361 street segments, including isolated plots, and retained 1,570 choices on 342 segments across 51 sheets. The 442 single-storey houses in this group retain their original heights.

| Earlier plot study | Individual choices added |
| --- | ---: |
| [Outskirts](north-edges.md) | 708 |
| [Infill streets](north-infill.md) | 409 |
| [Earlier fitted rows](north-streets.md) | 343 |
| [Neighbourhoods and parks](north-detail.md) | 63 |
| [Khayaban Gardens](north-rows.md) | 35 |
| [Northern fringe](fringe.md) | 12 |

I excluded four plots on the [access list](../surveys/faisalabad/access.json) and all 43 plots in `2_-8` outside the city outline. A further 209 lacked a clear approach on either side in the raw model. In a few cases a narrow residual piece of a neighbouring footprint ran across the front. Another 44 were too uncertain on the aerials, including green or empty-looking land in Khayaban Gardens and gaps along the wider plots on the east side. Four more failed the final model clearance check. These exclusions leave the original geometry and generated designs in place.

Masks that cleared the base data for these same plots were expected. No retained plot touched a different block's mask. Where the clear approach was limited to one side, 144 choices follow that side. The original notes in the survey describe the initial search among automatically sourced footprints. In `3_-11`, `7_-6` and `10_-6` that search found no suitable group. The later choices on those sheets apply only to separately drawn rows.

### Comparing the hand-drawn rows

| Sheet | Front centre and viewing side | What changed |
| --- | --- | --- |
| `3_-11` | 2669, −10535 from the northwest | Two short groups on the field edge. Three low brick fronts give way to a taller brick house and two walled fronts beyond the gap. |
| `0_-8` | 38, −7899 from the northwest | The divided avenue has room for broader balcony frames and moulded surrounds. A lower walled entrance interrupts the first group of taller houses. |
| `1_-6` | 1349, −6305 from the northwest | Near the park, a compact terrace faces the same street as a much broader framed front and two similar-width homes. Compare the [Eden Orchard and Judicial Housing examples](north-houses.md#façade-references) for corner projections. |
| `2_-6` | 2030, −6211 from the southwest | Seven Gokhowal frontages. Low plastered walls close the two ends. Between them, the simpler steel gates and brick returns take cues from the narrow-house examples below. |
| `4_-6` | 4102, −5893 from the northwest | Ten one-storey houses along a short lane. The changes in gate position, wall treatment and parapet carry the variation along this nearly level row. |
| `6_-5` | 5992, −4923 from the southeast | Two lower houses separate a taller moulded front from a plain-fronted house. Check the changes along the opposite row and the break near the street end. |

## Review locations

Coordinates are local metres east and south of the map origin. View each row from the indicated side of the street. The linked mosaics cover several sheets.

| Area | Row centre | Treatment |
| --- | --- | --- |
| [Ghafoor and Zeenat side](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.06330075,31.47732963,73.09488025,31.50438591&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | −997, −7905 from the southwest | Low walled ends, two narrow two-storey fronts and a wider moulded gallery. The roofline steps down again near the opposite end. |
| [Eden Orchard side](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.06330075,31.47732963,73.09488025,31.50438591&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 1316, −6870 from the southwest | Five similar front widths face a second group at 1344, −6880. The framing, ironwork and gate pairs change with the depths and returns. |
| [Gokhowal side](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.09488025,31.45027336,73.12645975,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 2071, −5891 from the northeast | A wider house adjoins three narrow strips. Their simpler gates and shorter projections leave more of the wall legible. |
| [Muslim Town side](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.06330075,31.45027336,73.09488025,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 1278, −4564 from the northwest | Seven similarly deep plots and a smaller end property. Vary the railing, paired panels, moulded bay and simple end gate while retaining the continuous street wall. |
| [Near Gatti](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=73.12645975,31.45027336,73.15803925,31.47732963&bboxSR=4326&imageSR=3857&size=2700,2700&format=jpg&f=image) | 4813, −6098 from the southeast | Six staggered terrace and brick fronts include two narrow plots in the middle. Keep the smaller entries shallow. |

## Exterior references

The [earlier 19-photo study](north-houses.md) covers the local variety within Millat, Muslim Town, Eden Orchard and Lasani. I looked at a further 15 listing photographs for this pass. The ones most useful for narrow plots and the gate treatments were the following.

- The [Lasani Puli small house](https://www.zameen.com/Property/faisalabad_mian_zulfiqar_ali_shahid_road_3_3_marla_single_story_house_for_sale_umar_farooq_block_lasani_puli_sargodha_road-52830160-13743-1.html) has a painted steel gate, a narrow inset next to the gate and a rounded upper return. The [Rehman Colony example](https://www.zameen.com/Property/faisalabad_rehman_colony_house_is_available_for_sale_in_rehman_colony_marzi_pura__near_suraiya_majeed_hospital__price_is_negotiable_-31103581-14970-1.html) fits a light metal gate, small side opening and a compact upper frame on a very short wall.
- [Model City](https://www.zameen.com/Property/canal_road_model_city_1_3_marla_house_for_sale-5030340-8590-1.html) and [Amin Town](https://www.zameen.com/Property/faisalabad_amin_town_ameen_town_canal_road_faisalabad_3_marla_double_story_slightly_used_house_for_sale-49713619-1362-1.html) show how a single gate can sit below an offset upper opening. The [Saifabad example](https://www.zameen.com/Property/faisalabad_jhang_road_jhang_road_saifabad__house_for_sale-8977365-668-1.html) has a deeper screen at the roof edge and a stepped parapet.
- The [Narwala Road example](https://www.zameen.com/Property/faisalabad_narwala_road_narwala_road_ali_garden_phase_2_beautiful_house_for_sale-9141567-973-1.html) shows exposed brick along the return and a much more finished street face. A [Gulfishan Colony house](https://www.zameen.com/Property/faisalabad_gulfishan_colony_house_for_sale_on_jhang_road_gulfishan_colony-8156431-4950-1.html) has a plain continuous upper rail above a sheet gate. A [second house in that colony](https://www.zameen.com/Property/faisalabad_gulfishan_colony_house_for_sale_gulfishan_colony_jhang_road_faisalabad-9334900-4950-1.html) uses a much more pronounced moulded parapet.
- The [Sargodha Road Eden example](https://www.zameen.com/Property/faisalabad_smd_homes_double_storey_house_available_for_sale_in_smd_homes_eden_orchard_sargodha_road_faisalabad-49362247-12152-1.html) has a tall frame beside a small balcony over a dark metal gate. [Nazimabad Villas](https://www.zameen.com/Property/faisalabad_nazimabad_villas_house_for_sale_in_nazimabad_valley_faisalabad-11489536-11936-1.html) shows a broader horizontal arrangement with the gate on the opposite side.

These are visual references across the city. Listing photographs favour saleable front elevations. An example from another district can show how a narrow gate fits beside a window, without identifying the treatment of any particular house here.

## Validation

All 67 keys match the house survey. The project’s [choice validator](../scripts/houseplans.py) accepted each unique tile index, first coordinate pair and option range against the composed tiles. The first 5,129 choices exclude manually drawn replacement plots. The following 1,570 apply directly to those existing plots, preserving their position, bearing and height.

The two additional sweeps retained the 1,503 earlier records in their original order. Seven new candidates were removed for intersecting a selected model by over 0.2 m². The approach test required six gate-side changes and disqualified 17 further candidates with obstructions on both sides. At that stage I dropped groups reduced to a single house. A citywide check excluded five additional homes intersecting custom site masks, leaving two previously reviewed pairs with just one retained choice each. All retained choices passed. Among all selections, the existing model outlines have 29 pairwise intersections above 0.01 m², each at most 1.01 m². This pass leaves those inherited wall alignments in place.
