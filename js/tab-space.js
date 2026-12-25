// =============================================================================
// Astro Board - rubrique "Espace"
//
//   - visuel 11 : l'ovale des aurores sur une carte polaire, avec la position
//     du site
//   - l'indice Kp, observe puis prevu, par tranches de trois heures
//   - visuel 12 : les geocroiseurs de la semaine, places a l'echelle des
//     distances Terre-Lune
//   - visuel 13 : le Soleil du jour
//   - la Terre entiere vue de l'espace, en photos ou en 3D, avec les sites
//     (js/earth.js)
//
// Toutes ces donnees sont rapatriees par le script de collecte. La rubrique
// se contente de les dessiner : elle n'ajoute aucune interpretation au-dela
// de ce que publient la NOAA et la NASA, et le dit quand une valeur est une
// estimation.
// =============================================================================

import { earthCard, restEarth } from './earth.js?v=1.0.0-12';
import { openPhotos, photoButton, zoomable } from './lightbox.js?v=1.0.0-12';

export const css = 'css/tab-space.css';

export const strings = {
    fr: {
        'sp.aurora': 'Ovale des aurores',
        'sp.auroraTitle': 'Carte polaire de l’ovale des aurores, hémisphère {hemi}, avec la position du site {site}',
        'sp.north': 'nord',
        'sp.south': 'sud',
        'sp.auroraWhat': 'Probabilité de voir une aurore, calculée par un modèle.',
        'sp.auroraTimes': 'Observation du {obs}, prévision valable à {valid}.',
        'sp.auroraHere': 'Au point de grille le plus proche du site',
        'sp.auroraMax': 'Valeur maximale de l’hémisphère',
        'sp.auroraNear': 'Point le plus proche atteignant {limit}',
        'sp.auroraNearValue': 'à {dist}, direction {dir}',
        'sp.auroraNearHere': 'le site y est',
        'sp.auroraNearNone': 'aucun',
        'sp.auroraOrientNorth': 'Le pôle Nord est au centre et le site en bas : depuis le site, le nord est vers le haut du dessin. Cercles : parallèles tous les 10°.',
        'sp.auroraOrientSouth': 'Le pôle Sud est au centre et le site en bas : depuis le site, le sud est vers le haut du dessin. Cercles : parallèles tous les 10°.',
        'sp.auroraNoHemi': 'Ovale non collecté pour l’hémisphère de ce site.',
        'sp.pctRange': '{min} à {max} %',
        'sp.pctMore': '{min} % et plus',
        'sp.kp': 'Indice Kp',
        'sp.kpNow': 'Dernière valeur observée',
        'sp.kpSlot': 'tranche du {day}, de {start} à {end}',
        'sp.kpQuiet': 'calme',
        'sp.kpUnsettled': 'agité',
        'sp.kpStorm': 'tempête géomagnétique {scale}',
        'sp.kpMax': 'Maximum prévu',
        'sp.kpMaxValue': 'Kp {kp}, {level}',
        'sp.kpMaxWhen': '{day}, de {start} à {end}',
        'sp.kpTitle': 'Indice Kp par tranches de 3 heures, observé puis prévu, heure locale ({site})',
        'sp.kpObserved': 'plein : observé',
        'sp.kpPredicted': 'hachuré : estimé ou prévu',
        'sp.kpThreshold': 'trait horizontal : Kp 5, seuil de tempête G1',
        'sp.kpNowLine': 'trait vertical : maintenant',
        'sp.kpWhat': 'Le Kp mesure l’agitation du champ magnétique terrestre, de 0 à 9, par tranches de 3 heures. Plus il est élevé, plus l’ovale des aurores s’étend vers les latitudes moyennes.',
        'sp.kpNone': 'Aucune valeur exploitable.',
        'sp.neo': 'Géocroiseurs de la semaine',
        'sp.neoTitle': 'Distance de passage des géocroiseurs les plus proches, en distances lunaires, sur une échelle logarithmique',
        'sp.neoScale': 'Échelle logarithmique : chaque graduation vaut dix fois la précédente. 1 DL (distance lunaire) = {moon}.',
        'sp.neoShown': 'Dessin : les {n} passages les plus proches sur {total}. Tous sont dans le tableau.',
        'sp.neoNone': 'Aucun passage annoncé sur la période.',
        'sp.neoAll': 'Afficher les {n} passages',
        'sp.neoLess': 'Réduire la liste',
        'sp.earth': 'Terre',
        'sp.moon': 'Lune',
        'sp.ld': '{n} DL',
        'sp.bigDist': '{n} millions de km',
        'sp.neoWhen': 'Passage au plus près',
        'sp.neoName': 'Nom',
        'sp.neoDist': 'Distance',
        'sp.neoSize': 'Diamètre',
        'sp.neoSpeed': 'Vitesse',
        'sp.neoH': 'H',
        'sp.neoV': 'V estimée',
        'sp.range': '{min} à {max}',
        'sp.neoHaz': 'potentiellement dangereux',
        'sp.neoHazShape': 'losange : objet classé potentiellement dangereux',
        'sp.neoRoundShape': 'rond : autre objet',
        'sp.neoSizeLegend': 'taille de la marque : diamètre estimé',
        'sp.sizeLt': 'moins de {max}',
        'sp.sizeBetween': '{min} à {max}',
        'sp.sizeGt': 'plus de {min}',
        'sp.neoHazNote': '"Potentiellement dangereux" décrit l’objet, pas son passage de cette semaine : il mesure environ 140 m ou plus, et son orbite s’approche à moins de 7,5 millions de km de celle de la Terre, environ 20 fois la distance de la Lune. Ce n’est pas une alerte de collision. L’astéroïde qui a fait disparaître les dinosaures mesurait une dizaine de kilomètres.',
        'sp.neoVNote': 'Diamètre : fourchette estimée à partir de l’éclat. H : magnitude absolue. V estimée : magnitude apparente au plus près, par V = H + 5 log10(r x Δ) avec r = 1 UA. Estimation optimiste, phase ignorée.',
        'sp.sun': 'Soleil du jour',
        'sp.sunAlt': 'Disque du Soleil en lumière visible, photographié depuis l’espace',
        'sp.sunWhat': 'Le Soleil en lumière visible, photographié depuis l’espace. Les points sombres sont des taches solaires, régions plus froides où le champ magnétique est intense.',
        'sp.sunWarn': 'Ne regardez jamais le Soleil sans filtre solaire adapté, ni à l’œil nu ni dans un instrument.',
        'ea.title': 'La Terre vue de l’espace',
        'ea.alt': 'La Terre entière, photographiée depuis l’espace',
        'ea.slider': 'Heure de la photo : faire tourner la Terre',
        'ea.when': '{date}, heure locale ({site})',
        'ea.seen': 'Sur cette face : {names}',
        'ea.unseen': 'Aucun de vos lieux sur cette face.',
        'ea.viewGroup': 'Vue de la Terre',
        'ea.viewPhotos': 'Photos',
        'ea.view3d': 'En 3D',
        'ea.label3d': 'La Terre en 3D, faite des photos d’une même journée, avec le jour et la nuit, vos lieux et les satellites',
        'ea.timeGroup': 'Heure affichée',
        'ea.back': '- 1 h',
        'ea.now': 'Maintenant',
        'ea.fwd': '+ 1 h',
        'ea.day': 'Soleil levé : {names}.',
        'ea.night': 'Soleil couché : {names}.',
        'ea.inShadow': '{name} (dans l’ombre)',
        'ea.wait': 'Assemblage des photos en cours.',
        'ea.what3d': 'Les photos d’une même journée, assemblées en un globe. Faites-le tourner au doigt ou à la souris ; le bouton de lecture fait défiler le temps. Au clavier : les flèches le tournent, + et - changent sa taille, la touche Début le remet en place.',
        'ea.note3d': 'Le jour et la nuit suivent l’heure affichée. Les nuages, eux, datent du {date} : ces photos sont publiées avec deux ou trois jours de délai.',
        'ea.pole.north': 'En cette saison, les photos s’estompent vers le nord, puis s’arrêtent : une carte des lumières nocturnes prend le relais.',
        'ea.pole.south': 'En cette saison, les photos s’estompent vers le sud, puis s’arrêtent : une carte des lumières nocturnes prend le relais.',
        'ea.pole.both': 'Les photos s’estompent près des pôles : une carte des lumières nocturnes prend le relais.',
        'ea.noOrbit': 'Orbites introuvables : les satellites ne sont pas montrés.',
        'ea.tooHigh': 'Les satellites suivis volent trop haut pour tenir dans ce dessin.',
        'ea.oldOrbit': 'Orbites vieilles de plus de 7 jours : la place des satellites est approximative.',
        'ea.what': 'Photographiée par un satellite posté à {dist} de nous, du côté du Soleil : il voit toujours la face éclairée.',
        'ea.turn': 'Faites glisser le curseur pour faire tourner la Terre.',
        'ea.note': 'Ces photos sont publiées avec deux ou trois jours de délai.'
    },
    en: {
        'sp.aurora': 'Auroral oval',
        'sp.auroraTitle': 'Polar map of the auroral oval, {hemi} hemisphere, with the position of {site}',
        'sp.north': 'northern',
        'sp.south': 'southern',
        'sp.auroraWhat': 'Probability of seeing an aurora, computed by a model.',
        'sp.auroraTimes': 'Observed on {obs}, forecast valid at {valid}.',
        'sp.auroraHere': 'At the grid point nearest to the site',
        'sp.auroraMax': 'Highest value in the hemisphere',
        'sp.auroraNear': 'Nearest point reaching {limit}',
        'sp.auroraNearValue': '{dist} away, to the {dir}',
        'sp.auroraNearHere': 'the site is inside',
        'sp.auroraNearNone': 'none',
        'sp.auroraOrientNorth': 'The North Pole is at the center and the site at the bottom: from the site, north is toward the top of the drawing. Circles: every 10° of latitude.',
        'sp.auroraOrientSouth': 'The South Pole is at the center and the site at the bottom: from the site, south is toward the top of the drawing. Circles: every 10° of latitude.',
        'sp.auroraNoHemi': 'Oval not collected for the hemisphere of this site.',
        'sp.pctRange': '{min} to {max}%',
        'sp.pctMore': '{min}% and above',
        'sp.kp': 'Kp index',
        'sp.kpNow': 'Latest observed value',
        'sp.kpSlot': '{day}, {start} to {end}',
        'sp.kpQuiet': 'quiet',
        'sp.kpUnsettled': 'unsettled',
        'sp.kpStorm': 'geomagnetic storm {scale}',
        'sp.kpMax': 'Forecast maximum',
        'sp.kpMaxValue': 'Kp {kp}, {level}',
        'sp.kpMaxWhen': '{day}, from {start} to {end}',
        'sp.kpTitle': 'Kp index in 3-hour periods, observed then forecast, {site} time',
        'sp.kpObserved': 'solid: observed',
        'sp.kpPredicted': 'hatched: estimated or forecast',
        'sp.kpThreshold': 'horizontal line: Kp 5, G1 storm threshold',
        'sp.kpNowLine': 'vertical line: now',
        'sp.kpWhat': 'Kp measures how disturbed the Earth’s magnetic field is, from 0 to 9, in 3-hour periods. The higher it is, the farther from the poles the auroral oval spreads.',
        'sp.kpNone': 'No usable value.',
        'sp.neo': 'Near-Earth objects this week',
        'sp.neoTitle': 'Miss distance of the closest near-Earth objects, in lunar distances, on a logarithmic scale',
        'sp.neoScale': 'Logarithmic scale: each tick is ten times the previous one. 1 LD (lunar distance) = {moon}.',
        'sp.neoShown': 'Drawing: the {n} closest approaches out of {total}. All are in the table.',
        'sp.neoNone': 'No close approach expected in this period.',
        'sp.neoAll': 'Show all {n} approaches',
        'sp.neoLess': 'Shorten the list',
        'sp.earth': 'Earth',
        'sp.moon': 'Moon',
        'sp.ld': '{n} LD',
        'sp.bigDist': '{n} million miles',
        'sp.neoWhen': 'Closest approach',
        'sp.neoName': 'Name',
        'sp.neoDist': 'Distance',
        'sp.neoSize': 'Diameter',
        'sp.neoSpeed': 'Speed',
        'sp.neoH': 'Absolute magnitude',
        'sp.neoV': 'Magnitude from Earth',
        'sp.range': '{min} to {max}',
        'sp.neoHaz': 'potentially hazardous',
        'sp.neoHazShape': 'diamond: object classified as potentially hazardous',
        'sp.neoRoundShape': 'circle: ordinary object',
        'sp.neoSizeLegend': 'mark size: estimated diameter',
        'sp.sizeLt': 'under {max}',
        'sp.sizeBetween': '{min} to {max}',
        'sp.sizeGt': 'over {min}',
        'sp.neoHazNote': '"Potentially hazardous" describes the object, not this week’s approach: it is about 460 ft wide or more, and its orbit comes within 4.6 million miles of Earth’s, about 20 times the distance to the Moon. It is not a collision warning. The asteroid that wiped out the dinosaurs was about 6 miles wide.',
        'sp.neoVNote': 'Diameter: range estimated from brightness. Absolute magnitude: how bright the object itself is. Magnitude from Earth: how bright it looks at closest approach, at best; the eye alone stops around 6, and higher numbers are fainter.',
        'sp.sun': 'Today’s Sun',
        'sp.sunAlt': 'The Sun’s disk in visible light, photographed from space',
        'sp.sunWhat': 'The Sun in visible light, photographed from space. The dark spots are sunspots, cooler regions where the magnetic field is intense.',
        'sp.sunWarn': 'Never look at the Sun without a proper solar filter, whether with the naked eye or through an instrument.',
        'ea.title': 'Earth from space',
        'ea.alt': 'The whole Earth, photographed from space',
        'ea.slider': 'Time of the photo: turn the Earth',
        'ea.when': '{date} ({site} time)',
        'ea.seen': 'On this side: {names}',
        'ea.unseen': 'None of your locations are on this side.',
        'ea.viewGroup': 'View of the Earth',
        'ea.viewPhotos': 'Photos',
        'ea.view3d': 'In 3D',
        'ea.label3d': 'The Earth in 3D, made from one day of photos, with day and night, your locations and the satellites',
        'ea.timeGroup': 'Displayed time',
        'ea.back': '- 1 h',
        'ea.now': 'Now',
        'ea.fwd': '+ 1 h',
        'ea.day': 'Sun up: {names}.',
        'ea.night': 'Sun down: {names}.',
        'ea.inShadow': '{name} (in shadow)',
        'ea.wait': 'Putting the photos together.',
        'ea.what3d': 'Photos taken over one day, put together into a globe. Turn it with your finger or the mouse; the play button runs time forward. With a keyboard: the arrow keys turn it, + and - change its size, Home puts it back.',
        'ea.note3d': 'Day and night follow the time shown. The clouds are from {date}: these photos are published two or three days after they are taken.',
        'ea.pole.north': 'At this time of year, the photos fade out toward the north: a map of night lights takes over.',
        'ea.pole.south': 'At this time of year, the photos fade out toward the south: a map of night lights takes over.',
        'ea.pole.both': 'The photos fade out near the poles: a map of night lights takes over.',
        'ea.noOrbit': 'Orbits not found: the satellites are not shown.',
        'ea.tooHigh': 'The tracked satellites fly too high to fit in this drawing.',
        'ea.oldOrbit': 'Orbits more than 7 days old: the satellites’ positions are approximate.',
        'ea.what': 'Photographed by a satellite stationed {dist} away in the direction of the Sun: it always sees the sunlit side.',
        'ea.turn': 'Move the slider to turn the Earth.',
        'ea.note': 'These photos are published with a two- or three-day delay.'
    }
};

const RAD = Math.PI / 180;

// Distance moyenne Terre-Lune, en km : c'est l'unite "distance lunaire".
const LUNAR_DISTANCE_KM = 384400;

// Classes de valeur de l'ovale (probabilite en %), de la plus faible a la
// plus forte. Chaque classe a sa teinte et sa ligne dans la legende.
const AURORA_STEPS = [1, 5, 10, 25, 50];

// Valeur a partir de laquelle on cherche le point de l'ovale le plus proche.
const AURORA_NEAR = 10;

// Nombre de passages de geocroiseurs dessines (les plus proches), et nombre
// de lignes du tableau tant que le visiteur ne demande pas toute la liste.
const NEO_ROWS = 15;
const NEO_TABLE_ROWS = 10;

// Classes de diametre des geocroiseurs, en metres, et rayon de leur marque.
const NEO_SIZES = [
    { max: 30, r: 2.6 },
    { max: 140, r: 3.8 },
    { max: 1000, r: 5 },
    { max: Infinity, r: 6.4 }
];

// Etat d'interface garde d'un affichage a l'autre : tableau complet ou non.
let neoAll = false;

function staleBlock(node, feed) {
    node.classList.toggle('is-stale-block', feed.stale === true);
    return node;
}

/** Repere du site : une croix dans un cercle, a dessiner dans un SVG. */
function siteMark(ctx, x, y) {
    const { s, px } = ctx;
    return s('g', { class: 'sp-site', transform: `translate(${px(x)} ${px(y)})` },
        s('circle', { r: 5 }),
        s('path', { d: 'M0 -9 V-5 M0 5 V9 M-9 0 H-5 M5 0 H9' }));
}

// --- Visuel 11 : ovale des aurores -----------------------------------------------

/** Cap initial, en degres, du grand cercle allant d'un point a un autre. */
function bearing(lat1, lon1, lat2, lon2) {
    const dl = (lon2 - lon1) * RAD;
    const y = Math.sin(dl) * Math.cos(lat2 * RAD);
    const x = Math.cos(lat1 * RAD) * Math.sin(lat2 * RAD) -
        Math.sin(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.cos(dl);
    return ((Math.atan2(y, x) / RAD) + 360) % 360;
}

function auroraStep(value) {
    let step = 0;
    for (let i = 0; i < AURORA_STEPS.length; i += 1) {
        if (value >= AURORA_STEPS[i]) {
            step = i;
        }
    }
    return step;
}

/**
 * Ce que l'ovale dit pour le site : la valeur au point de grille le plus
 * proche, et le point le plus proche ou la valeur atteint AURORA_NEAR.
 */
function auroraFacts(ctx, points) {
    const place = ctx.place;
    const gridLon = ((Math.round(place.lon) % 360) + 360) % 360;
    const gridLat = Math.round(place.lat);
    let here = 0;
    let near = null;
    for (const [lon, lat, value] of points) {
        if (lon === gridLon && lat === gridLat) {
            here = value;
        }
        if (value >= AURORA_NEAR) {
            const dist = ctx.sky.groundDistance(place.lat, place.lon, lat, lon);
            if (!near || dist < near.dist) {
                near = { dist, lat, lon };
            }
        }
    }
    if (near) {
        near.dir = bearing(place.lat, place.lon, near.lat, near.lon);
    }
    return { here, near };
}

function auroraMap(ctx, points, north, world) {
    const { s, px, fmt, t } = ctx;
    const place = ctx.place;
    const W = 360;
    const c = W / 2;
    const R = 164;
    // La carte descend assez bas pour montrer le site : jusqu'a 40 degres de
    // latitude au moins, plus bas pour un site plus proche de l'equateur.
    const edge = Math.max(0, Math.min(40, Math.floor((Math.abs(place.lat) - 8) / 10) * 10));
    // Projection azimutale equidistante centree sur le pole, tournee pour
    // que le meridien du site pointe vers le bas.
    const project = (lon, lat) => {
        const colat = 90 - (north ? lat : -lat);
        const r = (colat / (90 - edge)) * R;
        const a = (lon - place.lon) * RAD;
        return [c + (north ? 1 : -1) * r * Math.sin(a), c + r * Math.cos(a)];
    };
    const svg = ctx.svgRoot(W, W, t('sp.auroraTitle', {
        hemi: t(north ? 'sp.north' : 'sp.south'), site: place.name
    }), { class: 'chart' });
    svg.appendChild(s('defs', null, s('clipPath', { id: 'sp-aurora-clip' }, s('circle', { cx: c, cy: c, r: R }))));
    svg.appendChild(s('circle', { class: 'sp-sea', cx: c, cy: c, r: R }));
    const inside = svg.appendChild(s('g', { 'clip-path': 'url(#sp-aurora-clip)' }));

    // Terres. Un continent entierement de l'autre cote de la carte est
    // ecarte : sa projection se refermerait sur le pole.
    if (world && Array.isArray(world.land)) {
        let d = '';
        for (const polygon of world.land) {
            let best = -90;
            for (const [, lat] of polygon[0]) {
                best = Math.max(best, north ? lat : -lat);
            }
            if (best < edge - 5) {
                continue;
            }
            for (const ring of polygon) {
                for (let i = 0; i < ring.length; i += 1) {
                    const [x, y] = project(ring[i][0], ring[i][1]);
                    d += `${i === 0 ? 'M' : 'L'}${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
                }
                d += 'Z';
            }
        }
        inside.appendChild(s('path', { class: 'sp-land', d, 'fill-rule': 'evenodd' }));
    }

    // Ovale : chaque point de la grille vaut pour une case d'un degre de cote.
    // Sur un meme parallele, les cases voisines de meme classe sont reunies
    // en une seule bande, ce qui allege beaucoup le dessin.
    const bands = new Map();
    for (const [lon, lat, value] of points) {
        const abs = north ? lat : -lat;
        if (abs < edge || !(value >= AURORA_STEPS[0]) || lon < 0 || lon > 359) {
            continue;
        }
        if (!bands.has(lat)) {
            bands.set(lat, new Array(360).fill(-1));
        }
        bands.get(lat)[Math.round(lon)] = auroraStep(value);
    }
    const cells = AURORA_STEPS.map(() => '');
    const corner = (lon, lat) => {
        const [x, y] = project(lon, lat);
        return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
    };
    for (const [lat, row] of bands) {
        const lo = north ? lat - 0.5 : lat + 0.5;
        const hi = north ? Math.min(90, lat + 0.5) : Math.max(-90, lat - 0.5);
        let from = 0;
        while (from < 360) {
            const step = row[from];
            let to = from;
            while (to + 1 < 360 && row[to + 1] === step) {
                to += 1;
            }
            if (step >= 0) {
                // Un bord de la bande dans un sens, l'autre bord au retour.
                let d = `M${corner(from - 0.5, lo)}`;
                for (let lon = from + 0.5; lon <= to + 0.5; lon += 1) {
                    d += `L${corner(lon, lo)}`;
                }
                for (let lon = to + 0.5; lon >= from - 0.5; lon -= 1) {
                    d += `L${corner(lon, hi)}`;
                }
                cells[step] += `${d}Z`;
            }
            from = to + 1;
        }
    }
    cells.forEach((d, step) => {
        if (d) {
            inside.appendChild(s('path', { class: `sp-aur sp-aur-${step + 1}`, d }));
        }
    });

    // Paralleles tous les dix degres, avec leur latitude.
    for (let lat = 80; lat > edge; lat -= 10) {
        const r = ((90 - lat) / (90 - edge)) * R;
        svg.appendChild(s('circle', { class: 'grid-line', cx: c, cy: c, r: px(r) }));
        svg.appendChild(s('text', {
            class: 'sp-parallel', x: px(c + r * Math.sin(40 * RAD) + 2), y: px(c - r * Math.cos(40 * RAD) - 2)
        }, fmt.deg(lat)));
    }
    svg.appendChild(s('circle', { class: 'axis', cx: c, cy: c, r: R }));
    svg.appendChild(s('path', { class: 'sp-pole', d: `M${c - 4} ${c}H${c + 4}M${c} ${c - 4}V${c + 4}` }));

    // Le site, sur son meridien, en bas du dessin.
    const [sx, sy] = project(place.lon, place.lat);
    svg.appendChild(siteMark(ctx, sx, sy));
    svg.appendChild(s('text', {
        class: 'label-strong sp-site-name', x: px(sx + 12), y: px(sy + 4)
    }, place.name));
    return svg;
}

function auroraLegend(ctx) {
    const { h, t, fmt } = ctx;
    const items = AURORA_STEPS.map((min, i) => {
        const next = AURORA_STEPS[i + 1];
        const label = next
            ? t('sp.pctRange', { min: fmt.int(min), max: fmt.int(next - 1) })
            : t('sp.pctMore', { min: fmt.int(min) });
        return h('li', null, h('span', { class: ['swatch', `sp-aur-${i + 1}`] }), label);
    });
    return h('ul', { class: 'legend' }, items);
}

function auroraCard(ctx, feed, world) {
    const { t, h, fmt, tz, card, kv, badge } = ctx;
    const title = [t('sp.aurora'), badge(feed)];
    if (feed.state !== 'ok') {
        return card(title, ctx.feedMessage(feed));
    }
    const north = ctx.place.lat >= 0;
    const half = feed.data[north ? 'north' : 'south'];
    if (!half || !Array.isArray(half.points)) {
        return card(title, ctx.empty(t('sp.auroraNoHemi')));
    }
    const points = half.points.filter((point) => Array.isArray(point) && point.every(fmt.known));
    const facts = auroraFacts(ctx, points);
    let nearText = t('sp.auroraNearNone');
    if (facts.here >= AURORA_NEAR) {
        nearText = t('sp.auroraNearHere');
    } else if (facts.near) {
        nearText = t('sp.auroraNearValue', {
            dist: fmt.distKm(facts.near.dist / 1000), dir: fmt.compass(facts.near.dir)
        });
    }
    const times = t('sp.auroraTimes', {
        obs: fmt.dateTime(feed.data.observed, tz), valid: fmt.time(feed.data.forecast, tz)
    });
    return staleBlock(card(title,
        h('p', { class: 'note' }, t('sp.auroraWhat'), ' ', times),
        h('div', { class: 'sp-aurora' },
            zoomable(auroraMap(ctx, points, north, world), 'sp-aurora', {
                title: t('sp.aurora'), note: times, cls: 'sp-aurora-zoom'
            }),
            h('div', { class: 'sp-aurora-side' },
                kv(t('sp.auroraHere'), fmt.percent(facts.here)),
                kv(t('sp.auroraMax'), fmt.percent(half.max)),
                kv(t('sp.auroraNear', { limit: fmt.percent(AURORA_NEAR) }), nearText),
                auroraLegend(ctx))),
        h('p', { class: 'note' }, t(north ? 'sp.auroraOrientNorth' : 'sp.auroraOrientSouth'))), feed);
}

// --- Indice Kp -------------------------------------------------------------------

/** Niveau en toutes lettres d'une valeur de Kp. */
function kpLevel(ctx, kp, scale) {
    const k = Math.round(kp);
    if (k >= 5) {
        return ctx.t('sp.kpStorm', { scale: scale || `G${Math.min(5, k - 4)}` });
    }
    return ctx.t(k >= 3 ? 'sp.kpUnsettled' : 'sp.kpQuiet');
}

/**
 * Tranches de trois heures a dessiner, dans l'ordre : les observations
 * priment sur le produit de prevision, qui fournit la suite.
 */
function kpBars(ctx, data) {
    const known = ctx.fmt.known;
    const bars = new Map();
    for (const entry of data.forecast || []) {
        if (known(entry.t) && known(entry.kp)) {
            bars.set(entry.t, {
                t: entry.t, kp: entry.kp, observed: entry.kind === 'observed', scale: entry.scale || null
            });
        }
    }
    for (const entry of data.observed || []) {
        if (known(entry.t) && known(entry.kp)) {
            const scale = bars.has(entry.t) ? bars.get(entry.t).scale : null;
            bars.set(entry.t, { t: entry.t, kp: entry.kp, observed: true, scale });
        }
    }
    return [...bars.values()].sort((a, b) => a.t - b.t);
}

function kpChart(ctx, bars) {
    const { s, px, t, fmt, tz } = ctx;
    const W = 340;
    const H = 178;
    const left = 22;
    const right = 4;
    const top = 12;
    const bottom = 30;
    const t0 = bars[0].t;
    // La borne ne sert qu'a une date abimee, qui ferait un graphique sans fin.
    const t1 = Math.min(bars[bars.length - 1].t, t0 + 15 * 86400) + 10800;
    const x = (at) => left + ((at - t0) / (t1 - t0)) * (W - left - right);
    const y = (kp) => top + (1 - Math.min(9, Math.max(0, kp)) / 9) * (H - top - bottom);
    const svg = ctx.svgRoot(W, H, t('sp.kpTitle', { site: ctx.place.name }), { class: 'chart' });
    // Hachures des valeurs estimees ou prevues : un motif, pas une couleur.
    svg.appendChild(s('defs', null, s('pattern', {
        id: 'sp-kp-hatch', width: 4, height: 4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)'
    }, s('rect', { class: 'sp-kp-hatch-back', width: 4, height: 4 }),
    s('line', { class: 'sp-kp-hatch-line', x1: 0, y1: 0, x2: 0, y2: 4 }))));

    for (const kp of [0, 3, 6, 9]) {
        svg.appendChild(s('line', { class: 'grid-line', x1: left, y1: px(y(kp)), x2: W - right, y2: px(y(kp)) }));
        svg.appendChild(s('text', { x: left - 4, y: px(y(kp) + 4), 'text-anchor': 'end' }, String(kp)));
    }

    // Jours, dans le fuseau du site : un trait a chaque minuit, le nom du
    // jour au milieu de sa portion.
    let dayStart = t0;
    let dayKey = null;
    const flush = (end) => {
        const room = x(end) - x(dayStart);
        if (dayKey === null || room < 34) {
            return;
        }
        // Le nom du jour est resserre s'il depasse la place de sa journee.
        const label = fmt.day(dayStart + 1800, tz);
        const fit = label.length * 5.6 > room - 4
            ? { textLength: px(room - 4), lengthAdjust: 'spacingAndGlyphs' }
            : null;
        svg.appendChild(s('text', {
            class: 'sp-kp-day-name', x: px((x(dayStart) + x(end)) / 2), y: H - 6, 'text-anchor': 'middle', ...fit
        }, label));
    };
    for (let at = t0; at < t1; at += 10800) {
        const parts = ctx.partsInZone(at, tz);
        const key = `${parts.month}-${parts.day}`;
        if (key !== dayKey) {
            flush(at);
            if (dayKey !== null) {
                svg.appendChild(s('line', { class: 'sp-kp-day', x1: px(x(at)), y1: top, x2: px(x(at)), y2: H - 2 }));
            }
            dayKey = key;
            dayStart = at;
        }
    }
    flush(t1);

    const width = Math.max(1, x(t0 + 10800) - x(t0) - 1);
    for (const bar of bars) {
        const high = y(bar.kp);
        svg.appendChild(s('rect', {
            class: ['sp-kp-bar', bar.observed ? 'is-observed' : 'is-predicted', Math.round(bar.kp) >= 5 ? 'is-storm' : null],
            // Le motif est designe par un attribut du dessin, pas par la
            // feuille de style : il se resout ainsi toujours dans la page.
            fill: bar.observed ? null : 'url(#sp-kp-hatch)',
            x: px(x(bar.t)), y: px(high), width: px(width), height: px(Math.max(1, y(0) - high))
        }));
        if (Math.round(bar.kp) >= 5) {
            svg.appendChild(s('text', {
                class: 'label-strong', x: px(x(bar.t) + width / 2), y: px(high - 3), 'text-anchor': 'middle'
            }, fmt.num(bar.kp, 0)));
        }
    }

    // Seuil de tempete et instant present.
    svg.appendChild(s('line', { class: 'sp-kp-threshold', x1: left, y1: px(y(5)), x2: W - right, y2: px(y(5)) }));
    svg.appendChild(s('text', { class: 'sp-kp-threshold-text', x: left - 4, y: px(y(5) + 4), 'text-anchor': 'end' }, '5'));
    const nowSec = ctx.nowSec();
    if (nowSec > t0 && nowSec < t1) {
        svg.appendChild(s('line', { class: 'now-line', x1: px(x(nowSec)), y1: top - 6, x2: px(x(nowSec)), y2: H - bottom + 6 }));
    }
    svg.appendChild(s('line', { class: 'axis', x1: left, y1: px(y(0)), x2: W - right, y2: px(y(0)) }));
    return svg;
}

function kpCard(ctx, feed) {
    const { t, h, fmt, tz, card, kv, badge } = ctx;
    const title = [t('sp.kp'), badge(feed)];
    if (feed.state !== 'ok') {
        return card(title, ctx.feedMessage(feed));
    }
    const nowSec = ctx.nowSec();
    const all = kpBars(ctx, feed.data);
    // Deux jours de recul, puis tout ce que la prevision annonce.
    const bars = all.filter((bar) => bar.t + 10800 > nowSec - 2 * 86400);
    if (bars.length === 0) {
        return card(title, ctx.empty(t('sp.kpNone')));
    }
    const past = all.filter((bar) => bar.observed && bar.t <= nowSec);
    const last = past.length > 0 ? past[past.length - 1] : null;
    let peak = null;
    for (const bar of bars) {
        if (!bar.observed && bar.t + 10800 > nowSec && (!peak || bar.kp > peak.kp)) {
            peak = bar;
        }
    }
    const slot = (bar) => ({
        day: fmt.day(bar.t, tz), start: fmt.time(bar.t, tz), end: fmt.time(bar.t + 10800, tz)
    });
    const legend = (cls, key) => h('li', null, h('span', { class: ['swatch', cls] }), t(key));
    return staleBlock(card(title,
        last ? h('div', { class: 'sp-kp-now' },
            h('p', { class: 'big' }, `Kp ${fmt.num(last.kp, 2)}`, h('small', null, ` ${kpLevel(ctx, last.kp, last.scale)}`)),
            h('p', { class: 'note' }, `${t('sp.kpNow')}, ${t('sp.kpSlot', slot(last))}`)) : null,
        zoomable(kpChart(ctx, bars), 'sp-kp', { title: t('sp.kpTitle', { site: ctx.place.name }), cls: 'sp-kp-zoom' }),
        h('ul', { class: 'legend' },
            legend('sp-kp-swatch-observed', 'sp.kpObserved'),
            legend('sp-kp-swatch-predicted', 'sp.kpPredicted'),
            h('li', null, t('sp.kpThreshold')),
            h('li', null, t('sp.kpNowLine'))),
        peak ? kv(t('sp.kpMax'),
            t('sp.kpMaxValue', { kp: fmt.num(peak.kp, 2), level: kpLevel(ctx, peak.kp, peak.scale) }),
            t('sp.kpMaxWhen', slot(peak))) : null,
        h('p', { class: 'note' }, t('sp.kpWhat'))), feed);
}

// --- Visuel 12 : geocroiseurs ----------------------------------------------------

function neoSizeClass(object) {
    const known = (value) => typeof value === 'number' && Number.isFinite(value);
    let size = null;
    if (known(object.d_min_m) && known(object.d_max_m)) {
        size = (object.d_min_m + object.d_max_m) / 2;
    } else if (known(object.d_max_m)) {
        size = object.d_max_m;
    } else if (known(object.d_min_m)) {
        size = object.d_min_m;
    }
    if (size === null) {
        return 0;
    }
    return NEO_SIZES.findIndex((entry) => size < entry.max);
}

/** Marque d'un geocroiseur : losange s'il est classe dangereux, rond sinon. */
function neoMark(ctx, x, y, r, hazardous) {
    const { s, px } = ctx;
    if (hazardous) {
        const k = r * 1.25;
        return s('path', {
            class: 'sp-neo-mark is-hazardous',
            d: `M${px(x)} ${px(y - k)}L${px(x + k)} ${px(y)}L${px(x)} ${px(y + k)}L${px(x - k)} ${px(y)}Z`
        });
    }
    return s('circle', { class: 'sp-neo-mark', cx: px(x), cy: px(y), r });
}

function ldText(ctx, ld) {
    return ctx.t('sp.ld', { n: ctx.fmt.num(ld, ld < 10 ? 2 : 1) });
}

/**
 * Nom court d'un objet pour le graphique : le numero de catalogue qui precede
 * une designation ou un nom propre est retire ("393569 2003 JC13" devient
 * "2003 JC13", "433 Eros (1898 DQ)" devient "Eros"). Le tableau, lui, donne le
 * nom complet.
 */
function shortNeoName(name) {
    const short = name.replace(/^\d+\s+(?=\d{4}\s[A-Z]{2}|[A-Z][a-z])/, '').replace(/\s*\([^)]*\)$/, '');
    return short.length > 14 ? `${short.slice(0, 13)}\u2026` : short || name;
}

function neoChart(ctx, objects) {
    const { s, px, t, fmt } = ctx;
    const rows = objects.slice().sort((a, b) => a.miss_ld - b.miss_ld).slice(0, NEO_ROWS);
    const W = 340;
    const rowH = 21;
    const top = 30;
    const H = top + rows.length * rowH + 8;
    const left = 112;
    const right = 44;
    // Echelle logarithmique. Elle part d'assez pres de la Terre pour montrer
    // la Lune (1 distance lunaire) et va un peu au-dela de l'objet le plus
    // lointain du dessin.
    const lo = Math.log10(Math.min(0.2, rows[0].miss_ld / 2));
    const hi = Math.log10(Math.max(10, rows[rows.length - 1].miss_ld * 1.2));
    const x = (ld) => left + ((Math.log10(ld) - lo) / (hi - lo)) * (W - left - right);
    const svg = ctx.svgRoot(W, H, t('sp.neoTitle'), { class: 'chart sp-neo-chart' });

    // Graduations : une par puissance de dix, la Lune a 1.
    for (let power = Math.ceil(lo); power <= Math.floor(hi); power += 1) {
        const ld = 10 ** power;
        svg.appendChild(s('line', {
            class: power === 0 ? 'sp-neo-moon' : 'grid-line', x1: px(x(ld)), y1: top - 6, x2: px(x(ld)), y2: H - 4
        }));
        svg.appendChild(s('text', {
            class: power === 0 ? 'label-strong' : null, x: px(x(ld)), y: top - 10, 'text-anchor': 'middle'
        }, power === 0 ? `${t('sp.moon')} 1` : fmt.num(ld, power < 0 ? -power : 0)));
    }
    svg.appendChild(s('text', { class: 'label-strong', x: left - 6, y: top - 10, 'text-anchor': 'end' }, t('sp.earth')));
    svg.appendChild(s('line', { class: 'axis', x1: left, y1: top - 6, x2: left, y2: H - 4 }));

    rows.forEach((object, i) => {
        const y = top + i * rowH + rowH / 2;
        const at = x(object.miss_ld);
        const name = shortNeoName(object.name);
        svg.appendChild(s('text', { class: 'sp-neo-name', x: left - 6, y: px(y + 4), 'text-anchor': 'end' }, name));
        svg.appendChild(s('line', { class: 'sp-neo-stem', x1: left, y1: px(y), x2: px(at), y2: px(y) }));
        svg.appendChild(neoMark(ctx, at, y, NEO_SIZES[neoSizeClass(object)].r, object.hazardous === true));
        svg.appendChild(s('text', { class: 'sp-neo-value', x: px(at + 9), y: px(y + 4) }, fmt.num(object.miss_ld, object.miss_ld < 10 ? 2 : 1)));
    });
    return svg;
}

function neoLegend(ctx) {
    const { h, t, fmt } = ctx;
    const icon = (r, hazardous) => {
        const svg = ctx.svgRoot(18, 18, '', { class: 'sp-neo-icon', 'aria-hidden': 'true', role: null, 'aria-label': null });
        svg.appendChild(neoMark(ctx, 9, 9, r, hazardous));
        return svg;
    };
    const edge = (m) => fmt.size(ctx.lang === 'en' ? Math.round(m * 0.328084) * 10 / 3.28084 : m);
    const sizes = NEO_SIZES.map((entry, i) => {
        let label;
        if (i === 0) {
            label = t('sp.sizeLt', { max: edge(entry.max) });
        } else if (entry.max === Infinity) {
            label = t('sp.sizeGt', { min: edge(NEO_SIZES[i - 1].max) });
        } else {
            label = t('sp.sizeBetween', { min: edge(NEO_SIZES[i - 1].max), max: edge(entry.max) });
        }
        return h('li', null, icon(entry.r, false), label);
    });
    return h('ul', { class: 'legend' },
        h('li', null, icon(3.8, false), t('sp.neoRoundShape')),
        h('li', null, icon(3.8, true), t('sp.neoHazShape')),
        h('li', null, t('sp.neoSizeLegend')),
        sizes);
}

function bigDistance(ctx, km) {
    const value = ctx.imperial ? km * 0.6213712 : km;
    if (value >= 1e6) {
        return ctx.t('sp.bigDist', { n: ctx.fmt.num(value / 1e6, 2) });
    }
    return ctx.fmt.distKm(km);
}

function neoTable(ctx, objects) {
    const { h, t, fmt, tz } = ctx;
    const known = fmt.known;
    const head = ['sp.neoWhen', 'sp.neoName', 'sp.neoDist', 'sp.neoSize', 'sp.neoSpeed', 'sp.neoH', 'sp.neoV'];
    // Chaque case porte le nom de sa colonne : sur un telephone, le tableau
    // se replie en fiches et ce nom s'affiche devant la valeur.
    const cell = (column, cls, ...content) => h('td', { class: cls, data: { label: t(head[column]) } },
        h('span', { class: 'sp-cell' }, content));
    const sorted = objects.slice().sort((a, b) => a.t - b.t);
    const shown = neoAll ? sorted : sorted.slice(0, NEO_TABLE_ROWS);
    const rows = shown.map((object) => {
        const estimate = known(object.h) && known(object.miss_au) && object.miss_au > 0
            ? object.h + 5 * Math.log10(object.miss_au)
            : null;
        const size = known(object.d_min_m) && known(object.d_max_m)
            ? t('sp.range', { min: fmt.size(object.d_min_m), max: fmt.size(object.d_max_m) })
            : fmt.size(object.d_max_m);
        return h('tr', null,
            cell(0, null, fmt.dateTime(object.t, tz)),
            cell(1, 'sp-neo-cell-name', object.name,
                object.hazardous === true ? h('span', { class: 'sp-neo-tag' }, t('sp.neoHaz')) : null),
            cell(2, null, ldText(ctx, object.miss_ld),
                h('span', { class: 'sp-sub' }, bigDistance(ctx, object.miss_km))),
            cell(3, null, size),
            cell(4, null, fmt.speedKms(object.v_kms)),
            cell(5, null, fmt.mag(object.h)),
            cell(6, null, fmt.mag(estimate)));
    });
    return h('div', { class: 'table-wrap' },
        h('table', { class: 'data sp-neo-table' },
            h('thead', null, h('tr', null, head.map((key) => h('th', { scope: 'col' }, t(key))))),
            h('tbody', null, rows)));
}

function neoCard(ctx, feed) {
    const { t, h, fmt, card, badge } = ctx;
    const title = [t('sp.neo'), badge(feed, t('feed.data'))];
    if (feed.state !== 'ok') {
        return card(title, ctx.feedMessage(feed));
    }
    const known = fmt.known;
    const objects = (feed.data.objects || []).filter((object) => object && typeof object.name === 'string' &&
        known(object.miss_ld) && object.miss_ld > 0 && known(object.t));
    if (objects.length === 0) {
        return card(title, ctx.empty(t('sp.neoNone')));
    }
    const more = objects.length > NEO_TABLE_ROWS
        ? h('button', {
            type: 'button',
            class: 'tool sp-more',
            data: { key: 'sp-more' },
            'aria-expanded': neoAll ? 'true' : 'false',
            on: {
                click: () => {
                    neoAll = !neoAll;
                    ctx.rerender();
                }
            }
        }, neoAll ? t('sp.neoLess') : t('sp.neoAll', { n: objects.length }))
        : null;
    return staleBlock(card(title,
        h('div', { class: 'sp-neo' },
            h('div', { class: 'sp-neo-plot' }, zoomable(neoChart(ctx, objects), 'sp-neo', {
                title: t('sp.neo'), note: t('sp.neoScale', { moon: fmt.distKm(LUNAR_DISTANCE_KM) })
            })),
            h('div', { class: 'sp-neo-side' },
                h('p', { class: 'note' }, t('sp.neoScale', { moon: fmt.distKm(LUNAR_DISTANCE_KM) })),
                objects.length > NEO_ROWS
                    ? h('p', { class: 'note' }, t('sp.neoShown', { n: NEO_ROWS, total: objects.length }))
                    : null,
                neoLegend(ctx),
                h('p', { class: 'note' }, t('sp.neoHazNote')))),
        neoTable(ctx, objects),
        more,
        h('p', { class: 'note' }, t('sp.neoVNote'))), feed);
}

// --- Visuel 13 : Soleil du jour --------------------------------------------------

function sunCard(ctx, feed) {
    const { t, h, card, badge } = ctx;
    const title = [t('sp.sun'), badge(feed)];
    if (feed.state !== 'ok' || typeof feed.data.file !== 'string') {
        return card(title, ctx.empty(t('feed.missing')));
    }
    const src = ctx.fileUrl('sun', feed.data.file, feed.fetched);
    const alt = t('sp.sunAlt');
    return staleBlock(card(title,
        h('div', { class: 'sp-sun' },
            photoButton({
                class: 'sp-sun-image', src, alt, width: feed.data.size || 512, height: feed.data.size || 512
            }, 'sp-sun', () => openPhotos([{
                src, alt, caption: [h('strong', null, t('sp.sun')), '\u00a0- ', t('sp.sunWhat')]
            }], { label: t('sp.sun') })),
            h('div', { class: 'sp-sun-text' },
                h('p', null, t('sp.sunWhat')),
                h('p', { class: 'sp-warning' }, ctx.levelShape('poor'), ' ', t('sp.sunWarn'))))), feed);
}

// --- Rubrique ----------------------------------------------------------------------

export async function render(root, ctx) {
    const [aurora, kp, neo, sun, earth, tle, places, world] = await Promise.all([
        ctx.feed('aurora'),
        ctx.feed('kp'),
        ctx.feed('neo'),
        ctx.feed('sun'),
        ctx.feed('earth'),
        ctx.feed('tle'),
        ctx.places(),
        ctx.catalog('world').catch(() => null)
    ]);
    // Une source eteinte dans la conf ne laisse aucun bloc.
    const block = (feed, build) => (feed.state === 'off' ? null : ctx.safe(build));
    const pair = [block(aurora, () => auroraCard(ctx, aurora, world)), block(kp, () => kpCard(ctx, kp))].filter(Boolean);
    if (pair.length > 0) {
        root.appendChild(ctx.h('div', { class: 'grid-2' }, pair));
    }
    const asteroids = block(neo, () => neoCard(ctx, neo));
    if (asteroids) {
        root.appendChild(asteroids);
    }
    const views = [block(sun, () => sunCard(ctx, sun)), block(earth, () => earthCard(ctx, earth, places, tle))].filter(Boolean);
    if (views.length > 0) {
        root.appendChild(ctx.h('div', { class: 'grid-2' }, views));
    }
}

/** La rubrique est quittee. */
export function dispose() {
    restEarth();
}
