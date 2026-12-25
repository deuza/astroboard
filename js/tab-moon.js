// =============================================================================
// Astro Board - rubrique "Lune"
//
//   - visuel 4 : le disque du jour, avec sa phase, son terminateur et sa
//     libration, tel qu'on le voit depuis le site ; par-dessus, les mers, les
//     crateres et les sites d'atterrissage (catalog/moon.json), que trois
//     boutons montrent ou cachent. Toucher la photo l'ouvre en plein ecran,
//     avec les memes lieux et une carte quatre fois plus fine
//   - la fiche de la Lune a l'instant affiche : phase, age, distance, hauteur,
//     lever, culmination et coucher du jour
//   - les prochaines phases, le prochain perigee et le prochain apogee
//   - une frise des trente prochains soirs
//
// Le disque est dessine point par point sur un <canvas> : la carte de la Lune
// (projection equirectangulaire, longitude 0 au centre de l'image, est a
// droite, nord en haut) est projetee sur l'hemisphere tourne vers
// l'observateur, puis eclairee d'apres la direction du Soleil. Toutes les
// positions viennent d'Astronomy Engine : aucune formule de phase ni de lever
// n'est ecrite ici, seulement de la geometrie de projection. Deux cartes :
//   img/moon.jpg       la Lune entiere, legere, pour la rubrique
//   img/moon-near.jpg  la face visible seule, fine, lue au premier plein ecran
// =============================================================================

/* global Astronomy */

import { storeGet, storeSet } from './i18n.js?v=1.0.0-12';
import { expandButton, openLightbox } from './lightbox.js?v=1.0.0-12';
import { moonQuarterTime } from './sky.js?v=1.0.0-12';

export const css = 'css/tab-moon.css';

export const strings = {
    fr: {
        'mo.dayPrev': '- 1 jour',
        'mo.dayNext': '+ 1 jour',
        'mo.today': 'Aujourd’hui',
        'mo.dateGroup': 'Date affichée',
        'mo.viewGroup': 'Orientation du disque',
        'mo.shownAt': 'Lune du {date}',
        'mo.viewSky': 'Comme dans le ciel',
        'mo.viewNorth': 'Nord céleste en haut',
        'mo.placesGroup': 'Lieux affichés sur le disque',
        'mo.kind.sea': 'Mers',
        'mo.kind.crater': 'Cratères',
        'mo.kind.landing': 'Atterrissages',
        'mo.pickHint': 'Touchez un nom ou un repère pour en savoir plus.',
        'mo.openHint': 'Touchez la photo pour la voir en plein écran ; toucher un nom y ouvre aussi sa fiche.',
        'mo.zoomHint': 'Écartez deux doigts pour zoomer, resserrez-les pour retrouver la croix.',
        'mo.pickMore': 'Laissez un seul bouton allumé pour voir d’autres lieux.',
        'mo.what.sea': 'Plaine de lave sombre, étendue sur {size}.',
        'mo.what.crater': 'Cratère large de {size}.',
        'mo.what.range': 'Montagnes, sur {size} de long.',
        'mo.what.landing': 'Atterrissage le {date}.',
        'mo.what.impact': 'Impact le {date}.',
        'mo.sunHigh': 'À cet instant, le Soleil y est à {alt} de hauteur.',
        'mo.sunLow': 'À cet instant, le Soleil y est bas ({alt}) : les ombres font ressortir le relief.',
        'mo.sunDown': 'À cet instant, il y fait nuit.',
        'mo.list': 'Liste des lieux affichés ({n})',
        'mo.disc': 'Disque de la Lune',
        'mo.discLabel': 'La Lune vue depuis {site} : {phase}, éclairée à {pct}',
        'mo.skyNote': 'Zénith en haut : la Lune telle que vous la voyez depuis {site}.',
        'mo.northNote': 'Nord céleste en haut, comme sur une carte du ciel.',
        'mo.riseNote': 'La Lune est sous l’horizon à cet instant : elle est tournée comme à son prochain lever, le {date}.',
        'mo.belowNote': 'La Lune ne se lève pas ici en ce moment : elle est montrée nord céleste en haut.',
        'mo.zenith': 'zénith',
        'mo.north': 'N',
        'mo.east': 'E',
        'mo.west': 'O',
        'mo.noTexture': 'Carte de la Lune indisponible : seule la phase est dessinée.',
        'mo.facts': 'La Lune à cet instant',
        'mo.phase': 'Phase',
        'mo.lit': 'Fraction éclairée',
        'mo.age': 'Âge',
        'mo.ageValue': '{days} jours depuis la nouvelle Lune',
        'mo.distance': 'Distance (centre à centre)',
        'mo.diameter': 'Diamètre apparent',
        'mo.arcmin': '{value} minutes d’arc',
        'mo.altaz': 'Hauteur et azimut',
        'mo.altazValue': '{alt}, {dir}',
        'mo.below': 'sous l’horizon ({alt})',
        'mo.dayOf': 'Le {day}',
        'mo.transitValue': '{time}, à {alt} de hauteur',
        'mo.noneThatDay': 'pas ce jour-là',
        'mo.libration': 'Libration',
        'mo.libLon': 'En longitude',
        'mo.libLat': 'En latitude',
        'mo.libEast': 'Le bord de la mer des Crises est tourné vers la Terre.',
        'mo.libWest': 'Le bord de Grimaldi est tourné vers la Terre.',
        'mo.libNorth': 'Le pôle nord de la Lune penche vers la Terre.',
        'mo.libSouth': 'Le pôle sud de la Lune penche vers la Terre.',
        'mo.libNote': 'Valeurs géocentriques. Le dessin tient compte, en plus, de la position du site.',
        'mo.next': 'Prochaines phases',
        'mo.apsides': 'Périgée et apogée',
        'mo.perigee': 'Prochain périgée',
        'mo.apogee': 'Prochain apogée',
        'mo.apsisValue': '{date}, à {dist}',
        'mo.strip': 'Les 30 prochains soirs',
        'mo.stripNote': 'Phase à 21 h, heure locale ({site}). Appuyez sur un soir pour l’afficher.',
        'mo.stripCell': '{day} : {phase}, éclairée à {pct}'
    },
    en: {
        'mo.dayPrev': '- 1 day',
        'mo.dayNext': '+ 1 day',
        'mo.today': 'Today',
        'mo.dateGroup': 'Displayed date',
        'mo.viewGroup': 'Disk orientation',
        'mo.shownAt': 'Moon on {date}',
        'mo.viewSky': 'As seen in the sky',
        'mo.viewNorth': 'Celestial north up',
        'mo.placesGroup': 'Places shown on the disk',
        'mo.kind.sea': 'Seas',
        'mo.kind.crater': 'Craters',
        'mo.kind.landing': 'Landings',
        'mo.pickHint': 'Tap a name or a marker to learn more.',
        'mo.openHint': 'Tap the photo to see it full screen; tapping a name also opens its card there.',
        'mo.zoomHint': 'Spread two fingers to zoom in; pinch to zoom back out and find the X button.',
        'mo.pickMore': 'Leave just one button on to see more places.',
        'mo.what.sea': 'Dark lava plain, stretching over {size}.',
        'mo.what.crater': 'Crater, {size} across.',
        'mo.what.range': 'Mountains, stretching over {size}.',
        'mo.what.landing': 'Landed on {date} (UTC).',
        'mo.what.impact': 'Struck the Moon on {date} (UTC).',
        'mo.sunHigh': 'At this time, the Sun stands {alt} high there.',
        'mo.sunLow': 'At this time, the Sun is low there ({alt}): shadows bring out the relief.',
        'mo.sunDown': 'At this time, it is night there.',
        'mo.list': 'List of the places shown ({n})',
        'mo.disc': 'The Moon’s disk',
        'mo.discLabel': 'The Moon seen from {site}: {phase}, {pct} lit',
        'mo.skyNote': 'The Moon as you see it from {site} when you face it.',
        'mo.northNote': 'Celestial north up, as on a sky map.',
        'mo.riseNote': 'The Moon is below the horizon at this time: it is turned the way it will look when it next rises, on {date}.',
        'mo.belowNote': 'The Moon does not rise here at the moment: it is shown with celestial north up.',
        'mo.zenith': 'zenith',
        'mo.north': 'N',
        'mo.east': 'E',
        'mo.west': 'W',
        'mo.noTexture': 'Moon map unavailable: only the phase is drawn.',
        'mo.facts': 'The Moon at this time',
        'mo.phase': 'Phase',
        'mo.lit': 'Lit portion',
        'mo.age': 'Age',
        'mo.ageValue': '{days} days since New Moon',
        'mo.distance': 'Distance (center to center)',
        'mo.diameter': 'Apparent diameter',
        'mo.arcmin': '{value} arcminutes',
        'mo.altaz': 'Altitude and azimuth',
        'mo.altazValue': '{alt}, {dir}',
        'mo.below': 'below the horizon ({alt})',
        'mo.dayOf': 'On {day}',
        'mo.transitValue': '{time}, {alt} high',
        'mo.noneThatDay': 'not on that day',
        'mo.libration': 'Libration',
        'mo.libLon': 'In longitude',
        'mo.libLat': 'In latitude',
        'mo.libEast': 'The edge near the Sea of Crises is turned toward Earth.',
        'mo.libWest': 'The edge near Grimaldi is turned toward Earth.',
        'mo.libNorth': 'The north pole of the Moon is tipped toward Earth.',
        'mo.libSouth': 'The south pole of the Moon is tipped toward Earth.',
        'mo.libNote': 'Values for the center of the Earth. The drawing also accounts for where you are.',
        'mo.next': 'Upcoming phases',
        'mo.apsides': 'Perigee and apogee',
        'mo.perigee': 'Next perigee',
        'mo.apogee': 'Next apogee',
        'mo.apsisValue': '{date}, at {dist}',
        'mo.strip': 'The next 30 evenings',
        'mo.stripNote': 'Phase at 9 PM, {site} time. Tap an evening to display it.',
        'mo.stripCell': '{day}: {phase}, {pct} lit'
    }
};

// --- Etat de l'interface -----------------------------------------------------
// Garde entre deux affichages : la rubrique est redessinee toutes les cinq
// minutes, a chaque changement de langue ou de site.

let dayOffset = 0;          // jours ajoutes a aujourd'hui
let atEvening = false;      // vrai : le jour choisi est montre a 21 h
let orientation = 'sky';    // "sky" (zenith en haut) ou "north"
let shownKinds = null;      // sortes de lieux montrees, un Set
let selected = null;        // identifiant du lieu touche
let listOpen = false;       // liste des lieux depliee
let stripScroll = 0;        // position de defilement de la frise des soirs
const textures = new Map(); // cartes de la Lune, lues une seule fois
let ruler = null;           // canvas qui mesure les noms des lieux
let watcher = null;         // suit la largeur du disque a l'ecran
let discWidth = 0;          // cette largeur au dernier affichage, en pixels

const DAY_MS = 86400000;
const RAD = Math.PI / 180;

// Taille du canvas en pixels, dans la rubrique puis en plein ecran : au moins,
// pour garder des details a montrer quand on zoome sur un telephone, et au plus.
// Le dessin est carre ; le disque en occupe la partie centrale et laisse une
// marge aux reperes du pourtour.
const CANVAS_PX = 560;
const CANVAS_FINE = [1100, 1400];
const BOX = 240;            // cote du repere SVG pose sur le canvas
const DISC_R = 100;         // rayon du disque dans ce repere
const TRIM = 8;             // marge retiree de chaque cote sur un grand disque
const WIDE = 600;           // largeur a partir de laquelle un disque est grand

// Cartes de la Lune : fichier, et longitude de ses bords est et ouest, en
// degres. La seconde s'arrete juste au-dela de ce que la libration decouvre :
// 1138 pixels de part et d'autre du centre, sur une carte de 4096.
const MAP = { file: 'moon.jpg', reach: 180 };
const FINE_MAP = { file: 'moon-near.jpg', reach: 1138 * 360 / 4096 };

// Lumiere cendree : part de la clarte gardee du cote nuit, pour que le disque
// entier reste devinable.
const EARTHSHINE = 0.13;

// Sortes de lieux, dans l'ordre des boutons. Le choix du visiteur est memorise
// par son navigateur ; au premier affichage, tout est montre.
const KINDS = ['sea', 'crater', 'landing'];
const STORE_KINDS = 'astro.moon';

// Lieux dont le nom est place avant tous les autres.
const FAMOUS = ['apollo11', 'tycho', 'copernicus'];

const DISC_MAX = 540;       // largeur maximale du dessin a l'ecran, en pixels
const NAME_PX = 12;         // hauteur des noms a l'ecran, en pixels
const NAME_BIG = 14;        // la meme sur un grand disque en plein ecran
const MARK_PX = 15;         // hauteur des reperes du pourtour (zenith, nord)
// Portee d'un toucher autour d'un lieu, dans le repere du dessin. Courte dans
// la rubrique, ou ce geste ouvre d'abord le plein ecran.
const REACH = 3;
const REACH_BIG = 10;
const EDGE = 0.12;          // plus pres du bord, un lieu n'est pas montre
const LOW_SUN = 15;         // Soleil rasant, en degres : le relief ressort
const MOON_KM = 1737.4;     // rayon de la Lune, en kilometres

// Sous cette largeur a l'ecran, en pixels, le disque est trop petit pour tous
// les lieux : ceux que le catalogue marque "minor" ne sont montres que si leur
// bouton est seul allume.
const NARROW = 420;

// --- Petits outils de vecteurs (tableaux [x, y, z]) ----------------------------

const arr = (v) => [v.x, v.y, v.z];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add3 = (a, b, c) => [a[0] + b[0] + c[0], a[1] + b[1] + c[1], a[2] + b[2] + c[2]];

function unit(a) {
    const n = Math.hypot(a[0], a[1], a[2]);
    return [a[0] / n, a[1] / n, a[2] / n];
}

/** Applique une matrice de rotation d'Astronomy Engine a un tableau. */
function rotate(matrix, v, time) {
    return arr(Astronomy.RotateVector(matrix, new Astronomy.Vector(v[0], v[1], v[2], time)));
}

/** Appelle une recherche d'Astronomy Engine ; rend null si elle echoue. */
function attempt(fn) {
    try {
        return fn();
    } catch {
        return null;
    }
}

// --- Dates ---------------------------------------------------------------------

/**
 * Minuit, heure du site, du jour local qui contient l'instant donne. Le
 * decalage du fuseau est lu deux fois : il peut changer dans la journee lors
 * d'un passage a l'heure d'ete ou d'hiver.
 */
function localMidnight(ctx, when) {
    const p = ctx.partsInZone(when, ctx.tz);
    const guess = Date.UTC(p.year, p.month - 1, p.day);
    const offsetAt = (ms) => {
        const q = ctx.partsInZone(new Date(ms), ctx.tz);
        return Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute) - Math.floor(ms / 60000) * 60000;
    };
    const first = guess - offsetAt(guess);
    return new Date(guess - offsetAt(first));
}

/** 21 h, heure du site, "offset" jours apres aujourd'hui. */
function eveningOf(ctx, offset) {
    // Midi du jour vise, pour retomber sur le bon minuit meme les jours de
    // changement d'heure.
    const today = localMidnight(ctx, ctx.now());
    const midnight = localMidnight(ctx, new Date(today.getTime() + offset * DAY_MS + 12 * 3600000));
    // Vingt et une heures apres minuit, il n'est pas toujours 21 h : le jour
    // d'un changement d'heure, l'ecart est rattrape.
    const guess = new Date(midnight.getTime() + 21 * 3600000);
    const p = ctx.partsInZone(guess, ctx.tz);
    return new Date(guess.getTime() + ((21 - p.hour) * 60 - p.minute) * 60000);
}

/**
 * L'instant affiche : maintenant, decale du nombre de jours choisi, ou 21 h
 * ce jour-la quand un soir de la frise a ete touche.
 */
function shownDate(ctx) {
    if (atEvening) {
        return eveningOf(ctx, dayOffset);
    }
    return new Date(ctx.now().getTime() + dayOffset * DAY_MS);
}

// --- Carte de la Lune ----------------------------------------------------------

/**
 * Lit une carte de la Lune (MAP ou FINE_MAP) une fois et en garde les pixels.
 * Rend null si l'image est absente : le disque est alors dessine en gris uni,
 * avec sa phase.
 */
function loadTexture(ctx, map) {
    if (!textures.has(map.file)) {
        textures.set(map.file, new Promise((resolve) => {
            const image = new Image();
            image.onload = () => {
                const width = image.naturalWidth;
                const height = image.naturalHeight;
                const sheet = ctx.h('canvas', { width, height });
                const pen = sheet.getContext('2d', { willReadFrequently: true });
                if (!pen || !width || !height) {
                    resolve(null);
                    return;
                }
                pen.drawImage(image, 0, 0);
                try {
                    resolve({ width, height, reach: map.reach, data: pen.getImageData(0, 0, width, height).data });
                } catch {
                    resolve(null);
                }
            };
            image.onerror = () => {
                // Un echec n'est pas garde : la prochaine demande reessaiera.
                textures.delete(map.file);
                resolve(null);
            };
            image.src = `img/${map.file}?v=${ctx.assets}`;
        }));
    }
    return textures.get(map.file);
}

// --- Geometrie de la vue -------------------------------------------------------

/**
 * Prepare la vue de la Lune a un instant, depuis le site.
 *
 * Le repere du globe lunaire (x vers le meridien origine, z vers le pole
 * nord, longitudes est positives) est cale sur le ciel par deux directions
 * connues dans les deux reperes : la direction de la Terre, dont
 * Astronomy.Libration donne la longitude et la latitude selenographiques, et
 * le pole nord de la Lune, donne par Astronomy.RotationAxis.
 *
 * Rend les trois axes de l'ecran (droite, haut, vers l'oeil) et la direction
 * du Soleil, tous exprimes dans le repere du globe : il ne reste plus qu'a
 * combiner ces vecteurs pour chaque point du dessin.
 */
function moonView(ctx, date) {
    const time = Astronomy.MakeTime(date);
    const moon = arr(Astronomy.GeoMoon(time));
    const site = arr(Astronomy.ObserverVector(time, ctx.observer, false));
    const sun = arr(Astronomy.GeoVector('Sun', time, false));
    const lib = Astronomy.Libration(time);
    const pole = arr(Astronomy.RotationAxis('Moon', time).north);

    // Deux triedres decrivant la meme orientation, l'un dans le ciel (repere
    // equatorial J2000), l'autre sur le globe.
    const toEarth = unit(scale(moon, -1));
    const sky1 = toEarth;
    const sky2 = unit(cross(toEarth, pole));
    const sky3 = cross(sky1, sky2);
    const elat = lib.elat * RAD;
    const elon = lib.elon * RAD;
    const globe1 = [Math.cos(elat) * Math.cos(elon), Math.cos(elat) * Math.sin(elon), Math.sin(elat)];
    const globe2 = unit(cross(globe1, [0, 0, 1]));
    const globe3 = cross(globe1, globe2);
    const toGlobe = (v) => add3(scale(globe1, dot(v, sky1)), scale(globe2, dot(v, sky2)), scale(globe3, dot(v, sky3)));

    // Ligne de visee depuis le site, et non depuis le centre de la Terre : la
    // difference deplace le centre du disque de pres d'un degre.
    const toMoon = unit(sub(moon, site));
    const hor = ctx.sky.horizontal('Moon', date, ctx.observer);
    const north = rotate(Astronomy.Rotation_EQD_EQJ(time), [0, 0, 1], time);
    const across = (v) => unit(sub(v, scale(toMoon, dot(v, toMoon))));
    // Vue du ciel : le haut du dessin est le zenith. Sous l'horizon, la Lune ne se
    // voit pas : le dessin prend l'orientation de son prochain lever.
    let up = across(north);
    let rise = null;
    let zenithUp = false;
    // Au lever, le bord de la Lune parait avant son centre : -0,3 degre.
    if (orientation === 'sky' && hor.alt > -0.3) {
        zenithUp = true;
        up = across(rotate(Astronomy.Rotation_HOR_EQJ(time, ctx.observer), [0, 0, 1], time));
    } else if (orientation === 'sky') {
        rise = ctx.sky.nextRise('Moon', ctx.observer, date);
        if (rise) {
            zenithUp = true;
            const angle = ctx.sky.zenithAngle('Moon', ctx.observer, rise);
            up = sub(scale(up, Math.cos(angle)), scale(cross(toMoon, up), Math.sin(angle)));
        }
    }
    const right = cross(toMoon, up);

    // Direction du nord celeste sur l'ecran, pour le repere du pourtour.
    const northAngle = Math.atan2(dot(north, right), dot(north, up));

    return {
        date,
        lib,
        hor,
        zenithUp,
        rise,
        northAngle,
        right: toGlobe(right),
        up: toGlobe(up),
        eye: toGlobe(scale(toMoon, -1)),
        sun: toGlobe(unit(sub(sun, moon)))
    };
}

/** Point du globe de coordonnees selenographiques donnees, en degres (nord et est positifs). */
function globePoint(lat, lon) {
    return [
        Math.cos(lat * RAD) * Math.cos(lon * RAD),
        Math.cos(lat * RAD) * Math.sin(lon * RAD),
        Math.sin(lat * RAD)
    ];
}

/** Position a l'ecran d'un point du globe : x a droite, y en haut, z vers l'oeil. */
function project(view, lat, lon) {
    const p = globePoint(lat, lon);
    return { x: dot(p, view.right), y: dot(p, view.up), z: dot(p, view.eye) };
}

// --- Dessin du disque ----------------------------------------------------------

/**
 * Peint les lignes "from" (comprise) a "to" (non comprise) d'un disque de
 * "size" pixels dans le tableau "out". Pour chaque pixel : le point du globe
 * vise, sa teinte lue dans la carte (interpolation entre les quatre pixels
 * voisins), puis son eclairement. Le sol lunaire renvoie la lumiere presque
 * uniformement : le disque est donc eclaire a plat, avec une transition douce
 * au terminateur.
 */
function paintRows(out, size, from, to, view, texture) {
    const half = size / 2;
    const radius = half - 1.5;
    const [rx, ry, rz] = view.right;
    const [ux, uy, uz] = view.up;
    const [ex, ey, ez] = view.eye;
    const [sx, sy, sz] = view.sun;
    const tw = texture ? texture.width : 0;
    const th = texture ? texture.height : 0;
    const src = texture ? texture.data : null;
    // La carte entiere se referme sur elle-meme ; la bande de la face visible
    // a deux bords.
    const spread = texture ? texture.reach * RAD : 0;
    const closed = texture !== null && texture.reach === 180;

    for (let row = from; row < to; row += 1) {
        const y0 = (half - row - 0.5) / radius;
        for (let col = 0; col < size; col += 1) {
            const x0 = (col + 0.5 - half) / radius;
            const d2 = x0 * x0 + y0 * y0;
            const dist = Math.sqrt(d2);
            // Bord adouci sur un pixel.
            const alpha = Math.max(0, Math.min(1, (1 - dist) * radius + 0.5));
            if (alpha <= 0) {
                continue;
            }
            const x = dist > 1 ? x0 / dist : x0;
            const y = dist > 1 ? y0 / dist : y0;
            const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
            const gx = x * rx + y * ux + z * ex;
            const gy = x * ry + y * uy + z * ey;
            const gz = x * rz + y * uz + z * ez;

            let red = 168;
            let green = 168;
            let blue = 168;
            if (src) {
                const lat = Math.asin(Math.max(-1, Math.min(1, gz)));
                const lon = Math.atan2(gy, gx);
                const fx = (lon / spread + 1) / 2 * tw - 0.5;
                const fy = Math.max(0, Math.min(th - 1, (0.5 - lat / Math.PI) * th - 0.5));
                const ix = Math.floor(fx);
                const iy = Math.floor(fy);
                const wx = fx - ix;
                const wy = fy - iy;
                const xa = closed ? ((ix % tw) + tw) % tw : Math.max(0, Math.min(tw - 1, ix));
                const xb = closed ? (xa + 1) % tw : Math.min(tw - 1, xa + 1);
                const yb = Math.min(th - 1, iy + 1);
                const a = (iy * tw + xa) * 4;
                const b = (iy * tw + xb) * 4;
                const c = (yb * tw + xa) * 4;
                const d = (yb * tw + xb) * 4;
                const mix = (k) => (src[a + k] * (1 - wx) + src[b + k] * wx) * (1 - wy) +
                    (src[c + k] * (1 - wx) + src[d + k] * wx) * wy;
                red = mix(0);
                green = mix(1);
                blue = mix(2);
            }

            const light = gx * sx + gy * sy + gz * sz;
            const ramp = light <= 0 ? 0 : Math.min(1, light / 0.14);
            const lit = ramp * ramp * (3 - 2 * ramp);
            const gain = (EARTHSHINE + (1 - EARTHSHINE) * lit) * 1.12;
            const at = (row * size + col) * 4;
            out[at] = Math.min(255, red * gain);
            out[at + 1] = Math.min(255, green * gain);
            out[at + 2] = Math.min(255, blue * gain);
            out[at + 3] = Math.round(alpha * 255);
        }
    }
}

/** Peint le disque d'un trait : celui de la rubrique, assez petit pour cela. */
function paintDisc(canvas, view, texture) {
    const pen = canvas.getContext('2d');
    if (!pen) {
        return;
    }
    const size = canvas.width;
    const image = pen.createImageData(size, size);
    paintRows(image.data, size, 0, size, view, texture);
    pen.putImageData(image, 0, 0);
}

/**
 * Peint un grand disque sans figer la page : quelques lignes a la fois, entre
 * deux images. Le resultat n'est montre qu'une fois complet. wanted() dit s'il
 * est toujours attendu.
 */
async function paintSlowly(canvas, size, view, texture, wanted) {
    const pen = canvas.getContext('2d');
    if (!pen) {
        return;
    }
    const image = pen.createImageData(size, size);
    let row = 0;
    while (row < size) {
        const pause = performance.now() + 12;
        while (row < size && performance.now() < pause) {
            const next = Math.min(size, row + 8);
            paintRows(image.data, size, row, next, view, texture);
            row = next;
        }
        await new Promise((resolve) => {
            window.requestAnimationFrame(resolve);
        });
        if (!wanted()) {
            return;
        }
    }
    // Changer la taille d'un canvas l'efface : les deux gestes se suivent, et
    // l'ecran passe directement de l'ancien dessin au nouveau.
    canvas.width = size;
    canvas.height = size;
    pen.putImageData(image, 0, 0);
}

/**
 * Reperes poses sur le disque : contour, nord, zenith, et les lieux "items".
 * frame dit comment le dessin est montre : trim, marge retiree de chaque cote ;
 * unit, pixels d'ecran par unite du dessin ; name, hauteur voulue des noms en
 * pixels.
 */
function overlay(ctx, view, items, frame) {
    const { t, s, px } = ctx;
    const mid = BOX / 2;
    const side = BOX - 2 * frame.trim;
    const svg = ctx.svgRoot(BOX, BOX, '', {
        class: 'mo-overlay', viewBox: `${frame.trim} ${frame.trim} ${side} ${side}`,
        'aria-hidden': 'true', role: null, 'aria-label': null,
        // Les traits s'affinent sur un grand disque, en unites du dessin, pour
        // garder la meme epaisseur a l'ecran.
        style: { '--thin': String(px(Math.min(1, DISC_MAX / BOX / frame.unit))) }
    });
    svg.appendChild(s('circle', { class: 'mo-rim', cx: mid, cy: mid, r: DISC_R }));
    const markSize = px(Math.min(9.4, MARK_PX / frame.unit));
    // Les noms du pourtour se tiennent juste au-dela de leur trait.
    const away = DISC_R + Math.min(13, 6 + markSize * 1.05);

    // Repere d'une direction sur le pourtour : un trait et son nom.
    const mark = (angle, label, cls) => {
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        svg.appendChild(s('line', {
            class: ['mo-tick', cls],
            x1: px(mid + sin * (DISC_R + 1)), y1: px(mid - cos * (DISC_R + 1)),
            x2: px(mid + sin * (DISC_R + 6)), y2: px(mid - cos * (DISC_R + 6))
        }));
        svg.appendChild(s('text', {
            class: ['mo-mark', cls],
            x: px(mid + sin * away), y: px(mid - cos * away + markSize * 0.52),
            'font-size': markSize, 'text-anchor': 'middle'
        }, label));
    };
    if (view.zenithUp) {
        mark(0, t('mo.zenith'), 'mo-mark-main');
        // Le nord celeste n'est signale que s'il ne tombe pas sur le zenith.
        if (Math.abs(view.northAngle) > 0.35) {
            mark(view.northAngle, t('mo.north'), null);
        }
    } else {
        mark(0, t('mo.north'), 'mo-mark-main');
        mark(-Math.PI / 2, t('mo.east'), null);
        mark(Math.PI / 2, t('mo.west'), null);
    }

    drawPlaces(ctx, svg, items, frame);
    return svg;
}

// --- Lieux de la Lune -------------------------------------------------------------
// Mers, crateres et sites d'atterrissage viennent de catalog/moon.json. Leurs
// noms sont ecrits sur le disque tant qu'ils trouvent une place libre ; un lieu
// sans nom garde son repere, et le toucher l'affiche.

/** Bouton qui commande un lieu : les montagnes suivent les crateres. */
function groupOf(place) {
    return place.kind === 'range' ? 'crater' : place.kind;
}

function placeName(ctx, place) {
    return place[ctx.lang] || place.en || place.fr || place.id;
}

/** Largeur d'un texte dans la police de la page, pour une hauteur donnee. */
function widthOf(ctx, text, size, weight) {
    if (!ruler) {
        ruler = ctx.h('canvas', null).getContext('2d');
    }
    if (!ruler) {
        return text.length * size * 0.56;
    }
    ruler.font = `${weight} 100px ${window.getComputedStyle(document.body).fontFamily}`;
    return ruler.measureText(text).width * size / 100;
}

/** Lieux a montrer dans cette vue : [{ place, x, y, sun }], sun en degres. */
function visiblePlaces(view, places, width) {
    const items = [];
    const crowded = width < NARROW && shownKinds.size > 1;
    for (const place of places) {
        // Le lieu choisi reste, meme la ou les secondaires n'ont pas de place.
        if (!shownKinds.has(groupOf(place)) || (crowded && place.minor === true && place.id !== selected)) {
            continue;
        }
        const p = project(view, place.lat, place.lon);
        // Trop pres du bord, un lieu est ecrase par la perspective.
        if (p.z >= EDGE) {
            items.push({
                place,
                x: BOX / 2 + p.x * DISC_R,
                y: BOX / 2 - p.y * DISC_R,
                sun: Math.asin(Math.max(-1, Math.min(1, dot(globePoint(place.lat, place.lon), view.sun)))) / RAD
            });
        }
    }
    return items;
}

/**
 * Places possibles d'un nom autour de son lieu, de la meilleure a la moins
 * bonne. "far" ecarte le nom du lieu touche, qui porte un cercle.
 */
function labelSpots(ctx, item, size, far) {
    const name = placeName(ctx, item.place);
    if (item.place.kind === 'sea') {
        // Le nom d'une mer s'ecrit sur elle, en deux lignes, et peut glisser un
        // peu. La coupure tombe avant le dernier mot : "Mer de la", "Serenite".
        const cut = name.lastIndexOf(' ');
        const lines = cut > 0 ? [name.slice(0, cut), name.slice(cut + 1)] : [name];
        const half = Math.max(...lines.map((line) => widthOf(ctx, line, size, 600))) / 2 + 1;
        const tall = lines.length * size * 1.08 / 2;
        // Il ne quitte pas sa mer : son glissement est borne par la taille
        // qu'elle a sur le disque.
        const reach = Math.max(10, Math.min(20, DISC_R * 0.8 * (item.place.km || 0) / 2 / MOON_KM));
        const spots = [];
        for (let dy = -18; dy <= 18; dy += 2) {
            for (let dx = -20; dx <= 20; dx += 2) {
                if (Math.hypot(dx, dy) <= reach) {
                    spots.push({ dx, dy, slide: Math.hypot(dx, dy) });
                }
            }
        }
        return spots.sort((a, b) => a.slide - b.slide).map(({ dx, dy }) => {
            const x = item.x + dx;
            const y = item.y + dy;
            return { lines, x, y, anchor: 'middle', x0: x - half, x1: x + half, y0: y - tall, y1: y + tall };
        });
    }
    const wide = widthOf(ctx, name, size, 600);
    const landing = item.place.kind === 'landing';
    // Un drapeau s'etend a droite et au-dessus de son pied.
    const left = size * (far ? 1.25 : (landing ? 0.35 : 0.62));
    const right = size * (far ? 1.25 : (landing ? 1.05 : 0.62));
    const above = size * (far ? 1.9 : (landing ? 1.65 : 1.15));
    const below = size * (far ? 1.6 : (landing ? 0.85 : 1.15));
    const level = item.y - (landing ? size * 0.45 : 0);
    const beside = (x, y, anchor) => {
        const x0 = { start: x, middle: x - wide / 2, end: x - wide }[anchor];
        return { lines: [name], x, y, anchor, x0: x0 - 0.5, x1: x0 + wide + 0.5, y0: y - size * 0.56, y1: y + size * 0.56 };
    };
    return [
        beside(item.x + right, level, 'start'),
        beside(item.x - left, level, 'end'),
        beside(item.x, item.y - above, 'middle'),
        beside(item.x, item.y + below, 'middle'),
        beside(item.x + right * 0.7, item.y - above * 0.8, 'start'),
        beside(item.x - left * 0.7, item.y - above * 0.8, 'end'),
        beside(item.x + right * 0.5, item.y + below * 0.9, 'start'),
        beside(item.x - left * 0.5, item.y + below * 0.9, 'end')
    ];
}

/** Repere d'un lieu : un anneau, un sommet ou un drapeau. Les mers n'en ont pas. */
function marker(ctx, item, size) {
    const { s, px } = ctx;
    const k = size / 7;
    const at = `translate(${px(item.x)} ${px(item.y)}) scale(${px(k)})`;
    if (item.place.kind === 'landing') {
        return s('g', { class: 'mo-flag', transform: at },
            s('path', { class: 'mo-flag-cloth', d: 'M0 -7L5.4 -5.1L0 -3.1Z' }),
            s('path', { class: 'mo-flag-pole', d: 'M0 0V-7' }));
    }
    if (item.place.kind === 'range') {
        return s('path', { class: 'mo-peak', transform: at, d: 'M-3.4 2.2L-0.9 -2.2L0.4 -0.2L1.5 -1.6L3.6 2.2Z' });
    }
    return s('circle', { class: 'mo-ring', cx: px(item.x), cy: px(item.y), r: px(2.3 * k) });
}

/**
 * Ecrit les lieux sur le disque, montre comme le dit "frame" (voir overlay) :
 * les noms gardent la meme taille sur ordinateur et sur telephone. Complete
 * chaque lieu de la zone "box" de son nom, s'il a trouve une place.
 */
function drawPlaces(ctx, svg, items, frame) {
    const { s, px } = ctx;
    const size = Math.min(8.4, frame.name / frame.unit);
    const taken = [];
    // Les reperes du pourtour (zenith, nord), noms et traits, restent libres,
    // comme ceux des lieux.
    const value = (node, name) => Number(node.getAttribute(name));
    for (const node of svg.querySelectorAll('text.mo-mark')) {
        const tall = value(node, 'font-size');
        const half = widthOf(ctx, node.textContent, tall, 650) / 2 + 1;
        const x = value(node, 'x');
        const y = value(node, 'y');
        taken.push({ x0: x - half, x1: x + half, y0: y - tall * 1.2, y1: y + tall * 0.3 });
    }
    for (const node of svg.querySelectorAll('.mo-tick')) {
        const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((name) => value(node, name));
        taken.push({
            x0: Math.min(x1, x2) - 1.5, x1: Math.max(x1, x2) + 1.5, y0: Math.min(y1, y2) - 1.5, y1: Math.max(y1, y2) + 1.5
        });
    }
    // Un nom garde ses distances avec les reperes voisins : colle a l'un d'eux,
    // il semblerait le designer.
    const apart = size * 0.22;
    for (const item of items) {
        if (item.place.kind !== 'sea') {
            const r = size * 0.4;
            const flag = item.place.kind === 'landing';
            taken.push({
                x0: item.x - (flag ? size * 0.1 : r) - apart, x1: item.x + (flag ? size * 0.8 : r) + apart,
                y0: item.y - (flag ? size : r) - apart, y1: item.y + (flag ? size * 0.05 : r) + apart, owner: item
            });
            svg.appendChild(marker(ctx, item, size));
        }
    }
    const low = frame.trim + 1;
    const high = BOX - low;
    const free = (box, item) => box.x0 >= low && box.x1 <= high && box.y0 >= low && box.y1 <= high &&
        !taken.some((other) => other.owner !== item &&
            box.x0 < other.x1 && box.x1 > other.x0 && box.y0 < other.y1 && box.y1 > other.y0);
    // Le lieu touche passe avant tous les autres, puis les plus connus, puis les
    // montagnes, dont le repere sans nom semblerait designer la mer voisine, puis
    // les mers et le reste, dans l'ordre du catalogue.
    const rank = (item) => {
        if (item.place.id === selected) {
            return 0;
        }
        if (FAMOUS.includes(item.place.id)) {
            return 1;
        }
        return { range: 2, sea: 3 }[item.place.kind] || 4;
    };
    const queue = items.map((item, index) => ({ item, key: rank(item) * 1000 + index })).sort((a, b) => a.key - b.key);
    const nameless = [];
    for (const { item } of queue) {
        const chosen = item.place.id === selected;
        const spots = labelSpots(ctx, item, size, chosen);
        const spot = spots.find((one) => free(one, item)) || (chosen ? spots[0] : null);
        item.box = spot;
        if (!spot) {
            if (item.place.kind === 'sea') {
                nameless.push(item);
            }
            continue;
        }
        taken.push({ ...spot, owner: item });
        const lead = size * 1.08;
        const first = spot.y - (spot.lines.length - 1) * lead / 2 + size * 0.35;
        svg.appendChild(s('text', {
            class: ['mo-name', `mo-name-${item.place.kind}`, chosen ? 'is-chosen' : null],
            'font-size': px(size), 'text-anchor': spot.anchor, y: px(first)
        }, spot.lines.map((line, i) => s('tspan', { x: px(spot.x), dy: i === 0 ? 0 : px(lead) }, line))));
    }
    // Une mer dont le nom n'a pas trouve de place garde un point a toucher, sauf
    // la ou un autre nom le couvrirait.
    for (const item of nameless) {
        const r = size * 0.2;
        const covered = taken.some((other) => item.x + r > other.x0 && item.x - r < other.x1 &&
            item.y + r > other.y0 && item.y - r < other.y1);
        if (!covered) {
            svg.appendChild(s('circle', { class: 'mo-dot', cx: px(item.x), cy: px(item.y), r: px(r) }));
        }
    }
    const chosen = items.find((item) => item.place.id === selected);
    if (chosen && chosen.place.kind !== 'sea') {
        // Un drapeau se tient au-dessus de son pied : le cercle monte avec lui.
        const lift = chosen.place.kind === 'landing' ? size * 0.4 : 0;
        svg.appendChild(s('circle', { class: 'mo-chosen', cx: px(chosen.x), cy: px(chosen.y - lift), r: px(size * 0.95) }));
    }
}

/** Lieu le plus proche d'un point du dessin, ou null s'il n'y en a pas a portee. */
function placeAt(items, x, y, reach) {
    let best = null;
    for (const item of items) {
        const outside = item.box
            ? Math.hypot(Math.max(item.box.x0 - x, 0, x - item.box.x1), Math.max(item.box.y0 - y, 0, y - item.box.y1))
            : Infinity;
        const gap = Math.min(outside, Math.hypot(item.x - x, item.y - y));
        if (gap <= reach && (!best || gap < best.gap)) {
            best = { item, gap };
        }
    }
    return best ? best.item : null;
}

/**
 * Ce que la page dit du lieu touche : son nom, ce qu'il est, l'eclairage qu'il
 * recoit. Sans lieu, elle invite a en toucher un, avec les phrases "hints".
 */
function placeInfo(ctx, item, hints) {
    const { t, h, fmt } = ctx;
    if (!item) {
        return h('p', { class: 'note' }, hints.map((key) => t(key)).join(' '));
    }
    const { place, sun } = item;
    const name = placeName(ctx, place);
    const own = place[`text_${ctx.lang}`] || '';
    let what = '';
    if (place.date) {
        // Les dates du catalogue sont en temps universel.
        what = t(place.impact ? 'mo.what.impact' : 'mo.what.landing', { date: fmt.date(new Date(`${place.date}T12:00:00Z`), 'UTC') });
    } else if (typeof place.km === 'number') {
        what = t(`mo.what.${place.kind}`, { size: fmt.distKm(place.km) });
    }
    let light = t('mo.sunDown');
    if (sun > 0) {
        light = t(sun < LOW_SUN ? 'mo.sunLow' : 'mo.sunHigh', { alt: fmt.deg(sun) });
    }
    return [
        h('p', { class: 'mo-info-name' }, name,
            place.la && place.la !== name ? h('span', { class: 'mo-info-latin' }, place.la) : null),
        h('p', null, [what, own].filter(Boolean).join(' ')),
        h('p', { class: 'note' }, light)
    ];
}

function readKinds() {
    const saved = storeGet(STORE_KINDS);
    return new Set(saved === null ? KINDS : saved.split(',').filter((kind) => KINDS.includes(kind)));
}

// --- Pictogramme de phase ------------------------------------------------------

/**
 * Petit dessin d'une phase : un disque sombre et sa partie eclairee, limitee
 * par le bord du disque et par l'ellipse du terminateur.
 *   fraction  part eclairee, de 0 a 1
 *   waxing    vrai quand la Lune croit
 *   south     vrai pour un site de l'hemisphere sud, ou le croissant est
 *             vu de l'autre cote
 */
function phaseIcon(ctx, fraction, waxing, south, size) {
    const { s, px } = ctx;
    const r = 10;
    const svg = ctx.svgRoot(24, 24, '', {
        class: 'mo-phase', width: size, height: size, 'aria-hidden': 'true', role: null, 'aria-label': null
    });
    svg.appendChild(s('circle', { class: 'mo-phase-dark', cx: 12, cy: 12, r }));
    const f = Math.max(0, Math.min(1, fraction));
    if (f > 0.005) {
        const bulge = px(Math.abs(r * (1 - 2 * f)));
        const sweep = f < 0.5 ? 0 : 1;
        const d = `M12 ${12 - r}A${r} ${r} 0 0 1 12 ${12 + r}A${bulge} ${r} 0 0 ${sweep} 12 ${12 - r}Z`;
        // Trace pour une Lune croissante vue de l'hemisphere nord : la partie
        // eclairee est a droite. Les autres cas s'en deduisent par symetrie.
        const mirrored = waxing === south;
        svg.appendChild(s('path', { class: 'mo-phase-lit', d, transform: mirrored ? 'translate(24 0) scale(-1 1)' : null }));
    }
    svg.appendChild(s('circle', { class: 'mo-phase-rim', cx: 12, cy: 12, r }));
    return svg;
}

// --- Calculs de la fiche -------------------------------------------------------

/** Dernier instant de nouvelle Lune avant la date : sert a l'age de la Lune. */
function lastNewMoon(date) {
    // L'angle de phase situe la nouvelle Lune a deux jours pres ; la recherche
    // exacte part un peu avant cette estimation.
    const guess = date.getTime() - (Astronomy.MoonPhase(date) / 360) * 29.530588 * DAY_MS;
    const found = attempt(() => Astronomy.SearchMoonPhase(0, new Date(guess - 2 * DAY_MS), 4));
    return found ? found.date : null;
}

/** Lever, culmination et coucher de la Lune pendant le jour local affiche. */
function dayEvents(ctx, date) {
    const start = localMidnight(ctx, date);
    const end = localMidnight(ctx, new Date(start.getTime() + 36 * 3600000));
    const inDay = (time) => (time && time.date >= start && time.date < end ? time.date : null);
    const transit = attempt(() => Astronomy.SearchHourAngle('Moon', ctx.observer, 0, start, +1));
    return {
        start,
        rise: inDay(attempt(() => Astronomy.SearchRiseSet('Moon', ctx.observer, +1, start, 1.5))),
        set: inDay(attempt(() => Astronomy.SearchRiseSet('Moon', ctx.observer, -1, start, 1.5))),
        transit: transit && inDay(transit.time) ? { time: transit.time.date, alt: transit.hor.altitude } : null
    };
}

/** Les prochains quartiers : [{ quarter: 0 a 3, time }]. */
function nextQuarters(from, count) {
    const list = [];
    let quarter = attempt(() => Astronomy.SearchMoonQuarter(from));
    while (quarter && list.length < count) {
        list.push({ quarter: quarter.quarter, time: moonQuarterTime(quarter.quarter, quarter.time).date });
        const previous = quarter;
        quarter = attempt(() => Astronomy.NextMoonQuarter(previous));
    }
    return list;
}

/** Prochain perigee et prochain apogee : { perigee, apogee }, chacun { time, km }. */
function nextApsides(from) {
    const out = { perigee: null, apogee: null };
    let apsis = attempt(() => Astronomy.SearchLunarApsis(from));
    for (let i = 0; apsis && i < 4 && !(out.perigee && out.apogee); i += 1) {
        // kind vaut 0 au plus pres de la Terre, 1 au plus loin.
        const name = apsis.kind === 0 ? 'perigee' : 'apogee';
        if (!out[name]) {
            out[name] = { time: apsis.time.date, km: apsis.dist_km };
        }
        const previous = apsis;
        apsis = attempt(() => Astronomy.NextLunarApsis(previous));
    }
    return out;
}

const QUARTER_KEYS = ['phase.new', 'phase.firstQuarter', 'phase.full', 'phase.lastQuarter'];
const QUARTER_FRACTIONS = [0, 0.5, 1, 0.5];

// --- Blocs de la rubrique ------------------------------------------------------

function signed(ctx, value) {
    return `${value >= 0 ? '+' : ''}${ctx.fmt.num(value, 1)}\u00b0`;
}

function factsCard(ctx, view) {
    const { t, fmt, tz, kv, h } = ctx;
    const date = view.date;
    const phase = Astronomy.MoonPhase(date);
    const fraction = Astronomy.Illumination('Moon', date).phase_fraction;
    const newMoon = lastNewMoon(date);
    const events = dayEvents(ctx, date);
    const lib = view.lib;
    const none = t('mo.noneThatDay');
    return ctx.card(t('mo.facts'),
        kv(t('mo.phase'), t(ctx.sky.moonPhaseKey(phase))),
        kv(t('mo.lit'), fmt.percent(fraction * 100)),
        kv(t('mo.age'), newMoon
            ? t('mo.ageValue', { days: fmt.num((date.getTime() - newMoon.getTime()) / DAY_MS, 1) })
            : '-'),
        kv(t('mo.distance'), fmt.distKm(lib.dist_km)),
        kv(t('mo.diameter'), t('mo.arcmin', { value: fmt.num(lib.diam_deg * 60, 1) })),
        kv(t('mo.altaz'), view.hor.alt > 0
            ? t('mo.altazValue', { alt: fmt.deg(view.hor.alt), dir: fmt.compass(view.hor.az) })
            : t('mo.below', { alt: fmt.deg(view.hor.alt) })),
        h('h3', null, t('mo.dayOf', { day: fmt.day(events.start, tz) })),
        kv(t('common.rise'), events.rise ? fmt.time(fmt.minute(events.rise), tz) : none),
        kv(t('common.transit'), events.transit
            ? t('mo.transitValue', { time: fmt.time(fmt.minute(events.transit.time), tz), alt: fmt.deg(events.transit.alt) })
            : none),
        kv(t('common.set'), events.set ? fmt.time(fmt.minute(events.set), tz) : none),
        h('h3', null, t('mo.libration')),
        kv(t('mo.libLon'), signed(ctx, lib.elon)),
        kv(t('mo.libLat'), signed(ctx, lib.elat)),
        h('p', { class: 'note' }, `${t(lib.elon >= 0 ? 'mo.libEast' : 'mo.libWest')} ${t(lib.elat >= 0 ? 'mo.libNorth' : 'mo.libSouth')}`),
        h('p', { class: 'note' }, t('mo.libNote')));
}

function phasesCard(ctx) {
    const { t, fmt, tz, h } = ctx;
    const south = ctx.place.lat < 0;
    const items = nextQuarters(ctx.now(), 8).map((q) => h('li', { class: 'mo-next-item' },
        phaseIcon(ctx, QUARTER_FRACTIONS[q.quarter], q.quarter <= 2, south, 34),
        h('span', { class: 'mo-next-text' },
            h('span', { class: 'mo-next-name' }, t(QUARTER_KEYS[q.quarter])),
            h('span', { class: 'mo-next-date' }, `${fmt.day(fmt.minute(q.time), tz)}, ${fmt.time(fmt.minute(q.time), tz)}`))));
    return ctx.card(t('mo.next'), h('ul', { class: 'mo-next' }, items));
}

/** Lignes du prochain perigee et du prochain apogee. */
function apsidesRows(ctx) {
    const { t, fmt, tz, kv } = ctx;
    const apsides = nextApsides(ctx.now());
    const text = (apsis) => (apsis
        ? t('mo.apsisValue', { date: fmt.dateTime(fmt.minute(apsis.time), tz), dist: fmt.distKm(apsis.km) })
        : '-');
    return [
        kv(t('mo.perigee'), text(apsides.perigee)),
        kv(t('mo.apogee'), text(apsides.apogee))
    ];
}

/** Frise des trente prochains soirs : un bouton par soir, qui l'affiche. */
function eveningStrip(ctx, choose) {
    const { t, fmt, tz, h } = ctx;
    const south = ctx.place.lat < 0;
    const cells = [];
    for (let i = 0; i < 30; i += 1) {
        const evening = eveningOf(ctx, i);
        const angle = Astronomy.MoonPhase(evening);
        const fraction = Astronomy.Illumination('Moon', evening).phase_fraction;
        const day = fmt.day(evening, tz);
        const pct = fmt.percent(fraction * 100);
        cells.push(h('button', {
            type: 'button',
            class: 'mo-cell',
            'aria-pressed': i === dayOffset ? 'true' : 'false',
            'aria-label': t('mo.stripCell', { day, phase: t(ctx.sky.moonPhaseKey(angle)), pct }),
            on: { click: () => choose(i, true) }
        },
        h('span', { class: 'mo-cell-day' }, day),
        phaseIcon(ctx, fraction, angle < 180, south, 40),
        h('span', { class: 'mo-cell-pct' }, pct)));
    }
    const strip = h('div', {
        class: 'mo-strip', tabindex: '0', role: 'group', 'aria-label': t('mo.strip'),
        on: {
            scroll: () => {
                stripScroll = strip.scrollLeft;
            }
        }
    }, cells);
    // La frise retrouve sa position une fois posee dans la page.
    const wanted = stripScroll;
    requestAnimationFrame(() => {
        strip.scrollLeft = wanted;
    });
    return strip;
}

// --- Disque et lieux -------------------------------------------------------------

/**
 * Le disque et ce qui l'accompagne : la photo, les boutons qui montrent ou
 * cachent les lieux, la fiche du lieu touche et leur liste. Il y en a un dans la
 * rubrique et, le temps d'un plein ecran, un second, plus grand.
 *   places  lieux du catalogue
 *   onOpen  dans la rubrique : appele quand la photo est touchee, apres avoir
 *           choisi le lieu qui se trouvait la, s'il y en a un
 * Rend { stage, canvas, kindsBar, info, listBox } a poser dans la page, et :
 *   show(view)     montre une autre vue de la Lune
 *   refresh()      reprend le choix des lieux, commun aux deux disques
 *   resize(width)  suit la largeur du dessin a l'ecran, en pixels
 */
function makeDisc(ctx, places, { width, onOpen = null }) {
    const { t, h } = ctx;
    const canvas = h('canvas', { class: 'mo-canvas', width: CANVAS_PX, height: CANVAS_PX, role: 'img' });
    const big = onOpen === null;
    const layer = h('div', {
        class: ['mo-layer', big ? null : 'can-open'],
        on: big ? { click: touch, pointermove: hover } : { click: open }
    });
    const stage = h('div', { class: ['mo-disc', 'photo'] }, canvas, layer);
    const info = h('div', { class: 'mo-info', role: 'status' });
    const listTitle = h('summary', null);
    const list = h('ul', { class: 'mo-list-items' });
    const listBox = h('details', {
        class: 'mo-list', open: listOpen,
        on: {
            toggle: () => {
                listOpen = listBox.open;
            }
        }
    }, listTitle, list);
    const kinds = KINDS.map((kind) => ({
        kind,
        node: h('button', {
            type: 'button', class: 'tool mo-btn',
            on: {
                click: () => {
                    if (shownKinds.has(kind)) {
                        shownKinds.delete(kind);
                    } else {
                        shownKinds.add(kind);
                    }
                    storeSet(STORE_KINDS, KINDS.filter((one) => shownKinds.has(one)).join(','));
                    refresh();
                }
            }
        }, t(`mo.kind.${kind}`))
    }));
    const kindsBar = places.length > 0
        ? h('div', { class: 'mo-group mo-kinds', role: 'group', 'aria-label': t('mo.placesGroup') }, kinds.map((one) => one.node))
        : null;

    let view = null;
    let items = [];
    // Marge retiree au dessin. En petit, les noms du pourtour l'occupent toute.
    let trim = 0;

    /** Reecrit les noms sur le disque, sans toucher a la fiche ni a la liste. */
    function paintNames() {
        const wide = big && width >= WIDE;
        trim = wide ? TRIM : 0;
        stage.classList.toggle('is-tight', wide);
        ctx.fill(layer, overlay(ctx, view, items, {
            trim, unit: width / (BOX - 2 * trim), name: wide ? NAME_BIG : NAME_PX
        }));
    }

    /** Refait les lieux, leur fiche et leur liste, sans repeindre le disque. */
    function refresh() {
        items = visiblePlaces(view, places, width);
        if (!items.some((item) => item.place.id === selected)) {
            selected = null;
        }
        paintNames();
        const chosen = items.find((item) => item.place.id === selected) || null;
        const hints = [big ? 'mo.pickHint' : 'mo.openHint'];
        if (visiblePlaces(view, places, Infinity).length > items.length) {
            hints.push('mo.pickMore');
        }
        if (big && window.matchMedia('(pointer: coarse)').matches) {
            hints.push('mo.zoomHint');
        }
        const text = h('div', null, placeInfo(ctx, chosen, hints));
        // Un texte inchange n'est pas reecrit : un lecteur d'ecran le relirait.
        if (text.textContent !== info.textContent) {
            ctx.fill(info, [...text.childNodes]);
        }
        info.hidden = items.length === 0;
        listTitle.textContent = t('mo.list', { n: items.length });
        listBox.hidden = items.length === 0;
        ctx.fill(list, items.map((item) => h('li', null, h('button', {
            type: 'button', class: 'mo-list-item', data: { key: `mo-place-${item.place.id}` },
            'aria-pressed': item.place.id === selected ? 'true' : 'false',
            on: {
                click: () => {
                    pick(item.place.id);
                    // En plein ecran, le disque est toujours en vue : c'est la
                    // fiche qui peut etre plus haut dans la colonne.
                    (big ? info : stage).scrollIntoView({ block: 'nearest' });
                }
            }
        }, placeName(ctx, item.place)))));
        for (const { kind, node } of kinds) {
            node.setAttribute('aria-pressed', shownKinds.has(kind) ? 'true' : 'false');
        }
    }

    /** Choisit un lieu ; le toucher une seconde fois l'abandonne. */
    function pick(id) {
        selected = id === selected ? null : id;
        refresh();
    }

    /** Lieu qui se trouve sous le pointeur, ou null. */
    function under(event) {
        const box = layer.getBoundingClientRect();
        const at = (value, start, size) => trim + (value - start) / size * (BOX - 2 * trim);
        return placeAt(items, at(event.clientX, box.left, box.width), at(event.clientY, box.top, box.height), big ? REACH_BIG : REACH);
    }

    /** Dans la rubrique : la photo s'ouvre, avec la fiche du lieu touche. */
    function open(event) {
        const item = under(event);
        if (item && item.place.id !== selected) {
            pick(item.place.id);
        }
        onOpen();
    }

    /**
     * En plein ecran : un lieu ouvre sa fiche, le reste la referme. Le second
     * clic d'un double clic ne defait pas ce que le premier a fait.
     */
    function touch(event) {
        if (event.detail > 1) {
            return;
        }
        const item = under(event);
        if (item || selected) {
            pick(item ? item.place.id : null);
        }
    }

    function hover(event) {
        layer.classList.toggle('on-place', event.pointerType === 'mouse' && under(event) !== null);
    }

    return {
        stage,
        canvas,
        kindsBar,
        info,
        listBox,
        refresh,
        show(next) {
            view = next;
            canvas.setAttribute('aria-label', discLabel(ctx, next.date));
            refresh();
        },
        resize(real) {
            width = real;
            if (visiblePlaces(view, places, width).length === items.length) {
                paintNames();
            } else {
                refresh();
            }
        }
    };
}

/** Ce que montre le disque, en une phrase. */
function discLabel(ctx, date) {
    const { t, fmt } = ctx;
    return t('mo.discLabel', {
        site: ctx.place.name,
        phase: t(ctx.sky.moonPhaseKey(Astronomy.MoonPhase(date))),
        pct: fmt.percent(Astronomy.Illumination('Moon', date).phase_fraction * 100)
    });
}

/**
 * La Lune en plein ecran : le disque aussi grand que la fenetre le permet, avec
 * ses lieux, leurs boutons et la fiche du lieu touche. preview est le canvas de
 * la rubrique : agrandi, il est montre tout de suite, le temps de peindre le
 * grand dessin avec la carte fine. opener est le bouton "Plein ecran" de la
 * rubrique, qui aura le focus au retour. onClose est appele a la fermeture.
 */
function openMoon(ctx, places, view, preview, opener, onClose) {
    const { t, h, fmt, tz } = ctx;
    const disc = makeDisc(ctx, places, { width: Math.min(window.innerWidth, window.innerHeight) });
    disc.canvas.getContext('2d').drawImage(preview, 0, 0, CANVAS_PX, CANVAS_PX);
    disc.show(view);

    let painted = 0;
    let open = true;
    /** Repeint le disque si sa taille a l'ecran demande un dessin plus fin. */
    async function paint() {
        // Pixels reels du disque, qui occupe la partie centrale du dessin.
        const real = disc.canvas.clientWidth * (window.devicePixelRatio || 1);
        const size = Math.round(Math.max(CANVAS_FINE[0], Math.min(CANVAS_FINE[1], real)));
        if (size <= painted * 1.05) {
            return;
        }
        painted = size;
        const fine = await loadTexture(ctx, FINE_MAP) || await loadTexture(ctx, MAP);
        const wanted = () => open && painted === size;
        if (wanted()) {
            await paintSlowly(disc.canvas, size, view, fine, wanted);
        }
    }

    const follow = new ResizeObserver((entries) => {
        const real = Math.round(entries[0].contentRect.width);
        if (real > 0) {
            // Pas pendant la notification elle-meme : certains navigateurs y
            // voient une boucle.
            window.requestAnimationFrame(() => {
                if (open) {
                    disc.resize(real);
                    paint();
                }
            });
        }
    });
    openLightbox({
        label: discLabel(ctx, view.date),
        cls: 'mo-full',
        opener,
        content: [
            h('div', { class: 'mo-full-disc' }, disc.stage),
            h('div', { class: 'mo-full-side' },
                h('p', { class: 'mo-full-title' }, t('mo.shownAt', { date: fmt.dateTime(view.date, tz) })),
                disc.kindsBar,
                disc.info,
                disc.listBox)
        ],
        onClose: () => {
            open = false;
            follow.disconnect();
            onClose();
        }
    });
    follow.observe(disc.stage);
}

// --- Rubrique ------------------------------------------------------------------

export async function render(root, ctx) {
    const { t, h, fmt, tz } = ctx;
    const texture = await loadTexture(ctx, MAP);
    // Lieux a montrer sur le disque : sans leur catalogue, il s'affiche sans eux.
    let places = [];
    try {
        places = (await ctx.catalog('moon')).places || [];
    } catch {
        // Catalogue absent : rien a faire.
    }
    if (!shownKinds) {
        shownKinds = readKinds();
    }

    // Vue affichee, et largeur du disque a l'ecran. Avant d'etre pose dans la
    // page, il n'en a pas : c'est celle du dernier affichage, ou une
    // estimation, corrigee des qu'elle est connue.
    let view = null;
    let width = discWidth || Math.min(DISC_MAX, window.innerWidth - 40);

    // Elements fixes : les boutons gardent ainsi le focus quand le disque et la
    // fiche sont recalcules.
    const disc = makeDisc(ctx, places, { width, onOpen: enlarge });
    const { canvas, stage } = disc;
    const expand = expandButton(enlarge);
    stage.appendChild(expand);
    const caption = h('p', { class: 'note mo-caption' });
    const shown = h('p', { class: 'mo-shown' });
    const facts = h('div', { class: 'mo-facts' });
    const stripBox = h('div', { class: 'mo-strip-box' });

    const button = (label, handler) => h('button', { type: 'button', class: 'tool mo-btn', on: { click: handler } }, label);
    const prev = button(t('mo.dayPrev'), () => choose(dayOffset - 1, atEvening));
    const today = button(t('mo.today'), () => choose(0, false));
    const next = button(t('mo.dayNext'), () => choose(dayOffset + 1, atEvening));
    const viewSky = button(t('mo.viewSky'), () => {
        orientation = 'sky';
        update();
    });
    const viewNorth = button(t('mo.viewNorth'), () => {
        orientation = 'north';
        update();
    });

    /**
     * Ouvre le plein ecran ; a son retour, le choix des lieux est repris. Si la
     * rubrique a ete redessinee entre-temps, ce disque n'y est plus : c'est elle
     * qui est refaite.
     */
    function enlarge() {
        openMoon(ctx, places, view, canvas, expand, () => (stage.isConnected ? disc.refresh() : ctx.rerender()));
    }

    /** Recalcule le disque et la fiche pour l'instant et les reglages courants. */
    function update() {
        const date = shownDate(ctx);
        view = moonView(ctx, date);
        paintDisc(canvas, view, texture);
        disc.show(view);

        let note = t('mo.northNote');
        if (orientation === 'sky') {
            note = view.zenithUp ? t('mo.skyNote', { site: ctx.place.name }) : t('mo.belowNote');
            if (view.rise) {
                note = t('mo.riseNote', { date: fmt.dateTime(view.rise, tz) });
            }
        }
        caption.textContent = texture ? note : `${note} ${t('mo.noTexture')}`;
        shown.textContent = t('mo.shownAt', { date: fmt.dateTime(date, tz) });
        today.setAttribute('aria-pressed', dayOffset === 0 && !atEvening ? 'true' : 'false');
        viewSky.setAttribute('aria-pressed', orientation === 'sky' ? 'true' : 'false');
        viewNorth.setAttribute('aria-pressed', orientation === 'north' ? 'true' : 'false');
        ctx.fill(facts, factsCard(ctx, view));
        // La frise est refaite pour marquer le soir affiche.
        ctx.fill(stripBox, eveningStrip(ctx, choose));
    }

    /**
     * Affiche un autre jour : 0 pour aujourd'hui, 3 pour dans trois jours. Avec
     * evening, ce jour est montre a 21 h, comme l'annonce la frise.
     */
    function choose(offset, evening) {
        atEvening = evening;
        dayOffset = Math.max(-3660, Math.min(3660, offset));
        update();
    }

    root.appendChild(h('div', { class: 'card mo-controls' },
        h('div', { class: 'mo-group', role: 'group', 'aria-label': t('mo.dateGroup') }, prev, today, next),
        shown,
        h('div', { class: 'mo-group', role: 'group', 'aria-label': t('mo.viewGroup') }, viewSky, viewNorth)));
    root.appendChild(h('div', { class: 'grid-2' },
        ctx.card(t('mo.disc'),
            disc.kindsBar,
            stage,
            caption,
            disc.info,
            disc.listBox),
        facts));
    root.appendChild(h('div', { class: 'grid-2' },
        phasesCard(ctx),
        ctx.card(t('mo.apsides'),
            apsidesRows(ctx),
            h('h3', null, t('mo.strip')),
            h('p', { class: 'note mo-strip-note' }, t('mo.stripNote', { site: ctx.place.name })),
            stripBox)));
    update();

    // Les noms gardent leur taille a l'ecran : ils sont replaces des que la
    // largeur du disque est connue, puis a chaque changement. Le suivi commence
    // une fois la rubrique dans la page ; si elle a deja ete remplacee par une
    // autre, il n'y a rien a suivre.
    window.requestAnimationFrame(() => {
        if (!stage.isConnected) {
            return;
        }
        dispose();
        watcher = new ResizeObserver((entries) => {
            const real = Math.round(entries[0].contentRect.width);
            if (real > 0 && Math.abs(real - width) > 4) {
                width = real;
                discWidth = real;
                // Pas pendant la notification elle-meme : certains navigateurs y
                // voient une boucle.
                window.requestAnimationFrame(() => disc.resize(real));
            }
        });
        watcher.observe(stage);
    });
}

/** Arrete de suivre la largeur du disque quand la rubrique se ferme. */
export function dispose() {
    if (watcher) {
        watcher.disconnect();
        watcher = null;
    }
}
