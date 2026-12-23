# Astro catalogs / Catalogues d'Astro

English first, French below. Le texte français suit le texte anglais.

## English

Reference data shipped with Astro. The page reads these files from its own
server: nothing here is fetched at run time.

### Files

- `stars.json`: 5044 stars down to magnitude 6, with 216 proper names.
  Origin: d3-celestial 0.7.35 (`stars.6.json`, `starnames.json`), built on
  the XHIP catalog. License: BSD-3-Clause, Olaf Frohn.
- `constellations.json`: the 88 constellations, with Latin, French and
  English names, a label position and the lines. Origin: d3-celestial 0.7.35
  (`constellations.json`, `constellations.lines.json`). License:
  BSD-3-Clause, Olaf Frohn.
- `dsos.json`: 132 deep-sky objects: the 32 bright showpieces selected by
  the source (`set` is `bright`), then the 100 Messier objects that are not
  already among them (`set` is `messier`). Origin: d3-celestial 0.7.35
  (`dsos.bright.json`, `messier.json`, `dsonames.json`); the source credits
  H. Frommert, seds.org, for the Messier data. License: BSD-3-Clause, Olaf
  Frohn.
- `world.json`: land outline at 1:110m. Origin: Natural Earth 4.1.0, as
  redistributed by world-atlas 2.0.2 (`land-110m.json`). Public domain.
- `showers.json`: 18 meteor showers. Origin: International Meteor
  Organization, 2027 Meteor Shower Calendar, Table 5. Figures only, quoted
  with attribution.
- `LICENSE-d3-celestial.txt`, `LICENSE-world-atlas.txt`: license texts of
  the two source packages, copied unchanged. They must stay with the data.

### Format notes

All sky coordinates are J2000, in degrees. Right ascension runs from 0
to 360.

- `stars.json`: each row of `stars` is `[ra, dec, mag, bv]`, brightest
  first. Each row of `names` is `[index in stars, proper name]`, for named
  stars down to magnitude 3.5. `names_fr` lists the French names that
  differ.
- `constellations.json`: `label` is where to write the name. Serpens comes
  in two parts, hence its `label2`. `lines` is a list of polylines.
- `dsos.json`: `id` is the usual designation and `alt` another one. `size`
  is the largest dimension in arcminutes, `con` the constellation. The type
  `pos` is a position marker (the galactic center), not a target. The type
  `ast` is added by the build script for the three Messier entries that the
  source files under `pos` although they are real targets: the star cloud
  M24, the double star M40 and the asterism M73. The script also adds the
  usual French name of nine famous objects for which the source only has an
  English name (the Hyades, the Whirlpool Galaxy...).
- `world.json`: `land` is a list of polygons. A polygon is a list of rings,
  outline first, then holes. A ring is a list of `[longitude, latitude]`.
- `showers.json`: `sol` is the solar longitude of the maximum, for equinox
  J2000.0. Astronomy Engine's `SearchSunLongitude` works in the ecliptic of
  date: search for `sol + 1.396971 * T`, where `T` is the number of Julian
  centuries since J2000. `from`, `to` and `max` are the dates of the 2027
  edition.

### Changes made to the sources

- M4: in `dsos.bright.json` its right ascension is off by 162 degrees. The
  position of `dsos.6.json`, from the same package, is used instead.
- Ursa Major and Ursa Minor: the source calls them "Big Dipper" and "Little
  Dipper", which are asterisms. The English names of the International
  Astronomical Union are used: "Great Bear" and "Little Bear".
- Corona Australis and Serpens carry their official Latin names. The two
  parts of Serpens are merged into one constellation.
- Galactic center marker: the placeholder magnitude and size are dropped.
- The source code `sd` (dwarf spheroidal galaxy) is labeled "dwarf
  galaxy", because the source also uses it for the Large Magellanic Cloud.
- Positions in `dsos.bright.json` are approximate, up to half a degree for
  the largest clusters: good enough for a finder chart.

### Rebuilding the catalogs

You only need Node.js and npm (tested with Node.js 22 and 24). Fetch the
two source packages into a working folder:

```sh
mkdir -p /tmp/astro-src/celestial /tmp/astro-src/world
cd /tmp/astro-src
npm pack d3-celestial@0.7.35 world-atlas@2.0.2
tar -xzf d3-celestial-0.7.35.tgz -C celestial
tar -xzf world-atlas-2.0.2.tgz -C world
```

Then, from a folder that holds `setup/`, `lib/` and `catalog/` side by side,
that is a fresh unpack of the Astro archive (on an installed server `setup/`
has been moved to `/usr/local/share/astro/`, away from the other two: unpack
the archive in a working folder, or use the `--astronomy` and `--out` options
described at the top of the script):

```sh
node setup/tools/build-catalogs.mjs \
    --celestial /tmp/astro-src/celestial/package \
    --world /tmp/astro-src/world/package
```

The script rewrites `stars.json`, `constellations.json`, `dsos.json` and
`world.json`. Two runs on the same sources give identical files.
`showers.json` is edited by hand.

### Other prepared files

- `lib/satellite.min.js`: satellite.js 7.2.0 (MIT), eleven functions bundled
  with esbuild 0.28.2, without the WebAssembly module. The command is in
  `setup/tools/satellite-entry.mjs`. SHA-256:

  ```text
  eca368d3100a62b7bd839036d02ef3a2572e43a65e9fccc6e51adae26ae5df36
  ```

- `img/moon.jpg`: color map of the Moon from the NASA "CGI Moon Kit"
  (NASA's Scientific Visualization Studio, 2019 version, file
  `lroc_color_poles_2k.tif`), reduced to 1024 x 512 pixels. Simple
  cylindrical projection: longitude -180 at the left edge, 0 at the center,
  +180 at the right edge, north up, east to the right. Checked against the
  positions of six bright craters, to within about one pixel.

## Français

Données de référence livrées avec Astro. La page lit ces fichiers sur son
propre serveur : rien ici n'est téléchargé pendant l'affichage.

### Fichiers

- `stars.json` : 5044 étoiles jusqu'à la magnitude 6, dont 216 portent un
  nom propre. Origine : d3-celestial 0.7.35 (`stars.6.json`,
  `starnames.json`), d'après le catalogue XHIP. Licence : BSD-3-Clause,
  Olaf Frohn.
- `constellations.json` : les 88 constellations, avec leurs noms latin,
  français et anglais, la position du nom et les tracés. Origine :
  d3-celestial 0.7.35 (`constellations.json`, `constellations.lines.json`).
  Licence : BSD-3-Clause, Olaf Frohn.
- `dsos.json` : 132 objets du ciel profond : les 32 objets brillants
  choisis par la source (`set` vaut `bright`), puis les 100 objets de
  Messier qui n'en font pas déjà partie (`set` vaut `messier`). Origine :
  d3-celestial 0.7.35 (`dsos.bright.json`, `messier.json`,
  `dsonames.json`) ; la source attribue les données de Messier à
  H. Frommert, seds.org. Licence : BSD-3-Clause, Olaf Frohn.
- `world.json` : contour des terres au 1:110 000 000. Origine : Natural
  Earth 4.1.0, redistribué par world-atlas 2.0.2 (`land-110m.json`).
  Domaine public.
- `showers.json` : 18 pluies d'étoiles filantes. Origine : International
  Meteor Organization, calendrier 2027 des pluies de météores, table 5.
  Seules des valeurs chiffrées sont reprises, avec mention de la source.
- `LICENSE-d3-celestial.txt`, `LICENSE-world-atlas.txt` : textes de licence
  des deux paquets sources, recopiés tels quels. Ils doivent accompagner
  les données.

### Remarques sur les formats

Toutes les coordonnées célestes sont données pour J2000, en degrés.
L'ascension droite va de 0 à 360.

- `stars.json` : chaque ligne de `stars` vaut `[ra, dec, mag, bv]`, de
  l'étoile la plus brillante à la plus faible. Chaque ligne de `names` vaut
  `[rang dans stars, nom propre]`, pour les étoiles nommées jusqu'à la
  magnitude 3,5. `names_fr` donne les noms français qui diffèrent.
- `constellations.json` : `label` indique où écrire le nom. Le Serpent est
  en deux morceaux, d'où son `label2`. `lines` est une liste de lignes
  brisées.
- `dsos.json` : `id` est la désignation usuelle et `alt` une autre. `size`
  est la plus grande dimension en minutes d'arc, `con` la constellation. Le
  type `pos` est un repère de position (le centre galactique), pas une
  cible. Le type `ast` est ajouté par le script de fabrication pour les
  trois entrées de Messier que la source range sous `pos` alors que ce sont
  de vraies cibles : le nuage d'étoiles M24, l'étoile double M40 et
  l'astérisme M73. Le script ajoute aussi le nom français d'usage de neuf
  objets célèbres pour lesquels la source n'a qu'un nom anglais (les
  Hyades, la galaxie du Tourbillon...).
- `world.json` : `land` est une liste de polygones. Un polygone est une
  liste d'anneaux, le contour d'abord, les trous ensuite. Un anneau est une
  liste de `[longitude, latitude]`.
- `showers.json` : `sol` est la longitude solaire du maximum, pour
  l'équinoxe J2000.0. La fonction `SearchSunLongitude` d'Astronomy Engine
  travaille dans l'écliptique de la date : cherchez `sol + 1.396971 * T`,
  où `T` est le nombre de siècles juliens écoulés depuis J2000. `from`,
  `to` et `max` sont les dates de l'édition 2027.

### Modifications apportées aux sources

- M4 : dans `dsos.bright.json`, son ascension droite est fausse de 162
  degrés. La position de `dsos.6.json`, du même paquet, la remplace.
- Grande Ourse et Petite Ourse : la source les nomme en anglais "Big
  Dipper" et "Little Dipper", qui désignent des astérismes. Les noms
  anglais de l'Union astronomique internationale sont retenus : "Great
  Bear" et "Little Bear".
- La Couronne australe et le Serpent portent leur nom latin officiel. Les
  deux morceaux du Serpent forment une seule constellation.
- Repère du centre galactique : la magnitude et la taille fictives de la
  source sont retirées.
- Le code `sd` de la source (galaxie naine sphéroïdale) est libellé
  "galaxie naine", car la source l'emploie aussi pour le Grand Nuage de
  Magellan.
- Les positions de `dsos.bright.json` sont approchées, à un demi-degré près
  pour les amas les plus étendus : cela suffit pour une carte de repérage.

### Refaire les catalogues

Il vous faut seulement Node.js et npm (testé avec Node.js 22 et 24).
Téléchargez les deux paquets sources dans un dossier de travail :

```sh
mkdir -p /tmp/astro-src/celestial /tmp/astro-src/world
cd /tmp/astro-src
npm pack d3-celestial@0.7.35 world-atlas@2.0.2
tar -xzf d3-celestial-0.7.35.tgz -C celestial
tar -xzf world-atlas-2.0.2.tgz -C world
```

Puis, depuis un dossier qui contient côte à côte `setup/`, `lib/` et
`catalog/`, c'est-à-dire une archive d'Astro fraîchement décompressée (sur un
serveur installé, `setup/` a été rangé dans `/usr/local/share/astro/`, loin
des deux autres : décompressez l'archive dans un dossier de travail, ou
servez-vous des options `--astronomy` et `--out` décrites en tête du script) :

```sh
node setup/tools/build-catalogs.mjs \
    --celestial /tmp/astro-src/celestial/package \
    --world /tmp/astro-src/world/package
```

Le script réécrit `stars.json`, `constellations.json`, `dsos.json` et
`world.json`. Deux exécutions sur les mêmes sources donnent des fichiers
identiques. `showers.json` se modifie à la main.

### Autres fichiers préparés

- `lib/satellite.min.js` : satellite.js 7.2.0 (MIT), onze fonctions
  regroupées avec esbuild 0.28.2, sans le module WebAssembly. La commande
  figure dans `setup/tools/satellite-entry.mjs`. SHA-256 :

  ```text
  eca368d3100a62b7bd839036d02ef3a2572e43a65e9fccc6e51adae26ae5df36
  ```

- `img/moon.jpg` : carte en couleurs de la Lune tirée du "CGI Moon Kit" de
  la NASA (NASA's Scientific Visualization Studio, version de 2019, fichier
  `lroc_color_poles_2k.tif`), réduite à 1024 x 512 pixels. Projection
  cylindrique simple : longitude -180 au bord gauche, 0 au centre, +180 au
  bord droit, nord en haut, est à droite. Vérifiée sur la position de six
  cratères brillants, à un pixel près environ.
