# Astro Board

[![License: CC0](https://img.shields.io/badge/license-CC0_1.0-lightgrey.svg?style=plastic)](https://creativecommons.org/publicdomain/zero/1.0/)
![Hack The Planet](https://img.shields.io/badge/hack-the--planet-black?style=plastic&logo=Debian&logoColor=white)
![Built With Love](https://img.shields.io/badge/built%20with-%E2%9D%A4%20by%20DeuZa-red?style=plastic)

![GitHub release](https://img.shields.io/github/v/release/deuza/astroboard?label=release&style=plastic)
[![GitHub last commit](https://img.shields.io/github/last-commit/deuza/astroboard?style=plastic)](https://github.com/deuza/astroboard/commits/main)
![GitHub commit activity](https://img.shields.io/github/commit-activity/t/deuza/astroboard?style=plastic)
![GitHub code size in bytes](https://img.shields.io/github/languages/code-size/deuza/astroboard?style=plastic)

An astronomy dashboard for one or several observing sites. It answers two
questions: will the sky be good tonight, and what will there be to see?

It runs on your own web server and opens in any recent browser, on a computer or
on a phone, in English or in French.

![The Sky tab, on a computer](img/screenshots/en/hero.png)

![Four views on a phone: Tonight, Moon, the Earth and the Solar System in 3D](img/screenshots/en/phones.png)

More pictures: [screenshots](img/screenshots/README.md).

Version française : [README.fr.md](README.fr.md).

## What it shows

- **Tonight**: how good the sky will be, when, and over the next seven nights.
- **Sky**: a chart of the sky, and the targets worth a look, tonight or at the
  time you choose.
- **Moon**: today's Moon, with its seas, its craters and the landing sites.
- **Planets**: which ones to look for, how big they look, the Solar System in 3D,
  and the latest photos from Mars.
- **Satellites**: when the space stations will cross your sky, and Hubble if you
  are close enough to the equator.
- **Clouds**: satellite image and forecast.
- **Space**: auroras, near-Earth objects, the Sun, and the Earth seen from
  space, in photos and in 3D.
- **APOD**: NASA's astronomy picture of the day.
- **Calendar**: eclipses, meteor showers, close approaches of the planets.
- **Location**: light pollution, equipment, and the state of every data source.
- **Learn**: about a thousand words of the sky and of space, from the parsec
  to the Apollo missions, each with its Wikipedia article, in English and in
  French.

## Good to know

- Each site has its button at the top of the page. Times are always those of the
  site on screen, wherever you are.
- Units are imperial in English and metric in French. One button switches the
  language.
- Night mode turns the whole screen red, to preserve your night vision.
- Pictures and drawings open full screen: click or tap them.
- Your browser only talks to your own server, unless you follow a link to
  Wikipedia or to NASA. The exact position of your sites never leaves the
  server.

## Getting started

[INSTALLATION.md](INSTALLATION.md) takes you from a bare Debian server to a
working dashboard. It starts with five [example sites](EXAMPLES.md), from the
sky of a big city to that of a great observatory: Paris, Washington, Flagstaff,
Paranal and Tromsø. You then put your own sites in their place.

## Uninstalling

A few commands remove everything the guide installed: the page, the script, its
schedule, and the Apache or nginx files if you used them. They are in
[part 6 of the guide](INSTALLATION.md#6-uninstalling).

## Documentation

| Document | What it covers |
| --- | --- |
| [INSTALLATION.md](INSTALLATION.md) | Installing, setting up your sites, updating, [uninstalling](INSTALLATION.md#6-uninstalling) |
| [EXAMPLES.md](EXAMPLES.md) | The five example sites, their equipment, and how to make your own |
| [TECHNICAL.md](TECHNICAL.md) | How it works, settings, formulas, troubleshooting, development |
| [CREDITS.md](CREDITS.md) | Where the data comes from, and its licenses |
| [CHANGELOG.md](CHANGELOG.md) | What changes from one version to the next |

## License

The code is in the public domain, under [CC0 1.0](LICENSE). Third-party
libraries and data keep their own licenses, listed in [CREDITS.md](CREDITS.md).

Astro Board is a personal project, not affiliated with the organizations it
cites.

<p align="center">Maintained with ❤️ by <a href="https://github.com/deuza">DeuZa</a></p>
