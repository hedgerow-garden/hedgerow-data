# Changelog

What each release changes, in plain words. Every pull request adds a line
under **Unreleased**, in the section it belongs to (a CI check asks for it;
see [CONTRIBUTING](CONTRIBUTING.md#changelog-and-releases)). The Release
workflow publishes a version's entry as its release notes, in The Good Docs
Project's layout, followed by a generated list of the crops, fields, pests, and companion
pairs that changed.

Sections, in this order (leave one empty when nothing belongs there):
**Summary** (one or two sentences, written when the release is cut), **New
features**, **Improvements**, **Bug fixes**, **Documentation** (the README,
CONTRIBUTING, the icon style guide, and other guides), **Security** (a dataset release
has no code that runs, so this is normally empty and the notes say "Not
applicable"), **Known issues**, and **Deprecated features** (crops or fields a
later release removes; see "Ids never change" in CONTRIBUTING).

## Unreleased

### Summary

### New features

- Three new seed fields for working out how much seed to buy: `seedsPerGram`
  (a range, for 68 crops), `minGerminationPercent` (the US Federal Seed Act
  minimum, for 54 crops), and `seedViabilityYears` (how long stored seed
  keeps, for 62 crops). Herbs, flowers and salad greens sown from seed have
  them too, basil, cilantro, thyme and arugula among them. (#53, #98, #193)

### Improvements

### Bug fixes

### Documentation

- CONTRIBUTING says how seed counts are converted and rounded, and what the
  germination minimum means.

### Security

### Known issues

### Deprecated features

## v0.8.0 (2026-12-30)

### Summary

Two pests of almond and stone fruit, and six companion pairs from an Iowa State trial. The squash pairs now say only what their trials showed, and most references keep an archived copy of their page.

### New features

- Two pests of almond and stone fruit: peach twig borer (almond, peach, nectarine, apricot, plum) and navel orangeworm (almond, fig, English walnut), with signs, organic-first controls, and California timing from UC IPM (#93).
- Six companion pairs from a 2009 Iowa State farm trial: thyme and basil with cabbage, onion, nasturtium, and thyme with lettuce against cabbage looper, and thyme with tomato against yellowstriped armyworm; basil with tomato adds the same trial (#77).

### Improvements

- Navel orangeworm lists the countries it occurs in (Argentina, Brazil, Costa Rica, Mexico, the United States), from Biosecurity Queensland, so pest advice can tell where it lives (#68).
- References can carry an `archive`, a Wayback Machine snapshot of their page, so a source can still be read after its publisher moves or removes it; 453 of the 542 have one.

### Bug fixes

- The Iowa State companion planting trial behind eight pairs is cited as what it is, a 2010 farm report by L. Riesselman, with a link, in place of a 2006 entry with no link (#77).
- Marigold and sweet alyssum with summer squash no longer say they were tested together or raised yield: the Florida trial grew each on its own, drawing more natural enemies but no more squash (#77).

### Documentation

- CONTRIBUTING says how to give a new reference its archived copy (`node scripts/archive.mjs`) and what the weekly "Dead reference links" issue asks for.

### Security

### Known issues

### Deprecated features

## v0.7.0 (2026-12-24)

### Summary

Eighteen crops gain values they were missing, each with a cited source: soil pH, the lowest soil temperature for sowing, germination days, growing temperatures, tansy's row spacing and crop coefficients, and Yukon Gold's days to harvest. One guide link is fixed.

### New features

### Improvements

- Five crops gain a soil pH (#104): black walnut 6.5 to 7.2, English walnut 5.5 to 6.5, pecan 6.0 to 7.0, almond 6.0 to 7.5, and lemon verbena 6.5 to 7.0. Two gain a lowest soil temperature for sowing (#102): bok choy 10 °C and radicchio 5 °C.
- Values that had no source come back with one (#125): germination days for chives (7 to 14) and sweet alyssum (8 to 10); a lowest soil temperature for sowing for salsify (7 °C), black salsify (10 °C), and celeriac (13 °C); growing temperatures for dill (10 to 25 °C); a soil pH for stevia (6.7 to 7.2); and Yukon Gold potatoes' days to harvest (about 95).
- More values come back for #125: growing temperatures for nasturtium (15 to 25 °C); a lowest soil temperature for sowing for nasturtium (13 °C) and sweet alyssum (16 °C); a soil pH for tansy (4.8 to 7.5) and miner's lettuce (6.5 to 7.0); tansy's row spacing (60 cm) and crop coefficients (FAO-56's small-vegetable values, as no study measures tansy).

### Bug fixes

- The Chinese chestnut's University of Missouri guide (AF1007) links to its
  publication page, as the old PDF address now returns "not found", and
  takes the guide's current title.

### Documentation

### Security

### Known issues

### Deprecated features

## v0.6.0 (2026-12-14)

### Summary

Nine more crops, for 127 in all: four nut trees (Chinese chestnut, English
and black walnut, and pecan), four fruit bushes (black currant, jostaberry,
lingonberry, and goji), and black raspberry. Apple and pear gain 49 varieties
for cold winters from Minnesota's and Utah State's guides, and blackberry
gains Oregon State's cultivars, boysenberry and loganberry among them. A
spacing may now be up to 3100 cm, so a pecan gets the room its guides call
for.

### New features

- Four nut trees: Chinese chestnut, English walnut (12 Carpathian cultivars), black walnut, and pecan (27 cultivars: 18 with their pollination type, and 9 scab-resistant picks for home planting), with the two new families Fagaceae and Juglandaceae (#92).
- Four fruit bushes: black currant (16 varieties, with which resist white pine blister rust and where it is still banned), jostaberry, lingonberry (16 varieties), and goji (#92).
- Black raspberry, with Cornell's and Minnesota's black and purple varieties: it grows in a hill, set 120 cm apart, and is pruned to side branches (#136). Blackberry gains Oregon State's cultivars and their zones, boysenberry and loganberry among them.
- Apples and pears for cold winters: 41 apple and 8 pear varieties from the University of Minnesota and Utah State University guides, with each one's hardiness zones, ripening time, keeping, fire blight, and pollination notes, and the same facts added to ten apples and two pears already listed. Pear's coldest zone is now 3, for Ure grown with Golden Spice (#130).

### Improvements

- A spacing may now be up to 3100 cm, up from 2000, so a pecan can be given the 24 to 30 m its guides call for (#92).

### Bug fixes

### Documentation

### Security

### Known issues

### Deprecated features

## v0.5.0 (2026-12-11)

### Summary

Every crop now cites a reference for each value it has, and checking them
corrected values across the catalog. Sources are merged into references: the
release file no longer has `sources`, and crops, companion pairs, and pests no
longer have `source`, so apps that read them must change. A seed catalog can
back a value that no guide gives, a crop or variety can be deprecated, a named
rootstock can give the coldest zone it survives, and nine crops gain a soil pH.

### New features

- A named rootstock can say the coldest USDA zone a tree on it survives (`minZone`), so an app can warn when a property is colder than the tree and its rootstock can take. Twelve rootstocks have one: Gisela 3, Krymsk 5, and Krymsk 6 (zone 5) and Krymsk 86 (zone 4) from UC Davis Foundation Plant Services; B.9, G.11, MM.111, B.118, apple seedling, OHxF 97, Myrobalan, and Mazzard from the Fedco Trees catalog, as no extension guide gives their zones (#112).
- A reference can be a seed company's catalog page (`kind: catalog`), cited for a variety's own facts, and for a crop value only when no extension guide or paper gives it (#78).
- A crop can cite the guides, papers, and databases behind each of its values: `references` lists ids from `references.yaml` and the fields each supports. A crop that cites references must cite every value it has, soil pH and crop coefficients included; the completeness report lists the crops that do not cite them yet (#78).
- A crop or variety can be retired without deleting it: `deprecated` says why, and `replacedBy` names what to offer instead. Release notes list what each release deprecates (#57).
- `references.yaml` has a JSON Schema (`schema/reference.schema.json`), attached to each release with the others; the release-file schema uses it, and the validator checks the file against it (#78).

### Improvements

- Nine crops gain a soil pH from extension guides (#104): tomatillo 6.0 to 7.0, nasturtium 5.5 to 7.5, sweet alyssum and mulberry 6.0 to 7.5, persimmon 6.0 to 6.5, chamomile 7.0 to 7.5, lemongrass 5.0 to 5.8, borage 6.6, and lovage 6.5. Four gain a lowest soil temperature for sowing (#102): fava bean 6 °C, rutabaga and collards 4 °C, and endive 0 °C.
- Sources are merged into references (#134). The release file no longer has `sources`, and crops, companion pairs, and pests no longer have `source`; `sources.yaml` and `schema/source.schema.json` are gone. Every crop now has `references`, and cites Wikidata there for its scientific name and family. Apps that read `sources` must stop: this is a breaking change.

### Bug fixes

- Carrot cites a reference for every value (#78). Checking them corrected its highest growing temperature (24 °C, not 27) and days to maturity (65 to 75, not 60 to 80), and rewrote its variety notes, which said Oregon State lists all five as winter varieties; each now says what its source does. It also gains a fall sowing window (12 to 9 weeks before the first frost).
- Radish, pea, leek, and Swiss chard cite a reference for every value (#78). Checking them corrected:
  - radish: germination 3 to 10 days, rows 25 cm apart, spring sowing from 4 weeks before the last frost, fall sowing 6 to 4 weeks before the first frost, and days to maturity 21 to 60 so winter radishes fit. French Breakfast, Misato Rose, Pink Beauty, and Starburst are not on Oregon State's winter list; their notes now say what their catalogs do;
  - pea: lowest growing temperature 7 °C, fall sowing 10 to 9 weeks before the first frost, and days to maturity 50 to 70. Sugar Snap takes 58 days;
  - leek: germination 7 to 12 days, growing temperatures 7 to 29 °C, lowest soil temperature 4 °C, and soil pH 6.0 to 7.0;
  - Swiss chard: heavy feeding, germination 7 to 14 days, highest growing temperature 24 °C, lowest soil temperature 4 °C, and a new fall sowing window (10 to 6 weeks before the first frost). Bright Lights takes 56 days.
- Asparagus, bush bean, pole bean, potato, and sweet corn cite a reference for every value (#78). Checking them corrected:
  - asparagus: hardiness zones 2 to 9, and crowns planted 4 to 3 weeks before the last frost;
  - beans: germination 6 to 14 days, growing temperatures 10 to 27 °C (best 18 °C), and sowing from the last frost date. Pole beans take 60 to 110 days, and Kentucky Wonder 70; Provider takes 55;
  - potato: highest growing temperature 24 °C and days to maturity 90 to 120. Yukon Gold's days are removed, as no source we could read gives them;
  - sweet corn: sowing depth 2.5 cm, germination 5 to 10 days, soil pH 5.8 to 7.0, sowing from the last frost date, and days to maturity 60 to 90. Golden Bantam takes 85.
- Celery, chives, dill, pumpkin, and winter squash cite a reference for every value (#78). Checking them corrected:
  - celery: lowest soil temperature 4 °C, soil pH 6.0 to 6.8, and 70 to 84 days from transplant. Tall Utah's days are removed, as no source gives them from transplant;
  - chives: hardiness zones 4 to 8, growing temperatures 7 to 29 °C, indoor start 10 to 8 weeks before the last frost, and first harvest at 60 days. Its germination days are removed, as no source we could read gives them;
  - dill: frost-tender, plants 25 cm apart in the row, soil pH 5.5 to 6.5, sowing from the last frost date, and leaves ready in 42 to 56 days. Its growing temperatures are removed, as no source gives them;
  - pumpkin and winter squash: lowest growing temperature 10 °C, indoor start 3 weeks before planting out, and soil pH up to 6.8 (pumpkin) or 6.5 (squash). Pumpkins take 80 to 120 days and Connecticut Field 100; winter squash takes 60 to 100 days and Waltham Butternut 100.
- Comfrey, nasturtium, rhubarb, sweet alyssum, and tansy cite a reference for every value (#78). Checking them corrected:
  - comfrey: hardiness zones 4 to 8, heavy feeding, and soil pH 6.0 to 7.0;
  - nasturtium: sowing depth 1.3 cm, germination 7 to 14 days, and a new indoor start in peat pots 6 to 4 weeks before the last frost. Its row spacing, growing temperatures, lowest soil temperature, soil pH, and days to bloom are removed, as no source we could read gives them;
  - rhubarb: soil pH 6.0 to 6.8. Victoria gains a note;
  - sweet alyssum: indoor start 8 to 5 weeks, sowing 4 to 2 weeks, and planting out 2 weeks to 0 before the last frost, and first bloom in 42 to 56 days. Its row spacing, germination days, growing temperatures, lowest soil temperature, and soil pH are removed, as no source we could read gives them;
  - tansy: its row spacing, soil pH, and crop coefficients are removed, as no source we could read gives them.
- Sweet cherry, sour cherry, peach, and nectarine cite a reference for every value (#78). Checking them corrected:
  - sweet cherry: hardiness zones 5 to 9; standard trees 7.3 by 9.1 m, bearing in 5 to 7 years and about 9 m tall; semi-dwarf trees bear in 3 to 4 years and dwarf in 2 to 3. Rootstock sizes now span Kentucky's and Oregon State's figures (Gisela 5 45 to 60 percent, Gisela 6 60 to 90, Gisela 12 55 to 90, Krymsk 5 50 to 90, Gisela 3 35), and every rootstock note was rewritten from them. Dwarf and semi-dwarf heights are removed;
  - sour cherry: trees 5.5 by 7.3 m apart;
  - peach: hardiness zones 5 to 9, soil pH 6.0 to 6.5, and standard trees 4.6 by 6.1 m, 4.5 to 7.5 m tall, bearing in 4 years. MP-29 is 60 to 75 percent of Guardian's size. The dwarf class is removed, as no source gives it, and the rootstock notes were rewritten from Kentucky and Alabama;
  - nectarine: hardiness zones 5 to 9 and trees 4.6 by 6.1 m apart.
- Almond, apricot, and plum cite a reference for every value (#78). Checking them corrected:
  - almond: hardiness zones 6 to 9 (Utah State rates 6 to 7; zones 8 and 9 come from a UC trial orchard in Stanislaus County, zone 9b on the USDA map), trees 6.1 m apart each way, and nuts in 4 to 6 years. Its soil pH is removed, as only a fertilizer maker gave it; the notes keep that iron and zinc run short above pH 7.5;
  - apricot and plum: notes now say both are prone to iron chlorosis in alkaline soil; Myrobalan's zone 3 hardiness is removed, as only a nursery catalog gave it.
- Apple, pear, Asian pear, and quince cite a reference for every value (#78). Checking them corrected:
  - apple: hardiness zones 3 to 9 and light feeding. Semi-dwarf trees are 3.7 by 5.5 m apart and bear in 3 to 4 years, dwarf trees 2.1 by 4.0 m, and standard trees 6.1 by 7.6 m, bearing in 5 to 8 years. Rootstock sizes now follow Kentucky's guide (Bud 9 25 to 35 percent, M.9 30 to 40, M.7 60 to 70, MM.111 80 to 90), and G.202 is a dwarf. M.26, MM.106, and MM.111 take Cornell's spacing. Antonovka is removed, as no source we could read describes it;
  - pear: light feeding, standard trees 6.1 m apart each way and bearing in 5 to 10 years; dwarf and semi-dwarf spacing is scaled from the standard tree's. OHxF 87 is 60 to 70 percent, and Pyrodwarf 50. Pyro 2-22 and OHxF 40 are removed, as no source we could read describes them;
  - Asian pear: light feeding, trees 4.6 m apart, and fruit in 3 to 4 years. Olympic is removed, as no source gives it; 20th Century, Chojuro, and Shinko are added;
  - quince: hardiness zones 5 to 9, light feeding, soil pH 6.0 to 6.5, and fruit in 5 to 6 years. Serbian Gold, Vranja, and Meech's Prolific are added.
- Mulberry, pawpaw, American persimmon, and hazelnut cite a reference for every value (#78). Checking them corrected:
  - mulberry: low water, trees 4.6 m apart each way, and fruit in 3 to 4 years. Illinois Everbearing, Northrop, and Cornell's five best red mulberries (Hicks Everbearing, Johnson, Stubbs, Townsend, and Travis) are added;
  - pawpaw: hardiness zones 5 to 9, moderate feeding, soil pH 5.5 to 7.0, and trees 4.5 to 9 m tall that fruit in 4 to 8 years. The advice to plant two varieties within about 9 m of each other is removed, as no source gives that distance;
  - American persimmon: hardiness zones 4 to 9, low water, and trees 6.1 m apart each way. Its soil pH is removed, as no source we could read gives it. Killen, Miller, Woolbright, Ennis, Hicks, Juhl, Claypool, Dollywood, C-100, Meader, and Morris Burton are added, and the Prok and Yates notes now say only what their sources do;
  - hazelnut: low water once established and soil pH 5.6 to 7.5. Arb4-3 and HHC2 are added, and each UMHDI selection's note now describes its nuts and bush from UMHDI's trial report.
- Blueberry, raspberry, blackberry, and strawberry cite a reference for every value (#78). Checking them corrected:
  - blueberry: hardiness zones 3 to 8, rows 3 m apart, and soil pH 4.0 to 5.5. Earliblue, Blueray, Darrow, Coville, Lateblue, Northblue, Northcountry, and Minnesota's Chippewa, Northsky, Polaris, St. Cloud, Superior, and Pink Popcorn are added;
  - raspberry: hardiness zones 4 to 7. Reveille, Festival, Amber, Kiwigold, Goldie, Autumn Britten, Boyne, Caroline, Latham, Nova, Polana, Anne, and Honeyqueen are added;
  - blackberry: hardiness zones 4 to 9. Triple Crown is semi-erect, not trailing. Thornfree, Illini Hardy, Apache, Arapaho, Navaho, Ouachita, Doyle's Thornless, Kiowa, Prime Jim, Prime Jan, and Fort Kent King are added;
  - strawberry: plants 46 cm apart in rows 122 cm apart, and soil pH 5.5 to 7.0. Sable, Cavendish, Kent, Raritan, Redchief, Scott, Tribute, Annapolis, and Ogallala are added.
- Red currant, gooseberry, elderberry, aronia, serviceberry, and haskap cite a reference for every value (#78). Checking them corrected:
  - red currant: hardiness zones 3 to 5, rows 2.4 m apart, and soil pH 6.0 to 6.5. Jonkheer van Tets, Perfection, Wilder, Pink Champagne, Primus, and Swedish White are added;
  - gooseberry: rows 3 m apart. Colossal, Tixia, Welcome, Jahn's Prairie, Downing, Careless, Leveller, Achilles, Chautauqua, Early Sulfur, and Catherina are added;
  - elderberry: it is nearly self-unfruitful, not partly self-fruitful. The claim that in zone 3 it survives but may not ripen is removed, as no source we could read gives it. Black Lace is added;
  - aronia: the bush is 1 to 2.4 m tall; the 2 to 3 m spread is removed, as no source gives it. Autumn Magic is an ornamental, not bred for fruit. Nero, Galicjanka, and Iroquois Beauty are added;
  - serviceberry: hardiness zones 2 to 9, plants 1.2 m apart, soil pH 6.0 to 7.0, bushes 1.8 to 9 m, and first fruit at 3 to 5 years. Thiessen, Northline, Honeywood, Martin, Parkhill, Regent, Shannon, and Indian are added;
  - haskap: hardiness zones 2 to 6. Blue Lightning, Kamchatka, Berry Blue, Blue Moon, and Blue Velvet are added.
- Grape, hardy kiwi, and fig cite a reference for every value (#78). Checking them corrected:
  - grape: hardiness zones 3 to 10, low water once established, vines 2.4 by 2.7 m apart, and soil pH 6.0 to 6.5. The claim that Concord is hardy only to zone 5 is removed. 23 varieties are added, from Minnesota's list and Cornell's wine hybrids and seedless grapes;
  - hardy kiwi: soil pH 5.5 to 7.0, and planting from the last frost to 2 weeks after. The advice to plant a male within about 12 m is removed, as no source we could read gives that distance. MSU, Ken's Red, Jumbo, and Krupnoplodnaya are added;
  - fig: hardiness zones 7 to 10; stems are hurt below about -7 °C, not -18 °C, and figs first ripen fruit in their second to fourth year, not their fifth or sixth. Chicago Hardy, Marseilles, Osborne Prolific, Conadria, Alma, Hunt, Kadota, Green Ischia, LSU Purple, Olympia, Violette de Bordeaux, and Black Mission are added.
- Cucumber, melon, watermelon, and summer squash cite a reference for every value (#78). Checking them corrected:
  - all four: soil pH 6.0 to 6.5, and sow once the soil reaches 18 °C;
  - cucumber: moderate feeding, rows 1.2 m apart, germination in 5 to 10 days, air temperature 16 to 32 °C, start indoors only 0 to 2 weeks before the last frost, and 50 to 65 days to harvest. Spacemaster, Sweet Success, SMR 58, Boston Pickling, and Armenian are added;
  - melon: moderate feeding, rows 1.6 m apart, sow 2.5 cm deep, germination in 3 to 12 days, air temperature 16 to 32 °C, and 80 to 100 days to harvest. Ambrosia, Classic Hybrid, Mission, Rocky Sweet, and Summit Hybrid are added;
  - watermelon: plants 90 cm apart, sow 2.5 cm deep, germination in 3 to 12 days, air temperature 18 to 35 °C, and 80 to 100 days to harvest. Crimson Sweet, Mirage Hybrid, Mickylee, Minilee, Golden Crown, and Yellow Baby are added;
  - summer squash: moderate feeding, germination in 3 to 12 days, air temperature 10 to 32 °C, start indoors only 0 to 2 weeks before the last frost, and 50 to 65 days to harvest.
  - Marketmore 76 and Sugar Baby no longer give their own days to harvest, as the catalog's figures fall outside the crop's cited range.
- Tomato, sweet pepper, hot pepper, eggplant, and tomatillo cite a reference for every value (#78). Checking them corrected:
  - tomato: plants 60 cm apart, germination in 6 to 14 days, air temperature 18 to 27 °C, soil pH 5.5 to 7.0, start indoors 4 to 6 weeks before the last frost, and 65 to 90 days from transplanting. The Cherry type's own days to harvest and spacing are removed, as no source gives them;
  - sweet pepper: germination in 10 to 20 days, air temperature 18 to 27 °C, soil pH 6.5 to 7.0, and 70 to 85 days from transplanting; plant out once nights stay above 10 °C, not 13 °C;
  - hot pepper: germination in 10 to 20 days, air temperature 18 to 35 °C, sow once the soil reaches 18 °C, soil pH 6.5 to 7.0, and 70 to 120 days from transplanting. Habanero is added. The claim that dry spells make fruit hotter is removed, as no source we could read gives it;
  - eggplant: air temperature 18 to 35 °C, soil at least 16 °C, soil pH 5.5 to 7.5, start indoors 6 to 8 weeks before the last frost, and 55 to 80 days from transplanting;
  - tomatillo: moderate feeding. Rendidora, Gigante, Tamayo, Toma Verde, Gulliver Hybrid, Purple Coban, Purple De Milpa, and Purple Hybrid are added.
  - Jalapeño and Black Beauty eggplant no longer give their own days to harvest: no source gave the old figures, and the catalogs' fall outside the crop's cited range.
- Broccoli, cabbage, cauliflower, Brussels sprouts, kale, and collards cite a reference for every value (#78). Checking them corrected:
  - broccoli: a biennial grown as an annual, germination in 3 to 10 days, soil from 4 °C, soil pH 6.0 to 7.0, start indoors 8 to 10 weeks and set out or sow 2 to 3 weeks before the last frost, and 50 to 85 days from transplanting. Packman, Green Comet, and Premium Crop are added;
  - cabbage: moderate feeding, germination in 3 to 10 days, soil from 4 °C, soil pH 6.0 to 7.0, start indoors 8 to 10 weeks and set out or sow 2 to 3 weeks before the last frost, a fall sowing 9 to 6 weeks before the first frost, and 60 to 100 days to harvest. Savoy Ace and Danish Ball Head are added;
  - cauliflower: a biennial grown as an annual, germination in 3 to 10 days, air temperature from 7 °C, soil from 4 °C, soil pH 6.0 to 7.0, start indoors 7 to 9 weeks and set out or sow 1 to 2 weeks before the last frost, a fall sowing 9 to 6 weeks before the first frost, and 50 to 80 days from transplanting. Snow Crown, Amazing, White Contessa, Self Blanche, and Denali are added, and Snowball no longer gives its own days, as no source gives them;
  - Brussels sprouts: grown for fall, so its windows count back from the first frost (start indoors 20 to 17 weeks before, sow 17 to 16, set out 14 to 13), germination in 5 to 8 days, soil pH 6.0 to 7.0, and 80 to 100 days from transplanting. Jade Cross and Diablo are added. Its minimum soil temperature is removed, as no source gives it;
  - kale: germination in 4 to 7 days, air temperature up to 24 °C, start indoors 9 to 11 weeks and set out or sow 4 to 5 weeks before the last frost, a fall sowing 8 to 5 weeks before the first frost, and 40 to 80 days to harvest. Starbor, Red Russian, and Scarlet are added, and six varieties gain their days. Its minimum soil temperature is removed, as no source gives it;
  - collards: tolerates part shade, air temperature 4 to 24 °C, soil pH 6.0 to 7.5, sow 4 to 3 weeks before the last frost or 13 to 8 weeks before the first, and 40 to 80 days to harvest. Its indoor-start and transplant windows are removed, as no source gives them.
- Kohlrabi, mustard greens, turnip, and bok choy cite a reference for every value (#78). Checking them corrected:
  - kohlrabi: heavy feeding, air temperature 4 to 24 °C, start indoors 8 to 6 weeks and sow or set out 2 to 1 weeks before the last frost, a fall sowing 5 weeks before the first frost, and 35 to 60 days to harvest. Quickstar, Grand Duke, White Vienna, and Purple Vienna are added;
  - mustard greens: half-hardy, tolerates part shade, air temperature 7 to 24 °C, soil pH 6.0 to 6.4, start indoors 6 to 5 weeks before the last frost, sow 4 to 3 weeks before it, set out at it, a fall sowing 8 to 5 weeks before the first frost, and 40 to 80 days to harvest. Florida Broadleaf, Giant Curled, and Giant Red are added;
  - turnip: air temperature 4 to 24 °C, soil pH 6.0 to 7.5, sow 3 to 2 weeks before the last frost or 8 weeks before the first, and 60 to 80 days to harvest. Shogoin, grown for greens, is added;
  - bok choy: tolerates part shade, air temperature 4 to 24 °C, sow 4 to 3 weeks before the last frost or 13 to 8 weeks before the first, and 40 to 80 days to harvest. Its row spacing is removed, as no source gives it. Joi-Choi, Mei Qing Choi, Asian Delight, and Bopak are added.
- Beet, parsnip, and rutabaga cite a reference for every value (#78). Checking them corrected:
  - beet: tolerates part shade, heavy feeding, germination in 7 to 10 days, soil from 4 °C, soil pH 6.0 to 7.0, and sowing 3 to 2 weeks before the last frost. Detroit Dark Red, Bulls Blood, Chioggia, and Red Ace gain or change their days, and Blankoma, Burpee's Golden, Cylindra, Egyptian Flat, Red Cloud, Ruby Queen, Golden Detroit, and Lutz Green Leaf are added;
  - parsnip: half-hardy, heavy feeding, germination in 15 to 25 days, soil from 2 °C, soil pH 5.8 to 7.5, sowing 3 to 2 weeks before the last frost, and 100 to 120 days to harvest. Its air temperature range is removed, as no source gives it, and Hollow Crown's days move to its note (about 125, beyond the crop's range);
  - rutabaga: soil pH 6.0 to 7.0, a spring sowing 6 to 4 weeks before the last frost, a fall sowing about 14 weeks before the first, and 90 to 120 days to harvest. American Purple Top, Laurentian, and Altasweet are added.
- Onion, garlic, shallot, bunching onion, and garlic chives cite a reference for every value (#78). Checking them corrected:
  - onion: heavy feeding, germination in 7 to 12 days, soil from 2 °C, air up to 29 °C, an indoor start 16 to 10 weeks before the last frost, and 85 to 120 days to harvest;
  - garlic: zones 4 to 9, heavy feeding, soil pH 6.0 to 7.0, an air temperature range, planting 1 to 2 weeks after the first frost, and 250 to 270 days to harvest;
  - shallot: heavy feeding, germination in 10 to 14 days, an air temperature range, a spring planting 4 to 2 weeks before the last frost, a fall planting in the 2 weeks after the first, and 60 to 110 days to harvest. Its minimum soil temperature is removed, as no source gives it. French Red, Gray Griselle, Dutch Yellow, Prisma, Matador, Picador, and Saffron are added, and Ambition and Conservor gain their days;
  - bunching onion: a biennial, heavy feeding, germination in 7 to 12 days, soil from 2 °C, soil pH 6.0 to 6.8, sowing 4 to 2 weeks before the last frost, and 50 to 60 days to harvest. Evergreen White Bunching is added;
  - garlic chives: moderate feeding, soil pH 5.8 to 7.0, and an indoor start 10 to 8 weeks before the last frost, as for chives.
- Lettuce, spinach, arugula, endive, and radicchio cite a reference for every value (#78). Checking them corrected:
  - lettuce: moderate feeding, sowing 0.6 cm deep, air from 7 °C, soil pH 6.0 to 6.8, an indoor start 7 to 4 weeks and sowing 4 to 2 weeks before the last frost, transplanting within a week of it, a fall sowing 13 to 9 weeks before the first frost, and 40 to 80 days to harvest. Sixteen Utah State and Maryland varieties are added; Buttercrunch's days are removed, as no source gives them;
  - spinach: heavy feeding, 8 cm apart, sowing 1.3 cm deep, germination in 6 to 14 days, air 4 to 24 °C, soil pH 6.0 to 7.2, sowing 4 to 2 weeks before the last frost, an indoor start and transplant like lettuce's, a fall sowing 9 to 6 weeks before the first frost, and 28 to 55 days to harvest. Melody, Teton, Olympia, Tyee, and Avon are added, Long Standing Bloomsdale gains its days, and Bloomsdale's days are removed, as no source gives them;
  - arugula: 15 cm apart each way, germination in 2 to 5 days, soil from 4 °C, an air temperature range, soil pH 6.0 to 7.0, sowing 4 to 2 weeks before the last frost, fall sowings 13 to 4 weeks before the first, and 21 to 50 days to harvest. Roquette, Rocket, Rocket Wild Roma, and Red Dragon are added;
  - endive: an annual, hardy, an air temperature range, soil pH 5.5 to 7.0, sowing 3 to 1 weeks before the last frost, a fall sowing about 13 weeks before the first, and 85 to 98 days to harvest. Green Curled, Salad King, and Broad Leaved Batavian are added and Full Heart Batavian gains its days. Its germination days are removed, as no source gives them;
  - radicchio: a biennial, an air temperature range, an indoor start 7 to 4 weeks before the last frost, a fall sowing 9 to 7 weeks before the first frost, and 60 to 92 days to harvest. Indigo, Rossa di Verona, Giulio, and Firebird are added and Rossa di Treviso gains its days. Its germination days are removed, as no source gives them.
- Napa cabbage, watercress, and dandelion cite a reference for every value (#78). Checking them corrected:
  - napa cabbage: 45 cm apart, soil from 10 °C, an air temperature range, a fall sowing 13 to 8 weeks before the first frost, and 60 to 70 days to harvest. Its spring sowing is removed, as spring plants bolt, and so are its germination days, as no source gives them. China Express, China Pride, Blues, and China Gold are added;
  - watercress: a perennial for zones 6 to 9, germination in about 5 days, and soil from 10 °C;
  - dandelion: zones 3 to 8, 30 cm apart in rows 45 cm apart, sown on the surface, soil from 5 °C, soil pH 5.2 to 8.0, and sowing or transplanting 1 to 6 weeks after the last frost. Its fall sowing and germination days came from a seed catalog and are removed.
- Parsley, cilantro, Florence fennel, celeriac, salsify, black salsify, and lovage cite a reference for every value (#78). Checking them corrected:
  - parsley: moderate feeding, 15 cm apart in rows 45 cm apart, germination in 14 to 35 days, an air temperature range, soil pH 5.8 to 7.2, an indoor start 10 to 6 weeks before the last frost, and transplanting in the 2 weeks after it. Its minimum soil temperature is removed, as no source gives it. Extra Curled Dwarf, Green River, Dark Green Italian, Hamburg, Banquet, and Argon are added, and Giant of Italy and Forest Green gain their days;
  - cilantro: 5 cm apart in rows 38 cm apart, sowing 1.3 cm deep, germination in about 21 days, soil from 13 °C, soil pH 6.0 to 6.4, an indoor start 6 to 4 weeks before the last frost, and sowing or transplanting in the 2 weeks after it. Its days to harvest are removed, as no source gives them for the crop. Leisure, Slow Bolting, Costa Rica, California Long Standing, Lemon, Delfino, and Moroccan are added;
  - Florence fennel: a fall sowing 17 to 11 weeks before the first frost. Zefa Fino and Cantino are added and Orion gains its days;
  - celeriac: 15 cm apart in rows 60 cm apart, sowing 0.6 cm deep, germination in about 21 days, soil pH 5.8 to 6.5, transplanting within a week of the last frost, and 100 to 115 days to harvest. Giant Prague and Diamant are added, and Brilliant and Monarch gain their days;
  - salsify: 5 cm apart, germination in 8 to 10 days, soil pH 5.8 to 7.5, sowing 3 to 1 weeks before the last frost, and 120 days to harvest. Mammoth Sandwich Island gains its days;
  - black salsify: 90 to 120 days to harvest, and Belstar Super is added. Its minimum soil temperature came from a gardening site and is removed;
  - lovage: zones 4 to 9. Its soil pH and spring transplanting are removed, as no source gives them.
- Okra, sweet potato, peanut, edamame, and lima bean cite a reference for every value (#78). Checking them corrected:
  - okra: sowing 2.5 cm deep, soil from 17 °C, an indoor start 4 to 1 weeks before the last frost, sowing or transplanting 2 to 3 weeks after it, and 48 to 90 days to harvest. Its germination days are removed, as no source gives them. Annie Oakley II, Emerald, Lee, Jade, Cajun Delight, Jambalaya, Red Burgundy, and Cow's Horn are added, and Clemson Spineless's days are corrected;
  - sweet potato: an air temperature range, soil from 16 °C, soil pH 5.7 to 6.7, sprouting slips 6 to 4 weeks before the last frost, planting them in the 2 weeks after it, and 90 to 150 days to harvest. Seven Arkansas varieties are added and Beauregard's days are corrected;
  - peanut: soil pH 5.7 to 7.0, sowing in the 2 weeks after the last frost, and 95 to 150 days to harvest. Eight Arkansas varieties are added;
  - edamame: rows 75 cm apart, germination in 7 to 14 days, soil pH 6.0 to 6.5, and sowing 2 to 4 weeks after the last frost;
  - lima bean: moderate feeding, an air temperature range, soil pH 5.8 to 7.0, sowing 2 to 4 weeks after the last frost, and 65 to 110 days to harvest. Fordhook 242, Dixie Butterpea, Jackson Wonder, Sieva, Henderson Bush, Florida Speckled Butter Bean, and Willowleaf are added.
- Fava bean, sunflower, globe artichoke, ginger, and turmeric cite a reference for every value (#78). Checking them corrected:
  - fava bean: germination in 10 to 21 days, 75 to 150 days to harvest, and a fall sowing 9 to 5 weeks before the first frost. Its minimum soil temperature is removed, as no source gives it. Aguadulce and Masterpiece are added, and Grano Violetto's name is corrected;
  - sunflower: twenty Minnesota varieties and Black Peredovik are added;
  - globe artichoke: Imperial Star, Imperial Star Purple, Colorado Star, Green Globe, Green Globe Improved, Tavor, Wonder, Romanesco, and Violetto are added;
  - ginger: planting 2.5 cm deep. Its minimum soil temperature is removed, as no source gives it;
  - turmeric: 38 cm apart in rows 38 cm apart, planting 2.5 cm deep.
- Basil, oregano, thyme, sage, rosemary, and mint cite a reference for every value (#78). Checking them corrected:
  - basil: high water, 30 cm apart each way, germination in 5 to 14 days, soil from 16 °C, an indoor start 5 to 1 weeks before the last frost, sowing or planting out 1 to 4 weeks after it, and 60 to 70 days from seed to first harvest. Its air temperature range is removed, as no source gives it. Twenty-three varieties are added;
  - oregano: zones 4 to 8, 20 cm apart each way, seed pressed onto the surface, soil from 16 °C, and soil pH 6.0 to 7.5. Its germination days, air temperature range, and days to harvest are removed, as no source gives them;
  - thyme: 30 cm apart each way and soil from 10 °C. Its sowing depth, germination days, air temperature range, and days to harvest are removed, as no source gives them. French and English are added;
  - sage: 45 cm apart in rows 60 cm apart and soil pH 6.0 to 7.5. Eight Wisconsin varieties are added;
  - rosemary: moderate feeding and soil pH 6.0 to 7.5. Arp, Gorizia, Tuscan Blue, Blue Rain, and Huntington Carpet are added;
  - mint: 20 cm apart each way, soil pH 6.0 to 7.5, and planting out in the 2 weeks after the last frost.
- Sweet marjoram, lavender, lemon balm, lemon verbena, lemongrass, and stevia cite a reference for every value (#78). Checking them corrected:
  - sweet marjoram: low water, 30 cm apart each way, soil pH 6.0 to 7.5, an indoor start 8 to 6 weeks before the last frost, and sowing outdoors 2 weeks before it. Compactum and Variegated are added;
  - lavender: zones 5 to 10, 60 cm apart each way, and planting out in the 2 weeks after the last frost. Nine English lavender varieties are added;
  - lemon balm: zones 3 to 7, 30 cm apart each way, soil pH 5.0 to 7.5, and an indoor start 8 to 6 weeks before the last frost. Six varieties are added;
  - lemon verbena: zones 8 to 10. Its soil pH is removed, as no source gives it;
  - lemongrass: zones 9 to 11 and heavy feeding;
  - stevia: 30 cm apart each way, germination in 7 to 21 days, an indoor start 8 to 6 weeks before the last frost, planting out in the 2 weeks after it, and about 90 days from planting out to harvest.
- Chamomile, borage, calendula, French marigold, and purple coneflower cite a reference for every value (#78). Checking them corrected:
  - chamomile: 20 cm apart in rows 45 cm apart, germination in 7 to 14 days, and sowing outdoors in the 2 weeks before the last frost. Its minimum soil temperature and soil pH are removed, as no source gives them;
  - borage: frost hardy, 30 cm apart each way, sowing 1.25 cm deep, germination in 7 to 14 days, and sowing in the 2 weeks after the last frost. Its air temperature range and soil pH are removed, as no source gives them;
  - calendula: 30 cm apart each way, planting out in the 2 weeks after the last frost, and 50 to 55 days to bloom. Its air temperature range is removed, as no source gives it. Twenty-one varieties are added;
  - French marigold: 30 cm apart each way, germination in 5 to 8 days, and an indoor start 10 to 8 weeks before the last frost. Its air temperature range and days to bloom are removed, as no source gives them. Eleven varieties are added;
  - purple coneflower: zones 3 to 8, 60 cm apart in rows 90 cm apart, germination in 10 to 15 days, soil from 10 °C, soil pH 6.5 to 7.2, and an indoor start 10 to 8 weeks before the last frost. Nine varieties are added.
- Stevia's zones are 10 to 11 and its indoor start 8 to 7 weeks before the last frost, from NC State and Kentucky; they came from a seed catalog, which an extension guide now overrides.
- Miner's lettuce cites a reference for every value (#78, #149), so every crop now does. Checking it corrected: an annual, not a perennial; moderate feeding; 15 cm apart in rows 30 cm apart; germination in 14 to 28 days; an indoor start 4 to 3 weeks before the last frost and planting out in the 2 weeks after it; and 40 days to harvest. Its hardiness zones and soil pH are removed, as no source gives them.
- Validation now requires every crop to cite every value it has; a crop citing only its scientific name and family no longer passes (#78).
- Kale's Red Russian and White Russian varieties say they are Siberian kale, a different species (Brassica napus var. pabularia), from Minnesota Extension (#142).
- A crop that lists the same reference twice now fails validation; twenty crops listed Wikidata twice and now list it once.

### Documentation

- CONTRIBUTING explains how dwarf and semi-dwarf tree spacing is derived when no guide gives it: standard spacing scaled by the rootstock's size (#78).
- CONTRIBUTING's steps for a change now include citing each value, the wording check, and the changelog line, and the pull request checklist asks for them (#78).
- CONTRIBUTING and the reference schema say a seed catalog may back a crop value that no extension guide or paper gives, as well as a variety's own facts (#78).

### Security

### Known issues

### Deprecated features

## v0.4.0 (2026-12-05)

### Summary

Eleven more crops, from quince and serviceberry to ginger and turmeric, and
crop coefficients for every crop, most from the recent reviews that update
FAO-56, with fruit trees' set by rootstock. A fall sowing can now name the
coldest hardiness zone it works in, as fava bean's does, and every source
the dataset cites is listed once in `references.yaml`.

### New features

- **`minZone` on a fall sowing window:** the coldest USDA hardiness zone
  where a fall sowing works, for crops whose plants must live through the
  winter. Fava bean's fall window now says zone 8, as most plants die below
  about −10 °C. An app can hide the window where the property is colder.
  Apps that ignore the field still read the window as before (#106).

- **Three more fruit crops:** quince, mulberry, and serviceberry (saskatoon),
  with drawn icons. Values from Wisconsin, Utah State, NC State, and Florida
  extension guides and the RHS. Quince's spacing comes from a garden guide,
  as no extension guide gives one, and its `notes` say so.
- **Eight more crops:** globe artichoke, sunflower, dandelion, purple
  coneflower (echinacea), lemon verbena, ginger, turmeric, and miner's
  lettuce, with three new families, Verbenaceae, Zingiberaceae, and
  Montiaceae. Values
  from Cornell, Utah State, Arizona, Minnesota, Georgia, Clemson, Penn State,
  Illinois, NC State, Virginia Tech, and Wisconsin extension guides and
  SARE's Northeast crop production manual. Dandelion's sowing times,
  spacing, and zones and lemon verbena's spacing come from seed-company or
  garden-supplier guides, as no extension guide gives them, and their
  `notes` say so. Sunflower's crop coefficients are from FAO-56.
- **References** (`references.yaml`): every guide, paper, database, and
  regulation the dataset cites, once, with its address, 45 in all. Companion
  pairs, pest regions, and `occursIn` cite them by id in `references`, so an
  app can link to the guide behind any advice, and the release file carries
  them. Citations that named only "UMN" or "Clemson" now say which guide.

### Improvements

- **Vegetables' crop coefficients updated to Pereira et al. (2021),** the
  review that revises FAO-56's mid- and end-season values from field
  studies (#108). 24 crops change, mostly by 0.05:
  - higher at the end for crops picked fresh, such as broccoli (0.95 to
    1.10), bell pepper, tomato, eggplant, lettuce, spinach, and the cabbage
    family;
  - lower for dry onions, shallots, and sweet potato.

  Initial values stay FAO-56's, as the review proposes none.

- **Crop coefficients for every crop.** The 16 that had none now have them
  (#101):
  - artichoke from FAO-56 and Pereira et al. (2021);
  - a close relative's for garlic chives (chives), lovage (celery), marjoram
    (oregano), sage (rosemary), dandelion (endive), echinacea (yarrow), and
    quince (pear);
  - crops grown the same way for mulberry (stone fruit at its density),
    serviceberry (highbush blueberry), and edamame (green beans);
  - FAO-56's small-vegetable values as a general guideline for miner's
    lettuce, watercress, comfrey, lemongrass, and lemon verbena.

  Each crop's `notes` say where its values come from.

- **Crop coefficients for the last crops without them on #59:**
  - pawpaw takes cherimoya's, a relative, as none are published for pawpaw;
  - French marigold's come from a field trial in Brazil;
  - tansy takes yarrow's;
  - calendula, borage, nasturtium, and sweet alyssum take FAO-56's
    small-vegetable values as a general guideline.

  Sweet alyssum also gets a general minimum soil temperature for sowing
  (10 °C). Each crop's `notes` say where its values come from.

- **Fava bean's fall sowing:** 7 to 3 weeks before the first frost, where
  winters are mild, from UC trials in California's Central Valley (Brasier et
  al. 2024) set against NOAA's frost dates for the two trial sites. Also a
  minimum soil temperature for sowing (6 °C), the hardiest varieties' cold
  limit, a warning about favism, three more varieties (Vroma, Grano Violetta,
  and Bell bean), and aphids among its pests, from the USDA NRCS plant guide
  and the same trials (#59).
- **Crop coefficients from two Pereira et al. (2024) reviews:** ginger,
  turmeric, and persimmon get them for the first time; mint (spearmint), hot
  pepper (chili pepper), and grape (table grapes at garden spacing) take the
  reviews' updated values in place of FAO-56's. Persimmon's are for Asian
  persimmon, as no study measures the American one, and its `notes` say so
  (#59).
- **Black salsify's sowing window:** 4 to 2 weeks before the last frost (was
  salsify's), and a minimum soil temperature for sowing of 4 °C, from a
  gardening site, as no extension guide gives weeks; its `notes` say so
  (#59).
- **Garlic chives' indoor start** (6 to 8 weeks before the last frost) now
  cites a seed-company guide, as no extension guide gives weeks (#59).
- **Crop coefficients by rootstock:** a rootstock class may now give its
  own `cropCoefficients`, with the crop's values as the default for an
  unknown rootstock. Peach and sweet cherry have them for dwarf, semi-dwarf,
  and standard trees. Apple, pear, apricot, plum, nectarine, almond,
  blueberry, and blackberry take updated values for garden spacing. All come
  from López-Urrea et al. (2024).
- **Winter vegetables from Oregon State's _Winter Vegetable Production_
  (PNW 548):** soil pH for arugula, radicchio, and fava bean; higher minimum
  soil pH for garlic, broccoli, cabbage, cauliflower, and Brussels sprouts;
  closer spacing for fava bean and salsify; fall sowing for fava bean in its
  notes; and about 170 varieties popular for winter growing west of the
  Cascades, across 29 crops.
- **Pawpaw and fig:** pawpaw takes full sun, wider rows, 16 more varieties,
  and three pests (Japanese beetle, brown marmorated stink bug, spotted wing
  drosophila), from Alabama Extension's _Pawpaw Production Guide_. Fig gets
  crop coefficients from Paredes et al. (2024), and hazelnut from
  López-Urrea et al. (2024).
- **Garlic chives:** a minimum soil temperature for sowing (10 °C) and fall
  sowing in its notes, from UNH Extension.
- **A horseradish icon** in `icons/library/`, drawn to the style guide, so
  horseradish can join the catalog when its values have a source.
- **Hazelnut, from the Upper Midwest Hazelnut Development Initiative's guides
  (Minnesota and Wisconsin):** soil pH 5.6 to 7.2, hedgerow spacing of 1.8 m in
  the row and 4.6 m between rows (was 3 m in the row), light feeding (was
  moderate), and 27 cultivars bred for cold winters or eastern filbert blight.
  The notes add bearing age, establishment watering and weed control, and nut
  thieves. Japanese beetle and brown marmorated stink bug now list hazelnut.
- **Herbs from UNH's _The Herb Garden_ and Virginia Tech's _Herb Culture and
  Use_:** soil pH for chamomile (7.0 to 7.5) and, from Virginia Tech's range
  for most herbs (6.3 to 6.8), for lemon balm, sage, echinacea, garlic
  chives, lovage, and lemon verbena. Lovage gets a late-summer sowing window
  (10 to 6 weeks before the first frost). Lemon verbena is spaced 90 cm (was
  40, from a garden-supplier guide). Basil gets the variety Spicy Globe, and
  the notes for mint, sage, thyme, chives, lemon balm, and lovage say how
  often to divide or replace plants (#59).
- **Haskap's soil pH:** 5.0 to 7.0, from a University of Saskatchewan
  trial; it tolerates alkaline soil to about pH 8 (#59).
- **Almond:** a heavy feeder, bearing 3 to 6 years after planting (was 3 to
  4), from Utah State; spaced 4.9 by 6.4 m (was 4.6 by 6.1), from UC; soil pH
  5.8 to 7.0, from a fertilizer maker's guide; and a new variety, Carmel. Its
  notes add that it is very salt-sensitive and runs short of iron and zinc
  above pH 7.5, from the Almond Board of California (#59).
- **Fruit from Cornell's _Guide to Growing Fruit at Home_:** 98 new varieties
  across 22 fruit crops, the first for nectarine, mulberry, quince, and
  serviceberry. Red currant and gooseberry are heavy feeders (were moderate).
  Strawberry is hardy to zone 3 if mulched (was 4). Apricot bears from about
  year 4, nectarine and plum from about year 5. The notes add pollination,
  pruning, fire blight, bird, and bearing advice, and say where guides differ
  on pollination (apricot, quince). Gooseberry's Hinnomaki Red is now spelled
  Hinnonmäki Red; its id is unchanged (#59).
- **Serviceberry's soil pH:** 5.5 to 7.0 (was 6.0 to 7.0), from Montana
  State's _Growing Serviceberries_. Its notes add that it tolerates alkaline
  soil to pH 8 and builds to a full crop at eight years (#59).
- Every file states its licence and copyright holder in a machine-readable
  way ([REUSE](https://reuse.software), `REUSE.toml` and `LICENSES/`), checked
  in CI: CC0 throughout, and icons from OpenFarm's open-crop-icons credited
  to its contributors.
- A wording check (`npm run check:wording`, in CI weekly and when pests or
  companions change) compares each value with the guide it cites and flags 8
  or more words in a row shared with it. Twelve pest values that followed
  their guide's wording too closely are reworded; the facts are unchanged.

### Bug fixes

### Documentation

- The dataset is now **hedgerow-data**, for the Hedgerow app (formerly Open Garden), at [hedgerow-garden/hedgerow-data](https://github.com/hedgerow-garden/hedgerow-data). Links, the schemas' `$id`, and the docs use the new names. Release files keep their names (`open-garden-catalog-<version>.json`, `open-garden-icons-<version>.zip`), and releases from v0.3.3 on are signed by `hedgerow-garden/hedgerow-data`, which Hedgerow 0.4.0 and later accept. Verify releases up to v0.3.2 with `--owner thedude459`.
- Releases start with the **Prepare release** workflow, which cuts the
  changelog entry and opens its pull request; a released version now needs a
  Summary, checked on that pull request (CONTRIBUTING).
- CONTRIBUTING says how to cite a guide or paper.

### Security

### Known issues

### Deprecated features

## v0.3.2 (2026-11-26)

### Summary

Pests and diseases for integrated pest management: 26 to start, from
aphids and squash vine borer to codling moth, apple scab, and fire blight,
each with the crops it attacks, when to scout, and controls in IPM order.
Guidance is by region, with the countries a pest lives in where EPPO
records them, and products allowed in organic growing come before
conventional ones.

### New features

- **Pests and diseases** (`pests.yaml`), organized for integrated pest
  management, 26 to start. Vegetables: aphids, flea beetles, twospotted
  spider mite, Colorado potato beetle, tomato hornworm, brown marmorated stink
  bug, squash bug, squash vine borer, cucumber beetles, imported cabbageworm,
  cabbage looper, Mexican bean beetle, onion thrips, and carrot rust fly.
  Fruit: Japanese beetle, spotted wing drosophila, codling moth, and plum
  curculio. Diseases: early blight, late blight, Septoria leaf spot,
  bacterial wilt and powdery and downy mildew of cucurbits, apple scab, and
  fire blight. Each names the crops it attacks, how to recognize it, the crop
  stages to scout at, and the controls that work anywhere, in IPM order
  (cultural, physical, biological). What changes with place is per region:
  when to look, the threshold for acting, and products, least toxic first,
  since each country allows its own. Products allowed in organic growing
  (`organic`, by the US National Organic Program in US regions) come before
  conventional ones (`conventional`), and apps show organic options by
  default. Each region names its country
  and zones, so an app can pick guidance near a garden; guidance comes from
  Minnesota, Maryland, North Carolina, South Carolina, New Hampshire, Utah,
  and California, and Septoria leaf spot has two regions. `occursIn` lists the countries a pest lives in, from
  EPPO's Global Database, for the nine it records, among them Colorado potato
  beetle (49 countries; absent from others such as Great Britain, Ireland,
  Japan, and Norway), Japanese beetle (10), codling moth (71), and plum
  curculio (Canada and the US only). EPPO
  records distribution only for regulated pests, so the rest have none yet,
  which apps read as not known.
- A pest has `names` by locale, as crops do, and `aliases` for search
  ("cabbage white" finds the imported cabbageworm).
- Companion pairs that act on a pest name it (`pests`), so an app can show
  the trap crops and deterrents for a pest; 21 pairs do, 12 of them for the
  cabbage looper as well as the imported cabbageworm.

### Improvements

### Bug fixes

### Documentation

- CONTRIBUTING says how to write a pest or disease.

### Security

### Known issues

### Deprecated features

## v0.3.1 (2026-11-24)

### Summary

Fruit for Open Garden's fruit gardens: named rootstocks for apple, pear,
sweet cherry, and peach, and 17 more fruits and nuts (107 crops in all),
from trees to bushes and woody vines, with soil pH, varieties, and
warnings to keep berries away from the tomato family.

### New features

- **Keep berries away from the tomato family:** 16 companion pairs warn
  against planting strawberries, raspberries, or blackberries beside or
  after tomatoes, potatoes, eggplant, or peppers (and raspberries after
  strawberries), which carry Verticillium wilt in the soil. From Utah
  State, Penn State, and Illinois extension guides.
- **Varieties for thirteen fruits and nuts**, as named in extension
  guides: almond, apricot, aronia, Asian pear, elderberry, fig, gooseberry,
  haskap, pawpaw, American persimmon, plum, red currant, and sour cherry
  (for example Montmorency and North Star, Hosui and Shinseiki, Poorman and
  Invicta). Sources: Utah State, New Hampshire, Penn State, Minnesota,
  North Carolina State, and Alabama.
- **Soil pH for twelve fruits**, so soil tests give advice for them:
  plum, apricot, and sour cherry (6.0 to 7.0, New Hampshire), nectarine
  and Asian pear (6.0 to 6.5, Penn State), fig (6.0 to 6.5, North Carolina
  State), pawpaw (5.5 to 6.5, Missouri), American persimmon (4.4 to 7.0,
  Mississippi State), aronia (5.1 to 6.5, Minnesota), hardy kiwi (5.6 to
  6.5, Oregon State), elderberry (5.5 to 7.0, Utah State), and grape (5.5
  to 7.0, Penn State). Almond, haskap, and hazelnut wait for a source.
- **Pawpaw, American persimmon, and aronia:** native fruits, with zones,
  spacing, and pollination from Clemson, Maryland, Penn State, Illinois,
  Minnesota, Missouri, Oregon State, and North Carolina State guides, and
  icons drawn to the style guide. Two families join (Annonaceae,
  Ebenaceae). Quince, mulberry, and serviceberry wait for a source giving
  both their zones and spacing.
- **Grape, hardy kiwi, and haskap:** grape covers American and cold-hardy
  hybrid grapes (zones 3 to 8, with Concord, Marquette, and Bluebell), hardy
  kiwi needs a male vine near the females, and haskap needs a second
  variety. Values from Illinois, Minnesota, Oregon State, and Utah State
  guides and the Fedco Trees catalog; crop coefficients from FAO-56
  (table grapes, kiwi, and berry bushes); icons drawn to the style guide.
  Three families join for them (Actinidiaceae, Caprifoliaceae, Vitaceae).
- Red currant, gooseberry, and elderberry get FAO-56's berry-bush crop
  coefficients, and the named apple, pear, cherry, and plum rootstocks get
  hardiness zones from the Fedco Trees catalog; Antonovka joins as apple's
  hardiest standard rootstock.
- **Seven more fruits and nuts:** nectarine and sour cherry (trees), red
  currant, gooseberry, elderberry, and fig (shrubs), and hazelnut, with
  zones, spacing, pollination, and site advice from Utah State, Minnesota,
  Penn State, Oregon State, Illinois, Wisconsin, North Carolina State,
  Georgia, and Alabama guides. Four families join for them (Betulaceae,
  Grossulariaceae, Moraceae, Viburnaceae). New icons were drawn for sour
  cherry, red currant, gooseberry, elderberry, fig, and hazelnut; nectarine's
  comes from `icons/library/`.
- **Four tree crops:** apricot and European plum (zones 5 to 8), almond
  (zones 6 to 9), and Asian pear (zones 5 to 8), with spacing, pollination,
  and spring-frost advice from Utah State, University of California,
  Oregon State, North Carolina State, Georgia, and Alabama guides, crop
  coefficients from FAO-56 Table 12, and named rootstocks for plum and
  Asian pear.
- **Named rootstocks** (`rootstocks.<class>.named`): each rootstock a
  nursery sells by name, in the size class it falls in, with its size as a
  percent of a standard tree, spacing where it differs, whether the tree
  needs support, and notes on hardiness, soil, and disease. Apple has 17
  (Bud 9 to seedling, including the Geneva series), pear 10, sweet cherry 9
  (Gisela 3 to Mazzard), and peach 7. Where sources give different sizes,
  the range spans them. Sources: Kentucky (HO-82), West Virginia, Penn
  State, Maryland, Minnesota, New Hampshire, and Alabama extension guides;
  Oregon State's PNW 619; Michigan State; Ontario's peach guide; UC Davis Foundation Plant
  Services rootstock records; Cornell and Virginia Tech cold and
  spring-frost trials. The size classes stay the fallback when the
  rootstock is not known.

### Improvements

### Bug fixes

- The stevia icon no longer starts with an XML declaration, and the icon
  check now requires every icon to start with `<svg`, so apps can inline
  them as released.

### Documentation

### Security

### Known issues

- Almond, haskap, and hazelnut have no soil pH, and nectarine and
  hazelnut no varieties, until a source is found.
- Fig, hazelnut, pawpaw, and American persimmon have no crop coefficients
  (FAO-56 does not list them), so Open Garden waters them on a fixed
  interval.

### Deprecated features

## v0.3.0 (2026-11-23)

### Summary

The first v0.3 release: 32 more vegetables and herbs, for 90 crops in all,
each with values from named extension guides and, for most, crop
coefficients for watering by water balance.

### New features

- **Eight more vegetables and herbs:** fava bean, bunching onion, black
  salsify, watercress, chamomile, garlic chives, lovage, and stevia. Fava
  bean, black salsify, garlic chives, and lovage have no frost-anchored
  date in any guide found, so they take the windows of pea, salsify, and
  chives, and their `notes` say so; lovage's and stevia's hardiness zones
  come from seed-company guides. Crop coefficients from FAO-56 for fava bean
  and bunching onion (green onions), Pereira et al. (2024) for chamomile and
  stevia, and FAO-56's root group for black salsify.
- **Seven more crops:** napa cabbage, celeriac, endive, salsify, radicchio,
  peanut, and lemongrass, from Maryland, Penn State, Washington State, Utah
  State, Minnesota, and Clemson extension guides, named in each crop's
  `notes`. Crop coefficients come from Pereira et al. (2024) for napa
  cabbage, celeriac, and endive; from FAO-56 for peanut (groundnut); and
  from FAO-56's group values for salsify (roots and tubers) and radicchio
  (small vegetables). Lemongrass has none.
- **Shallot**, from Utah State, Washington State, and Maryland guides, with
  FAO-56's dry-onion crop coefficients and spring and fall planting windows
  from Maryland's calendar.
- **Sixteen crops:** the vegetables kohlrabi, turnip, rutabaga, collards,
  lima bean, edamame, tomatillo, arugula, bok choy, mustard greens, and
  Florence fennel, and the herbs lemon balm, lavender, rosemary, sage, and
  sweet marjoram. Each has spacing and sowing windows, and where a guide
  gives them soil pH, a sowing soil temperature, and hardiness zones. Values
  come from extension guides (Utah State, Minnesota, Colorado State, Penn
  State, Clemson, Wisconsin, Oregon State, Maine, Maryland, Missouri, Texas
  A&M, Illinois, and Florida), named in each crop's `notes`. Crop
  coefficients come from Pereira et al. (2024) for collards, lima bean,
  arugula, bok choy, lemon balm, lavender, and rosemary; from FAO-56 for
  turnip and rutabaga; and from FAO-56's group values for kohlrabi, mustard
  greens, Florence fennel, and tomatillo. Edamame, sage, and marjoram have
  none: FAO-56's soybean values are for a dry-seed harvest, and no open
  source covers the two herbs. Icons come from `icons/library/`.

### Improvements

- Bok choy has days to maturity (30 to 50), and mustard greens' `notes`
  give the spacing for full-size plants, from Washington State's
  _Home Vegetable Gardening in Washington_ (EM057E).

### Bug fixes

### Documentation

### Security

### Known issues

- Fava bean, black salsify, garlic chives, and lovage borrow the sowing
  windows of pea, salsify, and chives, as no guide found ties them to frost
  dates; lovage's and stevia's hardiness zones come from seed-company guides.
- Edamame, sage, marjoram, lemongrass, garlic chives, lovage, and watercress
  have no crop coefficients, so Open Garden waters them on a fixed interval.

### Deprecated features

## v0.2.3 (2026-11-23)

### Summary

Crop icons, shipped with each release, and the gaps in today's crops
filled: crop coefficients for 12 more crops (51 of 58 now) and soil
temperatures for sowing borage and calendula.

### New features

- **Crop icons** in `icons/`: one colour SVG per crop, named by crop id, and
  a check that every crop has one and that each is a plain drawing. 51 come
  from OpenFarm's [open-crop-icons](https://github.com/openfarmcc/open-crop-icons)
  (CC0), credited in `icons/CREDITS.md`; calendula, comfrey, marigold,
  nasturtium, rhubarb, sweet alyssum, and tansy were drawn to match. The rest
  of that set is in `icons/library/` for crops still to come, and
  `icons/README.md` is the style guide for new icons.
- **Releases ship the icons:** each release attaches
  `open-garden-icons-<version>.zip`, signed like the catalog, so an app can
  take the icons of the version it pins.

### Improvements

- **Crop coefficients for seven more crops:** kale, basil, cilantro, parsley,
  oregano, thyme, and okra now have `cropCoefficients { initial, mid, end }`,
  from the standard values in Table 7 of Pereira, Mota, Raziei, and Paredes
  (2024), "Water requirements and crop coefficients of edible, spicy and
  medicinal herbs and vegetables", _Irrigation Science_ 42:1199–1228
  (doi:10.1007/s00271-024-00960-4), values unchanged, used under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The review gives no stage
  lengths, so none are set. Each
  crop's `notes` cites the review.
- **Crop coefficients from FAO-56's group values** for five crops FAO-56
  does not list by name, as v0.2.1 did for the cane berries: rhubarb takes
  the perennial vegetables with winter dormancy (0.5 / 1.00 / 0.80); chives
  take green onions' mid and end with the small-vegetable initial value
  (0.7 / 1.00 / 1.00); leek, Swiss chard, and dill take the small-vegetable
  group (0.7 / 1.05 / 0.95). No stage lengths. Each crop's `notes` says so.
  The companion flowers still have none.
- **Calendula's soil temperature for sowing:** 16 °C (`minSoilTemperatureC`),
  from UNH Extension's "How to grow calendula" (60 °F), so its sowing window
  works where frost is rare; its `notes` cite the guide.
- **Borage's soil temperature for sowing:** 10 °C, from the Ontario Ministry
  of Agriculture's borage crop profile (above 10 °C at planting), in line
  with a North Dakota State University germination study (9 °C minimum).
  Sweet alyssum still has none: the figures found are seed companies'
  germination optimums, not a minimum.
- Release notes start with the Summary under a release titled with the
  version, and have a Documentation section for guide and install changes.

### Bug fixes

### Documentation

### Security

### Known issues

- The seven companion flowers have no crop coefficients, and sweet alyssum
  no soil temperature for sowing: no open source gives them yet.

### Deprecated features

## v0.2.2

Companion plants: the last of v0.2's three small releases.

- **31 companion pairs** in `companions.yaml`, drawn from research trials and
  extension guidance only (no lore): trap crops (Blue Hubbard squash for
  squash bugs and cucumber beetles), plants that deter or distract pests
  (nasturtium, marigold, thyme, and onion with squash and cabbage-family
  crops; marigold and basil with tomato), plants that feed beneficial
  insects (sweet alyssum and cilantro with lettuce; dill, parsley, and tansy
  with cabbage and broccoli, for the wasps and flies that attack cabbage
  caterpillars), the three sisters, and
  flowers for pollination. Three pairs to keep apart: tomato and potato
  (late blight), potato and eggplant (Colorado potato beetle), tomato and
  sweet corn (corn earworm).
- **Each pair now carries** `benefits`, `evidence` (research, extension, or
  traditional), `shownIn` (where it was shown, with USDA hardiness zones),
  and `reference` (the studies or extension guides behind it). `kind` is
  now `helps` or `hinders`; attracting pollinators moved to `benefits`.
  No release had companion pairs before, so nothing used the old values.
- **Seven new crops:** marigold (French), nasturtium, borage, calendula,
  sweet alyssum, tansy, and comfrey. Tansy draws beneficial insects but is
  invasive in much of North America and toxic, and as a potato companion it
  did not reduce Colorado potato beetle in field trials; its notes say all
  three. Comfrey is grown for potassium-rich leaves to mulch with; its notes
  cover its pollinators, its spreading roots, and why it must not be eaten.
  No source I could reach supports a comfrey companion pair, so none is
  listed.
- **Two families:** borage (Boraginaceae) and nasturtium (Tropaeolaceae).
- **Validation:** a pair's benefits must match its kind, research and
  extension pairs need a reference, and every pair says where it was shown.

Sources read: University of Minnesota Extension, Clemson Cooperative
Extension HGIC, UC IPM, University of Maine and UNH Extension; studies cited
by them (Iowa State, University of Missouri, University of Florida, PLOS ONE,
Agronomy, Entomologia Experimentalis et Applicata), and Moreau et al. (2006),
Biological Agriculture & Horticulture 23(4), on companions for Colorado
potato beetle.

## v0.2.1

Crop coefficients, for watering by water balance: a crop uses about
reference evapotranspiration (ET0) × its crop coefficient (Kc).

- **`cropCoefficients { initial, mid, end }`** on 39 crops: Kc while young,
  at full cover, and at harvest or leaf fall, from FAO Irrigation and
  Drainage Paper 56 (FAO-56), Table 12.
- **`cropCoefficients.stageDays { initial, development, mid, late }`** on 32
  of them: typical days in each stage from FAO-56 Table 11, taken from the
  first row planted in March to May (or its only row). Apps scale the stages
  to the crop's days to maturity. Garlic, parsnip, mint, strawberry, and the
  cane and bush berries have no Table 11 row, so no stage lengths.
- Where FAO-56 groups or splits crops: hot pepper uses bell pepper's values;
  melon uses "sweet melons"; Brussels sprouts use the "crucifers" stage row;
  apple, pear, and sweet cherry use the orchard values without ground cover
  and with a killing frost, peach the stone-fruit ones; raspberry,
  blackberry, and blueberry use "berries (bushes)"; tomato's end value is
  0.80, the middle of FAO-56's 0.70–0.90.
- Not in FAO-56, so left out: basil, chives, cilantro, dill, kale, leek,
  okra, oregano, parsley, rhubarb, Swiss chard, thyme.
- Validation: `cropCoefficients.mid` must be at least `initial` and `end`.

## v0.2.0

The first of v0.2's small releases: soil pH for every crop, a fall sowing
window, and hot pepper.

- **`soilPh { min, max }`** on all 51 crops: the soil pH each grows best in.
  Most vegetables are 6.0–7.0; blueberry is the outlier at 4.5–5.5. Required
  from this release on.
- **`windows.fallSow`**: a second outdoor sowing for a fall crop, counted back
  from the first fall frost. Lettuce (8–4 weeks before), pea (12–10), radish
  (6–2), and spinach (8–4).
- **Hot pepper** (_Capsicum annuum_), with Jalapeño and Cayenne varieties.
- Validation: `windows.fallSow` must count from the first frost, and
  `soilPh.min` must not be above `max`.
- Every crop now carries its `wikidataId`, checked against Wikidata.

Soil pH and fall sowing values are hand-curated, in line with common
extension-service guidance.

## v0.1.0

The first release: schema v1 and 50 crops, each with family, habit, use,
spacing, and sowing windows.
