// =============================================================================
// Astro Board - rubrique "Agenda"
//
//   - visuel 14 : les prochaines eclipses de Soleil et de Lune visibles du
//     lieu, chacune avec le dessin du disque au maximum, ses horaires et la
//     hauteur de l'astre ;
//   - l'agenda des douze prochains mois, filtrable par categorie : phases de
//     la Lune, perigees et apogees, planetes (oppositions, conjonctions, plus
//     grandes elongations), rapprochements de la Lune et des planetes, saisons,
//     eclipses, pluies d'etoiles filantes ;
//   - le prochain transit de Mercure devant le Soleil.
//
// Rien ici ne vient d'une source externe : tout est calcule dans le
// navigateur par Astronomy Engine, pour le lieu courant. Il n'y a donc pas de
// pastille d'age, mais une note le dit en bas de page. Seule la liste des
// pluies d'etoiles filantes est lue dans un catalogue livre avec la page
// (catalog/showers.json) ; s'il manque, cette categorie disparait.
//
// Ces recherches sont couteuses : elles sont faites une fois par lieu et par
// jour, puis gardees en memoire (voir compute).
// =============================================================================

import { firstOfMonth } from './i18n.js?v=1.0.0-12';
import { zoomable } from './lightbox.js?v=1.0.0-12';
import { BRIGHT_MAG, closeApproaches } from './near.js?v=1.0.0-12';
import { moonQuarterTime } from './sky.js?v=1.0.0-12';

export const css = 'css/tab-agenda.css';

export const strings = {
    fr: {
        'ag.note': 'Dates et heures calculées pour {site}, dans le fuseau horaire du lieu.',
        'ag.eclipses': 'Éclipses visibles d’ici',
        'ag.eclipsesHint': 'Les trois prochaines éclipses de Soleil et les trois prochaines éclipses de Lune visibles de ce lieu, plus la prochaine éclipse totale de Lune si elle vient après. Faites défiler vers la droite.',
        'ag.noEclipse': 'Aucune éclipse visible de ce lieu dans les dix ans qui viennent.',
        'ag.solar.partial': 'Éclipse partielle de Soleil',
        'ag.solar.annular': 'Éclipse annulaire de Soleil',
        'ag.solar.total': 'Éclipse totale de Soleil',
        'ag.lunar.penumbral': 'Éclipse de Lune par la pénombre',
        'ag.lunar.partial': 'Éclipse partielle de Lune',
        'ag.lunar.total': 'Éclipse totale de Lune',
        'ag.obscSun': 'du disque du Soleil caché au maximum, vu d’ici',
        'ag.obscSunEdge': 'du disque du Soleil caché {when}, au mieux d’ici',
        'ag.obscMoon': 'du disque de la Lune dans l’ombre au maximum',
        'ag.obscMoonEdge': 'du disque de la Lune dans l’ombre {when}, au mieux d’ici',
        'ag.penumbralOnly': 'La Lune ne traverse que la pénombre de la Terre : un assombrissement léger, souvent à peine perceptible.',
        'ag.totality': 'Lune entièrement dans l’ombre pendant {duration}.',
        'ag.solarTotality': 'Soleil entièrement caché pendant {duration}.',
        'ag.annularity': 'Anneau de Soleil visible pendant {duration}.',
        'ag.colPhase': 'Étape',
        'ag.colTime': 'Heure',
        'ag.colAlt': 'Hauteur',
        'ag.begin': 'Début',
        'ag.max': 'Maximum',
        'ag.end': 'Fin',
        'ag.totalBegin': 'Début de la totalité',
        'ag.totalEnd': 'Fin de la totalité',
        'ag.annularBegin': 'Début de la phase annulaire',
        'ag.annularEnd': 'Fin de la phase annulaire',
        'ag.penBegin': 'Entrée dans la pénombre',
        'ag.parBegin': 'Entrée dans l’ombre',
        'ag.parEnd': 'Sortie de l’ombre',
        'ag.penEnd': 'Sortie de la pénombre',
        'ag.below': 'sous l’horizon',
        'ag.sunNotUp': 'Soleil pas encore levé',
        'ag.sunDown': 'Soleil couché',
        'ag.moonNotUp': 'Lune pas encore levée',
        'ag.moonDown': 'Lune couchée',
        'ag.sunsetDuring': 'Le Soleil se couche à {time}, pendant l’éclipse.',
        'ag.sunriseDuring': 'Le Soleil se lève à {time}, l’éclipse déjà commencée.',
        'ag.moonsetDuring': 'La Lune se couche à {time}, pendant l’éclipse.',
        'ag.moonriseDuring': 'La Lune se lève à {time}, l’éclipse déjà commencée.',
        'ag.maxHiddenSun': 'Le maximum ({pct} du disque caché, à {time}) se produit sous l’horizon.',
        'ag.maxHiddenMoon': 'Le maximum ({pct} du disque dans l’ombre, à {time}) se produit sous l’horizon.',
        'ag.umbraHidden': 'Le passage dans l’ombre ({pct} du disque au maximum) se déroule entièrement sous l’horizon ici.',
        'ag.maxHiddenPenumbra': 'Le maximum, à {time}, se produit sous l’horizon.',
        'ag.about': 'environ',
        'ag.atSunset': 'au coucher du Soleil',
        'ag.atSunrise': 'au lever du Soleil',
        'ag.atMoonset': 'au coucher de la Lune',
        'ag.atMoonrise': 'au lever de la Lune',
        'ag.discMax': 'Disque au maximum, zénith en haut',
        'ag.disc.sunset': 'Disque quand le Soleil touche l’horizon ({time}), zénith en haut',
        'ag.disc.sunrise': 'Disque quand le Soleil se dégage de l’horizon ({time}), zénith en haut',
        'ag.disc.moonset': 'Disque au coucher de la Lune ({time}), zénith en haut',
        'ag.disc.moonrise': 'Disque au lever de la Lune ({time}), zénith en haut',
        'ag.discSunTitle': 'Dessin du Soleil en partie caché par la Lune, tel qu’on le voit d’ici, zénith en haut',
        'ag.discMoonTitle': 'Dessin de la Lune dans l’ombre de la Terre, telle qu’on la voit d’ici, zénith en haut',
        'ag.horizon': 'horizon',
        'ag.legSun': 'Soleil',
        'ag.legNewMoon': 'Lune',
        'ag.legMoon': 'Lune',
        'ag.legUmbra': 'ombre de la Terre',
        'ag.legPenumbra': 'pénombre',
        'ag.safety': 'Jamais sans filtre solaire certifié, même pendant l’éclipse : lunettes d’éclipse pour les yeux, filtre placé devant l’instrument.',
        'ag.visible': 'Visible d’ici : {list}.',
        'ag.vis.total.all': 'toute la totalité',
        'ag.vis.total.part': 'une partie de la totalité',
        'ag.vis.partial.all': 'toute la phase partielle',
        'ag.vis.partial.part': 'une partie de la phase partielle',
        'ag.vis.penumbral.all': 'toute la phase de pénombre',
        'ag.vis.penumbral.part': 'une partie de la phase de pénombre',
        'ag.fiche': 'Voir la fiche',
        'ag.agenda': 'Agenda des 12 prochains mois',
        'ag.filters': 'Catégories affichées',
        'ag.cat.moon': 'Phases de la Lune',
        'ag.cat.apsis': 'Périgées et apogées',
        'ag.cat.planets': 'Planètes',
        'ag.cat.near': 'Rapprochements',
        'ag.cat.seasons': 'Saisons',
        'ag.cat.eclipses': 'Éclipses',
        'ag.cat.showers': 'Étoiles filantes',
        'ag.empty': 'Aucun événement pour les catégories choisies.',
        'ag.more': 'Afficher les {n} mois suivants',
        'ag.less': 'Replier l’agenda sur les {n} premiers mois',
        'ag.today': 'aujourd’hui',
        'ag.tomorrow': 'demain',
        'ag.past': 'passé',
        'ag.perigee': 'Périgée de la Lune',
        'ag.apogee': 'Apogée de la Lune',
        'ag.apsisDist': 'À {dist} de la Terre.',
        'ag.nearPerigee': 'Super Lune : tout près de son point le plus proche de la Terre ({dist}), elle paraît un peu plus grosse.',
        'ag.of': 'de {name}',
        'ag.ofVowel': 'd’{name}',
        'ag.opposition': 'Opposition {of}',
        'ag.oppositionNote': 'Au plus près de la Terre, à quelques jours d’écart, et dans le ciel toute la nuit : magnitude {mag}.',
        'ag.solarConj': 'Conjonction {of} avec le Soleil',
        'ag.solarConjNote': 'Derrière le Soleil : inobservable pendant plusieurs semaines.',
        'ag.infConj': 'Conjonction inférieure {of}',
        'ag.infConjNote': 'Entre la Terre et le Soleil : inobservable.',
        'ag.supConj': 'Conjonction supérieure {of}',
        'ag.supConjNote': 'Derrière le Soleil : inobservable.',
        'ag.elongation': 'Plus grande élongation {of}',
        'ag.elongEvening': 'À {angle} du Soleil : à chercher le soir, après le coucher du Soleil.',
        'ag.elongMorning': 'À {angle} du Soleil : à chercher le matin, avant le lever du Soleil.',
        'ag.theMoon': 'La Lune',
        'ag.near': '{first} près {of}',
        'ag.nearGap': 'Écart de {sep}, soit {n} largeurs de Lune.',
        'ag.nearGapSmall': 'Écart de {sep}, soit {n} largeur de Lune.',
        'ag.nearWhere': 'Vu d’ici, à {alt} de hauteur, direction {dir}.',
        'ag.nearEye': 'Visible à l’œil nu.',
        'ag.nearGear': '{planet} est de magnitude {mag} : instrument nécessaire.',
        'ag.nearFits': 'Les deux tiennent ensemble dans le champ de : {list}.',
        'ag.occult': 'La Lune passe devant {planet}',
        'ag.occultBoth': 'Vue d’ici, la planète disparaît à {start} et réapparaît à {end}.',
        'ag.occultStart': 'Vue d’ici, la planète disparaît à {start}. Elle réapparaît en plein jour ou trop bas.',
        'ag.occultEnd': 'Vue d’ici, la planète réapparaît à {end}. Elle a disparu en plein jour ou trop bas.',
        'ag.occultNone': 'Vue d’ici, la planète disparaît et réapparaît en plein jour ou trop bas.',
        'ag.season.mar': 'Équinoxe de mars',
        'ag.season.jun': 'Solstice de juin',
        'ag.season.sep': 'Équinoxe de septembre',
        'ag.season.dec': 'Solstice de décembre',
        'ag.seasonStart.spring': 'Début du printemps dans cet hémisphère.',
        'ag.seasonStart.summer': 'Début de l’été dans cet hémisphère.',
        'ag.seasonStart.autumn': 'Début de l’automne dans cet hémisphère.',
        'ag.seasonStart.winter': 'Début de l’hiver dans cet hémisphère.',
        'ag.eclipseSunRow': '{pct} du disque caché au maximum, vu d’ici.',
        'ag.eclipseSunRowEdge': 'Environ {pct} du disque caché {when}, au mieux d’ici.',
        'ag.shower': '{name} : maximum',
        'ag.showerNight': 'À observer dans la nuit du {day}.',
        'ag.showerActive': 'Pluie active du {from} au {to}.',
        'ag.showerZhr': 'Jusqu’à {zhr} météores par heure en théorie, sous un ciel parfait avec le radiant au zénith.',
        'ag.showerPlus': 'Taux variable, parfois plus élevé.',
        'ag.showerUncertain': 'Maximum mal défini, activité variable.',
        'ag.showerMoon.low': 'Lune éclairée à {pct}, peu gênante.',
        'ag.showerMoon.mid': 'Lune éclairée à {pct}, gênante.',
        'ag.showerMoon.high': 'Lune éclairée à {pct}, très gênante.',
        'ag.showerRadiant': 'Radiant à {alt} de hauteur au milieu de la nuit.',
        'ag.showerRadiantBest.start': 'Radiant à {alt} de hauteur au milieu de la nuit, plus haut en début de nuit ({best}).',
        'ag.showerRadiantBest.end': 'Radiant à {alt} de hauteur au milieu de la nuit, plus haut en fin de nuit ({best}).',
        'ag.showerRadiantRise.start': 'Radiant sous l’horizon au milieu de la nuit, mais à {best} en début de nuit.',
        'ag.showerRadiantRise.end': 'Radiant sous l’horizon au milieu de la nuit, mais à {best} en fin de nuit.',
        'ag.showerLow': 'Radiant trop bas : {alt} au mieux pendant la nuit.',
        'ag.showerBelow': 'Radiant trop bas : il reste sous l’horizon toute la nuit.',
        'ag.transit': 'Prochain transit de Mercure devant le Soleil',
        'ag.transitWhen': '{date}, de {start} à {end}.',
        'ag.transitVisible': 'Soleil à {alt} de hauteur ici au milieu du transit : observable avec un instrument muni d’un filtre solaire.',
        'ag.transitHidden': 'Soleil sous l’horizon ici au milieu du transit.'
    },
    en: {
        'ag.note': 'Dates and times computed for {site}, in the local time zone of the site.',
        'ag.eclipses': 'Eclipses visible from here',
        'ag.eclipsesHint': 'The next three solar eclipses and the next three lunar eclipses visible from this site, plus the next total lunar eclipse if it comes later. Scroll to the right.',
        'ag.noEclipse': 'No eclipse visible from this site in the coming ten years.',
        'ag.solar.partial': 'Partial solar eclipse',
        'ag.solar.annular': 'Annular solar eclipse',
        'ag.solar.total': 'Total solar eclipse',
        'ag.lunar.penumbral': 'Penumbral lunar eclipse',
        'ag.lunar.partial': 'Partial lunar eclipse',
        'ag.lunar.total': 'Total lunar eclipse',
        'ag.obscSun': 'of the Sun’s disk covered at maximum, as seen from here',
        'ag.obscSunEdge': 'of the Sun’s disk covered {when}, at best from here',
        'ag.obscMoon': 'of the Moon’s disk inside the shadow at maximum',
        'ag.obscMoonEdge': 'of the Moon’s disk inside the shadow {when}, at best from here',
        'ag.penumbralOnly': 'The Moon only crosses the Earth’s penumbra: a slight dimming, often barely noticeable.',
        'ag.totality': 'Moon entirely inside the shadow for {duration}.',
        'ag.solarTotality': 'Sun entirely covered for {duration}.',
        'ag.annularity': 'Ring of fire visible for {duration}.',
        'ag.colPhase': 'Stage',
        'ag.colTime': 'Time',
        'ag.colAlt': 'Altitude',
        'ag.begin': 'Start',
        'ag.max': 'Maximum',
        'ag.end': 'End',
        'ag.totalBegin': 'Totality begins',
        'ag.totalEnd': 'Totality ends',
        'ag.annularBegin': 'Annular phase begins',
        'ag.annularEnd': 'Annular phase ends',
        'ag.penBegin': 'Enters the penumbra',
        'ag.parBegin': 'Enters the shadow',
        'ag.parEnd': 'Leaves the shadow',
        'ag.penEnd': 'Leaves the penumbra',
        'ag.below': 'below the horizon',
        'ag.sunNotUp': 'Sun not yet risen',
        'ag.sunDown': 'Sun already set',
        'ag.moonNotUp': 'Moon not yet risen',
        'ag.moonDown': 'Moon already set',
        'ag.sunsetDuring': 'The Sun sets at {time}, during the eclipse.',
        'ag.sunriseDuring': 'The Sun rises at {time}, with the eclipse already under way.',
        'ag.moonsetDuring': 'The Moon sets at {time}, during the eclipse.',
        'ag.moonriseDuring': 'The Moon rises at {time}, with the eclipse already under way.',
        'ag.maxHiddenSun': 'The maximum ({pct} of the disk covered, at {time}) happens below the horizon.',
        'ag.maxHiddenMoon': 'The maximum ({pct} of the disk inside the shadow, at {time}) happens below the horizon.',
        'ag.umbraHidden': 'The passage through the shadow ({pct} of the disk at maximum) happens entirely below the horizon here.',
        'ag.maxHiddenPenumbra': 'The maximum, at {time}, happens below the horizon.',
        'ag.about': 'about',
        'ag.atSunset': 'at sunset',
        'ag.atSunrise': 'at sunrise',
        'ag.atMoonset': 'at moonset',
        'ag.atMoonrise': 'at moonrise',
        'ag.discMax': 'View at maximum, as you see it',
        'ag.disc.sunset': 'View as the Sun touches the horizon ({time})',
        'ag.disc.sunrise': 'View as the Sun clears the horizon ({time})',
        'ag.disc.moonset': 'View at moonset ({time})',
        'ag.disc.moonrise': 'View at moonrise ({time})',
        'ag.discSunTitle': 'Drawing of the Sun partly covered by the Moon, as seen from here, zenith up',
        'ag.discMoonTitle': 'Drawing of the Moon inside the Earth’s shadow, as seen from here, zenith up',
        'ag.horizon': 'horizon',
        'ag.legSun': 'Sun',
        'ag.legNewMoon': 'Moon',
        'ag.legMoon': 'Moon',
        'ag.legUmbra': 'Earth’s shadow',
        'ag.legPenumbra': 'penumbra',
        'ag.safety': 'Never look without a certified solar filter, even during the eclipse: eclipse glasses for your eyes, a filter over the front of the instrument.',
        'ag.visible': 'Visible from here: {list}.',
        'ag.vis.total.all': 'all of totality',
        'ag.vis.total.part': 'part of totality',
        'ag.vis.partial.all': 'the whole partial phase',
        'ag.vis.partial.part': 'part of the partial phase',
        'ag.vis.penumbral.all': 'the whole penumbral phase',
        'ag.vis.penumbral.part': 'part of the penumbral phase',
        'ag.fiche': 'See the details',
        'ag.agenda': 'Calendar for the next 12 months',
        'ag.filters': 'Categories shown',
        'ag.cat.moon': 'Moon phases',
        'ag.cat.apsis': 'Perigees and apogees',
        'ag.cat.planets': 'Planets',
        'ag.cat.near': 'Close pairings',
        'ag.cat.seasons': 'Seasons',
        'ag.cat.eclipses': 'Eclipses',
        'ag.cat.showers': 'Meteor showers',
        'ag.empty': 'No event for the selected categories.',
        'ag.more': 'Show the next {n} months',
        'ag.less': 'Show only the first {n} months',
        'ag.today': 'today',
        'ag.tomorrow': 'tomorrow',
        'ag.past': 'past',
        'ag.perigee': 'Lunar perigee',
        'ag.apogee': 'Lunar apogee',
        'ag.apsisDist': '{dist} from the Earth.',
        'ag.nearPerigee': 'Supermoon: near its closest point to Earth ({dist}), it looks slightly bigger.',
        'ag.of': 'of {name}',
        'ag.ofVowel': 'of {name}',
        'ag.opposition': '{planet} at opposition',
        'ag.oppositionNote': 'Closest to the Earth, give or take a few days, and up all night: magnitude {mag}.',
        'ag.solarConj': '{planet} in conjunction with the Sun',
        'ag.solarConjNote': 'Behind the Sun: not observable for several weeks.',
        'ag.infConj': 'Inferior conjunction of {planet}',
        'ag.infConjNote': 'Between the Earth and the Sun: not observable.',
        'ag.supConj': 'Superior conjunction of {planet}',
        'ag.supConjNote': 'Behind the Sun: not observable.',
        'ag.elongation': 'Greatest elongation of {planet}',
        'ag.elongEvening': '{angle} from the Sun: look for it in the evening, after sunset.',
        'ag.elongMorning': '{angle} from the Sun: look for it in the morning, before sunrise.',
        'ag.theMoon': 'The Moon',
        'ag.near': '{first} near {planet}',
        'ag.nearGap': '{sep} apart, or {n} Moon widths.',
        'ag.nearGapSmall': '{sep} apart, or {n} Moon widths.',
        'ag.nearWhere': 'As seen from here, {alt} high, toward the {dir}.',
        'ag.nearEye': 'Visible to the naked eye.',
        'ag.nearGear': '{planet} is magnitude {mag}: you need binoculars or a telescope.',
        'ag.nearFits': 'Both fit in the field of view of: {list}.',
        'ag.occult': 'The Moon passes in front of {planet}',
        'ag.occultBoth': 'As seen from here, the planet disappears at {start} and reappears at {end}.',
        'ag.occultStart': 'As seen from here, the planet disappears at {start}. It reappears in daylight or too low.',
        'ag.occultEnd': 'As seen from here, the planet reappears at {end}. It disappeared in daylight or too low.',
        'ag.occultNone': 'As seen from here, the planet disappears and reappears in daylight or too low.',
        'ag.season.mar': 'March equinox',
        'ag.season.jun': 'June solstice',
        'ag.season.sep': 'September equinox',
        'ag.season.dec': 'December solstice',
        'ag.seasonStart.spring': 'Spring begins in this hemisphere.',
        'ag.seasonStart.summer': 'Summer begins in this hemisphere.',
        'ag.seasonStart.autumn': 'Fall begins in this hemisphere.',
        'ag.seasonStart.winter': 'Winter begins in this hemisphere.',
        'ag.eclipseSunRow': '{pct} of the disk covered at maximum, as seen from here.',
        'ag.eclipseSunRowEdge': 'About {pct} of the disk covered {when}, at best from here.',
        'ag.shower': '{name} peak',
        'ag.showerNight': 'Peak night: {day}.',
        'ag.showerActive': 'Shower active from {from} to {to}.',
        'ag.showerZhr': 'Up to {zhr} meteors per hour in theory, under a perfect sky with their starting point (the radiant) straight overhead.',
        'ag.showerPlus': 'Variable rate, sometimes higher.',
        'ag.showerUncertain': 'Poorly defined maximum, variable activity.',
        'ag.showerMoon.low': 'Moon {pct} lit: it will not get in the way.',
        'ag.showerMoon.mid': 'Moon {pct} lit: it will hide the faint ones.',
        'ag.showerMoon.high': 'Moon {pct} lit: its glare will hide most of them.',
        'ag.showerRadiant': 'Radiant {alt} high in the middle of the night.',
        'ag.showerRadiantBest.start': 'Radiant {alt} high in the middle of the night, higher at nightfall ({best}).',
        'ag.showerRadiantBest.end': 'Radiant {alt} high in the middle of the night, higher at the end of the night ({best}).',
        'ag.showerRadiantRise.start': 'Radiant below the horizon in the middle of the night, but {best} high at nightfall.',
        'ag.showerRadiantRise.end': 'Radiant below the horizon in the middle of the night, but {best} high at the end of the night.',
        'ag.showerLow': 'Radiant too low: {alt} at best during the night.',
        'ag.showerBelow': 'Radiant too low: it stays below the horizon all night.',
        'ag.transit': 'Next transit of Mercury across the Sun',
        'ag.transitWhen': '{date}, from {start} to {end}.',
        'ag.transitVisible': 'Sun {alt} high here at mid-transit: observable with an instrument fitted with a solar filter.',
        'ag.transitHidden': 'Sun below the horizon here at mid-transit.'
    }
};

// --- Constantes ----------------------------------------------------------------

const DAY_S = 86400;
const DAY_MS = 86400000;

// Rayons du Soleil et de la Lune en kilometres : ils donnent la taille
// apparente des disques dans les dessins.
const SUN_RADIUS_KM = 695700;
const MOON_RADIUS_KM = 1737.4;

// Rayon moyen de l'ombre de la Terre a la distance de la Lune, en rayons
// lunaires. Simple garde-fou : le rayon est normalement deduit de chaque
// eclipse (voir describeLunar).
const UMBRA_TYPICAL = 2.7;

// Fenetres de recherche.
const WINDOW_DAYS = 366;
const ECLIPSE_YEARS = 10;
const ECLIPSES_KEPT = 3;

// Un radiant qui ne depasse pas cette hauteur de toute la nuit est juge trop
// bas pour que la pluie d'etoiles filantes vaille le deplacement.
const RADIANT_MIN_ALT = 15;

const OUTER = ['Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const INNER = ['Mercury', 'Venus'];
const CATEGORIES = ['moon', 'apsis', 'planets', 'near', 'seasons', 'eclipses', 'showers'];

// Largeur de la pleine Lune en degres : une mesure que chacun a sous les yeux.
const MOON_WIDTH = 0.52;

const LOCALES = { fr: 'fr-FR', en: 'en-US' };

// --- Etat de la rubrique -------------------------------------------------------
// render() est rappele regulierement : ce qui suit doit lui survivre.

// Categories masquees par le visiteur. Les perigees et apogees le sont au
// depart : ils allongent la liste d'un quart pour peu d'interet. Une pleine
// Lune ou une nouvelle Lune proche du perigee le signale de toute facon.
const hidden = new Set(['apsis']);

// L'agenda s'ouvre sur ses premiers mois ; un bouton deplie les suivants.
const MONTHS_SHOWN = 3;
let expanded = false;

// Resultats des recherches, par lieu et par jour.
const cache = new Map();

let uid = 0;

// --- Petits outils -------------------------------------------------------------

const toSec = (date) => date.getTime() / 1000;
const toDate = (seconds) => new Date(seconds * 1000);

/** Ramene un ecart d'angle en degres dans l'intervalle -180 a +180. */
function wrap180(angle) {
    return ((((angle + 180) % 360) + 360) % 360) - 180;
}

/** Aire commune a deux disques de rayons r1 et r2 dont les centres sont a d. */
function lensArea(r1, r2, d) {
    if (d >= r1 + r2) {
        return 0;
    }
    if (d <= Math.abs(r1 - r2)) {
        const small = Math.min(r1, r2);
        return Math.PI * small * small;
    }
    const a = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
    const b = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
    const k = Math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2));
    return r1 * r1 * a + r2 * r2 * b - 0.5 * k;
}

/** Racine d'une fonction croissante entre lo et hi, par dichotomie. */
function bisect(fn, lo, hi) {
    let a = lo;
    let b = hi;
    for (let i = 0; i < 50; i += 1) {
        const mid = (a + b) / 2;
        if (fn(mid) < 0) {
            a = mid;
        } else {
            b = mid;
        }
    }
    return (a + b) / 2;
}

/** Appelle une recherche d'Astronomy Engine ; rend null si elle echoue. */
function attempt(search) {
    try {
        return search();
    } catch {
        return null;
    }
}

/**
 * Debut de la journee en cours dans le fuseau du site. Les evenements du jour
 * deja passes restent ainsi affiches jusqu'au lendemain.
 */
function localDayStart(ctx, now) {
    const minute = Math.floor(now.getTime() / 60000) * 60000;
    const p = ctx.partsInZone(now, ctx.tz);
    let start = new Date(minute - (p.hour * 60 + p.minute) * 60000);
    // Un changement d'heure dans la journee decale ce calcul : on le rattrape.
    const q = ctx.partsInZone(start, ctx.tz);
    if (q.hour !== 0 || q.minute !== 0) {
        const off = q.hour >= 12 ? (24 - q.hour) * 60 - q.minute : -(q.hour * 60 + q.minute);
        start = new Date(start.getTime() + off * 60000);
    }
    return start;
}

function dayKey(parts) {
    return `${parts.year}-${parts.month}-${parts.day}`;
}

// --- Geometrie des eclipses ------------------------------------------------------

/** Hauteur, azimut et distance d'un corps vu du site, sans refraction. */
function flat(A, body, date, observer) {
    const eq = A.Equator(body, date, observer, true, true);
    const hor = A.Horizon(date, observer, eq.ra, eq.dec);
    return { alt: hor.altitude, az: hor.azimuth, dist: eq.dist };
}

/** Rayon apparent, en degres, d'une sphere de rayon donne vue a cette distance (UA). */
function angularRadius(A, radiusKm, distAu) {
    return Math.asin(radiusKm / (distAu * A.KM_PER_AU)) * A.RAD2DEG;
}

/**
 * Disques du Soleil et de la Lune a un instant, vus du site, zenith en haut.
 * Les longueurs sont en rayons solaires, x vers la droite et y vers le haut :
 *   dx, dy       centre de la Lune par rapport au centre du Soleil
 *   ratio        rayon de la Lune
 *   obscuration  part du disque solaire cachee, deduite des deux disques
 *   horizon      hauteur apparente du centre du Soleil (refraction comprise)
 */
function solarGeometry(ctx, date) {
    const A = ctx.Astronomy;
    const sun = flat(A, 'Sun', date, ctx.observer);
    const moon = flat(A, 'Moon', date, ctx.observer);
    const rSun = angularRadius(A, SUN_RADIUS_KM, sun.dist);
    const rMoon = angularRadius(A, MOON_RADIUS_KM, moon.dist);
    const dx = wrap180(moon.az - sun.az) * Math.cos(sun.alt * A.DEG2RAD) / rSun;
    const dy = (moon.alt - sun.alt) / rSun;
    const ratio = rMoon / rSun;
    const apparent = ctx.sky.horizontal('Sun', date, ctx.observer).alt;
    return {
        dx,
        dy,
        ratio,
        obscuration: lensArea(1, ratio, Math.hypot(dx, dy)) / Math.PI,
        altitude: apparent,
        horizon: apparent / rSun
    };
}

/**
 * Centre de l'ombre de la Terre par rapport au centre de la Lune a un
 * instant, vu du site, zenith en haut. Longueurs en rayons lunaires, x vers
 * la droite et y vers le haut. L'ombre est centree sur le point du ciel
 * oppose au Soleil ; la parallaxe deplace la Lune et son ombre du meme angle,
 * les directions sont donc prises du centre de la Terre.
 *   x, y, d   position et distance du centre de l'ombre
 *   sun       rayon apparent du Soleil, qui donne la largeur de la penombre
 */
function shadowOffset(ctx, date) {
    const A = ctx.Astronomy;
    const time = A.MakeTime(date);
    const moon = A.GeoMoon(time);
    const sun = A.GeoVector('Sun', time, true);
    const anti = new A.Vector(-sun.x, -sun.y, -sun.z, time);
    const rot = A.Rotation_EQJ_HOR(time, ctx.observer);
    const hm = A.HorizonFromVector(A.RotateVector(rot, moon), '');
    const ha = A.HorizonFromVector(A.RotateVector(rot, anti), '');
    const rMoon = angularRadius(A, MOON_RADIUS_KM, moon.Length());
    const x = wrap180(ha.lon - hm.lon) * Math.cos(hm.lat * A.DEG2RAD) / rMoon;
    const y = (ha.lat - hm.lat) / rMoon;
    return { x, y, d: Math.hypot(x, y), sun: angularRadius(A, SUN_RADIUS_KM, sun.Length()) / rMoon };
}

// --- Eclipses de Soleil ----------------------------------------------------------

/**
 * Met en forme une eclipse de Soleil locale rendue par Astronomy Engine.
 * Chaque etape porte son heure (secondes Unix) et la hauteur du Soleil. Quand
 * le maximum se produit sous l'horizon, "shown" designe le meilleur moment
 * visible du site : le coucher ou le lever du Soleil.
 */
function describeSolar(ctx, info) {
    const A = ctx.Astronomy;
    const step = (event) => (event ? { t: toSec(event.time.date), alt: event.altitude } : null);
    const begin = step(info.partial_begin);
    const peak = step(info.peak);
    const end = step(info.partial_end);
    const span = (end.t - begin.t) / DAY_S + 0.02;

    // Lever ou coucher du Soleil pendant l'eclipse.
    let rise = null;
    let set = null;
    if (begin.alt <= 0 || peak.alt <= 0 || end.alt <= 0) {
        const up = attempt(() => A.SearchRiseSet('Sun', ctx.observer, +1, info.partial_begin.time, span));
        const down = attempt(() => A.SearchRiseSet('Sun', ctx.observer, -1, info.partial_begin.time, span));
        rise = up ? toSec(up.date) : null;
        set = down ? toSec(down.date) : null;
    }

    // Instant montre par le dessin. Sous l'horizon au maximum, on prend le
    // moment ou le centre du Soleil passe l'horizon : l'astre est alors pose
    // dessus, la refraction le relevant d'environ un diametre.
    let shown = { t: peak.t, how: 'max', obscuration: info.obscuration };
    if (peak.alt <= 0) {
        const edge = begin.alt > 0
            ? attempt(() => A.SearchAltitude('Sun', ctx.observer, -1, info.partial_begin.time, span, 0))
            : attempt(() => A.SearchAltitude('Sun', ctx.observer, +1, info.peak.time, span, 0));
        if (edge) {
            shown = { t: toSec(edge.date), how: begin.alt > 0 ? 'sunset' : 'sunrise', obscuration: null };
        }
    }
    const geo = solarGeometry(ctx, toDate(shown.t));
    if (shown.obscuration === null) {
        shown.obscuration = geo.obscuration;
    }

    return {
        type: 'solar',
        id: `ag-eclipse-s${Math.round(peak.t)}`,
        kind: info.kind,
        obscuration: info.obscuration,
        t: peak.t,
        begin,
        peak,
        end,
        totalBegin: step(info.total_begin),
        totalEnd: step(info.total_end),
        rise,
        set,
        shown,
        geo
    };
}

/** Les prochaines eclipses de Soleil dont une partie au moins se voit du site. */
function solarEclipses(ctx, from) {
    const A = ctx.Astronomy;
    const limit = from.getTime() + ECLIPSE_YEARS * 365.25 * DAY_MS;
    const found = [];
    let info = attempt(() => A.SearchLocalSolarEclipse(from, ctx.observer));
    for (let guard = 0; info && guard < 60 && found.length < ECLIPSES_KEPT; guard += 1) {
        if (info.peak.time.date.getTime() > limit) {
            break;
        }
        const visible = info.partial_begin.altitude > 0 || info.peak.altitude > 0 || info.partial_end.altitude > 0;
        if (visible) {
            found.push(describeSolar(ctx, info));
        }
        const previous = info.peak.time;
        info = attempt(() => A.NextLocalSolarEclipse(previous, ctx.observer));
    }
    return found;
}

// --- Eclipses de Lune ------------------------------------------------------------

/**
 * Dit si la Lune est levee pendant une phase : "all" (du debut a la fin),
 * "part" ou "none". La hauteur est relevee toutes les cinq minutes.
 */
function moonUpDuring(ctx, phase) {
    if (!phase) {
        return null;
    }
    let up = 0;
    let count = 0;
    for (let t = phase.start; t <= phase.end + 1; t += 300) {
        count += 1;
        if (ctx.sky.horizontal('Moon', toDate(t), ctx.observer).alt > 0) {
            up += 1;
        }
    }
    if (up === 0) {
        return 'none';
    }
    return up === count ? 'all' : 'part';
}

/**
 * Met en forme une eclipse de Lune. Astronomy Engine donne le maximum, la
 * demi-duree de chaque phase et l'obscuration, c'est-a-dire la part du disque
 * dans l'ombre au maximum. Le dessin en est tire ainsi :
 *   - la direction et la distance du centre de l'ombre viennent des positions
 *     de la Lune et du Soleil (shadowOffset) ;
 *   - pour une eclipse partielle, le rayon de l'ombre est celui qui redonne
 *     exactement l'obscuration de la bibliotheque pour cette distance ;
 *   - pour une eclipse totale, ou l'obscuration vaut 1 et ne dit rien du
 *     rayon, il vient de l'instant d'entree dans l'ombre : le bord de l'ombre
 *     touche alors la Lune, son rayon vaut la distance des centres moins un
 *     rayon lunaire. Les deux methodes s'accordent a un centieme de rayon
 *     lunaire pres sur les eclipses partielles ;
 *   - le rayon de la penombre vient de meme de l'instant d'entree dans la
 *     penombre ; pour une eclipse par la penombre, l'ombre est plus etroite
 *     d'un diametre apparent du Soleil.
 * Rend null si la Lune reste couchee pendant toute l'eclipse.
 */
function describeLunar(ctx, info) {
    const A = ctx.Astronomy;
    const peak = toSec(info.peak.date);
    const phase = (minutes) => (minutes > 0 ? { start: peak - minutes * 60, end: peak + minutes * 60 } : null);
    const pen = phase(info.sd_penum);
    const par = phase(info.sd_partial);
    const tot = phase(info.sd_total);
    if (!pen) {
        return null;
    }
    // La penombre englobe les autres phases : si la Lune reste couchee tout
    // du long, inutile d'aller plus loin.
    const seenPenumbral = moonUpDuring(ctx, pen);
    if (seenPenumbral === 'none') {
        return null;
    }
    const seen = { penumbral: seenPenumbral, partial: moonUpDuring(ctx, par), total: moonUpDuring(ctx, tot) };

    const altAt = (t) => ctx.sky.horizontal('Moon', toDate(t), ctx.observer).alt;
    const step = (t) => ({ t, alt: altAt(t) });
    const span = (pen.end - pen.start) / DAY_S + 0.02;
    const up = attempt(() => A.SearchRiseSet('Moon', ctx.observer, +1, toDate(pen.start), span));
    const down = attempt(() => A.SearchRiseSet('Moon', ctx.observer, -1, toDate(pen.start), span));
    const rise = up ? toSec(up.date) : null;
    const set = down ? toSec(down.date) : null;

    // Rayons de la penombre et de l'ombre, en rayons lunaires.
    const atPeak = shadowOffset(ctx, toDate(peak));
    const penumbra = shadowOffset(ctx, toDate(pen.start)).d - 1;
    let umbra = penumbra - 2 * atPeak.sun;
    if (info.kind === 'partial' && info.obscuration > 0 && info.obscuration < 1) {
        umbra = bisect((k) => lensArea(1, k, atPeak.d) / Math.PI - info.obscuration,
            Math.max(0.05, atPeak.d - 1), atPeak.d + 1);
    } else if (par) {
        umbra = shadowOffset(ctx, toDate(par.start)).d - 1;
    }
    if (!(umbra > 0.5 && umbra < 5)) {
        // Garde-fou : valeur moyenne si le calcul sort des bornes plausibles.
        umbra = UMBRA_TYPICAL;
    }

    // Instant montre par le dessin : le maximum si la Lune est levee, sinon
    // son lever ou son coucher le plus proche du maximum.
    let shown = { t: peak, how: 'max' };
    if (altAt(peak) <= 0) {
        const edges = [];
        if (set !== null && set < peak) {
            edges.push({ t: set, how: 'moonset' });
        }
        if (rise !== null && rise > peak) {
            edges.push({ t: rise, how: 'moonrise' });
        }
        edges.sort((a, b) => Math.abs(a.t - peak) - Math.abs(b.t - peak));
        if (edges.length > 0) {
            shown = edges[0];
        }
    }
    const offset = shown.how === 'max' ? atPeak : shadowOffset(ctx, toDate(shown.t));
    shown.obscuration = shown.how === 'max'
        ? info.obscuration
        : lensArea(1, umbra, offset.d) / Math.PI;

    return {
        type: 'lunar',
        id: `ag-eclipse-l${Math.round(peak)}`,
        kind: info.kind,
        obscuration: info.obscuration,
        t: peak,
        peak: step(peak),
        pen: { start: step(pen.start), end: step(pen.end) },
        par: par ? { start: step(par.start), end: step(par.end) } : null,
        tot: tot ? { start: step(tot.start), end: step(tot.end) } : null,
        totalSeconds: tot ? tot.end - tot.start : 0,
        // Part du diametre de la Lune qui entre dans la penombre, au maximum.
        penumbralMag: (penumbra + 1 - atPeak.d) / 2,
        seen,
        rise,
        set,
        shown,
        geo: { x: offset.x, y: offset.y, umbra, penumbra: Math.max(penumbra, umbra) }
    };
}

/** Fin d'une eclipse, en secondes Unix : sortie de la penombre, ou dernier contact. */
function eclipseEnd(eclipse) {
    return eclipse.type === 'lunar' ? eclipse.pen.end.t : eclipse.end.t;
}

// En dessous de cette part du diametre lunaire, une eclipse par la penombre
// n'effleure que le bord de la Lune : rien ne s'en voit, meme en photo.
const PENUMBRAL_MIN = 0.1;

/** Vrai pour une eclipse par la penombre trop legere pour etre annoncee. */
function tooFaint(eclipse) {
    return eclipse.kind === 'penumbral' && eclipse.penumbralMag < PENUMBRAL_MIN;
}

/**
 * Les prochaines eclipses de Lune dont une partie au moins se voit du site.
 * Une eclipse par la penombre qui n'effleure que le bord de la Lune n'est pas
 * annoncee.
 * Les eclipses par la penombre, frequentes et discretes, peuvent occuper les
 * trois premieres places : la prochaine eclipse totale dont la totalite se
 * voit du site est donc ajoutee si elle n'y figure pas deja.
 */
function lunarEclipses(ctx, from) {
    const A = ctx.Astronomy;
    const limit = from.getTime() + ECLIPSE_YEARS * 365.25 * DAY_MS;
    const found = [];
    let withTotal = false;
    // La bibliotheque repart de la premiere pleine Lune qui suit l'instant
    // donne : une eclipse commencee la veille au soir et encore en cours a
    // minuit serait sautee. La recherche part donc un jour plus tot, et les
    // eclipses finies avant le debut du jour sont ecartees.
    const fromSec = toSec(from);
    let info = attempt(() => A.SearchLunarEclipse(new Date(from.getTime() - DAY_MS)));
    // Une eclipse de la veille encore en cours ne compte ni parmi les trois
    // prochaines ni comme la prochaine totale : elle sera retiree a sa fin, et
    // rien ne doit alors manquer jusqu'au lendemain.
    let kept = 0;
    for (let guard = 0; info && guard < 60 && !(kept >= ECLIPSES_KEPT && withTotal); guard += 1) {
        if (info.peak.date.getTime() > limit) {
            break;
        }
        const described = describeLunar(ctx, info);
        if (described && eclipseEnd(described) > fromSec && !tooFaint(described)) {
            const total = described.kind === 'total' && (described.seen.total === 'all' || described.seen.total === 'part');
            if (described.t < fromSec) {
                found.push(described);
            } else if (kept < ECLIPSES_KEPT || total) {
                found.push(described);
                kept += 1;
                withTotal = withTotal || total;
            }
        }
        const previous = info.peak;
        info = attempt(() => A.NextLunarEclipse(previous));
    }
    return found;
}

// --- Evenements de l'agenda ------------------------------------------------------
// Chaque evenement est un objet { t, cat, kind, ... } : t en secondes Unix,
// cat sa categorie, kind sa nature. Les textes sont composes a l'affichage,
// pour suivre la langue.

function moonEvents(A, from, until, out) {
    // Perigees de la fenetre, pour signaler les pleines et nouvelles Lunes
    // qui tombent le meme jour.
    const perigees = [];
    let apsis = attempt(() => A.SearchLunarApsis(new Date(from.getTime() - 2 * DAY_MS)));
    for (let guard = 0; apsis && guard < 40 && apsis.time.date.getTime() < until.getTime() + 2 * DAY_MS; guard += 1) {
        const t = toSec(apsis.time.date);
        const peri = apsis.kind === 0;
        if (peri) {
            perigees.push({ t, km: apsis.dist_km });
        }
        if (apsis.time.date >= from && apsis.time.date <= until) {
            out.push({ t, cat: 'apsis', kind: 'apsis', peri, km: apsis.dist_km });
        }
        const previous = apsis;
        apsis = attempt(() => A.NextLunarApsis(previous));
    }

    let quarter = attempt(() => A.SearchMoonQuarter(from));
    for (let guard = 0; quarter && guard < 70 && quarter.time.date <= until; guard += 1) {
        const t = toSec(moonQuarterTime(quarter.quarter, quarter.time).date);
        const event = { t, cat: 'moon', kind: 'quarter', quarter: quarter.quarter };
        if (quarter.quarter === 2) {
            const near = perigees.find((p) => Math.abs(p.t - t) <= DAY_S);
            if (near) {
                event.perigeeKm = near.km;
            }
        }
        out.push(event);
        const previous = quarter;
        quarter = attempt(() => A.NextMoonQuarter(previous));
    }
}

/**
 * Heure des almanachs pour une opposition (seen : 180) ou une conjonction (0) :
 * celle ou la planete, vue de la Terre, est a cette longitude du Soleil.
 * SearchRelativeLongitude raisonne vu du Soleil et sans le trajet de la lumiere :
 * a quelques dizaines de minutes pres, son resultat sert de point de depart.
 */
function seenFromEarth(A, body, seen, rough) {
    const longitude = (one, time) => A.Ecliptic(A.GeoVector(one, time, true)).elon;
    const gap = (time) => wrap180(longitude(body, time) - longitude('Sun', time) - seen);
    const sign = gap(rough.AddDays(1)) > gap(rough.AddDays(-1)) ? 1 : -1;
    return attempt(() => A.Search((time) => sign * gap(time), rough.AddDays(-2), rough.AddDays(2))) || rough;
}

/** Ajoute les instants ou une planete atteint une longitude relative donnee. */
function relativeLongitudeEvents(A, body, target, from, until, make, out) {
    // Vue de la Terre, seule une planete exterieure peut etre a l'oppose du Soleil.
    const seen = target === 0 && OUTER.includes(body) ? 180 : 0;
    let start = from;
    for (let guard = 0; guard < 12; guard += 1) {
        const time = attempt(() => A.SearchRelativeLongitude(body, target, start));
        if (!time || time.date > until) {
            return;
        }
        const exact = seenFromEarth(A, body, seen, time);
        out.push(make(toSec(exact.date), exact));
        start = new Date(time.date.getTime() + 5 * DAY_MS);
    }
}

function planetEvents(A, from, until, out) {
    for (const body of OUTER) {
        relativeLongitudeEvents(A, body, 0, from, until, (t, time) => ({
            t, cat: 'planets', kind: 'opposition', body, mag: A.Illumination(body, time).mag
        }), out);
        relativeLongitudeEvents(A, body, 180, from, until, (t) => ({
            t, cat: 'planets', kind: 'solarConj', body
        }), out);
    }
    for (const body of INNER) {
        relativeLongitudeEvents(A, body, 0, from, until, (t) => ({ t, cat: 'planets', kind: 'infConj', body }), out);
        relativeLongitudeEvents(A, body, 180, from, until, (t) => ({ t, cat: 'planets', kind: 'supConj', body }), out);
        let start = from;
        for (let guard = 0; guard < 12; guard += 1) {
            const begin = start;
            const event = attempt(() => A.SearchMaxElongation(body, begin));
            if (!event || event.time.date > until) {
                break;
            }
            out.push({
                t: toSec(event.time.date), cat: 'planets', kind: 'elongation', body,
                evening: event.visibility === 'evening', angle: event.elongation
            });
            start = new Date(event.time.date.getTime() + 5 * DAY_MS);
        }
    }
}

/** Rapprochements visibles du site, avec ou sans instrument selon son materiel. */
async function nearEvents(ctx, from, until, out, pause) {
    const options = { faint: ctx.instruments.length > 0, comfort: ctx.minAlt, pause };
    for (const one of await closeApproaches(ctx.observer, from, until, options)) {
        // Une occultation s'annonce a l'heure ou il y a quelque chose a voir :
        // la disparition de la planete, sinon sa reapparition.
        const when = one.hidden ? one.hidden.start ?? one.hidden.end ?? one.ms : one.ms;
        // Elle n'est passee qu'une fois la planete reparue, si cela se voit.
        const over = one.hidden && one.hidden.end !== null ? one.hidden.end : when;
        out.push({
            t: when / 1000, end: over / 1000, cat: 'near', kind: 'near', first: one.a, body: one.b,
            sep: one.sep, alt: one.alt, az: one.az, dim: one.dim, mag: one.mag, occultation: one.hidden
        });
    }
}

function seasonEvents(A, from, until, out) {
    for (let year = from.getUTCFullYear(); year <= until.getUTCFullYear(); year += 1) {
        const year0 = year;
        const seasons = attempt(() => A.Seasons(year0));
        if (!seasons) {
            continue;
        }
        const list = [['mar', seasons.mar_equinox], ['jun', seasons.jun_solstice],
            ['sep', seasons.sep_equinox], ['dec', seasons.dec_solstice]];
        for (const [which, time] of list) {
            if (time.date >= from && time.date <= until) {
                out.push({ t: toSec(time.date), cat: 'seasons', kind: 'season', which });
            }
        }
    }
}

function eclipseEvents(data, from, until, out) {
    for (const eclipse of [...data.solar, ...data.lunar]) {
        // Une eclipse commencee la veille reste annoncee tant qu'elle dure, et
        // elle n'est "passee" qu'a sa fin.
        const end = eclipseEnd(eclipse);
        if (end >= toSec(from) && eclipse.t <= toSec(until)) {
            out.push({ t: eclipse.t, end, cat: 'eclipses', kind: 'eclipse', eclipse });
        }
    }
}

/**
 * Vrai pour une eclipse de la veille au soir qui vient de finir : les
 * recherches ne sont refaites qu'une fois par jour, elle est donc retiree a
 * l'affichage.
 */
function overSinceYesterday(data, eclipse, nowSec) {
    return eclipse.t < toSec(data.from) && eclipseEnd(eclipse) < nowSec;
}

/** Prochain transit de Mercure : horaires, et hauteur du Soleil au site. */
function mercuryTransit(ctx, from) {
    const transit = attempt(() => ctx.Astronomy.SearchTransit('Mercury', from));
    if (!transit) {
        return null;
    }
    return {
        start: toSec(transit.start.date),
        peak: toSec(transit.peak.date),
        finish: toSec(transit.finish.date),
        alt: ctx.sky.horizontal('Sun', transit.peak.date, ctx.observer).alt
    };
}

/**
 * Pause a attendre entre deux etapes d'un long calcul : elle rend la main a la
 * page quand il l'occupe depuis plus de 30 ms, pour que les clics et le
 * defilement passent.
 */
function pacer() {
    let last = performance.now();
    return async () => {
        if (performance.now() - last > 30) {
            await new Promise((resolve) => {
                window.setTimeout(resolve);
            });
            last = performance.now();
        }
    };
}

/**
 * Toutes les recherches de la rubrique, faites une fois par lieu et par jour.
 * Rend une promesse, gardee telle quelle : deux affichages rapproches se
 * partagent le meme calcul.
 */
function compute(ctx) {
    const now = ctx.now();
    const from = localDayStart(ctx, now);
    const today = dayKey(ctx.partsInZone(now, ctx.tz));
    const key = [
        ctx.siteId, ctx.place.lat, ctx.place.lon, ctx.place.alt, ctx.tz, today, ctx.instruments.length > 0, ctx.minAlt
    ].join('|');
    if (!cache.has(key)) {
        // Un seul jour et quelques lieux suffisent : le reste est oublie.
        if (cache.size >= 8) {
            cache.clear();
        }
        const search = searchAll(ctx, key, from);
        cache.set(key, search);
        // Un echec n'est pas retenu : le prochain affichage recommence.
        search.catch(() => cache.delete(key));
    }
    return cache.get(key);
}

/** Les recherches elles-memes. "ms" garde leur duree, pour le diagnostic. */
async function searchAll(ctx, key, from) {
    const started = performance.now();
    const pause = pacer();
    const A = ctx.Astronomy;
    const until = new Date(from.getTime() + WINDOW_DAYS * DAY_MS);
    const data = { key, from, until, solar: [], lunar: [], events: [], transit: null, showers: null, ms: 0 };
    data.solar = solarEclipses(ctx, from);
    await pause();
    data.lunar = lunarEclipses(ctx, from);
    await pause();
    moonEvents(A, from, until, data.events);
    await pause();
    planetEvents(A, from, until, data.events);
    await pause();
    await nearEvents(ctx, from, until, data.events, pause);
    await pause();
    seasonEvents(A, from, until, data.events);
    eclipseEvents(data, from, until, data.events);
    await pause();
    data.transit = mercuryTransit(ctx, from);
    data.ms = Math.round(performance.now() - started);
    return data;
}

// --- Pluies d'etoiles filantes ---------------------------------------------------

/**
 * Longitude ecliptique geometrique du Soleil rapportee a l'equinoxe J2000, en
 * degres. Le catalogue donne la longitude solaire du maximum dans ce repere,
 * alors que SearchSunLongitude travaille dans le repere de la date : en 2027,
 * l'ecart de precession vaut pres de 0,4 degre, soit plus de neuf heures sur
 * l'heure d'un maximum. La recherche se fait donc ici, avec les rotations de
 * la bibliotheque. Sans aberration, elle retrouve a la minute pres les heures
 * du calendrier de l'International Meteor Organization.
 */
function sunLongitudeJ2000(A, time) {
    const vector = A.RotateVector(A.Rotation_EQJ_ECL(), A.GeoVector('Sun', time, false));
    return A.SphereFromVector(vector).lon;
}

/** Instant ou le Soleil atteint la longitude J2000 "sol" apres l'equinoxe de mars de l'annee. */
function showerPeak(A, sol, year) {
    const seasons = attempt(() => A.Seasons(year));
    if (!seasons) {
        return null;
    }
    // Premiere estimation a vitesse constante, puis recherche a six jours pres.
    const guess = seasons.mar_equinox.AddDays((((sol % 360) + 360) % 360) * 365.2422 / 360);
    const found = attempt(() => A.Search((time) => wrap180(sunLongitudeJ2000(A, time) - sol),
        guess.AddDays(-6), guess.AddDays(6)));
    return found ? found.date : null;
}

/** Nuit du site la plus proche d'un instant : celle ou observer le maximum. */
function nightNear(ctx, date) {
    const nights = ctx.sky.nextNights(ctx.observer, new Date(date.getTime() - 18 * 3600000), 2);
    let best = null;
    for (const night of nights) {
        if (!best || Math.abs(night.middle - date) < Math.abs(best.middle - date)) {
            best = night;
        }
    }
    return best;
}

/**
 * Hauteur du radiant d'une pluie au debut, au milieu et a la fin de la partie
 * sombre d'une nuit : { mid, best, when } ou "when" (start, mid ou end) dit a
 * quel moment il est le plus haut.
 */
function radiantHeights(ctx, shower, night) {
    const altAt = (date) => ctx.sky.horizontalOfStar(shower.ra / 15, shower.dec, date, ctx.observer).alt;
    const start = altAt(night.darkStart || night.civilEnd || night.sunset);
    const mid = altAt(night.middle);
    const end = altAt(night.darkEnd || night.civilStart || night.sunrise);
    let when = 'mid';
    let best = mid;
    // Trois degres d'ecart au moins : en dessous, la nuance n'apporte rien.
    if (start > best + 3) {
        when = 'start';
        best = start;
    }
    if (end > best + 3) {
        when = 'end';
        best = end;
    }
    return { mid, best, when };
}

/** Jour "MM-JJ" du catalogue, dans l'annee voisine d'une date de reference. */
function activityDate(monthDay, reference, after) {
    const match = /^(\d{2})-(\d{2})$/.exec(monthDay || '');
    if (!match) {
        return null;
    }
    const year = reference.getUTCFullYear();
    const candidates = [-1, 0, 1].map((shift) => new Date(Date.UTC(year + shift, Number(match[1]) - 1, Number(match[2]), 12)));
    // Le debut d'activite precede le maximum, la fin le suit.
    const fitting = candidates.filter((d) => (after ? d >= reference : d <= reference));
    if (fitting.length === 0) {
        return null;
    }
    return after ? fitting[0] : fitting[fitting.length - 1];
}

/**
 * Evenements des pluies d'etoiles filantes, ou tableau vide sans catalogue.
 * Le calcul n'est lance qu'une fois par lieu et par jour, meme si deux
 * affichages se suivent de pres : le second attend le resultat du premier.
 */
function showerEvents(ctx, data) {
    if (!data.showers) {
        data.showers = computeShowers(ctx, data).then((list) => {
            if (list === null) {
                // Catalogue absent : on le redemandera au prochain affichage.
                data.showers = null;
                return [];
            }
            return list;
        });
    }
    return data.showers;
}

/** Rend la liste des evenements, ou null si le catalogue manque. */
async function computeShowers(ctx, data) {
    let list = null;
    try {
        const catalog = await ctx.catalog('showers');
        list = catalog && Array.isArray(catalog.showers) ? catalog.showers : null;
    } catch {
        list = null;
    }
    if (!list) {
        return null;
    }
    const started = performance.now();
    const pause = pacer();
    const A = ctx.Astronomy;
    const out = [];
    const year = data.from.getUTCFullYear();
    for (const shower of list) {
        if (typeof shower.sol !== 'number') {
            continue;
        }
        await pause();
        for (const y of [year - 1, year, year + 1]) {
            const peak = showerPeak(A, shower.sol, y);
            if (!peak || peak < data.from || peak > data.until) {
                continue;
            }
            const night = nightNear(ctx, peak);
            const radiant = night && typeof shower.ra === 'number' && typeof shower.dec === 'number'
                ? radiantHeights(ctx, shower, night)
                : null;
            out.push({
                t: toSec(peak),
                cat: 'showers',
                kind: 'shower',
                shower,
                night: night ? toSec(night.sunset) : null,
                moon: night ? night.moon.fraction : null,
                radiant,
                from: activityDate(shower.from, peak, false),
                to: activityDate(shower.to, peak, true)
            });
        }
    }
    data.ms += Math.round(performance.now() - started);
    return out;
}

// --- Pictogrammes ------------------------------------------------------------------
// Formes simples dessinees pour le projet, au trait de la couleur du texte.

function iconRoot(ctx) {
    return ctx.svgRoot(20, 20, '', { class: 'ag-icon', 'aria-hidden': 'true', role: null, 'aria-label': null });
}

function icon(ctx, name) {
    const { s } = ctx;
    const svg = iconRoot(ctx);
    const add = (node) => svg.appendChild(node);
    switch (name) {
        case 'new':
            add(s('circle', { cx: 10, cy: 10, r: 7, class: 'ag-stroke' }));
            break;
        case 'full':
            add(s('circle', { cx: 10, cy: 10, r: 7, class: 'ag-fill' }));
            break;
        case 'right':
        case 'moon':
            // Le demi-disque sert aussi de pictogramme a la categorie.
            add(s('circle', { cx: 10, cy: 10, r: 7, class: 'ag-stroke' }));
            add(s('path', { d: 'M10 3 A7 7 0 0 1 10 17 Z', class: 'ag-fill' }));
            break;
        case 'left':
            add(s('circle', { cx: 10, cy: 10, r: 7, class: 'ag-stroke' }));
            add(s('path', { d: 'M10 3 A7 7 0 0 0 10 17 Z', class: 'ag-fill' }));
            break;
        case 'perigee':
        case 'apogee':
        case 'apsis':
            add(s('ellipse', { cx: 10, cy: 10, rx: 8, ry: 5, class: 'ag-stroke' }));
            add(s('circle', { cx: 6.5, cy: 10, r: 2, class: 'ag-fill' }));
            add(s('circle', { cx: name === 'perigee' ? 2 : 18, cy: 10, r: 1.6, class: 'ag-fill' }));
            break;
        case 'planets':
            add(s('circle', { cx: 10, cy: 10, r: 4.5, class: 'ag-fill' }));
            add(s('ellipse', { cx: 10, cy: 10, rx: 8.5, ry: 2.6, class: 'ag-stroke', transform: 'rotate(-20 10 10)' }));
            break;
        case 'near':
            // Un croissant, et une planete toute proche.
            add(s('path', { d: 'M9.5 3.2A7 7 0 1 0 14.8 14.2A6 6 0 0 1 9.5 3.2Z', class: 'ag-fill' }));
            add(s('circle', { cx: 15.8, cy: 7.2, r: 2, class: 'ag-fill' }));
            break;
        case 'seasons':
            add(s('circle', { cx: 10, cy: 10, r: 3.4, class: 'ag-fill' }));
            for (let i = 0; i < 8; i += 1) {
                const a = (i * Math.PI) / 4;
                add(s('line', {
                    x1: ctx.px(10 + 5.4 * Math.cos(a)), y1: ctx.px(10 + 5.4 * Math.sin(a)),
                    x2: ctx.px(10 + 8.4 * Math.cos(a)), y2: ctx.px(10 + 8.4 * Math.sin(a)), class: 'ag-stroke'
                }));
            }
            break;
        case 'eclipses':
            add(s('circle', { cx: 8, cy: 10, r: 6.2, class: 'ag-stroke' }));
            add(s('circle', { cx: 12.5, cy: 10, r: 6.2, class: 'ag-fill' }));
            break;
        case 'showers':
            for (const [x, y] of [[17, 3], [12, 2], [18, 9]]) {
                add(s('line', { x1: x, y1: y, x2: x - 9, y2: y + 9, class: 'ag-stroke' }));
                add(s('circle', { cx: x - 9, cy: y + 9, r: 1.3, class: 'ag-fill' }));
            }
            break;
        default:
            // Transit : un petit point devant un grand disque.
            add(s('circle', { cx: 10, cy: 10, r: 7.5, class: 'ag-stroke' }));
            add(s('circle', { cx: 12.5, cy: 8, r: 1.5, class: 'ag-fill' }));
    }
    return svg;
}

/** Pictogramme d'un evenement. Dans l'hemisphere sud, les quartiers s'inversent. */
function eventIcon(ctx, event) {
    if (event.kind === 'quarter') {
        const south = ctx.place.lat < 0;
        const names = ['new', south ? 'left' : 'right', 'full', south ? 'right' : 'left'];
        return icon(ctx, names[event.quarter]);
    }
    if (event.kind === 'apsis') {
        return icon(ctx, event.peri ? 'perigee' : 'apogee');
    }
    return icon(ctx, event.cat);
}

// --- Dessins des disques -------------------------------------------------------------

/** Disque du Soleil en partie cache par la Lune, zenith en haut. */
function solarDisc(ctx, eclipse) {
    const { s, px, t } = ctx;
    const geo = eclipse.geo;
    const R = 46;
    const cx = 100;
    const cy = 88;
    const H = 190;
    uid += 1;
    const clipId = `ag-clip-${uid}`;
    const svg = ctx.svgRoot(200, H, t('ag.discSunTitle'), { class: 'ag-disc' });

    // L'horizon n'entre dans le dessin que si le Soleil en est tout proche.
    const horizonY = cy + geo.horizon * R;
    const withHorizon = horizonY < H - 12;
    const skyBottom = withHorizon ? Math.max(0, horizonY) : H;
    svg.appendChild(s('defs', null,
        s('clipPath', { id: clipId }, s('rect', { x: 0, y: 0, width: 200, height: px(skyBottom) }))));
    const sky = s('g', { 'clip-path': `url(#${clipId})` });
    sky.appendChild(s('circle', { class: 'ag-sun', cx, cy, r: R }));
    sky.appendChild(s('circle', {
        class: 'ag-newmoon', cx: px(cx + geo.dx * R), cy: px(cy - geo.dy * R), r: px(geo.ratio * R)
    }));
    svg.appendChild(sky);
    if (withHorizon) {
        svg.appendChild(s('rect', { class: 'ag-ground', x: 0, y: px(skyBottom), width: 200, height: px(H - skyBottom) }));
        svg.appendChild(s('line', { class: 'ag-horizon', x1: 0, y1: px(skyBottom), x2: 200, y2: px(skyBottom) }));
        svg.appendChild(s('text', { class: 'ag-disc-label', x: 196, y: px(Math.min(H - 3, skyBottom + 11)), 'text-anchor': 'end' },
            t('ag.horizon')));
    }
    return svg;
}

/** Disque de la Lune dans l'ombre et la penombre de la Terre, zenith en haut. */
function lunarDisc(ctx, eclipse) {
    const { s, px, t } = ctx;
    const geo = eclipse.geo;
    const R = 46;
    const cx = 100;
    const cy = 95;
    uid += 1;
    const clipId = `ag-clip-${uid}`;
    const svg = ctx.svgRoot(200, 190, t('ag.discMoonTitle'), { class: 'ag-disc' });
    const sx = px(cx + geo.x * R);
    const sy = px(cy - geo.y * R);
    svg.appendChild(s('defs', null, s('clipPath', { id: clipId }, s('circle', { cx, cy, r: R }))));
    // Bords de la penombre et de l'ombre, pour situer la Lune dans le cone.
    svg.appendChild(s('circle', { class: 'ag-penumbra-edge', cx: sx, cy: sy, r: px(geo.penumbra * R) }));
    svg.appendChild(s('circle', { class: 'ag-umbra-edge', cx: sx, cy: sy, r: px(geo.umbra * R) }));
    svg.appendChild(s('circle', { class: 'ag-moon', cx, cy, r: R }));
    const shade = s('g', { 'clip-path': `url(#${clipId})` });
    shade.appendChild(s('circle', { class: 'ag-penumbra', cx: sx, cy: sy, r: px(geo.penumbra * R) }));
    shade.appendChild(s('circle', { class: 'ag-umbra', cx: sx, cy: sy, r: px(geo.umbra * R) }));
    svg.appendChild(shade);
    svg.appendChild(s('circle', { class: 'ag-moon-rim', cx, cy, r: R }));
    return svg;
}

// --- Fiches des eclipses -------------------------------------------------------------

function legendItem(ctx, cls, key) {
    return ctx.h('li', null, ctx.h('span', { class: ['swatch', cls] }), ctx.t(key));
}

/** Tableau des etapes : libelle, heure du site, hauteur de l'astre. */
function stepsTable(ctx, rows, peak) {
    const { h, t, fmt, tz } = ctx;
    return h('div', { class: 'table-wrap' },
        h('table', { class: 'data ag-steps' },
            h('thead', null, h('tr', null,
                h('th', { scope: 'col' }, t('ag.colPhase')),
                h('th', { scope: 'col' }, t('ag.colTime')),
                h('th', { scope: 'col' }, t('ag.colAlt')))),
            h('tbody', null, rows.filter(Boolean).map((row) => h('tr', { class: row.step.alt > 0 ? null : 'is-dim' },
                h('th', { scope: 'row' }, t(row.label)),
                h('td', null, row.step.t < peak && fmt.date(row.step.t, tz) !== fmt.date(peak, tz) ? fmt.dateTime(fmt.minute(row.step.t), tz) : fmt.time(fmt.minute(row.step.t), tz)),
                h('td', null, row.step.alt > 0 ? fmt.deg(row.step.alt) : t(row.below)))))));
}

function solarFiche(ctx, eclipse) {
    const { h, t, fmt, tz } = ctx;
    // Sous l'horizon : avant le lever ou apres le coucher, selon l'etape.
    const below = (step) => {
        if (eclipse.set !== null && step.t >= eclipse.set) {
            return 'ag.sunDown';
        }
        if (eclipse.rise !== null && step.t <= eclipse.rise) {
            return 'ag.sunNotUp';
        }
        return 'ag.below';
    };
    const row = (label, step) => (step ? { label, step, below: below(step) } : null);
    const central = eclipse.kind === 'total' ? ['ag.totalBegin', 'ag.totalEnd'] : ['ag.annularBegin', 'ag.annularEnd'];
    const notes = [];
    if (eclipse.totalBegin && eclipse.totalEnd) {
        notes.push(t(eclipse.kind === 'total' ? 'ag.solarTotality' : 'ag.annularity',
            { duration: fmt.duration(eclipse.totalEnd.t - eclipse.totalBegin.t) }));
    }
    const setInside = eclipse.set !== null && eclipse.set > eclipse.begin.t && eclipse.set < eclipse.end.t;
    const riseInside = eclipse.rise !== null && eclipse.rise > eclipse.begin.t && eclipse.rise < eclipse.end.t;
    if (setInside) {
        notes.push(t('ag.sunsetDuring', { time: fmt.time(fmt.minute(eclipse.set), tz) }));
    }
    if (riseInside) {
        notes.push(t('ag.sunriseDuring', { time: fmt.time(fmt.minute(eclipse.rise), tz) }));
    }
    // Maximum sous l'horizon : le grand nombre est ce qui se voit du site, au
    // lever ou au coucher du Soleil ; le maximum theorique passe en note.
    const how = eclipse.shown.how;
    const edge = how === 'max' ? null : t(how === 'sunset' ? 'ag.atSunset' : 'ag.atSunrise');
    if (edge) {
        notes.push(t('ag.maxHiddenSun', {
            pct: fmt.percent(eclipse.obscuration * 100), time: fmt.time(fmt.minute(eclipse.peak.t), tz)
        }));
    }
    const caption = edge
        ? t(`ag.disc.${how}`, { time: fmt.time(fmt.minute(eclipse.shown.t), tz) })
        : t('ag.discMax');
    const shownPct = fmt.percent(eclipse.shown.obscuration * 100);
    // Nom de la copie agrandie et de sa fenetre : le type et la date.
    const named = `${t(`ag.solar.${eclipse.kind}`)}, ${fmt.date(eclipse.t, tz)}`;

    return h('article', { class: 'card ag-fiche', id: eclipse.id, tabindex: '-1' },
        h('h3', { class: 'ag-fiche-title' }, icon(ctx, 'eclipses'), t(`ag.solar.${eclipse.kind}`)),
        h('p', { class: 'ag-fiche-date' }, fmt.date(eclipse.t, tz)),
        h('figure', { class: 'ag-figure' },
            zoomable(solarDisc(ctx, eclipse), `ag-disc-${eclipse.id}`, {
                label: named, title: named, note: caption, cls: 'ag-disc-zoom'
            }),
            h('figcaption', { class: 'note' }, caption),
            h('ul', { class: 'legend ag-legend' },
                legendItem(ctx, 'ag-sun', 'ag.legSun'), legendItem(ctx, 'ag-newmoon', 'ag.legNewMoon'))),
        h('p', { class: 'ag-big' },
            edge ? `${t('ag.about')} ` : null,
            h('span', { class: 'big' }, shownPct), ' ',
            edge ? t('ag.obscSunEdge', { when: edge }) : t('ag.obscSun')),
        stepsTable(ctx, [
            row('ag.begin', eclipse.begin),
            row(central[0], eclipse.totalBegin),
            row('ag.max', eclipse.peak),
            row(central[1], eclipse.totalEnd),
            row('ag.end', eclipse.end)
        ], eclipse.peak.t),
        notes.map((text) => h('p', { class: 'note' }, text)),
        h('p', { class: 'ag-warning' }, warningIcon(ctx), t('ag.safety')));
}

/** Triangle d'avertissement, dessine pour le projet. */
function warningIcon(ctx) {
    const svg = iconRoot(ctx);
    svg.appendChild(ctx.s('path', { d: 'M10 2.5 L18.5 17.5 L1.5 17.5 Z', class: 'ag-stroke' }));
    svg.appendChild(ctx.s('line', { x1: 10, y1: 8, x2: 10, y2: 12.5, class: 'ag-stroke' }));
    svg.appendChild(ctx.s('circle', { cx: 10, cy: 15, r: 0.9, class: 'ag-fill' }));
    return svg;
}

/** Liste en toutes lettres des phases visibles d'une eclipse de Lune. */
function visiblePhases(ctx, eclipse) {
    const parts = [];
    for (const name of ['total', 'partial', 'penumbral']) {
        const state = eclipse.seen[name];
        if (state === 'all' || state === 'part') {
            parts.push(ctx.t(`ag.vis.${name}.${state}`));
        }
    }
    return ctx.t('ag.visible', { list: parts.join(', ') });
}

function lunarFiche(ctx, eclipse) {
    const { h, t, fmt, tz } = ctx;
    const below = (step) => {
        if (eclipse.set !== null && step.t >= eclipse.set && (eclipse.rise === null || eclipse.rise < eclipse.set)) {
            return 'ag.moonDown';
        }
        if (eclipse.rise !== null && step.t <= eclipse.rise) {
            return 'ag.moonNotUp';
        }
        return 'ag.below';
    };
    const row = (label, step) => (step ? { label, step, below: below(step) } : null);
    const notes = [visiblePhases(ctx, eclipse)];
    if (eclipse.kind === 'penumbral') {
        notes.push(t('ag.penumbralOnly'));
    }
    if (eclipse.totalSeconds > 0) {
        notes.push(t('ag.totality', { duration: fmt.duration(eclipse.totalSeconds) }));
    }
    const inside = (time) => time !== null && time > eclipse.pen.start.t && time < eclipse.pen.end.t;
    if (inside(eclipse.set)) {
        notes.push(t('ag.moonsetDuring', { time: fmt.time(fmt.minute(eclipse.set), tz) }));
    }
    if (inside(eclipse.rise)) {
        notes.push(t('ag.moonriseDuring', { time: fmt.time(fmt.minute(eclipse.rise), tz) }));
    }
    // Maximum sous l'horizon : meme principe que pour le Soleil. Si le
    // passage dans l'ombre echappe entierement au site, aucun grand nombre.
    const how = eclipse.shown.how;
    const edge = how === 'max' ? null : t(how === 'moonset' ? 'ag.atMoonset' : 'ag.atMoonrise');
    const umbral = eclipse.kind !== 'penumbral';
    const umbraSeen = eclipse.seen.partial === 'all' || eclipse.seen.partial === 'part';
    const maxPct = fmt.percent(eclipse.obscuration * 100);
    if (edge) {
        if (!umbral) {
            notes.push(t('ag.maxHiddenPenumbra', { time: fmt.time(fmt.minute(eclipse.peak.t), tz) }));
        } else if (umbraSeen) {
            notes.push(t('ag.maxHiddenMoon', { pct: maxPct, time: fmt.time(fmt.minute(eclipse.peak.t), tz) }));
        } else {
            notes.push(t('ag.umbraHidden', { pct: maxPct }));
        }
    }
    const caption = edge
        ? t(`ag.disc.${how}`, { time: fmt.time(fmt.minute(eclipse.shown.t), tz) })
        : t('ag.discMax');
    let headline = null;
    if (umbral && !edge) {
        headline = [h('span', { class: 'big' }, maxPct), ' ', t('ag.obscMoon')];
    } else if (umbral && umbraSeen) {
        headline = [
            `${t('ag.about')} `,
            h('span', { class: 'big' }, fmt.percent(eclipse.shown.obscuration * 100)), ' ',
            t('ag.obscMoonEdge', { when: edge })
        ];
    }
    // Nom de la copie agrandie et de sa fenetre : le type et la date.
    const named = `${t(`ag.lunar.${eclipse.kind}`)}, ${fmt.date(eclipse.t, tz)}`;

    return h('article', { class: 'card ag-fiche', id: eclipse.id, tabindex: '-1' },
        h('h3', { class: 'ag-fiche-title' }, icon(ctx, 'eclipses'), t(`ag.lunar.${eclipse.kind}`)),
        h('p', { class: 'ag-fiche-date' }, fmt.date(eclipse.t, tz)),
        h('figure', { class: 'ag-figure' },
            zoomable(lunarDisc(ctx, eclipse), `ag-disc-${eclipse.id}`, {
                label: named, title: named, note: caption, cls: 'ag-disc-zoom'
            }),
            h('figcaption', { class: 'note' }, caption),
            h('ul', { class: 'legend ag-legend' },
                legendItem(ctx, 'ag-moon', 'ag.legMoon'),
                legendItem(ctx, 'ag-penumbra-swatch', 'ag.legPenumbra'),
                legendItem(ctx, 'ag-umbra', 'ag.legUmbra'))),
        headline ? h('p', { class: 'ag-big' }, headline) : null,
        stepsTable(ctx, [
            row('ag.penBegin', eclipse.pen.start),
            row('ag.parBegin', eclipse.par && eclipse.par.start),
            row('ag.totalBegin', eclipse.tot && eclipse.tot.start),
            row('ag.max', eclipse.peak),
            row('ag.totalEnd', eclipse.tot && eclipse.tot.end),
            row('ag.parEnd', eclipse.par && eclipse.par.end),
            row('ag.penEnd', eclipse.pen.end)
        ], eclipse.peak.t),
        notes.map((text) => h('p', { class: 'note' }, text)));
}

// Position de la frise des eclipses, gardee d'un affichage a l'autre comme celle
// des nuits (js/tab-tonight.js). Elle repart du debut quand le site change.
const stripMemo = { site: null, left: 0 };

function eclipsesCard(ctx, data) {
    const { h, t } = ctx;
    const all = [...data.solar, ...data.lunar]
        .filter((eclipse) => !overSinceYesterday(data, eclipse, ctx.nowSec()))
        .sort((a, b) => a.t - b.t);
    if (all.length === 0) {
        return ctx.card(t('ag.eclipses'), ctx.empty(t('ag.noEclipse')));
    }
    if (stripMemo.site !== ctx.siteId) {
        stripMemo.site = ctx.siteId;
        stripMemo.left = 0;
    }
    const left = stripMemo.left;
    const strip = h('div', { class: 'strip ag-strip', tabindex: '0', role: 'group', 'aria-label': t('ag.eclipses') },
        all.map((eclipse) => (eclipse.type === 'solar' ? solarFiche(ctx, eclipse) : lunarFiche(ctx, eclipse))));
    strip.addEventListener('scroll', () => {
        stripMemo.left = strip.scrollLeft;
    }, { passive: true });
    if (left > 0) {
        window.requestAnimationFrame(() => strip.scrollTo({ left, behavior: 'instant' }));
    }
    return ctx.card(t('ag.eclipses'), h('p', { class: 'note ag-hint' }, t('ag.eclipsesHint')), strip);
}

// --- Lignes de l'agenda ----------------------------------------------------------------

/** Formats de date propres a la rubrique, toujours dans un fuseau explicite. */
function dateFormat(ctx, zone, options) {
    const locale = LOCALES[ctx.lang] || LOCALES.fr;
    try {
        return new Intl.DateTimeFormat(locale, { timeZone: zone, ...options });
    } catch {
        return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options });
    }
}

/** Texte de la gene causee par la Lune pour une fraction eclairee de 0 a 1. */
function moonHindrance(ctx, fraction) {
    const level = fraction < 0.25 ? 'low' : (fraction < 0.6 ? 'mid' : 'high');
    return ctx.t(`ag.showerMoon.${level}`, { pct: ctx.fmt.percent(fraction * 100) });
}

/** Noms des instruments du site qui montrent les deux astres a la fois : champ assez large, et le plus faible a leur portee. */
function fittingInstruments(ctx, event) {
    const { sky, observing } = ctx;
    const pupil = typeof observing.eye_pupil === 'number' ? observing.eye_pupil : 7;
    const eye = sky.nakedEyeLimit(typeof observing.sqm === 'number' ? observing.sqm : null, pupil);
    const field = (one) => {
        if (one.kind === 'camera') {
            return Array.isArray(one.fov_arcmin) ? Math.min(...one.fov_arcmin) / 60 : 0;
        }
        return typeof one.fov === 'number' ? one.fov : 0;
    };
    // Une demi-largeur de Lune de chaque cote : l'ecart separe les centres.
    return ctx.instruments.filter((one) => field(one) >= event.sep + MOON_WIDTH && sky.reachOf(one, eye, pupil) >= event.mag)
        .map((one) => one.name);
}

/** Textes d'un rapprochement, ou de l'occultation d'une planete par la Lune. */
function describeNear(ctx, event, planet, of) {
    const { t, fmt, tz } = ctx;
    const faint = event.mag > BRIGHT_MAG ? t('ag.nearGear', { planet: t(`planet.${event.dim}`), mag: fmt.mag(event.mag) }) : null;
    if (event.occultation) {
        const { start, end } = event.occultation;
        const time = (ms) => (ms === null ? null : fmt.time(ms / 1000, tz));
        const key = start !== null && end !== null ? 'Both' : (start !== null ? 'Start' : (end !== null ? 'End' : 'None'));
        return {
            label: t('ag.occult', { planet }),
            details: [t(`ag.occult${key}`, { start: time(start), end: time(end) }), faint].filter(Boolean)
        };
    }
    const widths = event.sep / MOON_WIDTH;
    const small = widths < 1.95;
    const list = fittingInstruments(ctx, event);
    const second = [faint || t('ag.nearEye')];
    if (list.length > 0) {
        second.push(t('ag.nearFits', { list: list.join(', ') }));
    }
    return {
        label: t('ag.near', { first: event.first === 'Moon' ? t('ag.theMoon') : t(`planet.${event.first}`), planet, of }),
        details: [
            `${t(small ? 'ag.nearGapSmall' : 'ag.nearGap', { sep: fmt.deg(event.sep, 1), n: fmt.num(widths, small ? 1 : 0) })} ` +
                t('ag.nearWhere', { alt: fmt.deg(event.alt), dir: fmt.compass(event.az) }),
            second.join(' ')
        ]
    };
}

/** Libelle et details d'un evenement, dans la langue courante. */
function describeEvent(ctx, event, formats) {
    const { t, fmt, tz } = ctx;
    const planet = event.body ? t(`planet.${event.body}`) : '';
    // En francais, "de" s'elide devant une voyelle : "d'Uranus".
    const of = t(/^[aeiouy]/i.test(planet) ? 'ag.ofVowel' : 'ag.of', { name: planet });
    switch (event.kind) {
        case 'quarter': {
            const keys = ['phase.new', 'phase.firstQuarter', 'phase.full', 'phase.lastQuarter'];
            return {
                label: t(keys[event.quarter]),
                details: event.perigeeKm ? [t('ag.nearPerigee', { dist: fmt.distKm(event.perigeeKm) })] : []
            };
        }
        case 'apsis':
            return {
                label: t(event.peri ? 'ag.perigee' : 'ag.apogee'),
                details: [t('ag.apsisDist', { dist: fmt.distKm(event.km) })]
            };
        case 'opposition':
            return {
                label: t('ag.opposition', { planet, of }),
                details: [t('ag.oppositionNote', { mag: fmt.mag(event.mag) })]
            };
        case 'solarConj':
            return { label: t('ag.solarConj', { planet, of }), details: [t('ag.solarConjNote')] };
        case 'infConj':
            return { label: t('ag.infConj', { planet, of }), details: [t('ag.infConjNote')] };
        case 'supConj':
            return { label: t('ag.supConj', { planet, of }), details: [t('ag.supConjNote')] };
        case 'elongation':
            return {
                label: t('ag.elongation', { planet, of }),
                details: [t(event.evening ? 'ag.elongEvening' : 'ag.elongMorning', { angle: fmt.deg(event.angle, 1) })]
            };
        case 'near':
            return describeNear(ctx, event, planet, of);
        case 'season': {
            // Dans l'hemisphere sud, les saisons sont inversees.
            const north = { mar: 'spring', jun: 'summer', sep: 'autumn', dec: 'winter' };
            const south = { mar: 'autumn', jun: 'winter', sep: 'spring', dec: 'summer' };
            const season = (ctx.place.lat < 0 ? south : north)[event.which];
            return { label: t(`ag.season.${event.which}`), details: [t(`ag.seasonStart.${season}`)] };
        }
        case 'eclipse': {
            const eclipse = event.eclipse;
            if (eclipse.type === 'solar') {
                const how = eclipse.shown.how;
                const detail = how === 'max'
                    ? t('ag.eclipseSunRow', { pct: fmt.percent(eclipse.obscuration * 100) })
                    : t('ag.eclipseSunRowEdge', {
                        pct: fmt.percent(eclipse.shown.obscuration * 100),
                        when: t(how === 'sunset' ? 'ag.atSunset' : 'ag.atSunrise')
                    });
                return { label: t(`ag.solar.${eclipse.kind}`), details: [detail], target: eclipse.id };
            }
            return { label: t(`ag.lunar.${eclipse.kind}`), details: [visiblePhases(ctx, eclipse)], target: eclipse.id };
        }
        case 'shower': {
            const shower = event.shower;
            const name = shower[ctx.lang] || shower.fr || shower.en || shower.code;
            // Trois lignes : quand regarder, combien en attendre, ce qui gene.
            const first = [];
            // Le mois abrege se termine deja par un point en francais : on le
            // retire quand la date clot la phrase.
            const noDot = (text) => text.replace(/\.$/, '');
            if (event.night !== null) {
                first.push(t('ag.showerNight', { day: noDot(fmt.day(event.night, tz)) }));
            }
            if (event.from && event.to) {
                first.push(t('ag.showerActive', {
                    from: firstOfMonth(formats.shortDay.format(event.from)),
                    to: noDot(firstOfMonth(formats.shortDay.format(event.to)))
                }));
            }
            const second = [];
            if (typeof shower.zhr === 'number') {
                second.push(t('ag.showerZhr', { zhr: fmt.int(shower.zhr) }));
            }
            // Le catalogue signale les pluies dont le taux ou la date varient.
            if (shower.uncertain === true) {
                second.push(t('ag.showerUncertain'));
            } else if (shower.zhr_plus === true) {
                second.push(t('ag.showerPlus'));
            }
            const third = [];
            if (event.moon !== null) {
                third.push(moonHindrance(ctx, event.moon));
            }
            if (event.radiant) {
                third.push(radiantText(ctx, event.radiant));
            }
            return {
                label: t('ag.shower', { name }),
                details: [first, second, third].filter((line) => line.length > 0).map((line) => line.join(' '))
            };
        }
        default:
            return { label: '', details: [] };
    }
}

/** Phrase sur la hauteur du radiant, avec le verdict "trop bas" s'il y a lieu. */
function radiantText(ctx, radiant) {
    const { t, fmt } = ctx;
    if (radiant.best <= 0) {
        return t('ag.showerBelow');
    }
    if (radiant.best < RADIANT_MIN_ALT) {
        return t('ag.showerLow', { alt: fmt.deg(radiant.best) });
    }
    if (radiant.when === 'mid') {
        return t('ag.showerRadiant', { alt: fmt.deg(radiant.mid) });
    }
    if (radiant.mid <= 0) {
        return t(`ag.showerRadiantRise.${radiant.when}`, { best: fmt.deg(radiant.best) });
    }
    return t(`ag.showerRadiantBest.${radiant.when}`, { alt: fmt.deg(radiant.mid), best: fmt.deg(radiant.best) });
}

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Ligne d'un evenement : pictogramme, date et heure du site, libelle, details. */
function eventRow(ctx, event, formats, marks) {
    const { h, t, fmt, tz } = ctx;
    const text = describeEvent(ctx, event, formats);
    const day = dayKey(ctx.partsInZone(fmt.minute(event.t), tz));
    const past = (event.end ?? event.t) < ctx.nowSec();
    let tag = null;
    if (day === marks.today) {
        tag = t(past ? 'ag.past' : 'ag.today');
    } else if (day === marks.tomorrow) {
        tag = t('ag.tomorrow');
    }
    const open = text.target
        ? h('button', {
            type: 'button',
            class: 'ag-open',
            data: { key: `ag-open-${text.target}-${event.t}` },
            on: {
                click: () => {
                    const fiche = document.getElementById(text.target);
                    if (fiche) {
                        fiche.scrollIntoView({ block: 'center', inline: 'center' });
                        fiche.focus({ preventScroll: true });
                    }
                }
            }
        }, t('ag.fiche'))
        : null;
    return h('li', { class: ['ag-ev', past ? 'is-past' : null], data: { cat: event.cat } },
        h('span', { class: 'ag-ev-icon' }, eventIcon(ctx, event)),
        h('span', { class: 'ag-when' },
            h('span', { class: 'ag-day' }, fmt.day(fmt.minute(event.t), tz)),
            h('span', { class: 'ag-time' }, fmt.time(fmt.minute(event.t), tz)),
            tag ? h('span', { class: 'ag-tag' }, tag) : null),
        h('span', { class: 'ag-what' },
            h('span', { class: 'ag-label' }, text.label),
            text.details.map((line) => h('span', { class: 'ag-detail' }, line)),
            open));
}

/**
 * Montre ou cache les lignes selon les categories choisies et l'etat replie
 * ou deplie de l'agenda, sans tout redessiner.
 */
function applyFilters(card, ctx) {
    const groups = card.querySelectorAll('.ag-month');
    let shown = 0;
    groups.forEach((group, index) => {
        let inGroup = 0;
        for (const row of group.querySelectorAll('.ag-ev')) {
            const off = hidden.has(row.dataset.cat);
            row.hidden = off;
            if (!off) {
                inGroup += 1;
            }
        }
        const folded = !expanded && index >= MONTHS_SHOWN;
        group.hidden = inGroup === 0 || folded;
        if (!folded) {
            shown += inGroup;
        }
    });
    for (const button of card.querySelectorAll('.ag-filter')) {
        button.setAttribute('aria-pressed', hidden.has(button.dataset.cat) ? 'false' : 'true');
    }
    const none = card.querySelector('.ag-none');
    if (none) {
        none.hidden = shown > 0;
        none.textContent = ctx.t('ag.empty');
    }
    const more = card.querySelector('.ag-more');
    if (more) {
        more.hidden = groups.length <= MONTHS_SHOWN;
        more.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        more.textContent = expanded
            ? ctx.t('ag.less', { n: MONTHS_SHOWN })
            : ctx.t('ag.more', { n: groups.length - MONTHS_SHOWN });
    }
}

function transitLine(ctx, transit) {
    const { h, t, fmt, tz } = ctx;
    if (!transit) {
        return null;
    }
    return h('div', { class: 'ag-transit' },
        h('span', { class: 'ag-ev-icon' }, icon(ctx, 'transit')),
        h('p', null,
            h('span', { class: 'ag-label' }, t('ag.transit')),
            h('span', { class: 'ag-detail' }, t('ag.transitWhen', {
                date: fmt.date(transit.peak, tz), start: fmt.time(fmt.minute(transit.start), tz), end: fmt.time(fmt.minute(transit.finish), tz)
            })),
            h('span', { class: 'ag-detail' }, transit.alt > 0
                ? t('ag.transitVisible', { alt: fmt.deg(transit.alt) })
                : t('ag.transitHidden'))));
}

function agendaCard(ctx, data, showers) {
    const { h, t, tz } = ctx;
    const formats = {
        month: dateFormat(ctx, tz, { month: 'long', year: 'numeric' }),
        // Jours d'activite d'une pluie : simples dates du calendrier.
        shortDay: dateFormat(ctx, 'UTC', { day: 'numeric', month: 'short' })
    };
    const now = ctx.now();
    const marks = {
        today: dayKey(ctx.partsInZone(now, tz)),
        tomorrow: dayKey(ctx.partsInZone(new Date(localDayStart(ctx, now).getTime() + 36 * 3600000), tz))
    };
    const events = [...data.events, ...showers]
        .filter((event) => !(event.kind === 'eclipse' && overSinceYesterday(data, event.eclipse, ctx.nowSec())))
        .sort((a, b) => a.t - b.t);
    const present = new Set(events.map((event) => event.cat));

    // Un groupe par mois du calendrier du site.
    const groups = [];
    let current = null;
    for (const event of events) {
        // Le mois est celui de l'heure affichee, arrondie a la minute.
        const rounded = ctx.fmt.minute(event.t);
        const shown = rounded instanceof Date ? rounded : toDate(event.t);
        const parts = ctx.partsInZone(shown, tz);
        const id = `${parts.year}-${parts.month}`;
        if (!current || current.id !== id) {
            current = { id, title: capitalize(formats.month.format(shown)), rows: [] };
            groups.push(current);
        }
        current.rows.push(eventRow(ctx, event, formats, marks));
    }

    const card = ctx.card(t('ag.agenda'),
        h('div', { class: 'ag-filters', role: 'group', 'aria-label': t('ag.filters') },
            CATEGORIES.filter((cat) => present.has(cat)).map((cat) => h('button', {
                type: 'button',
                class: 'ag-filter',
                data: { cat },
                'aria-pressed': hidden.has(cat) ? 'false' : 'true',
                on: {
                    click: () => {
                        if (hidden.has(cat)) {
                            hidden.delete(cat);
                        } else {
                            hidden.add(cat);
                        }
                        applyFilters(card, ctx);
                    }
                }
            }, icon(ctx, cat), t(`ag.cat.${cat}`)))),
        h('p', { class: 'empty ag-none', hidden: true }),
        groups.map((group) => h('section', { class: 'ag-month' },
            h('h3', { class: 'ag-month-title' }, group.title),
            h('ul', { class: 'ag-list' }, group.rows))),
        h('button', {
            type: 'button',
            class: 'ag-more',
            on: {
                click: () => {
                    expanded = !expanded;
                    applyFilters(card, ctx);
                }
            }
        }),
        transitLine(ctx, data.transit));
    applyFilters(card, ctx);
    return card;
}

// --- Rubrique --------------------------------------------------------------------------

export async function render(root, ctx) {
    const { h, t } = ctx;
    const data = await compute(ctx);
    const showers = await showerEvents(ctx, data);
    // Duree des recherches du premier affichage, utile au diagnostic des lenteurs.
    root.dataset.computeMs = String(data.ms);
    root.appendChild(eclipsesCard(ctx, data));
    root.appendChild(agendaCard(ctx, data, showers));
    root.appendChild(h('p', { class: 'note ag-note' }, t('ag.note', { site: ctx.place.name })));
}
