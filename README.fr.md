# Astro 1.0.0

Astro est un tableau de bord d'astronomie pour un ou plusieurs lieux
d'observation. Il répond à deux questions : le ciel sera-t-il beau cette nuit,
et qu'y aura-t-il à voir ?

Il s'installe sur votre propre serveur web et se consulte dans un navigateur
récent, sur ordinateur comme sur téléphone, en français ou en anglais.

English version: [README.md](README.md).

| Document | Vous y trouverez |
| --- | --- |
| [INSTALLATION.fr.md](INSTALLATION.fr.md) | L'installation pas à pas, le réglage de vos lieux, la mise à jour |
| [TECHNICAL.fr.md](TECHNICAL.fr.md) | Le fonctionnement, tous les réglages, le dépannage, le développement |
| [CREDITS.md](CREDITS.md) | Les sources de données, leurs licences et les mentions qu'elles demandent |

## Ce qu'il montre

| Onglet | Contenu |
| --- | --- |
| Ce soir | Verdicts de la nuit, meilleur créneau, frise des sept prochaines nuits, qualité du ciel du moment, mesures en direct |
| Ciel | Carte du ciel, courbes de hauteur, cibles du soir par instrument |
| Lune | Disque du jour, libration, levers et couchers, prochaines phases, périgée et apogée |
| Planètes | Lunes de Jupiter, anneaux de Saturne, Système solaire vu de dessus, tableau des planètes |
| Satellites | Passages visibles sur 10 jours, carte du monde avec la trace en direct |
| Nuages | Image satellite, prévision sur une grille de points, rappel du METAR |
| Espace | Ovale des aurores, indice Kp, géocroiseurs, Soleil du jour |
| Agenda | Éclipses vues du lieu, phases, oppositions, élongations, saisons, pluies d'étoiles filantes |
| Site | Lumières nocturnes, fond de ciel, instruments, état et âge de chaque source |

## Comment s'en servir

- **Lieux** : dès qu'il y en a deux, un bouton par lieu en haut de la page, au
  nom du lieu ou au prénom de la personne qui y observe. Votre navigateur
  retient le dernier lieu consulté.
- **Heures** : ce sont toujours celles du lieu affiché, jamais celles de votre
  appareil. Deux personnes sur deux continents lisent la même heure pour le
  même lieu.
- **Langue et unités** : la page suit la langue de votre navigateur, et un
  bouton permet d'en changer. Unités métriques en français, impériales en
  anglais (°F, mph, miles, inHg).
- **Mode nuit** : tout l'écran passe au rouge en un clic, pour préserver votre
  vision nocturne. Votre navigateur retient ce choix.
- **Cibles du soir** : l'onglet Ciel propose ce qui se voit cette nuit depuis
  ce lieu, à l'œil nu ou avec l'instrument choisi.
- **Fraîcheur des données** : chaque valeur dit d'où elle vient et de quand
  elle date. Une donnée trop vieille porte la mention "périmé".
- **Favoris** : chaque onglet de chaque lieu a sa propre adresse. Enregistrez
  celle que vous consultez le plus.

La page se met à jour toute seule toutes les cinq minutes.

## Vie privée

- Votre navigateur ne parle qu'au serveur où Astro est installé : ni publicité,
  ni pistage, ni service tiers.
- La position exacte de vos lieux ne quitte jamais ce serveur. La page et les
  services de données n'en reçoivent qu'une version arrondie, à un kilomètre
  près environ, et vous pouvez la flouter davantage.

## Licence et crédits

Le code du projet est placé dans le domaine public sous
[CC0 1.0](LICENSE). Les bibliothèques et les données tierces gardent leur
licence : voyez [CREDITS.md](CREDITS.md), qui liste chaque source, ses
conditions et la mention qu'elle demande.

Astro est un projet personnel, sans lien avec les organismes cités.
