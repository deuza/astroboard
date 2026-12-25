# Astro Board

[![License: CC0](https://img.shields.io/badge/license-CC0_1.0-lightgrey.svg?style=plastic)](https://creativecommons.org/publicdomain/zero/1.0/)
![Hack The Planet](https://img.shields.io/badge/hack-the--planet-black?style=plastic&logo=Debian&logoColor=white)
![Built With Love](https://img.shields.io/badge/built%20with-%E2%9D%A4%20by%20DeuZa-red?style=plastic)

![GitHub release](https://img.shields.io/github/v/release/deuza/astroboard?label=release&style=plastic)
[![GitHub last commit](https://img.shields.io/github/last-commit/deuza/astroboard?style=plastic)](https://github.com/deuza/astroboard/commits/main)
![GitHub commit activity](https://img.shields.io/github/commit-activity/t/deuza/astroboard?style=plastic)
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/deuza/astroboard?style=plastic)

Un tableau de bord d'astronomie pour un ou plusieurs lieux d'observation. Il
répond à deux questions : le ciel sera-t-il beau cette nuit, et qu'y aura-t-il à
voir ?

Il tourne sur votre propre serveur web et s'ouvre dans un navigateur récent, sur
ordinateur comme sur téléphone, en français ou en anglais.

![L'onglet Ciel, sur ordinateur](img/screenshots/fr/hero.png)

![Quatre vues sur téléphone : Ce soir, Lune, la Terre et le Système solaire en 3D](img/screenshots/fr/phones.png)

D'autres images : [captures d'écran](img/screenshots/README.fr.md).

English version: [README.md](README.md).

## Ce qu'il montre

- **Ce soir** : si le ciel sera beau, à quelle heure, et pour les sept nuits qui
  viennent.
- **Ciel** : une carte du ciel, et les cibles qui valent le coup d'œil, cette
  nuit ou à l'heure de votre choix.
- **Lune** : la Lune du jour, avec ses mers, ses cratères et les sites
  d'atterrissage.
- **Planètes** : lesquelles chercher, leur taille apparente, le Système solaire
  en 3D, et les dernières photos de Mars.
- **Satellites** : quand les stations spatiales traverseront votre ciel, et Hubble
  si vous êtes assez près de l'équateur.
- **Nuages** : image satellite et prévision.
- **Espace** : aurores, géocroiseurs, Soleil, et la Terre vue de l'espace, en photos
  et en 3D.
- **APOD** : l'image d'astronomie du jour de la NASA.
- **Agenda** : éclipses, étoiles filantes, rapprochements de planètes.
- **Site** : pollution lumineuse, matériel, et état de chaque source de données.
- **Apprendre** : un millier de mots du ciel et de l'espace, du parsec aux
  missions Apollo, chacun avec son article de Wikipédia, en français et en
  anglais.

## Bon à savoir

- Chaque lieu a son bouton en haut de la page. Les heures sont toujours celles
  du lieu affiché, où que vous soyez.
- Les unités sont métriques en français et impériales en anglais. Un bouton
  change la langue.
- Le mode nuit passe tout l'écran au rouge, pour préserver votre vision
  nocturne.
- Les images et les dessins s'ouvrent en plein écran : cliquez dessus, ou
  touchez-les.
- Votre navigateur ne parle qu'à votre serveur, sauf quand vous suivez un lien
  vers Wikipédia ou vers la NASA. La position exacte de vos lieux ne sort jamais
  du serveur.

## Pour commencer

[INSTALLATION.fr.md](INSTALLATION.fr.md) va du serveur Debian nu au tableau de
bord en marche. Il démarre avec cinq [lieux d'exemple](EXAMPLES.fr.md), du ciel
d'une grande ville à celui d'un grand observatoire : Paris, Washington,
Flagstaff, Paranal et Tromsø. Vous mettez ensuite vos lieux à leur place.

## Désinstallation

Quelques commandes retirent tout ce que le guide a installé : la page, le
script, sa planification, et les fichiers Apache ou nginx si vous les avez
utilisés. Elles sont dans la
[partie 6 du guide](INSTALLATION.fr.md#6-désinstallation).

## Documentation

| Document | Vous y trouverez |
| --- | --- |
| [INSTALLATION.fr.md](INSTALLATION.fr.md) | L'installation, le réglage de vos lieux, la mise à jour, la [désinstallation](INSTALLATION.fr.md#6-désinstallation) |
| [EXAMPLES.fr.md](EXAMPLES.fr.md) | Les cinq lieux d'exemple, leur matériel, et comment créer le vôtre |
| [TECHNICAL.fr.md](TECHNICAL.fr.md) | Le fonctionnement, les réglages, les formules, le dépannage, le développement |
| [CREDITS.md](CREDITS.md) | La provenance des données et leurs licences (en anglais) |
| [CHANGELOG.md](CHANGELOG.md) | Ce qui change d'une version à l'autre (en anglais) |

## Licence

Le code est dans le domaine public, sous [CC0 1.0](LICENSE). Les bibliothèques
et les données tierces gardent leur licence, indiquée dans
[CREDITS.md](CREDITS.md).

Astro Board est un projet personnel, sans lien avec les organismes cités.

<p align="center">Maintained with ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>
