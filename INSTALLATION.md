# Installing Astro Board

This guide goes from a bare server to a dashboard set up for your own sites.

To understand how it works, look up every setting or troubleshoot, see
[TECHNICAL.md](TECHNICAL.md). Overview: [README.md](README.md). Version
française : [INSTALLATION.fr.md](INSTALLATION.fr.md).

The messages of the collection script are in French; the expected outputs
below are quoted as the script prints them, with a glossary in
[2.4](#24-check-the-configuration).

## Contents

1. [What you need](#1-what-you-need)
2. [Step-by-step installation](#2-step-by-step-installation)
3. [Setting up your sites](#3-setting-up-your-sites)
4. [Hardening the web server (optional)](#4-hardening-the-web-server-optional)
5. [Updating](#5-updating)
6. [Uninstalling](#6-uninstalling)

## 1. What you need

- A Debian 13 (Trixie) server or similar, with Apache (or nginx, see
  [4.5](#45-with-nginx)) and root access.
- The `curl`, `git` and `jq` packages. Everything else (sh, flock, logger,
  runuser, awk, sed, cron) is part of the base system.

```sh
apt install curl git jq
command -v curl git jq flock logger runuser
```

Expected output of the second command:

```text
/usr/bin/curl
/usr/bin/git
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

Is your server reachable from the Internet? Require a password
([part 4](#4-hardening-the-web-server-optional)) before step 2.5.

### 2.1 Clone the repository

The clone stays outside the served root, that is, the directory your web server
publishes: its `.git/` directory must not be readable from outside.

```sh
git clone https://github.com/deuza/astroboard.git /usr/local/src/astroboard
cd /usr/local/src/astroboard
LC_ALL=C ls | xargs
```

Expected output of the last command:

```text
CHANGELOG.md CREDITS.md EXAMPLES.fr.md EXAMPLES.md INSTALLATION.fr.md INSTALLATION.md LICENSE README.fr.md README.md TECHNICAL.fr.md TECHNICAL.md catalog css img index.html js lib setup
```

The commands of part 2 are all run from this directory.

### 2.2 Run the offline tests

The collection script and the link checker of the Learn tab ship with 595
checks that run with no network and no key, against fake services. They only
write to a temporary directory.

```sh
runuser -u www-data -- sh setup/tests/run-tests.sh | tail -n 3
```

Expected output (one to two minutes):

```text
ok 594 - liens : titres en double ou vides, comptes une fois ou pas du tout
ok 595 - journal et sorties de tous ces tests : aucune cle
# 595 controles, 0 echec(s)
```

### 2.3 Install the page, the script and the settings

First the page, in the served root:

```sh
install -d -m 755 /var/www/html/astro
git -c tar.umask=0022 archive HEAD index.html css js lib catalog img | tar -xf - -C /var/www/html/astro
LC_ALL=C ls /var/www/html/astro | xargs
```

Expected output:

```text
catalog css img index.html js lib
```

`git archive` copies the files of the last commit, only those the page needs, and
fills in the version number shown at the bottom of the page.

Then the script and the settings. On a server where `/var/www/api_keys` already
exists, look at what it holds first. The second command resets its owner, group
and mode to `root:www-data`, `750`. The third one replaces an `astro.conf`
already in place, and the fourth one any site file named like an example site:
set yours aside.

```sh
install -m 755 -o root -g root setup/astro-fetch /usr/local/bin/astro-fetch
install -d -m 750 -o root -g www-data /var/www/api_keys /var/www/api_keys/astro-sites
install -m 640 -o root -g www-data setup/astro.conf.example /var/www/api_keys/astro.conf
install -m 640 -o root -g www-data setup/astro-sites.example/*.conf /var/www/api_keys/astro-sites/
install -d -m 755 -o www-data -g www-data /var/www/html/astro/data
astro-fetch -V
```

Expected output:

```text
astro-fetch 1.0.0
```

Five example sites are now in place, from the sky of a big city to that of a
great observatory: Paris, Washington, Flagstaff, Paranal and Tromsø. The
application works with them from the first collection on.
[EXAMPLES.md](EXAMPLES.md) says what each one shows, and
[part 3](#3-setting-up-your-sites) how to put your own sites in their place.

### 2.4 Check the configuration

`astro-fetch` refuses to run as root: it runs as the web server user. The
`check` command makes no network request.

```sh
runuser -u www-data -- astro-fetch check
```

Expected output, with no key. The four other sites, where `[...]` stands, read
like the first one, each with its own equipment:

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

`check` never prints your coordinates. A configuration error is reported with
its file, and with its line or the name of the setting at fault; nothing is
fetched until it is fixed.

The script speaks French. Here is what its words mean:

| In the output | Meaning |
| --- | --- |
| `verification sans reseau` | check, without any network access |
| `langue`, `donnees`, `inscriptible` | language, data, writable |
| `fichier`, `lieu`, `fuseau`, `altitude` | file, place, time zone, elevation |
| `defini dans la conf`, `lue chez Open-Meteo` | set in the settings, read from Open-Meteo |
| `publie`, `envoye a 2 decimale(s)` | published, sent out with 2 decimals |
| `materiel`, `oeil nu`, `champ`, `capteur` | equipment, naked eye, field, sensor |
| `active`, `eteinte`, `cle absente` | on, off, key missing |
| `aucune station Meteo-France pour ce site` | no Météo-France station for this site |
| `aucun aerodrome METAR pour ce site` | no METAR airfield for this site |
| `desactivee dans la conf` | turned off in the settings |
| `resultat configuration valide` | result: the settings are valid |
| `ok`, `partiel`, `a jour`, `ECHEC` | fetched, partly fetched, up to date, failed |
| `bilan`, `rafraichie(s)`, `en echec` | summary, refreshed, failed |
| `attention` | warning: read the rest of the line |
| `fournie par la conf`, `valeur fournie par la conf` | given in the settings |
| `aucun`, `jamais`, `Paris par defaut` | none, never, Paris by default |
| `min`, `h`, `j` under `AGE` | minutes, hours, days |

### 2.5 First collection

```sh
runuser -u www-data -- astro-fetch -v all
```

Expected output (two to five minutes):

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

A failing source reads `ECHEC` followed by the cause (`HTTP 429`,
`delai depasse` for a timeout...). This does not block anything: its last
valid file stays in place and cron retries fifteen minutes later.

### 2.6 Open the page

Open `http://YOUR-SERVER/astro/` in a browser. You should see one button per
site and the "Tonight" tab of Paris, with the strip of the next seven nights, as
in these [screenshots](img/screenshots/README.md). As long as no key is in place
([3.5](#35-api-keys)), the Satellites tab stays empty.

If the page says the data cannot be found, the collection has not written to
`data/` yet: go back to step 2.5.

### 2.7 Schedule the collection

```sh
install -m 644 -o root -g root setup/astro.cron /etc/cron.d/astro
```

This command prints nothing.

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

The file in `/etc/cron.d` must belong to root, be writable by root only, and
its name must not contain a dot: otherwise cron ignores it.

7Timer!, which provides the seeing and the transparency, asks developers who use
its data to notify its author, so that he can follow the load on his server
([credits](CREDITS.md#7timer)).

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

The first one must end with a `configuration valide` line, the second one with a
summary that reads `0 en echec`. If the latter answers that a collection is
already running ("une collecte est deja en cours"), cron was at work at that
moment: run it again a minute later.

### 3.2 Adding or removing a site

Each `.conf` file in the `astro-sites/` directory describes one site. From two
sites on, each has its button at the top of the page.

To put your own site in place of the [example sites](EXAMPLES.md), start from
`site.conf.example`, which explains every setting (in French). Four lines are
enough: `SITE_NAME` (its name), `SITE_LAT` and `SITE_LON` (its position), and
`SITE_TZ` (its time zone, such as `America/Denver`:
`timedatectl list-timezones` lists them all).

```sh
cd /var/www/api_keys/astro-sites
install -m 640 -o root -g www-data /usr/local/src/astroboard/setup/site.conf.example 10-home.conf
vi 10-home.conf
rm 10-paris.conf 20-washington.conf 30-flagstaff.conf 40-paranal.conf 50-tromso.conf
runuser -u www-data -- astro-fetch check | tail -n 1
```

Expected output (the source counts depend on your keys and identifiers):

```text
resultat   configuration valide, 1 site(s), 12 source(s) active(s), 6 eteinte(s)
```

Then apply with `auto`, as in [3.1](#31-changing-a-setting). Are your
coordinates in degrees, minutes and seconds? See
[3.3](#33-converting-degrees-minutes-and-seconds).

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

### 3.3 Converting degrees, minutes and seconds

`SITE_LAT` and `SITE_LON` are written in decimal degrees: north and east
positive, south and west negative. If your coordinates look like
`48°51'30" N, 2°17'40" E`, convert them:

```text
decimal = degrees + minutes / 60 + seconds / 3600
```

```sh
LC_ALL=C awk 'BEGIN { printf "%.4f\n", 48 + 51/60 + 30/3600 }'
LC_ALL=C awk 'BEGIN { printf "%.4f\n", 2 + 17/60 + 40/3600 }'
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
  on their own: they are never more precise than what is published. `check`
  then shows an `attention` line, "REQUEST_ROUND ramene a PUBLIC_ROUND": it is
  expected.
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

Three services ask for a key, free of charge, after you register on their site:

| File | Service | Used for | Without the key |
| --- | --- | --- | --- |
| `nasa.key` | [NASA](https://api.nasa.gov/) | Near-Earth objects | Block absent |
| `space.key` | [N2YO](https://www.n2yo.com/api/), button at the bottom of your profile | Visible passes and orbits of the satellites | Satellites tab empty |
| `meteofrance.key` | [Météo-France](https://portail-api.meteofrance.fr/web/fr/), "Données Publiques d'Observation" API | Ground measurements every 6 minutes | Block absent, the METAR takes over |

One key per file, alone on its line and without quotes, readable by `www-data`
and writable by root only:

```sh
vi /var/www/api_keys/nasa.key
chown root:www-data /var/www/api_keys/nasa.key
chmod 640 /var/www/api_keys/nasa.key
```

The last two commands print nothing. Then run `check`, where the source goes
from `eteinte  cle absente` to `active`, and `auto`, as in
[3.1](#31-changing-a-setting).

No key is ever passed as a command argument, written to `data/` or logged.

### 3.6 Expiry of the Météo-France key

A Météo-France key has a lifetime set when it is created, like the subscription
to the API. Write its expiry date as a comment in `astro.conf`, next to
`KEY_MF`. For instance, for a key created on December 22, 2026 and valid for two
years:

```text
# Meteo-France key: renew it before December 22, 2028
```

An expired key shows in `astro-fetch status`: the `meteofrance` source turns
to `ECHEC` with an HTTP error code (usually 401 or 403), and the ground
measurements block is flagged as stale in the page. Replace the content of
`meteofrance.key` with the new key; nothing else needs to change.

### 3.7 Finding your identifiers

All these settings are optional, and go into the file of the site.

**METAR** (`METAR_ID`), the weather report of an airfield: the four-letter ICAO
code of the nearest one (`LFPO` for Paris-Orly, `KDEN` for Denver).

**Cloud image** (`CLOUD_IMAGE`): `eumetsat` for Europe and Africa, `goes-east`
for the Americas, `none` elsewhere.

**Météo-France stations** (`MF_STATION_TEMP`, `MF_STATION_WIND`,
`MF_STATION_VISI`), in France only: 8-digit identifiers, leading zero included.
The full list can be read with your key:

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

**Light pollution** (`SQM` and `BORTLE`): the brightness of the sky, in
magnitudes per square arcsecond, and the class of the site on the Bortle scale,
from 1 (the darkest) to 9. Both can be read on a light pollution map (the "World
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
and the instrument table (Location tab). It is published in the page along with
the other settings of the site.

### 3.9 Personalizing the page

Three settings of `astro.conf`:

- `DEDICATED_TO="First name"`: writes "Dedicated to ..." at the bottom of the
  page, followed by a heart ("Dédié à ..." in French).
- `SHOW_APOD=0`: removes the tab with the picture of the day. Many of these
  pictures belong to their author: if your page is open to the public, remove
  the tab or ask the authors for permission ([credits](CREDITS.md#nasa-apod)).
- `LANG_DEFAULT`: language on first display. With `auto`, the page follows the
  browser of each visitor: French if it is set to French, English otherwise.
  `fr` or `en` force the language. The toggle button is always available, and
  each browser remembers the choice made.

## 4. Hardening the web server (optional)

The page works without this part, which is meant for servers reachable from the
Internet. An Apache snippet, `setup/apache-astro.conf.example`, sends the
security headers (`Content-Security-Policy`, `Permissions-Policy` and a few
others), forbids directory listings, sets the cache and the compression, and can
require a password. **Until step 4.2 is done, it requires none**: the page and
`data/` are served to anyone who can reach the server.

Step 4.4 gives the page a host name of its own and a certificate. With nginx
instead of Apache, go straight to [4.5](#45-with-nginx).

If you leave the page open to the public, several sources ask for a visible
credit. These credits are ready in `index.html`, switched off:
[CREDITS.md](CREDITS.md#if-your-page-is-open-to-the-public) gives the command that
shows them. The picture of the day often needs the permission of its author
(`SHOW_APOD=0` removes it).

### 4.1 Install the snippet

```sh
install -m 644 -o root -g root /usr/local/src/astroboard/setup/apache-astro.conf.example /etc/apache2/conf-available/astro.conf
a2enmod headers deflate
a2enconf astro
apache2ctl configtest
```

`install` prints nothing. `a2enmod` and `a2enconf` say what they enabled and
ask for a reload: it comes in 4.3. Expected output of the last command (a line
starting with `AH00558`, about the server name, may come first: it is
harmless):

```text
Syntax OK
```

### 4.2 Require a password

Create the account first, `NAME` being the login of your choice. The first
command asks for the password twice, then answers
`Adding password for user NAME`; the other two print nothing. For one more
account, run the first one again without `-c`.

```sh
htpasswd -c /etc/apache2/astro.htpasswd NAME
chown root:www-data /etc/apache2/astro.htpasswd
chmod 640 /etc/apache2/astro.htpasswd
```

Then enable **only one** of the two variants of the snippet. These commands
print nothing.

Variant A, local network without HTTPS. The password travels in clear text:
keep it for a network you trust.

```sh
sed -i -E 's/^    #(AuthType|AuthName|AuthUserFile|Require) /    \1 /' /etc/apache2/conf-available/astro.conf
```

Variant B, server reachable from the Internet. HTTPS becomes mandatory, and
your certificate must already be in place ([4.4](#44-a-host-name-for-the-page)
shows one way to get it):

```sh
sed -i '/^    #<If /,/^    #<\/Else>/s/^    #/    /' /etc/apache2/conf-available/astro.conf
```

With variant B, browsers can also remember for a year that this host name only
speaks HTTPS. This holds for every site of that host name, not only for this one:

```sh
sed -i 's/^        #\(Header always set Strict\)/        \1/' /etc/apache2/conf-available/astro.conf
```

### 4.3 Apply and check

```sh
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://YOUR-SERVER/astro/
```

Expected last line: `401` with variant A, `301` with variant B (redirect to
HTTPS). With variant B, the same request over `https://` must answer `401`. A
`200` means that the password is not asked for.

Then look at the headers. Each must appear only once:

```sh
curl -sI http://YOUR-SERVER/astro/ | grep -iE '^(content-sec|cross|perm|ref|strict|x-[cf])' | cut -d : -f 1 | sort
```

Expected output:

```text
Content-Security-Policy
Cross-Origin-Resource-Policy
Permissions-Policy
Referrer-Policy
X-Content-Type-Options
X-Frame-Options
```

Over `https://`, there is also `Cross-Origin-Opener-Policy`, and
`Strict-Transport-Security` if you enabled it.

### 4.4 A host name for the page

So far the page is read at `http://YOUR-SERVER/astro/`. To give it a name of its
own, such as `astro.example.org`, that name must already point to your server in
the DNS. Replace `HOST-NAME` with yours:

```sh
install -m 644 -o root -g root /usr/local/src/astroboard/setup/apache-vhost.conf.example /etc/apache2/sites-available/astroboard.conf
sed -i 's/astro\.example\.org/HOST-NAME/' /etc/apache2/sites-available/astroboard.conf
```

These commands print nothing. If your page is not in `/var/www/html/astro`,
change that path in both Apache files now. Here for `/var/www/astroboard`, the
directory given to `WEB_DIR` in `astro.conf`; this command prints nothing
either:

```sh
sed -i 's#/var/www/html/astro#/var/www/astroboard#g' /etc/apache2/conf-available/astro.conf /etc/apache2/sites-available/astroboard.conf
```

Then enable the site:

```sh
a2ensite astroboard
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://HOST-NAME/
```

`a2ensite` says it enabled the site. Expected output after that (`401` instead
of `200` if variant A of step 4.2 is already done):

```text
Syntax OK
200
```

For the certificate, Let's Encrypt and its tool `certbot` (packages `certbot`
and `python3-certbot-apache`) do the work in one command, which also creates the
HTTPS site and the redirect from HTTP to HTTPS:

```sh
certbot --apache -d HOST-NAME
```

It asks a few questions the first time, and prints
`Congratulations! You have successfully enabled HTTPS on https://HOST-NAME`.

Then do step [4.2](#42-require-a-password), variant B, and check:

```sh
apache2ctl configtest && systemctl reload apache2
curl -s -o /dev/null -w '%{http_code}\n' http://HOST-NAME/
curl -s -o /dev/null -w '%{http_code}\n' https://HOST-NAME/
curl -sI https://HOST-NAME/ | grep -iE '^(content-sec|cross|perm|ref|strict|x-[cf])' | cut -d : -f 1 | sort
```

Expected output, with `Strict-Transport-Security` as well if you enabled it. The
headers are read over `https://`: the redirect that `certbot` sets up over HTTP
carries none.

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

As long as variant B is not done, the page can still be read at the old
address, under the same rules: the snippet of step 4.1 applies to both.

### 4.5 With nginx

This whole guide applies as it is to an nginx server up to part 3: on Debian,
its default site serves `/var/www/html` too. In place of steps 4.1 to 4.4, a
single file, `setup/nginx-astro.conf.example`, gives the page its host name, the
same headers, the same denials, the cache rules and the compression. The name
must already point to your server in the DNS.

**Remove the default site of nginx first.** As long as it is there, the rules
of the file only apply to the host name of the page, and the default site
serves all of `/var/www/html` to whoever asks for the address of the server:
the page and its data would still be readable that way, under `/astro/`, with
no password and no header. Once that site is removed, the file answers every
request, by name or by address, with the same rules. If you need the default
site, install the page outside `/var/www/html` instead.

```sh
rm /etc/nginx/sites-enabled/default
install -m 644 -o root -g root /usr/local/src/astroboard/setup/nginx-astro.conf.example /etc/nginx/conf.d/astro.conf
sed -i 's/astro\.example\.org/HOST-NAME/g' /etc/nginx/conf.d/astro.conf
```

These commands print nothing. If your page is not in `/var/www/html/astro`,
change that path in the file, and give the same directory to `certbot` further
down. Here for
`/var/www/astroboard`; this command prints nothing either:

```sh
sed -i 's#/var/www/html/astro#/var/www/astroboard#g' /etc/nginx/conf.d/astro.conf
```

Then:

```sh
nginx -t && systemctl reload nginx
curl -s -o /dev/null -w '%{http_code}\n' http://HOST-NAME/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/astro/data/app.json
```

Expected output. The final `404` shows that nothing serves `/var/www/html` any
more: the old path of the page, `/astro/` at the address of the server, is
gone; a `200` would mean the default site still serves it. At that address,
the page now answers at the root, `/`, with the same headers and, further
down, the same password.

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
200
404
```

On a server without IPv6, `nginx -t` rejects the `listen [::]` lines: delete
them from the file.

**Password.** The `htpasswd` command comes with the `apache2-utils` package:

```sh
apt install apache2-utils
```

Create the account, then switch the password on. The first command asks for it
twice, then answers `Adding password for user NAME`; the other three print
nothing.

```sh
htpasswd -c /etc/nginx/astro.htpasswd NAME
chown root:www-data /etc/nginx/astro.htpasswd
chmod 640 /etc/nginx/astro.htpasswd
sed -i -E 's/^    #(auth_basic)/    \1/' /etc/nginx/conf.d/astro.conf
```

Without what follows, the password travels in clear text: stop here on a
trusted local network only.

**HTTPS**, for a server reachable from the Internet. Ask for the certificate
first (package `certbot`); the tool drops its control file into the page, and
reloads nginx at every renewal:

```sh
apt install certbot
certbot certonly --webroot -w /var/www/html/astro -d HOST-NAME --deploy-hook 'systemctl reload nginx'
```

It prints `Successfully received certificate.` and the two paths the file
expects. Then enable HTTPS and, if you wish, the instruction that tells
browsers to read this host name over HTTPS only for one year. These two
commands print nothing:

```sh
sed -i -E 's/^    #(listen .*443 ssl|ssl_certificate|if \(\$https)/    \1/' /etc/nginx/conf.d/astro.conf
sed -i 's/^    #\(add_header Strict\)/    \1/' /etc/nginx/conf.d/astro.conf
```

**Apply and check.**

```sh
nginx -t && systemctl reload nginx
curl -s -o /dev/null -w '%{http_code}\n' http://HOST-NAME/
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1/astro/data/app.json
curl -sI http://HOST-NAME/ | grep -iE '^(content-sec|cross|perm|ref|strict|x-[cf])' | cut -d : -f 1 | sort
```

After the two lines of `nginx -t`, the two expected codes are `401` with the
password alone, `301` with HTTPS (redirect to HTTPS); the first request, made
again over `https://`, must then answer `401`. A `200` means the password is
not asked for. Then come the headers, each of them once:

```text
Content-Security-Policy
Cross-Origin-Resource-Policy
Permissions-Policy
Referrer-Policy
X-Content-Type-Options
X-Frame-Options
```

Over `https://`, there is also `Cross-Origin-Opener-Policy`, and
`Strict-Transport-Security` if you enabled it.

## 5. Updating

Update the clone, then run the tests again:

```sh
cd /usr/local/src/astroboard
git pull --ff-only
runuser -u www-data -- sh setup/tests/run-tests.sh | tail -n 1
```

Expected last line (the number of checks changes from one version to the next):

```text
# 595 controles, 0 echec(s)
```

If no check fails, install the page and the script, then check the configuration:

```sh
git -c tar.umask=0022 archive HEAD index.html css js lib catalog img | tar -xf - -C /var/www/html/astro
install -m 755 -o root -g root setup/astro-fetch /usr/local/bin/astro-fetch
runuser -u www-data -- astro-fetch check | tail -n 1
```

Expected output, apart from the numbers:

```text
resultat   configuration valide, 1 site(s), 12 source(s) active(s), 6 eteinte(s)
```

Always install the script before you add a new setting: an older script rejects
a key it does not know, and fetches nothing as long as it is there. Likewise,
delete from your files a setting that the [changelog](CHANGELOG.md) lists as
removed: `check` gives the file and the line.

Your files in `/var/www/api_keys/` and the `data/` directory are left untouched.
The credits you switched on in `index.html` are off again: switch them on once
more ([CREDITS.md](CREDITS.md#if-your-page-is-open-to-the-public)). Then reload
(F5) every page left open: its old modules do not go with the new files. A file
dropped from the project between two releases stays in place, with no effect.

The Apache snippet you installed does not change either. To see what is new in
the one of the project:

```sh
diff /etc/apache2/conf-available/astro.conf setup/apache-astro.conf.example
```

It prints nothing when the two files are the same; otherwise the lines that
differ, including those you uncommented in 4.2. With nginx, compare
`/etc/nginx/conf.d/astro.conf` and `setup/nginx-astro.conf.example` in the same
way: your host name and the lines you uncommented will show too.

## 6. Uninstalling

```sh
cd /
rm -f /etc/cron.d/astro /usr/local/bin/astro-fetch
rm -rf /var/www/html/astro /usr/local/src/astroboard
```

These commands print nothing. If you installed the Apache snippet (part 4),
remove it as well; `a2disconf` answers `Conf astro disabled.`:

```sh
a2disconf astro
rm -f /etc/apache2/conf-available/astro.conf /etc/apache2/astro.htpasswd
systemctl reload apache2
```

If the page had a host name of its own (step 4.4), remove its site too.
`astroboard-le-ssl` only exists if `certbot` created the HTTPS site: without
it, `a2dissite` says that this site does not exist, which is harmless.

```sh
a2dissite astroboard astroboard-le-ssl
rm -f /etc/apache2/sites-available/astroboard.conf /etc/apache2/sites-available/astroboard-le-ssl.conf
systemctl reload apache2
```

With nginx (step 4.5); the first command prints nothing, the second one the
two lines of `nginx -t`:

```sh
rm -f /etc/nginx/conf.d/astro.conf /etc/nginx/astro.htpasswd
nginx -t && systemctl reload nginx
```

A Let's Encrypt certificate is removed with
`certbot delete --cert-name HOST-NAME`.

The files in `/var/www/api_keys/` (settings and keys) are yours to remove by
hand if you no longer need them.
