# Astro: technical documentation

How it works, every setting, the collection script, troubleshooting and
development. To install Astro, see [INSTALLATION.md](INSTALLATION.md).
Overview: [README.md](README.md). Version française :
[TECHNICAL.fr.md](TECHNICAL.fr.md).

## Contents

1. [How it works](#1-how-it-works)
2. [Layout](#2-layout)
3. [Configuration: every key](#3-configuration-every-key)
4. [The astro-fetch script](#4-the-astro-fetch-script)
5. [The page](#5-the-page)
6. [Troubleshooting](#6-troubleshooting)
7. [Security and privacy](#7-security-and-privacy)
8. [Development](#8-development)
9. [What changed since the first draft](#9-what-changed-since-the-first-draft)

## 1. How it works

Astro is a static site (HTML, CSS, JavaScript, JSON), with no PHP and no
database. A script run by cron fetches data from public services; the page
does all the astronomy in the browser.

```text
public services --HTTPS--> astro-fetch (cron, www-data) --> data/ --> page --> browser
                           reads astro.conf, the site
                           files and the keys, all
                           outside the served root
```

- `astro-fetch` is the only component that talks to the outside world. It
  writes JSON files and images to `data/`, each with its fetch time.
- The page reads `data/` and computes everything else with Astronomy Engine:
  rise and set times, phases, eclipses, positions.
- Every value on screen says where it comes from and how old it is. Data that
  is too old is flagged.
- One observing site = one configuration file = one button in the page, from
  two sites on. With no site file at all, the dashboard falls back to Paris.

The messages and comments of `astro-fetch` are in French. The installation
guide has a [glossary](INSTALLATION.md#25-check-the-configuration).

## 2. Layout

```text
/var/www/html/astro/             root served by Apache
  index.html  css/  js/          the page
  lib/                           Astronomy Engine 2.1.19, satellite.js 7.2.0
  catalog/                       stars, constellations, targets, base map
  img/                           icon, Moon map
  data/                          written by astro-fetch
  local/                         optional footer logos
  *.md  LICENSE                  documentation, credits, license
/var/www/api_keys/               outside the served root
  astro.conf                     application settings
  astro-sites/10-home.conf       one file per observing site
  nasa.key  space.key  meteofrance.key
/usr/local/bin/astro-fetch       collection script
/usr/local/share/astro/setup/    examples and tests, moved out of the served root
/etc/cron.d/astro                schedule
```

## 3. Configuration: every key

Two kinds of files share one format: one `KEY=value` line per setting.
Nothing in them is executed, and an unknown key is rejected with its line
number. The usual tasks (adding a site, converting coordinates, installing an
API key, describing your equipment) are detailed in
[INSTALLATION.md](INSTALLATION.md#3-setting-up-your-sites).

### 3.1 The application: astro.conf

`/var/www/api_keys/astro.conf` holds what applies to every site. It is
optional: without it, each setting takes its default value.

| Key | Purpose | Default |
| --- | --- | --- |
| `SITES_DIR` | Directory of the site files | `astro-sites/` next to `astro.conf` |
| `WEB_DIR` | Root of the web site | `/var/www/html/astro` |
| `LANG_DEFAULT` | Language on first display: `auto`, `fr` or `en` | `auto` |
| `DEDICATED_TO` | Footer dedication, followed by a heart, 60 characters at most | empty |
| `SHOW_LOGOS` | `1`: show the images of `local/` in the footer | `0` |
| `SAT_IDS` | NORAD numbers of the tracked satellites, 10 at most | `25544 48274` (ISS, Tiangong) |
| `KEY_NASA`, `KEY_N2YO`, `KEY_MF` | Paths of the key files | in `/var/www/api_keys/` |

With `LANG_DEFAULT=auto`, the page follows the browser language of each
visitor: French if the browser is set to French, English otherwise. Units
follow the language (metric in French, imperial in English). The toggle
button is always available, and each visitor's choice is remembered by their
browser.

Keep the number of sites times the number of satellites under 100: N2YO
allows 100 pass requests per hour.

### 3.2 A site: astro-sites/NAME.conf

- The identifier of a site is its file name without the numeric prefix and
  without the extension, in lower case: `home` for `10-home.conf`. It names
  the data directory (`data/sites/home/`) and works as a direct address:
  `.../astro/?site=home`.
- The name only contains unaccented letters, digits, hyphens and
  underscores, and starts with a letter or a digit. The identifier is 32
  characters long at most. Twelve sites at most.
- With no file at all, the dashboard falls back to Paris, so that it always
  shows something.

| Key | Purpose | Default |
| --- | --- | --- |
| `SITE_NAME` | Displayed name of the site, 80 characters at most | `Paris` |
| `SITE_LABEL` | Text of the button and of the browser tab, 40 characters at most: a first name, for instance | empty: the name of the site |
| `SITE_LAT`, `SITE_LON` | Position in decimal degrees. Empty: Paris | empty |
| `SITE_TZ` | IANA time zone of the site | `Europe/Paris` |
| `SITE_ALT` | Elevation in meters. Empty: read once from Open-Meteo | empty |
| `REQUEST_ROUND` | Decimals of the coordinates sent to the services, 0 to 2 | `2` |
| `PUBLIC_ROUND` | Decimals of the position published in the page, 0 to 2 | `2` |
| `MIN_ALT` | Minimum altitude of the targets, in degrees | `20` |
| `SQM`, `BORTLE` | Sky background of the site. Empty: base limiting magnitude 6 | empty |
| `EYE_PUPIL` | Dark-adapted pupil of the eye, in mm | `7` |
| `INSTRUMENT` | One instrument of this site, one line each (see [the guide](INSTALLATION.md#38-describing-your-equipment)) | none: naked eye |
| `WEATHER_MODEL` | Open-Meteo model | `best_match` |
| `METAR_ID` | ICAO code of the airfield. Empty: source off | empty |
| `MF_STATION_TEMP`, `MF_STATION_WIND`, `MF_STATION_VISI` | 8-digit Météo-France stations. Empty: source off | empty |
| `CLOUD_IMAGE` | `eumetsat` (Europe, Africa), `goes-east` (Americas) or `none` | `none` |

All times shown for a site are in its own time zone (`SITE_TZ`), never in
the browser's: two people on two continents read the same time for the same
site.

In France, `WEATHER_MODEL=meteofrance_seamless` gives AROME then ARPEGE; the
collection completes it with `best_match` beyond their range, to cover seven
nights.

## 4. The astro-fetch script

### 4.1 Commands and options

```text
astro-fetch [-c FILE] [-s SITE] [-v] COMMAND [COMMAND...]
```

| Command | Effect |
| --- | --- |
| `auto` | Refreshes the sources that are due (the cron command) |
| `all` | Refreshes every active source, unconditionally |
| `check` | Checks the configuration and the environment, with no network |
| `status` | Prints the state and age of every source |
| a source name | Refreshes that single source (`kp`, `forecast`...) |

| Option | Effect |
| --- | --- |
| `-c FILE` | Another `astro.conf` file |
| `-s SITE` | Among the sites, only handles that one (general sources are still processed) |
| `-v` | One line per source, even without a terminal |
| `-h`, `-V` | Help, version |

### 4.2 Sources

| Source | Scope | Provider | Period | Key |
| --- | --- | --- | --- | --- |
| `kp` | general | NOAA SWPC | 15 min | no |
| `aurora` | general | NOAA SWPC | 15 min | no |
| `sun` | general | NASA SDO | 1 h | no |
| `tle` | general | N2YO | 12 h | yes |
| `neo` | general | NASA NeoWs | 1 day | yes |
| `elevation` | per site | Open-Meteo | once | no |
| `lights` | per site | NASA GIBS | once | no |
| `forecast` | per site | Open-Meteo | 1 h | no |
| `grid` | per site | Open-Meteo | 3 h | no |
| `air` | per site | Open-Meteo | 3 h | no |
| `seeing` | per site | 7Timer | 3 h | no |
| `meteofrance` | per site | Météo-France | 10 min | yes |
| `metar` | per site | NOAA AWC | 15 min | no |
| `clouds` | per site | EUMETSAT or NASA GIBS | 15 min | no |
| `passes` | per site | N2YO | 6 h | yes |

General sources are fetched only once, whatever the number of sites.

### 4.3 Exit codes

| Exit code | Meaning |
| --- | --- |
| `0` | All went well, including "nothing to do" and "source off" |
| `1` | At least one source failed: its last valid file stays in place |
| `2` | Usage, configuration or environment error |
| `3` | Lock busy: another run is in progress (manual commands only; `auto` alone gives way, with code `0`) |

`status` always returns `0`, whatever the state of the sources: to be alerted
of a failure, test the exit code of `auto` or read `data/status.json`.

### 4.4 Rules the script keeps

- atomic writes: temporary file, then `mv` into `data/`;
- raw responses from the services, one of which echoes your key, go through a
  private directory in `/tmp`, removed at the end, never through `data/`;
- on failure (HTTP code other than 200, invalid JSON, timeout), the last
  valid file stays in place, and the source is retried fifteen minutes later;
- a lock prevents two simultaneous runs;
- under cron, nothing is said when all is well. A failure is logged once to
  the system journal, and so is its recovery.

### 4.5 Files produced

```text
data/app.json                  list of sites, language, tracked satellites
data/status.json               state of the general sources
data/kp.json aurora.json sun.json sun.jpg tle.json neo.json
data/sites/IDENT/site.json     the site, rounded position
data/sites/IDENT/status.json   state of the sources of the site
data/sites/IDENT/*.json        one source per file (forecast.json...)
data/sites/IDENT/*.jpg *.png   night lights, cloud images
```

## 5. The page

- **Direct address**: `?site=IDENT` opens a site, `#sky` (or `#moon`,
  `#planets`, `#sats`, `#clouds`, `#space`, `#agenda`, `#site`, `#tonight`)
  opens a tab. Example: `.../astro/?site=friend#sats`.
- **Tonight's targets**: they depend on the equipment of the site
  ([guide](INSTALLATION.md#38-describing-your-equipment)) and come from
  `catalog/dsos.json`: 32 bright objects and the Messier catalog. For the eye,
  naked or behind an eyepiece, an extended object is harder to see than a star
  of the same magnitude: the page counts it half a magnitude fainter for each
  doubling of its size beyond 10 arcminutes.
- **Footer**: dedication if `DEDICATED_TO` is set, version, local time of the
  site, the Open-Meteo credit and a pointer to `CREDITS.md`, and the images
  of `local/` if `SHOW_LOGOS=1`. The two links of that credit are the only
  external links of the page: nothing follows them unless the visitor does.

The page refreshes itself every five minutes. It targets recent browsers
(Firefox, Chrome, Safari 15 or later) and was tried with Chrome, Firefox and
WebKit (the Safari engine), at desktop and phone widths.

## 6. Troubleshooting

Three commands tell almost everything:

```sh
runuser -u www-data -- astro-fetch check
runuser -u www-data -- astro-fetch status
journalctl -t astro-fetch --since today
```

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| `astro-fetch: ne se lance pas sous root` | Run as root | Prefix with `runuser -u www-data --` |
| `conf: 10-home.conf : ligne 12 : cle inconnue "..."` | Typo in a file (unknown key) | Fix the line given, run `check` again |
| `site inconnu : X (sites connus : ...)` | Wrong identifier after `-s` | Use an identifier from the list |
| `ECHEC    HTTP 429` | The service is rate limiting (shared address, burst) | Nothing: automatic retry in fifteen minutes |
| `ECHEC    delai depasse` or `reseau` | Service slow or unreachable | Same. If it lasts, try `curl -I https://api.open-meteo.com` |
| `ECHEC    HTTP 401` or `403` on `neo` or `meteofrance` | Key wrong or expired | Check the key file, see [its expiry](INSTALLATION.md#36-expiry-of-the-météo-france-key) |
| `ECHEC    erreur signalee par le service` on `tle` or `passes` | N2YO turned the request down, most often a wrong key | Check `space.key` |
| `eteinte  cle absente` | Key file missing or unreadable by `www-data` | Create it, mode `640`, group `www-data` |
| `eteinte  aucune station Meteo-France pour ce site` | No `MF_STATION_...` key set | Nothing outside France; otherwise see [the guide](INSTALLATION.md#37-finding-your-identifiers) |
| `eteinte  aucun aerodrome METAR pour ce site` | `METAR_ID` empty | Set it, or leave the source off |
| `INSTRUMENT, forme attendue : ...` | Equipment line badly written | Fix the line given, see [the guide](INSTALLATION.md#38-describing-your-equipment) |
| The page says the data cannot be found | `data/app.json` is missing | Run `astro-fetch -v all`, check the permissions of `data/` |
| `site X : dossier de donnees non inscriptible` (site directory not writable) | Permissions changed in `data/sites/` | `chown -R www-data:www-data /var/www/html/astro/data` |
| `ECHEC    collecte interrompue` (collection interrupted) in `status` | Run stopped in the middle of a request (server shutdown) | Nothing: automatic retry within fifteen minutes |
| A value is flagged "stale" | The last successful collection is too old | `astro-fetch status`, then the journal |
| The button of a new site does not show up | File name not ending in `.conf` (ignored without a message), or collection not run yet | `check` lists the sites it recognizes; run `auto` |
| `verrou occupe` (exit code 3) | A collection is in progress | Wait for it: it takes one to two minutes |
| `une collecte est deja en cours` after `auto` | Cron was at work at that moment | Run the command again a minute later |
| Nothing updates | Cron inactive or file ignored | `systemctl status cron`; the name in `/etc/cron.d` must not contain a dot |

Before asking for help, gather the output of `check`, that of `status` and
the journal lines: they contain neither keys nor coordinates.

Beware of the shell trace mode (`sh -x astro-fetch ...`): it would print the
addresses called, hence the keys and the position. Never publish such a
trace.

## 7. Security and privacy

- The browser only talks to your server. The page carries a content security
  policy (CSP) that forbids any other destination.
- Only `astro-fetch` talks to the external services, and it only sends them
  rounded coordinates ([guide](INSTALLATION.md#34-blurring-the-position)).
- The precise position and the keys stay in `/var/www/api_keys/`, outside the
  served root.
- `data/` holds the rounded position and what the page shows about each site:
  its name, the text of its button, its time zone, altitude, sky background and
  equipment, the METAR airfield and the Météo-France stations you chose
  (identifier, name and position of each station). It also holds the
  dedication and the data received, stripped of anything that echoes a key.
- Blurring the position does not hide these: see
  [the guide](INSTALLATION.md#34-blurring-the-position).
- No external data is ever injected into the page as HTML.
- When several sites are published, every visitor sees all of them. If that
  matters to you, protect access
  ([guide](INSTALLATION.md#4-protecting-access-optional)) or blur the
  positions.
- Every value names its source on screen, and `CREDITS.md` gives the exact
  credit each source asks for. If you open your dashboard to the public,
  read it again: some credits must then appear next to the images.
- The `local/` directory holds optional logos for the footer. Displaying them
  is your own responsibility: NASA and ESA require permission for the use of
  their emblems. `SHOW_LOGOS=0` by default; leave this directory out of any
  publication of the project.

## 8. Development

```text
index.html                 structure, content security policy
css/astro.css              dark theme, night mode, shared components
css/tab-NAME.css           one stylesheet per tab
js/app.js                  core: sites, tabs, footer, context
js/i18n.js                 languages, units, date formats
js/store.js                reading data/, age and staleness
js/sky.js  js/quality.js   shared computations: nights, Moon, sky score
js/sat.js                  satellites (SGP4 through satellite.js)
js/dom.js                  node construction, no innerHTML
js/theme.js                night mode set before the first display
js/tab-NAME.js             one module per tab, loaded on demand
setup/astro-fetch          collection script (POSIX sh)
setup/tests/               offline tests: fake curl, fixtures
setup/tools/               development tools
```

Checks used before release:

```sh
sh setup/tests/run-tests.sh
shellcheck setup/astro-fetch setup/tests/run-tests.sh
eslint --config setup/tools/eslint.config.mjs js setup/tools
node setup/tools/build-catalogs.mjs --celestial DIR --world DIR
```

- The page has a test parameter: `?now=2026-12-24T21:00:00Z` starts its clock
  at that instant.
- The catalogs are rebuilt with `setup/tools/build-catalogs.mjs`, from a
  freshly unpacked archive (where `setup/`, `lib/` and `catalog/` sit side by
  side); see `catalog/README.md` for their origins.
- To add a tab: a module `js/tab-NAME.js` exporting `strings` (French and
  English texts), `css` and `render(root, ctx)`, plus its name in the `TABS`
  list of `js/app.js`.
- Code comments are in French.

After changing anything in `js/`, `css/` or `catalog/`, change the cache token
carried by `index.html` and by the imports. Without it, a browser can keep old
files for hours, even after Ctrl+F5:

```sh
sed -i 's/?v=1\.0\.0-2/?v=1.0.0-3/g' index.html js/*.js
```

## 9. What changed since the first draft

The original page was rewritten from scratch. Gone:

- `nasa.php`: replaced by `astro-fetch`. No more PHP, no more key read by the
  web server on every visit.
- The place search: sites are declared in the configuration.
- The picture of the day (APOD).
- Hand-written formulas: rise and set times, phases and eclipses come from
  Astronomy Engine. Moonrise no longer suffers from the threshold error of
  the old page.
- Direct calls from the browser to external services.
- External data injected through `innerHTML`.

Changed: the observing score, where clouds now multiply everything else (an
overcast sky can no longer get a good score), and the times of the Kp index,
read as UTC.
