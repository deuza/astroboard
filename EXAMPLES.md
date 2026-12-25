# Example sites

Astro Board comes with five example sites. The installation guide puts them in
place, so the dashboard works from the first collection on, before you have
written a single setting. This page says what each one is there to show, where
its settings come from, and how to put your own sites in their place.

Overview: [README.md](README.md). Installation:
[INSTALLATION.md](INSTALLATION.md). Version française :
[EXAMPLES.fr.md](EXAMPLES.fr.md).

## Contents

1. [The five sites at a glance](#1-the-five-sites-at-a-glance)
2. [Site by site](#2-site-by-site)
3. [The equipment](#3-the-equipment)
4. [Your own sites](#4-your-own-sites)
5. [Where the values come from](#5-where-the-values-come-from)

## 1. The five sites at a glance

The files are in `setup/astro-sites.example/`. The first four go from the
brightest sky to the darkest; the fifth is a place apart. All five are public
places: none is anyone's home.

| Button | File | Sky | Naked eye | What it is there for |
| --- | --- | --- | --- | --- |
| Paris | `10-paris.conf` | class 8-9 | about 3.5 | The sky of a big city |
| Washington, DC | `20-washington.conf` | class 8-9 | about 3.5 | Another big city, across the Atlantic |
| Flagstaff | `30-flagstaff.conf` | class 4-5 | about 5.6 | The average sky, next to a town |
| Paranal | `40-paranal.conf` | class 1 | about 6.5 | The near-perfect sky, and every kind of equipment |
| Tromsø | `50-tromso.conf` | class 6-7 | about 4.8 | The far north: auroras, polar night |

The class is that of the Bortle scale, from 1 for the darkest sky to 9 for the
center of a big city. "Naked eye" is the faintest magnitude the page works out
for that sky; the larger the number, the fainter the stars you see. Both are on
the Location tab of each site.

The Satellites tab stays empty until its free key is in place
([API keys](INSTALLATION.md#35-api-keys)). It then lists the visible passes, and
says so when a satellite can never be seen from a site. The highest altitudes
quoted below come from the formula of the page, with the orbits of the end of
2026.

## 2. Site by site

### Paris

The center of Paris, France: the sky of a big city, where only the Moon, the
planets and the brightest stars come through.

- **Sky**: 17.5 mag/arcsec², class 8-9. An order of magnitude for the center of
  a big city, not a measurement.
- **Equipment**: 10x50 binoculars. Under this sky they stop at about magnitude
  7.8; the same binoculars reach about 10.8 at Paranal.
- **Weather**: the Météo-France model for the first days of the forecast
  (`WEATHER_MODEL=meteofrance_seamless`), the report of Orly airfield
  (`LFPO`), the image of the Meteosat satellite.
- **Worth a look**: on the Satellites tab, Hubble never climbs more than 2°
  above the horizon, and the page says so.

### Washington, DC

The center of Washington, United States: the same kind of sky, on the other
side of the Atlantic.

- **Sky**: 17.5 mag/arcsec², class 8-9, an order of magnitude again.
- **Equipment**: a 150 mm telescope with two eyepieces, each on its own
  `INSTRUMENT` line: an eyepiece changes the magnification and the field, so it
  counts as an instrument.
- **Weather**: the report of Reagan National airfield (`KDCA`), the image of
  the GOES-East satellite, which covers the Americas.
- **Worth a look**: every time on the page is that of the site, not that of
  your browser. Hubble climbs to about 16° here, against 2° in Paris.

### Flagstaff

Lowell Observatory, on Mars Hill, about 1.5 km west of the center of
Flagstaff, Arizona, United States. A town of 77,000 people that has kept its
outdoor lighting in check since 1958 and became the first "International
Dark-Sky City" in 2001: the average sky, the one many observers really have.

- **Sky**: 20.2 mag/arcsec², class 4-5. The first number is the reading of a
  light pollution atlas for the observatory, which falls in class 5; the town
  itself is rated class 4.
- **Elevation**: 2,210 m, given in the file (`SITE_ALT`). For this site the
  script therefore does not ask Open-Meteo for it.
- **Time zone**: `America/Phoenix`. Arizona does not change its clocks in
  summer.
- **Equipment**: 8x42 binoculars and a 200 mm telescope with two eyepieces.
- **Weather**: the report of Flagstaff airfield (`KFLG`), the image of the
  GOES-East satellite.
- **Worth a look**: at 35° north, the three satellites the page follows all
  pass high: the ISS and Tiangong can go straight overhead, and Hubble climbs
  to about 28°.

### Paranal

Cerro Paranal, in the Atacama desert, Chile: the mountain of the European Very
Large Telescope, at 2,635 m, 12 km from the Pacific and about 120 km south of
the city of Antofagasta. The near-perfect sky, and that of the southern
hemisphere.

- **Sky**: 21.7 mag/arcsec², class 1. The first number is the median the
  observatory measures at the zenith on moonless nights; it includes the
  natural glow of the upper atmosphere. Class 1, that of a sky without
  artificial light, is a choice made for this example, not a measurement.
- **Position and elevation**: those of the first of the four large telescopes,
  as the observatory publishes them.
- **Equipment**: the showcase. Nine instruments, from the smallest binoculars to
  a 400 mm telescope and a digital telescope: the Location tab shows what each
  one reaches under such a sky. See [the equipment](#3-the-equipment).
- **Weather**: no airfield nearby, so no report (`METAR_ID` is left out); the
  image of the GOES-East satellite.
- **Worth a look**: the Sky tab shows the southern sky, with the Southern Cross
  and the Magellanic Clouds. On the Moon tab, the "As seen in the sky" button
  draws the Moon the way it stands there, upside down for a visitor from the
  north. The three satellites can all pass straight overhead.

### Tromsø

The town of Tromsø, Norway, at 69.6° north, under the auroral oval: the site
where the usual rules stop working.

- **Sky**: 19 mag/arcsec², class 6-7. An order of magnitude for the center of a
  medium-sized town, not a measurement.
- **Equipment**: two wide-field binoculars, for the auroras and the Milky Way.
- **Weather**: the report of Tromsø airfield (`ENTC`); the image of the
  Meteosat satellite, which sees this place at a slant, near the edge of its
  disk.
- **Worth a look**: from late November to mid-January the Sun does not rise,
  and the Tonight tab counts the night from one solar noon to the next; from
  mid-May to late July it does not set, and the page says there is no night to
  present. On the Space tab, the auroral oval card gives the chance of an
  aurora at the site itself. Tiangong and Hubble never rise, and the ISS never
  climbs more than 3° above the horizon.
- **Its name** has a letter outside the basic alphabet: `SITE_NAME` takes it as
  it is. Only the file name must do without it.

## 3. The equipment

The instruments are named by their figures alone, with no brand and no model.

- Binoculars: magnification x aperture in millimeters. `10x50` magnifies 10
  times through 50 mm lenses.
- Refractors and telescopes: aperture/focal length in millimeters, then the
  focal length of the eyepiece. `200/1200, 25 mm` is a 200 mm telescope of
  1,200 mm focal length with a 25 mm eyepiece.
- The magnification is the focal length of the tube divided by that of the
  eyepiece: 1200 / 25 = 48. The true field is the apparent field of the
  eyepiece divided by the magnification: 52° / 48 = 1.1°.

| Site | Instrument | Magnification | Aperture | Field | Eyepiece field assumed |
| --- | --- | --- | --- | --- | --- |
| Paris | `10x50` | 10x | 50 mm | 6.5° | - |
| Washington, DC | `150/750, 25 mm` | 30x | 150 mm | 1.7° | 52° |
| Washington, DC | `150/750, 10 mm` | 75x | 150 mm | 0.7° | 52° |
| Flagstaff | `8x42` | 8x | 42 mm | 8° | - |
| Flagstaff | `200/1200, 25 mm` | 48x | 200 mm | 1.1° | 52° |
| Flagstaff | `200/1200, 10 mm` | 120x | 200 mm | 0.4° | 52° |
| Paranal | `2.1x42` | 2.1x | 42 mm | 25° | - |
| Paranal | `10x50` | 10x | 50 mm | 6.5° | - |
| Paranal | `15x70` | 15x | 70 mm | 4.4° | - |
| Paranal | `80/600, 25 mm` | 24x | 80 mm | 2.2° | 52° |
| Paranal | `130/910, 13 mm` | 70x | 130 mm | 1.2° | 82° |
| Paranal | `203/2032, 25 mm` | 81x | 203 mm | 0.6° | 52° |
| Paranal | `400/1800, 31 mm` | 58x | 400 mm | 1.4° | 82° |
| Paranal | `400/1800, 9 mm` | 200x | 400 mm | 0.5° | 100° |
| Paranal | `114/450` | sensor | 114 mm | 34.2 x 45.6 arcminutes | - |
| Tromsø | `2.1x42` | 2.1x | 42 mm | 25° | - |
| Tromsø | `7x50` | 7x | 50 mm | 7° | - |

The fields of the binoculars are usual values for instruments of that size. The
last line of Paranal is a digital telescope: a sensor instead of an eyepiece,
with the limiting magnitude its maker announces, 18.2 here.

The limiting magnitudes of the Location tab are estimates for the sky of each
site, not measurements: [TECHNICAL.md](TECHNICAL.md#52-formulas) gives the
formula.

## 4. Your own sites

The examples are there to be replaced. A site of your own needs four lines:
its name, its latitude, its longitude and its time zone.

1. Start from `setup/site.conf.example`, which explains every setting, or copy
   the example that looks most like your site and change its values.
2. Follow [part 3 of the guide](INSTALLATION.md#3-setting-up-your-sites): it
   shows how to add your file, remove the examples, check and apply.
3. For the sky of your site, the airfield and the stations, see
   [Finding your identifiers](INSTALLATION.md#37-finding-your-identifiers); for
   your instruments,
   [Describing your equipment](INSTALLATION.md#38-describing-your-equipment).

You can also keep an example next to your own sites: the Paranal button is a
handy way to see what an instrument would show under a perfect sky.

## 5. Where the values come from

The values that have a source were read on the pages below on December 25,
2026.

- **Paris** and **Washington**: the position is that of the center of each
  city, with no particular source.
- **Flagstaff**, sky brightness at Lowell Observatory (20.24 mag/arcsec², from
  the Light Pollution Atlas 2024 of David Lorenz), position of that reading and
  elevation of the observatory (7,250 ft, or 2,210 m):
  <https://skiesandscopes.com/dark-sky-locations/flagstaff/>. Class 4 of the
  town, and the limits of the classes in mag/arcsec²:
  <https://go-astronomy.com/observatory.php?ID=114>. Population in 2020,
  lighting ordinance of 1958, designation of 2001, time zone:
  <https://en.wikipedia.org/wiki/Flagstaff,_Arizona>.
- **Paranal**, position of the telescopes, elevation, distances:
  <https://www.eso.org/sci/facilities/paranal/astroclimate/site.html>. Median
  sky brightness at the zenith, from October 2023 to December 2026:
  <https://www.hq.eso.org/sci/facilities/paranal/astroclimate/Obsconditions/NSB.html>.
- **Tromsø**, position: <https://en.wikipedia.org/wiki/Troms%C3%B8_(city)>.
  The periods without sunrise and without sunset are computed by the page
  itself.
- **Airfields**: the four codes were checked against the reports that the NOAA
  Aviation Weather Center returns for them.
- **Satellites**: the highest altitudes come from the formula of
  [TECHNICAL.md](TECHNICAL.md#52-formulas), with the inclination of each orbit.
- Paris, Washington and Tromsø have no measured sky brightness: their numbers
  are orders of magnitude. For your own site, read yours on a light pollution
  map ([Finding your identifiers](INSTALLATION.md#37-finding-your-identifiers)).
