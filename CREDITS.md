# Credits

Where the data, images and software of Astro Board come from, under which terms,
and the credit that each source asks for.

Astro Board is a personal project. It is not affiliated with, sponsored by or
endorsed by any of the organizations named below. Their names appear only to
credit the data, images and software that the dashboard uses.

The terms summarized here were read on the official pages between
December 23 and 25, 2026. They can change: the linked pages are the reference.

1. [If your page is open to the public](#if-your-page-is-open-to-the-public)
2. [Data fetched by astro-fetch](#data-fetched-by-astro-fetch)
3. [Software and data shipped with the page](#software-and-data-shipped-with-the-page)
4. [Methods and reference values](#methods-and-reference-values)
5. [Logos](#logos)
6. [License of the project](#license-of-the-project)

## If your page is open to the public

Apart from the picture of the day, the page does not say where its data comes
from: for a private installation, behind a password, this file is enough. On a
page open to the public, several sources ask for a credit that visitors can see.

These credits are ready in `index.html`, right after `</footer>`, but switched
off: each of the two blocks sits inside a comment. To show the first one, which
gives all the credits at the bottom of every tab, delete the two lines that
frame it, `<!-- CREDITS-DEBUT` and `CREDITS-FIN -->`, or let this command do
it:

```sh
sed -i '/^<!-- CREDITS-DEBUT$/d; /^CREDITS-FIN -->$/d' /var/www/html/astro/index.html
grep -c 'CREDITS-' /var/www/html/astro/index.html
```

Expected output, the one line left being the explanation above the blocks:

```text
1
```

Reload the page (F5): the credits are under the footer, and the page keeps
their year current by itself. An update replaces `index.html`: switch the
credits on again after each one.

Three cases need more:

- Open-Meteo asks for its link next to any place where its data is displayed,
  and says no more about it. The block puts that link under every tab, not
  inside the weather cards.
- If a site file gives an `SQM` or a `BORTLE` read on lightpollutionmap.info,
  switch on the second block as well, "Sky brightness: Jurij Stare,
  www.lightpollutionmap.info":

  ```sh
  sed -i '/^<!-- LPM-DEBUT$/d; /^LPM-FIN -->$/d' /var/www/html/astro/index.html
  ```

  This command prints nothing.
- The picture of the day often needs the permission of its author: see
  [NASA APOD](#nasa-apod).

## Data fetched by astro-fetch

Each entry gives what the source feeds, the endpoint called (without any
key), the terms and the credit asked for.

### Open-Meteo

- Feeds: hourly forecast (clouds by layer, humidity, dew point, wind,
  visibility, wind at 250 hPa), forecast grid of the Clouds tab, site
  elevation, aerosols and dust.
- Endpoints: `https://api.open-meteo.com/v1/forecast`,
  `https://api.open-meteo.com/v1/elevation`,
  `https://air-quality-api.open-meteo.com/v1/air-quality`.
- Terms: data under CC BY 4.0; the free API is for non-commercial use, below
  10,000 calls per day, 5,000 per hour and 600 per minute. See
  <https://open-meteo.com/en/licence> and <https://open-meteo.com/en/terms>.
- Credit: "Weather data by Open-Meteo.com", with a link to
  <https://open-meteo.com/>, next to the data.

### Copernicus Atmosphere Monitoring Service, through Open-Meteo

- Feeds: aerosol optical depth and dust, used for sky transparency.
- Terms: Open-Meteo asks that air quality data be clearly attributed to the CAMS
  ENSEMBLE provider (<https://open-meteo.com/en/docs/air-quality-api>);
  Copernicus products are free to use, redistribute and adapt under the "Licence
  to Use Copernicus Products", whose clause 5 sets the credit below:
  <https://object-store.os-api.cci2.ecmwf.int/cci2-prod-catalogue/licences/licence-to-use-copernicus-products/licence-to-use-copernicus-products_b4b9451f54cffa16ecef5c912c9cebd6979925a956e3fa677976e0cf198c2c18.pdf>.
- Credit: "Contains modified Copernicus Atmosphere Monitoring Service
  information 2026" (use the current year). Neither the European Commission
  nor ECMWF is responsible for any use made of this information.

### Copernicus DEM, through Open-Meteo

- Feeds: the elevation of a site, when its file does not give it. The model is
  Copernicus DEM GLO-90 (<https://open-meteo.com/en/docs/elevation-api>).
- Terms: free license, worldwide, with the notice below. See
  <https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM>.
- Credit: "produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and ©
  Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the
  European Union and ESA; all rights reserved".

### 7Timer!

- Feeds: seeing and transparency indices over 72 hours (ASTRO product).
- Endpoint: `https://www.7timer.info/bin/api.pl?product=astro&output=json`.
- Terms: no named license. The documentation describes the data as free to
  use and redistribute for non-commercial purposes, and derived from the
  NOAA/NCEP GFS model. See <https://www.7timer.info/doc.php?lang=en>.
  The same page asks program developers who use the data to notify its author,
  so that he can follow the load on his server. It links to a public issue
  tracker, <https://github.com/Yeqzids/7timer-issues/issues>.
- Credit: none required.

### Météo-France

- Feeds: ground measurements every 6 minutes (temperature, dew point,
  humidity, wind, visibility, pressure, rain).
- Endpoints:
  `https://public-api.meteofrance.fr/public/DPObs/v2/station/infrahoraire-6m`
  and `.../liste-stations` ("Données Publiques d'Observation" API, personal key
  sent in a header).
- Terms: Etalab Open Licence 2.0, as stated by the usage license of the API
  (document "licence_fr", in French, attached to the API
  "DonneesPubliquesObservation" on the portal,
  <https://portail-api.meteofrance.fr/web/fr/>). Free reuse provided the source
  and the date of last update are given; quota of 100 requests per minute
  (subscription tier "100ReqPerMin" of that API); the key is reserved to your
  application and must never be made public or handed to a third party, hence
  never exposed to a browser. User guide (endpoints, without the terms):
  <https://confluence-meteofrance.atlassian.net/wiki/spaces/OpenDataMeteoFrance/pages/853639294>.
- Credit: "Source : Météo-France", with the date of last update. The page gives
  the age of the measurement for each station.

### NOAA Aviation Weather Center

- Feeds: METAR of the chosen airfield (low clouds, visibility, temperature).
- Endpoint: `https://aviationweather.gov/api/data/metar?ids=ICAO&format=json`.
- Terms: information of the US National Weather Service is in the public
  domain unless noted otherwise; it must not be presented as endorsed by
  NOAA or NWS, nor as official once modified. At most 100 requests per
  minute. See <https://aviationweather.gov/data/api/> and
  <https://www.weather.gov/disclaimer>.
- Credit: none required.

### NOAA Space Weather Prediction Center

- Feeds: observed and forecast Kp index, auroral oval (OVATION model).
- Endpoints:
  `https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json`,
  `https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json`,
  `https://services.swpc.noaa.gov/json/ovation_aurora_latest.json`.
- Terms: same National Weather Service disclaimer as above. See
  <https://www.spaceweather.gov/content/data-access>.
- Credit: none required.

### N2YO

- Feeds: visible passes of the tracked satellites over 10 days, and their
  orbital elements.
- Endpoints: `https://api.n2yo.com/rest/v1/satellite/visualpasses/...` and
  `https://api.n2yo.com/rest/v1/satellite/tle/...` (personal key).
- Terms: free API with a key; hourly limits per request type (1,000 for
  orbits, 100 for visual passes); using several keys to get around them is
  forbidden. See <https://www.n2yo.com/api/>.
- Credit: none required.

### NASA content in general

NASA asks to be acknowledged as the source of its material, and forbids any
suggestion that it endorses a product or a site. Its insignia, logotype and
seal are protected and may not be used without explicit permission. See
<https://www.nasa.gov/nasa-brand-center/images-and-media/> (use of its
material) and <https://www.nasa.gov/nasa-brand-center/brand-guidelines/>
(insignia, logotype and seal).

### NASA NeoWs

- Feeds: near-Earth objects of the coming week.
- Endpoint: `https://api.nasa.gov/neo/rest/v1/feed` (personal key).
- Terms: data from the asteroid team of NASA JPL; 1,000 requests per hour
  for a personal key. See <https://api.nasa.gov/>.
- Credit: NASA/JPL as the source, under the NASA rules below.

### NASA Solar Dynamics Observatory

- Feeds: today's image of the Sun (HMI intensitygram, visible light).
- Endpoint: `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg`.
- Terms: SDO images are not copyrighted unless stated; non-commercial,
  educational and public information use is encouraged. See
  <https://sdo.gsfc.nasa.gov/data/rules.php>.
- Credit: "Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams."

### NASA APOD

- Feeds: the APOD tab, with the Astronomy Picture of the Day and its
  explanation, written by Robert Nemiroff (MTU) and Jerry Bonnell (UMCP).
- Endpoints: `https://science.nasa.gov/wp-json/wp/v2/apod-basic` (text) and
  `https://assets.science.nasa.gov/dynamicimage/assets/` (picture). No key:
  this service took over from `api.nasa.gov/planetary/apod`, which closed on
  December 1, 2026.
- Terms: NASA pictures are in the public domain, but many of the pictures are
  copyrighted. Using those publicly or commercially takes the permission of
  their owner, which neither NASA nor APOD can give; personal, non-commercial
  and non-public use is accepted. See
  <https://science.nasa.gov/apod/apod-about/> ("About image permissions") and
  <https://science.nasa.gov/apod/apod-faq/> (questions 6 to 9). How to remove
  the tab: [INSTALLATION.md](INSTALLATION.md#39-personalizing-the-page).
- Credit: the owner named in the APOD credit line. The page shows it next to the
  picture.

### NASA EPIC

- Feeds: the Earth seen from space, photographed by the EPIC camera on the NOAA
  DSCOVR satellite.
- Endpoints: `https://epic.gsfc.nasa.gov/api/natural` (list) and
  `https://epic.gsfc.nasa.gov/archive/natural/` (photos).
- Terms: material published by the NASA EPIC team may be reproduced and reused
  freely, even commercially; the team asks to be credited. See
  <https://epic.gsfc.nasa.gov/about> ("Image Use Policy").
- Credit: NASA EPIC Team.

### NASA/JPL-Caltech, Perseverance rover

- Feeds: the latest photos of Mars, picked among the raw images of the rover.
- Endpoints: `https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020`
  (list) and `https://mars.nasa.gov/mars2020-raw-images/` (photos).
- Terms: NASA content, under the rules below. JPL, which runs the rover, says
  much the same for its own sites: any use without prior permission, unless
  noted otherwise, with a credit line and no implied endorsement. See
  <https://www.jpl.nasa.gov/jpl-image-use-policy>.
- Credit: the line that comes with the photo, NASA/JPL-Caltech, followed by ASU
  (Arizona State University) for the mast camera. `data/mars.json` keeps it with
  each photo.

### NASA Global Imagery Browse Services (GIBS)

- Feeds: night lights around the site (layer `VIIRS_Black_Marble`) and, for
  the Americas, the cloud images (`GOES-East_ABI_Band13_Clean_Infrared`,
  `GOES-East_ABI_GeoColor`).
- Endpoints: `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi`
  (images) and `https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi`
  (time of the latest GOES image).
- Terms: open access, no key. GIBS asks applications that use it to
  acknowledge the service. See <https://nasa-gibs.github.io/gibs-api-docs/>.
- Credit: imagery provided by NASA's Global Imagery Browse Services (GIBS),
  part of NASA's Earth Science Data and Information System (ESDIS). Black
  Marble: Suomi NPP / VIIRS via NASA Earth Observatory. GeoColor imagery
  provided by NOAA/NESDIS/STAR.

### EUMETSAT

- Feeds: Meteosat cloud images for Europe and Africa (layers
  `mtg_fd:ir105_hrfi` and `mtg_fd:rgb_geocolour`), and the outline of coasts
  and borders drawn over every cloud image (Natural Earth layers of the same
  service).
- Endpoint: `https://view.eumetsat.int/geoserver/ows` (EUMETView, WMS).
- Terms: the EUMETSAT data policy grants access to its "Core" data and
  products, image products included, to everyone under CC BY 4.0. See
  <https://www.eumetsat.int/legal-framework/data-policy> (presentation) and
  the policy itself, articles 5 and 6 (PDF):
  <https://www-cdn.eumetsat.int/files/2026-01/45173%20-%20Data_Policy.pdf>.
- Credit: "EUMETSAT Meteosat product 2026" (use the current year; start
  with "Contains modified" if the image is altered).

## Software and data shipped with the page

| Item | File | Origin | License |
| --- | --- | --- | --- |
| Astronomy Engine 2.1.19 | `lib/astronomy.browser.min.js` | npm package `astronomy-engine`, unmodified | MIT, Copyright (c) 2019-2023 Don Cross; notice in the file |
| satellite.js 7.2.0 | `lib/satellite.min.js` | npm package `satellite.js`, bundled with esbuild | MIT, Copyright (C) 2013 Shashwat Kandadai, UCSC Jack Baskin School of Engineering; notice in the file |
| Stars | `catalog/stars.json` | d3-celestial 0.7.35 by Olaf Frohn (`stars.6.json`, `starnames.json`), after the XHIP catalog (Anderson and Francis, 2012) | BSD 3-Clause, text in `catalog/LICENSE-d3-celestial.txt` |
| Constellations | `catalog/constellations.json` | d3-celestial 0.7.35 (`constellations.json`, `constellations.lines.json`), after the pages of the International Astronomical Union; translated names from Wikipedia | Same |
| Deep-sky objects | `catalog/dsos.json` | d3-celestial 0.7.35 (`dsos.bright.json`, `dsos.6.json`, `dsos.14.json`, `messier.json`, `dsonames.json`); Messier data after H. Frommert, seds.org | Same |
| World map | `catalog/world.json` | Natural Earth 4.1.0, 1:110m, through world-atlas 2.0.2 by Michael Bostock (`land-110m.json`) | Public domain; world-atlas under ISC, text in `catalog/LICENSE-world-atlas.txt` |
| Moon maps | `img/moon.jpg`, `img/moon-near.jpg` | CGI Moon Kit, NASA's Scientific Visualization Studio, 2019 version (`lroc_color_poles_2k.tif`, reduced; `lroc_color_poles_4k.tif`, cropped) | NASA content, credited as above |
| Night side of the 3D Earth | `img/earth-night.jpg` | Black Marble 2016, layer `VIIRS_Black_Marble` of [NASA GIBS](#nasa-global-imagery-browse-services-gibs), reduced and recolored | NASA content, credited as above |
| Meteor showers | `catalog/showers.json` | International Meteor Organization, 2027 Meteor Shower Calendar (ed. J. Rendtel), table 5: figures only | Facts quoted with their source |
| Seas, craters and mountains of the Moon | `catalog/moon.json` | International Astronomical Union Working Group for Planetary System Nomenclature, "Gazetteer of Planetary Nomenclature", kept by the U.S. Geological Survey | Public domain |
| Landing sites on the Moon | `catalog/moon.json` | Table of Anthropogenic Impacts and Spacecraft on the Moon, NASA NSSDCA: positions and dates only | NASA content, credited as above |
| Words of the Learn tab | `catalog/learn.json` | Names and explanations written for Astro Board; titles of articles of the French and English Wikipedia; the lists of constellations, bright stars and Messier objects come from the three catalogs above | CC0 like the project for the texts; BSD 3-Clause for the three lists |

Pages read: <https://science.nasa.gov/svs/cgi-moon-kit/> (Moon kit),
<https://www.naturalearthdata.com/about/terms-of-use> (Natural Earth),
<https://imo.net/files/meteor-shower/cal2027.pdf> (meteor showers),
<https://planetarynames.wr.usgs.gov/Page/FAQ> (Gazetteer),
<https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_artifact_impacts.html>
(landing sites).
The texts about the places on the Moon were written for Astro Board. How each
catalog was built: [TECHNICAL.md](TECHNICAL.md#9-catalogs).

### Wikipedia links of the Learn tab

The Learn tab links to articles of the French and English Wikipedia. Only their
titles are kept, in `catalog/learn.json`: no text and no image is copied from
Wikipedia, and the page loads nothing from it. Each title was checked with the
MediaWiki Action API on December 25, 2026: the article exists, and it is neither
a redirect nor a disambiguation page. `setup/tools/learn-links` repeats that
check ([TECHNICAL.md](TECHNICAL.md#95-the-links-of-the-learn-tab)). Astro Board
has no connection with Wikipedia or the Wikimedia Foundation.

Pages read for the tool:
<https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy>
(how a program introduces itself),
<https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits> (request limits),
<https://www.mediawiki.org/wiki/API:Etiquette> (one request at a time,
compressed responses).

## Methods and reference values

- Limiting magnitude from the sky background: conversion published in the
  calculator of K. Fisher hosted by Unihedron, which claims no copyright:
  <https://www.unihedron.com/projects/darksky/NELM2BCalc.html>.
- Seeing estimated from the wind at 250 hPa: thresholds given by the meteoblue
  help page on astronomical seeing (poor above 35 m/s, and below 5 m/s):
  <https://content.meteoblue.com/en/private-customers/website-help/outdoor-and-sports/astronomy-seeing>.
- Sky background of a site (SQM, Bortle): two numbers that you read yourself
  on the map of <https://www.lightpollutionmap.info/> (World Atlas 2015
  layer) and write in the site file. The site asks that its data be credited
  to "Jurij Stare, www.lightpollutionmap.info"
  (<https://www.lightpollutionmap.info/help.html>, question 14): this line
  is that credit for any value read there. The atlas is by Falchi, Cinzano,
  Duriscoe, Kyba, Elvidge, Baugh, Portnov, Rybnikova and Furgoni (2016),
  "The new world atlas of artificial night sky brightness", Science
  Advances 2(6), e1600377; its dataset is under CC BY-NC 4.0:
  <https://doi.org/10.5880/GFZ.1.4.2016.001>.
- Sky background of the five example sites: none was read on that map. Two are
  published figures, for Flagstaff and Paranal, and three are orders of
  magnitude; [EXAMPLES.md](EXAMPLES.md#5-where-the-values-come-from) gives the
  sources.
- Radii of the planets, for their apparent size: report of the IAU working
  group on cartographic coordinates and rotational elements (Archinal and
  others, 2018), as listed by NASA:
  <https://ssd.jpl.nasa.gov/planets/phys_par.html> (equatorial radii) and
  <https://nssdc.gsfc.nasa.gov/planetary/planetfact.html> (polar radii).
- Radius of the Sun, 695,700 km: nominal value adopted by the IAU in 2015
  (resolution B3): <https://arxiv.org/pdf/1510.07674>.
- What makes an asteroid "potentially hazardous": definition of the Center for
  Near Earth Object Studies (NASA JPL):
  <https://cneos.jpl.nasa.gov/about/neo_groups.html>. Size of the one that wiped
  out the dinosaurs: <https://www.space.com/dinosaur-impactor-origin>.
- How much fainter an extended object looks than a star of the same magnitude: a
  simple rule, tuned on the nine-class scale that John E. Bortle published in
  Sky & Telescope in February 2001:
  <https://skyandtelescope.org/astronomy-resources/light-pollution-and-astronomy-the-bortle-dark-sky-scale/>.
- Smallest detail the naked eye can make out, about one arcminute:
  <https://astronomy.com/observing/just-an-arcsecond>.
- All astronomical computations (rise and set, phases, eclipses, positions)
  are done by Astronomy Engine.

## Logos

The project contains no logo of any organization and draws none.

## License of the project

The code and texts written for Astro Board are dedicated to the public domain
under CC0 1.0: see `LICENSE` and
<https://creativecommons.org/publicdomain/zero/1.0/>. Everything listed above
keeps its own license.
