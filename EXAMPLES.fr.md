# Lieux d'exemple

Astro Board est livré avec cinq lieux d'exemple. Le guide d'installation les met
en place : le tableau de bord marche ainsi dès la première collecte, avant que
vous ayez écrit le moindre réglage. Cette page dit ce que chacun est là pour
montrer, d'où viennent ses réglages, et comment mettre vos propres lieux à leur
place.

Présentation générale : [README.fr.md](README.fr.md). Installation :
[INSTALLATION.fr.md](INSTALLATION.fr.md). English version:
[EXAMPLES.md](EXAMPLES.md).

## Sommaire

1. [Les cinq lieux d'un coup d'œil](#1-les-cinq-lieux-dun-coup-dœil)
2. [Lieu par lieu](#2-lieu-par-lieu)
3. [Le matériel](#3-le-matériel)
4. [Vos propres lieux](#4-vos-propres-lieux)
5. [D'où viennent les valeurs](#5-doù-viennent-les-valeurs)

## 1. Les cinq lieux d'un coup d'œil

Les fichiers sont dans `setup/astro-sites.example/`. Les quatre premiers vont du
ciel le plus éclairé au plus noir ; le cinquième est un lieu à part. Tous sont
des lieux publics : aucun n'est le domicile de quelqu'un.

| Bouton | Fichier | Ciel | Œil nu | Ce qu'il montre |
| --- | --- | --- | --- | --- |
| Paris | `10-paris.conf` | classe 8-9 | environ 3,5 | Le ciel d'une grande ville |
| Washington, DC | `20-washington.conf` | classe 8-9 | environ 3,5 | Une autre grande ville, de l'autre côté de l'Atlantique |
| Flagstaff | `30-flagstaff.conf` | classe 4-5 | environ 5,6 | Le ciel moyen, à côté d'une ville |
| Paranal | `40-paranal.conf` | classe 1 | environ 6,5 | Le ciel presque parfait, et tous les genres de matériel |
| Tromsø | `50-tromso.conf` | classe 6-7 | environ 4,8 | Le Grand Nord : aurores, nuit polaire |

La classe est celle de l'échelle de Bortle, de 1 pour le ciel le plus noir à 9
pour le centre d'une grande ville. "Œil nu" est la magnitude la plus faible que
la page calcule pour ce ciel ; plus le nombre est grand, plus les étoiles que
vous voyez sont faibles. Les deux se lisent dans l'onglet Site de chaque lieu.

L'onglet Satellites reste vide tant que sa clé gratuite n'est pas en place
([Clés d'API](INSTALLATION.fr.md#35-clés-dapi)). Il donne ensuite les passages
visibles, et dit quand un satellite ne se verra jamais d'un lieu. Les hauteurs
maximales citées plus bas viennent de la formule de la page, avec les orbites
de la fin de 2026.

## 2. Lieu par lieu

### Paris

Le centre de Paris, en France : le ciel d'une grande ville, où seules la Lune,
les planètes et les étoiles les plus brillantes percent.

- **Ciel** : 17,5 mag/arcsec², classe 8-9. Un ordre de grandeur pour le centre
  d'une grande ville, pas une mesure.
- **Matériel** : des jumelles 10x50. Sous ce ciel, elles s'arrêtent vers la
  magnitude 7,8 ; les mêmes jumelles atteignent environ 10,8 à Paranal.
- **Météo** : le modèle de Météo-France pour les premiers jours de la prévision
  (`WEATHER_MODEL=meteofrance_seamless`), le bulletin de l'aérodrome d'Orly
  (`LFPO`), l'image du satellite Meteosat.
- **À regarder** : dans l'onglet Satellites, Hubble ne monte jamais à plus de
  2° au-dessus de l'horizon, et la page le dit.

### Washington, DC

Le centre de Washington, aux États-Unis : le même genre de ciel, de l'autre
côté de l'Atlantique.

- **Ciel** : 17,5 mag/arcsec², classe 8-9, un ordre de grandeur là aussi.
- **Matériel** : un télescope de 150 mm et deux oculaires, chacun sur sa ligne
  `INSTRUMENT` : un oculaire change le grossissement et le champ, il compte
  donc pour un instrument.
- **Météo** : le bulletin de l'aérodrome Reagan National (`KDCA`), l'image du
  satellite GOES-East, qui couvre les Amériques.
- **À regarder** : toutes les heures de la page sont celles du lieu, pas celles
  de votre navigateur. Hubble monte ici à 16° environ, contre 2° à Paris.

### Flagstaff

L'observatoire Lowell, sur la colline de Mars Hill, à 1,5 km à l'ouest du centre
de Flagstaff, en Arizona, aux États-Unis. Une ville de 77 000 habitants qui
encadre son éclairage extérieur depuis 1958, et qui fut en 2001 la première
"ville internationale du ciel étoilé" : le ciel moyen, celui que beaucoup
d'observateurs ont vraiment.

- **Ciel** : 20,2 mag/arcsec², classe 4-5. Le premier nombre est ce que donne
  un atlas de la pollution lumineuse pour l'observatoire, et il tombe en
  classe 5 ; la ville elle-même est donnée en classe 4.
- **Altitude** : 2 210 m, donnée dans le fichier (`SITE_ALT`). Pour ce lieu, le
  script ne la demande donc pas à Open-Meteo.
- **Fuseau** : `America/Phoenix`. L'Arizona ne change pas d'heure en été.
- **Matériel** : des jumelles 8x42 et un télescope de 200 mm avec deux
  oculaires.
- **Météo** : le bulletin de l'aérodrome de Flagstaff (`KFLG`), l'image du
  satellite GOES-East.
- **À regarder** : à 35° de latitude nord, les trois satellites que suit la
  page passent tous haut : l'ISS et Tiangong peuvent passer à la verticale, et
  Hubble monte à 28° environ.

### Paranal

Le Cerro Paranal, dans le désert d'Atacama, au Chili : la montagne du Très Grand
Télescope européen, à 2 635 m, à 12 km du Pacifique et à 120 km environ au sud
de la ville d'Antofagasta. Le ciel presque parfait, et celui de l'hémisphère
sud.

- **Ciel** : 21,7 mag/arcsec², classe 1. Le premier nombre est la médiane que
  l'observatoire mesure au zénith par nuit sans Lune ; il compte la lueur
  naturelle de la haute atmosphère. La classe 1, celle d'un ciel sans lumière
  artificielle, est un choix fait pour cet exemple, pas une mesure.
- **Position et altitude** : celles du premier des quatre grands télescopes,
  telles que l'observatoire les publie.
- **Matériel** : la vitrine. Neuf instruments, des plus petites jumelles au
  télescope de 400 mm et au télescope numérique : l'onglet Site montre ce que
  chacun atteint sous un tel ciel. Voyez [le matériel](#3-le-matériel).
- **Météo** : aucun aérodrome proche, donc pas de bulletin (`METAR_ID` est
  absent) ; l'image du satellite GOES-East.
- **À regarder** : l'onglet Ciel montre le ciel austral, avec la Croix du Sud
  et les Nuages de Magellan. Dans l'onglet Lune, le bouton "Comme dans le ciel"
  dessine la Lune comme elle se tient là-bas, la tête en bas pour un visiteur
  venu du nord. Les trois satellites peuvent tous passer à la verticale.

### Tromsø

La ville de Tromsø, en Norvège, à 69,6° de latitude nord, sous l'ovale des
aurores : le lieu où les règles habituelles ne tiennent plus.

- **Ciel** : 19 mag/arcsec², classe 6-7. Un ordre de grandeur pour le centre
  d'une ville moyenne, pas une mesure.
- **Matériel** : deux paires de jumelles à grand champ, pour les aurores et la
  Voie lactée.
- **Météo** : le bulletin de l'aérodrome de Tromsø (`ENTC`) ; l'image du
  satellite Meteosat, qui voit ce lieu de biais, près du bord de son disque.
- **À regarder** : de fin novembre à mi-janvier, le Soleil ne se lève pas, et
  l'onglet Ce soir compte la nuit d'un midi solaire au suivant ; de mi-mai à
  fin juillet, il ne se couche pas, et la page dit qu'il n'y a pas de nuit à
  présenter. Dans l'onglet Espace, la carte "Ovale des aurores" donne la
  chance de voir une aurore au lieu même. Tiangong et Hubble ne se lèvent
  jamais, et l'ISS ne monte jamais à plus de 3° au-dessus de l'horizon.
- **Son nom** porte une lettre hors de l'alphabet de base : `SITE_NAME` la
  prend telle quelle. Seul le nom du fichier doit s'en passer.

## 3. Le matériel

Les instruments sont nommés par leurs seuls chiffres, sans marque ni modèle.

- Jumelles : grossissement x diamètre en millimètres. Des `10x50` grossissent
  10 fois avec des objectifs de 50 mm.
- Lunettes et télescopes : diamètre/focale en millimètres, puis la focale de
  l'oculaire. `200/1200, 25 mm` est un télescope de 200 mm et de 1 200 mm de
  focale, avec un oculaire de 25 mm.
- Le grossissement est la focale du tube divisée par celle de l'oculaire :
  1200 / 25 = 48. Le champ réel est le champ apparent de l'oculaire divisé par
  le grossissement : 52° / 48 = 1,1°.

| Lieu | Instrument | Grossissement | Diamètre | Champ | Champ d'oculaire retenu |
| --- | --- | --- | --- | --- | --- |
| Paris | `10x50` | 10x | 50 mm | 6,5° | - |
| Washington, DC | `150/750, 25 mm` | 30x | 150 mm | 1,7° | 52° |
| Washington, DC | `150/750, 10 mm` | 75x | 150 mm | 0,7° | 52° |
| Flagstaff | `8x42` | 8x | 42 mm | 8° | - |
| Flagstaff | `200/1200, 25 mm` | 48x | 200 mm | 1,1° | 52° |
| Flagstaff | `200/1200, 10 mm` | 120x | 200 mm | 0,4° | 52° |
| Paranal | `2.1x42` | 2,1x | 42 mm | 25° | - |
| Paranal | `10x50` | 10x | 50 mm | 6,5° | - |
| Paranal | `15x70` | 15x | 70 mm | 4,4° | - |
| Paranal | `80/600, 25 mm` | 24x | 80 mm | 2,2° | 52° |
| Paranal | `130/910, 13 mm` | 70x | 130 mm | 1,2° | 82° |
| Paranal | `203/2032, 25 mm` | 81x | 203 mm | 0,6° | 52° |
| Paranal | `400/1800, 31 mm` | 58x | 400 mm | 1,4° | 82° |
| Paranal | `400/1800, 9 mm` | 200x | 400 mm | 0,5° | 100° |
| Paranal | `114/450` | capteur | 114 mm | 34,2 x 45,6 minutes d'arc | - |
| Tromsø | `2.1x42` | 2,1x | 42 mm | 25° | - |
| Tromsø | `7x50` | 7x | 50 mm | 7° | - |

Les champs des jumelles sont des valeurs courantes pour des instruments de cette
taille. La dernière ligne de Paranal est un télescope numérique : un capteur à
la place de l'oculaire, avec la magnitude limite qu'annonce son fabricant,
18,2 ici.

Les magnitudes limites de l'onglet Site sont des estimations pour le ciel de
chaque lieu, pas des mesures : [TECHNICAL.fr.md](TECHNICAL.fr.md#52-formules)
en donne la formule.

## 4. Vos propres lieux

Les exemples sont faits pour être remplacés. Un lieu à vous tient en quatre
lignes : son nom, sa latitude, sa longitude et son fuseau horaire.

1. Partez de `setup/site.conf.example`, qui explique chaque réglage, ou copiez
   l'exemple qui ressemble le plus à votre lieu et changez-en les valeurs.
2. Suivez la [partie 3 du guide](INSTALLATION.fr.md#3-régler-vos-lieux) : elle
   montre comment ajouter votre fichier, retirer les exemples, vérifier et
   appliquer.
3. Pour le ciel de votre lieu, l'aérodrome et les stations, voyez
   [Trouver vos identifiants](INSTALLATION.fr.md#37-trouver-vos-identifiants) ;
   pour vos instruments,
   [Décrire votre matériel](INSTALLATION.fr.md#38-décrire-votre-matériel).

Vous pouvez aussi garder un exemple à côté de vos lieux : le bouton Paranal est
un moyen commode de voir ce qu'un instrument montrerait sous un ciel parfait.

## 5. D'où viennent les valeurs

Les valeurs qui ont une source ont été lues sur les pages ci-dessous le
25 décembre 2026.

- **Paris** et **Washington** : la position est celle du centre de chaque
  ville, sans source particulière.
- **Flagstaff**, fond de ciel à l'observatoire Lowell (20,24 mag/arcsec²,
  d'après le Light Pollution Atlas 2024 de David Lorenz), position de cette
  lecture et altitude de l'observatoire (7 250 pieds, soit 2 210 m) :
  <https://skiesandscopes.com/dark-sky-locations/flagstaff/>. Classe 4 de la
  ville, et limites des classes en mag/arcsec² :
  <https://go-astronomy.com/observatory.php?ID=114>. Population en 2020,
  règlement d'éclairage de 1958, distinction de 2001, fuseau horaire :
  <https://en.wikipedia.org/wiki/Flagstaff,_Arizona>.
- **Paranal**, position des télescopes, altitude, distances :
  <https://www.eso.org/sci/facilities/paranal/astroclimate/site.html>. Médiane
  du fond de ciel au zénith, d'octobre 2023 à décembre 2026 :
  <https://www.hq.eso.org/sci/facilities/paranal/astroclimate/Obsconditions/NSB.html>.
- **Tromsø**, position : <https://en.wikipedia.org/wiki/Troms%C3%B8_(city)>.
  Les périodes sans lever et sans coucher du Soleil sont calculées par la page
  elle-même.
- **Aérodromes** : les quatre codes ont été vérifiés sur les bulletins que
  renvoie pour eux le NOAA Aviation Weather Center.
- **Satellites** : les hauteurs maximales viennent de la formule de
  [TECHNICAL.fr.md](TECHNICAL.fr.md#52-formules), avec l'inclinaison de chaque
  orbite.
- Paris, Washington et Tromsø n'ont pas de fond de ciel mesuré : leurs nombres
  sont des ordres de grandeur. Pour votre lieu, lisez le vôtre sur une carte de
  pollution lumineuse
  ([Trouver vos identifiants](INSTALLATION.fr.md#37-trouver-vos-identifiants)).
