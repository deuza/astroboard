// =============================================================================
// Astro 1.0.0 - rubrique "Ciel"
//
//   - visuel 2 : la carte du ciel entier a l'instant choisi (zenith au centre,
//     nord en haut, est a gauche comme en levant les yeux) : etoiles,
//     constellations, planetes, Lune, cibles de l'instrument choisi, cercle de
//     hauteur minimale, partie visible des passages de satellites
//   - visuel 3 : la hauteur des astres heure par heure, du coucher au lever
//     du Soleil
//   - les cibles du soir, instrument par instrument : le materiel vient de la
//     conf du site ; sans aucun instrument, tout est juge a l'oeil nu
//
// Tous les calculs passent par Astronomy Engine. Pour la carte, une seule
// matrice de rotation (du repere equatorial J2000 vers le repere local) est
// demandee par instant, puis appliquee a chaque etoile : c'est ce qui permet
// de redessiner tout le ciel pendant que le curseur de temps se deplace.
//
// Les etoiles et les lignes sont tracees sur un <canvas> ; tout ce qui porte
// un nom ou se touche est en SVG par-dessus. Les deux dessins sont refaits a
// la largeur reelle de leur cadre, pour rester nets et lisibles du telephone
// au grand ecran.
// =============================================================================

/* global Astronomy */

import * as sat from './sat.js?v=1.0.0-3';

export const css = 'css/tab-sky.css';

export const strings = {
    fr: {
        'sk.map': 'Carte du ciel',
        'sk.mapTitle': 'Carte du ciel pour {site}, {time} : zénith au centre, nord en haut, est à gauche',
        'sk.orientation': 'Zénith au centre, horizon sur le cercle, nord en haut et est à gauche : la carte se lit en levant les yeux.',
        'sk.timeNow': 'Maintenant',
        'sk.back': '-1 h',
        'sk.forward': '+1 h',
        'sk.backTitle': 'Reculer la carte d’une heure',
        'sk.forwardTitle': 'Avancer la carte d’une heure',
        'sk.slider': 'Heure de la carte, du coucher au lever du Soleil',
        'sk.timeLabel': '{day}, {time}',
        'sk.following': 'la carte suit l’heure',
        'sk.frozen': 'heure choisie',
        'sk.daylight': 'Il fait jour : les étoiles sont montrées à titre de repère.',
        'sk.sliderRange': 'Le curseur parcourt la nuit du {day}, de {start} à {end}.',
        'sk.noNight': 'Le Soleil ne se couche pas en ce moment à cette latitude : la carte montre le ciel de l’instant présent.',
        'sk.stars': 'Étoiles',
        'sk.starsEye': 'À l’œil nu ici (jusqu’à {mag})',
        'sk.starsAll': 'Jusqu’à 6',
        'sk.starsWhole': 'Toutes celles du catalogue, jusqu’à la magnitude 6. À l’œil nu ici : environ {mag}.',
        'sk.namesOn': 'Noms des constellations : affichés',
        'sk.namesOff': 'Noms des constellations : masqués',
        'sk.instrument': 'Instrument',
        'sk.eye': 'Œil nu',
        'sk.catalogMissing': 'Le catalogue d’étoiles est indisponible : seuls les astres du Système solaire sont montrés.',
        'sk.n': 'N',
        'sk.e': 'E',
        'sk.s': 'S',
        'sk.w': 'O',
        'sk.minAlt': '{deg} min.',
        'sk.cardHint': 'Touchez un astre de la carte, ou une cible du tableau, pour ouvrir sa fiche.',
        'sk.close': 'Fermer',
        'sk.type': 'Type',
        'sk.altName': 'Autre désignation',
        'sk.constellation': 'Constellation',
        'sk.magnitude': 'Magnitude',
        'sk.size': 'Taille apparente',
        'sk.sizeValue': '{n} minutes d’arc',
        'sk.position': 'Position à {time}',
        'sk.positionValue': 'hauteur {alt}, azimut {az} ({dir})',
        'sk.below': 'sous l’horizon ({alt})',
        'sk.rise': 'Lever',
        'sk.transit': 'Culmination',
        'sk.transitValue': '{time}, à {alt} de hauteur',
        'sk.set': 'Coucher',
        'sk.circumpolar': 'toujours levé ici',
        'sk.neverUp': 'ne se lève jamais ici',
        'sk.kind.planet': 'planète',
        'sk.kind.moon': 'satellite naturel de la Terre',
        'sk.kind.sun': 'notre étoile',
        'sk.kind.star': 'étoile',
        'sk.kind.sat': 'satellite artificiel',
        'sk.phase': 'Phase',
        'sk.phaseValue': '{phase}, éclairée à {pct}',
        'sk.moonDist': 'Écart à la Lune',
        'sk.sat.25544': 'ISS',
        'sk.sat.48274': 'Tiangong',
        'sk.satStart': 'Début de la partie visible',
        'sk.satEnd': 'Fin',
        'sk.satPoint': '{time}, {dir}, hauteur {alt}',
        'sk.satMax': 'Plus grande hauteur visible',
        'sk.satDuration': 'Durée visible',
        'sk.unknownMag': 'inconnue',
        'sk.satMismatch': '{name} : l’orbite reçue ne concorde pas avec les passages annoncés, sa trajectoire n’est pas dessinée.',
        'sk.satNone': 'Aucun passage visible de satellite pendant cette nuit.',
        'sk.satCount': 'Passages visibles de satellites pendant cette nuit : {n}. Seule la partie visible est tracée.',
        'sk.satLabel': '{name} {time}',
        'sk.legend.star': 'étoile : plus elle est brillante, plus le point est gros',
        'sk.legend.line': 'ligne de constellation',
        'sk.legend.moon': 'Lune, avec sa phase',
        'sk.legend.sun': 'Soleil',
        'sk.legend.cluster': 'amas ouvert',
        'sk.legend.globular': 'amas globulaire',
        'sk.legend.nebula': 'nébuleuse',
        'sk.legend.galaxy': 'galaxie',
        'sk.legend.sat': 'partie visible d’un passage de satellite, la flèche donne le sens',
        'sk.legend.minAlt': 'hauteur minimale des cibles ({deg})',
        'sk.legend.selected': 'astre dont la fiche est ouverte',
        'sk.catalogNote': 'Étoiles, constellations et objets du ciel profond : catalogue d3-celestial.',
        'sk.curves': 'Hauteur au fil de la nuit',
        'sk.curvesTitle': 'Hauteur des astres heure par heure, du coucher au lever du Soleil',
        'sk.curvesHint': 'Touchez le graphique pour régler la carte sur cette heure.',
        'sk.curvesNone': 'Aucun astre à tracer pour cette nuit.',
        'sk.curvesNoNight': 'Pas de nuit en ce moment à cette latitude : aucune courbe à tracer.',
        'sk.band.day': 'jour et crépuscule civil',
        'sk.band.naut': 'crépuscule nautique',
        'sk.band.astro': 'crépuscule astronomique',
        'sk.band.night': 'nuit noire',
        'sk.nowLine': 'maintenant',
        'sk.mapLine': 'heure de la carte',
        'sk.minLine': 'hauteur minimale des cibles',
        'sk.targets': 'Cibles du soir',
        'sk.limit': 'Magnitude limite estimée ici',
        'sk.limitValue': '{mag} (ordre de grandeur)',
        'sk.limitAnnounced': '{mag}, annoncée par le fabricant avec empilement',
        'sk.exitPupil': 'Pupille de sortie',
        'sk.mm': '{n} mm',
        'sk.fov': 'Champ',
        'sk.fovArcmin': '{a} x {b} minutes d’arc',
        'sk.window': 'Créneau jugé',
        'sk.windowDark': 'nuit noire, de {start} à {end}',
        'sk.windowUsable': 'nuit utile, de {start} à {end}',
        'sk.windowDarkOver': 'La nuit noire est finie : le ciel profond est jugé sur le reste de la nuit utile.',
        'sk.windowNoDark': 'Pas de nuit noire cette nuit : le ciel profond est jugé sur la nuit utile.',
        'sk.noWindow': 'Pas de nuit utilisable en ce moment à cette latitude : aucune cible à proposer.',
        'sk.col.target': 'Cible',
        'sk.col.mag': 'Mag.',
        'sk.col.size': 'Taille',
        'sk.col.best': 'Au plus haut',
        'sk.col.alt': 'Hauteur',
        'sk.col.moon': 'Lune à',
        'sk.best.transit': 'culmination',
        'sk.best.start': 'début du créneau',
        'sk.best.end': 'fin du créneau',
        'sk.tooBig': 'plus grand que le champ',
        'sk.arcmin': '{n}′',
        'sk.targetsNone': 'Aucune cible ne passe les filtres cette nuit avec cet instrument.',
        'sk.targetsNoneEye': 'Aucune cible ne passe les filtres cette nuit à l’œil nu.',
        'sk.filters': 'Filtres : au moins {deg} de hauteur pendant le créneau, magnitude à portée (avec une marge pour les objets étendus), écart suffisant à la Lune. La taille est en minutes d’arc (′).',
        'sk.filtersSensor': 'Filtres : au moins {deg} de hauteur pendant le créneau, magnitude à portée du capteur, écart suffisant à la Lune. La taille est en minutes d’arc (′).',
        'sk.moonExcluded': 'Cibles écartées car trop proches de la Lune : {n}.',
        'sk.estimate': 'Ordres de grandeur seulement : l’éclat d’un objet étendu se répartit sur toute sa surface, il paraît donc plus faible que sa magnitude ne le laisse croire.',
        'sk.openCard': 'Ouvrir la fiche : {name}'
    },
    en: {
        'sk.map': 'Sky map',
        'sk.mapTitle': 'Sky map for {site}, {time}: zenith at the center, north up, east to the left',
        'sk.orientation': 'Zenith at the center, horizon on the circle, north up and east to the left: read the map while looking up.',
        'sk.timeNow': 'Now',
        'sk.back': '-1 h',
        'sk.forward': '+1 h',
        'sk.backTitle': 'Move the map back one hour',
        'sk.forwardTitle': 'Move the map forward one hour',
        'sk.slider': 'Map time, from sunset to sunrise',
        'sk.timeLabel': '{day}, {time}',
        'sk.following': 'the map follows the clock',
        'sk.frozen': 'chosen time',
        'sk.daylight': 'It is daytime: the stars are shown for reference only.',
        'sk.sliderRange': 'The slider covers the night of {day}, from {start} to {end}.',
        'sk.noNight': 'The Sun does not set at this latitude right now: the map shows the present sky.',
        'sk.stars': 'Stars',
        'sk.starsEye': 'Naked eye here (down to {mag})',
        'sk.starsAll': 'Down to 6',
        'sk.starsWhole': 'All those of the catalog, down to magnitude 6. Naked eye here: about {mag}.',
        'sk.namesOn': 'Constellation names: shown',
        'sk.namesOff': 'Constellation names: hidden',
        'sk.instrument': 'Instrument',
        'sk.eye': 'Naked eye',
        'sk.catalogMissing': 'The star catalog is unavailable: only Solar System bodies are shown.',
        'sk.n': 'N',
        'sk.e': 'E',
        'sk.s': 'S',
        'sk.w': 'W',
        'sk.minAlt': '{deg} min.',
        'sk.cardHint': 'Tap an object on the map, or a target in the table, to open its details.',
        'sk.close': 'Close',
        'sk.type': 'Type',
        'sk.altName': 'Other designation',
        'sk.constellation': 'Constellation',
        'sk.magnitude': 'Magnitude',
        'sk.size': 'Apparent size',
        'sk.sizeValue': '{n} arcminutes',
        'sk.position': 'Position at {time}',
        'sk.positionValue': 'altitude {alt}, azimuth {az} ({dir})',
        'sk.below': 'below the horizon ({alt})',
        'sk.rise': 'Rise',
        'sk.transit': 'Transit',
        'sk.transitValue': '{time}, {alt} high',
        'sk.set': 'Set',
        'sk.circumpolar': 'always up here',
        'sk.neverUp': 'never rises here',
        'sk.kind.planet': 'planet',
        'sk.kind.moon': 'natural satellite of the Earth',
        'sk.kind.sun': 'our star',
        'sk.kind.star': 'star',
        'sk.kind.sat': 'artificial satellite',
        'sk.phase': 'Phase',
        'sk.phaseValue': '{phase}, {pct} lit',
        'sk.moonDist': 'Distance from the Moon',
        'sk.sat.25544': 'ISS',
        'sk.sat.48274': 'Tiangong',
        'sk.satStart': 'Start of the visible part',
        'sk.satEnd': 'End',
        'sk.satPoint': '{time}, {dir}, altitude {alt}',
        'sk.satMax': 'Highest visible altitude',
        'sk.satDuration': 'Visible for',
        'sk.unknownMag': 'unknown',
        'sk.satMismatch': '{name}: the orbit received does not match the announced passes, its path is not drawn.',
        'sk.satNone': 'No visible satellite pass during this night.',
        'sk.satCount': 'Visible satellite passes during this night: {n}. Only the visible part is drawn.',
        'sk.satLabel': '{name} {time}',
        'sk.legend.star': 'star: the brighter it is, the bigger the dot',
        'sk.legend.line': 'constellation line',
        'sk.legend.moon': 'Moon, with its phase',
        'sk.legend.sun': 'Sun',
        'sk.legend.cluster': 'open cluster',
        'sk.legend.globular': 'globular cluster',
        'sk.legend.nebula': 'nebula',
        'sk.legend.galaxy': 'galaxy',
        'sk.legend.sat': 'visible part of a satellite pass, the arrow shows the direction',
        'sk.legend.minAlt': 'minimum altitude for targets ({deg})',
        'sk.legend.selected': 'object whose details are open',
        'sk.catalogNote': 'Stars, constellations and deep-sky objects: d3-celestial catalog.',
        'sk.curves': 'Altitude through the night',
        'sk.curvesTitle': 'Hourly altitude of the objects, from sunset to sunrise',
        'sk.curvesHint': 'Tap the chart to set the map to that time.',
        'sk.curvesNone': 'No object to plot for this night.',
        'sk.curvesNoNight': 'No night at this latitude right now: no curve to plot.',
        'sk.band.day': 'daylight and civil twilight',
        'sk.band.naut': 'nautical twilight',
        'sk.band.astro': 'astronomical twilight',
        'sk.band.night': 'full darkness',
        'sk.nowLine': 'now',
        'sk.mapLine': 'map time',
        'sk.minLine': 'minimum altitude for targets',
        'sk.targets': 'Tonight’s targets',
        'sk.limit': 'Estimated limiting magnitude here',
        'sk.limitValue': '{mag} (rough estimate)',
        'sk.limitAnnounced': '{mag}, announced by the maker with stacking',
        'sk.exitPupil': 'Exit pupil',
        'sk.mm': '{n} mm',
        'sk.fov': 'Field of view',
        'sk.fovArcmin': '{a} x {b} arcminutes',
        'sk.window': 'Window assessed',
        'sk.windowDark': 'full darkness, {start} to {end}',
        'sk.windowUsable': 'usable night, {start} to {end}',
        'sk.windowDarkOver': 'Full darkness is over: deep-sky objects are assessed over the rest of the usable night.',
        'sk.windowNoDark': 'No full darkness tonight: deep-sky objects are assessed over the usable night.',
        'sk.noWindow': 'No usable night at this latitude right now: no target to suggest.',
        'sk.col.target': 'Target',
        'sk.col.mag': 'Mag.',
        'sk.col.size': 'Size',
        'sk.col.best': 'Highest at',
        'sk.col.alt': 'Altitude',
        'sk.col.moon': 'Moon at',
        'sk.best.transit': 'transit',
        'sk.best.start': 'start of the window',
        'sk.best.end': 'end of the window',
        'sk.tooBig': 'larger than the field',
        'sk.arcmin': '{n}′',
        'sk.targetsNone': 'No target passes the filters tonight with this instrument.',
        'sk.targetsNoneEye': 'No target passes the filters tonight with the naked eye.',
        'sk.filters': 'Filters: at least {deg} of altitude during the window, magnitude within reach (with a margin for extended objects), far enough from the Moon. Sizes are in arcminutes (′).',
        'sk.filtersSensor': 'Filters: at least {deg} of altitude during the window, magnitude within reach of the sensor, far enough from the Moon. Sizes are in arcminutes (′).',
        'sk.moonExcluded': 'Targets left out because they are too close to the Moon: {n}.',
        'sk.estimate': 'Rough estimates only: the light of an extended object is spread over its whole surface, so it looks fainter than its magnitude suggests.',
        'sk.openCard': 'Open the details of {name}'
    }
};

// --- Constantes --------------------------------------------------------------

const RAD = Math.PI / 180;
const STEP_S = 600;             // pas de la nuit : dix minutes
const MAX_TARGETS = 12;         // lignes du tableau des cibles
const CURVE_TARGETS = 4;        // cibles tracees sur les courbes de hauteur
const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const SAT_KEYS = { 25544: 'sk.sat.25544', 48274: 'sk.sat.48274' };
// Magnitude ou s'arrete catalog/stars.json.
const STARS_LIMIT = 6;

// Familles de symboles des objets du ciel profond, d'apres leur type.
const DSO_FAMILY = {
    oc: 'cluster', ast: 'cluster', gc: 'globular',
    g: 'galaxy', s: 'galaxy', s0: 'galaxy', sd: 'galaxy', i: 'galaxy', e: 'galaxy', gg: 'galaxy',
    bn: 'nebula', sfr: 'nebula', rn: 'nebula', en: 'nebula', pn: 'nebula', dn: 'nebula', snr: 'nebula'
};

// Couleurs du canvas : celles du theme sombre de la feuille commune. En mode
// nuit, le filtre rouge de cette feuille s'applique au canvas entier : il
// n'y a donc rien a redessiner quand le visiteur change de theme.
const INK = {
    day: '#3b6ea8', civil: '#2a4a7a', naut: '#1b2f55', astro: '#111d38', night: '#070b16',
    ring: '#2b3a57', line: '#5f7499'
};

// Traces des courbes de hauteur : chaque astre a le sien, en plus de son nom.
const DASHES = ['', '7 4', '2 3', '10 3 2 3', '5 2 1 2 1 2', '12 5', '1 4'];

// --- Etat de l'interface, garde d'un affichage a l'autre ---------------------

const ui = {
    site: null,         // site auquel se rapportent les choix ci-dessous
    night: null,        // coucher du Soleil (ms) de la nuit que parcourt "step"
    step: null,         // null : la carte suit l'heure ; sinon pas depuis le coucher
    limit: 'eye',       // etoiles : 'eye' (a l'oeil nu ici) ou 'all' (jusqu'a 6)
    names: true,        // noms des constellations affiches
    // Instrument choisi, site par site : son nom, ou rien pour l'oeil nu.
    instruments: new Map(),
    selected: null      // cle de l'astre dont la fiche est ouverte
};

// Catalogues prepares une fois par visite (vecteurs unite J2000).
const prepared = { rawStars: null, stars: null, rawCons: null, cons: null, rawDsos: null, dsos: null };

// Calculs d'une nuit, gardes tant que le site et la nuit ne changent pas.
let nightCache = null;

// Observateurs de largeur des dessins de l'affichage en cours.
let observers = [];

// --- Petits outils -----------------------------------------------------------

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/** Instant de reference des vecteurs de catalogue : leur date ne sert pas. */
function epoch() {
    return Astronomy.MakeTime(new Date(Date.UTC(2000, 0, 1, 12)));
}

/** Vecteur unite J2000 d'un point donne par ascension droite et declinaison, en degres. */
function unitVector(raDeg, decDeg, time) {
    const ra = raDeg * RAD;
    const dec = decDeg * RAD;
    return new Astronomy.Vector(Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec), time);
}

/** Ecart angulaire en degres entre deux vecteurs. */
function angleBetween(a, b) {
    const dot = (a.x * b.x + a.y * b.y + a.z * b.z) /
        (Math.hypot(a.x, a.y, a.z) * Math.hypot(b.x, b.y, b.z));
    return Math.acos(clamp(dot, -1, 1)) / RAD;
}

/** Hauteur et azimut d'un vecteur J2000 pour une matrice de rotation locale. */
function horizonOf(rot, vec) {
    const hor = Astronomy.HorizonFromVector(Astronomy.RotateVector(rot, vec), 'normal');
    return { alt: hor.lat, az: hor.lon };
}

/** Direction J2000 d'un corps vu du site (vecteur d'Astronomy Engine). */
function directionOf(body, date, observer) {
    return Astronomy.Equator(body, date, observer, false, true).vec;
}

function stopObservers() {
    for (const one of observers) {
        one.disconnect();
    }
    observers = [];
}

/**
 * Redessine un cadre a sa largeur reelle, des qu'elle est connue puis a chaque
 * changement. Rend une fonction qui refait le dessin a la largeur courante.
 */
function onWidth(box, draw) {
    let last = 0;
    const watcher = new ResizeObserver((entries) => {
        const width = Math.round(entries[0].contentRect.width);
        if (width > 0 && width !== last) {
            last = width;
            // Le dessin attend l'image suivante : redessiner pendant la
            // notification elle-meme fait signaler une boucle par certains
            // navigateurs (WebKit en fait une erreur).
            window.requestAnimationFrame(() => draw(last));
        }
    });
    watcher.observe(box);
    observers.push(watcher);
    return () => {
        if (last > 0) {
            draw(last);
        }
    };
}

/**
 * Gestionnaire de place des inscriptions d'un dessin carre de cote "size" :
 * chaque etiquette prend la premiere place libre autour de son repere.
 *   reserve(x, y, r)  garde un carre libre de toute etiquette
 *   block(boite)      garde un rectangle { x0, x1, y0, y1 }
 *   free(boite)       vrai si le rectangle ne recouvre rien de garde
 *   inside(boite)     vrai si le rectangle tient dans le dessin
 *   place(x, y, texte, corps, ecart, force)
 *                     cherche une place a droite, a gauche, au-dessus puis
 *                     au-dessous du point et rend { x, y, anchor }, ou null.
 *                     Avec force, l'etiquette est ecrite meme si elle en
 *                     recouvre une autre.
 */
function makePlacer(size) {
    const boxes = [];
    const free = (b) => !boxes.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
    const inside = (b) => b.x0 >= 1 && b.x1 <= size - 1 && b.y0 >= 1 && b.y1 <= size - 1;
    return {
        free,
        inside,
        block(box) {
            boxes.push(box);
        },
        reserve(x, y, r) {
            boxes.push({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
        },
        place(x, y, text, font, gap, force) {
            // Largeur estimee : un peu plus d'un demi-corps par caractere.
            const w = text.length * font * 0.58;
            const tries = [
                { x: x + gap, y: y + font * 0.35, anchor: 'start', x0: x + gap, x1: x + gap + w },
                { x: x - gap, y: y + font * 0.35, anchor: 'end', x0: x - gap - w, x1: x - gap },
                { x, y: y - gap - 2, anchor: 'middle', x0: x - w / 2, x1: x + w / 2 },
                { x, y: y + gap + font * 0.8, anchor: 'middle', x0: x - w / 2, x1: x + w / 2 }
            ];
            let fallback = null;
            for (const one of tries) {
                const box = { x0: one.x0, x1: one.x1, y0: one.y - font * 0.85, y1: one.y + font * 0.3 };
                if (!inside(box)) {
                    continue;
                }
                if (free(box)) {
                    boxes.push(box);
                    return one;
                }
                fallback = fallback || { one, box };
            }
            if (force && fallback) {
                boxes.push(fallback.box);
                return fallback.one;
            }
            return null;
        }
    };
}

// --- Catalogues --------------------------------------------------------------

/** Rang d'une constellation : la magnitude de sa plus brillante etoile. */
function rankOf(lines, stars) {
    let best = 9;
    const near = Math.cos(0.7 * RAD);
    for (const line of lines) {
        for (const point of line) {
            for (let i = 0; i < stars.count && stars.mag[i] < 4.5; i += 1) {
                const v = stars.vec[i];
                if (v.x * point.x + v.y * point.y + v.z * point.z > near && stars.mag[i] < best) {
                    best = stars.mag[i];
                }
            }
        }
    }
    return best;
}

/** Charge les catalogues et prepare leurs vecteurs, une fois par visite. */
async function loadCatalogs(ctx) {
    const safe = (name) => ctx.catalog(name).catch(() => null);
    const [stars, cons, dsos] = await Promise.all([safe('stars'), safe('constellations'), safe('dsos')]);
    const time = epoch();

    if (stars !== prepared.rawStars) {
        prepared.rawStars = stars;
        prepared.stars = null;
        if (stars && Array.isArray(stars.stars)) {
            prepared.stars = {
                count: stars.stars.length,
                vec: stars.stars.map((row) => unitVector(row[0], row[1], time)),
                mag: stars.stars.map((row) => row[2]),
                bv: stars.stars.map((row) => row[3]),
                names: new Map(Array.isArray(stars.names) ? stars.names : []),
                // Quelques etoiles ont un nom francais different du nom d'usage.
                namesFr: new Map(Array.isArray(stars.names_fr) ? stars.names_fr : [])
            };
        }
        // Les rangs des constellations dependent des etoiles : a refaire.
        prepared.rawCons = null;
    }
    if (cons !== prepared.rawCons) {
        prepared.rawCons = cons;
        prepared.cons = null;
        if (cons && Array.isArray(cons.constellations)) {
            prepared.cons = cons.constellations.map((one) => {
                const lines = (one.lines || []).map((line) => line.map((p) => unitVector(p[0], p[1], time)));
                // Le Serpent, en deux morceaux, porte deux points d'etiquette.
                const labels = [one.label, one.label2]
                    .filter((p) => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number')
                    .map((p) => unitVector(p[0], p[1], time));
                return {
                    id: one.id, la: one.la, fr: one.fr,
                    labels,
                    lines,
                    rank: prepared.stars ? rankOf(lines, prepared.stars) : 9
                };
            });
            // Les plus marquantes d'abord : leurs noms passent en premier.
            prepared.cons.sort((a, b) => a.rank - b.rank);
        }
    }
    if (dsos !== prepared.rawDsos) {
        prepared.rawDsos = dsos;
        prepared.dsos = null;
        if (dsos && Array.isArray(dsos.objects)) {
            const types = dsos.types || {};
            prepared.dsos = {
                types,
                // Les reperes de position (type "pos" : centre galactique...) ne
                // sont pas des cibles.
                objects: dsos.objects
                    .filter((o) => o.type !== 'pos' && !(types[o.type] && types[o.type].marker) &&
                        typeof o.id === 'string' && typeof o.ra === 'number' && typeof o.dec === 'number')
                    .map((o) => ({ ...o, vec: unitVector(o.ra, o.dec, time) }))
            };
        }
    }
    return {
        stars: prepared.stars,
        cons: prepared.cons,
        dsos: prepared.dsos
    };
}

// --- Calculs d'une nuit --------------------------------------------------------

/**
 * Calcule une fois pour la nuit, par pas de dix minutes du coucher au lever
 * du Soleil : la matrice de rotation locale, la hauteur du Soleil, la Lune
 * (hauteur et direction), la hauteur de chaque planete et de chaque objet du
 * ciel profond. Les courbes et le classement des cibles lisent ces tableaux.
 */
function buildNight(ctx, cat, night) {
    const key = `${ctx.siteId}|${night.sunset.getTime()}|${cat.dsos ? cat.dsos.objects.length : 0}`;
    if (nightCache && nightCache.key === key) {
        return nightCache;
    }
    const t0 = night.sunset.getTime() / 1000;
    const t1 = night.sunrise.getTime() / 1000;
    const count = Math.ceil((t1 - t0) / STEP_S);
    const times = [];
    for (let i = 0; i <= count; i += 1) {
        times.push(Math.min(t1, t0 + i * STEP_S));
    }
    const observer = ctx.observer;
    const data = {
        key, t0, t1, times,
        rots: [],
        sun: new Float32Array(times.length),
        moonAlt: new Float32Array(times.length),
        moonVec: [],
        bodies: {},
        dsos: new Map(),
        mags: {},
        events: new Map()
    };
    for (const body of PLANETS) {
        data.bodies[body] = new Float32Array(times.length);
    }
    for (let i = 0; i < times.length; i += 1) {
        const date = new Date(times[i] * 1000);
        data.rots.push(Astronomy.Rotation_EQJ_HOR(Astronomy.MakeTime(date), observer));
        data.sun[i] = ctx.sky.sunAltitude(date, observer);
        data.moonAlt[i] = ctx.sky.horizontal('Moon', date, observer).alt;
        data.moonVec.push(directionOf('Moon', date, observer));
        for (const body of PLANETS) {
            data.bodies[body][i] = ctx.sky.horizontal(body, date, observer).alt;
        }
    }
    if (cat.dsos) {
        for (const object of cat.dsos.objects) {
            data.dsos.set(object.id, trackOf(data, object.vec));
        }
    }
    for (const body of PLANETS) {
        data.mags[body] = Astronomy.Illumination(body, night.middle).mag;
    }
    data.mags.Moon = Astronomy.Illumination('Moon', night.middle).mag;
    nightCache = data;
    return data;
}

/** Hauteur d'un point fixe du ciel a chaque pas de la nuit. */
function trackOf(data, vec) {
    const track = new Float32Array(data.times.length);
    for (let i = 0; i < data.times.length; i += 1) {
        track[i] = horizonOf(data.rots[i], vec).alt;
    }
    return track;
}

/** Premier et dernier pas compris entre deux dates, ou null. */
function stepsBetween(data, start, end) {
    if (!start || !end) {
        return null;
    }
    const a = start.getTime() / 1000;
    const b = end.getTime() / 1000;
    let first = -1;
    let last = -1;
    for (let i = 0; i < data.times.length; i += 1) {
        if (data.times[i] >= a && data.times[i] <= b) {
            if (first < 0) {
                first = i;
            }
            last = i;
        }
    }
    return first < 0 ? null : { first, last, start, end };
}

/**
 * Ce qui reste d'un creneau a partir de maintenant : une cible deja couchee ne
 * se propose plus. Rend null si le creneau est absent ou tout entier passe.
 */
function stillAhead(ctx, data, range) {
    if (!range) {
        return null;
    }
    const nowSec = ctx.nowSec();
    let first = range.first;
    while (first <= range.last && data.times[first] < nowSec) {
        first += 1;
    }
    if (first >= range.last) {
        return null;
    }
    return first === range.first ? range : { ...range, first, start: new Date(data.times[first] * 1000) };
}

/** Plus grande hauteur d'un trace entre deux pas, et le pas ou elle est atteinte. */
function highest(track, range) {
    let best = range.first;
    for (let i = range.first; i <= range.last; i += 1) {
        if (track[i] > track[best]) {
            best = i;
        }
    }
    return { step: best, alt: track[best] };
}

// --- Instruments et cibles ---------------------------------------------------

/** Ce qu'il faut savoir d'un instrument sur ce site (null : l'oeil nu). */
function instrumentInfo(ctx, inst) {
    const { t, fmt } = ctx;
    const pupil = typeof ctx.observing.eye_pupil === 'number' ? ctx.observing.eye_pupil : 7;
    const sqm = typeof ctx.observing.sqm === 'number' ? ctx.observing.sqm : null;
    const eye = ctx.sky.nakedEyeLimit(sqm, pupil);
    if (!inst) {
        return {
            name: t('sk.eye'), limit: eye, announced: false,
            magnification: 1, exitPupil: null, fieldArcmin: null, fieldText: null
        };
    }
    if (inst.kind === 'camera') {
        const field = Array.isArray(inst.fov_arcmin) ? inst.fov_arcmin : null;
        return {
            name: inst.name,
            limit: ctx.sky.reachOf(inst, eye, pupil),
            announced: typeof inst.limit_mag === 'number',
            magnification: null, exitPupil: null,
            fieldArcmin: field ? Math.min(field[0], field[1]) : null,
            fieldText: field ? t('sk.fovArcmin', { a: fmt.num(field[0], 1), b: fmt.num(field[1], 1) }) : null
        };
    }
    return {
        name: inst.name,
        limit: ctx.sky.reachOf(inst, eye, pupil),
        announced: false,
        magnification: inst.magnification,
        exitPupil: Math.min(inst.aperture / inst.magnification, pupil),
        fieldArcmin: typeof inst.fov === 'number' ? inst.fov * 60 : null,
        fieldText: typeof inst.fov === 'number' ? fmt.deg(inst.fov, 1) : null
    };
}

/**
 * Note d'une cible, de 0 a 100. Quatre termes de 0 a 1, 1 etant favorable :
 *   eclat    marge entre la magnitude de la cible, alourdie par spreadLoss
 *            pour un objet etendu, et la limite de l'instrument (six
 *            magnitudes de marge donnent le maximum). La limite est
 *            plafonnee a 11,5 dans ce calcul : sans cela, un capteur qui
 *            atteint la magnitude 18 noterait pareil tout le catalogue, et
 *            les objets les plus brillants ne ressortiraient plus
 *   hauteur  hauteur maximale pendant le creneau, de la hauteur minimale du
 *            site (0) a 70 degres et plus (1)
 *   lune     1 loin d'une Lune eteinte ou couchee, 0 tout pres d'une pleine
 *            Lune haute dans le ciel
 *   taille   1 si la cible tient dans le champ et se distingue d'une etoile,
 *            moins si elle deborde du champ ou reste un point
 * L'eclat et la hauteur comptent le plus : 35 et 30 %, puis la Lune 20 %, la
 * taille 15 %.
 */
function scoreOf(terms) {
    return Math.round(100 * (0.35 * terms.bright + 0.30 * terms.height + 0.20 * terms.moon + 0.15 * terms.size));
}

/**
 * Magnitudes que perd un objet etendu regarde a l'oeil, nu ou derriere un
 * oculaire. Son eclat se repartit sur sa surface : a magnitude egale, il se
 * voit moins bien qu'une etoile. Regle simple : rien jusqu'a 10 minutes d'arc,
 * puis une demi-magnitude a chaque doublement de la taille. Elle suit de pres
 * l'echelle de John Bortle (Sky & Telescope, 2001). M31, de magnitude 3,4, y est
 * tout juste visible quand la limite a l'oeil nu vaut 5,5 environ : la regle la
 * retient a partir de 5,52. A 4, seules les Pleiades restent peut-etre
 * visibles : la regle garde M45 et ecarte M31 et M44. Un capteur cumule les
 * poses : il n'y est pas soumis.
 */
function spreadLoss(sizeArcmin, info) {
    if (info.magnification === null || typeof sizeArcmin !== 'number' || sizeArcmin <= 10) {
        return 0;
    }
    return 0.5 * Math.log2(sizeArcmin / 10);
}

/** Terme de taille de la note, et drapeau "plus grand que le champ". */
function sizeTerm(sizeArcmin, info) {
    if (typeof sizeArcmin !== 'number') {
        return { value: 0.8, tooBig: false };
    }
    if (info.fieldArcmin && sizeArcmin > info.fieldArcmin) {
        return { value: 0.5, tooBig: true };
    }
    // Aux jumelles ou a l'oeil nu, une cible dont la taille grossie reste
    // sous le demi-degre se distingue mal d'une etoile.
    if (info.magnification && sizeArcmin * info.magnification < 30) {
        return { value: 0.6, tooBig: false };
    }
    return { value: 1, tooBig: false };
}

/**
 * Classe les cibles de la nuit pour un instrument. Rend { list, excluded,
 * range, deep } : les meilleures cibles, le nombre de cibles ecartees pour
 * cause de Lune, le creneau juge pour le ciel profond et s'il est noir.
 */
function rankTargets(ctx, cat, night, data, info) {
    // Seul le reste de la nuit est juge. Une fois la nuit noire finie, le ciel
    // profond l'est sur ce qui reste de nuit utile ; une fois la nuit utile
    // finie elle aussi, la nuit est montree telle qu'elle a ete.
    const wholeUsable = stepsBetween(data, night.civilEnd, night.civilStart);
    const wholeDark = stepsBetween(data, night.darkStart, night.darkEnd);
    const ahead = stillAhead(ctx, data, wholeUsable);
    const usable = ahead || wholeUsable;
    const dark = ahead ? stillAhead(ctx, data, wholeDark) : wholeDark;
    const out = {
        list: [], excluded: 0, usable, range: dark || usable, deep: Boolean(dark), darkOver: Boolean(wholeDark && !dark)
    };
    if (!usable) {
        return out;
    }
    const minAlt = ctx.minAlt;
    const fraction = night.moon ? night.moon.fraction : 0;
    const heightTerm = (alt) => clamp((alt - minAlt) / Math.max(1, 70 - minAlt), 0, 1);
    const brightTerm = (mag) => clamp((Math.min(info.limit, 11.5) - mag) / 6, 0, 1);
    const all = [];

    // Planetes et Lune : jugees sur la nuit utile.
    for (const body of PLANETS) {
        const top = highest(data.bodies[body], usable);
        const mag = data.mags[body];
        if (top.alt < minAlt || mag > info.limit) {
            continue;
        }
        const date = new Date(data.times[top.step] * 1000);
        const sep = angleBetween(directionOf(body, date, ctx.observer), data.moonVec[top.step]);
        const moonUp = clamp(data.moonAlt[top.step] / 20, 0, 1);
        // Une planete ne souffre de la Lune que tout pres d'elle.
        const moon = 1 - fraction * moonUp * clamp((8 - sep) / 8, 0, 1);
        all.push({
            key: `planet:${body}`, kind: 'planet', id: body, name: ctx.t(`planet.${body}`),
            mag, size: null, tooBig: false, sep, top, range: usable,
            score: scoreOf({ bright: brightTerm(mag), height: heightTerm(top.alt), moon, size: 1 })
        });
    }
    const moonTop = highest(data.moonAlt, usable);
    if (moonTop.alt >= minAlt) {
        all.push({
            key: 'moon', kind: 'moon', id: 'Moon', name: ctx.t('planet.Moon'),
            mag: data.mags.Moon, size: 31, tooBig: Boolean(info.fieldArcmin && info.fieldArcmin < 31),
            sep: null, top: moonTop, range: usable,
            score: scoreOf({ bright: 1, height: heightTerm(moonTop.alt), moon: 1, size: 1 })
        });
    }

    // Ciel profond : juge sur la nuit noire quand elle existe.
    if (cat.dsos) {
        for (const object of cat.dsos.objects) {
            const seenMag = object.mag + spreadLoss(object.size, info);
            if (typeof object.mag !== 'number' || seenMag > info.limit) {
                continue;
            }
            const top = highest(data.dsos.get(object.id), out.range);
            if (top.alt < minAlt) {
                continue;
            }
            const sep = angleBetween(object.vec, data.moonVec[top.step]);
            const moonUp = clamp(data.moonAlt[top.step] / 20, 0, 1);
            // Ecartee si la Lune, levee, est trop proche : 5 degres pour un fin
            // croissant, jusqu'a 30 degres pour une pleine Lune.
            if (data.moonAlt[top.step] > 0 && sep < 5 + 25 * fraction) {
                out.excluded += 1;
                continue;
            }
            const moon = 1 - fraction * moonUp * clamp((90 - sep) / 90, 0, 1);
            const size = sizeTerm(object.size, info);
            all.push({
                key: `dso:${object.id}`, kind: 'dso', id: object.id, object,
                name: object.id, mag: object.mag, size: object.size, tooBig: size.tooBig,
                sep, top, range: out.range,
                score: scoreOf({ bright: brightTerm(seenMag), height: heightTerm(top.alt), moon, size: size.value })
            });
        }
    }
    all.sort((a, b) => b.score - a.score);
    out.list = all.slice(0, MAX_TARGETS);
    return out;
}

// --- Levers, culminations, couchers ------------------------------------------

/** Les memes horaires pour un point fixe du ciel (etoile, objet du ciel profond). */
function eventsOfPoint(ctx, raDeg, decDeg, reference) {
    // Astronomy Engine reserve huit etoiles a definir ; Star1 sert a sky.js.
    Astronomy.DefineStar('Star2', raDeg / 15, decDeg, 1000);
    return ctx.sky.eventsOf('Star2', ctx.observer, reference);
}

// --- Passages de satellites de la nuit ---------------------------------------

/**
 * Partie visible des passages annonces pendant la nuit, avec leur trajectoire
 * dans le ciel. Rend { ready, announced, arcs, mismatched } : ready dit si les
 * deux sources sont la, announced compte les passages annonces pour la nuit,
 * arcs porte ceux qui seront dessines. Une orbite qui ne retrouve pas un
 * passage annonce n'est pas dessinee : son satellite va dans "mismatched".
 */
function nightPasses(ctx, night, passes, tle) {
    const out = { ready: false, announced: 0, arcs: [], mismatched: [] };
    if (!night || passes.state !== 'ok' || tle.state !== 'ok' ||
        !Array.isArray(passes.data.sats) || !Array.isArray(tle.data.sats)) {
        return out;
    }
    out.ready = true;
    const t0 = night.sunset.getTime() / 1000;
    const t1 = night.sunrise.getTime() / 1000;
    for (const entry of passes.data.sats) {
        const name = SAT_KEYS[entry.id] ? ctx.t(SAT_KEYS[entry.id]) : String(entry.name || entry.id);
        const orbit = sat.makeSat(tle.data.sats.find((one) => one.id === entry.id));
        for (const pass of Array.isArray(entry.passes) ? entry.passes : []) {
            const win = sat.visibleWindow(pass);
            if (!(win.end > t0 && win.start < t1 && win.end > win.start)) {
                continue;
            }
            out.announced += 1;
            if (!orbit || !sat.agrees(orbit, ctx.place, pass).ok) {
                if (!out.mismatched.includes(name)) {
                    out.mismatched.push(name);
                }
                continue;
            }
            const path = sat.skyPath(orbit, ctx.place, win.start, win.end, 10).filter((p) => p.alt > 0);
            if (path.length >= 2) {
                out.arcs.push({
                    key: `sat:${entry.id}:${win.start}`, id: entry.id, name, pass, win, path, orbit
                });
            }
        }
    }
    out.arcs.sort((a, b) => a.win.start - b.win.start);
    return out;
}

// --- Symboles ----------------------------------------------------------------

/** Symbole d'une planete : une forme propre a chacune, en plus de son nom. */
function planetGlyph(ctx, body) {
    const { s } = ctx;
    switch (body) {
    case 'Mercury':
        return s('path', { d: 'M0 -5.5 L5.5 0 L0 5.5 L-5.5 0 Z' });
    case 'Venus':
        return s('path', { d: 'M0 -7.5 L2 -2 L7.5 0 L2 2 L0 7.5 L-2 2 L-7.5 0 L-2 -2 Z' });
    case 'Mars':
        return s('path', { d: 'M0 -6 L5.6 4 L-5.6 4 Z' });
    case 'Jupiter':
        return s('g', null, s('circle', { r: 6 }), s('path', { d: 'M-5.4 -2 H5.4 M-5.4 2 H5.4' }));
    case 'Saturn':
        return s('g', null, s('circle', { r: 4.2 }), s('ellipse', { rx: 9, ry: 2.6, transform: 'rotate(-20)' }));
    case 'Uranus':
        return s('rect', { x: -4.6, y: -4.6, width: 9.2, height: 9.2 });
    default:
        return s('path', { d: 'M0 -6 L5.7 -1.9 L3.5 4.9 L-3.5 4.9 L-5.7 -1.9 Z' });
    }
}

/** Symbole d'un objet du ciel profond, selon sa famille. */
function dsoGlyph(ctx, type) {
    const { s } = ctx;
    switch (DSO_FAMILY[type]) {
    case 'cluster':
        return s('circle', { r: 5.5, class: 'sk-dotted' });
    case 'globular':
        return s('g', null, s('circle', { r: 5.5 }), s('path', { d: 'M-5.5 0 H5.5 M0 -5.5 V5.5' }));
    case 'galaxy':
        return s('ellipse', { rx: 7, ry: 3.4, transform: 'rotate(-25)' });
    default:
        return s('rect', { x: -4.8, y: -4.8, width: 9.6, height: 9.6 });
    }
}

/**
 * Disque de la Lune avec sa phase. Le cote eclaire est dessine vers la
 * droite ; l'appelant tourne le symbole vers le Soleil.
 *   fraction  part eclairee du disque, de 0 a 1
 *   r         rayon du symbole
 */
function moonGlyph(ctx, fraction, r) {
    const { s, px } = ctx;
    const k = clamp(fraction, 0, 1);
    const a = px(Math.abs(1 - 2 * k) * r);
    // Demi-cercle eclaire, puis terminateur : une demi-ellipse qui deborde
    // du cote sombre pour une Lune gibbeuse, qui mord le cote clair pour un
    // croissant.
    const lit = `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${a} ${r} 0 0 ${k > 0.5 ? 1 : 0} 0 ${-r} Z`;
    return s('g', null,
        s('circle', { r, class: 'sk-moon-dark' }),
        s('path', { d: lit, class: 'sk-moon-lit' }));
}

// --- La rubrique -------------------------------------------------------------

export async function render(root, ctx) {
    const { t, h, s, fmt, tz } = ctx;
    stopObservers();

    const [cat, passes, tle] = await Promise.all([loadCatalogs(ctx), ctx.feed('passes'), ctx.feed('tle')]);
    const nights = ctx.nights();
    const night = nights.length > 0 ? nights[0] : null;
    const data = night ? buildNight(ctx, cat, night) : null;
    const steps = data ? data.times.length - 1 : 0;

    // Les choix d'heure et d'astre valent pour un site et une nuit donnes.
    const nightKey = night ? night.sunset.getTime() : null;
    if (ui.site !== ctx.siteId || ui.night !== nightKey) {
        ui.site = ctx.siteId;
        ui.night = nightKey;
        ui.step = null;
        ui.selected = null;
    }

    const sats = nightPasses(ctx, night, passes, tle);
    const pupil = typeof ctx.observing.eye_pupil === 'number' ? ctx.observing.eye_pupil : 7;
    const eyeLimit = ctx.sky.nakedEyeLimit(typeof ctx.observing.sqm === 'number' ? ctx.observing.sqm : null, pupil);
    const conName = (id) => {
        const one = cat.cons ? cat.cons.find((c) => c.id === id) : null;
        if (!one) {
            return id || '-';
        }
        return ctx.lang === 'fr' ? one.fr : one.la;
    };
    const dsoName = (object) => {
        // Nom dans la langue de la page, sinon en anglais, sinon la designation.
        const local = object.names ? (object.names[ctx.lang] || object.names.en) : null;
        return local ? `${object.id}, ${local}` : object.id;
    };
    const starName = (index) => {
        if (!cat.stars) {
            return '-';
        }
        return (ctx.lang === 'fr' && cat.stars.namesFr.get(index)) || cat.stars.names.get(index) || '-';
    };
    const typeName = (code) => {
        const one = cat.dsos && cat.dsos.types ? cat.dsos.types[code] : null;
        return one && one[ctx.lang] ? one[ctx.lang] : '-';
    };

    // Elements mis a jour sur place quand l'heure ou un reglage change.
    const el = {
        time: h('div', { class: 'sk-timebox' }),
        options: h('div', { class: 'sk-options' }),
        mapBox: h('div', { class: 'sk-mapbox photo' }),
        canvas: h('canvas', { class: 'sk-canvas', 'aria-hidden': 'true' }),
        notes: h('div', { class: 'sk-notes' }),
        detail: h('div', { class: 'sk-detail' }),
        curves: h('div', { class: 'sk-curves' }),
        curvesLegend: h('div'),
        targets: h('div', { class: 'sk-targets' })
    };
    let ranking = null;
    let redrawMap = () => {};
    let redrawCurves = () => {};
    let curveFrame = null;      // geometrie du dernier trace des courbes
    let daylightNoted = null;   // etat "il fait jour" affiche dans les notes

    // --- Heure de la carte ---------------------------------------------------

    /** Pas de la nuit le plus proche d'un instant, borne a la nuit. */
    const stepOf = (date) => clamp(Math.round((date.getTime() / 1000 - data.t0) / STEP_S), 0, steps);
    /** Position du curseur : le pas choisi, ou celui de l'heure courante. */
    const sliderStep = () => (ui.step === null ? stepOf(ctx.now()) : ui.step);
    /** Instant montre par la carte. */
    const mapDate = () => (ui.step === null || !data ? ctx.now() : new Date(data.times[ui.step] * 1000));

    /** Instrument choisi pour ce site, ou null : l'oeil nu. */
    function chosenInstrument() {
        return ctx.instruments.find((one) => one.name === ui.instruments.get(ctx.siteId)) || null;
    }

    function currentInstrument() {
        return instrumentInfo(ctx, chosenInstrument());
    }

    function refreshRanking() {
        ranking = data ? rankTargets(ctx, cat, night, data, currentInstrument()) : null;
    }

    /**
     * Refait ce qui depend de l'heure de la carte, et rien d'autre : la carte,
     * le repere d'heure des courbes, la fiche, et les notes quand le jour se
     * leve ou tombe. C'est ce qui tourne a chaque pas du curseur.
     */
    function refreshTime() {
        redrawMap();
        markCurveTime();
        if (isDaylight() !== daylightNoted) {
            paintNotes();
        }
        paintDetail();
    }

    function setStep(step) {
        ui.step = step;
        paintControls();
        refreshTime();
    }

    function select(key) {
        ui.selected = ui.selected === key ? null : key;
        redrawMap();
        redrawCurves();
        paintDetail();
        paintTargets();
    }

    function setInstrument(name) {
        ui.instruments.set(ctx.siteId, name);
        refreshRanking();
        paintControls();
        redrawMap();
        redrawCurves();
        paintTargets();
    }

    // --- Reglages ------------------------------------------------------------

    /** Choix de l'instrument, ou null quand le site n'en a aucun. */
    function instrumentSelect(id) {
        if (ctx.instruments.length === 0) {
            return null;
        }
        const chosen = chosenInstrument();
        // La valeur vide designe l'oeil nu : aucun instrument n'a un nom vide.
        const select$ = h('select', {
            id, class: 'sk-select',
            on: { change: (event) => setInstrument(event.target.value) }
        },
        h('option', { value: '' }, t('sk.eye')),
        ctx.instruments.map((one) => h('option', { value: one.name }, one.name)));
        select$.value = chosen ? chosen.name : '';
        return h('div', { class: 'sk-field' }, h('label', { for: id }, t('sk.instrument')), select$);
    }

    function toggle(label, pressed, action, title, key) {
        return h('button', {
            type: 'button', class: 'sk-btn', 'aria-pressed': pressed === null ? null : String(pressed),
            title: title || null, on: { click: action },
            data: { key: key || null }
        }, label);
    }

    function paintControls() {
        const date = mapDate();
        const time = h('div', { class: 'sk-time' },
            h('div', { class: 'sk-time-head' },
                h('span', { class: 'sk-time-now' }, t('sk.timeLabel', { day: fmt.day(date, tz), time: fmt.time(date, tz) })),
                h('span', { class: 'note' }, t(ui.step === null ? 'sk.following' : 'sk.frozen'))));
        if (data) {
            const slider = h('input', {
                type: 'range', id: 'sk-slider', class: 'sk-slider', min: 0, max: steps, step: 1,
                'aria-label': t('sk.slider'),
                'aria-valuetext': t('sk.timeLabel', { day: fmt.day(date, tz), time: fmt.time(date, tz) }),
                on: {
                    input: (event) => {
                        // Pendant le glissement, seuls la carte et le libelle
                        // suivent : le curseur garde ainsi la main.
                        ui.step = Number(event.target.value);
                        const now = mapDate();
                        const label = t('sk.timeLabel', { day: fmt.day(now, tz), time: fmt.time(now, tz) });
                        time.querySelector('.sk-time-now').textContent = label;
                        time.querySelector('.sk-time-head .note').textContent = t('sk.frozen');
                        event.target.setAttribute('aria-valuetext', label);
                        refreshTime();
                    }
                }
            });
            slider.value = String(sliderStep());
            time.appendChild(h('div', { class: 'sk-time-buttons' },
                toggle(t('sk.timeNow'), ui.step === null, () => setStep(null)),
                toggle(t('sk.back'), null, () => setStep(clamp(sliderStep() - 6, 0, steps)), t('sk.backTitle')),
                toggle(t('sk.forward'), null, () => setStep(clamp(sliderStep() + 6, 0, steps)), t('sk.forwardTitle'))));
            time.appendChild(slider);
            time.appendChild(h('div', { class: 'sk-time-ends' },
                h('span', null, `${night.noSunset ? '' : `${t('common.set')} `}${fmt.time(night.sunset, tz)}`),
                h('span', null, `${night.noSunrise ? '' : `${t('common.rise')} `}${fmt.time(night.sunrise, tz)}`)));
            // De jour, le curseur ne peut pas montrer l'heure courante : on
            // dit alors quelle nuit il parcourt.
            const nowSec = ctx.nowSec();
            if (ui.step === null && (nowSec < data.t0 || nowSec > data.t1)) {
                time.appendChild(h('p', { class: 'note' }, t('sk.sliderRange', {
                    day: fmt.day(night.sunset, tz), start: fmt.time(night.sunset, tz), end: fmt.time(night.sunrise, tz)
                })));
            }
        } else {
            time.appendChild(h('p', { class: 'note' }, t('sk.noNight')));
        }
        ctx.fill(el.time, time);
        // Sous un ciel assez noir, l'oeil nu va aussi loin que le catalogue ou
        // plus loin : les deux choix montreraient la meme carte.
        const whole = Math.round(eyeLimit * 10) / 10 >= STARS_LIMIT;
        ctx.fill(el.options,
            h('div', { class: 'sk-field' },
                h('span', { class: 'sk-field-label' }, t('sk.stars')),
                whole ? h('p', { class: 'note' }, t('sk.starsWhole', { mag: fmt.mag(eyeLimit) })) : h('div', { class: 'sk-buttons' },
                    toggle(t('sk.starsEye', { mag: fmt.mag(eyeLimit) }), ui.limit === 'eye', () => {
                        ui.limit = 'eye';
                        paintControls();
                        redrawMap();
                    }),
                    toggle(t('sk.starsAll'), ui.limit === 'all', () => {
                        ui.limit = 'all';
                        paintControls();
                        redrawMap();
                    }))),
            h('div', { class: 'sk-field' },
                toggle(t(ui.names ? 'sk.namesOn' : 'sk.namesOff'), ui.names, () => {
                    ui.names = !ui.names;
                    paintControls();
                    redrawMap();
                }, null, 'sk-names')),
            instrumentSelect('sk-instrument'));
    }

    // --- Visuel 2 : la carte -------------------------------------------------

    /** Positions des astres du Systeme solaire a un instant. */
    function bodiesAt(date) {
        const list = [];
        const moon = ctx.sky.moonState(date, ctx.observer);
        const sun = ctx.sky.horizontal('Sun', date, ctx.observer);
        list.push({ key: 'moon', kind: 'moon', id: 'Moon', name: t('planet.Moon'), alt: moon.alt, az: moon.az, moon });
        list.push({ key: 'sun', kind: 'sun', id: 'Sun', name: t('planet.Sun'), alt: sun.alt, az: sun.az });
        for (const body of PLANETS) {
            const pos = ctx.sky.horizontal(body, date, ctx.observer);
            list.push({ key: `planet:${body}`, kind: 'planet', id: body, name: t(`planet.${body}`), alt: pos.alt, az: pos.az });
        }
        return list;
    }

    /**
     * Point de la carte, a "step" degres d'un astre en direction d'un autre :
     * sert a tourner le cote eclaire de la Lune vers le Soleil.
     */
    function toward(from, to, step) {
        const vec = (p) => [Math.cos(p.alt * RAD) * Math.cos(p.az * RAD), Math.cos(p.alt * RAD) * Math.sin(p.az * RAD), Math.sin(p.alt * RAD)];
        const a = vec(from);
        const b = vec(to);
        const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const tangent = [b[0] - dot * a[0], b[1] - dot * a[1], b[2] - dot * a[2]];
        const norm = Math.hypot(tangent[0], tangent[1], tangent[2]) || 1;
        const k = Math.tan(step * RAD);
        const p = [a[0] + k * tangent[0] / norm, a[1] + k * tangent[1] / norm, a[2] + k * tangent[2] / norm];
        const len = Math.hypot(p[0], p[1], p[2]);
        return { alt: Math.asin(p[2] / len) / RAD, az: Math.atan2(p[1], p[0]) / RAD };
    }

    /**
     * Cadre d'un dessin de la carte, de cote "size" : l'instant, la matrice de
     * rotation, la projection, les astres du Systeme solaire et le
     * gestionnaire de place des etiquettes.
     */
    function mapView(size) {
        const date = mapDate();
        const R = size / 2 - 17;
        const cx = size / 2;
        const cy = size / 2;
        const bodies = bodiesAt(date);
        const sun = bodies.find((one) => one.kind === 'sun');
        return {
            size, R, cx, cy, date, bodies, sun,
            rot: Astronomy.Rotation_EQJ_HOR(Astronomy.MakeTime(date), ctx.observer),
            phase: sun.alt > -0.8 ? 'day' : sun.alt > -6 ? 'civil' : sun.alt > -12 ? 'naut' : sun.alt > -18 ? 'astro' : 'night',
            placer: makePlacer(size),
            // Projection stereographique : elle garde la forme des
            // constellations. Nord en haut, est a gauche.
            point(alt, az) {
                const r = R * Math.tan((90 - alt) * RAD / 2);
                return { x: cx - r * Math.sin(az * RAD), y: cy - r * Math.cos(az * RAD) };
            }
        };
    }

    /**
     * Peint le canvas : fond du ciel, cercles de hauteur, lignes des
     * constellations, etoiles. Rend la liste des etoiles nommees visibles,
     * avec leur place sur la carte.
     */
    function paintSky(view) {
        const { size, R, cx, cy, rot, point } = view;
        const dpr = Math.min(3, window.devicePixelRatio || 1);
        // Le canvas est garde d'un dessin a l'autre : seule sa taille change
        // avec celle du cadre. Le recreer a chaque pas du curseur couterait cher.
        const canvas = el.canvas;
        const side = Math.round(size * dpr);
        if (canvas.width !== side) {
            canvas.width = side;
            canvas.height = side;
        }
        const g = canvas.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, side, side);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.globalAlpha = 1;
        g.beginPath();
        g.arc(cx, cy, R, 0, 2 * Math.PI);
        g.fillStyle = INK[view.phase];
        g.fill();
        g.save();
        g.clip();
        g.strokeStyle = INK.ring;
        g.lineWidth = 1;
        for (const alt of [30, 60]) {
            g.beginPath();
            g.arc(cx, cy, R * Math.tan((90 - alt) * RAD / 2), 0, 2 * Math.PI);
            g.stroke();
        }
        // De jour, les etoiles et les lignes ne sont qu'un repere : estompees.
        const dim = view.phase === 'day' || view.phase === 'civil' ? 0.4 : 1;
        if (cat.cons) {
            g.strokeStyle = INK.line;
            g.globalAlpha = 0.85 * dim;
            g.beginPath();
            for (const con of cat.cons) {
                for (const line of con.lines) {
                    let pen = false;
                    for (const vec of line) {
                        const hor = horizonOf(rot, vec);
                        // Un point tres bas sous l'horizon part a l'infini sur
                        // la carte : la ligne s'arrete avant.
                        if (hor.alt < -25) {
                            pen = false;
                            continue;
                        }
                        const p = point(hor.alt, hor.az);
                        if (pen) {
                            g.lineTo(p.x, p.y);
                        } else {
                            g.moveTo(p.x, p.y);
                        }
                        pen = true;
                    }
                }
            }
            g.stroke();
        }
        const named = [];
        if (cat.stars) {
            const limit = ui.limit === 'eye' ? eyeLimit : 99;
            const scale = clamp(size / 560, 0.75, 1.3);
            // Les etoiles sont rangees par eclat : la boucle s'arrete a la
            // premiere qui depasse la magnitude limite.
            for (let i = 0; i < cat.stars.count && cat.stars.mag[i] <= limit; i += 1) {
                const v = Astronomy.RotateVector(rot, cat.stars.vec[i]);
                // Composante vers le zenith nettement negative : sous l'horizon.
                if (v.z < -0.02) {
                    continue;
                }
                const hor = Astronomy.HorizonFromVector(v, 'normal');
                if (hor.lat < 0) {
                    continue;
                }
                const p = point(hor.lat, hor.lon);
                const mag = cat.stars.mag[i];
                const bv = cat.stars.bv[i];
                g.globalAlpha = clamp(1.15 - mag * 0.1, 0.45, 1) * dim;
                // Teinte d'apres l'indice de couleur B-V : du bleute a l'orange.
                g.fillStyle = typeof bv !== 'number' ? '#ffffff'
                    : bv < 0 ? '#cfdcff' : bv < 0.4 ? '#eef2ff' : bv < 0.9 ? '#fff6e6' : bv < 1.4 ? '#ffdcae' : '#ffc392';
                const r = Math.max(0.55, (6.8 - mag) * 0.42) * scale;
                if (r < 1.1) {
                    // A cette taille, un carre plein ne se distingue pas d'un
                    // disque, et se peint bien plus vite.
                    g.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
                } else {
                    g.beginPath();
                    g.arc(p.x, p.y, r, 0, 2 * Math.PI);
                    g.fill();
                }
                if (cat.stars.names.has(i)) {
                    named.push({ index: i, name: starName(i), mag, x: p.x, y: p.y });
                }
            }
        }
        g.restore();
        return named;
    }

    /**
     * Inscriptions fixes de la carte : horizon, points cardinaux, cercles de
     * hauteur, cercle de hauteur minimale. Leur place est reservee avant
     * celle de toute etiquette d'astre.
     */
    function fixedMarks(view, svg) {
        const { R, cx, cy, point, placer } = view;
        svg.appendChild(s('circle', { class: 'sk-horizon', cx, cy, r: ctx.px(R) }));
        for (const [key, az] of [['sk.n', 0], ['sk.e', 90], ['sk.s', 180], ['sk.w', 270]]) {
            const p = { x: cx - (R + 9) * Math.sin(az * RAD), y: cy - (R + 9) * Math.cos(az * RAD) };
            placer.reserve(p.x, p.y, 10);
            svg.appendChild(s('text', {
                class: 'sk-cardinal', x: ctx.px(p.x), y: ctx.px(p.y + 4.5), 'text-anchor': 'middle'
            }, t(key)));
        }
        for (const alt of [30, 60]) {
            const p = point(alt, 315);
            placer.block({ x0: p.x + 2, x1: p.x + 24, y0: p.y - 13, y1: p.y });
            svg.appendChild(s('text', { class: 'sk-ring-label', x: ctx.px(p.x + 3), y: ctx.px(p.y - 3) }, fmt.deg(alt)));
        }
        if (ctx.minAlt > 0 && ctx.minAlt < 90) {
            svg.appendChild(s('circle', {
                class: 'sk-minalt', cx, cy, r: ctx.px(R * Math.tan((90 - ctx.minAlt) * RAD / 2))
            }));
            const p = point(ctx.minAlt, 135);
            const text = t('sk.minAlt', { deg: fmt.deg(ctx.minAlt) });
            placer.block({ x0: p.x + 2, x1: p.x + 8 + text.length * 6.2, y0: p.y + 1, y1: p.y + 16 });
            svg.appendChild(s('text', { class: 'sk-minalt-label', x: ctx.px(p.x + 4), y: ctx.px(p.y + 12) }, text));
        }
    }

    /**
     * Trace la partie visible des passages de satellites de la nuit, et rend
     * leurs reperes : un point au debut de l'arc, avec le nom et l'heure.
     */
    function satelliteMarks(view, svg) {
        const marks = [];
        const at = view.date.getTime() / 1000;
        for (const arc of sats.arcs) {
            const pts = arc.path.map((p) => view.point(p.alt, p.az));
            const group = s('g', { class: ['sk-sat', passes.stale || tle.stale ? 'is-stale-block' : null] });
            group.appendChild(s('path', { class: 'sk-sat-path', d: ctx.pathFrom(pts.map((p) => [p.x, p.y])) }));
            // Fleche au bout de l'arc : elle donne le sens du deplacement.
            const tip = pts[pts.length - 1];
            const before = pts[Math.max(0, pts.length - 3)];
            const angle = Math.atan2(tip.y - before.y, tip.x - before.x) / RAD;
            group.appendChild(s('path', {
                class: 'sk-sat-arrow', d: 'M0 0 L-8 -4 L-8 4 Z',
                transform: `translate(${ctx.px(tip.x)} ${ctx.px(tip.y)}) rotate(${ctx.px(angle)})`
            }));
            svg.appendChild(group);
            // Pendant le passage, un rond montre ou se trouve le satellite.
            if (at >= arc.win.start && at <= arc.win.end) {
                const state = sat.stateAt(arc.orbit, view.date);
                const look = state ? sat.lookFrom(state, ctx.place) : null;
                if (look && look.alt > 0) {
                    const here = view.point(look.alt, look.az);
                    svg.appendChild(s('circle', { class: 'sk-sat-now', cx: ctx.px(here.x), cy: ctx.px(here.y), r: 4 }));
                }
            }
            marks.push({
                key: arc.key, x: pts[0].x, y: pts[0].y, radius: 4, order: 2,
                text: t('sk.satLabel', { name: arc.name, time: fmt.time(arc.win.start, tz) }),
                cls: 'sk-label-sat', glyph: s('circle', { r: 3, class: 'sk-sat-start' }), aria: arc.name
            });
        }
        return marks;
    }

    /** Reperes du Soleil, de la Lune et des planetes levees. */
    function bodyMarks(view) {
        const marks = [];
        // Une planete trop faible pour l'oeil et pour l'instrument choisi
        // n'est montree que si sa fiche est ouverte.
        const reach = Math.max(currentInstrument().limit, ui.limit === 'eye' ? eyeLimit : 6.5);
        for (const body of view.bodies) {
            if (body.alt < (body.kind === 'sun' ? -0.8 : 0)) {
                continue;
            }
            if (body.kind === 'planet' && ui.selected !== body.key &&
                (data ? data.mags[body.id] : Astronomy.Illumination(body.id, view.date).mag) > reach) {
                continue;
            }
            const p = view.point(Math.max(0, body.alt), body.az);
            let glyph;
            let radius = 8;
            if (body.kind === 'moon') {
                // Le cote eclaire regarde le Soleil, meme couche.
                const ahead = toward(body, view.sun, 2);
                const q = view.point(ahead.alt, ahead.az);
                glyph = moonGlyph(ctx, body.moon.fraction, 8);
                glyph.setAttribute('transform', `rotate(${ctx.px(Math.atan2(q.y - p.y, q.x - p.x) / RAD)})`);
                radius = 9;
            } else if (body.kind === 'sun') {
                glyph = s('g', { class: 'sk-sun' }, s('circle', { r: 6 }),
                    s('path', { d: 'M0 -10 V-8 M0 8 V10 M-10 0 H-8 M8 0 H10 M-7 -7 L-5.7 -5.7 M5.7 5.7 L7 7 M-7 7 L-5.7 5.7 M5.7 -5.7 L7 -7' }));
                radius = 10;
            } else {
                glyph = s('g', { class: 'sk-planet' }, planetGlyph(ctx, body.id));
            }
            marks.push({
                key: body.key, x: p.x, y: p.y, radius, order: 1, force: true,
                text: body.name, cls: 'sk-label-body', glyph, aria: body.name
            });
        }
        return marks;
    }

    /** Reperes des cibles de l'instrument choisi, et de l'objet dont la fiche est ouverte. */
    function targetMarks(view) {
        const marks = [];
        const targets = ranking ? ranking.list.filter((one) => one.kind === 'dso').map((one) => one.object) : [];
        if (ui.selected && ui.selected.startsWith('dso:') && cat.dsos) {
            const extra = cat.dsos.objects.find((o) => `dso:${o.id}` === ui.selected);
            if (extra && !targets.includes(extra)) {
                targets.push(extra);
            }
        }
        for (const object of targets) {
            const hor = horizonOf(view.rot, object.vec);
            if (hor.alt < 0) {
                continue;
            }
            const p = view.point(hor.alt, hor.az);
            marks.push({
                key: `dso:${object.id}`, x: p.x, y: p.y, radius: 7, order: 3,
                force: ui.selected === `dso:${object.id}`,
                text: object.id, cls: 'sk-label-dso',
                glyph: s('g', { class: 'sk-dso' }, dsoGlyph(ctx, object.type)), aria: dsoName(object)
            });
        }
        return marks;
    }

    /** Noms des etoiles les plus brillantes : un nom, pas de symbole. */
    function starMarks(view, named) {
        const marks = [];
        const limit = view.size < 480 ? 1.3 : 1.9;
        for (const star of named) {
            const chosen = ui.selected === `star:${star.index}`;
            // La Polaire est toujours nommee : elle sert a s'orienter.
            const polaris = cat.stars.names.get(star.index) === 'Polaris';
            if (star.mag <= limit || chosen || polaris) {
                marks.push({
                    key: `star:${star.index}`, x: star.x, y: star.y, radius: 5, order: star.mag <= 1 || polaris ? 4 : 6,
                    force: chosen, text: star.name, cls: 'sk-label-star', glyph: null, aria: star.name
                });
            }
        }
        return marks;
    }

    /**
     * Ecrit les noms des constellations qui trouvent une place libre, les plus
     * marquantes d'abord (cat.cons est deja range dans cet ordre).
     */
    function constellationNames(view) {
        const layer = s('g', { class: 'sk-con-names', 'aria-hidden': 'true' });
        if (!ui.names || !cat.cons) {
            return layer;
        }
        const font = view.size < 480 ? 9 : 10.5;
        for (const con of cat.cons) {
            const text = String((ctx.lang === 'fr' ? con.fr : con.la) || con.id).toUpperCase();
            for (const vec of con.labels) {
                const hor = horizonOf(view.rot, vec);
                if (hor.alt <= 4) {
                    continue;
                }
                const p = view.point(hor.alt, hor.az);
                // Capitales espacees : compter large pour ne rien faire chevaucher.
                const w = text.length * font * 0.8 + 6;
                const box = { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - font * 0.95, y1: p.y + font * 0.45 };
                if (!view.placer.inside(box) || Math.hypot(p.x - view.cx, p.y - view.cy) > view.R - 6 ||
                    !view.placer.free(box)) {
                    continue;
                }
                view.placer.block(box);
                layer.appendChild(s('text', {
                    class: 'sk-con-name', x: ctx.px(p.x), y: ctx.px(p.y), 'text-anchor': 'middle', 'font-size': font
                }, text));
            }
        }
        return layer;
    }

    /**
     * Noeud d'un repere : son symbole, son etiquette si elle trouve une place,
     * et une zone tactile genereuse. Rend null s'il n'y a rien a montrer.
     */
    function markNode(view, item) {
        const selected = ui.selected === item.key;
        const spot = view.placer.place(item.x, item.y, item.text, 12, item.radius + 3, item.force || selected);
        if (!spot && !item.glyph) {
            return null;
        }
        const group = s('g', {
            class: ['sk-item', selected ? 'is-selected' : null],
            data: { key: `sk-${item.key}` },
            role: 'button', tabindex: '0', 'aria-label': t('sk.openCard', { name: item.aria }),
            'aria-pressed': String(selected),
            on: {
                click: () => select(item.key),
                keydown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        select(item.key);
                    }
                }
            }
        });
        if (selected) {
            group.appendChild(s('circle', { class: 'sk-ring', cx: ctx.px(item.x), cy: ctx.px(item.y), r: item.radius + 6 }));
        }
        if (item.glyph) {
            group.appendChild(s('g', { transform: `translate(${ctx.px(item.x)} ${ctx.px(item.y)})` }, item.glyph));
        }
        if (spot) {
            group.appendChild(s('text', {
                class: ['sk-label', item.cls], x: ctx.px(spot.x), y: ctx.px(spot.y), 'text-anchor': spot.anchor
            }, item.text));
        }
        group.appendChild(s('circle', { class: 'sk-hit', cx: ctx.px(item.x), cy: ctx.px(item.y), r: 22 }));
        return group;
    }

    function drawMap(size) {
        const view = mapView(size);
        const named = paintSky(view);
        const title = t('sk.mapTitle', { site: ctx.place.name, time: fmt.dateTime(view.date, tz) });
        const svg = ctx.svgRoot(size, size, title, { class: 'sk-overlay', role: 'group' });
        fixedMarks(view, svg);

        // Les symboles reservent leur place avant toute etiquette.
        const marks = [...satelliteMarks(view, svg), ...bodyMarks(view), ...targetMarks(view)];
        for (const mark of marks) {
            view.placer.reserve(mark.x, mark.y, mark.radius);
        }
        marks.push(...starMarks(view, named));

        // Etiquettes par ordre d'importance : astres du Systeme solaire,
        // satellites, cibles, etoiles de premiere grandeur, puis noms des
        // constellations, enfin les autres etoiles nommees.
        marks.sort((a, b) => a.order - b.order);
        const nodes = [];
        const write = (mark) => {
            const node = markNode(view, mark);
            if (node) {
                nodes.push({ order: mark.order, node });
            }
        };
        marks.filter((mark) => mark.order <= 4).forEach(write);
        const names = constellationNames(view);
        marks.filter((mark) => mark.order > 4).forEach(write);

        // Les zones tactiles se recouvrent : les astres les plus importants
        // sont poses en dernier dans le dessin, pour rester au-dessus.
        nodes.sort((a, b) => b.order - a.order);
        svg.appendChild(names);
        svg.appendChild(s('g', null, nodes.map((one) => one.node)));
        ctx.fill(el.mapBox, el.canvas, svg);
    }

    // --- Notes sous la carte et fiche ------------------------------------------

    /** Vrai tant que le Soleil est au-dessus de -6 degres a l'heure de la carte. */
    function isDaylight() {
        return ctx.sky.sunAltitude(mapDate(), ctx.observer) > -6;
    }

    function paintNotes() {
        const rows = [h('p', { class: 'note' }, t('sk.orientation'))];
        daylightNoted = isDaylight();
        if (!cat.stars) {
            rows.push(ctx.empty(t('sk.catalogMissing')));
        } else if (daylightNoted) {
            rows.push(h('p', { class: 'note' }, t('sk.daylight')));
        }
        if (sats.ready) {
            // Passages annonces pour la nuit : ceux dont l'orbite concorde sont
            // traces, les autres sont signales.
            const stale = passes.stale || tle.stale ? 'is-stale-block' : null;
            const lines = [];
            if (sats.announced === 0) {
                lines.push(t('sk.satNone'));
            } else if (sats.arcs.length > 0) {
                lines.push(t('sk.satCount', { n: sats.arcs.length }));
            }
            for (const name of sats.mismatched) {
                lines.push(t('sk.satMismatch', { name }));
            }
            lines.forEach((text, index) => {
                rows.push(h('p', { class: ['note', stale] }, text, index === 0 ? [' ', ctx.badge(passes, 'N2YO')] : null));
            });
        }
        ctx.fill(el.notes, rows);
    }

    /** Lignes de lever, culmination et coucher d'une fiche. */
    function eventRows(events) {
        const { kv } = ctx;
        if (events.state) {
            return [kv(t('sk.rise'), t(events.state === 'circumpolar' ? 'sk.circumpolar' : 'sk.neverUp')),
                events.transit && events.state === 'circumpolar'
                    ? kv(t('sk.transit'), t('sk.transitValue', {
                        time: fmt.dateTime(events.transit.time, tz), alt: fmt.deg(events.transit.alt)
                    }))
                    : null];
        }
        return [
            kv(t('sk.rise'), fmt.dateTime(events.rise, tz)),
            events.transit
                ? kv(t('sk.transit'), t('sk.transitValue', {
                    time: fmt.dateTime(events.transit.time, tz), alt: fmt.deg(events.transit.alt)
                }))
                : null,
            kv(t('sk.set'), fmt.dateTime(events.set, tz))
        ];
    }

    function positionRow(date, pos) {
        const value = pos.alt >= 0
            ? t('sk.positionValue', { alt: fmt.deg(pos.alt), az: fmt.deg(pos.az), dir: fmt.compass(pos.az) })
            : t('sk.below', { alt: fmt.deg(pos.alt) });
        return ctx.kv(t('sk.position', { time: fmt.time(date, tz) }), value);
    }

    /** Horaires gardes pour la nuit : ils ne dependent pas de l'heure de la carte. */
    function cachedEvents(key, compute) {
        if (!data) {
            return compute();
        }
        if (!data.events.has(key)) {
            data.events.set(key, compute());
        }
        return data.events.get(key);
    }

    function paintDetail() {
        const { kv } = ctx;
        const key = ui.selected;
        const date = mapDate();
        const reference = night ? night.middle : ctx.now();
        let title = null;
        let rows = [];
        if (key === 'moon' || key === 'sun' || (key && key.startsWith('planet:'))) {
            const body = key === 'moon' ? 'Moon' : key === 'sun' ? 'Sun' : key.slice(7);
            const pos = ctx.sky.horizontal(body, date, ctx.observer);
            const where = Astronomy.Equator(body, date, ctx.observer, false, true);
            title = t(`planet.${body}`);
            rows.push(kv(t('sk.type'), t(key === 'moon' ? 'sk.kind.moon' : key === 'sun' ? 'sk.kind.sun' : 'sk.kind.planet')));
            rows.push(kv(t('sk.constellation'), conName(Astronomy.Constellation(where.ra, where.dec).symbol)));
            if (body === 'Moon') {
                const moon = ctx.sky.moonState(date, ctx.observer);
                rows.push(kv(t('sk.phase'), t('sk.phaseValue', { phase: t(moon.key), pct: fmt.percent(moon.fraction * 100) })));
            }
            if (body !== 'Sun') {
                rows.push(kv(t('sk.magnitude'), fmt.mag(Astronomy.Illumination(body, date).mag)));
            }
            rows.push(positionRow(date, pos));
            rows = rows.concat(eventRows(cachedEvents(key, () => ctx.sky.eventsOf(body, ctx.observer, reference))));
        } else if (key && key.startsWith('dso:') && cat.dsos) {
            const object = cat.dsos.objects.find((o) => `dso:${o.id}` === key);
            if (object) {
                const rot = Astronomy.Rotation_EQJ_HOR(Astronomy.MakeTime(date), ctx.observer);
                title = dsoName(object);
                if (typeof object.alt === 'string' && object.alt) {
                    rows.push(kv(t('sk.altName'), object.alt));
                }
                rows.push(kv(t('sk.type'), typeName(object.type)));
                rows.push(kv(t('sk.constellation'), conName(object.con)));
                rows.push(kv(t('sk.magnitude'), fmt.mag(object.mag)));
                if (typeof object.size === 'number') {
                    rows.push(kv(t('sk.size'), t('sk.sizeValue', { n: fmt.num(object.size, object.size < 10 ? 1 : 0) })));
                }
                rows.push(positionRow(date, horizonOf(rot, object.vec)));
                rows.push(kv(t('sk.moonDist'), fmt.deg(angleBetween(object.vec, directionOf('Moon', date, ctx.observer)))));
                rows = rows.concat(eventRows(cachedEvents(key,
                    () => eventsOfPoint(ctx, object.ra, object.dec, reference))));
            }
        } else if (key && key.startsWith('star:') && prepared.rawStars) {
            const index = Number(key.slice(5));
            const row = prepared.rawStars.stars[index];
            if (row && cat.stars) {
                const rot = Astronomy.Rotation_EQJ_HOR(Astronomy.MakeTime(date), ctx.observer);
                title = starName(index);
                rows.push(kv(t('sk.type'), t('sk.kind.star')));
                rows.push(kv(t('sk.constellation'), conName(Astronomy.Constellation(row[0] / 15, row[1]).symbol)));
                rows.push(kv(t('sk.magnitude'), fmt.mag(row[2])));
                rows.push(positionRow(date, horizonOf(rot, cat.stars.vec[index])));
                rows = rows.concat(eventRows(cachedEvents(key, () => eventsOfPoint(ctx, row[0], row[1], reference))));
            }
        } else if (key && key.startsWith('sat:')) {
            const arc = sats.arcs.find((one) => one.key === key);
            if (arc) {
                const first = arc.path[0];
                const last = arc.path[arc.path.length - 1];
                // Le maximum annonce par N2YO s'il tombe dans la partie visible,
                // comme dans la rubrique Satellites ; sinon le plus haut du trace.
                const { max, max_el: maxEl, max_az: maxAz } = arc.pass;
                const top = max >= arc.win.start && max <= arc.win.end && typeof maxAz === 'number'
                    ? { t: max, alt: maxEl, az: maxAz }
                    : arc.path.reduce((a, b) => (b.alt > a.alt ? b : a));
                const spot = (p) => t('sk.satPoint', { time: fmt.timeSec(p.t, tz), dir: fmt.compass(p.az), alt: fmt.deg(p.alt) });
                title = arc.name;
                rows.push(kv(t('sk.type'), t('sk.kind.sat')));
                rows.push(kv(t('sk.satStart'), spot(first)));
                rows.push(kv(t('sk.satMax'), spot(top)));
                rows.push(kv(t('sk.satEnd'), spot(last)));
                rows.push(kv(t('sk.satDuration'), fmt.duration(arc.win.end - arc.win.start)));
                rows.push(kv(t('sk.magnitude'),
                    typeof arc.pass.mag === 'number' ? fmt.mag(arc.pass.mag) : t('sk.unknownMag'),
                    ctx.badge(passes, 'N2YO')));
            }
        }
        if (!title) {
            ctx.fill(el.detail, h('p', { class: 'note sk-detail-hint' }, t('sk.cardHint')));
            return;
        }
        ctx.fill(el.detail,
            h('div', { class: 'sk-detail-head' },
                h('h3', { class: 'sk-detail-title' }, title),
                h('button', { type: 'button', class: 'sk-btn', on: { click: () => select(ui.selected) } }, t('sk.close'))),
            rows);
    }

    function legend() {
        const sample = (glyph, cls) => {
            const icon = ctx.svgRoot(26, 20, '', { class: ['sk-sample', cls], 'aria-hidden': 'true', role: null, 'aria-label': null });
            icon.appendChild(s('g', { transform: 'translate(13 10)' }, glyph));
            return icon;
        };
        const row = (icon, text) => h('li', null, icon, text);
        const list = [
            row(sample(s('g', null, s('circle', { r: 3.2, cx: -5 }), s('circle', { r: 1.3, cx: 6 })), 'sk-sample-star'), t('sk.legend.star')),
            row(sample(s('path', { d: 'M-11 4 L-2 -4 L11 2' }), 'sk-sample-line'), t('sk.legend.line')),
            row(sample(moonGlyph(ctx, 0.7, 7), null), t('sk.legend.moon')),
            row(sample(s('g', null, s('circle', { r: 5 }),
                s('path', { d: 'M0 -9 V-7 M0 7 V9 M-9 0 H-7 M7 0 H9 M-6.4 -6.4 L-5 -5 M5 5 L6.4 6.4 M-6.4 6.4 L-5 5 M5 -5 L6.4 -6.4' })), 'sk-sun'),
            t('sk.legend.sun'))
        ];
        for (const body of PLANETS) {
            list.push(row(sample(planetGlyph(ctx, body), 'sk-planet'), t(`planet.${body}`)));
        }
        list.push(row(sample(dsoGlyph(ctx, 'oc'), 'sk-dso'), t('sk.legend.cluster')));
        list.push(row(sample(dsoGlyph(ctx, 'gc'), 'sk-dso'), t('sk.legend.globular')));
        list.push(row(sample(dsoGlyph(ctx, 'bn'), 'sk-dso'), t('sk.legend.nebula')));
        list.push(row(sample(dsoGlyph(ctx, 'g'), 'sk-dso'), t('sk.legend.galaxy')));
        if (sats.ready) {
            list.push(row(sample(s('g', null, s('path', { class: 'sk-sat-path', d: 'M-11 4 Q0 -8 9 0' }),
                s('path', { class: 'sk-sat-arrow', d: 'M0 0 L-8 -4 L-8 4 Z', transform: 'translate(11 2) rotate(40)' })), 'sk-sat'),
            t('sk.legend.sat')));
        }
        list.push(row(sample(s('path', { class: 'sk-minalt', d: 'M-11 0 H11' }), null), t('sk.legend.minAlt', { deg: fmt.deg(ctx.minAlt) })));
        list.push(row(sample(s('circle', { class: 'sk-ring', r: 8 }), null), t('sk.legend.selected')));
        return h('div', null,
            h('ul', { class: 'legend sk-legend' }, list),
            h('p', { class: 'note' }, t('sk.catalogNote')));
    }

    // --- Visuel 3 : les courbes de hauteur -------------------------------------

    /** Astres a tracer : Lune, planetes a la portee de l'instrument, cibles. */
    function curveItems() {
        const items = [];
        const info = currentInstrument();
        const reach = Math.max(info.limit, eyeLimit);
        const up = (track) => track.some((alt) => alt > 0);
        if (up(data.moonAlt)) {
            items.push({ key: 'moon', name: t('planet.Moon'), track: data.moonAlt, cls: 'sk-curve-moon' });
        }
        for (const body of PLANETS) {
            if (up(data.bodies[body]) && data.mags[body] <= reach) {
                items.push({ key: `planet:${body}`, name: t(`planet.${body}`), track: data.bodies[body], cls: 'sk-curve-planet' });
            }
        }
        const wanted = ranking ? ranking.list.filter((one) => one.kind === 'dso').slice(0, CURVE_TARGETS).map((one) => one.object) : [];
        for (const object of wanted) {
            items.push({ key: `dso:${object.id}`, name: object.id, track: data.dsos.get(object.id), cls: 'sk-curve-dso' });
        }
        const key = ui.selected;
        if (key && !items.some((one) => one.key === key)) {
            if (key.startsWith('dso:') && cat.dsos) {
                const object = cat.dsos.objects.find((o) => `dso:${o.id}` === key);
                if (object) {
                    items.push({ key, name: object.id, track: data.dsos.get(object.id), cls: 'sk-curve-dso' });
                }
            } else if (key.startsWith('star:') && cat.stars) {
                const index = Number(key.slice(5));
                if (cat.stars.vec[index]) {
                    items.push({ key, name: starName(index), track: trackOf(data, cat.stars.vec[index]), cls: 'sk-curve-dso' });
                }
            } else if (key.startsWith('planet:') && data.bodies[key.slice(7)]) {
                items.push({ key, name: t(`planet.${key.slice(7)}`), track: data.bodies[key.slice(7)], cls: 'sk-curve-planet' });
            }
        }
        items.forEach((item, index) => {
            item.dash = DASHES[index % DASHES.length];
        });
        return items;
    }

    /** Reperes de temps des courbes : maintenant, et l'heure de la carte si elle differe. */
    function markCurveTime() {
        if (!curveFrame || !data) {
            return;
        }
        const { layer, x, top, plotH } = curveFrame;
        ctx.clear(layer);
        const nowSec = ctx.nowSec();
        if (nowSec > data.t0 && nowSec < data.t1) {
            layer.appendChild(s('line', { class: 'now-line', x1: ctx.px(x(nowSec)), y1: top, x2: ctx.px(x(nowSec)), y2: top + plotH }));
        }
        if (ui.step !== null) {
            const at = x(data.times[ui.step]);
            layer.appendChild(s('line', { class: 'sk-mapline', x1: ctx.px(at), y1: top, x2: ctx.px(at), y2: top + plotH }));
            layer.appendChild(s('path', {
                class: 'sk-mapline-head', d: `M${ctx.px(at - 5)} ${top - 8} L${ctx.px(at + 5)} ${top - 8} L${ctx.px(at)} ${top} Z`
            }));
        }
    }

    function drawCurves(width) {
        curveFrame = null;
        if (!data) {
            ctx.fill(el.curves, ctx.empty(t('sk.curvesNoNight')));
            ctx.fill(el.curvesLegend);
            return;
        }
        const items = curveItems();
        const W = Math.max(300, width);
        const H = W < 520 ? 250 : 300;
        const left = 34;
        const right = 12;
        const top = 16;
        const bottom = 26;
        const plotW = W - left - right;
        const plotH = H - top - bottom;
        const x = (sec) => left + ((sec - data.t0) / (data.t1 - data.t0)) * plotW;
        const y = (alt) => top + ((90 - alt) / 90) * plotH;
        const svg = ctx.svgRoot(W, H, t('sk.curvesTitle'), { class: 'chart sk-chart' });

        // Bandes de crepuscule, d'apres la hauteur du Soleil a chaque pas.
        const bandOf = (alt) => (alt > -6 ? 'day' : alt > -12 ? 'naut' : alt > -18 ? 'astro' : 'night');
        let start = 0;
        for (let i = 1; i <= data.times.length; i += 1) {
            if (i === data.times.length || bandOf(data.sun[i]) !== bandOf(data.sun[start])) {
                const x0 = start === 0 ? x(data.t0) : x((data.times[start - 1] + data.times[start]) / 2);
                const x1 = i === data.times.length ? x(data.t1) : x((data.times[i - 1] + data.times[i]) / 2);
                svg.appendChild(s('rect', {
                    class: `sk-band sk-band-${bandOf(data.sun[start])}`,
                    x: ctx.px(x0), y: top, width: ctx.px(Math.max(0.5, x1 - x0)), height: plotH
                }));
                start = i;
            }
        }
        // Graduations de hauteur.
        for (const alt of [0, 30, 60, 90]) {
            svg.appendChild(s('line', { class: 'grid-line', x1: left, y1: ctx.px(y(alt)), x2: W - right, y2: ctx.px(y(alt)) }));
            svg.appendChild(s('text', { x: left - 5, y: ctx.px(y(alt) + 4), 'text-anchor': 'end' }, fmt.deg(alt)));
        }
        if (ctx.minAlt > 0 && ctx.minAlt < 90) {
            svg.appendChild(s('line', { class: 'sk-minalt', x1: left, y1: ctx.px(y(ctx.minAlt)), x2: W - right, y2: ctx.px(y(ctx.minAlt)) }));
        }
        // Heures, dans le fuseau du site.
        const perHour = (3600 / (data.t1 - data.t0)) * plotW;
        const every = perHour >= 34 ? 1 : perHour >= 17 ? 2 : 3;
        for (let at = Math.ceil(data.t0 / 3600) * 3600; at < data.t1; at += 3600) {
            const hour = ctx.partsInZone(at, tz).hour;
            svg.appendChild(s('line', { class: 'grid-line', x1: ctx.px(x(at)), y1: top + plotH, x2: ctx.px(x(at)), y2: top + plotH + 4 }));
            if (hour % every === 0) {
                svg.appendChild(s('text', { x: ctx.px(x(at)), y: H - 8, 'text-anchor': 'middle' }, ctx.fmt.hourTick(hour)));
            }
        }
        // Courbes, puis leurs etiquettes posees pres du sommet.
        const boxes = [];
        const free = (box) => !boxes.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0);
        for (const item of items) {
            const pts = [];
            for (let i = 0; i < data.times.length; i += 1) {
                pts.push(item.track[i] >= 0 ? [x(data.times[i]), y(Math.min(90, item.track[i]))] : null);
            }
            const selected = ui.selected === item.key;
            svg.appendChild(s('path', {
                class: ['curve', 'sk-curve', item.cls, selected ? 'is-selected' : null],
                d: ctx.pathFrom(pts), 'stroke-dasharray': item.dash || null
            }));
        }
        for (const item of items) {
            // Essais d'etiquette : au sommet, puis de part et d'autre.
            let best = 0;
            for (let i = 0; i < item.track.length; i += 1) {
                if (item.track[i] > item.track[best]) {
                    best = i;
                }
            }
            const tries = [best, Math.round(best * 0.6), Math.round(best + (item.track.length - 1 - best) * 0.4),
                Math.round(best * 0.3), Math.round(best + (item.track.length - 1 - best) * 0.7)];
            const w = item.name.length * 6.4 + 4;
            for (const i of tries) {
                if (i < 0 || i >= item.track.length || item.track[i] < 3) {
                    continue;
                }
                const px0 = clamp(x(data.times[i]), left + w / 2 + 2, W - right - w / 2 - 2);
                const py = Math.max(top + 11, y(Math.min(90, item.track[i])) - 5);
                const box = { x0: px0 - w / 2, x1: px0 + w / 2, y0: py - 11, y1: py + 3 };
                if (free(box)) {
                    boxes.push(box);
                    svg.appendChild(s('text', {
                        class: ['sk-curve-label', ui.selected === item.key ? 'label-strong' : null],
                        x: ctx.px(px0), y: ctx.px(py), 'text-anchor': 'middle'
                    }, item.name));
                    break;
                }
            }
        }
        // Reperes de temps, dans une couche a part : elle seule est refaite
        // quand l'heure de la carte change.
        curveFrame = { layer: s('g'), x, top, plotH };
        svg.appendChild(curveFrame.layer);
        markCurveTime();
        // Un appui sur le graphique regle la carte sur cette heure.
        svg.appendChild(s('rect', {
            class: 'sk-chart-hit', x: left, y: top, width: plotW, height: plotH,
            on: {
                click: (event) => {
                    const frame = event.currentTarget.getBoundingClientRect();
                    if (frame.width > 0) {
                        const ratio = clamp((event.clientX - frame.left) / frame.width, 0, 1);
                        setStep(clamp(Math.round(ratio * steps), 0, steps));
                    }
                }
            }
        }));
        ctx.fill(el.curves, items.length > 0 ? svg : ctx.empty(t('sk.curvesNone')));

        // Legende : bandes, traces de chaque astre, reperes.
        const swatch = (cls, key) => h('li', null, h('span', { class: ['swatch', cls] }), t(key));
        const stroke = (cls, dash, text) => {
            const icon = ctx.svgRoot(30, 12, '', { class: 'sk-sample', 'aria-hidden': 'true', role: null, 'aria-label': null });
            icon.appendChild(s('path', { class: cls, d: 'M1 6 H29', 'stroke-dasharray': dash || null }));
            return h('li', null, icon, text);
        };
        ctx.fill(el.curvesLegend, h('ul', { class: 'legend' },
            items.map((item) => stroke(['curve', 'sk-curve', item.cls], item.dash, item.name)),
            stroke('sk-minalt', null, `${t('sk.minLine')} (${fmt.deg(ctx.minAlt)})`),
            stroke('now-line', null, t('sk.nowLine')),
            stroke('sk-mapline', null, t('sk.mapLine')),
            swatch('sk-band-day', 'sk.band.day'),
            swatch('sk-band-naut', 'sk.band.naut'),
            swatch('sk-band-astro', 'sk.band.astro'),
            swatch('sk-band-night', 'sk.band.night')));
    }

    // --- Cibles du soir ------------------------------------------------------

    /** Heure de plus grande hauteur d'une cible, affinee quand c'est une culmination. */
    function bestTime(target) {
        if (target.best) {
            return target.best;
        }
        const edge = target.top.step === target.range.first ? 'sk.best.start'
            : target.top.step === target.range.last ? 'sk.best.end' : null;
        target.best = { when: data.times[target.top.step], alt: target.top.alt, key: edge || 'sk.best.transit' };
        if (!edge) {
            // Sommet a l'interieur du creneau : c'est la culmination, que la
            // bibliotheque donne a la minute pres.
            try {
                let body = target.id;
                if (target.kind === 'dso') {
                    Astronomy.DefineStar('Star3', target.object.ra / 15, target.object.dec, 1000);
                    body = 'Star3';
                }
                const from = new Date((data.times[target.top.step] - 3600) * 1000);
                const top = Astronomy.SearchHourAngle(body, ctx.observer, 0, from, +1);
                target.best = { when: top.time.date, alt: top.hor.altitude, key: 'sk.best.transit' };
            } catch {
                // La valeur lue sur la grille de dix minutes reste affichee.
            }
        }
        return target.best;
    }

    function paintTargets() {
        const { kv } = ctx;
        const info = currentInstrument();
        const head = [
            instrumentSelect('sk-instrument-2') || kv(t('sk.instrument'), t('sk.eye')),
            kv(t('sk.limit'), t(info.announced ? 'sk.limitAnnounced' : 'sk.limitValue', { mag: fmt.mag(info.limit) })),
            info.exitPupil ? kv(t('sk.exitPupil'), t('sk.mm', { n: fmt.num(info.exitPupil, 1) })) : null,
            info.fieldText ? kv(t('sk.fov'), info.fieldText) : null
        ];
        if (!ranking || !ranking.range) {
            ctx.fill(el.targets, head, ctx.empty(t('sk.noWindow')));
            return;
        }
        const range = ranking.range;
        head.push(kv(t('sk.window'), t(ranking.deep ? 'sk.windowDark' : 'sk.windowUsable', {
            start: fmt.time(range.start, tz), end: fmt.time(range.end, tz)
        })));
        const notes = [];
        if (!ranking.deep) {
            notes.push(h('p', { class: 'note' }, t(ranking.darkOver ? 'sk.windowDarkOver' : 'sk.windowNoDark')));
        }
        if (ranking.excluded > 0) {
            notes.push(h('p', { class: 'note' }, t('sk.moonExcluded', { n: ranking.excluded })));
        }
        if (ranking.list.length === 0) {
            ctx.fill(el.targets, head, notes, ctx.empty(t(chosenInstrument() ? 'sk.targetsNone' : 'sk.targetsNoneEye')));
            return;
        }
        const rows = ranking.list.map((target) => {
            const best = bestTime(target);
            const sub = target.kind === 'dso'
                ? `${typeName(target.object.type)}, ${conName(target.object.con)}`
                : t(target.kind === 'moon' ? 'sk.kind.moon' : 'sk.kind.planet');
            const full = target.kind === 'dso' ? dsoName(target.object) : target.name;
            return h('tr', { class: ui.selected === target.key ? 'is-selected' : null },
                h('td', { class: 'sk-target-name' },
                    h('button', {
                        type: 'button', class: 'sk-target-btn', title: t('sk.openCard', { name: full }),
                        on: { click: () => select(target.key) }
                    }, full),
                    h('span', { class: 'sk-target-sub' }, sub)),
                h('td', null, fmt.mag(target.mag)),
                h('td', null,
                    typeof target.size === 'number' ? t('sk.arcmin', { n: fmt.num(target.size, target.size < 10 ? 1 : 0) }) : '-',
                    target.tooBig ? h('span', { class: 'sk-target-sub' }, t('sk.tooBig')) : null),
                h('td', null, fmt.time(best.when, tz),
                    h('span', { class: 'sk-target-sub' }, t(best.key)),
                    // Sur un ecran etroit, les deux dernieres colonnes sont
                    // repliees ici (voir la feuille de style).
                    h('span', { class: 'sk-target-sub sk-narrow' }, `${t('sk.col.alt')} ${fmt.deg(best.alt)}`),
                    target.sep === null ? null
                        : h('span', { class: 'sk-target-sub sk-narrow' }, `${t('sk.col.moon')} ${fmt.deg(target.sep)}`)),
                h('td', { class: 'sk-wide' }, fmt.deg(best.alt)),
                h('td', { class: 'sk-wide' }, target.sep === null ? '-' : fmt.deg(target.sep)));
        });
        ctx.fill(el.targets, head, notes,
            h('div', { class: 'table-wrap' },
                h('table', { class: 'data sk-table' },
                    h('thead', null, h('tr', null,
                        ['sk.col.target', 'sk.col.mag', 'sk.col.size', 'sk.col.best', 'sk.col.alt', 'sk.col.moon']
                            .map((key, index) => h('th', { scope: 'col', class: index > 3 ? 'sk-wide' : null }, t(key))))),
                    h('tbody', null, rows))),
            h('p', { class: 'note' }, t(info.magnification === null ? 'sk.filtersSensor' : 'sk.filters', { deg: fmt.deg(ctx.minAlt) })),
            h('p', { class: 'note' }, t('sk.estimate')));
    }

    // --- Assemblage ----------------------------------------------------------

    refreshRanking();
    paintControls();
    paintNotes();
    paintDetail();
    paintTargets();
    redrawMap = onWidth(el.mapBox, drawMap);
    redrawCurves = onWidth(el.curves, drawCurves);

    root.appendChild(ctx.card(t('sk.map'),
        h('div', { class: 'sk-layout' },
            el.time,
            h('div', { class: 'sk-mapwrap' }, el.mapBox),
            el.options,
            h('div', { class: 'sk-side' }, el.notes, el.detail, legend()))));
    root.appendChild(ctx.card(t('sk.curves'),
        data ? h('p', { class: 'note' }, t('sk.curvesHint')) : null,
        el.curves, el.curvesLegend));
    root.appendChild(ctx.card(t('sk.targets'), el.targets));

    // Tant que la carte suit l'heure, elle avance d'elle-meme chaque minute.
    ctx.every(60000, () => {
        if (ui.step === null) {
            paintControls();
            refreshTime();
        }
    });
}

export function dispose() {
    stopObservers();
}
