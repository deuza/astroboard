// =============================================================================
// Astro 1.0.0 - rubrique "Lune"
//
//   - visuel 4 : le disque du jour, avec sa phase, son terminateur et sa
//     libration, tel qu'on le voit depuis le site
//   - la fiche de la Lune a l'instant affiche : phase, age, distance, hauteur,
//     lever, culmination et coucher du jour
//   - les prochaines phases, le prochain perigee et le prochain apogee
//   - une frise des trente prochains soirs
//
// Le disque est dessine point par point sur un <canvas> : la carte de la Lune
// (img/moon.jpg, projection equirectangulaire, longitude 0 au centre de
// l'image, est a droite, nord en haut) est projetee sur l'hemisphere tourne
// vers l'observateur, puis eclairee d'apres la direction du Soleil. Toutes les
// positions viennent d'Astronomy Engine : aucune formule de phase ni de lever
// n'est ecrite ici, seulement de la geometrie de projection.
// =============================================================================

/* global Astronomy */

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
        'mo.names': 'Noms des formations',
        'mo.disc': 'Disque de la Lune',
        'mo.discLabel': 'La Lune vue depuis {site} : {phase}, éclairée à {pct}',
        'mo.skyNote': 'Zénith en haut : la Lune telle que vous la voyez depuis {site}.',
        'mo.northNote': 'Nord céleste en haut, est à gauche.',
        'mo.belowNote': 'La Lune est sous l’horizon à cet instant : elle est montrée nord céleste en haut.',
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
        'mo.noneThatDay': 'aucun ce jour-là',
        'mo.libration': 'Libration',
        'mo.libLon': 'En longitude',
        'mo.libLat': 'En latitude',
        'mo.libEast': 'Le bord de la mer des Crises (est lunaire) est tourné vers la Terre.',
        'mo.libWest': 'Le bord de Grimaldi (ouest lunaire) est tourné vers la Terre.',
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
        'mo.stripCell': '{day} : {phase}, éclairée à {pct}',
        'mo.computed': 'Calculé dans votre navigateur avec Astronomy Engine.',
        'mo.mapCredit': 'Carte de la Lune : NASA, CGI Moon Kit.',
        'mo.featuresTitle': 'Formations repérées',
        'mo.f.crisium': 'Mer des Crises',
        'mo.f.fecunditatis': 'Mer de la Fécondité',
        'mo.f.tranquillitatis': 'Mer de la Tranquillité',
        'mo.f.serenitatis': 'Mer de la Sérénité',
        'mo.f.imbrium': 'Mer des Pluies',
        'mo.f.procellarum': 'Océan des Tempêtes',
        'mo.f.nubium': 'Mer des Nuées',
        'mo.f.tycho': 'Tycho',
        'mo.f.copernicus': 'Copernic',
        'mo.f.plato': 'Platon',
        'mo.f.aristarchus': 'Aristarque',
        'mo.f.grimaldi': 'Grimaldi'
    },
    en: {
        'mo.dayPrev': '- 1 day',
        'mo.dayNext': '+ 1 day',
        'mo.today': 'Today',
        'mo.dateGroup': 'Displayed date',
        'mo.viewGroup': 'Disc orientation',
        'mo.shownAt': 'Moon on {date}',
        'mo.viewSky': 'As seen in the sky',
        'mo.viewNorth': 'Celestial north up',
        'mo.names': 'Feature names',
        'mo.disc': 'Disc of the Moon',
        'mo.discLabel': 'The Moon seen from {site}: {phase}, {pct} lit',
        'mo.skyNote': 'Zenith up: the Moon as you see it from {site}.',
        'mo.northNote': 'Celestial north up, east to the left.',
        'mo.belowNote': 'The Moon is below the horizon at this time: it is shown with celestial north up.',
        'mo.zenith': 'zenith',
        'mo.north': 'N',
        'mo.east': 'E',
        'mo.west': 'W',
        'mo.noTexture': 'Moon map unavailable: only the phase is drawn.',
        'mo.facts': 'The Moon at this time',
        'mo.phase': 'Phase',
        'mo.lit': 'Illuminated fraction',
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
        'mo.noneThatDay': 'none on that day',
        'mo.libration': 'Libration',
        'mo.libLon': 'In longitude',
        'mo.libLat': 'In latitude',
        'mo.libEast': 'The Mare Crisium limb (lunar east) is turned toward Earth.',
        'mo.libWest': 'The Grimaldi limb (lunar west) is turned toward Earth.',
        'mo.libNorth': 'The north pole of the Moon is tipped toward Earth.',
        'mo.libSouth': 'The south pole of the Moon is tipped toward Earth.',
        'mo.libNote': 'Geocentric values. The drawing also accounts for the position of the site.',
        'mo.next': 'Upcoming phases',
        'mo.apsides': 'Perigee and apogee',
        'mo.perigee': 'Next perigee',
        'mo.apogee': 'Next apogee',
        'mo.apsisValue': '{date}, at {dist}',
        'mo.strip': 'The next 30 evenings',
        'mo.stripNote': 'Phase at 9 PM, {site} time. Tap an evening to display it.',
        'mo.stripCell': '{day}: {phase}, {pct} lit',
        'mo.computed': 'Computed in your browser with Astronomy Engine.',
        'mo.mapCredit': 'Moon map: NASA, CGI Moon Kit.',
        'mo.featuresTitle': 'Marked features',
        'mo.f.crisium': 'Mare Crisium',
        'mo.f.fecunditatis': 'Mare Fecunditatis',
        'mo.f.tranquillitatis': 'Mare Tranquillitatis',
        'mo.f.serenitatis': 'Mare Serenitatis',
        'mo.f.imbrium': 'Mare Imbrium',
        'mo.f.procellarum': 'Oceanus Procellarum',
        'mo.f.nubium': 'Mare Nubium',
        'mo.f.tycho': 'Tycho',
        'mo.f.copernicus': 'Copernicus',
        'mo.f.plato': 'Plato',
        'mo.f.aristarchus': 'Aristarchus',
        'mo.f.grimaldi': 'Grimaldi'
    }
};

// --- Etat de l'interface -----------------------------------------------------
// Garde entre deux affichages : la rubrique est redessinee toutes les cinq
// minutes, a chaque changement de langue ou de site.

let dayOffset = 0;          // jours ajoutes a aujourd'hui
let atEvening = false;      // vrai : le jour choisi est montre a 21 h
let orientation = 'sky';    // "sky" (zenith en haut) ou "north"
let showNames = false;      // reperes des formations
let stripScroll = 0;        // position de defilement de la frise des soirs
let texturePromise = null;  // carte de la Lune, lue une seule fois

const DAY_MS = 86400000;
const RAD = Math.PI / 180;

// Taille du canvas en pixels. Le dessin est carre ; le disque en occupe la
// partie centrale et laisse une marge aux reperes du pourtour.
const CANVAS_PX = 560;
const BOX = 240;            // cote du repere SVG pose sur le canvas
const DISC_R = 100;         // rayon du disque dans ce repere

// Lumiere cendree : part de la clarte gardee du cote nuit, pour que le disque
// entier reste devinable.
const EARTHSHINE = 0.13;

// Formations reperables aux jumelles, par leurs coordonnees selenographiques
// (latitude nord, longitude est, en degres).
const FEATURES = [
    { key: 'crisium', lat: 17.0, lon: 59.1 },
    { key: 'fecunditatis', lat: -7.8, lon: 51.3 },
    { key: 'tranquillitatis', lat: 8.5, lon: 31.4 },
    { key: 'serenitatis', lat: 28.0, lon: 17.5 },
    { key: 'imbrium', lat: 32.8, lon: -15.6 },
    { key: 'procellarum', lat: 18.4, lon: -57.4 },
    { key: 'nubium', lat: -21.3, lon: -16.6 },
    { key: 'tycho', lat: -43.3, lon: -11.4 },
    { key: 'copernicus', lat: 9.6, lon: -20.1 },
    { key: 'plato', lat: 51.6, lon: -9.4 },
    { key: 'aristarchus', lat: 23.7, lon: -47.4 },
    { key: 'grimaldi', lat: -5.2, lon: -68.6 }
];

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
 * Lit img/moon.jpg une fois et en garde les pixels. Rend null si l'image est
 * absente : le disque est alors dessine en gris uni, avec sa phase.
 */
function loadTexture(ctx) {
    if (!texturePromise) {
        texturePromise = new Promise((resolve) => {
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
                    resolve({ width, height, data: pen.getImageData(0, 0, width, height).data });
                } catch {
                    resolve(null);
                }
            };
            image.onerror = () => resolve(null);
            image.src = `img/moon.jpg?v=${ctx.version}`;
        });
    }
    return texturePromise;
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
    const zenithUp = orientation === 'sky' && hor.alt > 0;
    const zenith = rotate(Astronomy.Rotation_HOR_EQJ(time, ctx.observer), [0, 0, 1], time);
    const north = rotate(Astronomy.Rotation_EQD_EQJ(time), [0, 0, 1], time);
    const wanted = zenithUp ? zenith : north;
    const up = unit(sub(wanted, scale(toMoon, dot(wanted, toMoon))));
    const right = cross(toMoon, up);

    // Direction du nord celeste sur l'ecran, pour le repere du pourtour.
    const northAngle = Math.atan2(dot(north, right), dot(north, up));

    return {
        date,
        lib,
        hor,
        zenithUp,
        northAngle,
        right: toGlobe(right),
        up: toGlobe(up),
        eye: toGlobe(scale(toMoon, -1)),
        sun: toGlobe(unit(sub(sun, moon)))
    };
}

/** Position a l'ecran d'un point du globe : x a droite, y en haut, z vers l'oeil. */
function project(view, lat, lon) {
    const p = [
        Math.cos(lat * RAD) * Math.cos(lon * RAD),
        Math.cos(lat * RAD) * Math.sin(lon * RAD),
        Math.sin(lat * RAD)
    ];
    return { x: dot(p, view.right), y: dot(p, view.up), z: dot(p, view.eye) };
}

// --- Dessin du disque ----------------------------------------------------------

/**
 * Peint le disque. Pour chaque pixel : le point du globe vise, sa teinte lue
 * dans la carte (interpolation entre les quatre pixels voisins), puis son
 * eclairement. Le sol lunaire renvoie la lumiere presque uniformement : le
 * disque est donc eclaire a plat, avec une transition douce au terminateur.
 */
function paintDisc(canvas, view, texture) {
    const pen = canvas.getContext('2d');
    if (!pen) {
        return;
    }
    const size = canvas.width;
    const image = pen.createImageData(size, size);
    const out = image.data;
    const half = size / 2;
    const radius = half - 1.5;
    const [rx, ry, rz] = view.right;
    const [ux, uy, uz] = view.up;
    const [ex, ey, ez] = view.eye;
    const [sx, sy, sz] = view.sun;
    const tw = texture ? texture.width : 0;
    const th = texture ? texture.height : 0;
    const src = texture ? texture.data : null;

    for (let row = 0; row < size; row += 1) {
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
                const fx = (lon / Math.PI + 1) / 2 * tw - 0.5;
                const fy = Math.max(0, Math.min(th - 1, (0.5 - lat / Math.PI) * th - 0.5));
                const ix = Math.floor(fx);
                const iy = Math.floor(fy);
                const wx = fx - ix;
                const wy = fy - iy;
                const xa = ((ix % tw) + tw) % tw;
                const xb = (xa + 1) % tw;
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
    pen.putImageData(image, 0, 0);
}

/** Reperes poses sur le disque : contour, nord, zenith, formations. */
function overlay(ctx, view) {
    const { t, s, px } = ctx;
    const mid = BOX / 2;
    const svg = ctx.svgRoot(BOX, BOX, '', { class: 'mo-overlay', 'aria-hidden': 'true', role: null, 'aria-label': null });
    svg.appendChild(s('circle', { class: 'mo-rim', cx: mid, cy: mid, r: DISC_R }));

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
            x: px(mid + sin * (DISC_R + 13)), y: px(mid - cos * (DISC_R + 13) + 3.5),
            'text-anchor': 'middle'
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

    const seen = [];
    if (showNames) {
        FEATURES.forEach((feature, index) => {
            const p = project(view, feature.lat, feature.lon);
            // Trop pres du bord, une formation est ecrasee par la perspective.
            if (p.z < 0.2) {
                return;
            }
            const cx = px(mid + p.x * DISC_R);
            const cy = px(mid - p.y * DISC_R);
            svg.appendChild(s('circle', { class: 'mo-pin', cx, cy, r: 6.2 }));
            svg.appendChild(s('text', { class: 'mo-pin-text', x: cx, y: px(cy + 2.9), 'text-anchor': 'middle' }, String(index + 1)));
            seen.push({ number: index + 1, key: feature.key });
        });
    }
    return { svg, seen };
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
        list.push({ quarter: quarter.quarter, time: quarter.time.date });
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
        kv(t('common.rise'), events.rise ? fmt.time(events.rise, tz) : none),
        kv(t('common.transit'), events.transit
            ? t('mo.transitValue', { time: fmt.time(events.transit.time, tz), alt: fmt.deg(events.transit.alt) })
            : none),
        kv(t('common.set'), events.set ? fmt.time(events.set, tz) : none),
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
            h('span', { class: 'mo-next-date' }, `${fmt.day(q.time, tz)}, ${fmt.time(q.time, tz)}`))));
    return ctx.card(t('mo.next'), h('ul', { class: 'mo-next' }, items));
}

/** Lignes du prochain perigee et du prochain apogee. */
function apsidesRows(ctx) {
    const { t, fmt, tz, kv } = ctx;
    const apsides = nextApsides(ctx.now());
    const text = (apsis) => (apsis
        ? t('mo.apsisValue', { date: fmt.dateTime(apsis.time, tz), dist: fmt.distKm(apsis.km) })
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

// --- Rubrique ------------------------------------------------------------------

export async function render(root, ctx) {
    const { t, h, fmt, tz } = ctx;
    const texture = await loadTexture(ctx);

    // Elements fixes : les boutons gardent ainsi le focus quand le disque et la
    // fiche sont recalcules.
    const canvas = h('canvas', { class: 'mo-canvas', width: CANVAS_PX, height: CANVAS_PX, role: 'img' });
    const layer = h('div', { class: 'mo-layer' });
    const caption = h('p', { class: 'note mo-caption' });
    const legend = h('ol', { class: 'mo-features' });
    const legendBox = h('div', { class: 'mo-features-box' },
        h('h3', null, t('mo.featuresTitle')), legend);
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
    const names = button(t('mo.names'), () => {
        showNames = !showNames;
        update();
    });

    /** Recalcule le disque et la fiche pour l'instant et les reglages courants. */
    function update() {
        const date = shownDate(ctx);
        const view = moonView(ctx, date);
        const fraction = Astronomy.Illumination('Moon', date).phase_fraction;
        paintDisc(canvas, view, texture);
        canvas.setAttribute('aria-label', t('mo.discLabel', {
            site: ctx.place.name,
            phase: t(ctx.sky.moonPhaseKey(Astronomy.MoonPhase(date))),
            pct: fmt.percent(fraction * 100)
        }));
        const marks = overlay(ctx, view);
        ctx.fill(layer, marks.svg);
        ctx.fill(legend, marks.seen.map((item) => h('li', { value: item.number }, t(`mo.f.${item.key}`))));
        legendBox.hidden = marks.seen.length === 0;

        let note = t('mo.northNote');
        if (orientation === 'sky') {
            note = view.zenithUp ? t('mo.skyNote', { site: ctx.place.name }) : t('mo.belowNote');
        }
        caption.textContent = texture ? note : `${note} ${t('mo.noTexture')}`;
        shown.textContent = t('mo.shownAt', { date: fmt.dateTime(date, tz) });
        today.setAttribute('aria-pressed', dayOffset === 0 && !atEvening ? 'true' : 'false');
        viewSky.setAttribute('aria-pressed', orientation === 'sky' ? 'true' : 'false');
        viewNorth.setAttribute('aria-pressed', orientation === 'north' ? 'true' : 'false');
        names.setAttribute('aria-pressed', showNames ? 'true' : 'false');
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
        h('div', { class: 'mo-group', role: 'group', 'aria-label': t('mo.viewGroup') }, viewSky, viewNorth, names)));
    root.appendChild(h('div', { class: 'grid-2' },
        ctx.card(t('mo.disc'),
            h('div', { class: 'mo-disc photo' }, canvas, layer),
            caption,
            legendBox,
            h('p', { class: 'note' }, texture ? `${t('mo.computed')} ${t('mo.mapCredit')}` : t('mo.computed'))),
        facts));
    root.appendChild(h('div', { class: 'grid-2' },
        phasesCard(ctx),
        ctx.card(t('mo.apsides'),
            apsidesRows(ctx),
            h('h3', null, t('mo.strip')),
            h('p', { class: 'note mo-strip-note' }, t('mo.stripNote', { site: ctx.place.name })),
            stripBox)));
    update();
}
