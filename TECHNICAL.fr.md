# Astro : documentation technique

Le fonctionnement, tous les réglages, le script de collecte, le dépannage et
le développement. Pour installer Astro, voyez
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
9. [Ce qui change par rapport à l'esquisse](#9-ce-qui-change-par-rapport-à-lesquisse)

## 1. Fonctionnement

Astro est un site statique (HTML, CSS, JavaScript, JSON), sans PHP ni base de
données. Un script lancé par cron rapatrie les données des services publics ;
la page fait tous les calculs d'astronomie dans le navigateur.

```text
services publics --HTTPS--> astro-fetch (cron, www-data) --> data/ --> page --> navigateur
                            lit astro.conf, les fichiers
                            de site et les clés,
                            hors de la racine servie
```

- `astro-fetch` est le seul composant qui parle à l'extérieur. Il écrit dans
  `data/` des fichiers JSON et des images, chacun avec son heure de collecte.
- La page lit `data/` et calcule le reste avec Astronomy Engine : levers,
  couchers, phases, éclipses, positions.
- Chaque valeur affichée dit d'où elle vient et de quand elle date. Une donnée
  trop vieille est signalée.
- Un lieu d'observation = un fichier de configuration = un bouton dans la
  page, à partir de deux lieux. Sans aucun fichier de lieu, le tableau de bord
  se règle sur Paris.

## 2. Arborescence

```text
/var/www/html/astro/             racine servie par Apache
  index.html  css/  js/          la page
  lib/                           Astronomy Engine 2.1.19, satellite.js 7.2.0
  catalog/                       étoiles, constellations, cibles, fond de carte
  img/                           pictogramme, carte de la Lune
  data/                          écrit par astro-fetch
  local/                         logos facultatifs du pied de page
  *.md  LICENSE                  documentation, crédits, licence
/var/www/api_keys/               hors de la racine servie
  astro.conf                     configuration de l'application
  astro-sites/10-maison.conf     un fichier par lieu d'observation
  nasa.key  space.key  meteofrance.key
/usr/local/bin/astro-fetch       script de collecte
/usr/local/share/astro/setup/    exemples et essais, sortis de la racine servie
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
| `SHOW_LOGOS` | `1` : affiche les images de `local/` dans le pied de page | `0` |
| `SAT_IDS` | Numéros NORAD des satellites suivis, 10 au plus | `25544 48274` (ISS, Tiangong) |
| `KEY_NASA`, `KEY_N2YO`, `KEY_MF` | Chemins des fichiers de clé | dans `/var/www/api_keys/` |

Avec `LANG_DEFAULT=auto`, la page suit la langue du navigateur de chaque
visiteur : français s'il est réglé en français, anglais sinon. Les unités
suivent la langue (métrique en français, impérial en anglais). Le bouton de
bascule reste disponible, et le choix de chacun est mémorisé par son
navigateur.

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
de lieux.

### 4.3 Codes de retour

| Code de retour | Sens |
| --- | --- |
| `0` | Tout s'est bien passé, y compris "rien à faire" et "source éteinte" |
| `1` | Au moins une source a échoué : son dernier fichier valide reste en place |
| `2` | Erreur d'usage, de configuration ou d'environnement |
| `3` | Verrou occupé : une autre exécution est en cours (commandes lancées à la main ; `auto` seul passe son tour, avec le code `0`) |

`status` renvoie toujours `0`, quel que soit l'état des sources : pour être
alerté d'une panne, testez le code de retour de `auto` ou lisez
`data/status.json`.

### 4.4 Règles tenues par le script

- écriture atomique : fichier temporaire, puis `mv` dans `data/` ;
- les réponses brutes des services, dont l'une recopie votre clé, passent par
  un dossier privé de `/tmp` effacé à la fin, jamais par `data/` ;
- en cas d'échec (code HTTP autre que 200, JSON invalide, délai dépassé), le
  dernier fichier valide reste en place, et la source est réessayée un quart
  d'heure plus tard ;
- un verrou empêche deux exécutions simultanées ;
- sous cron, rien n'est dit quand tout va bien. Un échec est noté une fois
  dans le journal système, son rétablissement aussi.

### 4.5 Fichiers produits

```text
data/app.json                  liste des lieux, langue, satellites suivis
data/status.json               état des sources générales
data/kp.json aurora.json sun.json sun.jpg tle.json neo.json
data/sites/IDENT/site.json     le lieu, position arrondie
data/sites/IDENT/status.json   état des sources du lieu
data/sites/IDENT/*.json        une source par fichier (forecast.json...)
data/sites/IDENT/*.jpg *.png   lumières nocturnes, images des nuages
```

## 5. La page

- **Adresse directe** : `?site=IDENT` ouvre un lieu, `#sky` (ou `#moon`,
  `#planets`, `#sats`, `#clouds`, `#space`, `#agenda`, `#site`, `#tonight`)
  ouvre un onglet. Exemple : `.../astro/?site=amie#sats`.
- **Cibles du soir** : elles dépendent du matériel du lieu
  ([guide](INSTALLATION.fr.md#38-décrire-votre-matériel)) et viennent de
  `catalog/dsos.json` : 32 objets brillants et le catalogue de Messier. À
  l'œil, nu ou derrière un oculaire, un objet étendu se voit moins bien qu'une
  étoile de même magnitude : la page le compte plus faible d'une
  demi-magnitude à chaque doublement de sa taille au-delà de 10 minutes
  d'arc.
- **Pied de page** : dédicace si `DEDICATED_TO` est renseigné, version, heure
  du lieu, crédit d'Open-Meteo et renvoi vers `CREDITS.md`, et les images de
  `local/` si `SHOW_LOGOS=1`. Les deux liens du crédit sont les seuls liens
  externes de la page : rien ne les suit sans un geste du visiteur.

La page se rafraîchit toute seule toutes les cinq minutes. Elle vise les
navigateurs récents (Firefox, Chrome, Safari 15 ou plus) et a été essayée
avec Chrome, Firefox et WebKit (le moteur de Safari), en largeur d'ordinateur
et de téléphone.

## 6. Dépannage

Trois commandes disent presque tout :

```sh
runuser -u www-data -- astro-fetch check
runuser -u www-data -- astro-fetch status
journalctl -t astro-fetch --since today
```

| Symptôme | Cause probable | Que faire |
| --- | --- | --- |
| `astro-fetch: ne se lance pas sous root` | Lancé sous root | Préfixez par `runuser -u www-data --` |
| `conf: 10-maison.conf : ligne 12 : cle inconnue "..."` | Faute de frappe dans un fichier | Corrigez la ligne indiquée, relancez `check` |
| `site inconnu : X (sites connus : ...)` | Mauvais identifiant après `-s` | Reprenez un identifiant de la liste |
| `ECHEC    HTTP 429` | Le service limite les appels (adresse partagée, rafale) | Rien : nouvel essai automatique dans un quart d'heure |
| `ECHEC    delai depasse` ou `reseau` | Service lent ou injoignable | Idem. Si cela dure, testez `curl -I https://api.open-meteo.com` |
| `ECHEC    HTTP 401` ou `403` sur `neo` ou `meteofrance` | Clé fausse ou expirée | Vérifiez le fichier de clé, voyez [son échéance](INSTALLATION.fr.md#36-échéance-de-la-clé-météo-france) |
| `ECHEC    erreur signalee par le service` sur `tle` ou `passes` | N2YO a refusé la demande, le plus souvent pour une clé fausse | Vérifiez `space.key` |
| `eteinte  cle absente` | Fichier de clé manquant ou illisible par `www-data` | Créez-le, droits `640`, groupe `www-data` |
| `eteinte  aucune station Meteo-France pour ce site` | Aucune clé `MF_STATION_...` renseignée | Rien hors de France ; sinon, voyez [le guide](INSTALLATION.fr.md#37-trouver-vos-identifiants) |
| `eteinte  aucun aerodrome METAR pour ce site` | `METAR_ID` vide | Renseignez-le, ou laissez éteint |
| `INSTRUMENT, forme attendue : ...` | Ligne de matériel mal écrite | Corrigez la ligne indiquée, voyez [le guide](INSTALLATION.fr.md#38-décrire-votre-matériel) |
| La page dit que les données sont introuvables | `data/app.json` absent | Lancez `astro-fetch -v all`, vérifiez les droits de `data/` |
| `site X : dossier de donnees non inscriptible` | Droits changés dans `data/sites/` | `chown -R www-data:www-data /var/www/html/astro/data` |
| `ECHEC    collecte interrompue` dans `status` | Exécution arrêtée en pleine requête (arrêt du serveur) | Rien : nouvel essai automatique dans un quart d'heure |
| Une valeur est marquée "périmé" | La dernière collecte réussie est trop ancienne | `astro-fetch status`, puis le journal |
| Le bouton d'un nouveau lieu n'apparaît pas | Nom de fichier qui ne finit pas par `.conf` (ignoré sans message), ou collecte pas encore passée | `check` liste les lieux reconnus ; lancez `auto` |
| `verrou occupe` (code 3) | Une collecte est en cours | Attendez-la : elle dure une à deux minutes |
| `une collecte est deja en cours` après `auto` | Le cron tournait à cet instant | Relancez la commande une minute plus tard |
| Rien ne se met à jour | Cron inactif ou fichier ignoré | `systemctl status cron` ; le nom dans `/etc/cron.d` ne doit pas contenir de point |

Avant de demander de l'aide, relevez la sortie de `check`, celle de `status`
et les lignes du journal : elles ne contiennent ni clé ni coordonnées.

Attention au mode trace du shell (`sh -x astro-fetch ...`) : il afficherait
les adresses appelées, donc les clés et la position. Ne publiez jamais une
telle trace.

## 7. Sécurité et vie privée

- Le navigateur ne contacte que votre serveur. La page porte une politique de
  sécurité (CSP) qui interdit toute autre destination.
- Seul `astro-fetch` parle aux services externes, et ne leur envoie que des
  coordonnées arrondies ([guide](INSTALLATION.fr.md#34-flouter-la-position)).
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
- Si plusieurs lieux sont publiés, chaque visiteur les voit tous. Si cela vous gêne,
  protégez l'accès ([guide](INSTALLATION.fr.md#4-protéger-laccès-facultatif))
  ou floutez les positions.
- Chaque valeur nomme sa source à l'écran, et `CREDITS.md` donne la mention
  exacte que chaque source demande. Si vous ouvrez votre tableau de bord au
  public, relisez-le : certaines mentions doivent alors figurer à côté des
  images.
- Le dossier `local/` accueille des logos facultatifs pour le pied de page.
  Leur affichage relève de votre responsabilité : la NASA et l'ESA soumettent
  l'usage de leurs emblèmes à autorisation. `SHOW_LOGOS=0` par défaut ; ce
  dossier est à exclure de toute publication du projet.

## 8. Développement

```text
index.html                 structure, politique de sécurité
css/astro.css              thème sombre, mode nuit, composants communs
css/tab-NOM.css            une feuille par onglet
js/app.js                  socle : lieux, onglets, pied de page, contexte
js/i18n.js                 langues, unités, formats de date
js/store.js                lecture de data/, âge et péremption
js/sky.js  js/quality.js   calculs communs : nuits, Lune, note du ciel
js/sat.js                  satellites (SGP4 par satellite.js)
js/dom.js                  construction des nœuds, sans innerHTML
js/theme.js                mode nuit posé avant le premier affichage
js/tab-NOM.js              un module par onglet, chargé à la demande
setup/astro-fetch          script de collecte (sh POSIX)
setup/tests/               essais hors ligne : faux curl, jeux d'essai
setup/tools/               outils de développement
```

Contrôles utilisés avant livraison :

```sh
sh setup/tests/run-tests.sh
shellcheck setup/astro-fetch setup/tests/run-tests.sh
eslint --config setup/tools/eslint.config.mjs js setup/tools
node setup/tools/build-catalogs.mjs --celestial DOSSIER --world DOSSIER
```

- La page a un paramètre d'essai : `?now=2026-12-24T21:00:00Z` fige le départ
  de son horloge à cet instant.
- Les catalogues se régénèrent avec `setup/tools/build-catalogs.mjs`, depuis
  une archive fraîchement décompressée (là où `setup/`, `lib/` et `catalog/`
  sont côte à côte) ; voyez `catalog/README.md` pour leurs origines.
- Ajouter un onglet : un module `js/tab-NOM.js` qui exporte `strings`
  (textes français et anglais), `css` et `render(root, ctx)`, plus son nom
  dans la liste `TABS` de `js/app.js`.

Après une modification dans `js/`, `css/` ou `catalog/`, changez le jeton de
cache que portent `index.html` et les imports. Sans cela, un navigateur peut
garder d'anciens fichiers pendant des heures, même après Ctrl+F5 :

```sh
sed -i 's/?v=1\.0\.0-3/?v=1.0.0-4/g' index.html js/*.js
```

## 9. Ce qui change par rapport à l'esquisse

La page d'origine a été réécrite entièrement. Ont disparu :

- `nasa.php` : remplacé par `astro-fetch`. Plus de PHP, plus de clé lue par
  le serveur web à chaque visite.
- La recherche de lieu : les lieux se déclarent dans la configuration.
- L'image du jour (APOD).
- Les formules écrites à la main : levers, couchers, phases et éclipses
  viennent d'Astronomy Engine. Le lever de Lune ne souffre plus de l'erreur
  de seuil de l'ancienne page.
- Les appels directs du navigateur aux services externes.
- L'injection de données externes par `innerHTML`.

Ont changé : la note d'observation, où les nuages multiplient désormais le
reste (un ciel couvert ne peut plus obtenir une bonne note), et les heures de
l'indice Kp, lues en UTC.
