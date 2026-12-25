# Installer Astro Board

Ce guide va du serveur nu au tableau de bord réglé pour vos lieux.

Pour comprendre le fonctionnement, connaître tous les réglages ou dépanner,
voyez [TECHNICAL.fr.md](TECHNICAL.fr.md). Présentation générale :
[README.fr.md](README.fr.md). English version:
[INSTALLATION.md](INSTALLATION.md).

## Sommaire

1. [Ce qu'il vous faut](#1-ce-quil-vous-faut)
2. [Installation pas à pas](#2-installation-pas-à-pas)
3. [Régler vos lieux](#3-régler-vos-lieux)
4. [Durcir le serveur web (facultatif)](#4-durcir-le-serveur-web-facultatif)
5. [Mise à jour](#5-mise-à-jour)
6. [Désinstallation](#6-désinstallation)

## 1. Ce qu'il vous faut

- Un serveur Debian 13 (Trixie) ou voisin, avec Apache (ou nginx, voir
  [4.5](#45-avec-nginx)) et un accès root.
- Les paquets `curl`, `git` et `jq`. Le reste (sh, flock, logger, runuser, awk,
  sed, cron) fait partie du système de base.

```sh
apt install curl git jq
command -v curl git jq flock logger runuser
```

Sortie attendue de la seconde commande :

```text
/usr/bin/curl
/usr/bin/git
/usr/bin/jq
/usr/bin/flock
/usr/bin/logger
/usr/sbin/runuser
```

Les clés d'API sont facultatives : une source dont la clé manque s'éteint
sans erreur, et son bloc disparaît de la page. Voyez [3.5](#35-clés-dapi).

## 2. Installation pas à pas

Toutes les commandes se lancent sous root. Chaque étape donne la sortie
attendue : si la vôtre diffère, arrêtez-vous et voyez le
[dépannage](TECHNICAL.fr.md#6-dépannage).

Votre serveur est joignable depuis Internet ? Demandez un mot de passe
([partie 4](#4-durcir-le-serveur-web-facultatif)) avant l'étape 2.5.

### 2.1 Cloner le dépôt

Le clone reste hors de la racine servie, c'est-à-dire du dossier que votre
serveur web publie : son dossier `.git/` ne doit pas se lire de l'extérieur.

```sh
git clone https://github.com/deuza/astroboard.git /usr/local/src/astroboard
cd /usr/local/src/astroboard
LC_ALL=C ls | xargs
```

Sortie attendue de la dernière commande :

```text
CHANGELOG.md CREDITS.md EXAMPLES.fr.md EXAMPLES.md INSTALLATION.fr.md INSTALLATION.md LICENSE README.fr.md README.md TECHNICAL.fr.md TECHNICAL.md catalog css img index.html js lib setup
```

Les commandes de la partie 2 se lancent toutes depuis ce dossier.

### 2.2 Passer les essais hors ligne

Le script de collecte et le contrôle des liens de l'onglet Apprendre sont
livrés avec 595 contrôles qui tournent sans réseau et sans clé, contre de
faux services. Ils n'écrivent que dans un dossier temporaire.

```sh
runuser -u www-data -- sh setup/tests/run-tests.sh | tail -n 3
```

Sortie attendue (une à deux minutes) :

```text
ok 594 - liens : titres en double ou vides, comptes une fois ou pas du tout
ok 595 - journal et sorties de tous ces tests : aucune cle
# 595 controles, 0 echec(s)
```

### 2.3 Installer la page, le script et les réglages

La page d'abord, dans la racine servie :

```sh
install -d -m 755 /var/www/html/astro
git -c tar.umask=0022 archive HEAD index.html css js lib catalog img | tar -xf - -C /var/www/html/astro
LC_ALL=C ls /var/www/html/astro | xargs
```

Sortie attendue :

```text
catalog css img index.html js lib
```

`git archive` copie les fichiers du dernier commit, ceux dont la page a besoin et
eux seuls, et remplit le numéro de version que la page montre en bas.

Le script et les réglages ensuite. Sur un serveur où `/var/www/api_keys` existe
déjà, regardez d'abord ce qu'il contient. La deuxième commande remet son
propriétaire, son groupe et ses droits à `root:www-data`, `750`. La troisième
remplace un `astro.conf` déjà en place, et la quatrième tout fichier de lieu du
même nom qu'un lieu d'exemple : mettez les vôtres de côté.

```sh
install -m 755 -o root -g root setup/astro-fetch /usr/local/bin/astro-fetch
install -d -m 750 -o root -g www-data /var/www/api_keys /var/www/api_keys/astro-sites
install -m 640 -o root -g www-data setup/astro.conf.example /var/www/api_keys/astro.conf
install -m 640 -o root -g www-data setup/astro-sites.example/*.conf /var/www/api_keys/astro-sites/
install -d -m 755 -o www-data -g www-data /var/www/html/astro/data
astro-fetch -V
```

Sortie attendue :

```text
astro-fetch 1.0.0
```

Cinq lieux d'exemple sont maintenant en place, du ciel d'une grande ville à
celui d'un grand observatoire : Paris, Washington, Flagstaff, Paranal et Tromsø.
L'application fonctionne avec eux dès la première collecte.
[EXAMPLES.fr.md](EXAMPLES.fr.md) dit ce que chacun montre, et la
[partie 3](#3-régler-vos-lieux) comment mettre vos lieux à leur place.

### 2.4 Vérifier la configuration

`astro-fetch` refuse de tourner sous root : il se lance sous l'utilisateur du
serveur web. La commande `check` ne fait aucune requête réseau.

```sh
runuser -u www-data -- astro-fetch check
```

Sortie attendue, sans aucune clé. Les quatre autres lieux, à la place de
`[...]`, se lisent comme le premier, chacun avec son matériel :

```text
astro-fetch 1.0.0 - verification sans reseau
conf       /var/www/api_keys/astro.conf
sites      /var/www/api_keys/astro-sites, 5 site(s)
langue     auto
donnees    /var/www/html/astro/data, inscriptible
[general]
source     kp           active
source     aurora       active
source     sun          active
source     tle          eteinte  cle absente
source     neo          eteinte  cle absente
source     apod         active
source     earth        active
source     mars         active
[site paris]
fichier    10-paris.conf
lieu       defini dans la conf, publie a 2 decimale(s), envoye a 2 decimale(s)
fuseau     Europe/Paris
altitude   lue chez Open-Meteo
materiel   10x50 : 10x, 50 mm, champ 6.5 degres
source     elevation    active
source     lights       active
source     forecast     active
source     grid         active
source     air          active
source     seeing       active
source     meteofrance  eteinte  aucune station Meteo-France pour ce site
source     metar        active
source     clouds       active
source     passes       eteinte  cle absente
[...]
resultat   configuration valide, 5 site(s), 43 source(s) active(s), 15 eteinte(s)
```

`check` n'affiche jamais vos coordonnées. Une erreur de configuration est
nommée avec son fichier, et avec sa ligne ou le nom du réglage fautif ; rien
n'est collecté tant qu'elle n'est pas corrigée.

### 2.5 Première collecte

```sh
runuser -u www-data -- astro-fetch -v all
```

Sortie attendue (deux à cinq minutes) :

```text
[general]
kp           ok
aurora       ok
sun          ok
tle          eteinte  cle absente
neo          eteinte  cle absente
apod         ok
earth        ok
mars         ok
[site paris]
elevation    ok
lights       ok
forecast     ok
grid         ok
air          ok
seeing       ok
meteofrance  eteinte  aucune station Meteo-France pour ce site
metar        ok
clouds       ok
passes       eteinte  cle absente
[...]
bilan : 43 rafraichie(s), 0 en echec, 0 a jour, 15 eteinte(s)
```

Une source en panne s'écrit `ECHEC` suivi de la cause (`HTTP 429`,
`delai depasse`...). Ce n'est pas bloquant : son dernier fichier valide reste
en place et le cron réessaiera un quart d'heure plus tard.

### 2.6 Ouvrir la page

Ouvrez `http://VOTRE-SERVEUR/astro/` dans un navigateur. Vous devez voir un
bouton par lieu et l'onglet "Ce soir" de Paris, avec la frise des sept
prochaines nuits, comme sur ces
[captures d'écran](img/screenshots/README.fr.md). Tant qu'aucune clé n'est posée
([3.5](#35-clés-dapi)), l'onglet Satellites reste vide.

Si la page annonce que les données sont introuvables, la collecte n'a pas encore
écrit dans `data/` : reprenez l'étape 2.5.

### 2.7 Planifier la collecte

```sh
install -m 644 -o root -g root setup/astro.cron /etc/cron.d/astro
```

Cette commande n'affiche rien.

Une seule ligne de cron suffit, quel que soit le nombre de lieux : toutes les
cinq minutes, `astro-fetch auto` rafraîchit les seules sources arrivées à
échéance. Dix minutes plus tard, vérifiez :

```sh
runuser -u www-data -- astro-fetch status
```

Sortie attendue (les âges varient ; hormis `elevation` et `lights`, collectées
une seule fois et qui ne font que vieillir, aucun ne doit dépasser la période
de sa source de plus de quelques minutes) :

```text
[general]
SOURCE       ETAT     AGE      DETAIL
kp           ok       5 min
aurora       ok       5 min
sun          ok       5 min
tle          eteinte  -        cle absente
neo          eteinte  -        cle absente
apod         ok       5 min
earth        ok       5 min
mars         ok       5 min
[site paris]
SOURCE       ETAT     AGE      DETAIL
elevation    ok       5 min
lights       ok       5 min
forecast     ok       5 min
grid         ok       5 min
air          ok       5 min
seeing       ok       5 min
meteofrance  eteinte  -        aucune station Meteo-France pour ce site
metar        ok       5 min
clouds       ok       5 min
passes       eteinte  -        cle absente
[...]
```

Le fichier de `/etc/cron.d` doit appartenir à root, n'être modifiable que par
lui, et son nom ne doit contenir aucun point : sinon cron l'ignore.

7Timer!, qui donne le seeing et la transparence, demande aux développeurs qui
utilisent ses données de prévenir son auteur, pour qu'il suive la charge de son
serveur ([crédits](CREDITS.md#7timer)).

## 3. Régler vos lieux

Les réglages tiennent dans deux sortes de fichiers, hors de la racine servie :

- `/var/www/api_keys/astro.conf` : ce qui vaut pour toute l'application ;
- `/var/www/api_keys/astro-sites/*.conf` : un fichier par lieu.

La liste complète des réglages, avec leur valeur par défaut, se trouve dans
[TECHNICAL.fr.md](TECHNICAL.fr.md#3-configuration--toutes-les-clés).

### 3.1 Modifier un réglage

Une ligne `CLE=valeur` par réglage. Après chaque modification, vérifiez puis
appliquez :

```sh
runuser -u www-data -- astro-fetch check
runuser -u www-data -- astro-fetch auto
```

La première doit finir par une ligne `configuration valide`, la seconde par un
bilan avec `0 en echec`. Si celle-ci répond qu'une collecte est déjà en cours,
le cron tournait à cet instant : relancez-la une minute plus tard.

### 3.2 Ajouter ou retirer un lieu

Chaque fichier `.conf` du dossier `astro-sites/` décrit un lieu. À partir de
deux lieux, chacun a son bouton en haut de la page.

Pour mettre votre lieu à la place des [lieux d'exemple](EXAMPLES.fr.md), partez
de `site.conf.example`, qui explique chaque réglage. Quatre lignes suffisent :
`SITE_NAME` (son nom), `SITE_LAT` et `SITE_LON` (sa position), et `SITE_TZ` (son
fuseau horaire, comme `America/Denver` : `timedatectl list-timezones` les donne
tous).

```sh
cd /var/www/api_keys/astro-sites
install -m 640 -o root -g www-data /usr/local/src/astroboard/setup/site.conf.example 10-maison.conf
vi 10-maison.conf
rm 10-paris.conf 20-washington.conf 30-flagstaff.conf 40-paranal.conf 50-tromso.conf
runuser -u www-data -- astro-fetch check | tail -n 1
```

Sortie attendue (les nombres de sources dépendent de vos clés et de vos
identifiants) :

```text
resultat   configuration valide, 1 site(s), 12 source(s) active(s), 6 eteinte(s)
```

Appliquez ensuite avec `auto`, comme en [3.1](#31-modifier-un-réglage). Vos
coordonnées sont en degrés, minutes et secondes ? Voyez
[3.3](#33-convertir-des-coordonnées-en-degrés-minutes-et-secondes).

- **Ajouter** : déposez un fichier, puis lancez `check` et `auto`. Le bouton
  apparaît dans la page, sans rien toucher d'autre. Douze lieux au plus.
- **Nom du fichier** : des lettres sans accent, des chiffres, des tirets et des
  soulignés, puis `.conf`. Un nom avec un accent ou un espace est refusé, et
  rien n'est collecté tant qu'il n'est pas corrigé. Un fichier qui ne finit
  pas par `.conf` est ignoré.
- **Ordre des boutons** : c'est l'ordre alphabétique des noms de fichiers. Un
  préfixe numérique le fixe : `10-maison.conf` passe avant `20-amie.conf`.
- **Texte du bouton** : c'est le nom du lieu (`SITE_NAME`). Avec
  `SITE_LABEL="Prénom"`, le bouton porte ce prénom, et le nom du lieu s'écrit
  dessous en petit. Ce texte est aussi celui de l'onglet du navigateur ;
  partout ailleurs, la page garde le nom du lieu.
- **Retirer** : supprimez son fichier. Son dossier de données est effacé à la
  collecte suivante, sauf s'il s'agit du dernier lieu : sans aucun fichier, le
  tableau de bord se règle sur Paris et garde ce dossier. Effacez-le alors à
  la main : `rm -r /var/www/html/astro/data/sites/IDENT`, où `IDENT` est le
  nom du fichier sans son préfixe ni son extension, en minuscules (`amie` pour
  `20-amie.conf`).

### 3.3 Convertir des coordonnées en degrés, minutes et secondes

`SITE_LAT` et `SITE_LON` s'écrivent en degrés décimaux : nord et est
positifs, sud et ouest négatifs. Si vos coordonnées se présentent sous la
forme `48°51'30" N, 2°17'40" E`, convertissez-les :

```text
décimal = degrés + minutes / 60 + secondes / 3600
```

```sh
LC_ALL=C awk 'BEGIN { printf "%.4f\n", 48 + 51/60 + 30/3600 }'
LC_ALL=C awk 'BEGIN { printf "%.4f\n", 2 + 17/60 + 40/3600 }'
```

Sortie attendue :

```text
48.8583
2.2944
```

Soit `SITE_LAT=48.8583` et `SITE_LON=2.2944`. Au sud et à l'ouest, mettez un
signe moins devant le résultat : `74°2'40" O` s'écrit `SITE_LON=-74.0444`.
Quatre décimales suffisent largement (une dizaine de mètres). Une virgule
décimale est acceptée : `48,8583` vaut `48.8583`.

### 3.4 Flouter la position

La vraie position ne vit que dans le fichier du lieu. Elle est arrondie avant
toute requête sortante et avant toute publication dans `data/`.

| Décimales | Précision |
| --- | --- |
| `2` | environ 1 km (défaut) |
| `1` | environ 10 km |
| `0` | environ 100 km |

- `PUBLIC_ROUND` règle la position publiée dans la page. Les requêtes la
  suivent d'elles-mêmes : leur précision ne dépasse jamais celle de la
  publication. `check` l'annonce alors par une ligne `attention`
  ("REQUEST_ROUND ramene a PUBLIC_ROUND") : c'est attendu.
- `REQUEST_ROUND` seul ne floute que ce qui part vers les services externes.
- À `1`, la météo reste celle du voisinage ; à `0`, elle devient celle de la
  région. Les heures des astres ne bougent que de quelques secondes à
  quelques minutes.
- La précision ne dépasse jamais deux décimales : une valeur plus grande est
  refusée.
- Flouter la position ne masque pas tout : l'aérodrome du METAR et les
  stations Météo-France que vous choisissez sont publiés avec leur nom et
  leur position, et désignent votre secteur. Si cela vous gêne, choisissez-les
  plus loin ou laissez-les vides, et donnez un `SITE_NAME` et un `SITE_LABEL`
  neutres.

### 3.5 Clés d'API

Trois services demandent une clé, gratuite, après inscription sur leur site :

| Fichier | Service | Sert à | Sans la clé |
| --- | --- | --- | --- |
| `nasa.key` | [NASA](https://api.nasa.gov/) | Géocroiseurs | Bloc absent |
| `space.key` | [N2YO](https://www.n2yo.com/api/), bouton en bas de votre profil | Passages visibles et orbites des satellites | Onglet Satellites vide |
| `meteofrance.key` | [Météo-France](https://portail-api.meteofrance.fr/web/fr/), API "Données Publiques d'Observation" | Mesures au sol toutes les 6 minutes | Bloc absent, le METAR prend le relais |

Une clé par fichier, seule sur une ligne et sans guillemets, lisible par
`www-data` et modifiable par root seul :

```sh
vi /var/www/api_keys/nasa.key
chown root:www-data /var/www/api_keys/nasa.key
chmod 640 /var/www/api_keys/nasa.key
```

Les deux dernières commandes n'affichent rien. Lancez ensuite `check`, où la
source passe de `eteinte  cle absente` à `active`, puis `auto`, comme en
[3.1](#31-modifier-un-réglage).

Aucune clé ne passe en argument d'une commande, ne finit dans `data/` ni dans
un journal.

### 3.6 Échéance de la clé Météo-France

Une clé Météo-France a une durée de vie fixée à sa création, comme l'abonnement
à l'API. Notez son échéance en commentaire dans `astro.conf`, à côté de
`KEY_MF`. Exemple, pour une clé créée le 22 décembre 2026 et valable deux ans :

```text
# Cle Meteo-France : a renouveler avant le 22 decembre 2028
```

Une clé expirée se voit dans `astro-fetch status` : la source `meteofrance`
passe en `ECHEC` avec un code HTTP d'erreur (401 ou 403 en général), et le
bloc des mesures au sol se signale périmé dans la page. Remplacez alors le
contenu de `meteofrance.key` par la nouvelle clé ; rien d'autre n'est à
changer.

### 3.7 Trouver vos identifiants

Tous ces réglages sont facultatifs, et vont dans le fichier du lieu.

**METAR** (`METAR_ID`), le bulletin météo d'un aérodrome : le code OACI à quatre
lettres du plus proche (`LFPO` pour Orly, `KDEN` pour Denver).

**Image des nuages** (`CLOUD_IMAGE`) : `eumetsat` pour l'Europe et l'Afrique,
`goes-east` pour les Amériques, `none` ailleurs.

**Stations Météo-France** (`MF_STATION_TEMP`, `MF_STATION_WIND`,
`MF_STATION_VISI`), en France seulement : identifiants à 8 chiffres, zéro de
tête compris. La liste
complète se lit avec votre clé :

```sh
printf 'header = "apikey: %s"\n' "$(cat /var/www/api_keys/meteofrance.key)" |
    curl -s -K - 'https://public-api.meteofrance.fr/public/DPObs/v2/liste-stations' | head -n 3
```

Sortie attendue :

```text
Id_station;Id_omm;Nom_usuel;Latitude;Longitude;Altitude;Date_ouverture;Pack
01014002;;ARBENT;46.278167;5.669000;534;2003-10-01;RADOME
01027003;;BALAN_AERO;45.833000;5.106667;196;2014-05-26;ETENDU
```

Toutes les stations ne mesurent pas tout : choisissez-en une pour la
température, une pour le vent, une pour la visibilité (la même peut tenir
plusieurs rôles).

**Pollution lumineuse** (`SQM` et `BORTLE`) : la brillance du ciel, en
magnitudes par seconde d'arc carrée, et la classe du lieu sur l'échelle de
Bortle, de 1 (le plus noir) à 9. Les deux se lisent sur une carte de pollution
lumineuse (calque "World Atlas 2015" de lightpollutionmap.info), par exemple
`SQM=21.65` et `BORTLE=4`.

### 3.8 Décrire votre matériel

Chaque lieu a le sien, dans son propre fichier : une ligne `INSTRUMENT` par
instrument, douze au plus. C'est la seule clé qui peut revenir plusieurs
fois. Sans aucune ligne, tout est jugé à l'œil nu.

```text
INSTRUMENT="Jumelles 10x50 ; 10 ; 50 ; 6.5"
INSTRUMENT="Télescope numérique ; capteur ; 114 ; 34.2x45.6 ; 18.2"
```

Les champs sont séparés par des points-virgules :

| Rang | Jumelles, lunette ou télescope à oculaire | Télescope numérique, appareil photo |
| --- | --- | --- |
| 1 | Nom, 60 caractères au plus | Nom, 60 caractères au plus |
| 2 | Grossissement | Le mot `capteur` (ou `sensor`) |
| 3 | Diamètre en mm | Diamètre en mm |
| 4, facultatif | Champ réel en degrés | Champ en minutes d'arc, les deux côtés |
| 5, facultatif | - | Magnitude limite annoncée par le fabricant |

- Un champ donné en mètres à 1000 m se divise par 17,45 : 114 m donnent 6,5
  degrés. Un champ donné en pieds à 1000 yards se divise par 52,4.
- Avec un oculaire, le grossissement est la focale du tube divisée par celle
  de l'oculaire, et le champ réel est le champ apparent de l'oculaire divisé
  par le grossissement.

`check` montre chaque ligne telle qu'il l'a comprise :

```text
materiel   Jumelles 10x50 : 10x, 50 mm, champ 6.5 degres
materiel   Télescope numérique : capteur, 114 mm, champ 34.2 x 45.6 minutes d'arc, magnitude 18.2
```

Ce matériel règle les cibles du soir (onglet Ciel), le verdict des planètes
et le tableau des instruments (onglet Site). Il est publié dans la page avec
les autres réglages du lieu.

### 3.9 Personnaliser la page

Trois réglages de `astro.conf` :

- `DEDICATED_TO="Prénom"` : écrit "Dédié à Prénom" en bas de la page, suivi
  d'un cœur ("Dedicated to ..." en anglais).
- `SHOW_APOD=0` : retire l'onglet de l'image du jour. Beaucoup de ces images
  appartiennent à leur auteur : si votre page est ouverte au public, retirez
  l'onglet ou demandez l'accord des auteurs ([crédits](CREDITS.md#nasa-apod)).
- `LANG_DEFAULT` : langue du premier affichage. Avec `auto`, la page suit le
  navigateur de chaque visiteur : français s'il est réglé en français, anglais
  sinon. `fr` ou `en` imposent la langue. Le bouton de bascule reste
  disponible dans tous les cas, et chaque navigateur retient le choix fait.

## 4. Durcir le serveur web (facultatif)

La page fonctionne sans cette partie, qui s'adresse aux serveurs joignables
depuis Internet. Un extrait Apache, `setup/apache-astro.conf.example`, envoie les
en-têtes de sécurité (`Content-Security-Policy`, `Permissions-Policy` et quelques
autres), interdit de lister les dossiers, règle le cache et la compression, et
peut demander un mot de passe. **Tant que l'étape 4.2 n'est pas faite, il n'en
demande aucun** : la page et `data/` sont servis à quiconque peut joindre le
serveur.

L'étape 4.4 donne à la page son propre nom d'hôte et un certificat. Avec nginx
à la place d'Apache, allez droit en [4.5](#45-avec-nginx).

Si vous laissez la page ouverte au public, plusieurs sources demandent une
mention visible. Ces mentions sont prêtes dans `index.html`, éteintes :
[CREDITS.md](CREDITS.md#if-your-page-is-open-to-the-public) donne la commande
qui les affiche. L'image du jour demande souvent l'accord de son auteur
(`SHOW_APOD=0` la retire).

### 4.1 Installer l'extrait

```sh
install -m 644 -o root -g root /usr/local/src/astroboard/setup/apache-astro.conf.example /etc/apache2/conf-available/astro.conf
a2enmod headers deflate
a2enconf astro
apache2ctl configtest
```

`install` n'affiche rien. `a2enmod` et `a2enconf` disent ce qu'ils ont activé
et demandent un rechargement : il vient en 4.3. Sortie attendue de la dernière
commande (une ligne commençant par `AH00558`, sur le nom du serveur, peut la
précéder : elle est sans gravité) :

```text
Syntax OK
```

### 4.2 Demander un mot de passe

Créez d'abord le compte, `PRENOM` étant le nom de connexion de votre choix. La
première commande demande le mot de passe deux fois, puis répond
`Adding password for user PRENOM` ; les deux autres n'affichent rien. Pour un
compte de plus, relancez la première sans `-c`.

```sh
htpasswd -c /etc/apache2/astro.htpasswd PRENOM
chown root:www-data /etc/apache2/astro.htpasswd
chmod 640 /etc/apache2/astro.htpasswd
```

Activez ensuite **une seule** des deux variantes de l'extrait. Ces commandes
n'affichent rien.

Variante A, réseau local sans HTTPS. Le mot de passe circule en clair :
réservez-la à un réseau de confiance.

```sh
sed -i -E 's/^    #(AuthType|AuthName|AuthUserFile|Require) /    \1 /' /etc/apache2/conf-available/astro.conf
```

Variante B, serveur joignable depuis Internet. HTTPS devient obligatoire, et
votre certificat doit déjà être en place
([4.4](#44-un-nom-dhôte-pour-la-page) montre une façon de l'obtenir) :

```sh
sed -i '/^    #<If /,/^    #<\/Else>/s/^    #/    /' /etc/apache2/conf-available/astro.conf
```

Avec la variante B, les navigateurs peuvent aussi retenir pendant un an que ce nom
d'hôte ne se lit qu'en HTTPS. Cela vaut pour tous les sites de ce nom d'hôte, pas
seulement pour celui-ci :

```sh
sed -i 's/^        #\(Header always set Strict\)/        \1/' /etc/apache2/conf-available/astro.conf
```

### 4.3 Appliquer et vérifier

```sh
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://VOTRE-SERVEUR/astro/
```

Dernière ligne attendue : `401` avec la variante A, `301` avec la variante B
(renvoi vers HTTPS). Avec la variante B, la même demande en `https://` doit
répondre `401`. Un `200` veut dire que le mot de passe n'est pas demandé.

Regardez ensuite les en-têtes. Chacun ne doit paraître qu'une fois :

```sh
curl -sI http://VOTRE-SERVEUR/astro/ | grep -iE '^(content-sec|cross|perm|ref|strict|x-[cf])' | cut -d : -f 1 | sort
```

Sortie attendue :

```text
Content-Security-Policy
Cross-Origin-Resource-Policy
Permissions-Policy
Referrer-Policy
X-Content-Type-Options
X-Frame-Options
```

En `https://`, il s'y ajoute `Cross-Origin-Opener-Policy`, et
`Strict-Transport-Security` si vous l'avez activé.

### 4.4 Un nom d'hôte pour la page

Jusqu'ici la page se lit à `http://VOTRE-SERVEUR/astro/`. Pour lui donner son
propre nom, comme `astro.example.org`, ce nom doit déjà désigner votre serveur
dans le DNS. Remplacez `NOM-D-HOTE` par le vôtre :

```sh
install -m 644 -o root -g root /usr/local/src/astroboard/setup/apache-vhost.conf.example /etc/apache2/sites-available/astroboard.conf
sed -i 's/astro\.example\.org/NOM-D-HOTE/' /etc/apache2/sites-available/astroboard.conf
```

Ces commandes n'affichent rien. Si votre page n'est pas dans
`/var/www/html/astro`, dites-le maintenant aux deux fichiers Apache. Ici pour
`/var/www/astroboard`, le dossier donné à `WEB_DIR` dans `astro.conf` ; la
commande n'affiche rien non plus :

```sh
sed -i 's#/var/www/html/astro#/var/www/astroboard#g' /etc/apache2/conf-available/astro.conf /etc/apache2/sites-available/astroboard.conf
```

Activez ensuite le site :

```sh
a2ensite astroboard
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://NOM-D-HOTE/
```

`a2ensite` dit qu'il a activé le site. Suite attendue (`401` à la place de
`200` si la variante A de l'étape 4.2 est déjà faite) :

```text
Syntax OK
200
```

Pour le certificat, Let's Encrypt et son outil `certbot` (paquets `certbot` et
`python3-certbot-apache`) font le nécessaire en une commande, qui crée aussi le
site HTTPS et le renvoi de HTTP vers HTTPS :

```sh
certbot --apache -d NOM-D-HOTE
```

Elle pose quelques questions la première fois, et affiche
`Congratulations! You have successfully enabled HTTPS on https://NOM-D-HOTE`.

Faites alors l'étape [4.2](#42-demander-un-mot-de-passe), variante B, puis
vérifiez :

```sh
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://NOM-D-HOTE/
curl -s -o /dev/null -w '%{http_code}\n' https://NOM-D-HOTE/
curl -sI https://NOM-D-HOTE/ | grep -iE '^(content-sec|cross|perm|ref|strict|x-[cf])' | cut -d : -f 1 | sort
```

Sortie attendue, avec `Strict-Transport-Security` en plus si vous l'avez
activé. Les en-têtes se lisent en `https://` : le renvoi que pose `certbot` en
HTTP n'en porte pas.

```text
Syntax OK
301
401
Content-Security-Policy
Cross-Origin-Opener-Policy
Cross-Origin-Resource-Policy
Permissions-Policy
Referrer-Policy
X-Content-Type-Options
X-Frame-Options
```

Tant que la variante B n'est pas faite, la page reste lisible sous l'ancienne
adresse, avec les mêmes règles : l'extrait de l'étape 4.1 vaut pour les deux.

### 4.5 Avec nginx

Tout ce guide s'applique tel quel à un serveur nginx jusqu'à la partie 3 : son
site par défaut, sous Debian, sert lui aussi `/var/www/html`. À la place des
étapes 4.1 à 4.4, un seul fichier, `setup/nginx-astro.conf.example`, donne à la
page son nom d'hôte, les mêmes en-têtes, les mêmes interdictions, le cache et la
compression. Le nom doit déjà désigner votre serveur dans le DNS.

**Retirez d'abord le site par défaut de nginx.** Tant qu'il est là, les règles
du fichier ne valent que pour le nom d'hôte de la page, et le site par défaut
sert tout `/var/www/html` à qui demande l'adresse du serveur : la page et ses
données resteraient lisibles par là, sous `/astro/`, sans mot de passe ni
en-tête. Une fois ce site retiré, le fichier répond à toutes les demandes, par
le nom comme par l'adresse, avec les mêmes règles. Si vous avez besoin du site
par défaut, installez plutôt la page hors de `/var/www/html`.

```sh
rm /etc/nginx/sites-enabled/default
install -m 644 -o root -g root /usr/local/src/astroboard/setup/nginx-astro.conf.example /etc/nginx/conf.d/astro.conf
sed -i 's/astro\.example\.org/NOM-D-HOTE/g' /etc/nginx/conf.d/astro.conf
```

Ces commandes n'affichent rien. Si votre page n'est pas dans
`/var/www/html/astro`, dites-le au fichier, et donnez ce même dossier à
`certbot` plus bas. Ici pour `/var/www/astroboard` ; la commande n'affiche rien
non plus :

```sh
sed -i 's#/var/www/html/astro#/var/www/astroboard#g' /etc/nginx/conf.d/astro.conf
```

Puis :

```sh
nginx -t && systemctl reload nginx
curl -s -o /dev/null -w '%{http_code}\n' http://NOM-D-HOTE/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/astro/data/app.json
```

Sortie attendue. Le `404` final montre que plus rien ne sert `/var/www/html` :
l'ancien chemin de la page, `/astro/` sous l'adresse du serveur, n'existe plus ;
un `200` voudrait dire que le site par défaut la sert encore. Sous cette
adresse, la page répond désormais à la racine, `/`, avec les mêmes en-têtes et,
plus bas, le même mot de passe.

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
200
404
```

Sur un serveur sans IPv6, `nginx -t` refuse les lignes `listen [::]` : effacez-les
du fichier.

**Mot de passe.** La commande `htpasswd` vient du paquet `apache2-utils` :

```sh
apt install apache2-utils
```

Créez le compte, puis activez le mot de passe. La première commande le demande
deux fois, puis répond `Adding password for user PRENOM` ; les trois autres
n'affichent rien.

```sh
htpasswd -c /etc/nginx/astro.htpasswd PRENOM
chown root:www-data /etc/nginx/astro.htpasswd
chmod 640 /etc/nginx/astro.htpasswd
sed -i -E 's/^    #(auth_basic)/    \1/' /etc/nginx/conf.d/astro.conf
```

Sans la suite, le mot de passe circule en clair : restez-en là sur un réseau
local de confiance seulement.

**HTTPS**, pour un serveur joignable depuis Internet. Demandez d'abord le
certificat (paquet `certbot`) ; l'outil dépose son fichier de contrôle dans la
page, et recharge nginx à chaque renouvellement :

```sh
apt install certbot
certbot certonly --webroot -w /var/www/html/astro -d NOM-D-HOTE --deploy-hook 'systemctl reload nginx'
```

Elle affiche `Successfully received certificate.` et les deux chemins que le
fichier attend. Activez alors HTTPS, puis, si vous le voulez, la consigne
donnée aux navigateurs de ne plus lire ce nom d'hôte qu'en HTTPS pendant un an.
Ces deux commandes n'affichent rien :

```sh
sed -i -E 's/^    #(listen .*443 ssl|ssl_certificate|if \(\$https)/    \1/' /etc/nginx/conf.d/astro.conf
sed -i 's/^    #\(add_header Strict\)/    \1/' /etc/nginx/conf.d/astro.conf
```

**Appliquer et vérifier.**

```sh
nginx -t && systemctl reload nginx
curl -s -o /dev/null -w '%{http_code}\n' http://NOM-D-HOTE/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/astro/data/app.json
curl -sI http://NOM-D-HOTE/ | grep -iE '^(content-sec|cross|perm|ref|strict|x-[cf])' | cut -d : -f 1 | sort
```

Après les deux lignes de `nginx -t`, les deux codes attendus sont `401` avec le
mot de passe seul, `301` avec HTTPS (renvoi vers HTTPS) ; la première demande,
refaite en `https://`, doit alors répondre `401`. Un `200` veut dire que le mot
de passe n'est pas demandé. Viennent ensuite les en-têtes, chacun une seule
fois :

```text
Content-Security-Policy
Cross-Origin-Resource-Policy
Permissions-Policy
Referrer-Policy
X-Content-Type-Options
X-Frame-Options
```

En `https://`, il s'y ajoute `Cross-Origin-Opener-Policy`, et
`Strict-Transport-Security` si vous l'avez activé.

## 5. Mise à jour

Mettez le clone à jour, puis relancez les essais :

```sh
cd /usr/local/src/astroboard
git pull --ff-only
runuser -u www-data -- sh setup/tests/run-tests.sh | tail -n 1
```

Dernière ligne attendue (le nombre de contrôles change d'une version à l'autre) :

```text
# 595 controles, 0 echec(s)
```

Si aucun contrôle n'échoue, installez la page et le script, puis vérifiez la
configuration :

```sh
git -c tar.umask=0022 archive HEAD index.html css js lib catalog img | tar -xf - -C /var/www/html/astro
install -m 755 -o root -g root setup/astro-fetch /usr/local/bin/astro-fetch
runuser -u www-data -- astro-fetch check | tail -n 1
```

Sortie attendue, aux nombres près :

```text
resultat   configuration valide, 1 site(s), 12 source(s) active(s), 6 eteinte(s)
```

Installez toujours le script avant d'ajouter un réglage nouveau : un ancien
script refuse une clé qu'il ne connaît pas, et ne collecte plus rien tant
qu'elle est là. De même, effacez de vos fichiers un réglage que le
[journal des modifications](CHANGELOG.md) dit supprimé : `check` donne le
fichier et la ligne.

Vos fichiers de `/var/www/api_keys/` et le dossier `data/` ne sont pas touchés.
Les mentions des sources que vous avez rallumées dans `index.html`, elles, sont
de nouveau éteintes : rallumez-les
([CREDITS.md](CREDITS.md#if-your-page-is-open-to-the-public)). Rechargez
ensuite (F5) toute page restée ouverte : ses anciens modules ne vont pas avec
les nouveaux fichiers. Un fichier retiré du projet entre deux livraisons reste
en place, sans effet.

L'extrait Apache que vous avez installé ne change pas non plus. Pour voir ce que
celui du projet a de nouveau :

```sh
diff /etc/apache2/conf-available/astro.conf setup/apache-astro.conf.example
```

Elle n'affiche rien si les deux fichiers sont identiques ; sinon les lignes qui
diffèrent, dont celles que vous avez décommentées en 4.2. Avec nginx, comparez
de même `/etc/nginx/conf.d/astro.conf` et `setup/nginx-astro.conf.example` :
votre nom d'hôte et les lignes que vous avez décommentées paraîtront aussi.

## 6. Désinstallation

```sh
cd /
rm -f /etc/cron.d/astro /usr/local/bin/astro-fetch
rm -rf /var/www/html/astro /usr/local/src/astroboard
```

Ces commandes n'affichent rien. Si vous aviez installé l'extrait Apache
(partie 4), retirez-le aussi ; `a2disconf` répond `Conf astro disabled.` :

```sh
a2disconf astro
rm -f /etc/apache2/conf-available/astro.conf /etc/apache2/astro.htpasswd
systemctl reload apache2
```

Si la page avait son propre nom d'hôte (étape 4.4), retirez aussi son site.
`astroboard-le-ssl` n'existe que si `certbot` a créé le site HTTPS : sans lui,
`a2dissite` répond que ce site n'existe pas, sans gravité.

```sh
a2dissite astroboard astroboard-le-ssl
rm -f /etc/apache2/sites-available/astroboard.conf /etc/apache2/sites-available/astroboard-le-ssl.conf
systemctl reload apache2
```

Avec nginx (étape 4.5) ; la première commande n'affiche rien, la seconde les
deux lignes de `nginx -t` :

```sh
rm -f /etc/nginx/conf.d/astro.conf /etc/nginx/astro.htpasswd
nginx -t && systemctl reload nginx
```

Un certificat Let's Encrypt se retire avec
`certbot delete --cert-name NOM-D-HOTE`.

Les fichiers de `/var/www/api_keys/` (configuration et clés) sont à retirer à
la main si vous n'en avez plus l'usage.
