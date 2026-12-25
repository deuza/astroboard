// =============================================================================
// Astro Board - rubrique "Nuages"
//
//   - visuel 9 : l'image satellite recente autour du lieu, infrarouge ou
//     couleurs, avec les cotes et le repere du site
//   - visuel 10 : la prevision de couverture nuageuse sur une grille de points
//     autour du lieu, heure par heure et etage par etage
//   - le rappel du METAR : nuages bas observes, visibilite
//
// L'image satellite est la reference de ce qui se passe maintenant. La grille
// est une prevision, et le METAR un garde-fou sur les nuages bas, le
// brouillard et la visibilite.
// =============================================================================

import { zoomable } from './lightbox.js?v=1.0.0-12';

export const css = 'css/tab-clouds.css';

export const strings = {
    fr: {
        'cl.imgTitle': 'Image satellite',
        'cl.kind': 'Type d’image',
        'cl.ir': 'Infrarouge',
        'cl.color': 'Couleurs',
        'cl.imgAlt': 'Image satellite ({kind}) autour du site {site}, nord en haut',
        'cl.imgTime': 'Image prise le {day} à {time}, heure locale ({site}).',
        'cl.imgFull.ir': 'Image satellite infrarouge',
        'cl.imgFull.color': 'Image satellite en couleurs',
        'cl.imgTaken': 'Prise le {day} à {time}, heure locale ({site}).',
        'cl.imgTimeUnknown': 'Heure de prise de vue inconnue.',
        'cl.extent': 'Étendue : {w} d’ouest en est, {h} du nord au sud. Nord en haut.',
        'cl.legIrGrey': 'Infrarouge : plus c’est clair, plus c’est froid, donc plus le sommet des nuages est haut. Un sol très froid ou enneigé paraît clair lui aussi.',
        'cl.legIrPalette': 'Infrarouge : en gris, plus c’est clair, plus c’est froid. Les couleurs marquent les sommets les plus froids, donc les nuages les plus hauts : du bleu au vert, puis au jaune et au rouge.',
        'cl.legColor': 'Couleurs : couleurs naturelles de jour. De nuit, les nuages hauts et moyens sont blanchâtres, le brouillard et les nuages bas bleutés ; les lumières des villes sont une carte ajoutée en fond, pas une vue en direct.',
        'cl.imgError': 'L’image n’a pas pu être affichée.',
        'cl.gridTitle': 'Prévision des nuages autour du lieu',
        'cl.layer': 'Étage de nuages',
        'cl.layer.cloud': 'Total',
        'cl.layer.cloud_low': 'Bas',
        'cl.layer.cloud_mid': 'Moyens',
        'cl.layer.cloud_high': 'Hauts',
        'cl.full.cloud': 'Couverture totale',
        'cl.full.cloud_low': 'Nuages bas',
        'cl.full.cloud_mid': 'Nuages moyens',
        'cl.full.cloud_high': 'Nuages hauts',
        'cl.gridFull': '{layer}, {when}. Chaque case : % du ciel couvert.',
        'cl.stripTitle': 'Frise des nuages autour du lieu',
        'cl.stripFull': '{layer}, heure par heure : moyenne de la grille et point du site. Plus la barre est haute, plus c’est couvert.',
        'cl.hour': 'Heure de la prévision',
        'cl.prev': '- 1 h',
        'cl.next': '+ 1 h',
        'cl.prevTitle': 'Une heure plus tôt',
        'cl.nextTitle': 'Une heure plus tard',
        'cl.nowBtn': 'Maintenant',
        'cl.when': '{day}, {time}',
        'cl.current': 'heure en cours',
        'cl.inHours': 'dans {n} h',
        'cl.hoursAgo': 'il y a {n} h',
        'cl.gridAlt': 'Couverture nuageuse prévue ({layer}) le {when} : grille de {cols} points sur {rows}, nord en haut, valeurs en % du ciel',
        'cl.gridMean': 'Moyenne de la grille',
        'cl.gridSite': 'Point du site',
        'cl.gridExtent': 'Grille de {cols} points sur {rows}, espacés de {step} environ : {w} d’ouest en est, {h} du nord au sud.',
        'cl.north': 'N',
        'cl.south': 'S',
        'cl.east': 'E',
        'cl.west': 'O',
        'cl.stripAlt': 'Couverture nuageuse heure par heure ({layer}) : moyenne de la grille et point du site. Appuyez pour choisir une heure.',
        'cl.rowGrid': 'Grille',
        'cl.rowSite': 'Site',
        'cl.rowNight': 'Nuit',
        'cl.legCell': 'chaque case : % du ciel couvert, plus la case est claire, plus c’est couvert',
        'cl.legSite': 'point le plus proche du site',
        'cl.legBars': 'frise : plus la barre est haute, plus c’est couvert',
        'cl.legNight': 'nuit utile (Soleil sous -6°)',
        'cl.legSelected': 'heure choisie',
        'cl.legNow': 'maintenant',
        'cl.airport': 'Vu depuis l’aéroport',
        'cl.station': '{name}, à {dist} du site',
        'cl.low': 'Nuages observés depuis le sol',
        'cl.lowNone': 'pas de nuage bas',
        'cl.lowNoneCode': 'pas de nuage bas ({code})',
        'cl.lowUnknown': 'non signalé',
        'cl.obscured': 'ciel invisible',
        'cl.obscuredAt': 'ciel invisible, visibilité verticale {height}',
        'cl.obscuredNote': 'Ciel invisible : le brouillard, la neige ou une forte pluie cachent le ciel à la station. Rien n’est observable tant que cela dure.',
        'cl.layerAt': '{cover} à {base}',
        'cl.cavok': 'CAVOK : rien n’est signalé sous 1 500 m environ. Ce n’est pas un ciel dégagé : les nuages plus hauts ne sont pas rapportés.',
        'cl.auto': 'Station automatique : elle ne voit qu’à sa verticale.',
        'cl.visibility': 'Visibilité',
        'cl.visPlus': '{value} ou plus',
        'cl.tempDew': 'Température et point de rosée',
        'cl.tempDewValue': '{temp} et {dew}',
        'cl.guard': 'La ligne codée (METAR) est le relevé de l’aéroport, traduit dessous : un garde-fou sur les nuages bas, le brouillard et la visibilité. L’image satellite reste la référence.',
        'cl.cover.FEW': 'quelques nuages (1 à 2/8 du ciel)',
        'cl.cover.SCT': 'nuages épars (3 à 4/8)',
        'cl.cover.BKN': 'très nuageux (5 à 7/8)',
        'cl.cover.OVC': 'couvert (8/8)',
        'cl.cover.other': 'nuages ({code})'
    },
    en: {
        'cl.imgTitle': 'Satellite image',
        'cl.kind': 'Image type',
        'cl.ir': 'Infrared',
        'cl.color': 'Color',
        'cl.imgAlt': 'Satellite image ({kind}) around {site}, north up',
        'cl.imgTime': 'Image taken on {day} at {time}, {site} time.',
        'cl.imgFull.ir': 'Infrared satellite image',
        'cl.imgFull.color': 'Color satellite image',
        'cl.imgTaken': 'Taken on {day} at {time}, {site} time.',
        'cl.imgTimeUnknown': 'Capture time unknown.',
        'cl.extent': 'Extent: {w} from west to east, {h} from north to south. North is up.',
        'cl.legIrGrey': 'Infrared: the lighter the shade, the colder and higher the cloud tops. Very cold or snow-covered ground looks light too.',
        'cl.legIrPalette': 'Infrared: the lighter the gray, the colder. Colors mark the coldest, highest cloud tops: from blue to green, then yellow and red.',
        'cl.legColor': 'Color: natural colors by day. At night, high and mid-level clouds look whitish, fog and low clouds bluish; city lights are a map added in the background, not a live view.',
        'cl.imgError': 'The image could not be displayed.',
        'cl.gridTitle': 'Cloud forecast around the site',
        'cl.layer': 'Cloud level',
        'cl.layer.cloud': 'Total',
        'cl.layer.cloud_low': 'Low',
        'cl.layer.cloud_mid': 'Mid',
        'cl.layer.cloud_high': 'High',
        'cl.full.cloud': 'Total cover',
        'cl.full.cloud_low': 'Low clouds',
        'cl.full.cloud_mid': 'Mid-level clouds',
        'cl.full.cloud_high': 'High clouds',
        'cl.gridFull': '{layer}, {when}. Each cell: % of sky covered.',
        'cl.stripTitle': 'Cloud timeline around the site',
        'cl.stripFull': '{layer}, hour by hour: grid average and site point. The taller the bar, the cloudier.',
        'cl.hour': 'Forecast hour',
        'cl.prev': '- 1 h',
        'cl.next': '+ 1 h',
        'cl.prevTitle': 'One hour earlier',
        'cl.nextTitle': 'One hour later',
        'cl.nowBtn': 'Now',
        'cl.when': '{day}, {time}',
        'cl.current': 'current hour',
        'cl.inHours': 'in {n} h',
        'cl.hoursAgo': '{n} h ago',
        'cl.gridAlt': 'Forecast cloud cover ({layer}) on {when}: grid of {cols} by {rows} points, north up, values in % of the sky',
        'cl.gridMean': 'Grid average',
        'cl.gridSite': 'Site point',
        'cl.gridExtent': 'Grid of {cols} by {rows} points, about {step} apart: {w} from west to east, {h} from north to south.',
        'cl.north': 'N',
        'cl.south': 'S',
        'cl.east': 'E',
        'cl.west': 'W',
        'cl.stripAlt': 'Hourly cloud cover ({layer}): grid average and site point. Tap to pick an hour.',
        'cl.rowGrid': 'Grid',
        'cl.rowSite': 'Site',
        'cl.rowNight': 'Night',
        'cl.legCell': 'each cell: % of sky covered, the lighter the cell, the cloudier',
        'cl.legSite': 'point closest to the site',
        'cl.legBars': 'strip: the taller the bar, the cloudier',
        'cl.legNight': 'dark enough to observe (Sun 6° below horizon)',
        'cl.legSelected': 'selected hour',
        'cl.legNow': 'now',
        'cl.airport': 'Seen from the airport',
        'cl.station': '{name}, {dist} away',
        'cl.low': 'Clouds observed from the ground',
        'cl.lowNone': 'no low clouds',
        'cl.lowNoneCode': 'no low clouds ({code})',
        'cl.lowUnknown': 'not reported',
        'cl.obscured': 'sky obscured',
        'cl.obscuredAt': 'sky obscured, vertical visibility {height}',
        'cl.obscuredNote': 'Sky obscured: fog, snow or heavy rain hide the sky at the station. Nothing can be observed while this lasts.',
        'cl.layerAt': '{cover} at {base}',
        'cl.cavok': 'CAVOK: nothing is reported below about 5,000 ft. This is not a clear sky: higher clouds are not reported.',
        'cl.auto': 'Automated station: it only sees straight overhead.',
        'cl.visibility': 'Visibility',
        'cl.visPlus': '{value} or more',
        'cl.tempDew': 'Temperature and dew point',
        'cl.tempDewValue': '{temp} and {dew}',
        'cl.guard': 'The coded line (METAR) is the airport’s weather report, translated below it. Use it to double-check low clouds, fog and visibility; trust the satellite image first.',
        'cl.cover.FEW': 'few clouds (1 to 2/8 of the sky)',
        'cl.cover.SCT': 'scattered (3 to 4/8)',
        'cl.cover.BKN': 'broken (5 to 7/8)',
        'cl.cover.OVC': 'overcast (8/8)',
        'cl.cover.other': 'clouds ({code})'
    }
};

// Etages de nuages de grid.json, dans l'ordre des boutons.
const LAYERS = ['cloud', 'cloud_low', 'cloud_mid', 'cloud_high'];

// Au-dela de cet age, en secondes, une image satellite est signalee perimee :
// les deux services en publient une toutes les dix a quinze minutes.
const IMAGE_STALE_S = 5400;
// Un aerodrome publie un METAR toutes les demi-heures ou toutes les heures.
const METAR_STALE_S = 8100;

const MILE_TO_M = 1609.344;

// Etat d'interface, garde d'un affichage a l'autre : la rubrique est
// redessinee toutes les cinq minutes et a chaque changement de langue.
const ui = {
    image: null,    // "ir", "color", ou null pour le choix automatique
    layer: 'cloud', // etage de nuages montre sur la grille
    hour: null      // heure choisie (secondes Unix), ou null pour "maintenant"
};

// --- Outils ------------------------------------------------------------------

/**
 * Place d'un point dans une emprise geographique, en fractions de 0 a 1
 * comptees depuis le coin nord-ouest (projection equirectangulaire, celle des
 * images demandees par le script de collecte).
 */
function locate(bbox, lat, lon) {
    const x = (lon - bbox.lon_min) / (bbox.lon_max - bbox.lon_min);
    const y = (bbox.lat_max - lat) / (bbox.lat_max - bbox.lat_min);
    return { x, y, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1 };
}

/** Largeur et hauteur au sol d'une emprise, en metres, prises en son milieu. */
function extentOf(ctx, bbox) {
    const lat = (bbox.lat_min + bbox.lat_max) / 2;
    const lon = (bbox.lon_min + bbox.lon_max) / 2;
    return {
        width: ctx.sky.groundDistance(lat, bbox.lon_min, lat, bbox.lon_max),
        height: ctx.sky.groundDistance(bbox.lat_min, lon, bbox.lat_max, lon)
    };
}

/**
 * Repere du site pose sur une image : un anneau et quatre tirets, dessines
 * pour le projet, et le nom du lieu. Rend null si le site est hors de l'image.
 */
function sitePin(ctx, bbox) {
    const { h, s, svgRoot, px } = ctx;
    const at = locate(bbox, ctx.place.lat, ctx.place.lon);
    if (!at.inside) {
        return null;
    }
    const icon = svgRoot(28, 28, '', { class: 'cl-pin-icon', 'aria-hidden': 'true', role: null, 'aria-label': null });
    for (const cls of ['cl-pin-halo', 'cl-pin-line']) {
        icon.appendChild(s('circle', { class: cls, cx: 14, cy: 14, r: 6 }));
        icon.appendChild(s('path', { class: cls, d: 'M14 1 V6 M14 22 V27 M1 14 H6 M22 14 H27' }));
    }
    return h('div', {
        class: ['cl-pin', at.x > 0.68 ? 'is-left' : null],
        style: { left: `${px(at.x * 100)}%`, top: `${px(at.y * 100)}%` }
    }, icon, h('span', { class: 'cl-pin-label' }, ctx.place.name));
}

/**
 * Bouton a deux etats : l'etat enfonce se lit aussi par une forme (CSS). La
 * cle (attribut data-key) permet de lui rendre le focus du clavier quand la
 * rubrique est redessinee.
 */
function toggleButton(ctx, key, label, pressed, onClick, title) {
    return ctx.h('button', {
        type: 'button',
        class: 'cl-btn',
        data: { key },
        'aria-pressed': pressed ? 'true' : 'false',
        title: title || null,
        on: { click: onClick }
    }, label);
}

// --- Visuel 9 : l'image satellite --------------------------------------------

function imageCard(ctx, feed) {
    const { t, h, fmt, tz, card } = ctx;
    if (feed.state !== 'ok') {
        return card(t('cl.imgTitle'), ctx.feedMessage(feed));
    }
    const data = feed.data;
    const images = Array.isArray(data.images) ? data.images.filter((x) => x && x.file) : [];
    if (images.length === 0 || !data.bbox) {
        return card(t('cl.imgTitle'), ctx.empty(t('feed.missing')));
    }
    const has = (id) => images.some((x) => x.id === id);

    // Choix automatique : l'infrarouge quand il fait nuit sur le site, les
    // couleurs de jour. Un choix fait par le visiteur l'emporte.
    let wanted = ui.image;
    if (!wanted || !has(wanted)) {
        wanted = ctx.sky.sunAltitude(ctx.now(), ctx.observer) < -6 ? 'ir' : 'color';
    }
    const image = images.find((x) => x.id === wanted) || images[0];
    const kind = t(image.id === 'ir' ? 'cl.ir' : 'cl.color');

    // L'age affiche est celui de la prise de vue, pas celui de la collecte.
    const shot = fmt.known(image.time) ? image.time : null;
    const stamp = shot === null ? image.fetched : shot;
    const old = fmt.known(stamp) && ctx.nowSec() - stamp > IMAGE_STALE_S;

    const frame = h('div', {
        class: 'cl-frame',
        style: { 'aspect-ratio': `${data.width || 3} / ${data.height || 2}` }
    });
    const taken = shot === null
        ? t('cl.imgTimeUnknown')
        : t('cl.imgTime', { day: fmt.day(shot, tz), time: fmt.time(shot, tz), site: ctx.place.name });
    const alt = t('cl.imgAlt', { kind, site: ctx.place.name });
    // Le cadre s'ouvre en plein ecran, avec les cotes et le repere du site.
    const shown = zoomable(frame, 'cl-image', {
        label: alt,
        title: t(image.id === 'ir' ? 'cl.imgFull.ir' : 'cl.imgFull.color'),
        note: shot === null
            ? taken
            : t('cl.imgTaken', { day: fmt.day(shot, tz), time: fmt.time(shot, tz), site: ctx.place.name }),
        photo: true
    });
    const picture = h('img', {
        class: 'cl-img photo',
        src: ctx.fileUrl('clouds', image.file, image.fetched),
        alt,
        on: {
            // Fichier absent ou illisible : un message, pas une image cassee, et
            // rien a agrandir.
            error: () => {
                ctx.fill(frame, h('p', { class: 'empty cl-frame-msg' }, t('cl.imgError')));
                shown.replaceWith(frame);
            }
        }
    });
    frame.appendChild(picture);
    if (data.overlay) {
        frame.appendChild(h('img', {
            class: 'cl-overlay',
            src: ctx.fileUrl('clouds', data.overlay, feed.fetched),
            alt: '',
            on: { error: (event) => event.target.remove() }
        }));
    }
    const pin = sitePin(ctx, data.bbox);
    if (pin) {
        frame.appendChild(pin);
    }

    // Le choix redessine la rubrique : le socle rend ensuite le focus du
    // clavier au bouton de meme cle.
    const choose = (id) => () => {
        ui.image = id;
        ctx.rerender();
    };
    const size = extentOf(ctx, data.bbox);
    let legend = 'cl.legColor';
    if (image.id === 'ir') {
        legend = data.provider === 'goes-east' ? 'cl.legIrPalette' : 'cl.legIrGrey';
    }
    return h('section', { class: ['card', feed.stale || old ? 'is-stale-block' : null] },
        h('h2', { class: 'card-title' }, t('cl.imgTitle'),
            ctx.badge({ fetched: stamp, staleAfter: IMAGE_STALE_S })),
        images.length > 1
            ? h('div', { class: 'cl-group', role: 'group', 'aria-label': t('cl.kind') },
                has('ir') ? toggleButton(ctx, 'cl-img-ir', t('cl.ir'), image.id === 'ir', choose('ir')) : null,
                has('color') ? toggleButton(ctx, 'cl-img-color', t('cl.color'), image.id === 'color', choose('color')) : null)
            : h('p', { class: 'note' }, kind),
        shown,
        h('p', { class: 'note cl-time' }, taken),
        h('p', { class: 'note' }, t(legend)),
        h('p', { class: 'note' }, t('cl.extent', { w: fmt.dist(size.width), h: fmt.dist(size.height) })));
}

// --- Visuel 10 : la prevision sur la grille ----------------------------------

/** Verifie qu'un fichier grid.json a bien la forme attendue. */
function gridIsUsable(grid) {
    return grid && Number.isInteger(grid.rows) && Number.isInteger(grid.cols) &&
        grid.rows > 0 && grid.cols > 0 &&
        Array.isArray(grid.t) && grid.t.length > 0 &&
        Array.isArray(grid.lats) && grid.lats.length === grid.rows &&
        Array.isArray(grid.lons) && grid.lons.length === grid.cols &&
        LAYERS.every((key) => Array.isArray(grid[key]) && grid[key].length === grid.t.length);
}

/** Indice du plus proche voisin d'une valeur dans une liste. */
function closest(list, value) {
    let best = 0;
    for (let i = 1; i < list.length; i += 1) {
        if (Math.abs(list[i] - value) < Math.abs(list[best] - value)) {
            best = i;
        }
    }
    return best;
}

/**
 * Indice de l'heure de prevision en cours : une valeur horaire vaut pour les
 * soixante minutes qui suivent son heure.
 */
function indexAt(times, atSec) {
    let index = 0;
    for (let i = 0; i < times.length; i += 1) {
        if (times[i] <= atSec) {
            index = i;
        }
    }
    return index;
}

/** Moyenne des valeurs connues d'une liste, ou null. */
function mean(values) {
    let sum = 0;
    let count = 0;
    for (const v of values) {
        if (typeof v === 'number' && Number.isFinite(v)) {
            sum += v;
            count += 1;
        }
    }
    return count === 0 ? null : sum / count;
}

/**
 * Carte de la grille pour une heure : une case par point, le pourcentage en
 * chiffres, le nord en haut. Les lignes du fichier vont du nord au sud et,
 * dans une ligne, les points vont d'ouest en est : c'est l'ordre dans lequel
 * le script de collecte les demande.
 */
function gridMap(ctx, grid, index, siteCell) {
    const { t, s, fmt, px } = ctx;
    const W = 350;
    const side = 16;
    const top = 18;
    const cellW = (W - 2 * side) / grid.cols;
    const cellH = Math.min(44, cellW);
    const H = top + grid.rows * cellH + 18;
    const values = grid[ui.layer][index] || [];
    const when = t('cl.when', { day: fmt.day(grid.t[index], ctx.tz), time: fmt.time(grid.t[index], ctx.tz) });
    const svg = ctx.svgRoot(W, px(H), t('cl.gridAlt', {
        layer: t(`cl.layer.${ui.layer}`), when, cols: grid.cols, rows: grid.rows
    }), { class: 'chart cl-map' });

    // Points cardinaux : la carte est orientee comme une carte routiere.
    const middle = top + (grid.rows * cellH) / 2;
    svg.appendChild(s('text', { class: 'cl-compass', x: W / 2, y: 12, 'text-anchor': 'middle' }, t('cl.north')));
    svg.appendChild(s('text', { class: 'cl-compass', x: W / 2, y: px(H - 4), 'text-anchor': 'middle' }, t('cl.south')));
    svg.appendChild(s('text', { class: 'cl-compass', x: 8, y: px(middle + 4), 'text-anchor': 'middle' }, t('cl.west')));
    svg.appendChild(s('text', { class: 'cl-compass', x: W - 8, y: px(middle + 4), 'text-anchor': 'middle' }, t('cl.east')));

    for (let row = 0; row < grid.rows; row += 1) {
        for (let col = 0; col < grid.cols; col += 1) {
            const value = values[row * grid.cols + col];
            const x = side + col * cellW;
            const y = top + row * cellH;
            const box = { x: px(x + 1), y: px(y + 1), width: px(cellW - 2), height: px(cellH - 2), rx: 4 };
            svg.appendChild(s('rect', { class: 'cl-cell-back', ...box }));
            if (fmt.known(value)) {
                svg.appendChild(s('rect', {
                    class: 'cl-cell', ...box,
                    'fill-opacity': px(Math.max(0, Math.min(1, value / 100)))
                }));
            }
            svg.appendChild(s('text', {
                class: ['cl-cell-text', fmt.known(value) && value >= 55 ? 'on-light' : null],
                x: px(x + cellW / 2), y: px(y + cellH / 2 + 5), 'text-anchor': 'middle'
            }, fmt.known(value) ? String(Math.round(value)) : '-'));
        }
    }

    // Point le plus proche du site : un cadre et un coin marque. Chacun est
    // trace deux fois, un trait sombre sous un trait clair, pour rester
    // visible sur une case claire comme sur une case sombre, dans les deux
    // themes.
    const sx = side + siteCell.col * cellW;
    const sy = top + siteCell.row * cellH;
    for (const cls of ['cl-site-halo', 'cl-site-line']) {
        svg.appendChild(s('rect', {
            class: cls,
            x: px(sx + 3.5), y: px(sy + 3.5), width: px(cellW - 7), height: px(cellH - 7), rx: 3
        }));
    }
    svg.appendChild(s('path', {
        class: 'cl-site-corner',
        d: `M${px(sx + 3.5)} ${px(sy + 3.5)} h12 l-12 12 z`
    }));
    return svg;
}

/** Heures de nuit utile de la grille : Soleil sous -6 degres au milieu de l'heure. */
function nightFlags(ctx, times) {
    return times.map((time) => ctx.sky.sunAltitude(new Date((time + 1800) * 1000), ctx.observer) < -6);
}

/**
 * Frise des heures disponibles : deux rangees de barres (moyenne de la grille,
 * point du site), la nuit soulignee, l'heure choisie encadree. Un appui
 * choisit l'heure la plus proche.
 */
function gridStrip(ctx, grid, index, nowIndex, series, nights, onPick) {
    const { t, s, fmt, px } = ctx;
    const W = 350;
    const left = 40;
    const right = 6;
    const n = grid.t.length;
    const step = (W - left - right) / n;
    const H = 107;
    const rowsY = [{ y: 30, key: 'cl.rowGrid', values: series.grid }, { y: 64, key: 'cl.rowSite', values: series.site }];
    const barH = 26;
    const svg = ctx.svgRoot(W, H, t('cl.stripAlt', { layer: t(`cl.layer.${ui.layer}`) }), { class: 'chart cl-strip' });

    // Jours : un trait a chaque minuit du site, et le nom du jour s'il a la
    // place de tenir avant le minuit suivant ou la fin de la frise.
    const hoursOf = grid.t.map((time) => ctx.partsInZone(time, ctx.tz).hour);
    const dayRoom = 62;
    for (let i = 0; i < n; i += 1) {
        const x = left + i * step;
        if (hoursOf[i] === 0 || i === 0) {
            if (hoursOf[i] === 0) {
                svg.appendChild(s('line', { class: 'grid-line', x1: px(x), y1: 4, x2: px(x), y2: H - 13 }));
            }
            let until = n;
            for (let k = i + 1; k < n; k += 1) {
                if (hoursOf[k] === 0) {
                    until = k;
                    break;
                }
            }
            if ((until - i) * step >= dayRoom) {
                svg.appendChild(s('text', { x: px(x + 3), y: 11 }, fmt.day(grid.t[i], ctx.tz)));
            }
        } else if (hoursOf[i] === 12) {
            svg.appendChild(s('text', { class: 'cl-strip-hour', x: px(x), y: H - 4, 'text-anchor': 'middle' }, fmt.hourTick(12)));
        }
    }

    // Nuit utile : un bandeau sous les jours.
    svg.appendChild(s('text', { class: 'cl-strip-label', x: 2, y: 23 }, t('cl.rowNight')));
    for (let i = 0; i < n; i += 1) {
        if (nights[i]) {
            svg.appendChild(s('rect', {
                class: 'cl-night', x: px(left + i * step), y: 17, width: px(step + 0.3), height: 6
            }));
        }
    }

    for (const row of rowsY) {
        svg.appendChild(s('text', { class: 'cl-strip-label', x: 2, y: row.y + barH - 8 }, t(row.key)));
        svg.appendChild(s('line', {
            class: 'axis', x1: left, y1: row.y + barH + 0.5, x2: W - right, y2: row.y + barH + 0.5
        }));
        for (let i = 0; i < n; i += 1) {
            const value = row.values[i];
            if (!fmt.known(value)) {
                continue;
            }
            const height = Math.max(0.8, (Math.max(0, Math.min(100, value)) / 100) * barH);
            svg.appendChild(s('rect', {
                class: 'cl-bar',
                x: px(left + i * step + 0.4), y: px(row.y + barH - height),
                width: px(Math.max(1, step - 0.8)), height: px(height)
            }));
        }
    }

    // Maintenant, puis l'heure choisie par-dessus. Un trait sombre double
    // chaque repere, pour qu'il se detache des barres dans les deux themes.
    const nowX = left + (nowIndex + 0.5) * step;
    svg.appendChild(s('line', { class: 'cl-halo', x1: px(nowX), y1: 26, x2: px(nowX), y2: H - 10 }));
    svg.appendChild(s('line', { class: 'now-line', x1: px(nowX), y1: 14, x2: px(nowX), y2: H - 10 }));
    const selX = left + index * step;
    for (const cls of ['cl-halo', 'cl-selected']) {
        svg.appendChild(s('rect', {
            class: cls, x: px(selX - 1.5), y: 26, width: px(step + 3), height: 68, rx: 2
        }));
    }
    svg.appendChild(s('path', {
        class: 'cl-selected-mark',
        d: `M${px(selX + step / 2 - 5)} 15 h10 l-5 9 z`
    }));

    svg.addEventListener('click', (event) => {
        const box = svg.getBoundingClientRect();
        if (box.width <= 0) {
            return;
        }
        const x = ((event.clientX - box.left) / box.width) * W;
        onPick(Math.max(0, Math.min(n - 1, Math.floor((x - left) / step))));
    });
    return svg;
}

function gridCard(ctx, feed) {
    const { t, h, fmt, tz, card } = ctx;
    if (feed.state !== 'ok') {
        return card(t('cl.gridTitle'), ctx.feedMessage(feed));
    }
    const grid = feed.data;
    if (!gridIsUsable(grid)) {
        return card(t('cl.gridTitle'), ctx.empty(t('feed.missing')));
    }
    if (!LAYERS.includes(ui.layer)) {
        ui.layer = 'cloud';
    }
    const n = grid.t.length;
    const nowIndex = indexAt(grid.t, ctx.nowSec());
    const siteCell = { row: closest(grid.lats, ctx.place.lat), col: closest(grid.lons, ctx.place.lon) };
    const siteAt = siteCell.row * grid.cols + siteCell.col;
    const nights = nightFlags(ctx, grid.t);

    // Parties redessinees sur place a chaque changement d'heure ou d'etage,
    // sans reconstruire toute la rubrique : le curseur garde ainsi la main.
    const layerBox = h('div', { class: 'cl-group', role: 'group', 'aria-label': t('cl.layer') });
    const whenBox = h('p', { class: 'cl-when', 'aria-live': 'polite' });
    const mapBox = h('div', { class: 'cl-map-box' });
    const statBox = h('div', { class: 'cl-stats' });
    const stripBox = h('div', { class: 'cl-strip-box' });
    const prev = h('button', { type: 'button', class: 'cl-btn', title: t('cl.prevTitle') }, t('cl.prev'));
    const next = h('button', { type: 'button', class: 'cl-btn', title: t('cl.nextTitle') }, t('cl.next'));
    const nowBtn = h('button', { type: 'button', class: 'cl-btn' }, t('cl.nowBtn'));
    const range = h('input', {
        type: 'range', id: 'cl-range', class: 'cl-range', min: 0, max: n - 1, step: 1
    });
    // Au curseur, le lecteur d'ecran lit deja la valeur choisie : la ligne de
    // l'heure n'est alors pas annoncee une seconde fois.
    range.addEventListener('focus', () => whenBox.setAttribute('aria-live', 'off'));
    range.addEventListener('blur', () => whenBox.setAttribute('aria-live', 'polite'));

    const currentIndex = () => {
        if (ui.hour === null) {
            return nowIndex;
        }
        const found = grid.t.indexOf(ui.hour);
        if (found < 0) {
            // L'heure choisie est sortie de la prevision : retour a maintenant.
            ui.hour = null;
            return nowIndex;
        }
        return found;
    };

    const paint = () => {
        const index = currentIndex();
        const values = grid[ui.layer];
        const series = {
            grid: values.map((hour) => mean(hour || [])),
            site: values.map((hour) => (hour ? hour[siteAt] : null))
        };
        const hours = Math.round((grid.t[index] - grid.t[nowIndex]) / 3600);
        let relative = t('cl.current');
        if (hours > 0) {
            relative = t('cl.inHours', { n: hours });
        } else if (hours < 0) {
            relative = t('cl.hoursAgo', { n: -hours });
        }
        ctx.fill(layerBox, LAYERS.map((key) => toggleButton(ctx, `cl-layer-${key}`, t(`cl.layer.${key}`), key === ui.layer, () => {
            ui.layer = key;
            paint();
        })));
        const when = t('cl.when', { day: fmt.day(grid.t[index], tz), time: fmt.time(grid.t[index], tz) });
        const layer = t(`cl.full.${ui.layer}`);
        ctx.fill(whenBox,
            h('span', { class: 'cl-when-main' }, when), ' ',
            h('span', { class: 'cl-when-rel' }, relative));
        ctx.fill(mapBox, zoomable(gridMap(ctx, grid, index, siteCell), 'cl-grid', {
            title: t('cl.gridTitle'), note: t('cl.gridFull', { layer, when })
        }));
        ctx.fill(statBox,
            h('span', { class: 'cl-stat' }, h('span', { class: 'cl-stat-label' }, t('cl.gridMean')),
                h('span', { class: 'cl-stat-value' }, fmt.percent(series.grid[index]))),
            h('span', { class: 'cl-stat' }, h('span', { class: 'cl-stat-label' }, t('cl.gridSite')),
                h('span', { class: 'cl-stat-value' }, fmt.percent(series.site[index]))));
        // La frise sert deja a choisir l'heure : seul son bouton l'agrandit.
        ctx.fill(stripBox, zoomable(gridStrip(ctx, grid, index, nowIndex, series, nights, (picked) => {
            ui.hour = picked === nowIndex ? null : grid.t[picked];
            paint();
        }), 'cl-strip', { label: `${t('cl.stripTitle')} (${layer})`, title: t('cl.stripTitle'), note: t('cl.stripFull', { layer }), busy: true }));
        range.value = String(index);
        range.setAttribute('aria-valuetext', `${fmt.day(grid.t[index], tz)}, ${fmt.time(grid.t[index], tz)}`);
        prev.disabled = index <= 0;
        next.disabled = index >= n - 1;
        nowBtn.setAttribute('aria-pressed', index === nowIndex ? 'true' : 'false');
    };

    const move = (delta) => () => {
        const target = Math.max(0, Math.min(n - 1, currentIndex() + delta));
        ui.hour = target === nowIndex ? null : grid.t[target];
        paint();
    };
    prev.addEventListener('click', move(-1));
    next.addEventListener('click', move(1));
    nowBtn.addEventListener('click', () => {
        ui.hour = null;
        paint();
    });
    range.addEventListener('input', () => {
        const target = Math.max(0, Math.min(n - 1, Number(range.value)));
        ui.hour = target === nowIndex ? null : grid.t[target];
        paint();
    });
    paint();

    const size = extentOf(ctx, grid.bbox || {
        lat_min: grid.lats[grid.rows - 1], lat_max: grid.lats[0], lon_min: grid.lons[0], lon_max: grid.lons[grid.cols - 1]
    });
    const item = (cls, key) => h('li', null, h('span', { class: ['swatch', cls] }), t(key));
    return h('section', { class: ['card', feed.stale ? 'is-stale-block' : null] },
        h('h2', { class: 'card-title' }, t('cl.gridTitle'),
            ctx.badge(feed)),
        layerBox,
        whenBox,
        h('div', { class: 'cl-group cl-steps' }, prev, nowBtn, next),
        h('label', { class: 'cl-range-label', for: 'cl-range' }, t('cl.hour')),
        range,
        mapBox,
        statBox,
        stripBox,
        h('ul', { class: 'legend' },
            h('li', null, t('cl.legCell')),
            item('cl-swatch-site', 'cl.legSite'),
            h('li', null, t('cl.legBars')),
            item('cl-swatch-night', 'cl.legNight'),
            item('cl-swatch-selected', 'cl.legSelected'),
            item('cl-swatch-now', 'cl.legNow')),
        h('p', { class: 'note' }, t('cl.gridExtent', {
            cols: grid.cols,
            rows: grid.rows,
            step: fmt.dist(size.width / grid.cols),
            w: fmt.dist(size.width),
            h: fmt.dist(size.height)
        })));
}

// --- Rappel du METAR ---------------------------------------------------------

/** Texte d'une couche de nuages d'un METAR : couverture et hauteur de la base. */
function layerText(ctx, layer) {
    const { t, fmt } = ctx;
    const key = `cl.cover.${layer.cover}`;
    const cover = ctx.has(key) ? t(key) : t('cl.cover.other', { code: layer.cover });
    return layer.height === null ? cover : t('cl.layerAt', { cover, base: fmt.height(layer.height) });
}

function metarCard(ctx, feed) {
    const { t, h, fmt, card, kv } = ctx;
    if (feed.state !== 'ok') {
        return card(t('cl.airport'), ctx.feedMessage(feed));
    }
    const m = feed.data;
    const old = fmt.known(m.time) && ctx.nowSec() - m.time > METAR_STALE_S;
    const seen = ctx.quality.metarSky(m, ctx.imperial);

    // Sans couche signalee, un METAR dit seulement qu'il n'y a pas de nuage
    // bas : ce n'est jamais un ciel clair.
    let low;
    if (seen.state === 'layers') {
        low = h('ul', { class: 'cl-layers' }, seen.layers.map((layer) => h('li', null, layerText(ctx, layer))));
    } else if (seen.state === 'obscured') {
        low = seen.vertVis === null ? t('cl.obscured') : t('cl.obscuredAt', { height: fmt.height(seen.vertVis) });
    } else if (seen.state === 'clear') {
        low = seen.code ? t('cl.lowNoneCode', { code: seen.code }) : t('cl.lowNone');
    } else {
        low = t('cl.lowUnknown');
    }

    const hidden = seen.state === 'obscured';
    const rows = [kv(t('cl.low'), low, hidden ? ctx.levelPill('poor') : null)];
    if (hidden) {
        rows.push(h('p', { class: 'note' }, t('cl.obscuredNote')));
    }
    if (fmt.known(m.visib)) {
        // "6+" milles est la facon dont la source rend les 9999 m d'un METAR
        // metrique : en metrique, on affiche donc 10 km ou plus.
        const meters = m.visib_plus && m.visib === 6 && !ctx.imperial ? 10000 : m.visib * MILE_TO_M;
        const vis = fmt.dist(meters);
        rows.push(kv(t('cl.visibility'), m.visib_plus ? t('cl.visPlus', { value: vis }) : vis));
    }
    if (fmt.known(m.temp) && fmt.known(m.dewp)) {
        rows.push(kv(t('cl.tempDew'), t('cl.tempDewValue', { temp: fmt.temp(m.temp, 0), dew: fmt.temp(m.dewp, 0) })));
    }

    const dist = fmt.known(m.lat) && fmt.known(m.lon)
        ? ctx.sky.groundDistance(ctx.place.lat, ctx.place.lon, m.lat, m.lon)
        : null;
    const name = ctx.quality.airportName(m);
    return h('section', { class: ['card', feed.stale || old ? 'is-stale-block' : null] },
        h('h2', { class: 'card-title' }, t('cl.airport'),
            ctx.badge({ fetched: m.time, staleAfter: METAR_STALE_S })),
        h('p', { class: 'note' }, dist === null ? name : t('cl.station', { name, dist: fmt.dist(dist) })),
        m.raw ? h('code', { class: 'cl-metar' }, m.raw) : null,
        rows,
        m.cover === 'CAVOK' ? h('p', { class: 'note' }, t('cl.cavok')) : null,
        m.auto ? h('p', { class: 'note' }, t('cl.auto')) : null,
        h('p', { class: 'note' }, t('cl.guard')));
}

// --- Rubrique ----------------------------------------------------------------

export async function render(root, ctx) {
    const { h } = ctx;
    const [clouds, grid, metar] = await Promise.all([ctx.feed('clouds'), ctx.feed('grid'), ctx.feed('metar')]);
    // Ce qui est observe maintenant (image, METAR) d'un cote, la prevision de
    // l'autre. Une source eteinte dans la conf ne laisse aucun bloc.
    const observed = [];
    if (clouds.state !== 'off') {
        observed.push(ctx.safe(() => imageCard(ctx, clouds)));
    }
    if (metar.state !== 'off') {
        observed.push(ctx.safe(() => metarCard(ctx, metar)));
    }
    const columns = [];
    if (observed.length > 0) {
        columns.push(h('div', { class: 'cl-col' }, observed));
    }
    if (grid.state !== 'off') {
        columns.push(h('div', { class: 'cl-col' }, ctx.safe(() => gridCard(ctx, grid))));
    }
    if (columns.length > 0) {
        root.appendChild(h('div', { class: 'grid-2 cl-top' }, columns));
    }
}
