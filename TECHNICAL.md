# Astro Board: technical documentation

How it works, every setting, the collection script, troubleshooting and
development. To install Astro Board, see [INSTALLATION.md](INSTALLATION.md).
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
9. [Catalogs](#9-catalogs)

## 1. How it works

Astro Board is a static site (HTML, CSS, JavaScript, JSON), with no PHP and no
database. A script run by cron fetches data from public services; the page
does all the astronomy in the browser.

```text
public services --HTTPS--> astro-fetch (cron, www-data) --> data/ --> page --> browser
                           reads astro.conf, the site
                           files and the keys, all
                           outside the served root
```

- `astro-fetch` is the only installed component that talks to the outside
  world. It writes JSON files and images to `data/`, each with its fetch time.
- The page reads `data/` and computes everything else with Astronomy Engine:
  rise and set times, phases, eclipses, positions.
- Every block says how old its data is, except the night lights, which never
  change. Data that is too old is flagged. Where it all comes from is in
  [CREDITS.md](CREDITS.md).
- One observing site = one configuration file = one button in the page, from
  two sites on. With no site file at all, the dashboard falls back to Paris.

The messages and comments of `astro-fetch` are in French. The installation
guide has a [glossary](INSTALLATION.md#24-check-the-configuration).

## 2. Layout

```text
/var/www/html/astro/             root served by Apache
  index.html  css/  js/          the page
  lib/                           Astronomy Engine 2.1.19, satellite.js 7.2.0
  catalog/                       stars, constellations, targets, meteor showers,
                                 places on the Moon, base map, words of the
                                 Learn tab
  img/                           icon, maps of the Moon and of the night lights
  data/                          written by astro-fetch
/var/www/api_keys/               outside the served root
  astro.conf                     application settings
  astro-sites/10-home.conf       one file per observing site
  nasa.key  space.key  meteofrance.key
/usr/local/bin/astro-fetch       collection script
/usr/local/src/astroboard/       clone of the repository: documentation, tests and
                                 examples (five sites included, see EXAMPLES.md)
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
| `SHOW_APOD` | `0`: remove the tab with the picture of the day, and fetch nothing for it | `1` |
| `SAT_IDS` | NORAD numbers of the tracked satellites, 10 at most | `25544 48274 20580` (ISS, Tiangong, Hubble) |
| `KEY_NASA`, `KEY_N2YO`, `KEY_MF` | Paths of the key files | in `/var/www/api_keys/` |

Units follow the language: metric in French, imperial in English. The
[guide](INSTALLATION.md#39-personalizing-the-page) explains the `auto` value.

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
| `apod` | general | NASA APOD | 1 h | no |
| `earth` | general | NASA EPIC | 6 h | no |
| `mars` | general | NASA, Perseverance | 3 h | no |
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

General sources are fetched only once, whatever the number of sites. Open-Meteo
counts one call per point requested: with the grid of 35 points, a site makes
about 340 a day, out of the 10,000 of the free access.

The photos of `apod`, `earth` and `mars` are only downloaded when they have
changed: in between, only their list is read again. Expect 3 to 6 MB a day for
the Earth, 0.1 to 3 MB for the picture of the day, and about 1 MB for each new
set of photos of Mars. On the disk, each set replaces the previous one: all of
it fits in some ten megabytes.

### 4.3 Exit codes

| Exit code | Meaning |
| --- | --- |
| `0` | All went well, including "nothing to do" and "source off" |
| `1` | At least one source failed: its last valid file stays in place |
| `2` | Usage, configuration or environment error |
| `3` | Lock busy: another run was still in progress after a two-minute wait (manual commands; `auto` alone gives way at once, with code `0`) |

`status` always returns `0`, whatever the state of the sources: to be alerted
of a failure, test the exit code of `auto` or read `data/status.json`.

The two-minute wait of a manual command is set by the environment variable
`ASTRO_LOCK_WAIT`, in seconds (with `ASTRO_LOCK_WAIT=0`, it does not wait).

### 4.4 Rules the script keeps

- atomic writes: temporary file, then `mv` into `data/`;
- raw responses from the services, one of which echoes your key, go through a
  private directory in `/tmp`, removed at the end, never through `data/` (except
  images, copied as they are);
- on failure (HTTP code other than 200, invalid JSON, timeout), the last valid
  file stays in place, and the source is retried fifteen minutes later (ten
  minutes for `meteofrance`);
- each photo of the Earth and of Mars has its own name, and the JSON that lists
  them is written last: the page never shows a photo with the caption of
  another one;
- a set of photos stops after one minute and resumes fifteen minutes later: a
  slow service does not delay the weather;
- a lock prevents two simultaneous runs;
- under cron, nothing is said when all is well. A failure is logged once to
  the system journal, and so is its recovery.

### 4.5 Files produced

```text
data/app.json                  list of sites, language, tracked satellites
data/status.json               state of the general sources
data/kp.json aurora.json sun.json sun.jpg tle.json neo.json
data/apod.json apod.jpg        the picture of the day (or apod.png, apod.gif)
data/earth.json earth-*.jpg    the Earth, 10 to 22 photos of one day
data/mars.json mars-*.jpg      photos of Mars, and their thumbnails (mars-*s.jpg)
data/sites/IDENT/site.json     the site, rounded position
data/sites/IDENT/status.json   state of the sources of the site
data/sites/IDENT/*.json        one source per file (forecast.json...)
data/sites/IDENT/*.jpg *.png   night lights, cloud images
```

## 5. The page

### 5.1 Behavior

- **Direct address**: `?site=IDENT` opens a site, `#sky` (or `#moon`,
  `#planets`, `#sats`, `#clouds`, `#space`, `#apod`, `#agenda`, `#site`,
  `#learn`, `#tonight`) opens a tab. Example: `.../astro/?site=friend#sats`.
- **Full screen**: the Moon, the sky map, the 3D views, the picture of the day,
  the Sun, the Earth and the photos of Mars open in a window that covers the
  whole page (`js/lightbox.js`). The X button or the Escape key closes it, and
  the refresh of the data leaves it in place.
- **Drawings in full screen**: the satellite image, the night lights and all
  the drawings can be enlarged too. A click or a tap on one opens a copy, whole
  and as large as the window allows; another click or tap closes it. For the
  keyboard, each drawing has its round button, which only shows when it has
  the focus, except on the two images, where it stays visible; its name says
  what it enlarges. The copy is a picture, taken when it opens: it responds to
  nothing and no longer moves. Two exceptions: it is redrawn when the window
  changes size, as when you turn a phone on its side, and that of the satellite
  map is redrawn every second from the map of the page, which moves every five
  seconds. In a window lower than the drawing, the whole copy is smaller than
  the drawing on the page. The chart of altitudes and the cloud strip already
  serve to pick a time: only their button enlarges them. It shows in their
  corner when the mouse is over them; on a touch screen, it only answers the
  keyboard. The thumbnails of the Mars photos pick the photo and are not
  enlarged.
- **Targets**: they depend on the equipment of the site
  ([guide](INSTALLATION.md#38-describing-your-equipment)) and come from
  `catalog/dsos.json`: 31 bright objects and the Messier catalog. The table
  covers what is left of the night. Pick a time, on the slider or on the chart of
  altitudes, and it ranks what is up at that moment; "Tonight" brings the first
  list back. At a given time, deep-sky objects are only listed when the Sun is at
  least 12° below the horizon, or 6° on nights when it never gets that low. The
  planets are listed from 6° on, and Venus as soon as the Sun has set.
- **As seen in the sky** (Moon, Jupiter): the drawing has the zenith at the top.
  When the body is below the horizon, it is turned the way it will look at its
  next rise.
- **3D views**: the Solar System, the moons of Jupiter and the Earth, drawn
  without any library (`js/scene3d.js`, `js/orrery.js`, `js/globe.js`). A finger
  or the mouse turns them. In full screen, or once the picture is selected, so do
  the arrow keys, and `+` and `-` zoom. The play button runs time forward: 12 days
  per second around the Sun, 3 hours per second around Jupiter, 12 minutes per
  second for the Earth. Orbits, axes and sunlit sides are computed. The Sun and
  the planets are enlarged, and distances from the Sun compressed; around Jupiter,
  only the moons are enlarged. The Earth and the altitude of its satellites are to
  scale.
- **Planets**: the drawings of the "Apparent size and phase" card all share one
  scale, in arcseconds, including the Moon and the Sun, of which only the top fits
  in the card. The Mars card follows the current or the next opposition: it moves
  on to the following one 150 days after the last.
- **Times of events**: rise and set times, meridian passages, phases, seasons,
  eclipses and the other events of the sky are given to the nearest minute, as
  almanacs do: a rise at 08:42:34 is announced at 08:43. The clock of the
  footer, the time of the pictures and the satellite passes drop the seconds,
  as a watch does.
- **Lunar eclipses**: an eclipse that began the evening before stays announced
  after midnight until it is over, then goes away. A penumbral eclipse that only
  grazes the edge of the Moon, over less than a tenth of its diameter, is not
  announced: nothing of it can be seen.
- **Close pairings**: the calendar announces the Moon near a planet and two
  planets close to each other, within 5°, when both bodies are at least 10° high
  and the Sun at least 6° below the horizon. The gap is the one seen from the
  site, not from the center of the Earth. For the Moon, the time given is that
  of the smallest gap, shifted a little when the bodies are then lower than
  `MIN_ALT` and the gap barely grows; for two planets, the time when they stand
  highest. When the Moon hides the planet, the times of disappearance and
  reappearance are given. Uranus and Neptune only appear if the site has an
  instrument.
- **Moon in full screen**: the disk is painted there with a map four times
  finer, `img/moon-near.jpg`, read only at that moment. It only covers the near
  side, from 100° west to 100° east: libration never shows more, except right
  at the poles, where the page extends the edge of the map.
- **Places on the Moon**: they come from `catalog/moon.json`. A name is written
  only if it finds a free spot; its marker stays, and can be tapped. On a small
  screen, the secondary places (`"minor": true`) wait until their button is the
  only one on.
- **Picture of the day**: the text from NASA comes as HTML. The collection
  script turns it into plain text, without links; the tab points to the original
  page for those. The picture is requested at 1600 pixels a side at most, a PNG
  at 1200.
- **Earth from space**: each photo comes with the point of the Earth that the
  satellite was facing and its distance. The page works out the place of every
  site of your configuration from that, within a few pixels. In winter, a
  northern site is at the very top of the disk.
- **The Earth in 3D**: the page puts one day of photos together into one map of
  the world and wraps it around a globe. Day, night and the satellites follow the
  time shown: now, or up to seven days before or after. Every tracked satellite
  below 1000 km is there, with the orbit it has just completed. While time runs,
  the camera stays still in space and the Earth turns. The photos, about 3 MB in
  all, are only read when this view is opened. See what it [cannot
  show](#53-limits-of-the-earth-in-3d).
- **Satellites that stay too low**: an orbit does not go farther north or south
  than its inclination, 28.5° for Hubble. When a satellite cannot rise above 10°
  from a site, the Satellites tab says so.
- **Photos of Mars**: NASA publishes every raw photo of the rover, by the
  hundreds. The script keeps the six most recent among the real color views,
  one per direction, and drops those cut short in transmission, recognized by
  their small file size.
- **Footer**: dedication if `DEDICATED_TO` is set, name and version of the
  application, local time of the site. Under it, once switched on in
  `index.html`, the credits of the sources, whose year the page keeps current.
- **Learn**: 1008 entries in 29 topics, read from `catalog/learn.json`: the
  words the page uses and those that help you go further, each with a sentence
  of explanation. Three topics are lists drawn from the catalogs of the page:
  the 88 constellations, by name only, the bright stars and the Messier
  catalog. Each entry links to its Wikipedia article in the language of the
  page, or in the other language when that article is missing;
  12 have no article in French. The search ignores case and accents; it covers
  the names in both languages, the explanation and the titles of the articles.
  It waits for the end of typing, and unfolds the topics once it keeps 150
  entries or fewer. The "Words of the tab" buttons keep only the topics
  attached to one tab of the page. Four
  Wikipedia portals open the tab. It reads nothing from anywhere but your
  server: it only shows links.
- **External links**: those of the Learn tab, to Wikipedia, that of the APOD
  tab, to the original page of the picture, and, once the credits are switched
  on, those of Open-Meteo and of its license. They open in a new browser tab,
  without telling the destination where the visitor comes from. Nothing
  follows them unless the visitor does.

The page refreshes itself every five minutes. It targets recent browsers
(Firefox, Chrome, Safari 15.4 or later) and was tried with Chrome, Firefox and
WebKit (the Safari engine), at desktop and phone widths.

### 5.2 Formulas

Rise and set times, twilights, phases, eclipses, positions and libration come
from Astronomy Engine, and satellite tracks from the SGP4 model (satellite.js).
The phases of the Moon are then refined: the library compares the longitudes of
the Moon and of the Sun without the travel time of light, which delays each
phase by about 40 seconds, and the page searches again with the
apparent longitudes, those of the almanacs.
The rest is computed as follows. Throughout this chapter, a term is always
clamped between 0 and 1, and `log10` is the base-10 logarithm. References are in
[CREDITS.md](CREDITS.md#methods-and-reference-values).

**Score of an hour**, from 0 to 100. Clouds multiply everything else: an
overcast sky cannot get a good score.

```text
score = 100 × c × (0.40 + 0.60 × q)
q     = (0.20 h + 0.15 u + 0.10 v + 0.10 s + 0.10 r) / 0.65
```

| Term | Is 0 for | Is 1 for |
| --- | --- | --- |
| `c`, clear sky | 100% clouds | no clouds |
| `h`, no high clouds | 100% high clouds | none |
| `u`, dry air | 100% humidity | no humidity |
| `v`, light wind | 30 km/h or more | no wind |
| `s`, visibility | none | 20 km or more |
| `r`, gap between temperature and dew point | 0 °C | 10 °C or more |

An unknown value counts as 0.5 (for `h`, it takes the value of `c`). Verdicts:
excellent from 70, good from 50, fair from 30, poor below.

**Score of a night**:

- planets and Moon: mean of the three best consecutive hours, with the Sun more
  than 6° below the horizon, multiplied by 1, 0.85 or 0.65 depending on the
  seeing (good, fair or unknown, poor);
- deep sky: only the hours when the Sun is more than 18° below the horizon. The
  score of each is multiplied by 1, 0.9 or 0.75 depending on the transparency
  (good, fair or unknown, poor), then by `1 - 0.75 × f × a / 20`, where `f` is
  the lit fraction of the Moon and `a` its altitude in degrees, counted from 0
  to 20. Then comes the mean of the three best consecutive hours;
- best window: the longest run of hours scored 50 or more.

**Conditions**:

| Level | Good | Fair | Poor |
| --- | --- | --- | --- |
| Seeing, 7Timer index | 1 to 3 (under 1″) | 4 and 5 | 6 to 8 |
| Seeing, wind at 250 hPa, when there is no index | 5 to 25 m/s | 25 to 35 m/s | above 35, or under 5 |
| Transparency, 7Timer index | 1 to 3 | 4 and 5 | 6 to 8 |
| Transparency, aerosol optical depth | under 0.15 | under 0.35 | beyond |
| Transparency, dust | under 50 µg/m³ | under 150 µg/m³ | beyond |
| Dew, gap between temperature and dew point | 3 °C or more | 1 °C or more | less |

For the transparency, the worst of the three wins, and a humidity of 92% or more
costs one level.

**Limiting magnitude**, with the naked eye, then with an instrument:

```text
m  = 7.93 - 5 log10(10^(4.316 - SQM / 5) + 1) + 5 log10(P / 7)
mi = m + 5 log10(G × min(D / G, P) / P)
```

`P` is the pupil of the eye (`EYE_PUPIL`) and `D` the aperture of the
instrument, in mm, `G` its magnification. Without `SQM`, `m` starts from 6. A
sensor takes the magnitude claimed by its maker or, failing that,
`m + 5 log10(D / P)`.

**Score of a target**, from 0 to 100:

```text
score = 100 × (0.35 brightness + 0.30 height + 0.20 Moon + 0.15 size)
```

- brightness: `(min(mi, 11.5) - magnitude) / 6`. For the eye, naked or behind an
  eyepiece, an extended object counts as fainter: `0.5 log2(size / 10′)` is
  added to its magnitude beyond 10′;
- height: `(h - MIN_ALT) / (70° - MIN_ALT)`, where `h` is the highest altitude
  while the Sun is at least 6° below the horizon. For deep-sky objects, it is 18°,
  or else 12° on nights that never get fully dark, or else 6°. If you picked a
  time, `h` is the altitude at that time;
- Moon: `1 - f × a / 20 × (90° - e) / 90°`, where `e` is the distance to the
  Moon. For a planet, 8° replaces 90°. A deep-sky object is dropped when it is
  within `5° + 25° × f` of the Moon, if the Moon is up;
- size: 1, but 0.5 if the object is larger than the field, 0.6 if its magnified
  size stays under 30′, 0.8 if its size is unknown.

**Apparent diameter** of a planet, or the Sun, of radius `R` at distance `d`:
`2 asin(R / d)`.

**Tilt of a drawing**: a body of declination `δ`, at hour angle `H`, seen from
latitude `φ`, shows its celestial north at an angle `q` from the zenith:
`tan q = sin H / (tan φ cos δ - sin δ cos H)`. After the body has passed its
highest point, `q` is positive: north leans to the right.

**Solar System, flat and in 3D**: at `d` AU from the Sun, a planet is drawn
`24 + 57.1 log10(d / 0.387)` units from the center. In 3D, `d` is its distance on
the date shown; in the flat view, its mean distance, which puts Mercury at 24 and
Neptune at 132. The direction is kept.

**Near-Earth objects**: estimated magnitude at closest approach
`V = H + 5 log10(r × Δ)`, with `r = 1` AU and `Δ` the distance to the Earth in
AU. The phase is ignored: the estimate is optimistic.

**Oppositions and conjunctions**: the moment when the planet, seen from the
center of the Earth, is 180° (opposition) or 0° (conjunction) from the Sun in
apparent ecliptic longitude. This is the rule of almanacs.

**The Earth seen from space**: position on the disk of a site at latitude `φ`
and longitude `λ`, the satellite facing the point `φ0`, `λ0`:

```text
x = cos φ sin(λ - λ0)
y = cos φ0 sin φ - sin φ0 cos φ cos(λ - λ0)
z = sin φ0 sin φ + cos φ0 cos φ cos(λ - λ0)
```

`x` points east and `y` north, in radii of the disk; the site is marked if `z`
is above 0.03, since it gets lost right at the edge. The radius of the disk is
`asin(6378 km / distance)`, at 1734 pixels per degree.

**The Earth in 3D**: the map is 2048 x 1024 points, one every 0.176°. With `x`,
`y` and `z` as above, and `d` the distance of the satellite in Earth radii, each
point is read in a photo of 1080 x 1080 pixels at:

```text
column = 539.5 + k x
row    = 539.5 - k y        k = 1734 × (180 / π) / (d - z)
```

- Each point comes from two photos, the one centered just west of it and the one
  just east. One gives way to the other over the middle half of the gap between
  their centers. Each counts for `s((z - 0.07) / 0.22)`, where
  `s(t) = t² (3 - 2t)`: nothing if, seen from the point, the camera is less than
  4° above the horizon; everything from 17° on. What is missing comes from the map
  of night lights.
- Where the altitude of the Sun is `h`, daylight counts for
  `s((sin h + 0.12) / 0.24)`: it is night below -7°, and full day above 7°.
- The Sun is straight overhead at the latitude equal to its declination, and at
  the longitude equal to its right ascension minus the sidereal time of Greenwich.

**Highest altitude of a satellite** seen from latitude `φ`, for an orbit of
inclination `i` whose highest point is at altitude `H`:

```text
tan h = (cos g - 6378 / (6378 + H)) / sin g        g = |φ| - min(i, 180° - i)
```

If `g` is zero or negative, the satellite can pass straight overhead.

### 5.3 Limits of the Earth in 3D

- **The clouds are not those of the moment.** NASA publishes the photos two or
  three days after they are taken, and the globe carries the clouds of that day,
  whatever the time shown. Only day, night and the satellites follow the time.
- **The globe is not complete.** The camera stays on the sunlit side: the area
  around the pole that leans away from the Sun is never photographed. On December
  21, 2026, the photos showed 92% of the globe, up to 57° N. Around the equinoxes,
  they show nearly all of it; in June, the south is what is missing. A map of
  night lights fills the gap; where it is daytime, its lights go out and a haze
  covers it.
- **The edge is blurred.** The last 13 degrees before that limit, from 44° N to
  57° N on December 21, are seen at a grazing angle, through a lot of air: the
  photo fades out there. In winter, much of Europe falls in that band.
- **The photos are not taken at the same time.** On the globe, two neighboring
  photos are about two hours apart, in any season: in summer, the page uses every
  other one. Clouds have moved in the meantime, and where two photos meet, some
  look double.
- **The details stop at about 20 km**, the size of a point of the map at the
  equator.
- **The night never changes.** The lights are a NASA map made from images of
  2016, without clouds.
- **The colors are touched up**: the page raises the contrast of the photos a
  little, and darkens them toward the line between day and night, since each place
  was photographed around its own noon.

## 6. Troubleshooting

Three commands tell almost everything:

```sh
runuser -u www-data -- astro-fetch check
runuser -u www-data -- astro-fetch status
journalctl -t astro-fetch --since today
```

The first two are shown in the guide
([2.4](INSTALLATION.md#24-check-the-configuration),
[2.7](INSTALLATION.md#27-schedule-the-collection)). The journal stays empty
while all is well; a failure reads
`paris/metar : echec (HTTP 429), dernier fichier valide conserve`, and its
recovery `paris/metar : retabli`.

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| `astro-fetch: ne se lance pas sous root` (does not run as root) | Run as root | Prefix with `runuser -u www-data --` |
| `conf: 10-home.conf : ligne 12 : cle inconnue "..."` (unknown key) | Typo, or a setting dropped from the project ([changelog](CHANGELOG.md)) | Fix or delete the line given, run `check` again |
| `site inconnu : X (sites connus : ...)` (unknown site, known sites) | Wrong identifier after `-s` | Use an identifier from the list |
| `ECHEC    HTTP 429` (`ECHEC`: failure) | The service is rate limiting (shared address, burst) | Nothing: automatic retry in fifteen minutes |
| `ECHEC    delai depasse` or `reseau` (timed out, network) | Service slow or unreachable | Same. If it lasts, try `curl -I https://api.open-meteo.com` |
| `ECHEC    HTTP 401` or `403` on `neo` or `meteofrance` | Key wrong or expired | Check the key file, see [its expiry](INSTALLATION.md#36-expiry-of-the-météo-france-key) |
| `ECHEC    erreur signalee par le service` (error reported by the service) on `tle` or `passes` | N2YO turned the request down, most often a wrong key | Check `space.key` |
| `ECHEC    image invalide`, `reponse vide` or `format inattendu` (invalid image, empty reply, unexpected format) | The service sent something else than expected | Nothing: automatic retry. If it lasts for days, the service has probably changed |
| `ok       partiel` (partial) | A part was missing (a photo, a station, an image) | Nothing: it is requested again next time |
| `eteinte  cle absente` (off, key missing) | Key file missing or unreadable by `www-data` | Create it, mode `640`, group `www-data` |
| `ECHEC    cle mal formee` (malformed key) | The key file holds something else than the key, quotes for instance | Leave only the key in it, on one line |
| `eteinte  aucune station Meteo-France pour ce site` (off, no Météo-France station for this site) | No `MF_STATION_...` key set | Nothing outside France; otherwise see [the guide](INSTALLATION.md#37-finding-your-identifiers) |
| `eteinte  aucun aerodrome METAR pour ce site` (off, no METAR airfield for this site) | `METAR_ID` empty | Set it, or leave the source off |
| `INSTRUMENT, forme attendue : ...` (expected form) | Equipment line badly written | Fix the line given, see [the guide](INSTALLATION.md#38-describing-your-equipment) |
| The page says the data cannot be found | `data/app.json` is missing | Run `astro-fetch -v all`, check the permissions of `data/` |
| `site X : dossier de donnees non inscriptible` (site directory not writable) | Permissions changed in `data/sites/` | `chown -R www-data:www-data /var/www/html/astro/data` |
| `ECHEC    collecte interrompue` (collection interrupted) in `status` | Run stopped in the middle of a request (server shutdown) | Nothing: automatic retry in a quarter of an hour |
| A value is flagged "stale" | The last successful collection is too old | `astro-fetch status`, then the journal |
| The button of a new site does not show up | File name not ending in `.conf` (ignored without a message), or collection not run yet | `check` lists the sites it recognizes; run `auto` |
| `verrou occupe` (lock busy, exit code 3) | Another collection is in progress | The command has already waited two minutes: run it again a little later |
| `une collecte est deja en cours` (a collection is already running) after `auto` | Cron was at work at that moment | Run the command again a minute later |
| Nothing updates | Cron inactive or file ignored | `systemctl status cron`; the name in `/etc/cron.d` must not contain a dot |

Before asking for help, gather the output of `check`, that of `status` and
the journal lines: they contain neither keys nor coordinates.

Beware of the shell trace mode (`sh -x astro-fetch ...`): it would print the
addresses called, hence the keys and the position. Never publish such a
trace.

## 7. Security and privacy

- The browser only talks to your server. The page carries a content security
  policy (CSP) that forbids any other destination. The Apache snippet and the
  nginx example repeat it as a header, next to `Permissions-Policy` and a few
  others ([guide](INSTALLATION.md#4-hardening-the-web-server-optional)): change all
  three together. The offline tests check that the two files send the same
  headers.
- The links to Wikipedia (Learn tab) and to NASA (APOD tab) only leave when
  the visitor follows them. The destination then sees the visitor's IP
  address, as with any visit, but not the address of your page: the page asks
  for `no-referrer`, and each link carries `rel="noopener noreferrer"`.
- On an installed server, only `astro-fetch` talks to the external services,
  and it only sends them rounded coordinates
  ([guide](INSTALLATION.md#34-blurring-the-position)). In the repository, one
  development tool queries Wikipedia when you run it: it only sends article
  titles and the contact you give it
  ([9.5](#95-the-links-of-the-learn-tab)).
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
  matters to you, require a password
  ([guide](INSTALLATION.md#42-require-a-password)) or blur the positions.
- Apart from the picture of the day, the page names none of its data sources.
  If it is open to the public, some of them ask for a visible credit: these
  credits are ready in `index.html`, inside two comments, and
  [CREDITS.md](CREDITS.md#if-your-page-is-open-to-the-public) gives the command
  that shows them. The Learn tab names Wikipedia, which it links to, and copies
  nothing from it.
- In a clone of the repository served as it is, `data/` fills up next to the
  code: the `.gitignore` file of the project keeps it out of your commits, along
  with the rounded position of your sites.

## 8. Development

```text
index.html                 structure, content security policy
css/astro.css              dark theme, night mode, shared components
css/tab-NAME.css           one stylesheet per tab
js/app.js                  core: sites, tabs, footer, context
js/i18n.js                 languages, units, date formats
js/store.js                reading data/, age and staleness
js/sky.js  js/quality.js   shared computations: nights, Moon, sky score
js/mars.js                 Mars: opposition, size, loop, season
js/near.js                 close approaches and occultations by the Moon
js/sat.js                  satellites (SGP4 through satellite.js)
js/earth.js                the Earth from space, places of the sites
js/rover.js                photos of Mars
js/lightbox.js             full screen
js/scene3d.js              3D views: camera, drawing, controls
js/orrery.js               3D views: the Solar System, the moons of Jupiter
js/globe.js                3D views: the Earth, its sites and satellites
js/dom.js                  node construction, no innerHTML
js/theme.js                night mode set before the first display
js/tab-NAME.js             one module per tab, loaded on demand
setup/astro-fetch          collection script (POSIX sh)
setup/tests/               offline tests: fake curl, fixtures
setup/tools/               development tools
setup/tools/learn-links    link checker of the Learn tab (POSIX sh)
img/screenshots/           screenshots for the documentation (not in the archives)
```

Checks used before release:

```sh
sh setup/tests/run-tests.sh
shellcheck setup/astro-fetch setup/tools/learn-links setup/tests/run-tests.sh
eslint --config setup/tools/eslint.config.mjs js setup/tools
mdl -s setup/tools/mdl-style.rb *.md catalog/README.md img/screenshots/*.md
node setup/tools/build-catalogs.mjs --celestial DIR --world DIR
```

The first one ends with `# 595 controles, 0 echec(s)`; run it as an ordinary
user, it refuses root. `shellcheck`, `eslint` and `mdl` (the Markdown check)
print nothing. The last one is shown in [9.3](#93-rebuilding-the-catalogs).

- The page has a test parameter: `?now=2026-12-24T21:00:00Z` starts its clock
  at that instant.
- To add a tab: a module `js/tab-NAME.js` exporting `strings` (French and
  English texts), `css` and `render(root, ctx)`, its name in the `TABS` list of
  `js/app.js`, and its title (`tab.NAME`) in both languages of `js/i18n.js`.
- To make a drawing enlargeable: put `zoomable(drawing, key, { title })`, from
  `js/lightbox.js`, in the page in its place. The key tells the buttons of one
  tab apart; `name` names the button when two drawings share a title, `note`
  adds a text to the caption, `label` names the window for
  screen readers, `busy` leaves the drawing its own clicks, `photo` keeps the
  button visible and opens on a black background, `live: 1000` redraws the copy
  every second.
- Code comments are in French.

The version shown by the page comes from the Git tag. `js/app.js` holds a piece
of text that Git replaces when it makes an archive (`git archive` of Git 2.35
or later, or those of
GitHub), thanks to the `.gitattributes` file: `v1.0.0` gives "1.0.0", and three
commits later "1.0.0-3-g" followed by the start of the commit hash. With no tag,
or in a plain clone, the page shows no number. The version of the script is
changed by hand, in `setup/astro-fetch` (`VERSION`).

After changing anything in `js/`, `css/`, `catalog/` or `lib/`, or the icon,
change the cache token carried by `index.html` and by the imports. Without it,
a browser can keep old files for hours, even after Ctrl+F5:

```sh
sed -i 's/?v=1\.0\.0-13/?v=1.0.0-14/g' index.html js/*.js
```

This command prints nothing.

## 9. Catalogs

Reference data of the `catalog/` directory, read by the page from your own
server. Its origin and licenses are in
[CREDITS.md](CREDITS.md#software-and-data-shipped-with-the-page); the two
`LICENSE-*.txt` files must stay with it.

### 9.1 Contents and formats

| File | Contents |
| --- | --- |
| `stars.json` | 5044 stars down to magnitude 6, 215 of them with a proper name |
| `constellations.json` | 88 constellations: Latin, French and English names, label position, lines |
| `dsos.json` | 132 deep-sky objects: 32 bright showpieces (`set` is `bright`), then the 100 Messier objects that are not among them (`messier`) |
| `world.json` | Land outline at 1:110,000,000 |
| `showers.json` | 18 meteor showers |
| `moon.json` | 35 places on the near side of the Moon: 12 seas, 11 craters, one mountain range, 11 landings |
| `learn.json` | 1008 entries of the Learn tab, in 29 topics, and 4 portals: French and English names, explanation, titles of the Wikipedia articles |

All sky coordinates are J2000, in degrees. Right ascension runs from 0
to 360.

- `stars.json`: each row of `stars` is `[ra, dec, mag, bv]`, brightest
  first. Each row of `names` is `[index in stars, proper name]`, for named
  stars down to magnitude 3.5. `names_fr` lists the French names that
  differ.
- `constellations.json`: `label` is where to write the name. Serpens comes
  in two parts, hence its `label2`. `lines` is a list of polylines.
- `dsos.json`: `id` is the usual designation and `alt` another one. `size` is
  the largest dimension in arcminutes, `con` the constellation. The type `pos`
  is a position marker (the galactic center), not a target. The type `ast` is
  added by the build script for the three Messier entries that the source files
  under `pos` although they are real targets: the star cloud M24, the double
  star M40 and the asterism M73. The script also fixes a few common names: a
  French name when the source has none (the Hyades, the Whirlpool Galaxy...), a
  better known one (Double Cluster, Beehive Cluster), and none when the source
  gives the nickname of another object.
- `world.json`: `land` is a list of polygons. A polygon is a list of rings,
  outline first, then holes. A ring is a list of `[longitude, latitude]`.
- `showers.json`: `sol` is the solar longitude of the maximum, for equinox
  J2000.0. Astronomy Engine's `SearchSunLongitude` works in the ecliptic of
  date: search for `sol + 1.396971 * T`, where `T` is the number of Julian
  centuries since J2000. `from`, `to` and `max` are the dates of the 2027
  edition.
- `moon.json`: `lat` and `lon` are in degrees, north and east positive, east
  being the side of the Sea of Crises. `kind` is `sea`, `crater`, `range` or
  `landing`. `km` is the size of the feature. A landing has a `date` instead,
  in universal time, and `impact` if the probe was meant to crash. `la` is the
  Latin name, `text_fr` and `text_en` the sentence shown when the place is
  tapped. `minor` keeps the place off a small screen as long as several kinds
  of places are shown. Names get their spot in this order: the place tapped,
  Apollo 11, Tycho and Copernicus, the mountains, the seas, then the rest, each
  group in the order of the file. NASA gives the positions of Luna 2 and Luna 9
  as approximate. To add a place, add its line.
- `learn.json`: see [9.5](#95-the-links-of-the-learn-tab).

### 9.2 Changes made to the sources

- M4: in `dsos.bright.json` its right ascension is off by 162 degrees. The
  position of `dsos.6.json`, from the same package, is used instead.
- M102: the source lists it among the spiral galaxies. It is a lenticular
  galaxy, seen edge-on.
- Messier objects: eight French names are those in common use (nébuleuse de
  la Lagune, nébuleuse Trifide, nébuleuse de l'Haltère, nébuleuse du Hibou...)
  instead of a word-for-word translation. Twenty-four rare English nicknames
  no longer have a French translation: the French page then shows the number
  alone. M65, M66 and M84 lose the name of the group of galaxies they belong
  to, and M73 a description that was not a name.
- Stars: "Schedar" follows the spelling of the International Astronomical
  Union. "Alnair", which the source gives to two stars, stays with the
  brighter one only, Alpha Gruis. "Régulus" gets its accent in French.
- Constellations: four English names are made precise (Engraving Tool,
  Drawing Compass, Mariner's Compass, Southern Cross), because the source gave
  "Compass" to two constellations. Eleven French names are corrected: "Éridan"
  gets its accent back, and the adjective loses its capital (Couronne boréale,
  Poisson austral...). The thin spaces of the source become ordinary spaces.
- Ursa Major and Ursa Minor: the source calls them "Big Dipper" and "Little
  Dipper", which are asterisms. The English names of the International
  Astronomical Union are used: "Great Bear" and "Little Bear".
- Corona Australis and Serpens carry their official Latin names. The two
  parts of Serpens are merged into one constellation.
- Galactic center marker: the placeholder magnitude and size are dropped.
- The source code `sd` (dwarf spheroidal galaxy) is labeled "dwarf
  galaxy", because the source also uses it for the Large Magellanic Cloud.
- Positions in `dsos.bright.json` are approximate, off by up to three quarters
  of a degree for the largest clusters: good enough for a finder chart.

### 9.3 Rebuilding the catalogs

You only need Node.js and npm (tested with Node.js 22 and 24). Fetch the
two source packages into a working folder:

```sh
mkdir -p /tmp/astro-src/celestial /tmp/astro-src/world
cd /tmp/astro-src
npm pack d3-celestial@0.7.35 world-atlas@2.0.2
tar -xzf d3-celestial-0.7.35.tgz -C celestial
tar -xzf world-atlas-2.0.2.tgz -C world
```

Expected output of `npm pack`, apart from its `npm notice` lines (`tar` prints
nothing):

```text
d3-celestial-0.7.35.tgz
world-atlas-2.0.2.tgz
```

Then, from a clone of the repository:

```sh
node setup/tools/build-catalogs.mjs \
    --celestial /tmp/astro-src/celestial/package \
    --world /tmp/astro-src/world/package
```

Expected output, followed by a line of counts (5044 stars, 215 of them named,
88 constellations, 132 objects):

```text
stars.json            144229 octets
constellations.json    23626 octets
dsos.json              21823 octets
  position corrigee : NGC 6121 : [83.82,-26.533] remplace par [-114.1032,-26.52575]
world.json             76540 octets
```

The script rewrites `stars.json`, `constellations.json`, `dsos.json` and
`world.json`. Two runs on the same sources give identical files.
`showers.json`, `moon.json` and `learn.json` are edited by hand.

### 9.4 Other prepared files

- `lib/satellite.min.js`: ten functions of satellite.js, bundled with esbuild
  0.28.2, without the WebAssembly module. The command is in
  `setup/tools/satellite-entry.mjs`. SHA-256:

  ```text
  27f4dadff5f21da8dc138354d265d79060be24f790c0655e23f0ebe2b8ca2cd3
  ```

- `img/moon.jpg`: the whole Moon, 1024 x 512 pixels, in simple cylindrical
  projection: longitude -180 at the left edge, 0 at the center, +180 at the
  right edge, north up, east to the right. Checked against the positions of six
  bright craters, to within about one pixel.
- `img/moon-near.jpg`: the near side alone, for the full screen. Cut out of the
  same map at 4096 x 2048 pixels: 2276 columns after the first 910, that is
  100.02 degrees on either side of longitude 0. It falls on the first map to
  within a quarter of one of its pixels.
- `img/earth-night.jpg`: the night lights, 2048 x 1024 pixels, in the same
  projection. It comes from the layer `VIIRS_Black_Marble` of GIBS, requested at
  4096 x 2048 pixels, then halved in a way that keeps small towns visible. The
  ground is turned to slate blue; the lights go from gold to white.

### 9.5 The links of the Learn tab

`catalog/learn.json` is edited by hand, one line per entry:

```json
{ "fr": "Parsec", "en": "Parsec", "gfr": "...", "gen": "...", "wfr": "Parsec", "wen": "Parsec" }
```

- `fr` and `en` are the name shown in each language, `gfr` and `gen` the
  sentence of explanation, which a list may leave out. `wfr` and `wen` are
  the exact title of the article
  on the French and on the English Wikipedia, as shown at the top of the
  article, with its spaces, accents and capitals. One of the two titles may be
  missing.
- A title is not an address: the page builds the address itself, always on
  `fr.wikipedia.org` or `en.wikipedia.org`.
- A topic has an identifier (`id`), its name (`fr`, `en`), its introduction
  (`ifr`, `ien`) and the tabs of the page it is attached to (`tabs`). `kind`
  is `terms` for explained words, `list` for a compact list.
- `portals` gives the portals offered at the top of the tab, and `checked` the
  date of the last check of the links, which the tab shows.
- The texts are Astro Board's own: nothing is copied from Wikipedia.

An article can be renamed or deleted. After a change, and from time to time,
check the titles from a clone of the repository. You need `curl` and `jq`:

```sh
sh setup/tools/learn-links -c you@example.org catalog/learn.json
```

`-c` gives the contact that Wikipedia asks of any program that queries it; the
environment variable `LEARN_CONTACT` does the same. `-n` sets the number of
titles per request, from 1 to 50 (50 by default).

Expected output (about one minute):

```text
bilan : 976 titre(s) en francais, 989 en anglais, 40 requete(s), 0 anomalie(s)
```

The tool asks Wikipedia, 50 titles at a time, whether each article exists under
that title. Each anomaly takes one line before the summary: its kind, the
language and the title.

| Kind | What it means | What to do |
| --- | --- | --- |
| `absent` | the article does not exist, or no longer, under that title | look for its new title, or remove the title |
| `redirige` | the title redirects to another article, given after `->` | check that it is the same subject, then write the new title |
| `homonymie` | the title leads to a disambiguation page | write the title of the article you meant |
| `normalise` | Wikipedia writes the title another way, given after `->` | copy that spelling |
| `invalide` | Wikipedia rejects the title | fix the typo |
| `oublie` | Wikipedia returned nothing for that title | run the tool again |

The exit code is 0 with no anomaly, 1 with some, and 2 when the check could not
run. Once the catalog is fixed, set `checked` to today's date and change the
cache token ([8](#8-development)).

Wikipedia asks every program to introduce itself and to give a way to reach the
person who runs it: that is what the `-c` option is for, and it takes an e-mail
address or the address of a website. This contact goes into the `User-Agent`
header of each request, with the address of the project, and nowhere else. The
tool follows the other published rules: one request at a time, a one-second
pause between two requests, compressed responses, and the wait Wikipedia asks
for when it answers with a 429 or a 503 status. These rules are on Wikimedia's
[User-Agent Policy](https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy),
[Rate limits](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits) and
[API:Etiquette](https://www.mediawiki.org/wiki/API:Etiquette) pages.
