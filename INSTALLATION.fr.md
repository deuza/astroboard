# Installer Astro

Ce guide va du serveur nu au tableau de bord réglé pour vos lieux.

Pour comprendre le fonctionnement, connaître tous les réglages ou dépanner,
voyez [TECHNICAL.fr.md](TECHNICAL.fr.md). Présentation générale :
[README.fr.md](README.fr.md). English version:
[INSTALLATION.md](INSTALLATION.md).

## Sommaire

1. [Ce qu'il vous faut](#1-ce-quil-vous-faut)
2. [Installation pas à pas](#2-installation-pas-à-pas)
3. [Régler vos lieux](#3-régler-vos-lieux)
4. [Protéger l'accès (facultatif)](#4-protéger-laccès-facultatif)
5. [Mise à jour](#5-mise-à-jour)
6. [Désinstallation](#6-désinstallation)

## 1. Ce qu'il vous faut

- Un serveur Debian 13 (Trixie) ou voisin, avec Apache et un accès root.
- Les paquets `curl` et `jq`. Le reste (sh, flock, logger, runuser, awk, sed,
  cron) fait partie du système de base.

```sh
apt install curl jq
command -v curl jq flock logger runuser
```

Sortie attendue de la seconde commande :

```text
/usr/bin/curl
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

Votre serveur est joignable depuis Internet ? Protégez l'accès
([partie 4](#4-protéger-laccès-facultatif)) avant l'étape 2.6.

### 2.1 Décompresser l'archive

```sh
install -d -m 755 /var/www/html/astro
tar -xzf astro-1.0.0.tar.gz -C /var/www/html/astro
LC_ALL=C ls /var/www/html/astro | xargs
```

Sortie attendue :

```text
CREDITS.md INSTALLATION.fr.md INSTALLATION.md LICENSE README.fr.md README.md TECHNICAL.fr.md TECHNICAL.md catalog css img index.html js lib local setup
```

### 2.2 Passer les essais hors ligne

Le script de collecte est livré avec 382 contrôles qui tournent sans réseau
et sans clé, contre de faux services. Ils n'écrivent que dans un dossier
temporaire.

```sh
runuser -u www-data -- sh /var/www/html/astro/setup/tests/run-tests.sh | tail -n 3
```

Sortie attendue (une à deux minutes) :

```text
ok 381 - verrou occupe : le message le dit
ok 382 - verrou libere : la commande passe
# 382 controles, 0 echec(s)
```

### 2.3 Installer le script et les fichiers de configuration

```sh
install -m 755 -o root -g root /var/www/html/astro/setup/astro-fetch /usr/local/bin/astro-fetch
install -d -m 750 -o root -g www-data /var/www/api_keys /var/www/api_keys/astro-sites
install -m 640 -o root -g www-data /var/www/html/astro/setup/astro.conf.example /var/www/api_keys/astro.conf
install -m 640 -o root -g www-data /var/www/html/astro/setup/site.conf.example /var/www/api_keys/astro-sites/10-paris.conf
install -d -m 755 -o www-data -g www-data /var/www/html/astro/data
astro-fetch -V
```

Sortie attendue :

```text
astro-fetch 1.0.0
```

Si `/var/www/api_keys` existe déjà, la deuxième commande remet son
propriétaire, son groupe et ses droits à `root:www-data`, `750` : assurez-vous
que rien d'autre n'a besoin d'un autre réglage. Si `astro.conf` y existe déjà,
la troisième commande le remplace : mettez-le de côté d'abord.

### 2.4 Décrire votre lieu

Le fichier `10-paris.conf` décrit Paris. Renommez-le et réglez-le pour votre
lieu : quatre lignes suffisent (`SITE_NAME`, `SITE_LAT`, `SITE_LON`,
`SITE_TZ`).

```sh
mv /var/www/api_keys/astro-sites/10-paris.conf /var/www/api_keys/astro-sites/10-maison.conf
vi /var/www/api_keys/astro-sites/10-maison.conf
```

Vos coordonnées sont en degrés, minutes et secondes ? Voyez
[3.3](#33-convertir-des-coordonnées-en-degrés-minutes-et-secondes). Pour un
second lieu, voyez [3.2](#32-ajouter-ou-retirer-un-lieu).
Vous pouvez aussi garder Paris pour un premier essai et y revenir plus tard.

### 2.5 Vérifier la configuration

`astro-fetch` refuse de tourner sous root : il se lance sous l'utilisateur du
serveur web. La commande `check` ne fait aucune requête réseau.

```sh
runuser -u www-data -- astro-fetch check
```

Sortie attendue avec les fichiers d'exemple, sans aucune clé :

```text
astro-fetch 1.0.0 - verification sans reseau
conf       /var/www/api_keys/astro.conf
sites      /var/www/api_keys/astro-sites, 1 site(s)
langue     auto
donnees    /var/www/html/astro/data, inscriptible
[general]
source     kp           active
source     aurora       active
source     sun          active
source     tle          eteinte  cle absente
source     neo          eteinte  cle absente
[site paris]
fichier    10-paris.conf
lieu       Paris par defaut (SITE_LAT et SITE_LON vides)
fuseau     Europe/Paris
altitude   lue chez Open-Meteo
materiel   aucun : oeil nu
source     elevation    active
source     lights       active
source     forecast     active
source     grid         active
source     air          active
source     seeing       active
source     meteofrance  eteinte  aucune station Meteo-France pour ce site
source     metar        eteinte  aucun aerodrome METAR pour ce site
source     clouds       eteinte  desactivee dans la conf
source     passes       eteinte  cle absente
resultat   configuration valide, 1 site(s), 9 source(s) active(s), 6 eteinte(s)
```

Avec votre propre fichier, la section porte l'identifiant de votre lieu
(`[site maison]`) et sa ligne `lieu` devient :

```text
lieu       defini dans la conf, publie a 2 decimale(s), envoye a 2 decimale(s)
```

`check` n'affiche jamais vos coordonnées. Une erreur de configuration est
nommée avec son fichier, et avec sa ligne ou le nom du réglage fautif ; rien
n'est collecté tant qu'elle n'est pas corrigée.

### 2.6 Première collecte

```sh
runuser -u www-data -- astro-fetch -v all
```

Sortie attendue avec les fichiers d'exemple (une à deux minutes) :

```text
[general]
kp           ok
aurora       ok
sun          ok
tle          eteinte  cle absente
neo          eteinte  cle absente
[site paris]
elevation    ok
lights       ok
forecast     ok
grid         ok
air          ok
seeing       ok
meteofrance  eteinte  aucune station Meteo-France pour ce site
metar        eteinte  aucun aerodrome METAR pour ce site
clouds       eteinte  desactivee dans la conf
passes       eteinte  cle absente
bilan : 9 rafraichie(s), 0 en echec, 0 a jour, 6 eteinte(s)
```

Une source en panne s'écrit `ECHEC` suivi de la cause (`HTTP 429`,
`delai depasse`...). Ce n'est pas bloquant : son dernier fichier valide reste
en place et le cron réessaiera un quart d'heure plus tard.

### 2.7 Ouvrir la page

Ouvrez `http://VOTRE-SERVEUR/astro/` dans un navigateur. Vous devez voir
l'onglet "Ce soir" de votre lieu, avec la frise des sept prochaines nuits.
Si la page annonce que les données sont introuvables, la collecte n'a pas
encore écrit dans `data/` : reprenez l'étape 2.6.

### 2.8 Planifier la collecte

```sh
install -m 644 -o root -g root /var/www/html/astro/setup/astro.cron /etc/cron.d/astro
```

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
[site paris]
SOURCE       ETAT     AGE      DETAIL
elevation    ok       5 min
lights       ok       5 min
forecast     ok       5 min
grid         ok       5 min
air          ok       5 min
seeing       ok       5 min
meteofrance  eteinte  -        aucune station Meteo-France pour ce site
metar        eteinte  -        aucun aerodrome METAR pour ce site
clouds       eteinte  -        desactivee dans la conf
passes       eteinte  -        cle absente
```

Le fichier de `/etc/cron.d` doit appartenir à root, n'être modifiable que par
lui, et son nom ne doit contenir aucun point : sinon cron l'ignore.

### 2.9 Retirer setup/ de la racine servie

Le dossier `setup/` ne sert qu'à l'installation. Rangez-le hors du site :

```sh
install -d -m 755 /usr/local/share/astro
mv /var/www/html/astro/setup /usr/local/share/astro/setup
LC_ALL=C ls /var/www/html/astro | xargs
```

Sortie attendue :

```text
CREDITS.md INSTALLATION.fr.md INSTALLATION.md LICENSE README.fr.md README.md TECHNICAL.fr.md TECHNICAL.md catalog css data img index.html js lib local
```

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

Si `auto` répond qu'une collecte est déjà en cours, le cron tournait à cet
instant : relancez-le une minute plus tard.

### 3.2 Ajouter ou retirer un lieu

Chaque fichier `.conf` du dossier `astro-sites/` décrit un lieu. À partir de
deux lieux, chacun a son bouton en haut de la page.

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

Exemple d'un second lieu, au Texas (avant l'étape 2.9, le fichier d'exemple se
trouve encore dans `/var/www/html/astro/setup/`) :

```sh
install -m 640 -o root -g www-data /usr/local/share/astro/setup/site.conf.example /var/www/api_keys/astro-sites/20-amie.conf
vi /var/www/api_keys/astro-sites/20-amie.conf
runuser -u www-data -- astro-fetch check | tail -n 1
```

Sortie attendue :

```text
resultat   configuration valide, 2 site(s), 15 source(s) active(s), 10 eteinte(s)
```

Les nombres de sources dépendent de vos clés et de vos identifiants.

### 3.3 Convertir des coordonnées en degrés, minutes et secondes

`SITE_LAT` et `SITE_LON` s'écrivent en degrés décimaux : nord et est
positifs, sud et ouest négatifs. Si vos coordonnées se présentent sous la
forme `48°51'30" N, 2°17'40" E`, convertissez-les :

```text
décimal = degrés + minutes / 60 + secondes / 3600
```

```sh
awk 'BEGIN { printf "%.4f\n", 48 + 51/60 + 30/3600 }'
awk 'BEGIN { printf "%.4f\n", 2 + 17/60 + 40/3600 }'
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
  publication.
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

Une clé par fichier, sur une seule ligne, lisible par `www-data` et
modifiable par root seul :

```sh
vi /var/www/api_keys/nasa.key
chown root:www-data /var/www/api_keys/nasa.key
chmod 640 /var/www/api_keys/nasa.key
```

| Fichier | Service | Sert à | Sans la clé |
| --- | --- | --- | --- |
| `nasa.key` | NASA, api.nasa.gov | Géocroiseurs | Bloc absent |
| `space.key` | N2YO | Passages visibles et orbites des satellites | Onglet Satellites sans données |
| `meteofrance.key` | Météo-France, API "Données Publiques d'Observation" | Mesures au sol toutes les 6 minutes | Bloc absent, le METAR prend le relais |

Chaque service délivre sa clé gratuitement après inscription sur son site.
Aucune clé ne passe en argument d'une commande, ne finit dans `data/` ni dans
un journal.

### 3.6 Échéance de la clé Météo-France

Une clé Météo-France a une durée de vie fixée à sa création, comme
l'abonnement à l'API. Notez son échéance ici :

- clé de cette installation : créée le 22 décembre 2026, valable 2 ans. À
  renouveler **avant le 22 décembre 2028**.

Une clé expirée se voit dans `astro-fetch status` : la source `meteofrance`
passe en `ECHEC` avec un code HTTP d'erreur (401 ou 403 en général), et le
bloc des mesures au sol se signale périmé dans la page. Remplacez alors le
contenu de `meteofrance.key` par la nouvelle clé ; rien d'autre n'est à
changer.

### 3.7 Trouver vos identifiants

**METAR** : le code OACI à quatre lettres de l'aérodrome le plus proche
(`LFPO` pour Orly, `KDFW` pour Dallas-Fort Worth).

**Stations Météo-France** : identifiants à 8 chiffres, zéro de tête compris.
La liste complète se lit avec votre clé :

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

**SQM et Bortle** : deux nombres lus sur une carte de pollution lumineuse
(calque "World Atlas 2015" de lightpollutionmap.info), par exemple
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
| 2 | Grossissement | Le mot `capteur` |
| 3 | Diamètre en mm | Diamètre en mm |
| 4, facultatif | Champ en degrés | Champ en minutes d'arc, les deux côtés |
| 5, facultatif | - | Magnitude limite annoncée par le fabricant |

- Un champ donné en mètres à 1000 m se divise par 17,45 : 114 m donnent 6,5
  degrés.
- Avec un oculaire, le grossissement est la focale du tube divisée par celle
  de l'oculaire, et le champ est le champ apparent de l'oculaire divisé par
  le grossissement.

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
- `SHOW_LOGOS=1` : affiche dans le pied de page les images posées dans le
  dossier `local/`. Leur usage relève de votre responsabilité
  ([sécurité et vie privée](TECHNICAL.fr.md#7-sécurité-et-vie-privée)).
- `LANG_DEFAULT` : langue du premier affichage. Avec `auto`, la page suit le
  navigateur de chaque visiteur : français s'il est réglé en français, anglais
  sinon. `fr` ou `en` imposent la langue. Le bouton de bascule reste
  disponible dans tous les cas, et chaque navigateur retient le choix fait.

## 4. Protéger l'accès (facultatif)

Sans protection, la page et `data/` sont servis à quiconque peut joindre le
serveur. Un accès protégé est déjà en place chez vous ? Passez cette partie.

Le dossier `setup/` contient un extrait Apache, `apache-astro.conf.example`. Il
interdit de lister les dossiers, règle le cache et la compression, et peut
demander un mot de passe. **Tant que l'étape 4.2 n'est pas faite, il n'en
demande aucun.**

### 4.1 Installer l'extrait

Avant l'étape 2.9, remplacez `/usr/local/share/astro/setup/` par
`/var/www/html/astro/setup/` dans la première commande.

```sh
install -m 644 -o root -g root /usr/local/share/astro/setup/apache-astro.conf.example /etc/apache2/conf-available/astro.conf
a2enmod headers deflate
a2enconf astro
apache2ctl configtest
```

Sortie attendue de la dernière commande (une ligne commençant par `AH00558`,
sur le nom du serveur, peut la précéder : elle est sans gravité) :

```text
Syntax OK
```

### 4.2 Demander un mot de passe

Créez d'abord le compte. La commande demande le mot de passe deux fois ; pour
un compte de plus, relancez-la sans `-c`.

```sh
htpasswd -c /etc/apache2/astro.htpasswd PRENOM
chown root:www-data /etc/apache2/astro.htpasswd
chmod 640 /etc/apache2/astro.htpasswd
```

Activez ensuite **une seule** des deux variantes de l'extrait.

Variante A, réseau local sans HTTPS. Le mot de passe circule en clair :
réservez-la à un réseau de confiance.

```sh
sed -i -E 's/^    #(AuthType|AuthName|AuthUserFile|Require) /    \1 /' /etc/apache2/conf-available/astro.conf
```

Variante B, serveur joignable depuis Internet. HTTPS devient obligatoire, et
votre certificat doit déjà être en place :

```sh
sed -i '/^    #<If /,/^    #<\/Else>/s/^    #/    /' /etc/apache2/conf-available/astro.conf
```

### 4.3 Appliquer et vérifier

```sh
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://VOTRE-SERVEUR/astro/
```

Dernière ligne attendue : `401` avec la variante A, `301` avec la variante B
(renvoi vers HTTPS). Avec la variante B, la même demande en `https://` doit
répondre `401`. Un `200` veut dire que le mot de passe n'est pas demandé.

## 5. Mise à jour

Décompressez la nouvelle archive par-dessus l'ancienne, relancez les essais,
réinstallez le script, remplacez la copie rangée de `setup/`, puis lancez
`check` :

```sh
tar -xzf astro-1.0.0.tar.gz -C /var/www/html/astro
runuser -u www-data -- sh /var/www/html/astro/setup/tests/run-tests.sh | tail -n 1
install -m 755 -o root -g root /var/www/html/astro/setup/astro-fetch /usr/local/bin/astro-fetch
rm -rf /usr/local/share/astro/setup
mv /var/www/html/astro/setup /usr/local/share/astro/setup
runuser -u www-data -- astro-fetch check
```

Installez toujours le script avant d'ajouter un réglage nouveau : un ancien
script refuse une clé qu'il ne connaît pas, et ne collecte plus rien tant
qu'elle est là.

La deuxième commande doit finir par `0 echec(s)`. Vos fichiers de
`/var/www/api_keys/` et le dossier `data/` ne sont pas touchés. Rechargez
ensuite (F5) toute page restée ouverte : ses anciens modules ne vont pas avec
les nouveaux fichiers. Un fichier retiré du projet entre deux livraisons reste
en place, sans effet.

## 6. Désinstallation

```sh
rm -f /etc/cron.d/astro /usr/local/bin/astro-fetch
rm -rf /var/www/html/astro /usr/local/share/astro
```

Si vous aviez installé l'extrait Apache (partie 4), retirez-le aussi :

```sh
a2disconf astro
rm -f /etc/apache2/conf-available/astro.conf /etc/apache2/astro.htpasswd
systemctl reload apache2
```

Les fichiers de `/var/www/api_keys/` (configuration et clés) sont à retirer à
la main si vous n'en avez plus l'usage.
