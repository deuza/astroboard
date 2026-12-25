# Changelog

What changes in Astro Board from one version to the next, in the format of
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Version numbers follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

- Correction to the dedication line

## [1.0.0] - 2026-12-25

First release.

### Added

- Moon: full screen. A click on the photo opens the disk at full size, with its
  places, their texts and a finer map; the X button takes you back to the page.
- Sky: full screen, in the same way. A click on the map, away from the objects,
  opens it with the time, the details of the object you tap and the list of
  targets.
- Planets: the Solar System and the moons of Jupiter in 3D. Drag to turn the
  view, move closer, run time forward, open it full screen.
- Planets: the Solar System at another date, month by month.
- An APOD tab: NASA's astronomy picture of the day and its explanation.
  `SHOW_APOD=0` removes it.
- Space: the whole Earth seen from space, with your sites marked on it and a
  slider to turn it.
- Space: the same Earth in 3D, made from one day of photos. Turn it with a
  finger, see where it is night and the lights of the cities, follow the
  satellites along their orbits, run time forward, open it full screen.
- Satellites: Hubble, next to the ISS and Tiangong. When a satellite never rises
  high enough to be seen from a site, the page says so.
- Planets: the latest photos received from the Perseverance rover, on Mars.
- The picture of the day, the Earth and the photos of Mars also open full
  screen.
- All the other pictures and drawings open full screen too: the night charts,
  the altitude chart, the planets, the satellite passes and their live map, the
  satellite image and the cloud forecast, the auroras, the Kp index, the
  near-Earth objects, the Sun, the eclipses, the night lights. A click or a tap
  enlarges one, or its round button where the drawing already reacts to
  clicks; another closes it.
- Planets: apparent size and phase of every planet, all drawn to the same scale,
  with a small compass rose for north and east, and the top of the Moon and the
  Sun for comparison.
- Planets: a card about Mars, with its size month by month, its loop among the
  stars on a map marked north, east and west, its season and its next
  oppositions.
- Calendar: close pairings of the Moon and planets, and the times when the Moon
  hides a planet.
- Moon: 35 places on the disk (seas, craters, mountains, landing sites), each
  with a short text. Three buttons show or hide them.
- A Learn tab: about a thousand astronomy and space terms, in 29 topics.
  Each links to its Wikipedia article in the language of the page;
  all but the list of the 88 constellations have a line of explanation. A
  search box finds a word; buttons keep the words of one tab.
- `setup/tools/learn-links`: checks that every Wikipedia article of the Learn
  tab still exists under its title.
- Sites: `SITE_LABEL` sets the text of a site's button and of the browser tab,
  a first name for instance. The name of the site goes below it.
- Installation: five example sites, so that the application works from the
  first collection on. They go from the sky of a big city to that of a great
  observatory, each with its own equipment: Paris, Washington, Flagstaff,
  Paranal and Tromsø. [EXAMPLES.md](EXAMPLES.md) presents them.
- Installation: an Apache site file that gives the page a host name of its
  own, and an nginx example that does the work of both Apache files.
- Apache snippet: the `Content-Security-Policy`, `Permissions-Policy` and
  `Cross-Origin-*` headers, and `Strict-Transport-Security`, ready to enable.
- Documentation: screenshots of every tab.
- Printing and Windows high-contrast mode: the page stays readable, with dark
  text on paper and drawings that keep their colors.
- 3D views: their keys (arrows, + and -, Home) are now listed next to the mouse
  and touch gestures.
- This changelog.

### Changed

- The project is now called Astro Board.
- Documentation: the README is now a short overview. Installation moves to
  `INSTALLATION.md`; how it works, every setting and troubleshooting move to
  `TECHNICAL.md`. Both exist in English and in French.
- Times of events (rise, set, phases, eclipses and so on) are given to the
  nearest minute, as almanacs do, instead of dropping the seconds.
- Calendar: a penumbral lunar eclipse too slight to be seen is no longer
  announced.
- Installation: from a clone of the Git repository, kept outside the served root.
  Only the files of the page go into the served root.
- Apache snippet: the security headers also go with errors and with the request
  for a password.
- Footer: the version number comes from the Git tag. With no tag, there is none.
- Sky: the targets follow the time chosen for the map, on the slider or on the
  chart, with their altitude and direction at that moment. A button brings back
  those of the night.
- Planets: the table tells apart the planets visible right now, before midnight,
  after midnight and before dawn.
- Planets and Moon: the notes under Jupiter and under the Moon no longer say
  "east to the left": the letters N, E and W on the drawings show it. The
  libration note names the places on the Moon instead of lunar east and west.
- French text: "l'est" for the east wherever a bare "est" read as the verb.
- Planets: below 1230 pixels wide, cards replace the table.
- Tonight: the wind that blurs the view is given with its altitude, about 10 km,
  instead of its pressure level.
- Moon: on a computer, the disk is larger, up to 540 pixels wide.
- Sky: constellation names find their place more often, and well-known objects
  go by their name (Pleiades instead of M45).
- English text: plainer words all through the page. The Site tab becomes
  Location, a transit becomes the highest point, usable night becomes dark
  enough.
- English text: 7:16 AM instead of 07:16 AM, 45% instead of 45 %, 3 h 8 min
  instead of 3 h 08.
- French text: the first day of a month is written "1er".

### Removed

- Footer: the logos, along with the `local/` directory and the `SHOW_LOGOS`
  setting. Delete that line from your `astro.conf`, since the script rejects a
  setting it does not know, and the `local/` directory from your server.
- The names of the sources and the links to their sites, on every tab but APOD and
  in the footer. The age of the data stays. [CREDITS.md](CREDITS.md) lists the
  sources. The credits that a page open to the public must show are ready in
  `index.html`, switched off inside two comments: one command shows them.
- Clouds and Location: the weather model. Location: the provider of the cloud
  images.
- Moon: the "Feature names" button and its twelve numbered marks, replaced by
  the places on the disk. The seas carry their English name there; their Latin
  name shows when they are tapped.

### Fixed

- Planets and Moon: "As seen in the sky" changed nothing while Jupiter or the
  Moon was below the horizon. The drawing now turns the way it will look at the
  next rise.
- Planets: on a computer, the table was wider than the page, which hid its last
  column.
- Planets: a planet that only shows before dawn was announced as visible this
  evening.
- Phones and tablets: the tables of the targets, of the Solar System and of the
  near-Earth objects were wider than the screen.
- Calendar: an opposition was said to be the closest point to Earth. The two can
  be a few days apart.
- Calendar: the times of oppositions and conjunctions were off by up to 40
  minutes.
- Calendar: a full Moon was said to fall on the day of the perigee when it only
  came within a day of it.
- Tonight, on phones: each night of the strip was wider than the screen.
- Clouds: the time of the GOES images often read as unknown.
- Calendar: the page no longer freezes while the calendar is computed.
- Calendar: a lunar eclipse still going on at midnight left the calendar as the
  date changed.
- Moon and Calendar: the phases of the Moon were announced about 40 seconds
  late.
- Moon: the crater Grimaldi was given as 235 km wide; it is 173 km.
- Sky: M102 was listed as a spiral galaxy; it is a lenticular one. Several
  French names of deep-sky objects and constellations were word-for-word
  translations, and one star name was given to two stars.
- Full screen: a double click on the black background closed a picture and
  opened it again.
- Satellites: a damaged pass file could freeze the page.
- Keyboard: going back with Shift+Tab, the focus could end up hidden behind the
  bar of tabs.
- Screen readers: the page has a main landmark again, the pass cards of the
  Satellites tab are level-3 headings, and the hour slider of the Clouds tab is
  no longer announced twice.
