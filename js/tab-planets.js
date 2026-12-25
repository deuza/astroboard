// =============================================================================
// Astro Board - rubrique "Planetes"
//
//   - le tableau des planetes : magnitude, hauteur, lever, culmination,
//     coucher, constellation, elongation, et un verdict pour cette nuit
//   - les planetes a la meme echelle, avec leur taille apparente et leur phase
//   - Mars : sa taille au fil des mois, sa boucle parmi les etoiles, sa saison
//   - visuel 5 : Jupiter et ses quatre lunes, puis l'ouverture des anneaux de
//     Saturne
//   - visuel 6 : le Systeme solaire vu de dessus
//   - Jupiter et le Systeme solaire se montrent aussi en 3D (js/orrery.js)
//
// Toutes les positions viennent d'Astronomy Engine. Ce module n'ajoute que la
// geometrie des dessins : projection sur le plan du ciel, mise a l'echelle.
// =============================================================================

/* global Astronomy */

import * as mars from './mars.js?v=1.0.0-12';
import { dateAfter, jupiterSystem, orbitRadius, solarSystem } from './orrery.js?v=1.0.0-12';
import { roverCard } from './rover.js?v=1.0.0-12';
import { eased, makeScene } from './scene3d.js?v=1.0.0-12';
import { firstOfMonth } from './i18n.js?v=1.0.0-12';
import { zoomable } from './lightbox.js?v=1.0.0-12';

export const css = 'css/tab-planets.css';

export const strings = {
    fr: {
        'pl.table': 'Les planètes cette nuit',
        'pl.windowNote': 'Verdict calculé sur la nuit utile (Soleil sous -6°), du {from} au {to}, pour une hauteur minimale de {min}.',
        'pl.noWindow': 'Pas de nuit utile en ce moment à cette latitude : aucun verdict.',
        'pl.col.planet': 'Planète',
        'pl.col.tonight': 'Cette nuit',
        'pl.col.alt': 'En ce moment',
        'pl.col.const': 'Constellation',
        'pl.col.elong': 'Écart au Soleil',
        'pl.altNow': '{alt}, {dir}',
        'pl.belowNow': 'sous l’horizon',
        'pl.transitValue': '{time}, à {alt}',
        'pl.transitAlt': 'à {alt}',
        'pl.elongValue': '{angle}, {side}',
        'pl.side.morning': 'matin',
        'pl.side.evening': 'soir',
        'pl.v.now': 'Visible en ce moment',
        'pl.v.evening': 'Visible ce soir',
        'pl.v.night': 'Visible après minuit',
        'pl.v.dawn': 'Visible avant l’aube',
        'pl.v.low': 'Sous la hauteur minimale',
        'pl.v.brief': 'Passage trop court',
        'pl.v.sun': 'Trop près du Soleil',
        'pl.v.below': 'Sous l’horizon cette nuit',
        'pl.v.none': 'Pas de nuit utile',
        'pl.v.faint': 'Trop faible ici',
        'pl.d.window': 'Au-dessus de {min} de {from} à {to}, au plus haut à {time} ({alt}).',
        'pl.d.brief': 'Au-dessus de {min} quelques minutes seulement, au plus haut à {time} ({alt}).',
        'pl.d.low': 'Ne dépasse pas {alt} pendant la nuit utile.',
        'pl.d.sun': 'À {angle} du Soleil seulement.',
        'pl.d.needed': 'Magnitude {mag} : instrument nécessaire ici.',
        'pl.d.faintEye': 'Magnitude {mag} : hors de portée de l’œil nu.',
        'pl.d.faintGear': 'Magnitude {mag} : hors de portée du matériel de ce site.',
        'pl.north': 'N',
        'pl.east': 'E',
        'pl.west': 'O',
        'pl.size.title': 'Taille apparente et phase',
        'pl.size.value': '{value}″',
        'pl.size.lit': 'éclairée à {pct}',
        'pl.size.bar': '60″ : tout ce qui est plus petit est un simple point pour l’œil nu.',
        'pl.size.giant': '{value}″, {n} fois plus large que Jupiter',
        'pl.size.rose': 'Orientation des dessins : le nord céleste en haut, l’est à gauche',
        'pl.size.note': 'Les planètes telles qu’elles sont en ce moment, toutes à la même échelle. N et E : le nord et l’est du ciel. ″ : seconde d’arc, la 3600e partie d’un degré.',
        'pl.size.why': 'À cette échelle, seul le haut de la Lune et du Soleil tient ici. Vus de la Terre, ils paraissent presque de la même taille : le Soleil est en réalité 400 fois plus large que la Lune, mais aussi {n} fois plus loin.',
        'pl.mars.nearing': 'Mars se rapproche de la Terre.',
        'pl.mars.leaving': 'Mars s’éloigne de la Terre.',
        'pl.mars.oppIn': 'Opposition le {date}, dans {n} jours : Mars sera alors au plus brillant, et visible toute la nuit.',
        'pl.mars.oppTomorrow': 'L’opposition est pour demain : Mars est au plus brillant, et visible toute la nuit.',
        'pl.mars.oppToday': 'C’est le jour de l’opposition : Mars est au plus brillant, et visible toute la nuit.',
        'pl.mars.oppYesterday': 'L’opposition était hier : Mars est au plus brillant, et visible toute la nuit.',
        'pl.mars.oppPast': 'L’opposition a eu lieu le {date}, il y a {n} jours.',
        'pl.mars.curve': 'Sa taille au fil des mois',
        'pl.mars.curveLabel': 'Taille apparente de Mars en secondes d’arc, du {from} au {to} : {now} aujourd’hui, {max} à l’opposition du {date}',
        'pl.mars.today': 'aujourd’hui',
        'pl.mars.curveNote': 'Diamètre apparent en secondes d’arc (″). Plus il est grand, plus un télescope montre de détails.',
        'pl.mars.loop': 'Sa boucle parmi les étoiles',
        'pl.mars.curveFull': 'Mars, sa taille au fil des mois',
        'pl.mars.loopFull': 'Mars, sa boucle parmi les étoiles',
        'pl.mars.loopLabel': 'Trajet de Mars parmi les étoiles du {from} au {to}, avec un recul du {start} au {end}',
        'pl.mars.loopNote': 'Du {start} au {end}, Mars semble reculer parmi les étoiles (trait épais). Elle ne fait pas demi-tour : c’est la Terre, plus rapide, qui la dépasse.',
        'pl.mars.loopEast': 'Comme sur une carte du ciel, l’est se trouve à gauche.',
        'pl.mars.loopOther': 'Les autres planètes sont à leur place d’aujourd’hui.',
        'pl.mars.size': 'Taille en ce moment',
        'pl.mars.sizeValue': '{size}, éclairée à {pct}',
        'pl.mars.max': 'À l’opposition',
        'pl.mars.maxValue': '{size}, magnitude {mag}',
        'pl.mars.closest': 'Au plus près de la Terre',
        'pl.mars.closestValue': '{date}, à {dist}',
        'pl.mars.dist': '{n} millions de km',
        'pl.mars.distance': 'Distance en ce moment',
        'pl.mars.light': 'Sa lumière met {time} à nous parvenir.',
        'pl.mars.season': 'Saison sur Mars',
        'pl.mars.season.0': 'printemps au nord, automne au sud',
        'pl.mars.season.1': 'été au nord, hiver au sud',
        'pl.mars.season.2': 'automne au nord, printemps au sud',
        'pl.mars.season.3': 'hiver au nord, été au sud',
        'pl.mars.seasonEnd': 'Jusqu’au {date}.',
        'pl.mars.pole': 'Pôle penché vers nous',
        'pl.mars.poleNorth': 'nord, de {angle}',
        'pl.mars.poleSouth': 'sud, de {angle}',
        'pl.mars.great': 'Prochaine grande opposition',
        'pl.mars.greatValue': '{date}, {size}',
        'pl.rover.title': 'Mars, dernières photos reçues',
        'pl.rover.what': 'Prises par le robot Perseverance, posé sur Mars le {date}. La plus récente est en tête.',
        'pl.rover.note': 'Photos brutes, choisies automatiquement parmi les dernières arrivées. Les teintes varient d’une caméra à l’autre.',
        'pl.rover.others': 'Autres photos',
        'pl.rover.alt': 'Mars, le {date} : {camera}',
        'pl.rover.clock': '{clock}, heure de Mars, jour {sol} de la mission',
        'pl.rover.sol': 'jour {sol} de la mission',
        'pl.rover.navcam': 'caméra de navigation',
        'pl.rover.mastcam': 'caméra du mât',
        'pl.rover.front': 'caméra avant, près du sol',
        'pl.rover.rear': 'caméra arrière, près du sol',
        'pl.jup.title': 'Jupiter et ses quatre grandes lunes',
        'pl.jup.group': 'Instant affiché',
        'pl.jup.back': '- 1 h',
        'pl.jup.now': 'Maintenant',
        'pl.jup.fwd': '+ 1 h',
        'pl.jup.at': 'Le {date}',
        'pl.jup.viewGroup': 'Vue',
        'pl.jup.viewNorth': 'Nord céleste en haut',
        'pl.jup.viewSky': 'Comme dans le ciel',
        'pl.jup.view3d': 'En 3D',
        'pl.jup.label': 'Jupiter et ses lunes vus depuis {site} le {date}',
        'pl.jup.full': 'Jupiter et ses quatre grandes lunes, le {date}',
        'pl.jup.label3d': 'Jupiter et ses lunes en 3D',
        'pl.jup.inShadow': '{name} (dans l’ombre)',
        'pl.jup.toEarth': 'vers la Terre',
        'pl.jup.zenith': 'zénith',
        'pl.jup.scale': '10 rayons de Jupiter',
        'pl.moon.io': 'Io',
        'pl.moon.europa': 'Europe',
        'pl.moon.ganymede': 'Ganymède',
        'pl.moon.callisto': 'Callisto',
        'pl.jup.col.moon': 'Lune',
        'pl.jup.col.pos': 'Écart à Jupiter',
        'pl.jup.col.state': 'État',
        'pl.jup.posEast': '{n} rayons à l’est',
        'pl.jup.posWest': '{n} rayons à l’ouest',
        'pl.jup.posEast1': '{n} rayon à l’est',
        'pl.jup.posWest1': '{n} rayon à l’ouest',
        'pl.jup.visible': 'visible',
        'pl.jup.transit': 'devant le disque',
        'pl.jup.occulted': 'cachée derrière Jupiter',
        'pl.jup.eclipsed': 'dans l’ombre de Jupiter',
        'pl.jup.noteNorth': 'Les lunes s’alignent sur l’équateur de Jupiter, penché par rapport à l’est-ouest du ciel. Écarts en rayons de Jupiter.',
        'pl.jup.noteSky': 'Zénith en haut : la disposition que montrent des jumelles depuis {site}. Écarts en rayons de Jupiter.',
        'pl.jup.noteRise': 'Jupiter est sous l’horizon à cet instant : le dessin est tourné comme à son prochain lever, le {date}. Écarts en rayons de Jupiter.',
        'pl.jup.noteBelow': 'Jupiter ne se lève pas ici en ce moment : le dessin est présenté nord céleste en haut. Écarts en rayons de Jupiter.',
        'pl.jup.note3d': 'Faites glisser pour tourner la vue, touchez-la pour l’agrandir. Au clavier : les flèches tournent la vue, + et - changent sa taille, la touche Début la remet en place. Distances et taille de Jupiter à la même échelle, lunes grossies. La traînée montre d’où vient chaque lune ; la colonne claire est l’ombre de Jupiter, où les lunes s’éteignent.',
        'pl.sat.title': 'Anneaux de Saturne',
        'pl.sat.tilt': 'Inclinaison des anneaux',
        'pl.sat.face': 'Face tournée vers la Terre',
        'pl.sat.north': 'face nord',
        'pl.sat.south': 'face sud',
        'pl.sat.label': 'Saturne : anneaux inclinés de {tilt}, {face} tournée vers la Terre',
        'pl.sat.edge': 'Anneaux presque vus par la tranche : ils sont difficiles à distinguer.',
        'pl.sat.note': 'Dessin de principe : anneaux à l’horizontale, nord de Saturne en haut. À 0° les anneaux se présentent par la tranche ; ils s’ouvrent au plus de 27° environ.',
        'pl.sys.title': 'Système solaire',
        'pl.sys.viewGroup': 'Vue',
        'pl.sys.viewFlat': 'À plat',
        'pl.sys.view3d': 'En 3D',
        'pl.sys.dateGroup': 'Date affichée',
        'pl.sys.back': '- 1 mois',
        'pl.sys.now': 'Aujourd’hui',
        'pl.sys.fwd': '+ 1 mois',
        'pl.sys.at': 'Le {date}',
        'pl.sys.full': 'Système solaire, le {date}',
        'pl.sys.label': 'Position des planètes autour du Soleil le {date}, vues depuis le nord de l’écliptique',
        'pl.sys.label3d': 'Le Système solaire en 3D',
        'pl.sys.note3d': 'Faites glisser pour tourner la vue, touchez-la pour l’agrandir. Au clavier : les flèches tournent la vue, + et - changent sa taille, la touche Début la remet en place. Directions, inclinaisons, axes et côtés éclairés sont exacts. Les distances au Soleil sont resserrées (échelle logarithmique) ; le Soleil et les planètes sont grossis, sans garder leurs proportions. La traînée montre d’où vient chaque planète, le trait pointillé prolonge la ligne Soleil-Terre. UA : unité astronomique, la distance de la Terre au Soleil (150 millions de km).',
        'pl.sys.vernal': 'point vernal',
        'pl.sys.note': 'Vue depuis le nord de l’écliptique : les planètes tournent dans le sens inverse des aiguilles d’une montre. Les angles sont exacts ; les distances sont resserrées (échelle logarithmique) et les orbites dessinées en cercles. Le trait pointillé prolonge la ligne Soleil-Terre : une planète extérieure proche de ce trait est à l’opposition. UA : unité astronomique, la distance de la Terre au Soleil (150 millions de km).',
        'pl.sys.col.lon': 'Longitude',
        'pl.sys.col.sun': 'Distance au Soleil',
        'pl.sys.col.earth': 'Distance à la Terre',
        'pl.au': '{value} UA'
    },
    en: {
        'pl.table': 'The planets tonight',
        'pl.windowNote': 'Based on the hours when it is dark enough, {from} to {to}; a planet counts as visible when it is at least {min} up.',
        'pl.noWindow': 'It never gets dark enough at this latitude right now: no verdict.',
        'pl.col.planet': 'Planet',
        'pl.col.tonight': 'Tonight',
        'pl.col.alt': 'Right now',
        'pl.col.const': 'Constellation',
        'pl.col.elong': 'Angle from the Sun',
        'pl.altNow': '{alt}, {dir}',
        'pl.belowNow': 'below the horizon',
        'pl.transitValue': '{time}, at {alt}',
        'pl.transitAlt': 'at {alt}',
        'pl.elongValue': '{angle}, {side}',
        'pl.side.morning': 'morning',
        'pl.side.evening': 'evening',
        'pl.v.now': 'Visible right now',
        'pl.v.evening': 'Visible before midnight',
        'pl.v.night': 'Visible after midnight',
        'pl.v.dawn': 'Visible before dawn',
        'pl.v.low': 'Below the minimum altitude',
        'pl.v.brief': 'Too brief',
        'pl.v.sun': 'Too close to the Sun',
        'pl.v.below': 'Below the horizon tonight',
        'pl.v.none': 'Never dark enough',
        'pl.v.faint': 'Too faint here',
        'pl.d.window': 'Above {min} from {from} to {to}, highest at {time} ({alt}).',
        'pl.d.brief': 'Above {min} for a few minutes only, highest at {time} ({alt}).',
        'pl.d.low': 'Never gets above {alt} while it is dark.',
        'pl.d.sun': 'Only {angle} from the Sun.',
        'pl.d.needed': 'Magnitude {mag}: binoculars or a telescope needed here.',
        'pl.d.faintEye': 'Magnitude {mag}: too faint for the naked eye.',
        'pl.d.faintGear': 'Magnitude {mag}: too faint for the equipment here.',
        'pl.north': 'N',
        'pl.east': 'E',
        'pl.west': 'W',
        'pl.size.title': 'Apparent size and phase',
        'pl.size.value': '{value}″',
        'pl.size.lit': '{pct} lit',
        'pl.size.bar': '60″: anything smaller is just a dot to the naked eye.',
        'pl.size.giant': '{value}″, {n} times as wide as Jupiter',
        'pl.size.rose': 'Orientation of the drawings: celestial north up, east to the left',
        'pl.size.note': 'The planets as they are right now, all drawn to the same scale. N and E: north and east on the sky. ″: arcsecond, 1/3600 of a degree.',
        'pl.size.why': 'At this scale, only the tops of the Moon and the Sun fit here. Seen from Earth, they look almost the same size: the Sun is really 400 times as wide as the Moon, but also {n} times as far away.',
        'pl.mars.nearing': 'Mars is getting closer to Earth.',
        'pl.mars.leaving': 'Mars is moving away from Earth.',
        'pl.mars.oppIn': 'Opposition on {date}, in {n} days, when Earth passes between Mars and the Sun: Mars at its brightest, and visible all night.',
        'pl.mars.oppTomorrow': 'Opposition is tomorrow: Mars is at its brightest, and visible all night.',
        'pl.mars.oppToday': 'Today is opposition day: Mars is at its brightest, and visible all night.',
        'pl.mars.oppYesterday': 'Opposition was yesterday: Mars is at its brightest, and visible all night.',
        'pl.mars.oppPast': 'Opposition was on {date}, {n} days ago.',
        'pl.mars.curve': 'How big it looks, month by month',
        'pl.mars.curveLabel': 'Apparent size of Mars in arcseconds, from {from} to {to}: {now} today, {max} at the opposition of {date}',
        'pl.mars.today': 'today',
        'pl.mars.curveNote': 'Apparent diameter in arcseconds (″). The larger it is, the more detail a telescope shows.',
        'pl.mars.loop': 'Its loop among the stars',
        'pl.mars.curveFull': 'Mars, how big it looks month by month',
        'pl.mars.loopFull': 'Mars, its loop among the stars',
        'pl.mars.loopLabel': 'Path of Mars among the stars from {from} to {to}, moving backward from {start} to {end}',
        'pl.mars.loopNote': 'From {start} to {end}, Mars seems to move backward among the stars (thick line). It does not turn around: Earth, which moves faster, is overtaking it.',
        'pl.mars.loopEast': 'As on a sky map, east is on the left.',
        'pl.mars.loopOther': 'The other planets are shown where they are today.',
        'pl.mars.size': 'Size right now',
        'pl.mars.sizeValue': '{size}, {pct} lit',
        'pl.mars.max': 'At opposition',
        'pl.mars.maxValue': '{size}, magnitude {mag}',
        'pl.mars.closest': 'Closest to Earth',
        'pl.mars.closestValue': '{date}, at {dist}',
        'pl.mars.dist': '{n} million miles',
        'pl.mars.distance': 'Distance right now',
        'pl.mars.light': 'Its light takes {time} to reach us.',
        'pl.mars.season': 'Season on Mars',
        'pl.mars.season.0': 'spring in the north, fall in the south',
        'pl.mars.season.1': 'summer in the north, winter in the south',
        'pl.mars.season.2': 'fall in the north, spring in the south',
        'pl.mars.season.3': 'winter in the north, summer in the south',
        'pl.mars.seasonEnd': 'Until {date}.',
        'pl.mars.pole': 'Pole tipped toward us',
        'pl.mars.poleNorth': 'north, by {angle}',
        'pl.mars.poleSouth': 'south, by {angle}',
        'pl.mars.great': 'Next great opposition',
        'pl.mars.greatValue': '{date}, {size}',
        'pl.rover.title': 'Latest photos from Mars',
        'pl.rover.what': 'Taken by the Perseverance rover, on Mars since {date}. The most recent comes first.',
        'pl.rover.note': 'Raw photos, picked automatically from the latest arrivals. Colors vary from one camera to another.',
        'pl.rover.others': 'Other photos',
        'pl.rover.alt': 'Mars, {date}: {camera}',
        'pl.rover.clock': '{clock} Mars time, day {sol} of the mission',
        'pl.rover.sol': 'day {sol} of the mission',
        'pl.rover.navcam': 'navigation camera',
        'pl.rover.mastcam': 'mast camera',
        'pl.rover.front': 'front camera, close to the ground',
        'pl.rover.rear': 'rear camera, close to the ground',
        'pl.jup.title': 'Jupiter and its four largest moons',
        'pl.jup.group': 'Displayed time',
        'pl.jup.back': '- 1 h',
        'pl.jup.now': 'Now',
        'pl.jup.fwd': '+ 1 h',
        'pl.jup.at': 'On {date}',
        'pl.jup.viewGroup': 'View',
        'pl.jup.viewNorth': 'Celestial north up',
        'pl.jup.viewSky': 'As seen in the sky',
        'pl.jup.view3d': 'In 3D',
        'pl.jup.label': 'Jupiter and its moons seen from {site} on {date}',
        'pl.jup.full': 'Jupiter and its four largest moons on {date}',
        'pl.jup.label3d': 'Jupiter and its moons in 3D',
        'pl.jup.inShadow': '{name} (in shadow)',
        'pl.jup.toEarth': 'toward Earth',
        'pl.jup.zenith': 'zenith',
        'pl.jup.scale': '10 Jupiter radii',
        'pl.moon.io': 'Io',
        'pl.moon.europa': 'Europa',
        'pl.moon.ganymede': 'Ganymede',
        'pl.moon.callisto': 'Callisto',
        'pl.jup.col.moon': 'Moon',
        'pl.jup.col.pos': 'Offset from Jupiter',
        'pl.jup.col.state': 'Status',
        'pl.jup.posEast': '{n} radii east',
        'pl.jup.posWest': '{n} radii west',
        'pl.jup.posEast1': '{n} radii east',
        'pl.jup.posWest1': '{n} radii west',
        'pl.jup.visible': 'visible',
        'pl.jup.transit': 'in front of Jupiter',
        'pl.jup.occulted': 'hidden behind Jupiter',
        'pl.jup.eclipsed': 'in Jupiter’s shadow',
        'pl.jup.noteNorth': 'The moons line up along the equator of Jupiter, which is tilted from the east-west line of the sky. Offsets in Jupiter radii.',
        'pl.jup.noteSky': 'How the moons line up in binoculars from {site}. Offsets in Jupiter radii.',
        'pl.jup.noteRise': 'Jupiter is below the horizon at this time: the drawing is turned the way it will look when Jupiter next rises, on {date}. Offsets in Jupiter radii.',
        'pl.jup.noteBelow': 'Jupiter does not rise here at the moment: the drawing is shown with celestial north up. Offsets in Jupiter radii.',
        'pl.jup.note3d': 'Drag to turn the view; tap it to enlarge it. With a keyboard: the arrow keys turn the view, + and - change its size, Home puts it back. Jupiter and the distances are to the same scale; the moons are enlarged. The trail shows where each moon comes from; the pale column is the shadow of Jupiter, where moons go dark.',
        'pl.sat.title': 'Rings of Saturn',
        'pl.sat.tilt': 'Ring tilt',
        'pl.sat.face': 'Face turned toward Earth',
        'pl.sat.north': 'north face',
        'pl.sat.south': 'south face',
        'pl.sat.label': 'Saturn: rings tilted by {tilt}, {face} turned toward Earth',
        'pl.sat.edge': 'Rings almost edge-on: they are hard to make out.',
        'pl.sat.note': 'Schematic drawing: rings horizontal, north of Saturn up. At 0° the rings are edge-on; they open to about 27° at most.',
        'pl.sys.title': 'Solar System',
        'pl.sys.viewGroup': 'View',
        'pl.sys.viewFlat': 'Flat',
        'pl.sys.view3d': 'In 3D',
        'pl.sys.dateGroup': 'Displayed date',
        'pl.sys.back': '- 1 month',
        'pl.sys.now': 'Today',
        'pl.sys.fwd': '+ 1 month',
        'pl.sys.at': 'On {date}',
        'pl.sys.full': 'Solar System on {date}',
        'pl.sys.label': 'Position of the planets around the Sun on {date}, seen from north of the ecliptic',
        'pl.sys.label3d': 'The Solar System in 3D',
        'pl.sys.note3d': 'Drag to turn the view; tap it to enlarge it. With a keyboard: the arrow keys turn the view, + and - change its size, Home puts it back. Directions, orbit tilts, axes and sunlit sides are accurate. Distances from the Sun are compressed (logarithmic scale); the Sun and the planets are enlarged and not to scale with each other. The trail shows where each planet comes from; the dashed line extends the Sun-Earth line. AU: astronomical unit, the Earth-Sun distance (93 million miles).',
        'pl.sys.vernal': 'vernal equinox',
        'pl.sys.note': 'Seen from north of the ecliptic: the planets move counterclockwise. Angles are exact; distances are compressed (logarithmic scale) and orbits drawn as circles. The dashed line extends the Sun-Earth line: an outer planet close to it is at opposition. AU: astronomical unit, the Earth-Sun distance (93 million miles).',
        'pl.sys.col.lon': 'Longitude',
        'pl.sys.col.sun': 'Distance from the Sun',
        'pl.sys.col.earth': 'Distance from Earth',
        'pl.au': '{value} AU'
    }
};

// --- Etat de l'interface -----------------------------------------------------

// Heures ajoutees a l'instant present pour faire tourner les lunes de Jupiter.
let jupiterShift = 0;

// Vue de Jupiter : "north" (nord celeste en haut), "sky" (zenith en haut, comme
// on le voit depuis le site) ou "3d".
let jupiterMode = 'north';

// Vue du Systeme solaire, "flat" ou "3d", et jours ajoutes a la date du jour.
let systemMode = 'flat';
let systemShift = 0;

// Camera des deux scenes en 3D, gardee d'un affichage a l'autre, et leur vue de
// depart. Celle du Systeme solaire montre les anneaux de Saturne ouverts, celle
// de Jupiter regarde depuis la Terre, un peu de cote.
const systemView = {};
const SYSTEM_START = { yaw: -55, pitch: 34, zoom: 1 };
const jupiterView3d = {};
const JUPITER_START = { yaw: 66, pitch: 21, zoom: 1 };

// Temps qui passe pendant la lecture, pour une seconde : douze jours autour du
// Soleil, trois heures autour de Jupiter.
const SYSTEM_DAYS_PER_S = 12;
const JUPITER_HOURS_PER_S = 3;

const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const MOONS = ['io', 'europa', 'ganymede', 'callisto'];

// Demi-grands axes des orbites, en unites astronomiques : ils ne servent qu'a
// placer les cercles du dessin vu de dessus.
const ORBITS = [
    ['Mercury', 0.387], ['Venus', 0.723], ['Earth', 1], ['Mars', 1.524],
    ['Jupiter', 5.203], ['Saturn', 9.537], ['Uranus', 19.19], ['Neptune', 30.07]
];

// En dessous de cet ecart au Soleil, en degres, une planete est noyee dans sa
// lueur.
const SUN_GLARE = 12;

// Pas de l'examen de la nuit, en millisecondes.
const STEP_MS = 2 * 60000;
const MIN_SPAN_MS = 10 * 60000;

// Une planete qui n'apparait que dans les trois dernieres heures de la nuit
// est annoncee "avant l'aube".
const DAWN_MS = 3 * 3600000;

const DAY_MS = 86400000;
const LOCALES = { fr: 'fr-FR', en: 'en-US' };

// Anneaux de Saturne, en rayons equatoriaux de la planete : bord interieur,
// bord exterieur et classe de l'anneau C, de l'anneau B et de l'anneau A.
const RINGS = [
    [1.239, 1.527, 'pl-ring pl-ring-c'],
    [1.527, 1.951, 'pl-ring'],
    [2.027, 2.269, 'pl-ring pl-ring-a']
];

// Sous cette part eclairee, la phase se voit : elle est dessinee.
const PHASE_SHOWN = 0.985;

// Attente maximale des etoiles avant d'afficher la rubrique, en millisecondes.
const STARS_WAIT_MS = 400;

// --- Petits outils -------------------------------------------------------------

const arr = (v) => [v.x, v.y, v.z];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

function unit(a) {
    const n = Math.hypot(a[0], a[1], a[2]);
    return [a[0] / n, a[1] / n, a[2] / n];
}

/** Pole nord celeste de la date, exprime dans le repere equatorial J2000. */
function celestialNorth(time) {
    return arr(Astronomy.RotateVector(Astronomy.Rotation_EQD_EQJ(time), new Astronomy.Vector(0, 0, 1, time)));
}

/** Vrai si deux instants tombent le meme jour, heure du site. */
function sameDay(ctx, a, b) {
    const p = ctx.partsInZone(a, ctx.tz);
    const q = ctx.partsInZone(b, ctx.tz);
    return p.year === q.year && p.month === q.month && p.day === q.day;
}

/** Heure d'un evenement, precedee de sa date s'il n'est pas pour aujourd'hui. */
function clock(ctx, date) {
    if (!date) {
        return '-';
    }
    return sameDay(ctx, date, ctx.now()) ? ctx.fmt.time(ctx.fmt.minute(date), ctx.tz) : ctx.fmt.dateTime(ctx.fmt.minute(date), ctx.tz);
}

/** Cellule du tableau : une valeur, et un complement discret sur une seconde ligne. */
function cell(ctx, value, extra) {
    const { h } = ctx;
    return h('td', null, value, extra ? h('span', { class: 'pl-sub' }, extra) : null);
}

/** Heure d'un evenement sur une ligne, sa date dessous s'il n'est pas pour aujourd'hui. */
function clockCell(ctx, date, extra) {
    const { fmt, tz } = ctx;
    if (!date) {
        return cell(ctx, '-', null);
    }
    const day = sameDay(ctx, date, ctx.now()) ? null : fmt.day(fmt.minute(date), tz);
    return cell(ctx, fmt.time(fmt.minute(date), tz), [day, extra].filter(Boolean).join(', '));
}

/** Petit disque decoratif d'une planete ; son nom est toujours ecrit a cote. */
function glyph(ctx, body) {
    const { s } = ctx;
    const svg = ctx.svgRoot(24, 24, '', { class: 'pl-glyph', 'aria-hidden': 'true', role: null, 'aria-label': null });
    if (body === 'Saturn') {
        svg.appendChild(s('ellipse', { class: 'pl-glyph-ring', cx: 12, cy: 12, rx: 11, ry: 3.4 }));
    }
    svg.appendChild(s('circle', { class: `pl-body pl-${body.toLowerCase()}`, cx: 12, cy: 12, r: body === 'Saturn' ? 5.6 : 7.5 }));
    if (body === 'Jupiter') {
        svg.appendChild(s('path', { class: 'pl-glyph-band', d: 'M5.2 9.6h13.6M5 14h14' }));
    }
    return svg;
}

// --- Tableau des planetes ------------------------------------------------------

/**
 * Partie de la nuit utile encore devant nous : de maintenant (ou de la fin du
 * crepuscule civil) au debut de l'aube civile. Si la nuit en cours s'acheve,
 * c'est la suivante qui est examinee. Rend { start, end, night }, ou null sans
 * nuit utile.
 */
function usableWindow(ctx) {
    const nowMs = ctx.now().getTime();
    for (const night of ctx.nights().slice(0, 2)) {
        if (night.civilEnd && night.civilStart) {
            const start = Math.max(nowMs, night.civilEnd.getTime());
            const end = night.civilStart.getTime();
            // Moins de vingt minutes de nuit devant soi : autant regarder la suivante.
            if (end - start >= 20 * 60000) {
                return { start, end, night };
            }
        }
    }
    return null;
}

/**
 * Examine une planete pendant la fenetre : point le plus haut, temps passe
 * au-dessus de la hauteur minimale. Une planete bouge a peine sur le fond du
 * ciel en une nuit : ses coordonnees sont calculees une fois, au milieu de la
 * fenetre, et seule la rotation de la Terre est suivie pas a pas.
 */
function watch(ctx, row, span) {
    const out = { best: null, first: null, last: null };
    const middle = new Date((span.start + span.end) / 2);
    const eq = Astronomy.Equator(row.body, middle, ctx.observer, true, true);
    for (let ms = span.start; ms <= span.end; ms += STEP_MS) {
        const alt = Astronomy.Horizon(new Date(ms), ctx.observer, eq.ra, eq.dec, 'normal').altitude;
        if (!out.best || alt > out.best.alt) {
            out.best = { alt, ms };
        }
        if (alt >= ctx.minAlt) {
            if (out.first === null) {
                out.first = ms;
            }
            out.last = ms;
        }
    }
    // Si la culmination tombe dans la fenetre, c'est elle le point le plus
    // haut : son heure exacte remplace celle du pas le plus proche.
    if (row.transit) {
        const ms = row.transit.time.getTime();
        if (ms >= span.start && ms <= span.end) {
            out.best = { alt: row.transit.alt, ms };
        }
    }
    return out;
}

/**
 * Moment ou une planete visible se montre : "now" si elle l'est deja,
 * "evening" si elle apparait avant minuit, "dawn" si ce n'est que dans les
 * trois dernieres heures de la nuit, "night" sinon.
 */
function momentOf(ctx, seen, span) {
    if (seen.first === span.start && ctx.now().getTime() >= span.start) {
        return 'now';
    }
    if (ctx.partsInZone(new Date(seen.first), ctx.tz).hour >= 12) {
        return 'evening';
    }
    return span.end - seen.first <= DAWN_MS ? 'dawn' : 'night';
}

/**
 * Verdict d'une planete pour cette nuit : { level, label, detail }.
 * level suit les niveaux des pastilles : good, fair ou poor.
 *   eyeLimit  magnitude limite a l'oeil nu sur ce site
 *   reach     celle du meilleur instrument du site, ou de l'oeil sans materiel
 */
function verdict(ctx, row, span, eyeLimit, reach) {
    const { t, fmt, tz } = ctx;
    if (row.elong.elongation < SUN_GLARE) {
        return { level: 'poor', label: t('pl.v.sun'), detail: t('pl.d.sun', { angle: fmt.deg(row.elong.elongation) }) };
    }
    if (!span) {
        return { level: null, label: t('pl.v.none'), detail: '' };
    }
    const seen = watch(ctx, row, span);
    // Trop faible pour tout ce dont dispose ce site : sa hauteur n'y change
    // rien, et ce motif passe avant les autres des qu'elle se leve.
    if (seen.best && seen.best.alt > 0 && row.mag > reach) {
        return {
            level: 'poor',
            label: t('pl.v.faint'),
            detail: t(ctx.instruments.length > 0 ? 'pl.d.faintGear' : 'pl.d.faintEye', { mag: fmt.mag(row.mag) })
        };
    }
    // Une planete qui n'atteint la hauteur minimale que quelques minutes au
    // bord de la nuit n'est pas une cible.
    if (seen.first !== null && seen.last - seen.first >= MIN_SPAN_MS) {
        let detail = t('pl.d.window', {
            min: fmt.deg(ctx.minAlt),
            from: fmt.time(new Date(seen.first), tz),
            to: fmt.time(new Date(seen.last), tz),
            time: fmt.time(new Date(seen.best.ms), tz),
            alt: fmt.deg(seen.best.alt)
        });
        if (row.mag > eyeLimit) {
            detail = `${detail} ${t('pl.d.needed', { mag: fmt.mag(row.mag) })}`;
        }
        return { level: 'good', label: t(`pl.v.${momentOf(ctx, seen, span)}`), detail };
    }
    if (seen.first !== null) {
        return {
            level: 'fair',
            label: t('pl.v.brief'),
            detail: t('pl.d.brief', {
                min: fmt.deg(ctx.minAlt), alt: fmt.deg(seen.best.alt), time: fmt.time(new Date(seen.best.ms), tz)
            })
        };
    }
    if (seen.best && seen.best.alt > 0) {
        return { level: 'fair', label: t('pl.v.low'), detail: t('pl.d.low', { alt: fmt.deg(seen.best.alt) }) };
    }
    return { level: 'poor', label: t('pl.v.below'), detail: '' };
}

/** Rassemble tout ce que le tableau dit d'une planete. */
function planetRow(ctx, body, constellations, span) {
    const now = ctx.now();
    const observer = ctx.observer;
    const illum = Astronomy.Illumination(body, now);
    const hor = ctx.sky.horizontal(body, now, observer);
    // Lever, culmination et coucher d'une seule et meme apparition, celle de
    // la nuit que le verdict examine : le meme calcul que la rubrique Ciel.
    const night = span ? span.night : ctx.nights()[0];
    const events = ctx.sky.eventsOf(body, observer, night ? night.middle : now);
    // Constellation : la bibliotheque attend des coordonnees J2000.
    const eqj = Astronomy.Equator(body, now, observer, false, true);
    const found = Astronomy.Constellation(eqj.ra, eqj.dec);
    const known = constellations.get(found.symbol);
    return {
        body,
        mag: illum.mag,
        fraction: illum.phase_fraction,
        size: ctx.sky.apparentDiameter(body, illum.geo_dist),
        sunDist: illum.helio_dist,
        earthDist: illum.geo_dist,
        ringTilt: illum.ring_tilt,
        hor,
        rise: events.rise,
        set: events.set,
        transit: events.transit,
        // En francais, le nom du catalogue ; ailleurs le nom latin, qui est
        // aussi celui que donne la bibliotheque.
        constellation: ctx.lang === 'fr' && known && known.fr ? known.fr : found.name,
        elong: Astronomy.Elongation(body, now)
    };
}

function rowTexts(ctx, row) {
    const { t, fmt } = ctx;
    return {
        name: t(`planet.${row.body}`),
        mag: fmt.mag(row.mag),
        alt: row.hor.alt > 0
            ? t('pl.altNow', { alt: fmt.deg(row.hor.alt), dir: fmt.compass(row.hor.az) })
            : t('pl.belowNow'),
        rise: clock(ctx, row.rise),
        transit: row.transit
            ? t('pl.transitValue', { time: clock(ctx, row.transit.time), alt: fmt.deg(row.transit.alt) })
            : '-',
        set: clock(ctx, row.set),
        elong: t('pl.elongValue', {
            angle: fmt.deg(row.elong.elongation),
            side: t(row.elong.visibility === 'morning' ? 'pl.side.morning' : 'pl.side.evening')
        })
    };
}

/** Le tableau, pour les ecrans larges. */
function planetTable(ctx, rows) {
    const { t, h } = ctx;
    const head = [
        t('pl.col.planet'), t('pl.col.tonight'), t('common.mag'), t('pl.col.alt'), t('common.rise'),
        t('common.transit'), t('common.set'), t('pl.col.const'), t('pl.col.elong')
    ];
    return h('div', { class: 'table-wrap pl-wide' },
        h('table', { class: 'data pl-table' },
            h('thead', null, h('tr', null, head.map((text) => h('th', { scope: 'col' }, text)))),
            h('tbody', null, rows.map((row) => {
                const text = rowTexts(ctx, row);
                return h('tr', null,
                    h('th', { scope: 'row', class: 'pl-name' }, glyph(ctx, row.body), text.name),
                    h('td', { class: 'pl-verdict' },
                        ctx.levelPill(row.verdict.level, row.verdict.label),
                        row.verdict.detail ? h('span', { class: 'pl-detail' }, row.verdict.detail) : null),
                    h('td', null, text.mag),
                    h('td', { class: 'pl-wrap' }, text.alt),
                    clockCell(ctx, row.rise, null),
                    clockCell(ctx, row.transit && row.transit.time,
                        row.transit ? t('pl.transitAlt', { alt: ctx.fmt.deg(row.transit.alt) }) : null),
                    clockCell(ctx, row.set, null),
                    h('td', null, row.constellation),
                    h('td', null, text.elong));
            }))));
}

/** Les memes donnees en fiches, pour les ecrans etroits. */
function planetCards(ctx, rows) {
    const { t, h } = ctx;
    const fact = (label, value) => h('div', { class: 'pl-fact' },
        h('span', { class: 'pl-fact-label' }, label),
        h('span', { class: 'pl-fact-value' }, value));
    return h('div', { class: 'pl-narrow' }, rows.map((row) => {
        const text = rowTexts(ctx, row);
        return h('article', { class: 'pl-card' },
            h('h3', { class: 'pl-card-title' }, glyph(ctx, row.body), text.name,
                ctx.levelPill(row.verdict.level, row.verdict.label)),
            row.verdict.detail ? h('p', { class: 'note' }, row.verdict.detail) : null,
            h('div', { class: 'pl-facts' },
                fact(t('common.mag'), text.mag),
                fact(t('pl.col.alt'), text.alt),
                fact(t('common.rise'), text.rise),
                fact(t('common.set'), text.set),
                fact(t('common.transit'), text.transit),
                fact(t('pl.col.elong'), text.elong),
                fact(t('pl.col.const'), row.constellation)));
    }));
}

function tableCard(ctx, rows, span) {
    const { t, h, fmt, tz } = ctx;
    const note = span
        ? t('pl.windowNote', {
            from: fmt.dateTime(new Date(span.start), tz),
            to: fmt.dateTime(new Date(span.end), tz),
            min: fmt.deg(ctx.minAlt)
        })
        : t('pl.noWindow');
    return ctx.card(t('pl.table'),
        planetTable(ctx, rows),
        planetCards(ctx, rows),
        h('p', { class: 'note pl-table-note' }, note));
}

// --- Etiquettes des dessins ----------------------------------------------------

/**
 * Place des etiquettes sans chevauchement. Chaque etiquette propose ses
 * places par ordre de preference (tableau de rectangles : x0, x1 et la ligne
 * de base y) ; la premiere place libre est retenue, la toute premiere a
 * defaut. "fixed" liste des zones deja prises, ou rien ne doit s'ecrire.
 */
function settle(options, fixed) {
    const placed = (fixed || []).slice();
    return options.map((choices) => {
        const chosen = choices.find((trial) => !collides(trial, placed)) || choices[0];
        placed.push(chosen);
        return chosen;
    });
}

/** Vrai si une etiquette mord sur une zone deja prise. */
function collides(label, taken) {
    // Une etiquette peut toucher le point qu'elle nomme (zone marquee "owner").
    return taken.some((other) => !(other.owner && other.owner === label.mark) &&
        label.x0 - 4 < other.x1 && other.x0 - 4 < label.x1 && Math.abs(label.y - other.y) < 12);
}

/** Les memes places decalees vers le bas et vers le haut, de plus en plus loin. */
function shifted(label) {
    return [0, 12, -12, 24, -24, 36, -36].map((step) => ({ ...label, y: label.y + step }));
}

/** Largeur approchee d'un texte de 11,5 unites de haut. */
function textWidth(text) {
    return text.length * 6.3 + 4;
}

/**
 * Petite rose du ciel : le nord et l'est, traces depuis le point (ox, oy).
 * north est la direction du nord sur le dessin, x vers la droite et y vers le
 * haut ; l'est s'en deduit, un quart de tour sur sa gauche.
 */
function rose(ctx, ox, oy, north) {
    const { t, s, px } = ctx;
    const east = { x: -north.y, y: north.x };
    const letter = (to, key) => s('text', {
        x: px(ox + to.x * 22), y: px(oy - to.y * 22 + 4), 'text-anchor': 'middle'
    }, t(key));
    return [
        s('path', {
            class: 'axis',
            d: `M${px(ox + east.x * 15)} ${px(oy - east.y * 15)}L${ox} ${oy}L${px(ox + north.x * 15)} ${px(oy - north.y * 15)}`
        }),
        letter(north, 'pl.north'),
        letter(east, 'pl.east')
    ];
}

/** La rose seule, pour des dessins tournes nord celeste en haut. */
function northRose(ctx) {
    const svg = ctx.svgRoot(36, 34, ctx.t('pl.size.rose'), { class: 'chart pl-rose' });
    for (const part of rose(ctx, 30, 27, { x: 0, y: 1 })) {
        svg.appendChild(part);
    }
    return svg;
}

// --- Taille apparente et phase ---------------------------------------------------

/**
 * Orientation d'une planete sur le ciel, nord celeste en haut : direction de
 * son axe de rotation et direction du Soleil, x vers la droite du dessin et y
 * vers le haut.
 */
function skyFrame(body, date) {
    const time = Astronomy.MakeTime(date);
    const planet = arr(Astronomy.GeoVector(body, time, true));
    const sun = arr(Astronomy.GeoVector('Sun', time, true));
    const line = unit(planet);
    const across = (v) => unit(sub(v, scale(line, dot(v, line))));
    const up = across(celestialNorth(time));
    const right = cross(line, up);
    const flat = (v) => ({ x: dot(v, right), y: dot(v, up) });
    return {
        axis: flat(across(arr(Astronomy.RotationAxis(body, time).north))),
        sun: flat(across(sub(sun, planet)))
    };
}

/** Partie eclairee d'un disque de rayon r centre en 0, Soleil vers la droite. */
function litPath(ctx, r, fraction) {
    const { px } = ctx;
    const bulge = px(r * Math.abs(1 - 2 * fraction));
    const side = fraction < 0.5 ? 0 : 1;
    return `M0 ${px(-r)}A${px(r)} ${px(r)} 0 0 1 0 ${px(r)}A${bulge} ${px(r)} 0 0 ${side} 0 ${px(-r)}Z`;
}

/** Anneaux de Saturne autour d'un globe de rayon r centre en 0. */
function ringsGroup(ctx, r, tilt) {
    const { s } = ctx;
    const ratio = Math.abs(Math.sin(tilt * Math.PI / 180));
    return s('g', null, RINGS.map(([inner, outer, cls]) => s('path', {
        class: cls, 'fill-rule': 'evenodd', d: ringPath(ctx, 0, 0, r * outer, r * inner, ratio)
    })));
}

/**
 * Dessin d'une planete dans une unite commune a toutes : une unite du dessin
 * vaut une seconde d'arc. La feuille de style donne a chaque seconde d'arc la
 * meme largeur a l'ecran (--pl-as) : toutes les planetes sont donc a la meme
 * echelle, sur ordinateur comme sur telephone.
 */
function sizeDrawing(ctx, row) {
    const { s, px } = ctx;
    const r = row.size / 2;
    const [equatorial, polar] = ctx.sky.RADII[row.body];
    const frame = skyFrame(row.body, ctx.now());
    const half = r * (row.body === 'Saturn' ? RINGS[2][1] : 1) + 0.4;
    const side = px(2 * half);
    const cls = `pl-body pl-${row.body.toLowerCase()}`;
    const svg = ctx.svgRoot(side, side, '', {
        class: 'pl-size-svg', style: { '--as': side }, 'aria-hidden': 'true', role: null, 'aria-label': null
    });
    const middle = s('g', { transform: `translate(${px(half)} ${px(half)})` });
    svg.appendChild(middle);
    if (row.fraction < PHASE_SHOWN) {
        // Une phase visible : le disque sombre, puis sa partie eclairee tournee
        // vers le Soleil.
        const toSun = px(-Math.atan2(frame.sun.y, frame.sun.x) * 180 / Math.PI);
        middle.appendChild(s('circle', { class: 'pl-dark', cx: 0, cy: 0, r: px(r) }));
        middle.appendChild(s('path', { class: cls, d: litPath(ctx, r, row.fraction), transform: `rotate(${toSun})` }));
        return svg;
    }
    // Pleine face : le globe aplati aux poles, penche comme son axe.
    const lean = px(Math.atan2(frame.axis.x, frame.axis.y) * 180 / Math.PI);
    const globe = s('g', { transform: `rotate(${lean})` });
    middle.appendChild(globe);
    const tilt = typeof row.ringTilt === 'number' ? row.ringTilt : 0;
    if (row.body === 'Saturn') {
        globe.appendChild(ringsGroup(ctx, r, tilt));
    }
    globe.appendChild(s('ellipse', { class: cls, cx: 0, cy: 0, rx: px(r), ry: px(r * polar / equatorial) }));
    if (row.body === 'Jupiter') {
        const width = (y) => px(r * Math.sqrt(1 - (y * equatorial / polar) ** 2) * 0.99);
        for (const y of [-0.27, 0.2]) {
            globe.appendChild(s('path', {
                class: 'pl-size-band', 'stroke-width': px(r * 0.16), d: `M${-width(y)} ${px(y * r)}H${width(y)}`
            }));
        }
    }
    if (row.body === 'Saturn') {
        // La moitie proche des anneaux passe devant le globe : celle du haut
        // quand leur face sud est tournee vers nous.
        svg.insertBefore(s('defs', null, s('clipPath', { id: 'pl-size-front' },
            s('rect', { x: px(-half), y: tilt > 0 ? px(-half) : 0, width: side, height: px(half) }))), middle);
        const front = ringsGroup(ctx, r, tilt);
        front.setAttribute('clip-path', 'url(#pl-size-front)');
        globe.appendChild(front);
    }
    return svg;
}

function sizesCard(ctx, rows) {
    const { t, h, fmt } = ctx;
    const size = (row) => t('pl.size.value', { value: fmt.num(row.size, 1) });
    const jupiter = rows.find((row) => row.body === 'Jupiter');
    // La Lune et le Soleil mesurent une trentaine de minutes d'arc : leur bord, a
    // la meme echelle, donne un ordre de grandeur que chacun connait.
    const moon = Astronomy.Libration(ctx.now());
    const sunDist = Astronomy.GeoVector('Sun', ctx.now(), true).Length();
    const giant = (cls, name, arcsec) => h('div', { class: ['pl-giant', cls], style: { '--as': arcsec } },
        h('span', { class: 'pl-giant-sky' }, h('span', { class: 'pl-giant-disc' })),
        h('p', { class: 'pl-giant-text' },
            h('span', { class: 'pl-size-name' }, name), ' ',
            t('pl.size.giant', { value: fmt.int(arcsec), n: fmt.int(arcsec / jupiter.size) })));
    return ctx.card(t('pl.size.title'),
        zoomable(h('div', { class: 'pl-size-box' },
            h('div', { class: 'pl-sizes' }, rows.map((row) => h('figure', { class: 'pl-size-item' },
                h('div', { class: 'pl-size-stage' }, sizeDrawing(ctx, row)),
                h('figcaption', { class: 'pl-size-caption' },
                    h('span', { class: 'pl-size-name' }, t(`planet.${row.body}`)),
                    h('span', { class: 'pl-size-value' }, size(row)),
                    h('span', { class: 'pl-size-lit' }, t('pl.size.lit', { pct: fmt.percent(row.fraction * 100) })))))),
            h('div', { class: 'pl-scale' },
                // Les disques sont tous tournes de la meme facon : une rose le dit.
                northRose(ctx),
                h('span', { class: 'pl-scale-bar', 'aria-hidden': 'true' }),
                h('span', null, t('pl.size.bar'))),
            giant('is-moon', t('planet.Moon'), moon.diam_deg * 3600),
            giant('is-sun', t('planet.Sun'), ctx.sky.apparentDiameter('Sun', sunDist))),
        'pl-sizes', { title: t('pl.size.title'), note: t('pl.size.note') }),
        h('p', { class: 'note' }, t('pl.size.note'), ' ',
            // A la dizaine : la distance de la Lune change d'un jour a l'autre.
            t('pl.size.why', { n: fmt.int(Math.round(sunDist * Astronomy.KM_PER_AU / moon.dist_km / 10) * 10) })));
}

// --- Mars --------------------------------------------------------------------------

/**
 * Format de date propre aux dessins, absent des formats communs. Les
 * graduations suivent le mois universel, les evenements le fuseau du site.
 */
function dateText(ctx, date, zone, options) {
    return firstOfMonth(new Intl.DateTimeFormat(LOCALES[ctx.lang] || LOCALES.fr, {
        timeZone: zone, ...options
    }).format(date));
}

/** Premiers jours de mois compris entre deux dates. */
function monthStarts(from, to) {
    const list = [];
    let date = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + 1, 1));
    while (date <= to) {
        list.push(date);
        date = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
    }
    return list;
}

/** Nombre de jours du calendrier du site entre deux instants. */
function calendarDays(ctx, from, to) {
    const day = (date) => {
        const p = ctx.partsInZone(date, ctx.tz);
        return Date.UTC(p.year, p.month - 1, p.day) / DAY_MS;
    };
    return day(to) - day(from);
}

/** Places d'une etiquette autour d'un point, par ordre de preference. */
function around(text, x, y, order, mark) {
    const width = textWidth(text);
    const spots = {
        up: { x, y: y - 10, anchor: 'middle' },
        down: { x, y: y + 19, anchor: 'middle' },
        right: { x: x + 9, y: y + 4, anchor: 'start' },
        left: { x: x - 9, y: y + 4, anchor: 'end' },
        upRight: { x: x + 7, y: y - 8, anchor: 'start' },
        upLeft: { x: x - 7, y: y - 8, anchor: 'end' },
        downRight: { x: x + 7, y: y + 17, anchor: 'start' },
        downLeft: { x: x - 7, y: y + 17, anchor: 'end' }
    };
    return order.map((name) => {
        const spot = spots[name];
        const x0 = { start: spot.x, middle: spot.x - width / 2, end: spot.x - width }[spot.anchor];
        return { ...spot, text, mark, x0, x1: x0 + width };
    });
}

/** Ne garde que les places qui tiennent dans un cadre ; toutes a defaut. */
function inside(choices, x0, x1, y0, y1) {
    const kept = choices.filter((c) => c.x0 >= x0 && c.x1 <= x1 && c.y - 10 >= y0 && c.y + 3 <= y1);
    return kept.length > 0 ? kept : choices;
}

/**
 * Taille apparente de Mars autour de l'opposition de reference, de sept mois
 * avant a cinq mois apres, et toujours a partir d'aujourd'hui au plus tard.
 */
function marsCurve(ctx, opposition) {
    const { t, s, px, fmt, tz } = ctx;
    const now = ctx.now();
    const W = 360;
    const H = 214;
    const box = { left: 30, right: W - 8, top: 24, bottom: H - 26 };
    const from = Math.min(now.getTime() - 20 * DAY_MS, opposition.getTime() - 210 * DAY_MS);
    const to = opposition.getTime() + 150 * DAY_MS;
    const points = [];
    for (let i = 0; i <= 160; i += 1) {
        const ms = from + (to - from) * i / 160;
        points.push({ ms, size: mars.sizeAt(new Date(ms)) });
    }
    const peak = mars.sizeAt(opposition);
    const current = mars.sizeAt(now);
    const top = Math.ceil(Math.max(peak, ...points.map((p) => p.size)) / 5) * 5;
    const X = (ms) => box.left + (box.right - box.left) * (ms - from) / (to - from);
    const Y = (size) => box.bottom - (box.bottom - box.top) * size / top;
    const value = (size) => t('pl.size.value', { value: fmt.num(size, 1) });
    const svg = ctx.svgRoot(W, H, t('pl.mars.curveLabel', {
        from: fmt.date(new Date(from), tz), to: fmt.date(new Date(to), tz),
        now: value(current), max: value(peak), date: fmt.date(opposition, tz)
    }), { class: 'chart pl-mars-chart' });

    for (let size = 0; size <= top; size += 5) {
        svg.appendChild(s('line', { class: 'grid-line', x1: box.left, y1: px(Y(size)), x2: box.right, y2: px(Y(size)) }));
        svg.appendChild(s('text', { x: box.left - 5, y: px(Y(size) + 4), 'text-anchor': 'end' }, `${size}″`));
    }
    // Une graduation par mois, un nom tous les un, deux, trois, quatre ou six
    // mois selon la place ; janvier porte toujours son annee.
    const months = monthStarts(new Date(from), new Date(to));
    const every = [1, 2, 3, 4, 6].find((step) => months.length / step <= 7) || 12;
    for (const month of months) {
        const x = px(X(month.getTime()));
        const january = month.getUTCMonth() === 0;
        svg.appendChild(s('line', { class: 'axis', x1: x, y1: box.bottom, x2: x, y2: box.bottom + (january ? 7 : 4) }));
        if (month.getUTCMonth() % every === 0) {
            svg.appendChild(s('text', { class: january ? 'label-strong' : null, x, y: H - 6, 'text-anchor': 'middle' },
                january ? String(month.getUTCFullYear()) : dateText(ctx, month, 'UTC', { month: 'short' })));
        }
    }
    const line = points.map((p) => [X(p.ms), Y(p.size)]);
    svg.appendChild(s('path', {
        class: 'pl-mars-area', d: `${ctx.pathFrom(line)}L${box.right} ${box.bottom}L${box.left} ${box.bottom}Z`
    }));
    svg.appendChild(s('path', { class: 'pl-mars-line', d: ctx.pathFrom(line) }));

    // Les deux reperes : aujourd'hui, et le jour de l'opposition.
    const marks = [
        {
            x: X(opposition.getTime()), y: Y(peak), cls: 'pl-mars-peak',
            text: `${dateText(ctx, opposition, tz, { day: 'numeric', month: 'short' })} : ${value(peak)}`,
            order: ['up', 'upLeft', 'upRight', 'right', 'left']
        },
        {
            x: X(now.getTime()), y: Y(current), cls: 'pl-mars-now',
            text: `${t('pl.mars.today')} : ${value(current)}`,
            order: now < opposition
                ? ['upLeft', 'left', 'downRight', 'upRight', 'down']
                : ['upRight', 'right', 'downLeft', 'upLeft', 'down']
        }
    ];
    if (ctx.lang === 'en') {
        for (const mark of marks) {
            mark.text = mark.text.replace(' : ', ': ');
        }
    }
    svg.appendChild(s('line', {
        class: 'now-line', x1: px(marks[1].x), y1: px(marks[1].y), x2: px(marks[1].x), y2: box.bottom
    }));
    const labels = settle(marks.map((m) => inside(around(m.text, m.x, m.y, m.order, m), 2, W - 2, 0, box.bottom)), []);
    for (const mark of marks) {
        svg.appendChild(s('circle', { class: mark.cls, cx: px(mark.x), cy: px(mark.y), r: 4.4 }));
    }
    for (const label of labels) {
        svg.appendChild(s('text', {
            class: 'pl-halo', x: px(label.x), y: px(label.y), 'text-anchor': label.anchor
        }, label.text));
    }
    return svg;
}

/**
 * Projection stereographique du ciel autour d'un point, en degres : x vers la
 * droite (ouest), y vers le haut (nord).
 */
function skyProjection(ra0, dec0) {
    const rad = Math.PI / 180;
    const sin0 = Math.sin(dec0 * rad);
    const cos0 = Math.cos(dec0 * rad);
    return (ra, dec) => {
        const d = (ra - ra0) * rad;
        const sin = Math.sin(dec * rad);
        const cos = Math.cos(dec * rad);
        const c = sin0 * sin + cos0 * cos * Math.cos(d);
        // Le point oppose du ciel n'a pas de place sur la carte.
        if (c < -0.5) {
            return null;
        }
        const k = 2 / (1 + c) / rad;
        return { x: -k * cos * Math.sin(d), y: k * (cos0 * sin - sin0 * cos * Math.cos(d)) };
    };
}

/**
 * Trajet de Mars parmi les etoiles autour d'une opposition, le recul en trait
 * epais. La carte est cadree sur le trajet : son echelle change d'une
 * opposition a l'autre.
 */
function marsLoop(ctx, back, stars, constellations) {
    const { t, s, px, fmt, tz } = ctx;
    const now = ctx.now();
    const W = 360;
    const H = 248;
    const from = new Date(back.start.getTime() - 46 * DAY_MS);
    const to = new Date(back.end.getTime() + 56 * DAY_MS);
    const path = mars.track(from, to, 2, ctx.observer);

    // Centre et echelle : le trajet entier, avec de la place pour les dates.
    const first = skyProjection(path[Math.floor(path.length / 2)].ra, path[Math.floor(path.length / 2)].dec);
    const rough = path.map((p) => first(p.ra, p.dec));
    const range = (key) => [Math.min(...rough.map((p) => p[key])), Math.max(...rough.map((p) => p[key]))];
    const [x0, x1] = range('x');
    const [y0, y1] = range('y');
    const zoom = Math.min((W - 86) / (x1 - x0), (H - 84) / (y1 - y0), 16);
    const at = (ra, dec) => {
        const p = first(ra, dec);
        return p ? { x: W / 2 + (p.x - (x0 + x1) / 2) * zoom, y: H / 2 - (p.y - (y0 + y1) / 2) * zoom } : null;
    };
    const within = (p, margin) => p && p.x > margin && p.x < W - margin && p.y > margin && p.y < H - margin;

    const svg = ctx.svgRoot(W, H, t('pl.mars.loopLabel', {
        from: fmt.date(from, tz), to: fmt.date(to, tz), start: fmt.date(back.start, tz), end: fmt.date(back.end, tz)
    }), { class: 'chart pl-loop' });
    svg.appendChild(s('defs', null, s('clipPath', { id: 'pl-loop-frame' },
        s('rect', { x: 0, y: 0, width: W, height: H, rx: 10 }))));
    const scene = s('g', { 'clip-path': 'url(#pl-loop-frame)' });
    svg.appendChild(scene);
    scene.appendChild(s('rect', { class: 'pl-loop-sky', x: 0, y: 0, width: W, height: H }));

    // Etiquettes : chacune propose ses places, les premieres de la liste sont
    // servies d'abord.
    const wanted = [];
    const ask = (text, p, order, cls, mark) => {
        wanted.push(inside(around(text, p.x, p.y, order, mark || null), 3, W - 3, 2, H - 2)
            .map((choice) => ({ ...choice, cls })));
    };
    const fixed = [];

    // Le nord, l'est et l'ouest au bord de la carte. Ils sont places en dernier :
    // une date ou un nom garde sa place, et la lettre glisse le long de son bord
    // jusqu'a un endroit libre (dx et dy : le pas de ce glissement).
    const sides = [
        { key: 'pl.north', x: W / 2, y: 14, anchor: 'middle', x0: W / 2 - 5, x1: W / 2 + 5, dx: 18, dy: 0 },
        { key: 'pl.east', x: 7, y: H / 2 + 4, anchor: 'start', x0: 7, x1: 15, dx: 0, dy: 14 },
        { key: 'pl.west', x: W - 7, y: H / 2 + 4, anchor: 'end', x0: W - 17, x1: W - 7, dx: 0, dy: 14 }
    ];

    // Fond : traits des constellations, puis etoiles.
    let lines = '';
    for (const item of constellations.values()) {
        for (const chain of item.lines || []) {
            const spots = chain.map(([ra, dec]) => at(ra, dec));
            if (spots.some((p) => within(p, -40))) {
                lines += ctx.pathFrom(spots.map((p) => (p ? [p.x, p.y] : null)));
            }
        }
    }
    if (lines) {
        scene.appendChild(s('path', { class: 'pl-loop-lines', d: lines }));
    }
    const names = new Map();
    if (stars) {
        for (const [index, name] of stars.names || []) {
            names.set(index, name);
        }
        if (ctx.lang === 'fr') {
            for (const [index, name] of stars.names_fr || []) {
                names.set(index, name);
            }
        }
        (stars.stars || []).forEach(([ra, dec, mag]) => {
            const p = at(ra, dec);
            if (!within(p, 0) || mag > 5.6) {
                return;
            }
            scene.appendChild(s('circle', {
                class: 'pl-star', cx: px(p.x), cy: px(p.y), r: px(Math.max(0.55, 2.7 - 0.42 * mag))
            }));
        });
    }

    // Le trajet : avant, pendant et apres le recul.
    const ends = [mars.place('Mars', back.start, ctx.observer), mars.place('Mars', back.end, ctx.observer)];
    const parts = [
        [...path.filter((p) => p.date < back.start), ends[0]],
        [ends[0], ...path.filter((p) => p.date > back.start && p.date < back.end), ends[1]],
        [ends[1], ...path.filter((p) => p.date > back.end)]
    ].map((part) => part.map((p) => at(p.ra, p.dec)));
    parts.forEach((part, index) => {
        scene.appendChild(s('path', {
            class: ['pl-loop-path', index === 1 ? 'pl-loop-back' : null],
            d: ctx.pathFrom(part.map((p) => [p.x, p.y]))
        }));
        // Une fleche au milieu de chaque partie donne le sens de la marche.
        const middle = Math.floor(part.length * 0.5);
        const a = part[Math.max(0, middle - 1)];
        const b = part[Math.min(part.length - 1, middle + 1)];
        const turn = px(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
        scene.appendChild(s('path', {
            class: ['pl-loop-arrow', index === 1 ? 'pl-loop-back-arrow' : null],
            d: 'M-4.5 -4.5L4.5 0L-4.5 4.5Z',
            transform: `translate(${px(part[middle].x)} ${px(part[middle].y)}) rotate(${turn})`
        }));
        // Rien ne s'ecrit sur le trajet lui-meme.
        for (let i = 0; i < part.length; i += 2) {
            fixed.push({ x0: part[i].x - 2, x1: part[i].x + 2, y: part[i].y + 4 });
        }
    });

    // Mars aujourd'hui, et les autres planetes du jour qui passent par la.
    const dots = [];
    let others = false;
    if (now >= from && now <= to) {
        const here = mars.place('Mars', now, ctx.observer);
        const spot = at(here.ra, here.dec);
        ask(t('pl.mars.today'), spot, ['down', 'up', 'downLeft', 'downRight', 'upLeft', 'upRight'], 'pl-halo pl-loop-today', spot);
        dots.push(s('circle', { class: 'pl-body pl-mars pl-loop-mars', cx: px(spot.x), cy: px(spot.y), r: 5.2 }));
        for (const body of PLANETS.filter((one) => one !== 'Mars')) {
            const other = mars.place(body, now, ctx.observer);
            const p = at(other.ra, other.dec);
            if (within(p, 8)) {
                others = true;
                ask(t(`planet.${body}`), p, ['right', 'left', 'up', 'down', 'upRight', 'downLeft'], 'pl-halo', p);
                dots.push(s('circle', { class: `pl-body pl-${body.toLowerCase()}`, cx: px(p.x), cy: px(p.y), r: 4 }));
                fixed.push({ x0: p.x - 5, x1: p.x + 5, y: p.y + 4, owner: p });
            }
        }
        fixed.push({ x0: spot.x - 6, x1: spot.x + 6, y: spot.y + 4, owner: spot });
    }
    // Le premier de chaque mois.
    for (const month of monthStarts(from, to)) {
        const where = mars.place('Mars', month, ctx.observer);
        const p = at(where.ra, where.dec);
        scene.appendChild(s('circle', { class: 'pl-loop-tick', cx: px(p.x), cy: px(p.y), r: 2.2 }));
        ask(dateText(ctx, month, 'UTC', { day: 'numeric', month: 'short' }), p,
            ['up', 'down', 'upRight', 'upLeft', 'downRight', 'downLeft', 'right', 'left'], 'pl-halo', null);
    }
    // Les etoiles les plus brillantes portent leur nom, puis les constellations.
    if (stars) {
        for (const [index, name] of names) {
            const [ra, dec, mag] = stars.stars[index];
            const p = at(ra, dec);
            if (mag <= 2.7 && within(p, 6)) {
                ask(name, p, ['right', 'left', 'down', 'up', 'downRight', 'upLeft'], 'pl-loop-name', null);
            }
        }
    }
    for (const item of constellations.values()) {
        const p = Array.isArray(item.label) ? at(item.label[0], item.label[1]) : null;
        if (within(p, 24)) {
            const name = ctx.lang === 'fr' && item.fr ? item.fr : item.la;
            ask(name.toUpperCase(), p, ['down', 'up', 'right', 'left'], 'pl-loop-con', null);
        }
    }
    for (const node of dots) {
        scene.appendChild(node);
    }
    // Une etiquette sans place libre n'est pas ecrite, sauf celle d'aujourd'hui.
    const placed = [];
    let located = false;
    for (const choices of wanted) {
        const [chosen] = settle([choices], [...fixed, ...placed]);
        if (!collides(chosen, [...fixed, ...placed]) || chosen.cls.includes('pl-loop-today')) {
            placed.push(chosen);
            located = located || chosen.cls === 'pl-loop-con';
            scene.appendChild(s('text', {
                class: chosen.cls, x: px(chosen.x), y: px(chosen.y), 'text-anchor': chosen.anchor
            }, chosen.text));
        }
    }
    // Aucun nom de constellation n'a trouve place : celle ou se tient Mars au
    // milieu de son recul est ecrite dans un coin.
    if (!located) {
        const half = mars.place('Mars', new Date((back.start.getTime() + back.end.getTime()) / 2), ctx.observer);
        const found = Astronomy.Constellation(half.ra / 15, half.dec);
        const known = constellations.get(found.symbol);
        scene.appendChild(s('text', { class: 'pl-loop-con', x: 12, y: H - 11 },
            (ctx.lang === 'fr' && known && known.fr ? known.fr : found.name).toUpperCase()));
    }
    for (const side of sides) {
        const slots = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((k) => ({
            x: side.x + k * side.dx, y: side.y + k * side.dy,
            x0: side.x0 + k * side.dx, x1: side.x1 + k * side.dx, mark: null
        }));
        const spot = slots.find((slot) => !collides(slot, [...fixed, ...placed])) || slots[0];
        placed.push(spot);
        scene.appendChild(s('text', {
            class: 'pl-halo', x: px(spot.x), y: px(spot.y), 'text-anchor': side.anchor
        }, t(side.key)));
    }
    svg.appendChild(s('rect', { class: 'pl-loop-edge', x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 10 }));
    return { svg, others };
}

/**
 * Carte de Mars : sa taille au fil des mois, sa boucle, sa saison, ses dates.
 *   row     ligne de Mars dans le tableau des planetes
 *   stars   catalogue d'etoiles, null s'il n'est pas encore arrive
 *   later   promesse de ce catalogue ; elle rend null s'il manque
 */
function marsCard(ctx, row, stars, later, constellations) {
    const { t, h, fmt, tz, kv } = ctx;
    const now = ctx.now();
    const opposition = mars.referenceOpposition(now);
    const closest = mars.closestApproach(opposition);
    const back = mars.retrograde(opposition);
    const season = mars.season(now);
    const tilt = mars.poleTilt(now);
    const great = mars.nextGreatOpposition(now);
    const size = (value) => t('pl.size.value', { value: fmt.num(value, 1) });
    // Distances en millions de kilometres ou de miles : les unites pres n'ont
    // pas de sens ici.
    const far = (au) => {
        const km = au * Astronomy.KM_PER_AU / 1e6;
        return t('pl.mars.dist', { n: fmt.num(ctx.imperial ? km * 0.6213712 : km, km < 100 ? 1 : 0) });
    };
    const nearing = mars.distance(new Date(now.getTime() + DAY_MS / 2)) < mars.distance(new Date(now.getTime() - DAY_MS / 2));
    const days = calendarDays(ctx, now, opposition);
    let key = 'pl.mars.oppPast';
    if (days > 1) {
        key = 'pl.mars.oppIn';
    } else if (days >= -1) {
        key = { 1: 'pl.mars.oppTomorrow', 0: 'pl.mars.oppToday' }[days] || 'pl.mars.oppYesterday';
    }
    const when = t(key, { date: fmt.date(opposition, tz), n: fmt.int(Math.abs(days)) });
    // L'annee n'est ecrite qu'une fois, sauf si le recul enjambe le Nouvel An.
    const year = (date) => ctx.partsInZone(date, tz).year;
    const day = {
        start: year(back.start) === year(back.end)
            ? dateText(ctx, back.start, tz, { day: 'numeric', month: 'long' })
            : fmt.date(back.start, tz),
        end: fmt.date(back.end, tz)
    };
    const loop = marsLoop(ctx, back, stars, constellations);
    const loopNote = `${t('pl.mars.loopNote', day)}${loop.others ? ` ${t('pl.mars.loopOther')}` : ''} ${t('pl.mars.loopEast')}`;
    const enlarged = (svg) => zoomable(svg, 'pl-mars-loop', { title: t('pl.mars.loopFull'), note: loopNote });
    const loopStage = h('div', { class: 'pl-mars-stage' }, enlarged(loop.svg));
    if (!stars) {
        // Les etoiles ne sont pas encore la : le dessin est refait avec elles.
        later.then((list) => {
            if (list) {
                ctx.fill(loopStage, enlarged(marsLoop(ctx, back, list, constellations).svg));
            }
        });
    }
    return ctx.card([glyph(ctx, 'Mars'), t('planet.Mars')],
        h('p', { class: 'pl-mars-lead' }, `${t(nearing ? 'pl.mars.nearing' : 'pl.mars.leaving')} ${when}`),
        h('div', { class: 'pl-mars-charts' },
            h('div', null,
                h('h3', null, t('pl.mars.curve')),
                h('div', { class: 'pl-mars-stage' }, zoomable(marsCurve(ctx, opposition), 'pl-mars-curve', {
                    title: t('pl.mars.curveFull'), note: t('pl.mars.curveNote')
                })),
                h('p', { class: 'note' }, t('pl.mars.curveNote'))),
            h('div', null,
                h('h3', null, t('pl.mars.loop')),
                loopStage,
                h('p', { class: 'note' }, loopNote))),
        h('div', { class: 'pl-mars-facts' },
            h('div', null,
                kv(t('pl.mars.size'), t('pl.mars.sizeValue', { size: size(row.size), pct: fmt.percent(row.fraction * 100) })),
                kv(t('pl.mars.max'), t('pl.mars.maxValue', {
                    size: size(mars.sizeAt(opposition)), mag: fmt.mag(Astronomy.Illumination('Mars', opposition).mag)
                })),
                kv(t('pl.mars.closest'), t('pl.mars.closestValue', { date: fmt.date(closest, tz), dist: far(mars.distance(closest)) })),
                great ? kv(t('pl.mars.great'), t('pl.mars.greatValue', { date: fmt.date(great.date, tz), size: size(great.size) })) : null),
            h('div', null,
                kv(t('pl.mars.distance'), far(row.earthDist),
                    t('pl.mars.light', { time: fmt.duration(row.earthDist / Astronomy.C_AUDAY * 86400) })),
                kv(t('pl.mars.season'), t(`pl.mars.season.${season.index}`), t('pl.mars.seasonEnd', { date: fmt.date(season.end, tz) })),
                kv(t('pl.mars.pole'), t(tilt >= 0 ? 'pl.mars.poleNorth' : 'pl.mars.poleSouth', { angle: fmt.deg(Math.abs(tilt)) })))),
        tonightLine(ctx, row));
}

// --- Visuel 5a : Jupiter et ses lunes ------------------------------------------

/**
 * Jupiter et ses lunes sur le plan du ciel, a un instant, en rayons de
 * Jupiter : x vers la droite du dessin, y vers le haut. La lumiere met une
 * quarantaine de minutes a nous parvenir : les lunes sont donc calculees a
 * l'instant ou elle les a quittees.
 *   zenithUp  vrai si le haut du dessin est le zenith du site
 *   rise      lever dont l'orientation est montree, si Jupiter est couchee
 *   axis      direction de l'axe de rotation de Jupiter sur le dessin
 *   north     direction du nord celeste sur le dessin
 *   moons     [{ key, x, y, gap, east, state }]
 */
function jupiterView(ctx, date) {
    const time = Astronomy.MakeTime(date);
    const toJupiter = Astronomy.GeoVector('Jupiter', time, true);
    const emitted = time.AddDays(-toJupiter.Length() / Astronomy.C_AUDAY);
    const moons = Astronomy.JupiterMoons(emitted);
    const line = unit(arr(toJupiter));
    const across = (v) => unit(sub(v, scale(line, dot(v, line))));

    // Est et ouest vrais, quel que soit le haut du dessin.
    const north = across(celestialNorth(time));
    const west = cross(line, north);

    // Vue du ciel : le haut du dessin est le zenith. Sous l'horizon, Jupiter ne se
    // voit pas : le dessin prend l'orientation de son prochain lever.
    let up = north;
    let rise = null;
    let zenithUp = false;
    if (jupiterMode === 'sky') {
        const below = ctx.sky.horizontal('Jupiter', date, ctx.observer).alt <= -0.3;
        rise = below ? ctx.sky.nextRise('Jupiter', ctx.observer, date) : null;
        zenithUp = !below || rise !== null;
        if (zenithUp) {
            const angle = ctx.sky.zenithAngle('Jupiter', ctx.observer, rise || date);
            // Est du ciel a gauche du nord : l'angle se compte vers lui.
            up = sub(scale(north, Math.cos(angle)), scale(west, Math.sin(angle)));
        }
    }
    const right = cross(line, up);
    const flat = (v) => {
        const x = dot(v, right);
        const y = dot(v, up);
        const n = Math.hypot(x, y) || 1;
        return { x: x / n, y: y / n };
    };

    // Axe de l'ombre de Jupiter : le prolongement de la ligne Soleil-Jupiter.
    const shadow = unit(arr(Astronomy.HelioVector('Jupiter', emitted)));
    const radius = Astronomy.JUPITER_EQUATORIAL_RADIUS_KM / Astronomy.KM_PER_AU;
    return {
        date,
        zenithUp,
        rise,
        axis: flat(arr(Astronomy.RotationAxis('Jupiter', emitted).north)),
        north: flat(north),
        moons: MOONS.map((key) => {
            const p = scale(arr(moons[key]), 1 / radius);
            const x = dot(p, right);
            const y = dot(p, up);
            const gap = Math.hypot(x, y);
            const along = dot(p, shadow);
            const aside = Math.hypot(...sub(p, scale(shadow, along)));
            let state = 'visible';
            if (gap < 1) {
                // Devant le disque si la lune est de notre cote de Jupiter.
                state = dot(p, line) < 0 ? 'transit' : 'occulted';
            } else if (along > 0 && aside < 1) {
                state = 'eclipsed';
            }
            return { key, x, y, gap, east: dot(p, west) < 0, state };
        })
    };
}

function jupiterDrawing(ctx, view) {
    const { t, s, px, fmt, tz } = ctx;
    const W = 340;
    // 28 rayons de part et d'autre : Callisto ne s'ecarte jamais davantage.
    const unitPx = (W - 28) / 56;
    // Les lunes s'alignent perpendiculairement a l'axe de Jupiter : plus cette
    // ligne est penchee, plus le dessin doit etre haut.
    const half = Math.round(Math.max(60, 27 * unitPx * Math.abs(view.axis.x) + 44));
    const top = 18;
    const H = top + 2 * half + 28;
    const cx = W / 2;
    const cy = top + half;
    const svg = ctx.svgRoot(W, H, t('pl.jup.label', {
        site: ctx.place.name, date: fmt.dateTime(view.date, tz)
    }), { class: 'chart pl-jup' });

    const fixed = [];
    if (view.zenithUp) {
        // Zenith en haut, et une petite rose donnant le nord et l'est du ciel.
        svg.appendChild(s('text', { class: 'label-strong', x: cx, y: 12, 'text-anchor': 'middle' }, t('pl.jup.zenith')));
        const oy = H - 40;
        for (const part of rose(ctx, 30, oy, view.north)) {
            svg.appendChild(part);
        }
        fixed.push({ x0: 0, x1: 58, y: oy - 12 }, { x0: 0, x1: 58, y: oy }, { x0: 0, x1: 58, y: oy + 12 });
    } else {
        // Nord en haut : l'axe est-ouest du ciel passe par Jupiter.
        svg.appendChild(s('line', { class: 'grid-line', x1: 16, y1: cy, x2: W - 16, y2: cy }));
        svg.appendChild(s('text', { class: 'label-strong', x: 3, y: cy + 4 }, t('pl.east')));
        svg.appendChild(s('text', { class: 'label-strong', x: W - 3, y: cy + 4, 'text-anchor': 'end' }, t('pl.west')));
        svg.appendChild(s('text', { class: 'label-strong', x: cx, y: 12, 'text-anchor': 'middle' }, t('pl.north')));
        fixed.push({ x0: 0, x1: 14, y: cy + 4 }, { x0: W - 14, x1: W, y: cy + 4 });
    }

    // Echelle : un trait de dix rayons.
    const bar = 10 * unitPx;
    svg.appendChild(s('path', { class: 'axis', d: `M${px(W - 12 - bar)} ${H - 19}v6v-3h${px(bar)}v-3v6` }));
    svg.appendChild(s('text', { x: W - 12, y: H - 2, 'text-anchor': 'end' }, t('pl.jup.scale')));
    fixed.push({ x0: W - 130, x1: W, y: H - 2 }, { x0: W - 130, x1: W, y: H - 14 });

    // Le disque de Jupiter, aplati aux poles et penche comme son axe.
    const lean = Math.atan2(view.axis.x, view.axis.y) * 180 / Math.PI;
    svg.appendChild(s('ellipse', {
        class: 'pl-body pl-jupiter', cx, cy, rx: px(unitPx), ry: px(unitPx * 0.935),
        transform: `rotate(${px(lean)} ${cx} ${cy})`
    }));
    fixed.push({ x0: cx - 8, x1: cx + 8, y: cy + 4 });

    // Les noms s'ecartent de la ligne des lunes, alternativement d'un cote et
    // de l'autre, sur deux distances : deux lunes voisines gardent ainsi des
    // etiquettes lisibles.
    const along = (m) => m.x * view.axis.y - m.y * view.axis.x;
    const ordered = view.moons.slice().sort((a, b) => along(a) - along(b));
    const offsets = [17, -19, 30, -32];
    const steep = Math.abs(view.axis.x) > 0.6;
    const labels = ordered.map((moon, index) => {
        const off = offsets[index];
        const dotX = cx + moon.x * unitPx;
        const dotY = cy - moon.y * unitPx;
        const text = t(`pl.moon.${moon.key}`);
        const width = textWidth(text);
        const lx = dotX + view.axis.x * off;
        let ly = dotY - view.axis.y * off;
        let anchor = 'middle';
        if (steep) {
            anchor = view.axis.x * off > 0 ? 'start' : 'end';
            ly += 4;
        } else if (ly > dotY) {
            ly += 8;
        }
        let x0 = lx - width / 2;
        if (anchor !== 'middle') {
            x0 = anchor === 'start' ? lx : lx - width;
        }
        // Une etiquette ne sort pas du cadre.
        const slide = Math.max(2 - x0, 0) + Math.min(W - 2 - (x0 + width), 0);
        return { moon, text, anchor, dotX, dotY, x: lx + slide, y: ly, x0: x0 + slide, x1: x0 + slide + width };
    });
    for (const label of settle(labels.map(shifted), fixed)) {
        const y = Math.max(24, Math.min(H - 30, label.y));
        svg.appendChild(s('line', {
            class: 'pl-leader', x1: px(label.dotX), y1: px(label.dotY),
            x2: px((label.x0 + label.x1) / 2), y2: px(y > label.dotY ? y - 10 : y + 3)
        }));
        svg.appendChild(s('text', {
            class: 'label-strong', x: px(label.x), y: px(y), 'text-anchor': label.anchor
        }, label.text));
    }
    // Les points par-dessus les traits de rappel.
    for (const moon of view.moons) {
        svg.appendChild(s('circle', {
            class: ['pl-moon', moon.state === 'visible' ? null : 'pl-moon-off', moon.state === 'transit' ? 'pl-moon-front' : null],
            cx: px(cx + moon.x * unitPx), cy: px(cy - moon.y * unitPx), r: 2.7
        }));
    }
    return svg;
}

/** Rangee de boutons d'une carte. */
function controls(ctx, label, ...children) {
    return ctx.h('div', { class: 'pl-controls', role: 'group', 'aria-label': label }, children);
}

function toolButton(ctx, label, handler) {
    return ctx.h('button', { type: 'button', class: 'tool pl-btn', on: { click: handler } }, label);
}

const press = (button, on) => button.setAttribute('aria-pressed', on ? 'true' : 'false');

/**
 * sky : le fond des scenes en 3D. sky.stars() rend le catalogue des etoiles, ou
 * null tant qu'il n'est pas arrive ; sky.ready est la promesse de son arrivee.
 */
function jupiterCard(ctx, jupiter, sky) {
    const { t, h, fmt, tz } = ctx;
    const stage = h('div', { class: 'pl-stage' });
    const stamp = h('p', { class: 'pl-stamp' });
    const note = h('p', { class: 'note' });
    const body = h('tbody', null);
    const nowButton = toolButton(ctx, t('pl.jup.now'), () => shift(0, true));
    const views = [['north', 'pl.jup.viewNorth'], ['sky', 'pl.jup.viewSky'], ['3d', 'pl.jup.view3d']]
        .map(([mode, key]) => ({ mode, node: toolButton(ctx, t(key), () => orient(mode)) }));
    const dateOf = () => new Date(ctx.now().getTime() + jupiterShift * 3600000);
    let scene = null;

    /** La date et le tableau, sans toucher au dessin. */
    function paintValues() {
        const date = dateOf();
        const view = jupiterView(ctx, date);
        stamp.textContent = t('pl.jup.at', { date: fmt.dateTime(date, tz) });
        press(nowButton, jupiterShift === 0);
        ctx.fill(body, view.moons.map((moon) => h('tr', null,
            h('th', { scope: 'row' }, t(`pl.moon.${moon.key}`)),
            // Le francais met le pluriel a partir de deux.
            h('td', null, t(`pl.jup.${moon.east ? 'posEast' : 'posWest'}${moon.gap < 1.95 ? '1' : ''}`, { n: fmt.num(moon.gap, 1) })),
            h('td', null, t(`pl.jup.${moon.state}`)))));
        return view;
    }

    const followTime = eased(paintValues);

    /** Scene en 3D, faite a la premiere demande. */
    function makeJupiter3d() {
        return makeScene({
            id: 'jupiter',
            view: jupiterView3d,
            start: JUPITER_START,
            label: t('pl.jup.label3d'),
            paint: jupiterSystem(ctx, { stars: sky.stars, dateOf }),
            caption: () => fmt.dateTime(dateOf(), tz),
            advance(seconds) {
                jupiterShift += seconds * JUPITER_HOURS_PER_S;
                followTime();
            },
            rewind() {
                jupiterShift = 0;
                followTime();
            },
            onBack: (redone) => (redone ? ctx.rerender() : paintValues())
        });
    }

    function paint() {
        const view = paintValues();
        for (const { mode, node } of views) {
            press(node, mode === jupiterMode);
        }
        stage.classList.toggle('is-3d', jupiterMode === '3d');
        if (jupiterMode === '3d') {
            if (!scene) {
                scene = makeJupiter3d();
                ctx.fill(stage, scene.stage);
            }
            scene.redraw();
            note.textContent = t('pl.jup.note3d');
            return;
        }
        scene = null;
        jupiterView3d.playing = false;
        const drawing = jupiterDrawing(ctx, view);
        ctx.fill(stage, zoomable(drawing, 'pl-jupiter', {
            title: t('pl.jup.full', { date: fmt.dateTime(view.date, tz) }), note: () => note.textContent
        }));
        let key = 'pl.jup.noteNorth';
        if (jupiterMode === 'sky') {
            key = view.rise ? 'pl.jup.noteRise' : view.zenithUp ? 'pl.jup.noteSky' : 'pl.jup.noteBelow';
        }
        note.textContent = t(key, { site: ctx.place.name, date: view.rise ? fmt.dateTime(view.rise, tz) : '' });
    }

    function shift(hours, absolute) {
        jupiterView3d.playing = false;
        jupiterShift = absolute ? hours : jupiterShift + hours;
        paint();
    }

    function orient(mode) {
        jupiterMode = mode;
        paint();
    }

    paint();
    sky.ready.then(() => scene && scene.redraw());
    return ctx.card(t('pl.jup.title'),
        controls(ctx, t('pl.jup.group'),
            toolButton(ctx, t('pl.jup.back'), () => shift(-1, false)),
            nowButton,
            toolButton(ctx, t('pl.jup.fwd'), () => shift(1, false)),
            stamp),
        controls(ctx, t('pl.jup.viewGroup'), views.map((one) => one.node)),
        stage,
        h('div', { class: 'table-wrap' },
            h('table', { class: 'data pl-moons' },
                h('thead', null, h('tr', null,
                    h('th', { scope: 'col' }, t('pl.jup.col.moon')),
                    h('th', { scope: 'col' }, t('pl.jup.col.pos')),
                    h('th', { scope: 'col' }, t('pl.jup.col.state')))),
                body)),
        note,
        tonightLine(ctx, jupiter));
}

/** Rappel du verdict de ce soir sous un dessin. */
function tonightLine(ctx, row) {
    const { h } = ctx;
    return h('p', { class: 'pl-tonight' },
        ctx.levelPill(row.verdict.level, row.verdict.label),
        row.verdict.detail ? h('span', { class: 'note' }, row.verdict.detail) : null);
}

// --- Visuel 5b : anneaux de Saturne --------------------------------------------

/** Trace d'une couronne elliptique : deux ellipses, remplies en "pair-impair". */
function ringPath(ctx, cx, cy, outer, inner, ratio) {
    const { px } = ctx;
    const one = (a) => {
        const b = Math.max(0.5, a * ratio);
        return `M${px(cx - a)} ${cy}A${px(a)} ${px(b)} 0 1 0 ${px(cx + a)} ${cy}A${px(a)} ${px(b)} 0 1 0 ${px(cx - a)} ${cy}Z`;
    };
    return one(outer) + one(inner);
}

function saturnDrawing(ctx, tilt, faceKey) {
    const { t, s, fmt } = ctx;
    const W = 340;
    const H = 150;
    const cx = W / 2;
    const cy = H / 2;
    const globe = 46;
    const ratio = Math.abs(Math.sin(tilt * Math.PI / 180));
    const svg = ctx.svgRoot(W, H, t('pl.sat.label', { tilt: fmt.deg(Math.abs(tilt), 1), face: t(faceKey) }), { class: 'chart' });

    // Rayons des anneaux, en rayons equatoriaux de Saturne : anneau C, anneau
    // B, division de Cassini, anneau A.
    const rings = s('g', null,
        s('path', { class: 'pl-ring pl-ring-c', 'fill-rule': 'evenodd', d: ringPath(ctx, cx, cy, globe * 1.527, globe * 1.239, ratio) }),
        s('path', { class: 'pl-ring', 'fill-rule': 'evenodd', d: ringPath(ctx, cx, cy, globe * 1.951, globe * 1.527, ratio) }),
        s('path', { class: 'pl-ring pl-ring-a', 'fill-rule': 'evenodd', d: ringPath(ctx, cx, cy, globe * 2.269, globe * 2.027, ratio) }));

    // Derriere le globe, la moitie lointaine des anneaux ; devant, la moitie
    // proche. Quand la face sud est tournee vers nous, la moitie proche est
    // celle du haut du dessin.
    const front = tilt > 0 ? 0 : cy;
    svg.appendChild(s('defs', null,
        s('clipPath', { id: 'pl-sat-front' }, s('rect', { x: 0, y: front, width: W, height: cy }))));
    svg.appendChild(rings);
    svg.appendChild(s('ellipse', { class: 'pl-body pl-saturn', cx, cy, rx: globe, ry: globe * 0.902 }));
    svg.appendChild(s('path', { class: 'pl-glyph-band', d: `M${cx - 38} ${cy - 15}h76M${cx - 43} ${cy + 12}h86` }));
    svg.appendChild(s('g', { 'clip-path': 'url(#pl-sat-front)' }, rings.cloneNode(true)));
    return svg;
}

function saturnCard(ctx, saturn) {
    const { t, h, fmt, kv } = ctx;
    const tilt = typeof saturn.ringTilt === 'number' ? saturn.ringTilt : 0;
    // La bibliotheque donne un angle positif quand la face sud des anneaux est
    // tournee vers la Terre : c'est le cas de 2025 a 2038.
    const faceKey = tilt > 0 ? 'pl.sat.south' : 'pl.sat.north';
    return ctx.card(t('pl.sat.title'),
        zoomable(saturnDrawing(ctx, tilt, faceKey), 'pl-saturn', {
            title: t('pl.sat.title'), note: t('pl.sat.note'), cls: 'pl-sat-zoom'
        }),
        kv(t('pl.sat.tilt'), fmt.deg(Math.abs(tilt), 2)),
        kv(t('pl.sat.face'), t(faceKey)),
        kv(t('common.mag'), fmt.mag(saturn.mag)),
        Math.abs(tilt) < 2 ? h('p', { class: 'note' }, t('pl.sat.edge')) : null,
        h('p', { class: 'note' }, t('pl.sat.note')),
        tonightLine(ctx, saturn));
}

// --- Visuel 6 : Systeme solaire vu de dessus -----------------------------------

function systemDrawing(ctx, date, bodies) {
    const { t, s, px, fmt, tz } = ctx;
    const size = 340;
    const mid = size / 2;
    const svg = ctx.svgRoot(size, size, t('pl.sys.label', { date: fmt.date(date, tz) }), { class: 'chart pl-sys' });

    for (const [, au] of ORBITS) {
        svg.appendChild(s('circle', { class: 'pl-orbit', cx: mid, cy: mid, r: px(orbitRadius(au)) }));
    }

    // Direction du point vernal : longitude 0, vers la droite.
    const edge = orbitRadius(30.07) + 6;
    const vernal = t('pl.sys.vernal');
    svg.appendChild(s('path', {
        class: 'axis', d: `M${px(mid + edge + 4)} ${mid}h20m-5 -4l5 4l-5 4`
    }));
    svg.appendChild(s('text', { x: size - 2, y: mid + 16, 'text-anchor': 'end' }, vernal));
    const fixed = [
        { x0: size - 2 - textWidth(vernal), x1: size, y: mid + 16 },
        { x0: mid + edge, x1: size, y: mid + 4 },
        { x0: mid - 12, x1: mid + 12, y: mid + 4 }
    ];

    // Ligne Soleil-Terre, prolongee jusqu'au bord.
    const earth = bodies.find((b) => b.body === 'Earth');
    const ex = Math.cos(earth.lon * Math.PI / 180);
    const ey = Math.sin(earth.lon * Math.PI / 180);
    svg.appendChild(s('line', {
        class: 'pl-sunline', x1: mid, y1: mid, x2: px(mid + ex * edge), y2: px(mid - ey * edge)
    }));

    // Le Soleil : un disque et huit rayons.
    const rays = [];
    for (let i = 0; i < 8; i += 1) {
        const a = i * Math.PI / 4;
        rays.push(`M${px(mid + 8 * Math.cos(a))} ${px(mid + 8 * Math.sin(a))}L${px(mid + 11.5 * Math.cos(a))} ${px(mid + 11.5 * Math.sin(a))}`);
    }
    svg.appendChild(s('path', { class: 'pl-sun-rays', d: rays.join('') }));
    svg.appendChild(s('circle', { class: 'pl-sun', cx: mid, cy: mid, r: 6 }));

    // Chaque planete sur son cercle, a sa longitude vraie.
    const marks = bodies.map((b) => {
        const r = orbitRadius(b.orbit);
        return {
            body: b.body,
            isEarth: b.body === 'Earth',
            x: mid + r * Math.cos(b.lon * Math.PI / 180),
            y: mid - r * Math.sin(b.lon * Math.PI / 180)
        };
    });
    // Aucune etiquette ne doit recouvrir une planete.
    for (const mark of marks) {
        fixed.push({ x0: mark.x - 5, x1: mark.x + 5, y: mark.y + 4, owner: mark });
    }
    // Etiquette d'un cote ou de l'autre de la planete, a sa hauteur d'abord,
    // puis un peu plus haut ou plus bas : la premiere place libre l'emporte.
    const options = marks.map((mark) => {
        const text = t(`planet.${mark.body}`);
        const width = textWidth(text);
        const side = (anchor, lift) => {
            const tx = anchor === 'start' ? mark.x + 8 : mark.x - 8;
            return {
                text, anchor, mark, x: tx, y: mark.y + 4 + lift,
                x0: anchor === 'start' ? tx : tx - width,
                x1: anchor === 'start' ? tx + width : tx
            };
        };
        // Pres des bords, l'etiquette se range d'abord vers l'interieur.
        let first = mark.x >= mid ? 'start' : 'end';
        if (mark.x > mid + 70) {
            first = 'end';
        } else if (mark.x < mid - 70) {
            first = 'start';
        }
        const second = first === 'start' ? 'end' : 'start';
        const choices = [];
        for (const lift of [0, -12, 12, -24, 24]) {
            choices.push(side(first, lift), side(second, lift));
        }
        return choices.filter((c) => c.x0 >= 0 && c.x1 <= size && c.y > 10 && c.y < size - 2);
    });
    // La Terre d'abord : c'est son etiquette qui garde la meilleure place.
    options.sort((a, b) => Number(b[0].mark.isEarth) - Number(a[0].mark.isEarth));
    for (const label of settle(options, fixed)) {
        // Une etiquette deplacee est reliee a sa planete par un trait fin.
        if (Math.abs(label.y - 4 - label.mark.y) > 6) {
            svg.appendChild(s('line', {
                class: 'pl-leader', x1: px(label.mark.x), y1: px(label.mark.y),
                x2: px(label.anchor === 'start' ? label.x0 + 2 : label.x1 - 2), y2: px(label.y - 4)
            }));
        }
        svg.appendChild(s('text', {
            class: ['pl-sys-label', label.mark.isEarth ? 'label-strong' : null],
            x: px(label.x), y: px(label.y), 'text-anchor': label.anchor
        }, label.text));
    }
    // Les planetes par-dessus les etiquettes et leur lisere.
    for (const mark of marks) {
        svg.appendChild(s('circle', {
            class: ['pl-body', `pl-${mark.body.toLowerCase()}`, mark.isEarth ? 'pl-earth-mark' : null],
            cx: px(mark.x), cy: px(mark.y), r: mark.isEarth ? 4.6 : 3.4
        }));
    }
    return svg;
}

/**
 * Jours qui separent une date de la meme, "months" mois plus tard, dans le
 * calendrier du site. Dans un mois trop court, c'est le dernier jour qui compte :
 * le 31 janvier est suivi du 28 fevrier.
 */
function daysToMonth(ctx, date, months) {
    const { year, month, day } = ctx.partsInZone(date, ctx.tz);
    // Le jour 0 du mois suivant est le dernier du mois voulu.
    const last = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
    return Math.round((Date.UTC(year, month - 1 + months, Math.min(day, last)) - Date.UTC(year, month - 1, day)) / DAY_MS);
}

/** sky : voyez jupiterCard(). */
function systemCard(ctx, sky) {
    const { t, h, fmt, tz } = ctx;
    const stage = h('div', { class: 'pl-sys-drawing' });
    const stamp = h('p', { class: 'pl-stamp' });
    const note = h('p', { class: 'note' });
    const table = h('tbody', null);
    const nowButton = toolButton(ctx, t('pl.sys.now'), () => shift(0, true));
    const views = [['flat', 'pl.sys.viewFlat'], ['3d', 'pl.sys.view3d']]
        .map(([mode, key]) => ({ mode, node: toolButton(ctx, t(key), () => look(mode)) }));
    const dateOf = () => dateAfter(ctx.now(), systemShift);
    const au = (value) => (fmt.known(value) ? t('pl.au', { value: fmt.num(value, 2) }) : '-');
    let scene = null;

    /** La date et le tableau, sans toucher au dessin. */
    function paintValues() {
        const date = dateOf();
        const bodies = ORBITS.map(([body, orbit]) => {
            const helio = Astronomy.HelioVector(body, date);
            return {
                body,
                orbit,
                lon: Astronomy.Ecliptic(helio).elon,
                sunDist: helio.Length(),
                earthDist: body === 'Earth' ? null : Astronomy.GeoVector(body, date, true).Length()
            };
        });
        stamp.textContent = t('pl.sys.at', { date: fmt.date(date, tz) });
        press(nowButton, systemShift === 0);
        ctx.fill(table, bodies.map((b) => h('tr', null,
            h('th', { scope: 'row', class: 'pl-name' }, glyph(ctx, b.body), t(`planet.${b.body}`)),
            h('td', null, fmt.deg(b.lon)),
            h('td', null, au(b.sunDist)),
            h('td', null, au(b.earthDist)))));
        return { date, bodies };
    }

    const followTime = eased(paintValues);

    /** Scene en 3D, faite a la premiere demande. */
    function makeSystem3d() {
        return makeScene({
            id: 'system',
            view: systemView,
            start: SYSTEM_START,
            label: t('pl.sys.label3d'),
            paint: solarSystem(ctx, { stars: sky.stars, dateOf }),
            caption: () => fmt.date(dateOf(), tz),
            advance(seconds) {
                systemShift += seconds * SYSTEM_DAYS_PER_S;
                followTime();
            },
            rewind() {
                systemShift = 0;
                followTime();
            },
            onBack: (redone) => (redone ? ctx.rerender() : paintValues())
        });
    }

    function paint() {
        const { date, bodies } = paintValues();
        for (const { mode, node } of views) {
            press(node, mode === systemMode);
        }
        if (systemMode === '3d') {
            if (!scene) {
                scene = makeSystem3d();
                ctx.fill(stage, scene.stage);
            }
            scene.redraw();
        } else {
            scene = null;
            systemView.playing = false;
            ctx.fill(stage, zoomable(systemDrawing(ctx, date, bodies), 'pl-system', {
                title: t('pl.sys.full', { date: fmt.date(date, tz) }), note: () => note.textContent
            }));
        }
        note.textContent = t(systemMode === '3d' ? 'pl.sys.note3d' : 'pl.sys.note');
    }

    function shift(months, absolute) {
        systemView.playing = false;
        systemShift = absolute ? months : systemShift + daysToMonth(ctx, dateOf(), months);
        paint();
    }

    function look(mode) {
        systemMode = mode;
        paint();
    }

    paint();
    sky.ready.then(() => scene && scene.redraw());
    return ctx.card(t('pl.sys.title'),
        controls(ctx, t('pl.sys.dateGroup'),
            toolButton(ctx, t('pl.sys.back'), () => shift(-1, false)),
            nowButton,
            toolButton(ctx, t('pl.sys.fwd'), () => shift(1, false)),
            stamp),
        controls(ctx, t('pl.sys.viewGroup'), views.map((one) => one.node)),
        h('div', { class: 'pl-sys-layout' },
            stage,
            h('div', { class: 'table-wrap' },
                h('table', { class: 'data pl-sys-table' },
                    h('thead', null, h('tr', null,
                        h('th', { scope: 'col' }, t('pl.col.planet')),
                        h('th', { scope: 'col' }, t('pl.sys.col.lon')),
                        h('th', { scope: 'col' }, t('pl.sys.col.sun')),
                        h('th', { scope: 'col' }, t('pl.sys.col.earth')))),
                    table))),
        note);
}

// --- Rubrique ------------------------------------------------------------------

export async function render(root, ctx) {
    const { h } = ctx;
    // Fond d'etoiles de la boucle de Mars et des scenes en 3D, demande tout de
    // suite. Ce catalogue est lourd : la page ne l'attend qu'un instant.
    const later = ctx.catalog('stars').catch(() => null);
    const photos = ctx.feed('mars');

    // Noms francais des constellations : sans le catalogue, le nom latin de la
    // bibliotheque suffit.
    const constellations = new Map();
    try {
        const catalog = await ctx.catalog('constellations');
        for (const item of catalog.constellations || []) {
            constellations.set(item.id, item);
        }
    } catch {
        // Catalogue absent : rien a faire.
    }
    const stars = await Promise.race([later, new Promise((resolve) => {
        window.setTimeout(resolve, STARS_WAIT_MS, null);
    })]);

    const span = usableWindow(ctx);
    const pupil = typeof ctx.observing.eye_pupil === 'number' ? ctx.observing.eye_pupil : 7;
    const eyeLimit = ctx.sky.nakedEyeLimit(typeof ctx.observing.sqm === 'number' ? ctx.observing.sqm : null, pupil);
    const reach = Math.max(eyeLimit, ...ctx.instruments.map((one) => ctx.sky.reachOf(one, eyeLimit, pupil)));
    const rows = PLANETS.map((body) => {
        const row = planetRow(ctx, body, constellations, span);
        row.verdict = verdict(ctx, row, span, eyeLimit, reach);
        return row;
    });
    const byName = new Map(rows.map((row) => [row.body, row]));

    root.appendChild(tableCard(ctx, rows, span));
    root.appendChild(ctx.safe(() => sizesCard(ctx, rows)));
    root.appendChild(ctx.safe(() => marsCard(ctx, byName.get('Mars'), stars, later, constellations)));
    const rover = await photos;
    if (rover.state !== 'off') {
        root.appendChild(ctx.safe(() => roverCard(ctx, rover)));
    }
    // Les scenes en 3D prennent les etoiles des qu'elles sont la.
    let known = stars;
    const sky = {
        stars: () => known,
        ready: later.then((catalog) => {
            known = catalog;
        })
    };
    root.appendChild(h('div', { class: 'grid-2' },
        ctx.safe(() => jupiterCard(ctx, byName.get('Jupiter'), sky)),
        saturnCard(ctx, byName.get('Saturn'))));
    root.appendChild(ctx.safe(() => systemCard(ctx, sky)));
}

/** La rubrique est quittee : au retour, le temps ne defile pas tout seul. */
export function dispose() {
    systemView.playing = false;
    jupiterView3d.playing = false;
}
