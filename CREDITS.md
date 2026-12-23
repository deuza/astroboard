# Credits / Crédits

Astro 1.0.0. English first, version française ensuite.

## English

Astro is a personal project. It is not affiliated with, sponsored by or
endorsed by any of the organizations named below. Their names appear only to
credit the data, images and software that the dashboard uses.

The terms summarized here were read on the official pages on
23 December 2026. They can change: the linked pages are the reference.

### Data fetched by astro-fetch

Each entry gives what the source feeds, the endpoint called (without any
key), the terms and the credit asked for.

#### Open-Meteo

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
  <https://open-meteo.com/>, next to the data. The page footer carries it.
- Call budget: a request for several points counts as one call per point.
  With the default grid of 35 points, one site uses about 340 calls per day.

#### Copernicus Atmosphere Monitoring Service, through Open-Meteo

- Feeds: aerosol optical depth and dust, used for sky transparency.
- Terms: Open-Meteo asks that air quality data be clearly attributed to the
  CAMS ENSEMBLE provider
  (<https://open-meteo.com/en/docs/air-quality-api>); Copernicus products
  are free to use, redistribute and adapt under the "Licence to Use
  Copernicus Products", whose clause 5 sets the credit below:
  <https://object-store.os-api.cci2.ecmwf.int/cci2-prod-catalogue/licences/licence-to-use-copernicus-products/licence-to-use-copernicus-products_b4b9451f54cffa16ecef5c912c9cebd6979925a956e3fa677976e0cf198c2c18.pdf>.
- Credit: "Contains modified Copernicus Atmosphere Monitoring Service
  information 2026" (use the current year). Neither the European Commission
  nor ECMWF is responsible for any use made of this information.
- The site elevation comes from the Copernicus DEM GLO-90 model, also through
  Open-Meteo: <https://open-meteo.com/en/docs/elevation-api>.

#### 7Timer!

- Feeds: seeing and transparency indices over 72 hours (ASTRO product).
- Endpoint: `https://www.7timer.info/bin/api.pl?product=astro&output=json`.
- Terms: no named license. The documentation describes the data as free to
  use and redistribute for non-commercial purposes, and derived from the
  NOAA/NCEP GFS model. See <https://www.7timer.info/doc.php?lang=en>.
- Credit: none required; the page names 7Timer! next to its values. The
  same documentation asks program developers who use the data to notify its
  author, so that he can follow the load on his server: this is for whoever
  runs a copy of Astro to do.

#### Météo-France

- Feeds: ground measurements every 6 minutes (temperature, dew point,
  humidity, wind, visibility, pressure, rain).
- Endpoints: `https://public-api.meteofrance.fr/public/DPObs/v2/station/infrahoraire-6m`
  and `.../liste-stations` ("Données Publiques d'Observation" API, personal
  key sent in a header).
- Terms: Etalab Open Licence 2.0, as stated by the usage license of the API
  (document "licence_fr", in French, attached to the API
  "DonneesPubliquesObservation" on the portal,
  <https://portail-api.meteofrance.fr/web/fr/>). Free reuse provided the
  source and the date of last update are given; quota of 100 requests per
  minute (subscription tier "100ReqPerMin" of that API); the key is reserved
  to your application and must never be made public or handed to a third
  party, hence never exposed to a browser. User guide (endpoints, without
  the terms):
  <https://confluence-meteofrance.atlassian.net/wiki/spaces/OpenDataMeteoFrance/pages/853639294>.
- Credit: "Source : Météo-France", with the time of the measurement. The
  page shows both next to each value.

#### NOAA Aviation Weather Center

- Feeds: METAR of the chosen airfield (low clouds, visibility, temperature).
- Endpoint: `https://aviationweather.gov/api/data/metar?ids=ICAO&format=json`.
- Terms: information of the US National Weather Service is in the public
  domain unless noted otherwise; it must not be presented as endorsed by
  NOAA or NWS, nor as official once modified. At most 100 requests per
  minute. See <https://aviationweather.gov/data/api/> and
  <https://www.weather.gov/disclaimer>.
- Credit: none required; the page names the METAR station.

#### NOAA Space Weather Prediction Center

- Feeds: observed and forecast Kp index, auroral oval (OVATION model).
- Endpoints: `https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json`,
  `https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json`,
  `https://services.swpc.noaa.gov/json/ovation_aurora_latest.json`.
- Terms: same National Weather Service disclaimer as above. See
  <https://www.spaceweather.gov/content/data-access>.
- Credit: none required; the page names NOAA SWPC.

#### N2YO

- Feeds: visible passes of the tracked satellites over 10 days, and their
  orbital elements.
- Endpoints: `https://api.n2yo.com/rest/v1/satellite/visualpasses/...` and
  `https://api.n2yo.com/rest/v1/satellite/tle/...` (personal key).
- Terms: free API with a key; hourly limits per request type (1,000 for
  orbits, 100 for visual passes); using several keys to get around them is
  forbidden. See <https://www.n2yo.com/api/>.
- Credit: none required; the page names N2YO.

#### NASA NeoWs

- Feeds: near-Earth objects of the coming week.
- Endpoint: `https://api.nasa.gov/neo/rest/v1/feed` (personal key).
- Terms: data from the asteroid team of NASA JPL; 1,000 requests per hour
  for a personal key. See <https://api.nasa.gov/>.
- Credit: NASA/JPL as the source, under the NASA rules below.

#### NASA Solar Dynamics Observatory

- Feeds: today's image of the Sun (HMI intensitygram, visible light).
- Endpoint: `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg`.
- Terms: SDO images are not copyrighted unless stated; non-commercial,
  educational and public information use is encouraged. See
  <https://sdo.gsfc.nasa.gov/data/rules.php>.
- Credit: "Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams."

#### NASA Global Imagery Browse Services (GIBS)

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

#### EUMETSAT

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

#### NASA content in general

NASA asks to be acknowledged as the source of its material, and forbids any
suggestion that it endorses a product or a site. Its insignia, logotype and
seal are protected and may not be used without explicit permission. See
<https://www.nasa.gov/nasa-brand-center/images-and-media/> (use of its
material) and <https://www.nasa.gov/nasa-brand-center/brand-guidelines/>
(insignia, logotype and seal).

### Software and data shipped with the page

| Item | File | Origin | License |
| --- | --- | --- | --- |
| Astronomy Engine 2.1.19 | `lib/astronomy.browser.min.js` | npm package `astronomy-engine`, unmodified | MIT, Copyright (c) 2019-2023 Don Cross; notice in the file |
| satellite.js 7.2.0 | `lib/satellite.min.js` | npm package `satellite.js`, bundled with esbuild | MIT, Copyright (C) 2013 Shashwat Kandadai, UCSC Jack Baskin School of Engineering; notice in the file |
| Stars, constellations, deep-sky objects | `catalog/stars.json`, `constellations.json`, `dsos.json` | d3-celestial 0.7.35 by Olaf Frohn; star data from XHIP (Anderson and Francis, 2012); Messier data after H. Frommert, seds.org | BSD 3-Clause, text in `catalog/LICENSE-d3-celestial.txt` |
| World map | `catalog/world.json` | Natural Earth 1:110m, through world-atlas 2.0.2 by Michael Bostock | Public domain; world-atlas under ISC, text in `catalog/LICENSE-world-atlas.txt` |
| Moon map | `img/moon.jpg` | CGI Moon Kit, NASA's Scientific Visualization Studio, reduced to 1024 x 512 | NASA content, credited as above |
| Meteor showers | `catalog/showers.json` | International Meteor Organization, 2027 Meteor Shower Calendar (ed. J. Rendtel), table 5: figures only | Facts quoted with their source |

Pages read: <https://svs.gsfc.nasa.gov/4720> (Moon kit),
<https://www.naturalearthdata.com/about/terms-of-use> (Natural Earth),
<https://imo.net/files/meteor-shower/cal2027.pdf> (meteor showers).
Constellation names follow the list of the International Astronomical Union.
The file `catalog/README.md` explains how each catalog was built.

### Methods and reference values

- Limiting magnitude from the sky background: conversion published in the
  calculator of K. Fisher hosted by Unihedron, which claims no copyright:
  <https://www.unihedron.com/projects/darksky/NELM2BCalc.html>.
- Seeing estimated from the wind at 250 hPa: thresholds given by the
  meteoblue help page on astronomical seeing (poor above 35 m/s, and below
  5 m/s):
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
- All astronomical computations (rise and set, phases, eclipses, positions)
  are done by Astronomy Engine.

### Names and logos

The code of the project contains no logo of any organization and draws
none. The `local/` directory holds images that the operator chooses to show
in the footer (`SHOW_LOGOS=1`); they are not part of the project. NASA and
ESA both require prior permission for the use of their emblems (for NASA,
the brand guidelines linked above; for ESA,
<https://www.esa.int/terms-and-conditions>, "Use of ESA logo"): displaying
them is the operator's responsibility, and that directory must be left out
of any publication of the project.

### License of the project

The code and texts written for Astro are dedicated to the public domain
under CC0 1.0: see `LICENSE` and
<https://creativecommons.org/publicdomain/zero/1.0/>. Everything listed above
keeps its own license.

## Français

Astro est un projet personnel. Il n'est ni affilié aux organismes cités
ci-dessous, ni parrainé ni cautionné par eux. Leurs noms n'apparaissent que
pour créditer les données, les images et les logiciels que le tableau de
bord utilise.

Les conditions résumées ici ont été lues sur les pages officielles le 23
décembre 2026. Elles peuvent changer : les pages liées font foi.

### Données rapatriées par astro-fetch

Chaque fiche donne ce que la source alimente, l'adresse appelée (sans aucune
clé), les conditions et la mention demandée.

#### Open-Meteo

- Alimente : prévisions horaires (nuages par étage, humidité, point de
  rosée, vent, visibilité, vent à 250 hPa), grille de prévision de l'onglet
  Nuages, altitude du lieu, aérosols et poussières.
- Adresses : `https://api.open-meteo.com/v1/forecast`,
  `https://api.open-meteo.com/v1/elevation`,
  `https://air-quality-api.open-meteo.com/v1/air-quality`.
- Conditions : données sous CC BY 4.0 ; l'API gratuite est réservée à
  l'usage non commercial, sous 10 000 appels par jour, 5 000 par heure et
  600 par minute. Voir <https://open-meteo.com/en/licence> et
  <https://open-meteo.com/en/terms>.
- Mention : "Weather data by Open-Meteo.com", avec un lien vers
  <https://open-meteo.com/>, à côté des données. Le pied de page la porte.
- Budget d'appels : une requête portant sur plusieurs points compte pour un
  appel par point. Avec la grille par défaut de 35 points, un lieu consomme
  environ 340 appels par jour.

#### Copernicus Atmosphere Monitoring Service, par Open-Meteo

- Alimente : épaisseur optique des aérosols et poussières, pour la
  transparence du ciel.
- Conditions : Open-Meteo demande d'attribuer clairement les données de
  qualité de l'air au fournisseur CAMS ENSEMBLE
  (<https://open-meteo.com/en/docs/air-quality-api>) ; les produits
  Copernicus sont libres d'usage, de redistribution et d'adaptation sous la
  licence "Licence to Use Copernicus Products", dont l'article 5 fixe la
  mention ci-dessous :
  <https://object-store.os-api.cci2.ecmwf.int/cci2-prod-catalogue/licences/licence-to-use-copernicus-products/licence-to-use-copernicus-products_b4b9451f54cffa16ecef5c912c9cebd6979925a956e3fa677976e0cf198c2c18.pdf>.
- Mention : "Contains modified Copernicus Atmosphere Monitoring Service
  information 2026" (mettre l'année en cours). Ni la Commission européenne
  ni l'ECMWF ne sont responsables de l'usage fait de ces informations.
- L'altitude du lieu vient du modèle Copernicus DEM GLO-90, également par
  Open-Meteo : <https://open-meteo.com/en/docs/elevation-api>.

#### 7Timer!

- Alimente : indices de seeing et de transparence sur 72 heures (produit
  ASTRO).
- Adresse : `https://www.7timer.info/bin/api.pl?product=astro&output=json`.
- Conditions : pas de licence nommée. La documentation décrit des données
  libres d'usage et de redistribution à des fins non commerciales, tirées du
  modèle GFS de la NOAA/NCEP. Voir <https://www.7timer.info/doc.php?lang=en>.
- Mention : aucune n'est exigée ; la page nomme 7Timer! à côté de ses
  valeurs. La même documentation demande aux développeurs qui utilisent les
  données de prévenir son auteur, pour qu'il suive la charge de son
  serveur : c'est à faire par quiconque fait tourner une copie d'Astro.

#### Météo-France

- Alimente : mesures au sol toutes les 6 minutes (température, point de
  rosée, humidité, vent, visibilité, pression, pluie).
- Adresses : `https://public-api.meteofrance.fr/public/DPObs/v2/station/infrahoraire-6m`
  et `.../liste-stations` (API "Données Publiques d'Observation", clé
  personnelle envoyée dans un en-tête).
- Conditions : Licence Ouverte Etalab 2.0, selon la licence d'utilisation
  de l'API (document "licence_fr" joint à l'API
  "DonneesPubliquesObservation" sur le portail,
  <https://portail-api.meteofrance.fr/web/fr/>). Réutilisation libre à
  condition de citer la source et la date de dernière mise à jour ; quota de
  100 requêtes par minute (palier d'abonnement "100ReqPerMin" de cette
  API) ; la clé est réservée à votre application et ne doit jamais être
  rendue publique ni confiée à un tiers, donc jamais exposée à un
  navigateur. Guide d'utilisation (adresses, sans les conditions) :
  <https://confluence-meteofrance.atlassian.net/wiki/spaces/OpenDataMeteoFrance/pages/853639294>.
- Mention : "Source : Météo-France", avec l'heure de la mesure. La page
  affiche les deux à côté de chaque valeur.

#### NOAA Aviation Weather Center

- Alimente : METAR de l'aérodrome choisi (nuages bas, visibilité,
  température).
- Adresse : `https://aviationweather.gov/api/data/metar?ids=OACI&format=json`.
- Conditions : les informations du National Weather Service américain sont
  dans le domaine public, sauf mention contraire ; elles ne doivent pas être
  présentées comme cautionnées par la NOAA ou le NWS, ni comme officielles
  une fois modifiées. 100 requêtes par minute au plus. Voir
  <https://aviationweather.gov/data/api/> et
  <https://www.weather.gov/disclaimer>.
- Mention : aucune n'est exigée ; la page nomme la station du METAR.

#### NOAA Space Weather Prediction Center

- Alimente : indice Kp observé et prévu, ovale auroral (modèle OVATION).
- Adresses : `https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json`,
  `https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json`,
  `https://services.swpc.noaa.gov/json/ovation_aurora_latest.json`.
- Conditions : le même avertissement du National Weather Service que
  ci-dessus. Voir <https://www.spaceweather.gov/content/data-access>.
- Mention : aucune n'est exigée ; la page nomme NOAA SWPC.

#### N2YO

- Alimente : passages visibles des satellites suivis sur 10 jours, et leurs
  éléments orbitaux.
- Adresses : `https://api.n2yo.com/rest/v1/satellite/visualpasses/...` et
  `https://api.n2yo.com/rest/v1/satellite/tle/...` (clé personnelle).
- Conditions : API gratuite avec clé ; limites horaires par type de requête
  (1 000 pour les orbites, 100 pour les passages visibles) ; il est interdit
  de les contourner avec plusieurs clés. Voir <https://www.n2yo.com/api/>.
- Mention : aucune n'est exigée ; la page nomme N2YO.

#### NASA NeoWs

- Alimente : géocroiseurs de la semaine à venir.
- Adresse : `https://api.nasa.gov/neo/rest/v1/feed` (clé personnelle).
- Conditions : données de l'équipe astéroïdes du JPL de la NASA ; 1 000
  requêtes par heure pour une clé personnelle. Voir <https://api.nasa.gov/>.
- Mention : NASA/JPL comme source, selon les règles de la NASA rappelées
  plus bas.

#### NASA Solar Dynamics Observatory

- Alimente : image du Soleil du jour (instrument HMI, lumière visible).
- Adresse : `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_HMIIC.jpg`.
- Conditions : les images de SDO ne sont pas soumises au droit d'auteur,
  sauf indication contraire ; l'usage non commercial, éducatif et
  d'information du public est encouragé. Voir
  <https://sdo.gsfc.nasa.gov/data/rules.php>.
- Mention : "Courtesy of NASA/SDO and the AIA, EVE, and HMI science teams."

#### NASA Global Imagery Browse Services (GIBS)

- Alimente : lumières nocturnes autour du lieu (couche
  `VIIRS_Black_Marble`) et, pour les Amériques, les images des nuages
  (`GOES-East_ABI_Band13_Clean_Infrared`, `GOES-East_ABI_GeoColor`).
- Adresses : `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi`
  (images) et `https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi`
  (heure de la dernière image GOES).
- Conditions : accès ouvert, sans clé. GIBS demande aux applications qui
  l'utilisent de reconnaître le service. Voir
  <https://nasa-gibs.github.io/gibs-api-docs/>.
- Mention : images fournies par les services GIBS (Global Imagery Browse
  Services) de la NASA, composante de l'ESDIS (Earth Science Data and
  Information System). Black Marble : Suomi NPP / VIIRS via NASA Earth
  Observatory. Images GeoColor fournies par NOAA/NESDIS/STAR.

#### EUMETSAT

- Alimente : images Meteosat des nuages pour l'Europe et l'Afrique (couches
  `mtg_fd:ir105_hrfi` et `mtg_fd:rgb_geocolour`), et le tracé des côtes et
  des frontières superposé à toutes les images de nuages (couches Natural
  Earth du même service).
- Adresse : `https://view.eumetsat.int/geoserver/ows` (EUMETView, WMS).
- Conditions : la politique de données d'EUMETSAT accorde à tous l'accès à
  ses données et produits "Core", produits d'imagerie compris, sous CC BY
  4.0. Voir <https://www.eumetsat.int/legal-framework/data-policy>
  (présentation) et le texte de la politique, articles 5 et 6 (PDF) :
  <https://www-cdn.eumetsat.int/files/2026-01/45173%20-%20Data_Policy.pdf>.
- Mention : "EUMETSAT Meteosat product 2026" (mettre l'année en cours ;
  faire précéder de "Contains modified" si l'image est retouchée).

#### Contenus de la NASA en général

La NASA demande à être citée comme source de ses contenus, et interdit de
laisser croire qu'elle cautionne un produit ou un site. Son insigne, son
logotype et son sceau sont protégés et ne peuvent pas être utilisés sans
autorisation explicite. Voir
<https://www.nasa.gov/nasa-brand-center/images-and-media/> (usage de ses
contenus) et <https://www.nasa.gov/nasa-brand-center/brand-guidelines/>
(insigne, logotype et sceau).

### Logiciels et données livrés avec la page

| Élément | Fichier | Origine | Licence |
| --- | --- | --- | --- |
| Astronomy Engine 2.1.19 | `lib/astronomy.browser.min.js` | paquet npm `astronomy-engine`, non modifié | MIT, Copyright (c) 2019-2023 Don Cross ; notice dans le fichier |
| satellite.js 7.2.0 | `lib/satellite.min.js` | paquet npm `satellite.js`, regroupé avec esbuild | MIT, Copyright (C) 2013 Shashwat Kandadai, UCSC Jack Baskin School of Engineering ; notice dans le fichier |
| Étoiles, constellations, objets du ciel profond | `catalog/stars.json`, `constellations.json`, `dsos.json` | d3-celestial 0.7.35 d'Olaf Frohn ; étoiles du catalogue XHIP (Anderson et Francis, 2012) ; données de Messier d'après H. Frommert, seds.org | BSD 3 clauses, texte dans `catalog/LICENSE-d3-celestial.txt` |
| Carte du monde | `catalog/world.json` | Natural Earth 1:110m, par world-atlas 2.0.2 de Michael Bostock | Domaine public ; world-atlas sous ISC, texte dans `catalog/LICENSE-world-atlas.txt` |
| Carte de la Lune | `img/moon.jpg` | CGI Moon Kit, NASA's Scientific Visualization Studio, réduite à 1024 x 512 | Contenu NASA, crédité comme ci-dessus |
| Pluies d'étoiles filantes | `catalog/showers.json` | International Meteor Organization, 2027 Meteor Shower Calendar (éd. J. Rendtel), table 5 : valeurs seules | Faits cités avec leur source |

Pages lues : <https://svs.gsfc.nasa.gov/4720> (kit de la Lune),
<https://www.naturalearthdata.com/about/terms-of-use> (Natural Earth),
<https://imo.net/files/meteor-shower/cal2027.pdf> (pluies d'étoiles
filantes). Les noms des constellations suivent la liste de l'Union
astronomique internationale. Le fichier `catalog/README.md` explique la
fabrication de chaque catalogue.

### Méthodes et valeurs de référence

- Magnitude limite à partir du fond de ciel : conversion publiée dans le
  calculateur de K. Fisher hébergé par Unihedron, qui ne revendique aucun
  droit d'auteur :
  <https://www.unihedron.com/projects/darksky/NELM2BCalc.html>.
- Seeing estimé par le vent à 250 hPa : seuils donnés par la page d'aide de
  meteoblue sur le seeing astronomique (mauvais au-dessus de 35 m/s, et en
  dessous de 5 m/s) :
  <https://content.meteoblue.com/en/private-customers/website-help/outdoor-and-sports/astronomy-seeing>.
- Fond de ciel d'un lieu (SQM, Bortle) : deux nombres que vous lisez
  vous-même sur la carte de <https://www.lightpollutionmap.info/> (calque
  World Atlas 2015) et que vous inscrivez dans le fichier du lieu. Le site
  demande que ses données soient créditées à "Jurij Stare,
  www.lightpollutionmap.info"
  (<https://www.lightpollutionmap.info/help.html>, question 14) : cette
  ligne tient lieu de crédit pour toute valeur lue là-bas. L'atlas
  est de Falchi, Cinzano, Duriscoe, Kyba, Elvidge, Baugh, Portnov,
  Rybnikova et Furgoni (2016), "The new world atlas of artificial night sky
  brightness", Science Advances 2(6), e1600377 ; son jeu de données est sous
  CC BY-NC 4.0 : <https://doi.org/10.5880/GFZ.1.4.2016.001>.
- Tous les calculs d'astronomie (levers, couchers, phases, éclipses,
  positions) sont faits par Astronomy Engine.

### Noms et logos

Le code du projet ne contient le logo d'aucun organisme et n'en dessine
aucun. Le dossier `local/` accueille des images que l'exploitant choisit
d'afficher dans le pied de page (`SHOW_LOGOS=1`) ; elles ne font pas partie
du projet. La NASA et l'ESA soumettent toutes deux l'usage de leurs
emblèmes à une autorisation préalable (pour la NASA, les règles de marque
liées plus haut ; pour l'ESA, <https://www.esa.int/terms-and-conditions>,
rubrique "Use of ESA logo") : leur affichage relève de la responsabilité de
l'exploitant, et ce dossier doit rester hors de toute publication du projet.

### Licence du projet

Le code et les textes écrits pour Astro sont placés dans le domaine public
sous CC0 1.0 : voir `LICENSE` et
<https://creativecommons.org/publicdomain/zero/1.0/>. Tout ce qui est listé
ci-dessus garde sa propre licence.
