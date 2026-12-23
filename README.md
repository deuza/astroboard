# Astro 1.0.0

Astro is an astronomy dashboard for one or several observing sites. It answers
two questions: will the sky be good tonight, and what will there be to see?

It installs on your own web server and opens in any recent browser, on a
computer or on a phone, in English or in French.

Version française : [README.fr.md](README.fr.md).

| Document | What it covers |
| --- | --- |
| [INSTALLATION.md](INSTALLATION.md) | Step-by-step installation, setting up your sites, updating |
| [TECHNICAL.md](TECHNICAL.md) | How it works, every setting, troubleshooting, development |
| [CREDITS.md](CREDITS.md) | Data sources, their licenses and the credits they ask for |

## What it shows

| Tab | Content |
| --- | --- |
| Tonight | Verdicts for the night, best window, strip of the next seven nights, sky quality right now, live measurements |
| Sky | Sky chart, altitude curves, tonight's targets per instrument |
| Moon | Today's disc, libration, rise and set, next phases, perigee and apogee |
| Planets | Moons of Jupiter, rings of Saturn, Solar System seen from above, table of the planets |
| Satellites | Visible passes over 10 days, world map with the live ground track |
| Clouds | Satellite image, forecast on a grid of points, METAR reminder |
| Space | Auroral oval, Kp index, near-Earth objects, today's Sun |
| Calendar | Eclipses seen from the site, phases, oppositions, elongations, seasons, meteor showers |
| Site | Night lights, sky background, instruments, state and age of every source |

## How to use it

- **Sites**: from two sites on, one button per site at the top of the page,
  showing the name of the site or the first name of the person who observes
  there. Your browser remembers the last site you looked at.
- **Times**: they are always those of the site on screen, never those of your
  device. Two people on two continents read the same time for the same site.
- **Language and units**: the page follows the language of your browser, and a
  button lets you switch. Imperial units in English (°F, mph, miles, inHg),
  metric in French.
- **Night mode**: the whole screen turns red in one click, to preserve your
  night vision. Your browser remembers that choice.
- **Tonight's targets**: the Sky tab suggests what can be seen tonight from
  this site, with the naked eye or with the instrument you pick.
- **Freshness of the data**: every value says where it comes from and how old
  it is. Data that is too old is flagged "stale".
- **Bookmarks**: every tab of every site has its own address. Save the one you
  open most.

The page updates itself every five minutes.

## Privacy

- Your browser only talks to the server where Astro is installed: no ads, no
  tracking, no third-party service.
- The exact position of your sites never leaves that server. The page and the
  data services only get a rounded version of it, within about one kilometer,
  and you can blur it further.

## License and credits

The code of the project is dedicated to the public domain under
[CC0 1.0](LICENSE). Third-party libraries and data keep their own licenses:
see [CREDITS.md](CREDITS.md), which lists every source, its terms and the
credit it asks for.

Astro is a personal project, not affiliated with the organizations it cites.
