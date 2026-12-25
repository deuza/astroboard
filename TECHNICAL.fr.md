# Astro Board : documentation technique

Le fonctionnement, tous les réglages, le script de collecte, le dépannage et
le développement. Pour installer Astro Board, voyez
[INSTALLATION.fr.md](INSTALLATION.fr.md). Présentation générale :
[README.fr.md](README.fr.md). English version: [TECHNICAL.md](TECHNICAL.md).

## Sommaire

1. [Fonctionnement](#1-fonctionnement)
2. [Arborescence](#2-arborescence)
3. [Configuration : toutes les clés](#3-configuration--toutes-les-clés)
4. [Le script astro-fetch](#4-le-script-astro-fetch)
5. [La page](#5-la-page)
6. [Dépannage](#6-dépannage)
7. [Sécurité et vie privée](#7-sécurité-et-vie-privée)
8. [Développement](#8-développement)
9. [Catalogues](#9-catalogues)

## 1. Fonctionnement

Astro Board est un site statique (HTML, CSS, JavaScript, JSON), sans PHP ni base
de données. Un script lancé par cron rapatrie les données des services publics ;
la page fait tous les calculs d'astronomie dans le navigateur.

```text
services publics --HTTPS--> astro-fetch (cron, www-data) --> data/ --> page --> navigateur
                            lit astro.conf, les fichiers
                            de lieu et les clés,
                            hors de la racine servie
```

- `astro-fetch` est le seul composant installé qui parle à l'extérieur. Il écrit
  dans `data/` des fichiers JSON et des images, chacun avec son heure de collecte.
- La page lit `data/` et calcule le reste avec Astronomy Engine : levers,
  couchers, phases, éclipses, positions.
- Chaque bloc dit de quand datent ses données, sauf les lumières nocturnes, qui
  ne changent pas. Une donnée trop vieille est signalée. Leur provenance est dans
  [CREDITS.md](CREDITS.md).
- Un lieu d'observation = un fichier de configuration = un bouton dans la
  page, à partir de deux lieux. Sans aucun fichier de lieu, le tableau de bord
  se règle sur Paris.

## 2. Arborescence

```text
/var/www/html/astro/             racine servie par Apache
  index.html  css/  js/          la page
  lib/                           Astronomy Engine 2.1.19, satellite.js 7.2.0
  catalog/                       étoiles, constellations, cibles, étoiles filantes,
                                 lieux de la Lune, fond de carte, mots de
                                 l'onglet Apprendre
  img/                           pictogramme, cartes de la Lune et des lumières
                                 nocturnes
  data/                          écrit par astro-fetch
/var/www/api_keys/               hors de la racine servie
  astro.conf                     configuration de l'application
  astro-sites/10-maison.conf     un fichier par lieu d'observation
  nasa.key  space.key  meteofrance.key
/usr/local/bin/astro-fetch       script de collecte
/usr/local/src/astroboard/       clone du dépôt : documentation, essais et exemples
                                 (dont cinq lieux, voir EXAMPLES.fr.md)
/etc/cron.d/astro                planification
```

## 3. Configuration : toutes les clés

Deux sortes de fichiers, au même format : une ligne `CLE=valeur` par réglage.
Rien n'y est exécuté, et une clé inconnue est refusée avec son numéro de
ligne. Les gestes courants (ajouter un lieu, convertir des coordonnées, poser
une clé d'API, décrire son matériel) sont détaillés dans
[INSTALLATION.fr.md](INSTALLATION.fr.md#3-régler-vos-lieux).

### 3.1 L'application : astro.conf

`/var/www/api_keys/astro.conf` porte ce qui vaut pour tous les lieux. Il est
facultatif : sans lui, chaque réglage prend sa valeur par défaut.

| Clé | Rôle | Défaut |
| --- | --- | --- |
| `SITES_DIR` | Dossier des fichiers de lieu | `astro-sites/` à côté de `astro.conf` |
| `WEB_DIR` | Racine du site | `/var/www/html/astro` |
| `LANG_DEFAULT` | Langue au premier affichage : `auto`, `fr` ou `en` | `auto` |
| `DEDICATED_TO` | Dédicace du pied de page, suivie d'un cœur, 60 caractères au plus | vide |
| `SHOW_APOD` | `0` : retire l'onglet de l'image du jour, et rien n'est plus demandé pour lui | `1` |
| `SAT_IDS` | Numéros NORAD des satellites suivis, 10 au plus | `25544 48274 20580` (ISS, Tiangong, Hubble) |
| `KEY_NASA`, `KEY_N2YO`, `KEY_MF` | Chemins des fichiers de clé | dans `/var/www/api_keys/` |

Les unités suivent la langue : métriques en français, impériales en anglais. Le
[guide](INSTALLATION.fr.md#39-personnaliser-la-page) explique le réglage `auto`.

Gardez le nombre de lieux multiplié par le nombre de satellites sous 100 :
N2YO accepte 100 demandes de passages par heure.

### 3.2 Un lieu : astro-sites/NOM.conf

- L'identifiant du lieu est le nom du fichier sans son préfixe numérique ni
  l'extension, en minuscules : `maison` pour `10-maison.conf`. Il nomme le
  dossier de données (`data/sites/maison/`) et sert d'adresse directe :
  `.../astro/?site=maison`.
- Le nom ne contient que des lettres sans accent, des chiffres, des tirets et
  des soulignés, et commence par une lettre ou un chiffre. L'identifiant
  compte 32 caractères au plus. Douze lieux au plus.
- Sans aucun fichier, le tableau de bord se règle sur Paris, pour toujours
  afficher quelque chose.

| Clé | Rôle | Défaut |
| --- | --- | --- |
| `SITE_NAME` | Nom affiché du lieu, 80 caractères au plus | `Paris` |
| `SITE_LABEL` | Texte du bouton et de l'onglet du navigateur, 40 caractères au plus : un prénom, par exemple | vide : le nom du lieu |
| `SITE_LAT`, `SITE_LON` | Position en degrés décimaux. Vides : Paris | vides |
| `SITE_TZ` | Fuseau horaire IANA du lieu | `Europe/Paris` |
| `SITE_ALT` | Altitude en mètres. Vide : lue une fois chez Open-Meteo | vide |
| `REQUEST_ROUND` | Décimales des coordonnées envoyées aux services, de 0 à 2 | `2` |
| `PUBLIC_ROUND` | Décimales de la position publiée dans la page, de 0 à 2 | `2` |
| `MIN_ALT` | Hauteur minimale des cibles, en degrés | `20` |
| `SQM`, `BORTLE` | Fond de ciel du lieu. Vides : magnitude limite de base 6 | vides |
| `EYE_PUPIL` | Pupille de l'œil dans le noir, en mm | `7` |
| `INSTRUMENT` | Un instrument de ce lieu, une ligne chacun (voir [le guide](INSTALLATION.fr.md#38-décrire-votre-matériel)) | aucun : œil nu |
| `WEATHER_MODEL` | Modèle Open-Meteo | `best_match` |
| `METAR_ID` | Code OACI de l'aérodrome. Vide : source éteinte | vide |
| `MF_STATION_TEMP`, `MF_STATION_WIND`, `MF_STATION_VISI` | Stations Météo-France à 8 chiffres. Vides : source éteinte | vides |
| `CLOUD_IMAGE` | `eumetsat` (Europe, Afrique), `goes-east` (Amériques) ou `none` | `none` |

Toutes les heures affichées pour un lieu sont dans son fuseau (`SITE_TZ`),
jamais dans celui du navigateur : deux personnes sur deux continents lisent
la même heure pour le même lieu.

En France, `WEATHER_MODEL=meteofrance_seamless` donne AROME puis ARPEGE ; la
collecte le complète d'elle-même par `best_match` au-delà de leur portée, pour
couvrir sept nuits.

## 4. Le script astro-fetch

### 4.1 Commandes et options

```text
astro-fetch [-c FICHIER] [-s SITE] [-v] COMMANDE [COMMANDE...]
```

| Commande | Effet |
| --- | --- |
| `auto` | Rafraîchit les sources arrivées à échéance (commande du cron) |
| `all` | Rafraîchit toutes les sources actives, sans condition |
| `check` | Vérifie la configuration et l'environnement, sans réseau |
| `status` | Affiche l'état et l'âge de chaque source |
| un nom de source | Rafraîchit cette seule source (`kp`, `forecast`...) |

| Option | Effet |
| --- | --- |
| `-c FICHIER` | Autre fichier `astro.conf` |
| `-s SITE` | Parmi les lieux, ne traite que celui-ci (les sources générales restent traitées) |
| `-v` | Une ligne par source, même hors terminal |
| `-h`, `-V` | Aide, version |

### 4.2 Sources

| Source | Portée | Fournisseur | Fréquence | Clé |
| --- | --- | --- | --- | --- |
| `kp` | générale | NOAA SWPC | 15 min | non |
| `aurora` | générale | NOAA SWPC | 15 min | non |
| `sun` | générale | NASA SDO | 1 h | non |
| `tle` | générale | N2YO | 12 h | oui |
| `neo` | générale | NASA NeoWs | 1 jour | oui |
| `apod` | générale | NASA APOD | 1 h | non |
| `earth` | générale | NASA EPIC | 6 h | non |
| `mars` | générale | NASA, Perseverance | 3 h | non |
| `elevation` | par lieu | Open-Meteo | une fois | non |
| `lights` | par lieu | NASA GIBS | une fois | non |
| `forecast` | par lieu | Open-Meteo | 1 h | non |
| `grid` | par lieu | Open-Meteo | 3 h | non |
| `air` | par lieu | Open-Meteo | 3 h | non |
| `seeing` | par lieu | 7Timer | 3 h | non |
| `meteofrance` | par lieu | Météo-France | 10 min | oui |
| `metar` | par lieu | NOAA AWC | 15 min | non |
| `clouds` | par lieu | EUMETSAT ou NASA GIBS | 15 min | non |
| `passes` | par lieu | N2YO | 6 h | oui |

Les sources générales sont collectées une seule fois, quel que soit le nombre
de lieux. Open-Meteo compte un appel par point demandé : avec la grille de 35
points, un lieu en fait environ 340 par jour, sur les 10 000 de l'accès gratuit.

Les photos de `apod`, `earth` et `mars` ne sont téléchargées que si elles ont
changé : entre deux, seule leur liste est relue. Comptez 3 à 6 Mo par jour pour
la Terre, 0,1 à 3 Mo pour l'image du jour, et 1 Mo environ pour chaque nouvelle
série de photos de Mars. Sur le disque, chaque série remplace la précédente : le
tout tient dans une dizaine de mégaoctets.

### 4.3 Codes de retour

| Code de retour | Sens |
| --- | --- |
| `0` | Tout s'est bien passé, y compris "rien à faire" et "source éteinte" |
| `1` | Au moins une source a échoué : son dernier fichier valide reste en place |
| `2` | Erreur d'usage, de configuration ou d'environnement |
| `3` | Verrou occupé : une autre exécution tournait encore après deux minutes d'attente (commandes lancées à la main ; `auto` seul passe son tour aussitôt, avec le code `0`) |

`status` renvoie toujours `0`, quel que soit l'état des sources : pour être
alerté d'une panne, testez le code de retour de `auto` ou lisez
`data/status.json`.

Les deux minutes d'attente d'une commande lancée à la main se règlent par la
variable d'environnement `ASTRO_LOCK_WAIT`, en secondes (avec
`ASTRO_LOCK_WAIT=0`, elle n'attend pas).

### 4.4 Règles tenues par le script

- écriture atomique : fichier temporaire, puis `mv` dans `data/` ;
- les réponses brutes des services, dont l'une recopie votre clé, passent par
  un dossier privé de `/tmp` effacé à la fin, jamais par `data/` (sauf les
  images, copiées telles quelles) ;
- en cas d'échec (code HTTP autre que 200, JSON invalide, délai dépassé), le
  dernier fichier valide reste en place, et la source est réessayée un quart
  d'heure plus tard (dix minutes pour `meteofrance`) ;
- chaque photo de la Terre et de Mars a son propre nom, et le JSON qui les cite
  est écrit en dernier : la page ne montre jamais une photo avec la légende
  d'une autre ;
- une série de photos s'interrompt au bout d'une minute et reprend un quart
  d'heure plus tard : un service lent ne retarde pas la météo ;
- un verrou empêche deux exécutions simultanées ;
- sous cron, rien n'est dit quand tout va bien. Un échec est noté une fois
  dans le journal système, son rétablissement aussi.

### 4.5 Fichiers produits

```text
data/app.json                  liste des lieux, langue, satellites suivis
data/status.json               état des sources générales
data/kp.json aurora.json sun.json sun.jpg tle.json neo.json
data/apod.json apod.jpg        l'image du jour (ou apod.png, apod.gif)
data/earth.json earth-*.jpg    la Terre, 10 à 22 photos d'une même journée
data/mars.json mars-*.jpg      photos de Mars, et leurs vignettes (mars-*s.jpg)
data/sites/IDENT/site.json     le lieu, position arrondie
data/sites/IDENT/status.json   état des sources du lieu
data/sites/IDENT/*.json        une source par fichier (forecast.json...)
data/sites/IDENT/*.jpg *.png   lumières nocturnes, images des nuages
```

## 5. La page

### 5.1 Comportement

- **Adresse directe** : `?site=IDENT` ouvre un lieu, `#sky` (ou `#moon`,
  `#planets`, `#sats`, `#clouds`, `#space`, `#apod`, `#agenda`, `#site`,
  `#learn`, `#tonight`) ouvre un onglet. Exemple : `.../astro/?site=amie#sats`.
- **Plein écran** : la Lune, la carte du ciel, les vues en 3D, l'image du jour,
  le Soleil, la Terre et les photos de Mars s'ouvrent dans une fenêtre qui
  couvre toute la page (`js/lightbox.js`). La croix ou la touche Échap la
  referme, et le rafraîchissement des données la laisse en place.
- **Dessins en plein écran** : l'image satellite, les lumières nocturnes et tous
  les dessins s'agrandissent aussi. Un appui dessus en ouvre une copie, entière
  et aussi grande que la fenêtre le permet ; un autre appui la referme. Au
  clavier, chaque dessin a son bouton rond, qui ne se montre que lorsqu'il a le
  focus, sauf sur les deux images, où il reste visible ; son nom dit ce qu'il
  agrandit. La copie est une image, prise à l'ouverture : elle ne répond à rien
  et ne bouge plus. Deux exceptions : elle est refaite quand la fenêtre change
  de taille, comme un téléphone que l'on couche, et celle de la carte des
  satellites l'est chaque seconde d'après la carte de la page, qui avance toutes
  les cinq secondes. Dans une fenêtre plus basse que le dessin, la copie
  entière est plus petite que le dessin de la page. Le graphique des hauteurs
  et la frise des nuages servent déjà à choisir une heure : seul leur bouton les
  agrandit. Il se montre dans leur coin au survol de la souris ; sur un écran
  tactile, il ne répond qu'au clavier. Les vignettes des photos de Mars
  choisissent la photo et ne s'agrandissent pas.
- **Cibles** : elles dépendent du matériel du lieu
  ([guide](INSTALLATION.fr.md#38-décrire-votre-matériel)) et viennent de
  `catalog/dsos.json` : 31 objets brillants et le catalogue de Messier. Le tableau
  porte sur ce qui reste de la nuit. Choisissez une heure, avec le curseur ou sur
  le graphique des hauteurs, et il classe ce qui est levé à ce moment ; "Cette
  nuit" ramène la première liste. À une heure donnée, le ciel profond n'est
  proposé que si le Soleil est à 12° au moins sous l'horizon, ou à 6° les nuits où
  il ne descend pas aussi bas. Les planètes le sont à partir de 6°, et Vénus dès
  le coucher du Soleil.
- **Comme dans le ciel** (Lune, Jupiter) : le haut du dessin est le zénith. Quand
  l'astre est sous l'horizon, le dessin est tourné comme il le sera à son prochain
  lever.
- **Vues en 3D** : le Système solaire, les lunes de Jupiter et la Terre, dessinés
  sans aucune bibliothèque (`js/scene3d.js`, `js/orrery.js`, `js/globe.js`). Un
  doigt ou la souris les tourne. En plein écran, ou une fois l'image sélectionnée,
  les flèches du clavier aussi, et `+` et `-` zooment. Le bouton de lecture fait
  défiler le temps : 12 jours par seconde autour du Soleil, 3 heures par seconde
  autour de Jupiter, 12 minutes par seconde pour la Terre. Orbites, axes et côtés
  éclairés sont calculés. Le Soleil et les planètes sont grossis, et les distances
  au Soleil resserrées ; autour de Jupiter, seules les lunes sont grossies. La
  Terre et l'altitude de ses satellites sont à l'échelle.
- **Planètes** : les dessins de la carte "Taille apparente et phase" sont tous à
  la même échelle, en secondes d'arc, y compris la Lune et le Soleil, dont seul le
  haut tient dans la carte. La carte Mars suit l'opposition en cours ou la
  prochaine : elle passe à la suivante 150 jours après la dernière.
- **Heures des événements** : levers, couchers, passages au méridien, phases,
  saisons, éclipses et autres événements du ciel sont donnés à la minute la plus
  proche, comme dans les éphémérides : un lever à 08:42:34 s'annonce à 08:43.
  L'horloge du pied de page, l'heure des images et les passages de satellites
  coupent les secondes, comme une montre.
- **Éclipses de Lune** : une éclipse commencée la veille au soir reste annoncée
  après minuit tant qu'elle n'est pas finie, puis disparaît. Une éclipse par la
  pénombre qui n'effleure que le bord de la Lune, sur moins d'un dixième de son
  diamètre, n'est pas annoncée : rien ne s'en voit.
- **Rapprochements** : l'Agenda annonce la Lune près d'une planète et deux
  planètes proches l'une de l'autre, à moins de 5°, quand les deux astres sont à
  10° de hauteur au moins et le Soleil à 6° sous l'horizon au moins. L'écart est
  celui que l'on voit depuis le lieu, pas depuis le centre de la Terre. Pour la
  Lune, le moment annoncé est celui du plus petit écart, un peu décalé quand les
  astres sont alors plus bas que `MIN_ALT` et que l'écart ne grandit presque
  pas ; pour deux planètes, celui où elles sont le plus haut. Si la Lune cache
  la planète, les heures de disparition et de réapparition sont données. Uranus
  et Neptune n'y figurent que si le lieu a un instrument.
- **Lune en plein écran** : le disque y est peint avec une carte quatre fois
  plus fine, `img/moon-near.jpg`, lue à ce moment-là seulement. Elle ne couvre
  que la face visible, de 100° ouest à 100° est : la libration n'en montre pas
  plus, sauf au ras des pôles, où la page prolonge le bord de la carte.
- **Lieux de la Lune** : ils viennent de `catalog/moon.json`. Un nom ne s'écrit
  que s'il trouve une place libre ; son repère reste, et se touche. Sur un petit
  écran, les lieux secondaires (`"minor": true`) attendent que leur bouton soit
  le seul allumé.
- **Image du jour** : le texte de la NASA arrive en HTML. Le script de collecte
  en fait un texte simple, sans liens ; l'onglet renvoie à la page d'origine
  pour les retrouver. L'image est demandée à 1600 pixels de côté au plus, un
  PNG à 1200.
- **La Terre vue de l'espace** : chaque photo vient avec le point de la Terre
  que le satellite avait en face de lui et sa distance. La page en déduit la
  place de chaque lieu de votre configuration, à quelques pixels près. L'hiver,
  un lieu du nord est tout en haut du disque.
- **La Terre en 3D** : la page assemble les photos d'une même journée en un
  planisphère et l'enroule sur un globe. Le jour, la nuit et les satellites
  suivent l'heure affichée : l'heure présente, ou jusqu'à sept jours avant ou
  après. Chaque satellite suivi à moins de 1000 km d'altitude y est, avec le
  tour d'orbite qu'il vient de finir. Quand le temps défile, la caméra reste
  immobile dans l'espace et la Terre tourne. Les photos, 3 Mo environ en tout,
  ne sont lues qu'à l'ouverture de cette vue. Voyez ce qu'elle [ne peut pas
  montrer](#53-limites-de-la-terre-en-3d).
- **Satellites trop bas** : une orbite ne va pas plus au nord ni plus au sud que
  son inclinaison, 28,5° pour Hubble. Quand un satellite ne peut pas monter à plus
  de 10° depuis un lieu, l'onglet Satellites le dit.
- **Photos de Mars** : la NASA publie toutes les photos brutes du robot, par
  centaines. Le script garde les six plus récentes parmi les vraies vues en
  couleurs, une par direction visée, et écarte celles dont la transmission a
  été coupée, reconnues à leur poids.
- **Pied de page** : dédicace si `DEDICATED_TO` est renseigné, nom et version de
  l'application, heure du lieu. Dessous, une fois rallumées dans `index.html`,
  les mentions des sources, dont la page tient l'année à jour.
- **Apprendre** : 1008 entrées en 29 thèmes, lues dans `catalog/learn.json` :
  les mots qu'emploie la page et ceux qui aident à aller plus loin, chacun
  avec une phrase d'explication. Trois thèmes sont des listes tirées des
  catalogues de la page : les 88 constellations, par leur seul nom, les étoiles
  brillantes et le catalogue de Messier. Chaque entrée renvoie vers son article
  de Wikipédia dans la langue de la page, ou dans l'autre langue quand cet
  article manque ; 12 n'ont pas d'article en français.
  La recherche ignore la casse et les accents ; elle porte sur les noms dans
  les deux langues, l'explication et le titre des articles. Elle attend la fin
  de la frappe, et déplie les thèmes dès qu'elle ne retient plus que 150
  entrées au plus. Les boutons "Mots de l'onglet" ne gardent que les thèmes
  rattachés à un onglet de la page. Quatre
  portails de Wikipédia ouvrent l'onglet. Il ne lit rien ailleurs que sur
  votre serveur : il n'affiche que des liens.
- **Liens externes** : ceux de l'onglet Apprendre, vers Wikipédia, celui de
  l'onglet APOD, vers la page d'origine de l'image, et, une fois les mentions
  rallumées, ceux d'Open-Meteo et de sa licence. Ils s'ouvrent dans un nouvel
  onglet du navigateur, sans dire au site d'arrivée d'où vient le visiteur.
  Rien ne les suit sans un geste de sa part.

La page se rafraîchit toute seule toutes les cinq minutes. Elle vise les
navigateurs récents (Firefox, Chrome, Safari 15.4 ou plus) et a été essayée
avec Chrome, Firefox et WebKit (le moteur de Safari), en largeur d'ordinateur
et de téléphone.

### 5.2 Formules

Levers, couchers, crépuscules, phases, éclipses, positions et libration viennent
d'Astronomy Engine, les traces de satellites du modèle SGP4 (satellite.js). Les
phases de la Lune sont ensuite affinées : la bibliothèque compare les longitudes
de la Lune et du Soleil sans le trajet de la lumière, ce qui retarde chaque
phase de 40 secondes environ, et la page reprend la recherche avec les
longitudes apparentes, celles des almanachs. Le
reste se calcule comme suit. Dans tout ce chapitre, un terme sort toujours borné
entre 0 et 1, et `log10` est le logarithme décimal. Les références sont dans
[CREDITS.md](CREDITS.md#methods-and-reference-values).

**Note d'une heure**, de 0 à 100. Les nuages multiplient tout le reste : un ciel
couvert ne peut pas obtenir une bonne note.

```text
note = 100 × c × (0,40 + 0,60 × q)
q    = (0,20 h + 0,15 u + 0,10 v + 0,10 s + 0,10 r) / 0,65
```

| Terme | Vaut 0 | Vaut 1 |
| --- | --- | --- |
| `c`, ciel dégagé | 100 % de nuages | aucun nuage |
| `h`, absence de nuages hauts | 100 % de nuages hauts | aucun |
| `u`, air sec | humidité de 100 % | humidité nulle |
| `v`, vent faible | 30 km/h et plus | vent nul |
| `s`, visibilité | nulle | 20 km et plus |
| `r`, écart entre température et point de rosée | 0 °C | 10 °C et plus |

Une valeur inconnue compte pour 0,5 (pour `h`, elle prend celle de `c`).
Verdicts : excellent à partir de 70, correct à partir de 50, médiocre à partir
de 30, mauvais en dessous.

**Note d'une nuit** :

- planètes et Lune : moyenne des trois meilleures heures de suite, le Soleil
  étant à plus de 6° sous l'horizon, multipliée par 1, 0,85 ou 0,65 selon le
  seeing (bon, moyen ou inconnu, mauvais) ;
- ciel profond : seulement les heures où le Soleil est à plus de 18° sous
  l'horizon. La note de chacune est multipliée par 1, 0,9 ou 0,75 selon la
  transparence (bonne, moyenne ou inconnue, mauvaise), puis par
  `1 - 0,75 × f × a / 20`, où `f` est la fraction éclairée de la Lune et `a` sa
  hauteur en degrés, comptée de 0 à 20. Vient ensuite la moyenne des trois
  meilleures heures de suite ;
- meilleur créneau : la plus longue suite d'heures notées 50 ou plus.

**Conditions** :

| Niveau | Bon | Moyen | Mauvais |
| --- | --- | --- | --- |
| Seeing (turbulence), indice 7Timer | 1 à 3 (moins de 1″) | 4 et 5 | 6 à 8 |
| Seeing, vent à 250 hPa, à défaut d'indice | 5 à 25 m/s | 25 à 35 m/s | plus de 35, ou moins de 5 |
| Transparence, indice 7Timer | 1 à 3 | 4 et 5 | 6 à 8 |
| Transparence, épaisseur optique des aérosols | moins de 0,15 | moins de 0,35 | au-delà |
| Transparence, poussières | moins de 50 µg/m³ | moins de 150 µg/m³ | au-delà |
| Buée, écart entre température et point de rosée | 3 °C et plus | 1 °C et plus | moins |

Pour la transparence, le plus défavorable des trois l'emporte, et une humidité
de 92 % ou plus fait perdre un niveau.

**Magnitude limite**, à l'œil nu puis avec un instrument :

```text
m  = 7,93 - 5 log10(10^(4,316 - SQM / 5) + 1) + 5 log10(P / 7)
mi = m + 5 log10(G × min(D / G, P) / P)
```

`P` est la pupille de l'œil (`EYE_PUPIL`) et `D` le diamètre de l'instrument, en
mm, `G` son grossissement. Sans `SQM`, `m` part de 6. Un capteur prend la
magnitude annoncée par son fabricant ou, à défaut, `m + 5 log10(D / P)`.

**Note d'une cible**, de 0 à 100 :

```text
note = 100 × (0,35 éclat + 0,30 hauteur + 0,20 Lune + 0,15 taille)
```

- éclat : `(min(mi, 11,5) - magnitude) / 6`. À l'œil, nu ou derrière un
  oculaire, un objet étendu compte pour plus faible : on ajoute
  `0,5 log2(taille / 10′)` à sa magnitude au-delà de 10′ ;
- hauteur : `(h - MIN_ALT) / (70° - MIN_ALT)`, `h` étant la plus grande hauteur
  pendant que le Soleil est à 6° au moins sous l'horizon. Pour le ciel profond,
  c'est 18°, à défaut 12° les nuits qui ne sont jamais noires, à défaut 6°. Si
  vous avez choisi une heure, `h` est la hauteur à cette heure ;
- Lune : `1 - f × a / 20 × (90° - e) / 90°`, `e` étant l'écart à la Lune. Pour
  une planète, 8° remplacent 90°. Un objet du ciel profond est écarté à moins de
  `5° + 25° × f` de la Lune levée ;
- taille : 1, mais 0,5 si l'objet dépasse du champ, 0,6 si sa taille grossie
  reste sous 30′, 0,8 si sa taille est inconnue.

**Diamètre apparent** d'une planète ou du Soleil, de rayon `R` à la distance
`d` :
`2 asin(R / d)`.

**Inclinaison d'un dessin** : un astre de déclinaison `δ`, à l'angle horaire `H`,
vu d'un lieu de latitude `φ`, montre son nord céleste à un angle `q` du zénith :
`tan q = sin H / (tan φ cos δ - sin δ cos H)`. Une fois l'astre passé au plus
haut, `q` est positif : le nord penche vers la droite.

**Système solaire, à plat et en 3D** : à `d` UA du Soleil, une planète est
dessinée à `24 + 57,1 log10(d / 0,387)` unités du centre. En 3D, `d` est sa
distance à la date montrée ; à plat, sa distance moyenne, ce qui met Mercure à 24
et Neptune à 132. La direction est gardée.

**Géocroiseurs** : magnitude estimée au plus près `V = H + 5 log10(r × Δ)`, avec
`r = 1` UA et `Δ` la distance à la Terre en UA. La phase est ignorée :
l'estimation est optimiste.

**Oppositions et conjonctions** : l'instant où la planète, vue du centre de la
Terre, est à 180° (opposition) ou 0° (conjonction) du Soleil en longitude
écliptique apparente. C'est la règle des almanachs.

**La Terre vue de l'espace** : place d'un lieu de latitude `φ` et de longitude
`λ` sur le disque, le satellite faisant face au point `φ0`, `λ0` :

```text
x = cos φ sin(λ - λ0)
y = cos φ0 sin φ - sin φ0 cos φ cos(λ - λ0)
z = sin φ0 sin φ + cos φ0 cos φ cos(λ - λ0)
```

`x` va vers l'est et `y` vers le nord, en rayons du disque ; le lieu est marqué
si `z` dépasse 0,03, car il se perd au ras du bord. Le rayon du disque vaut
`asin(6378 km / distance)`, à 1734 pixels par degré.

**La Terre en 3D** : le planisphère mesure 2048 x 1024 points, un tous les
0,176°. Avec `x`, `y` et `z` comme ci-dessus, et `d` la distance du satellite en
rayons terrestres, chaque point se lit dans une photo de 1080 x 1080 pixels à :

```text
colonne = 539,5 + k x
ligne   = 539,5 - k y        k = 1734 × (180 / π) / (d - z)
```

- Chaque point vient de deux photos, celle dont le centre est juste à l'ouest et
  celle dont le centre est juste à l'est. L'une cède la place à l'autre sur la
  moitié centrale de l'écart entre leurs centres. Chacune compte pour
  `s((z - 0,07) / 0,22)`, avec `s(t) = t² (3 - 2t)` : rien si, vue de ce point, la
  caméra est à moins de 4° au-dessus de l'horizon ; tout à partir de 17°. Ce qui
  manque vient de la carte des lumières nocturnes.
- Là où la hauteur du Soleil est `h`, le jour compte pour
  `s((sin h + 0,12) / 0,24)` : c'est la nuit au-dessous de -7°, le plein jour
  au-dessus de 7°.
- Le Soleil est au zénith à la latitude égale à sa déclinaison, et à la longitude
  égale à son ascension droite moins le temps sidéral de Greenwich.

**Plus grande hauteur d'un satellite** vu de la latitude `φ`, pour une orbite
d'inclinaison `i` dont le point le plus haut est à l'altitude `H` :

```text
tan h = (cos g - 6378 / (6378 + H)) / sin g        g = |φ| - min(i, 180° - i)
```

Si `g` est négatif ou nul, le satellite peut passer au zénith.

### 5.3 Limites de la Terre en 3D

- **Les nuages ne sont pas ceux du moment.** La NASA publie les photos avec deux
  ou trois jours de délai, et le globe porte les nuages de ce jour-là, quelle
  que soit l'heure affichée. Seuls le jour, la nuit et les satellites suivent
  l'heure.
- **Le globe n'est pas complet.** La caméra reste du côté éclairé : les
  alentours du pôle qui penche à l'opposé du Soleil ne sont jamais
  photographiés. Le 21 décembre 2026, les photos montraient 92 % du globe,
  jusqu'à 57° nord. Vers les équinoxes, elles le montrent presque en entier ; en
  juin, c'est le sud qui manque. Une carte des lumières nocturnes comble le
  vide ; là où il fait jour, ses lumières s'éteignent et une brume la couvre.
- **Le bord est flou.** Les 13 derniers degrés avant cette limite, de 44° à 57°
  nord le 21 décembre, sont vus en biais, à travers beaucoup d'air : la photo
  s'y efface peu à peu. En hiver, une bonne partie de l'Europe est dans cette
  bande.
- **Les photos ne sont pas prises au même moment.** Sur le globe, deux heures
  environ séparent deux photos voisines, en toute saison : l'été, la page en
  prend une sur deux. Les nuages ont bougé entre-temps, et là où deux photos se
  rejoignent, certains paraissent doubles.
- **Les détails s'arrêtent à 20 km environ**, la taille d'un point du
  planisphère à l'équateur.
- **La nuit ne change jamais.** Les lumières sont celles d'une carte de la NASA
  faite d'images de 2016, sans nuages.
- **Les couleurs sont retouchées** : la page renforce un peu le contraste des
  photos, et les assombrit vers la limite entre le jour et la nuit, car chaque
  endroit y a été photographié vers midi.

## 6. Dépannage

Trois commandes disent presque tout :

```sh
runuser -u www-data -- astro-fetch check
runuser -u www-data -- astro-fetch status
journalctl -t astro-fetch --since today
```

Les deux premières sont montrées dans le guide
([2.4](INSTALLATION.fr.md#24-vérifier-la-configuration),
[2.7](INSTALLATION.fr.md#27-planifier-la-collecte)). Le journal reste vide tant
que tout va bien ; une panne s'y lit
`paris/metar : echec (HTTP 429), dernier fichier valide conserve`, et son
retour `paris/metar : retabli`.

| Symptôme | Cause probable | Que faire |
| --- | --- | --- |
| `astro-fetch: ne se lance pas sous root` | Lancé sous root | Préfixez par `runuser -u www-data --` |
| `conf: 10-maison.conf : ligne 12 : cle inconnue "..."` | Faute de frappe, ou réglage disparu du projet ([journal](CHANGELOG.md)) | Corrigez ou effacez la ligne indiquée, relancez `check` |
| `site inconnu : X (sites connus : ...)` | Mauvais identifiant après `-s` | Reprenez un identifiant de la liste |
| `ECHEC    HTTP 429` | Le service limite les appels (adresse partagée, rafale) | Rien : nouvel essai automatique dans un quart d'heure |
| `ECHEC    delai depasse` ou `reseau` | Service lent ou injoignable | Idem. Si cela dure, testez `curl -I https://api.open-meteo.com` |
| `ECHEC    HTTP 401` ou `403` sur `neo` ou `meteofrance` | Clé fausse ou expirée | Vérifiez le fichier de clé, voyez [son échéance](INSTALLATION.fr.md#36-échéance-de-la-clé-météo-france) |
| `ECHEC    erreur signalee par le service` sur `tle` ou `passes` | N2YO a refusé la demande, le plus souvent pour une clé fausse | Vérifiez `space.key` |
| `ECHEC    image invalide`, `reponse vide` ou `format inattendu` | Le service a renvoyé autre chose que ce qui était attendu | Rien : nouvel essai automatique. Si cela dure plusieurs jours, il a sans doute changé |
| `ok       partiel` | Une partie manquait (une photo, une station, une image) | Rien : elle est redemandée au passage suivant |
| `eteinte  cle absente` | Fichier de clé manquant ou illisible par `www-data` | Créez-le, droits `640`, groupe `www-data` |
| `ECHEC    cle mal formee` | Le fichier de clé contient autre chose que la clé, des guillemets par exemple | N'y laissez que la clé, sur une ligne |
| `eteinte  aucune station Meteo-France pour ce site` | Aucune clé `MF_STATION_...` renseignée | Rien hors de France ; sinon, voyez [le guide](INSTALLATION.fr.md#37-trouver-vos-identifiants) |
| `eteinte  aucun aerodrome METAR pour ce site` | `METAR_ID` vide | Renseignez-le, ou laissez éteint |
| `INSTRUMENT, forme attendue : ...` | Ligne de matériel mal écrite | Corrigez la ligne indiquée, voyez [le guide](INSTALLATION.fr.md#38-décrire-votre-matériel) |
| La page dit que les données sont introuvables | `data/app.json` absent | Lancez `astro-fetch -v all`, vérifiez les droits de `data/` |
| `site X : dossier de donnees non inscriptible` | Droits changés dans `data/sites/` | `chown -R www-data:www-data /var/www/html/astro/data` |
| `ECHEC    collecte interrompue` dans `status` | Exécution arrêtée en pleine requête (arrêt du serveur) | Rien : nouvel essai automatique dans un quart d'heure |
| Une valeur est marquée "périmé" | La dernière collecte réussie est trop ancienne | `astro-fetch status`, puis le journal |
| Le bouton d'un nouveau lieu n'apparaît pas | Nom de fichier qui ne finit pas par `.conf` (ignoré sans message), ou collecte pas encore passée | `check` liste les lieux reconnus ; lancez `auto` |
| `verrou occupe` (code 3) | Une autre collecte est en cours | La commande a déjà attendu deux minutes : relancez-la un peu plus tard |
| `une collecte est deja en cours` après `auto` | Le cron tournait à cet instant | Relancez la commande une minute plus tard |
| Rien ne se met à jour | Cron inactif ou fichier ignoré | `systemctl status cron` ; le nom dans `/etc/cron.d` ne doit pas contenir de point |

Avant de demander de l'aide, relevez la sortie de `check`, celle de `status`
et les lignes du journal : elles ne contiennent ni clé ni coordonnées.

Attention au mode trace du shell (`sh -x astro-fetch ...`) : il afficherait
les adresses appelées, donc les clés et la position. Ne publiez jamais une
telle trace.

## 7. Sécurité et vie privée

- Le navigateur ne contacte que votre serveur. La page porte une politique de
  sécurité (CSP) qui interdit toute autre destination. L'extrait Apache et
  l'exemple nginx la répètent dans un en-tête, à côté de `Permissions-Policy` et
  de quelques autres
  ([guide](INSTALLATION.fr.md#4-durcir-le-serveur-web-facultatif)) : modifiez
  les trois ensemble. Les essais hors ligne contrôlent que les deux
  fichiers envoient les mêmes en-têtes.
- Les liens vers Wikipédia (onglet Apprendre) et vers la NASA (onglet APOD) ne
  partent que si le visiteur les suit. Le site d'arrivée voit alors son adresse
  IP, comme pour toute visite, mais pas l'adresse de votre page : elle demande
  `no-referrer`, et chaque lien porte `rel="noopener noreferrer"`.
- Sur un serveur installé, seul `astro-fetch` parle aux services externes, et
  ne leur envoie que des coordonnées arrondies
  ([guide](INSTALLATION.fr.md#34-flouter-la-position)). Dans le dépôt, un outil
  de développement interroge Wikipédia quand vous le lancez : il n'envoie que
  des titres d'articles et le contact que vous lui donnez
  ([9.5](#95-les-liens-de-longlet-apprendre)).
- La position précise et les clés restent dans `/var/www/api_keys/`, hors de
  la racine servie.
- `data/` contient la position arrondie et ce que la page montre de chaque
  lieu : son nom, le texte de son bouton, son fuseau, son altitude, son fond
  de ciel, son matériel, l'aérodrome du METAR et les stations Météo-France
  choisies (identifiant, nom et position de chaque station). S'y ajoutent la
  dédicace et les données reçues, débarrassées de tout ce qui recopie une
  clé.
- Flouter la position ne masque pas ces éléments : voyez
  [le guide](INSTALLATION.fr.md#34-flouter-la-position).
- Aucune donnée externe n'est injectée dans la page sous forme de HTML.
- Si plusieurs lieux sont publiés, chaque visiteur les voit tous. Si cela vous
  gêne, demandez un mot de passe
  ([guide](INSTALLATION.fr.md#42-demander-un-mot-de-passe)) ou floutez les
  positions.
- À part l'image du jour, la page ne nomme aucune de ses sources de données.
  Si elle est ouverte au public, certaines demandent une mention visible : ces
  mentions sont prêtes dans `index.html`, dans deux commentaires, et
  [CREDITS.md](CREDITS.md#if-your-page-is-open-to-the-public) donne la commande
  qui les affiche. L'onglet Apprendre nomme Wikipédia, vers qui il renvoie, sans
  rien en recopier.
- Dans un clone du dépôt servi tel quel, `data/` se remplit à côté du code : le
  fichier `.gitignore` du projet le garde hors de vos commits, avec la position
  arrondie de vos lieux.

## 8. Développement

```text
index.html                 structure, politique de sécurité
css/astro.css              thème sombre, mode nuit, composants communs
css/tab-NOM.css            une feuille par onglet
js/app.js                  socle : lieux, onglets, pied de page, contexte
js/i18n.js                 langues, unités, formats de date
js/store.js                lecture de data/, âge et péremption
js/sky.js  js/quality.js   calculs communs : nuits, Lune, note du ciel
js/mars.js                 Mars : opposition, taille, boucle, saison
js/near.js                 rapprochements et occultations par la Lune
js/sat.js                  satellites (SGP4 par satellite.js)
js/earth.js                la Terre vue de l'espace, place des lieux
js/rover.js                photos de Mars
js/lightbox.js             plein écran
js/scene3d.js              vues en 3D : caméra, dessin, commandes
js/orrery.js               vues en 3D : le Système solaire, les lunes de Jupiter
js/globe.js                vues en 3D : la Terre, ses lieux et ses satellites
js/dom.js                  construction des nœuds, sans innerHTML
js/theme.js                mode nuit posé avant le premier affichage
js/tab-NOM.js              un module par onglet, chargé à la demande
setup/astro-fetch          script de collecte (sh POSIX)
setup/tests/               essais hors ligne : faux curl, jeux d'essai
setup/tools/               outils de développement
setup/tools/learn-links    contrôle des liens de l'onglet Apprendre (sh POSIX)
img/screenshots/           captures d'écran de la documentation (hors des archives)
```

Contrôles utilisés avant livraison :

```sh
sh setup/tests/run-tests.sh
shellcheck setup/astro-fetch setup/tools/learn-links setup/tests/run-tests.sh
eslint --config setup/tools/eslint.config.mjs js setup/tools
mdl -s setup/tools/mdl-style.rb *.md catalog/README.md img/screenshots/*.md
node setup/tools/build-catalogs.mjs --celestial DOSSIER --world DOSSIER
```

La première finit par `# 595 controles, 0 echec(s)` ; lancez-la sous un
utilisateur ordinaire, elle refuse root. `shellcheck`, `eslint` et `mdl` (le
contrôle du Markdown) n'affichent rien. La dernière est montrée en
[9.3](#93-refaire-les-catalogues).

- La page a un paramètre d'essai : `?now=2026-12-24T21:00:00Z` fige le départ
  de son horloge à cet instant.
- Ajouter un onglet : un module `js/tab-NOM.js` qui exporte `strings`
  (textes français et anglais), `css` et `render(root, ctx)`, son nom dans la
  liste `TABS` de `js/app.js`, et son titre (`tab.NOM`) dans les deux langues de
  `js/i18n.js`.
- Rendre un dessin agrandissable : posez dans la page, à sa place,
  `zoomable(dessin, clé, { title })` de `js/lightbox.js`. La clé distingue les
  boutons d'un même onglet ; `name` nomme le bouton quand deux dessins ont le
  même titre, `note` ajoute un texte à la légende, `label` nomme
  la fenêtre pour les lecteurs d'écran, `busy` laisse au dessin ses propres
  appuis, `photo` garde le bouton visible et ouvre sur fond noir, `live: 1000`
  refait la copie chaque seconde.

La version qu'affiche la page vient de l'étiquette Git. `js/app.js` porte un
texte que Git remplace quand il fabrique une archive (`git archive` de Git 2.35
ou plus récent, ou celles
de GitHub), grâce au fichier `.gitattributes` : `v1.0.0` donne "1.0.0", et trois
commits plus tard "1.0.0-3-g" suivi du début de l'empreinte. Sans étiquette, ou
dans un simple clone, la page n'affiche aucun numéro. Celle du script se change
à la main, dans `setup/astro-fetch` (`VERSION`).

Après une modification dans `js/`, `css/`, `catalog/` ou `lib/`, ou de
l'icône, changez le jeton de cache que portent `index.html` et les imports.
Sans cela, un navigateur peut garder d'anciens fichiers pendant des heures,
même après Ctrl+F5 :

```sh
sed -i 's/?v=1\.0\.0-13/?v=1.0.0-14/g' index.html js/*.js
```

Cette commande n'affiche rien.

## 9. Catalogues

Données de référence du dossier `catalog/`, lues par la page sur votre propre
serveur. Leur origine et leurs licences sont dans
[CREDITS.md](CREDITS.md#software-and-data-shipped-with-the-page) ; les deux
fichiers `LICENSE-*.txt` doivent les accompagner.

### 9.1 Contenu et formats

| Fichier | Contenu |
| --- | --- |
| `stars.json` | 5044 étoiles jusqu'à la magnitude 6, dont 215 portent un nom propre |
| `constellations.json` | 88 constellations : noms latin, français et anglais, place du nom, tracés |
| `dsos.json` | 132 objets du ciel profond : 32 objets brillants (`set` vaut `bright`), puis les 100 objets de Messier qui n'en font pas partie (`messier`) |
| `world.json` | Contour des terres au 1:110 000 000 |
| `showers.json` | 18 pluies d'étoiles filantes |
| `moon.json` | 35 lieux de la face visible de la Lune : 12 mers, 11 cratères, une chaîne de montagnes, 11 atterrissages |
| `learn.json` | 1008 entrées de l'onglet Apprendre, en 29 thèmes, et 4 portails : noms français et anglais, explication, titres des articles de Wikipédia |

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
  l'astérisme M73. Le script corrige aussi quelques noms d'usage : un nom
  français quand la source n'en a pas (les Hyades, la galaxie du
  Tourbillon...), un nom plus connu (Double Cluster, Beehive Cluster), et
  aucun quand la source donne le surnom d'un autre objet.
- `world.json` : `land` est une liste de polygones. Un polygone est une
  liste d'anneaux, le contour d'abord, les trous ensuite. Un anneau est une
  liste de `[longitude, latitude]`.
- `showers.json` : `sol` est la longitude solaire du maximum, pour
  l'équinoxe J2000.0. La fonction `SearchSunLongitude` d'Astronomy Engine
  travaille dans l'écliptique de la date : cherchez `sol + 1.396971 * T`,
  où `T` est le nombre de siècles juliens écoulés depuis J2000. `from`,
  `to` et `max` sont les dates de l'édition 2027.
- `moon.json` : `lat` et `lon` sont en degrés, positifs au nord et à l'est,
  l'est étant le côté de la mer des Crises. `kind` vaut `sea` (mer), `crater`
  (cratère), `range` (montagnes) ou `landing` (atterrissage). `km` est la taille
  de la formation. Un atterrissage porte à la place une `date`, en temps
  universel, et `impact` si l'engin devait s'écraser. `la` est le nom latin,
  `text_fr` et `text_en` la phrase affichée quand on touche le lieu. `minor`
  écarte le lieu d'un petit écran tant que plusieurs sortes de lieux y sont
  montrées. Les noms trouvent leur place dans cet ordre : le lieu touché,
  Apollo 11, Tycho et Copernic, les montagnes, les mers, puis le reste, chaque
  groupe dans l'ordre du fichier. La NASA donne les positions de Luna 2 et de
  Luna 9 comme approchées. Pour ajouter un lieu, ajoutez sa ligne.
- `learn.json` : voyez [9.5](#95-les-liens-de-longlet-apprendre).

### 9.2 Modifications apportées aux sources

- M4 : dans `dsos.bright.json`, son ascension droite est fausse de 162
  degrés. La position de `dsos.6.json`, du même paquet, la remplace.
- M102 : la source la range parmi les galaxies spirales. C'est une galaxie
  lenticulaire, vue par la tranche.
- Objets de Messier : huit noms français sont ceux de l'usage (nébuleuse de la
  Lagune, nébuleuse Trifide, nébuleuse de l'Haltère, nébuleuse du Hibou...) au
  lieu d'une traduction mot à mot. Vingt-quatre surnoms anglais rares n'ont
  plus de traduction française : la page française ne montre alors que le
  numéro. M65, M66 et M84 perdent le nom du groupe de galaxies auquel elles
  appartiennent, et M73 une description qui n'était pas un nom.
- Étoiles : "Schedar" suit l'orthographe de l'Union astronomique
  internationale. "Alnair", que la source donne à deux étoiles, ne reste qu'à
  la plus brillante, Alpha Gruis. "Régulus" prend son accent en français.
- Constellations : quatre noms anglais sont précisés (Engraving Tool, Drawing
  Compass, Mariner's Compass, Southern Cross), car la source donnait "Compass"
  à deux constellations. Onze noms français sont corrigés : "Éridan" retrouve
  son accent, et l'adjectif perd sa majuscule (Couronne boréale, Poisson
  austral...). Les espaces fines de la source deviennent des espaces
  ordinaires.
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
- Les positions de `dsos.bright.json` sont approchées, à trois quarts de degré
  près pour les amas les plus étendus : cela suffit pour une carte de repérage.

### 9.3 Refaire les catalogues

Il vous faut seulement Node.js et npm (testé avec Node.js 22 et 24).
Téléchargez les deux paquets sources dans un dossier de travail :

```sh
mkdir -p /tmp/astro-src/celestial /tmp/astro-src/world
cd /tmp/astro-src
npm pack d3-celestial@0.7.35 world-atlas@2.0.2
tar -xzf d3-celestial-0.7.35.tgz -C celestial
tar -xzf world-atlas-2.0.2.tgz -C world
```

Sortie attendue de `npm pack`, hors de ses lignes `npm notice` (`tar`
n'affiche rien) :

```text
d3-celestial-0.7.35.tgz
world-atlas-2.0.2.tgz
```

Puis, depuis un clone du dépôt :

```sh
node setup/tools/build-catalogs.mjs \
    --celestial /tmp/astro-src/celestial/package \
    --world /tmp/astro-src/world/package
```

Sortie attendue, suivie d'une ligne de comptes (5044 étoiles dont 215 nommées,
88 constellations, 132 objets) :

```text
stars.json            144229 octets
constellations.json    23626 octets
dsos.json              21823 octets
  position corrigee : NGC 6121 : [83.82,-26.533] remplace par [-114.1032,-26.52575]
world.json             76540 octets
```

Le script réécrit `stars.json`, `constellations.json`, `dsos.json` et
`world.json`. Deux exécutions sur les mêmes sources donnent des fichiers
identiques. `showers.json`, `moon.json` et `learn.json` se modifient à la main.

### 9.4 Autres fichiers préparés

- `lib/satellite.min.js` : dix fonctions de satellite.js, regroupées avec
  esbuild 0.28.2, sans le module WebAssembly. La commande figure dans
  `setup/tools/satellite-entry.mjs`. SHA-256 :

  ```text
  27f4dadff5f21da8dc138354d265d79060be24f790c0655e23f0ebe2b8ca2cd3
  ```

- `img/moon.jpg` : la Lune entière, 1024 x 512 pixels, en projection cylindrique
  simple : longitude -180 au bord gauche, 0 au centre, +180 au bord droit, le
  nord en haut, l'est à droite. Vérifiée sur la position de six cratères
  brillants, à un pixel près environ.
- `img/moon-near.jpg` : la face visible seule, pour le plein écran. Découpée
  dans la même carte en 4096 x 2048 pixels : 2276 colonnes après les 910
  premières, soit 100,02 degrés de part et d'autre de la longitude 0. Elle tombe
  sur la première carte à un quart de ses pixels près.
- `img/earth-night.jpg` : les lumières nocturnes, 2048 x 1024 pixels, dans la
  même projection. Elle vient de la couche `VIIRS_Black_Marble` de GIBS,
  demandée en 4096 x 2048 pixels, puis réduite de moitié en gardant les petites
  villes visibles. Le sol est teinté en bleu ardoise ; les lumières vont de l'or
  au blanc.

### 9.5 Les liens de l'onglet Apprendre

`catalog/learn.json` se modifie à la main, une ligne par entrée :

```json
{ "fr": "Parsec", "en": "Parsec", "gfr": "...", "gen": "...", "wfr": "Parsec", "wen": "Parsec" }
```

- `fr` et `en` sont le nom affiché dans chaque langue, `gfr` et `gen` la phrase
  d'explication, qu'une liste peut omettre. `wfr` et `wen` sont le titre exact
  de l'article dans la
  Wikipédia en français et dans celle en anglais, tel qu'il s'affiche en haut de
  l'article, espaces, accents et majuscules compris. L'un des deux titres peut
  manquer.
- Un titre n'est pas une adresse : la page fabrique elle-même l'adresse, toujours
  sur `fr.wikipedia.org` ou `en.wikipedia.org`.
- Un thème porte un identifiant (`id`), son nom (`fr`, `en`), sa présentation
  (`ifr`, `ien`) et les onglets de la page auxquels il se rattache (`tabs`).
  `kind` vaut `terms` pour des mots expliqués, `list` pour une liste serrée.
- `portals` donne les portails proposés en tête de l'onglet, et `checked` la
  date du dernier contrôle des liens, que l'onglet affiche.
- Les textes sont ceux d'Astro Board : rien n'est recopié de Wikipédia.

Un article peut être renommé ou supprimé. Après une modification, et de temps
en temps, contrôlez les titres depuis un clone du dépôt. Il faut `curl` et
`jq` :

```sh
sh setup/tools/learn-links -c vous@example.org catalog/learn.json
```

`-c` donne le contact que Wikipédia demande à tout programme qui l'interroge ;
la variable d'environnement `LEARN_CONTACT` fait de même. `-n` fixe le nombre
de titres par requête, de 1 à 50 (50 par défaut).

Sortie attendue (une minute environ) :

```text
bilan : 976 titre(s) en francais, 989 en anglais, 40 requete(s), 0 anomalie(s)
```

L'outil demande à Wikipédia, par paquets de 50 titres, si chaque article existe
sous ce titre. Chaque anomalie tient sur une ligne avant le bilan : sa nature,
la langue et le titre.

| Nature | Ce qu'elle signifie | Que faire |
| --- | --- | --- |
| `absent` | l'article n'existe pas, ou plus, sous ce titre | chercher son nouveau titre, ou retirer le titre |
| `redirige` | le titre renvoie vers un autre article, donné après `->` | vérifier que c'est bien le même sujet, puis écrire le nouveau titre |
| `homonymie` | le titre mène à une page d'homonymie | écrire le titre de l'article voulu |
| `normalise` | Wikipédia écrit ce titre autrement, donné après `->` | recopier cette écriture |
| `invalide` | Wikipédia refuse ce titre | corriger la faute de frappe |
| `oublie` | Wikipédia n'a rien répondu pour ce titre | relancer l'outil |

Le code de retour vaut 0 sans anomalie, 1 avec, et 2 si le contrôle n'a pas pu
se faire. Une fois le catalogue corrigé, mettez `checked` à la date du jour et
changez le jeton de cache ([8](#8-développement)).

Wikipédia demande à tout programme de se présenter et de donner un moyen de
joindre la personne qui le lance : c'est le rôle de l'option `-c`, qui attend
une adresse de courriel ou celle d'un site. Ce contact part dans l'en-tête
`User-Agent` de chaque requête, avec l'adresse du projet, et nulle part ailleurs.
L'outil suit les autres règles publiées : une requête à la fois, une seconde de
pause entre deux requêtes, des réponses compressées, et l'attente que Wikipédia
demande quand elle répond par un code 429 ou 503. Ces règles sont sur les pages
[User-Agent Policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy),
[Rate limits](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits) et
[API:Etiquette](https://www.mediawiki.org/wiki/API:Etiquette) de Wikimedia.
