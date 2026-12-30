# House styles on the western sheets

The [western house survey](../surveys/faisalabad/west-houses.json) covers the same 51 one-kilometre squares as the [western aerial survey](../surveys/faisalabad/west-aerial.json). Each record gives an observation, a default house style and any local overrides. Coordinates run east and south in metres from each sheet’s northwest corner. The sheet names use the city’s kilometre grid, with the named grid point at the centre.

## How to read the survey

I compared each aerial with the current street and footprint layer, separating hand-fitted plots from the remaining irregular outlines and rectangular fits. Dense attached runs, lane width, the depth of the plots, changes in street angle, openings into yards and the edge of industrial halls informed the 163 hand-drawn polygons. Each sets a preference for existing residential geometry. These records add no new buildings, change no roads and contain no landmark replacements.

- `old` favours compact masonry fronts on short, closely built lanes. It makes no claim about construction year.
- `brick` favours restrained finishes in narrower rows. Exposed brick is a plausible material, with the strongest evidence on party walls and yards.
- `court` favours enclosed domestic yards where the roof pattern breaks around irregular open spaces.
- `terrace` covers continuous mixed rows with individual gates and variations in upper-floor projection.
- `classic` gives more weight to mouldings and columns where deeper plots, parks or wider side streets allow them.
- `villa` is limited to six groups of larger, regular plots. Framed openings are a style inference.
- `plain` keeps uncertain areas conservative, including mill corridors, isolated field roofs and campus edges.

Five fringe sheets have no local exceptions. These are `-8_-4`, `-8_-1`, `-8_0`, `-7_1` and `-4_3`. Their small residential traces or narrow intersections with the city outline do not support a repeated frontage pattern.

## Local photographic references

These cues come from indexed property photographs and their search descriptions. Several listings are historical, and direct full-resolution files were unavailable. The photographs give examples of local architecture. Listing locations do not reliably identify a specific roof, date of capture or viewing direction.

| Area | Evidence used in the style choices |
| --- | --- |
| Ghulam Mohammad Abad | A [large gated house](https://www.zameen.com/Property/faisalabad_ghulam_mohammad_abad_1_kanal_house_double_storey__for_sale-19356552-1354-1.html) has a supported balcony. An [interior yard](https://www.zameen.com/Property/faisalabad_ghulam_mohammad_abad_house_for_sale_in_g_m_abad-5382988-1354-1.html) shows plain plaster with patches of brickwork. This combination supports a decorated public face and quieter court walls. |
| Raza Abad | A [small corner house](https://www.zameen.com/Property/faisalabad_raza_abad_2_5_marla_house_for_sale-24104973-5036-1.html) and a [narrow two-storey front](https://www.zameen.com/Property/faisalabad_raza_abad_2_5_marla_4_rooms_newly_constructed_house_for_sale-934444-5036-1.html) show tiled surrounds, distinct entrance leaves and a short projecting rail. Narrow attached homes can still have considerable variation. |
| Shahbaz Town and Shadab Colony | A [compact gate](https://www.zameen.com/Property/faisalabad_shahbaz_town_house_for_sale_at_jhang_road_shahbaz_garden-10225244-5050-1.html), [ornamented entrance](https://www.zameen.com/Property/faisalabad_shahbaz_town_house-2489272-5050-1.html) and [tiled street face](https://www.zameen.com/Property/faisalabad_shadab_colony_jhang_road_shadab_colony_house_for_sale-8406505-5048-1.html) show different treatments at similar street widths. |
| Ali Housing Colony | The [Gul Raheem Town lane](https://www.zameen.com/Property/faisalabad_ali_housing_colony_gul_raheem_town-25339863-4903-4.html) shows separate ramps and gates along the street. A [tiled front](https://www.zameen.com/Property/faisalabad_ali_housing_colony_ali_housing_colony_house_for_sale-6177295-4903-1.html) illustrates the use of bright metal doors on an otherwise subdued elevation. |
| Gulfishan Colony | A [deep compound](https://www.zameen.com/Property/faisalabad_gulfishan_colony_house_for_sale_at_gulfishan_colony-6177273-4950-1.html) and [arched façade](https://www.zameen.com/Property/faisalabad_gulfishan_colony_house_for_sale_gulfishan_colony_jhang_road_faisalabad-9334900-4950-1.html) support the broader moulded plots. A [corner terrace](https://www.zameen.com/Property/faisalabad_gulfishan_colony_house_for_rent_at_jhang_road_gulfishan_colony-10225489-4950-4.html) illustrates a more compact alternative on the side streets. |
| Nisar Colony | [Balcony and window ironwork](https://www.zameen.com/Property/faisalabad_nisar_colony_house_available_for_sale_in_nisar_colony-8262607-1128-1.html) and a [brick and plaster house](https://www.zameen.com/Property/faisalabad_nisar_colony_8_marla_house_for_sale-5727561-1128-1.html) informed the mixture around the open spaces and tighter diagonal streets. |
| Raheem Garden | A [gated residence on Nawaba Road](https://www.zameen.com/Property/faisalabad_muzaffar_colony_house_for_sale_in_raheem_garden_society_nawaba_road_muzaffar_colony_street_no_23_raheem_garden-28857151-5008-1.html) provides a neighbourhood-scale reference for solid gate leaves, barred windows and an enclosed frontage. |

## Review and limits

The imagery links in the western [street](west-infill.md) and [boundary](west-edges.md) notes open Esri World Imagery mosaics covering several adjacent sheets per link. The city’s [sheet index](../public/cities/faisalabad/sheets.json) records each source under `reference`. The mosaic can change, and acquisition dates may differ between tiles. Roof position and spacing have stronger support than finish, age, floor count or whether a particular home has an enclosed court.

For review, compare the arc of broader fronts in `-6_-2` with the compact eastern lanes across the channel. In `-3_-2` compare the formal park-facing rows and the smaller western pocket. In `-5_2` follow the change from deeper paired rows to the narrow streets approaching Jhang Road.

All 163 polygons passed coordinate range, validity and zero-area overlap checks. Each contains mapped residential footprints. On the reviewed city tiles, 33,623 of 86,869 residential polygon centroids fell inside the smaller areas. Of these, 30,523 were outside the set of exact hand-fitted outlines in the block files. All other houses use the sheet default as the starting preference. These counts measure the footprint inventory at review time. An outline may cover multiple dwellings and rebuilding the city can change the counts.
