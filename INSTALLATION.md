# Installing Astro

This guide goes from a bare server to a dashboard set up for your own sites.

To understand how it works, look up every setting or troubleshoot, see
[TECHNICAL.md](TECHNICAL.md). Overview: [README.md](README.md). Version
française : [INSTALLATION.fr.md](INSTALLATION.fr.md).

The messages of the collection script are in French; the expected outputs
below are quoted as the script prints them, with a glossary in
[2.5](#25-check-the-configuration).

## Contents

1. [What you need](#1-what-you-need)
2. [Step-by-step installation](#2-step-by-step-installation)
3. [Setting up your sites](#3-setting-up-your-sites)
4. [Protecting access (optional)](#4-protecting-access-optional)
5. [Updating](#5-updating)
6. [Uninstalling](#6-uninstalling)

## 1. What you need

- A Debian 13 (Trixie) server or similar, with Apache and root access.
- The `curl` and `jq` packages. Everything else (sh, flock, logger, runuser,
  awk, sed, cron) is part of the base system.

```sh
apt install curl jq
command -v curl jq flock logger runuser
```

Expected output of the second command:

```text
/usr/bin/curl
/usr/bin/jq
/usr/bin/flock
/usr/bin/logger
/usr/sbin/runuser
```

API keys are optional: a source whose key is missing switches itself off
without any error, and its block disappears from the page. See
[3.5](#35-api-keys).

## 2. Step-by-step installation

Run every command as root. Each step gives the expected output: if yours
differs, stop and see [Troubleshooting](TECHNICAL.md#6-troubleshooting).

Is your server reachable from the Internet? Protect access
([part 4](#4-protecting-access-optional)) before step 2.6.

### 2.1 Unpack the archive

```sh
install -d -m 755 /var/www/html/astro
tar -xzf astro-1.0.0.tar.gz -C /var/www/html/astro
LC_ALL=C ls /var/www/html/astro | xargs
```

Expected output:

```text
CREDITS.md INSTALLATION.fr.md INSTALLATION.md LICENSE README.fr.md README.md TECHNICAL.fr.md TECHNICAL.md catalog css img index.html js lib local setup
```

### 2.2 Run the offline tests

The collection script ships with 382 checks that run with no network and no
key, against fake services. They only write to a temporary directory.

```sh
runuser -u www-data -- sh /var/www/html/astro/setup/tests/run-tests.sh | tail -n 3
```

Expected output (one to two minutes):

```text
ok 381 - verrou occupe : le message le dit
ok 382 - verrou libere : la commande passe
# 382 controles, 0 echec(s)
```

### 2.3 Install the script and the configuration files

```sh
install -m 755 -o root -g root /var/www/html/astro/setup/astro-fetch /usr/local/bin/astro-fetch
install -d -m 750 -o root -g www-data /var/www/api_keys /var/www/api_keys/astro-sites
install -m 640 -o root -g www-data /var/www/html/astro/setup/astro.conf.example /var/www/api_keys/astro.conf
install -m 640 -o root -g www-data /var/www/html/astro/setup/site.conf.example /var/www/api_keys/astro-sites/10-paris.conf
install -d -m 755 -o www-data -g www-data /var/www/html/astro/data
astro-fetch -V
```

Expected output:

```text
astro-fetch 1.0.0
```

If `/var/www/api_keys` already exists, the second command resets its owner,
group and mode (`root:www-data`, `750`): make sure nothing else needs another
setting. If `astro.conf` already exists there, the third command replaces it:
set it aside first.

### 2.4 Describe your site

The file `10-paris.conf` describes Paris. Rename it and edit it for your own
site: four lines are enough (`SITE_NAME`, `SITE_LAT`, `SITE_LON`, `SITE_TZ`).

```sh
mv /var/www/api_keys/astro-sites/10-paris.conf /var/www/api_keys/astro-sites/10-home.conf
vi /var/www/api_keys/astro-sites/10-home.conf
```

Are your coordinates in degrees, minutes and seconds? See
[3.3](#33-converting-degrees-minutes-and-seconds). For a second site, see
[3.2](#32-adding-or-removing-a-site). You may also keep Paris for a
first try and come back to this later.

### 2.5 Check the configuration

`astro-fetch` refuses to run as root: it runs as the web server user. The
`check` command makes no network request.

```sh
runuser -u www-data -- astro-fetch check
```

Expected output with the example files and no key:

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

With your own file, the section carries the identifier of your site
(`[site home]`) and its `lieu` line becomes:

```text
lieu       defini dans la conf, publie a 2 decimale(s), envoye a 2 decimale(s)
```

`check` never prints your coordinates. A configuration error is reported with
its file, and with its line or the name of the setting at fault; nothing is
fetched until it is fixed.

Glossary: `active` = on, `eteinte` = off, `cle absente` = key missing,
`aucune station Meteo-France pour ce site` = no Météo-France station for this
site, `aucun aerodrome METAR pour ce site` = no METAR airfield for this site,
`aucun satellite dans SAT_IDS` = no satellite in SAT_IDS, `desactivee dans la
conf` = disabled in the settings, `materiel` = equipment, `oeil nu` = naked
eye, `ECHEC` = failed, `a jour` = up to date, `erreur signalee par le service`
= error reported by the service.

### 2.6 First collection

```sh
runuser -u www-data -- astro-fetch -v all
```

Expected output with the example files (one to two minutes):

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

A failing source reads `ECHEC` followed by the cause (`HTTP 429`,
`delai depasse` for a timeout...). This does not block anything: its last
valid file stays in place and cron retries fifteen minutes later.

### 2.7 Open the page

Open `http://YOUR-SERVER/astro/` in a browser. You should see the "Tonight"
tab of your site, with the strip of the next seven nights. If the page says
the data cannot be found, the collection has not written to `data/` yet: go
back to step 2.6.

### 2.8 Schedule the collection

```sh
install -m 644 -o root -g root /var/www/html/astro/setup/astro.cron /etc/cron.d/astro
```

A single cron line is enough, whatever the number of sites: every five
minutes, `astro-fetch auto` refreshes only the sources that are due. Ten
minutes later, check:

```sh
runuser -u www-data -- astro-fetch status
```

Expected output (ages vary; apart from `elevation` and `lights`, which are
fetched once and simply grow older, none should exceed the period of its
source by more than a few minutes):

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

The file in `/etc/cron.d` must belong to root, be writable by root only, and
its name must not contain a dot: otherwise cron ignores it.

### 2.9 Move setup/ out of the served root

The `setup/` directory is only needed for installation. Store it outside the
site:

```sh
install -d -m 755 /usr/local/share/astro
mv /var/www/html/astro/setup /usr/local/share/astro/setup
LC_ALL=C ls /var/www/html/astro | xargs
```

Expected output:

```text
CREDITS.md INSTALLATION.fr.md INSTALLATION.md LICENSE README.fr.md README.md TECHNICAL.fr.md TECHNICAL.md catalog css data img index.html js lib local
```

## 3. Setting up your sites

The settings live in two kinds of files, outside the served root:

- `/var/www/api_keys/astro.conf`: what applies to the whole application;
- `/var/www/api_keys/astro-sites/*.conf`: one file per site.

The full list of settings, with their default values, is in
[TECHNICAL.md](TECHNICAL.md#3-configuration-every-key).

### 3.1 Changing a setting

One `KEY=value` line per setting. After every change, check then apply:

```sh
runuser -u www-data -- astro-fetch check
runuser -u www-data -- astro-fetch auto
```

If `auto` answers that a collection is already running ("une collecte est
deja en cours"), cron was at work at that moment: run it again a minute
later.

### 3.2 Adding or removing a site

Each `.conf` file in the `astro-sites/` directory describes one site. From two
sites on, each has its button at the top of the page.

- **Adding**: drop a file, then run `check` and `auto`. The button appears in
  the page; nothing else needs to change. Twelve sites at most.
- **File name**: unaccented letters, digits, hyphens and underscores, then
  `.conf`. A name with an accent or a space is rejected, and nothing is
  fetched until it is fixed. A file that does not end in `.conf` is ignored.
- **Order of the buttons**: the alphabetical order of the file names. A
  numeric prefix sets it: `10-home.conf` comes before `20-friend.conf`.
- **Text of the button**: the name of the site (`SITE_NAME`). With
  `SITE_LABEL="First name"`, the button shows that first name, and the name of
  the site goes below it in small print. The browser tab shows that text too;
  everywhere else, the page keeps the name of the site.
- **Removing**: delete its file. Its data directory is removed at the
  next collection, except for the last site: with no site file left, the
  dashboard falls back to Paris and keeps that directory. Remove it by hand:
  `rm -r /var/www/html/astro/data/sites/IDENT`, where `IDENT` is the file name
  without its prefix and extension, in lower case (`friend` for
  `20-friend.conf`).

Example of a second site, in Texas (before step 2.9, the example file is still
in `/var/www/html/astro/setup/`):

```sh
install -m 640 -o root -g www-data /usr/local/share/astro/setup/site.conf.example /var/www/api_keys/astro-sites/20-friend.conf
vi /var/www/api_keys/astro-sites/20-friend.conf
runuser -u www-data -- astro-fetch check | tail -n 1
```

Expected output:

```text
resultat   configuration valide, 2 site(s), 15 source(s) active(s), 10 eteinte(s)
```

The source counts depend on your keys and identifiers.

### 3.3 Converting degrees, minutes and seconds

`SITE_LAT` and `SITE_LON` are written in decimal degrees: north and east
positive, south and west negative. If your coordinates look like
`48°51'30" N, 2°17'40" E`, convert them:

```text
decimal = degrees + minutes / 60 + seconds / 3600
```

```sh
awk 'BEGIN { printf "%.4f\n", 48 + 51/60 + 30/3600 }'
awk 'BEGIN { printf "%.4f\n", 2 + 17/60 + 40/3600 }'
```

Expected output:

```text
48.8583
2.2944
```

That is `SITE_LAT=48.8583` and `SITE_LON=2.2944`. In the south and in the
west, put a minus sign in front of the result: `74°2'40" W` is written
`SITE_LON=-74.0444`. Four decimals are plenty (about ten meters). A decimal
comma is accepted: `48,8583` means `48.8583`.

### 3.4 Blurring the position

The real position only lives in the site file. It is rounded before any
outgoing request and before anything is published to `data/`.

| Decimals | Precision |
| --- | --- |
| `2` | about 1 km (default) |
| `1` | about 10 km |
| `0` | about 100 km |

- `PUBLIC_ROUND` sets the position published in the page. Requests follow it
  on their own: they are never more precise than what is published.
- `REQUEST_ROUND` alone only blurs what goes to the external services.
- At `1`, the weather is still that of the neighborhood; at `0`, it becomes
  that of the region. Rise and set times only move by a few seconds to a few
  minutes.
- The precision never goes beyond two decimals: a larger value is rejected.
- Blurring the position does not hide everything: the METAR airfield and the
  Météo-France stations you choose are published with their name and
  position, and point to your area. If that matters to you, pick more distant
  ones or leave them empty, and choose a neutral `SITE_NAME` and
  `SITE_LABEL`.

### 3.5 API keys

One key per file, on a single line, readable by `www-data` and writable by
root only:

```sh
vi /var/www/api_keys/nasa.key
chown root:www-data /var/www/api_keys/nasa.key
chmod 640 /var/www/api_keys/nasa.key
```

| File | Service | Used for | Without the key |
| --- | --- | --- | --- |
| `nasa.key` | NASA, api.nasa.gov | Near-Earth objects | Block absent |
| `space.key` | N2YO | Visible passes and orbits of the satellites | Satellites tab without data |
| `meteofrance.key` | Météo-France, "Données Publiques d'Observation" API | Ground measurements every 6 minutes | Block absent, the METAR takes over |

Each service issues its key free of charge after you register on its site.
No key is ever passed as a command argument, written to `data/` or logged.

### 3.6 Expiry of the Météo-France key

A Météo-France key has a lifetime set when it is created, like the
subscription to the API. Write its expiry date here:

- key of this installation: created on 22 December 2026, valid for 2 years.
  Renew it **before 22 December 2028**.

An expired key shows in `astro-fetch status`: the `meteofrance` source turns
to `ECHEC` with an HTTP error code (usually 401 or 403), and the ground
measurements block is flagged as stale in the page. Replace the content of
`meteofrance.key` with the new key; nothing else needs to change.

### 3.7 Finding your identifiers

**METAR**: the four-letter ICAO code of the nearest airfield (`LFPO` for
Paris-Orly, `KDFW` for Dallas-Fort Worth).

**Météo-France stations**: 8-digit identifiers, leading zero included. The
full list can be read with your key:

```sh
printf 'header = "apikey: %s"\n' "$(cat /var/www/api_keys/meteofrance.key)" |
    curl -s -K - 'https://public-api.meteofrance.fr/public/DPObs/v2/liste-stations' | head -n 3
```

Expected output:

```text
Id_station;Id_omm;Nom_usuel;Latitude;Longitude;Altitude;Date_ouverture;Pack
01014002;;ARBENT;46.278167;5.669000;534;2003-10-01;RADOME
01027003;;BALAN_AERO;45.833000;5.106667;196;2014-05-26;ETENDU
```

Not every station measures everything: pick one for temperature, one for
wind, one for visibility (the same station may hold several roles).

**SQM and Bortle**: two numbers read on a light pollution map (the "World
Atlas 2015" layer of lightpollutionmap.info), for instance `SQM=21.65` and
`BORTLE=4`.

### 3.8 Describing your equipment

Each site has its own, in its own file: one `INSTRUMENT` line per instrument,
twelve at most. This is the only key that may appear several times. With no
such line, everything is judged with the naked eye.

```text
INSTRUMENT="Binoculars 10x50 ; 10 ; 50 ; 6.5"
INSTRUMENT="Digital telescope ; sensor ; 114 ; 34.2x45.6 ; 18.2"
```

The fields are separated by semicolons:

| Rank | Binoculars, refractor or telescope with an eyepiece | Digital telescope, camera |
| --- | --- | --- |
| 1 | Name, 60 characters at most | Name, 60 characters at most |
| 2 | Magnification | The word `sensor` (or `capteur`) |
| 3 | Aperture in mm | Aperture in mm |
| 4, optional | True field in degrees | Field in arcminutes, both sides |
| 5, optional | - | Limiting magnitude announced by the maker |

- A field given in meters at 1000 m is divided by 17.45: 114 m gives 6.5
  degrees. A field given in feet at 1000 yards is divided by 52.4.
- With an eyepiece, the magnification is the focal length of the tube divided
  by that of the eyepiece, and the true field is the apparent field of the
  eyepiece divided by the magnification.

`check` shows each line the way it was understood (`champ` = field,
`capteur` = sensor):

```text
materiel   Binoculars 10x50 : 10x, 50 mm, champ 6.5 degres
materiel   Digital telescope : capteur, 114 mm, champ 34.2 x 45.6 minutes d'arc, magnitude 18.2
```

This equipment drives tonight's targets (Sky tab), the verdict on the planets
and the instrument table (Site tab). It is published in the page along with
the other settings of the site.

### 3.9 Personalizing the page

Three settings of `astro.conf`:

- `DEDICATED_TO="First name"`: writes "Dedicated to ..." at the bottom of the
  page, followed by a heart ("Dédié à ..." in French).
- `SHOW_LOGOS=1`: shows in the footer the images placed in the `local/`
  directory. Using them is your own responsibility
  ([security and privacy](TECHNICAL.md#7-security-and-privacy)).
- `LANG_DEFAULT`: language on first display. With `auto`, the page follows the
  browser of each visitor: French if it is set to French, English otherwise.
  `fr` or `en` force the language. The toggle button is always available, and
  each browser remembers the choice made.

## 4. Protecting access (optional)

Without protection, the page and `data/` are served to anyone who can reach the
server. Is access to your server already protected? Skip this part.

The `setup/` directory holds an Apache snippet, `apache-astro.conf.example`. It
forbids directory listings, sets the cache and the compression, and can ask
for a password. **Until step 4.2 is done, it asks for none.**

### 4.1 Install the snippet

Before step 2.9, replace `/usr/local/share/astro/setup/` with
`/var/www/html/astro/setup/` in the first command.

```sh
install -m 644 -o root -g root /usr/local/share/astro/setup/apache-astro.conf.example /etc/apache2/conf-available/astro.conf
a2enmod headers deflate
a2enconf astro
apache2ctl configtest
```

Expected output of the last command (a line starting with `AH00558`, about
the server name, may come first: it is harmless):

```text
Syntax OK
```

### 4.2 Ask for a password

Create the account first. The command asks for the password twice; for one
more account, run it again without `-c`.

```sh
htpasswd -c /etc/apache2/astro.htpasswd NAME
chown root:www-data /etc/apache2/astro.htpasswd
chmod 640 /etc/apache2/astro.htpasswd
```

Then enable **only one** of the two variants of the snippet.

Variant A, local network without HTTPS. The password travels in clear text:
keep it for a network you trust.

```sh
sed -i -E 's/^    #(AuthType|AuthName|AuthUserFile|Require) /    \1 /' /etc/apache2/conf-available/astro.conf
```

Variant B, server reachable from the Internet. HTTPS becomes mandatory, and
your certificate must already be in place:

```sh
sed -i '/^    #<If /,/^    #<\/Else>/s/^    #/    /' /etc/apache2/conf-available/astro.conf
```

### 4.3 Apply and check

```sh
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://YOUR-SERVER/astro/
```

Expected last line: `401` with variant A, `301` with variant B (redirect to
HTTPS). With variant B, the same request over `https://` must answer `401`. A
`200` means that the password is not asked for.

## 5. Updating

Unpack the new archive over the old one, run the tests again, reinstall the
script, replace the stored copy of `setup/`, then run `check`:

```sh
tar -xzf astro-1.0.0.tar.gz -C /var/www/html/astro
runuser -u www-data -- sh /var/www/html/astro/setup/tests/run-tests.sh | tail -n 1
install -m 755 -o root -g root /var/www/html/astro/setup/astro-fetch /usr/local/bin/astro-fetch
rm -rf /usr/local/share/astro/setup
mv /var/www/html/astro/setup /usr/local/share/astro/setup
runuser -u www-data -- astro-fetch check
```

Always install the script before you add a new setting: an older script rejects
a key it does not know, and fetches nothing as long as it is there.

The second command must end with `0 echec(s)`. Your files in
`/var/www/api_keys/` and the `data/` directory are left untouched. Then
reload (F5) every page left open: its old modules do not go with the new
files. A file dropped from the project between two releases stays in place,
with no effect.

## 6. Uninstalling

```sh
rm -f /etc/cron.d/astro /usr/local/bin/astro-fetch
rm -rf /var/www/html/astro /usr/local/share/astro
```

If you installed the Apache snippet (part 4), remove it as well:

```sh
a2disconf astro
rm -f /etc/apache2/conf-available/astro.conf /etc/apache2/astro.htpasswd
systemctl reload apache2
```

The files in `/var/www/api_keys/` (settings and keys) are yours to remove by
hand if you no longer need them.
