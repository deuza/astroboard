// =============================================================================
// Astro Board - rubrique "Satellites"
//
//   - le prochain passage visible, avec son compte a rebours
//   - visuel 7 : les passages visibles des dix prochains jours, d'abord en
//     frise (une ligne par jour, matin et soir), puis en detail
//   - visuel 8 : la carte du monde avec la trace au sol des satellites suivis,
//     tenue a jour toutes les cinq secondes
//
// Le tableau des passages vient de N2YO et n'est jamais recalcule ici. Les
// orbites (tle.json) servent a deux choses seulement : dessiner la partie
// visible d'un passage dans le ciel, quand elles concordent avec lui, et
// placer les satellites sur la carte.
//
// Regle du cahier : on decrit la partie VISIBLE d'un passage. Un satellite ne
// se voit que s'il est eclaire par le Soleil alors qu'il fait nuit au sol. Le
// point le plus haut de sa course peut donc tomber hors de la partie visible :
// avant elle le matin, quand le satellite sort de l'ombre de la Terre, apres
// elle le soir, quand il y entre.
//
// Ce que disent les champs d'un passage (passes.json). N2YO ne les documente
// pas ; leur sens est etabli sur des reponses reelles, du matin et du soir,
// confrontees aux orbites :
//   start, start_az   lever du satellite sur l'horizon : heure et azimut
//   visible           debut de la partie visible
//   duration          duree de la partie visible, en secondes
//   start_el          hauteur au DEBUT de la partie visible (et non au lever)
//   max, max_az, max_el   point le plus haut, peut-etre invisible
//   end, end_az       coucher du satellite sur l'horizon : heure et azimut
//   end_el            hauteur a la FIN de la partie visible (et non au coucher)
// N2YO ne donne donc la direction du satellite au debut de la partie visible
// que s'il l'est des son lever, et a la fin que s'il l'est jusqu'a son coucher.
// Sinon elle est calculee a partir de l'orbite quand celle-ci concorde ; a
// defaut, la page donne les deux directions connues qui l'encadrent.
// =============================================================================

import { zoomable } from './lightbox.js?v=1.0.0-12';
import * as sat from './sat.js?v=1.0.0-12';

export const css = 'css/tab-sats.css';

export const strings = {
    fr: {
        'sa.next': 'Prochain passage visible',
        'sa.nextNone': 'Aucun passage visible à venir dans les données reçues.',
        'sa.in': 'dans {delay}',
        'sa.running': 'en cours, encore {delay}',
        'sa.overview': 'Passages visibles sur {days} jours',
        'sa.overviewHint': 'Touchez un passage pour aller à son détail. Le nombre en degrés est la plus grande hauteur visible.',
        'sa.morning': 'Matin',
        'sa.evening': 'Soir',
        'sa.noPass': 'aucun passage visible',
        'sa.farSouth': '{name} passe trop au sud pour {site} : {limit}.',
        'sa.farNorth': '{name} passe trop au nord pour {site} : {limit}.',
        'sa.low': 'jamais à plus de {alt} au-dessus de l’horizon',
        'sa.under': 'toujours sous l’horizon',
        'sa.nextTag': 'prochain',
        'sa.chipLabel': '{name}, {day} à {time}, hauteur visible {alt}',
        'sa.chipNext': '{label}, prochain passage',
        'sa.details': 'Détail des passages',
        'sa.start': 'Début visible',
        'sa.end': 'Fin',
        'sa.endVisible': 'Fin visible',
        'sa.top': 'Au plus haut',
        'sa.topVisible': 'Au plus haut (partie visible)',
        'sa.computed': '* Valeur calculée à partir de l’orbite reçue.',
        'sa.between': 'entre {a} et {b}',
        'sa.colTime': 'Heure',
        'sa.colDir': 'Direction',
        'sa.colAlt': 'Hauteur',
        'sa.count1': '1 passage',
        'sa.countN': '{n} passages',
        'sa.duration': 'Durée visible',
        'sa.mag': 'Magnitude',
        'sa.magUnknown': 'inconnue',
        'sa.maxBefore': 'Maximum annoncé : {alt} à {time}, avant le début de la partie visible.',
        'sa.maxAfter': 'Maximum annoncé : {alt} à {time}, après la fin de la partie visible.',
        'sa.plotTitle': 'Passage dans le ciel : {name}, partie visible de {start} à {end}',
        'sa.plotMismatch': 'Tracé indisponible : l’orbite reçue ne concorde pas avec ce passage.',
        'sa.plotNoOrbit': 'Tracé indisponible : orbite non reçue.',
        'sa.plotFull': '{name}, passage du {day} à {time}',
        'sa.plotInList': '{title}, dans le détail des passages',
        'sa.plotHelp': 'Disque : le ciel vu du site, zénith au centre, horizon au bord. L’est se trouve à gauche, comme quand on lève la tête. Le trait est la partie visible du passage, du rond de départ à la flèche.',
        'sa.passNote': 'ISS : la Station spatiale internationale ; Tiangong : la station spatiale chinoise ; Hubble : le télescope spatial. Seule la partie visible est décrite : un satellite ne se voit que s’il est éclairé par le Soleil alors qu’il fait nuit au sol.',
        'sa.map': 'Position en direct',
        'sa.mapTitle': 'Carte du monde avec la trace au sol des satellites suivis',
        'sa.legPast': 'trait plein : les 45 dernières minutes',
        'sa.legNext': 'tirets : les 90 prochaines minutes',
        'sa.legFoot': 'pointillés : zone d’où le satellite est au-dessus de l’horizon',
        'sa.legNight': 'zone sombre : il y fait nuit',
        'sa.legSun': 'Soleil au zénith',
        'sa.legSite': 'site d’observation',
        'sa.mapNote': 'Positions recalculées toutes les 5 secondes.',
        'sa.noLand': 'Fond de carte indisponible : seules les traces sont dessinées.',
        'sa.lat': 'Latitude',
        'sa.lon': 'Longitude',
        'sa.height': 'Altitude',
        'sa.light': 'Éclairement',
        'sa.lit': 'éclairé par le Soleil',
        'sa.shadow': 'dans l’ombre de la Terre',
        'sa.fromSite': 'Vu du site',
        'sa.above': 'hauteur {alt}, {dir} ({az}), à {dist}',
        'sa.below': 'sous l’horizon',
        'sa.epoch': 'Orbite du',
        'sa.old': 'Orbite vieille de plus de 7 jours : positions approximatives.',
        'sa.bad': 'Position incalculable avec l’orbite reçue.',
        'sa.orbits': 'orbites'
    },
    en: {
        'sa.next': 'Next visible pass',
        'sa.nextNone': 'No upcoming visible pass in the data received.',
        'sa.in': 'in {delay}',
        'sa.running': 'in progress, {delay} left',
        'sa.overview': 'Visible passes, next {days} days',
        'sa.overviewHint': 'Tap a pass to jump to its details. The number in degrees is the highest visible altitude.',
        'sa.morning': 'Morning',
        'sa.evening': 'Evening',
        'sa.noPass': 'no visible pass',
        'sa.farSouth': '{name} passes too far south for {site}: {limit}.',
        'sa.farNorth': '{name} passes too far north for {site}: {limit}.',
        'sa.low': 'never more than {alt} above the horizon',
        'sa.under': 'always below the horizon',
        'sa.nextTag': 'next',
        'sa.chipLabel': '{name}, {day} at {time}, visible altitude {alt}',
        'sa.chipNext': '{label}, next pass',
        'sa.details': 'Pass details',
        'sa.start': 'Visible from',
        'sa.end': 'End',
        'sa.endVisible': 'Visible until',
        'sa.top': 'Highest point',
        'sa.topVisible': 'Highest (visible part)',
        'sa.computed': '* Value computed from the orbit received.',
        'sa.between': 'between {a} and {b}',
        'sa.colTime': 'Time',
        'sa.colDir': 'Direction',
        'sa.colAlt': 'Altitude',
        'sa.count1': '1 pass',
        'sa.countN': '{n} passes',
        'sa.duration': 'Visible for',
        'sa.mag': 'Magnitude',
        'sa.magUnknown': 'unknown',
        'sa.maxBefore': 'Predicted maximum: {alt} at {time}, before the visible part begins.',
        'sa.maxAfter': 'Predicted maximum: {alt} at {time}, after the visible part ends.',
        'sa.plotTitle': 'Pass of {name} across the sky, visible part from {start} to {end}',
        'sa.plotMismatch': 'Sky track unavailable: the orbit received does not match this pass.',
        'sa.plotNoOrbit': 'Sky track unavailable: orbit not received.',
        'sa.plotFull': '{name}, pass on {day} at {time}',
        'sa.plotInList': '{title}, in the pass details',
        'sa.plotHelp': 'The circle is the sky above you: straight overhead at the center, the horizon at the edge, east on the left as when you look up. The line is the visible part of the pass, from the starting ring to the arrow.',
        'sa.passNote': 'ISS: International Space Station; Tiangong: the Chinese space station; Hubble: the space telescope. Only the visible part is described: a satellite can be seen only when it is lit by the Sun while it is night on the ground.',
        'sa.map': 'Live position',
        'sa.mapTitle': 'World map with the ground track of the tracked satellites',
        'sa.legPast': 'solid line: the last 45 minutes',
        'sa.legNext': 'dashes: the next 90 minutes',
        'sa.legFoot': 'dots: area from which the satellite is above the horizon',
        'sa.legNight': 'dark area: it is night there',
        'sa.legSun': 'Sun straight overhead',
        'sa.legSite': 'observing site',
        'sa.mapNote': 'Positions recomputed every 5 seconds.',
        'sa.noLand': 'Base map unavailable: only the tracks are drawn.',
        'sa.lat': 'Latitude',
        'sa.lon': 'Longitude',
        'sa.height': 'Altitude',
        'sa.light': 'Lighting',
        'sa.lit': 'lit by the Sun',
        'sa.shadow': 'in the Earth’s shadow',
        'sa.fromSite': 'Seen from here',
        'sa.above': '{alt} above the horizon, {dir} ({az}), {dist} away',
        'sa.below': 'below the horizon',
        'sa.epoch': 'Orbit dated',
        'sa.old': 'Orbit more than 7 days old: approximate positions.',
        'sa.bad': 'Position cannot be computed from the orbit received.',
        'sa.orbits': 'orbits'
    }
};

const RAD = Math.PI / 180;

// Duree des traces au sol, en secondes, et pas de calcul.
const TRACK_PAST_S = 2700;
const TRACK_NEXT_S = 5400;
const TRACK_STEP_S = 30;

// N2YO calcule ses passages de cinq en cinq secondes : un ecart qui ne depasse
// pas ce pas ne veut rien dire.
const PASS_STEP_S = 5;

// Un satellite qui ne monte jamais au-dessus de cette hauteur ne se voit pas : a
// l'horizon, la brume, les arbres et les toits le cachent.
const TOO_LOW = 10;

// Au-dela de cet age, une orbite ne donne plus que des positions approchees.
const OLD_ORBIT_S = 7 * 86400;

// Etat d'interface garde d'un affichage a l'autre : le passage choisi dans la
// frise, et le fond de carte deja converti en trace.
let selectedKey = null;
let landCache = null;
// Jours du detail que le visiteur a ouverts ou refermes lui-meme.
const dayOpen = new Map();

/** Longitude ramenee entre -180 et 180 degres. */
function wrapLon(lon) {
    return ((((lon + 180) % 360) + 360) % 360) - 180;
}

// --- Pictogrammes --------------------------------------------------------------
// Chaque satellite a sa forme, la meme dans la frise, les fiches et la carte :
// on le reconnait sans s'en remettre a une couleur.

function satShape(ctx, index, size) {
    const { s } = ctx;
    const icon = ctx.svgRoot(16, 16, '', {
        class: 'sa-shape', width: size, height: size, 'aria-hidden': 'true', role: null, 'aria-label': null
    });
    const kind = index % 4;
    if (kind === 0) {
        icon.appendChild(s('circle', { cx: 8, cy: 8, r: 6 }));
    } else if (kind === 1) {
        icon.appendChild(s('path', { d: 'M8 1 L15 8 L8 15 L1 8 Z' }));
    } else if (kind === 2) {
        icon.appendChild(s('rect', { x: 2, y: 2, width: 12, height: 12 }));
    } else {
        icon.appendChild(s('path', { d: 'M8 1.5 L15 14 L1 14 Z' }));
    }
    return icon;
}

/** Repere du site : une croix dans un cercle. */
function siteShape(ctx, size) {
    const { s } = ctx;
    const icon = ctx.svgRoot(16, 16, '', {
        class: 'sa-site-shape', width: size, height: size, 'aria-hidden': 'true', role: null, 'aria-label': null
    });
    icon.appendChild(s('circle', { cx: 8, cy: 8, r: 5 }));
    icon.appendChild(s('path', { d: 'M8 0 V5 M8 11 V16 M0 8 H5 M11 8 H16' }));
    return icon;
}

// --- Lecture des passages ------------------------------------------------------

/**
 * Passages a venir ou en cours, tous satellites confondus, dans l'ordre.
 * Chaque entree porte la fenetre visible du passage et de quoi le dessiner.
 */
function collectPasses(ctx, data) {
    const order = Array.isArray(ctx.app.satellites) ? ctx.app.satellites : [];
    const nowSec = ctx.nowSec();
    const list = [];
    (Array.isArray(data.sats) ? data.sats : []).forEach((entry, position) => {
        const index = order.indexOf(entry.id) >= 0 ? order.indexOf(entry.id) : position;
        for (const pass of Array.isArray(entry.passes) ? entry.passes : []) {
            const win = sat.visibleWindow(pass);
            if (typeof win.start !== 'number' || typeof win.end !== 'number' || win.end <= nowSec) {
                continue;
            }
            // Le plus haut point VISIBLE se lit dans le tableau de N2YO. Si le
            // maximum tombe avant la partie visible, le satellite ne fait plus
            // que descendre : son point visible le plus haut est le premier.
            // S'il tombe apres, le satellite monte encore quand il disparait :
            // c'est le dernier.
            const known = typeof pass.max === 'number';
            const maxBefore = known && pass.max < win.start;
            const maxAfter = known && pass.max > win.end;
            list.push({
                key: `${entry.id}-${win.start}`,
                id: entry.id,
                index,
                name: ctx.satName(entry.id, entry.name),
                pass,
                start: win.start,
                end: win.end,
                // Visible des son lever, visible jusqu'a son coucher : N2YO
                // donne alors la direction exacte.
                fromRise: win.start - pass.start <= PASS_STEP_S,
                toSet: pass.end - win.end <= PASS_STEP_S,
                maxBefore,
                maxAfter,
                topAlt: maxBefore ? pass.start_el : (maxAfter ? pass.end_el : pass.max_el)
            });
        }
    });
    list.sort((a, b) => a.start - b.start);
    return list;
}

/** Orbites lisibles de tle.json, rangees par numero NORAD. */
function readOrbits(tle) {
    const orbits = new Map();
    if (tle.state === 'ok' && Array.isArray(tle.data.sats)) {
        for (const entry of tle.data.sats) {
            const body = sat.makeSat(entry);
            if (body) {
                orbits.set(entry.id, body);
            }
        }
    }
    return orbits;
}

/**
 * Trajectoire de la partie visible d'un passage, si l'orbite concorde avec
 * lui. Rend { path, top } ou null.
 */
function visiblePath(ctx, item, orbits) {
    const body = orbits.get(item.id);
    if (!body || !sat.agrees(body, ctx.place, item.pass).ok) {
        return null;
    }
    const path = sat.skyPath(body, ctx.place, item.start, item.end, 10);
    if (path.length < 2) {
        return null;
    }
    let top = path[0];
    for (const point of path) {
        if (point.alt > top.alt) {
            top = point;
        }
    }
    return { path, top };
}

// --- Trace d'un passage dans le ciel -------------------------------------------

function skyPlot(ctx, item, track) {
    const { s, px, fmt, tz } = ctx;
    const W = 132;
    const c = W / 2;
    const R = 48;
    const svg = ctx.svgRoot(W, W, ctx.t('sa.plotTitle', {
        name: item.name, start: fmt.timeSec(item.start, tz), end: fmt.timeSec(item.end, tz)
    }), { class: 'chart sa-plot' });
    // Zenith au centre, horizon au bord. Nord en haut et est a gauche : c'est
    // le ciel tel qu'on le voit en levant la tete.
    const spot = (alt, az) => {
        const r = R * (90 - Math.max(0, Math.min(90, alt))) / 90;
        return [c - r * Math.sin(az * RAD), c - r * Math.cos(az * RAD)];
    };
    svg.appendChild(s('circle', { class: 'sa-plot-horizon', cx: c, cy: c, r: R }));
    for (const ring of [30, 60]) {
        svg.appendChild(s('circle', { class: 'grid-line', cx: c, cy: c, r: px(R * (90 - ring) / 90) }));
    }
    svg.appendChild(s('path', { class: 'grid-line', d: `M${c} ${c - 3}V${c + 3}M${c - 3} ${c}H${c + 3}` }));
    for (const az of [0, 90, 180, 270]) {
        const r = R + 10;
        svg.appendChild(s('text', {
            x: px(c - r * Math.sin(az * RAD)), y: px(c - r * Math.cos(az * RAD) + 4), 'text-anchor': 'middle'
        }, fmt.compass(az)));
    }
    const points = track.path.map((point) => spot(point.alt, point.az));
    svg.appendChild(s('path', { class: 'sa-plot-arc', d: ctx.pathFrom(points) }));
    // Rond au depart, fleche a l'arrivee. Un trace plus court que la fleche
    // n'a que son rond : la fleche le couvrirait et semblerait repartir en
    // arriere.
    const first = points[0];
    const last = points[points.length - 1];
    const before = points[Math.max(0, points.length - 3)];
    svg.appendChild(s('circle', { class: 'sa-plot-start', cx: px(first[0]), cy: px(first[1]), r: 3.5 }));
    if (Math.hypot(last[0] - first[0], last[1] - first[1]) < 10) {
        return svg;
    }
    const angle = Math.atan2(last[1] - before[1], last[0] - before[0]);
    const tip = (da, len) => [last[0] - len * Math.cos(angle + da), last[1] - len * Math.sin(angle + da)];
    const a = tip(0.5, 9);
    const b = tip(-0.5, 9);
    svg.appendChild(s('path', {
        class: 'sa-plot-arrow', d: `M${px(last[0])} ${px(last[1])}L${px(a[0])} ${px(a[1])}L${px(b[0])} ${px(b[1])}Z`
    }));
    return svg;
}

// --- Fiche d'un passage ----------------------------------------------------------

function delayText(ctx, item) {
    const nowSec = ctx.nowSec();
    if (nowSec >= item.start) {
        return ctx.t('sa.running', { delay: ctx.fmt.duration(Math.max(0, item.end - nowSec)) });
    }
    return ctx.t('sa.in', { delay: ctx.fmt.duration(item.start - nowSec) });
}

// Marque d'une valeur calculee a partir de l'orbite. L'espace est insecable :
// sur un ecran etroit, l'asterisque reste avec sa valeur.
const COMPUTED = '\u00a0*';

/** Une direction telle qu'elle s'affiche : point cardinal et azimut. */
function exactDirection(fmt, az) {
    return `${fmt.compass(az)} (${fmt.deg(az)})`;
}

/** Deux directions connues entre lesquelles se trouve le satellite. */
function betweenDirections(ctx, from, to) {
    const a = ctx.fmt.compass(from);
    const b = ctx.fmt.compass(to);
    return a === b ? a : ctx.t('sa.between', { a, b });
}

/**
 * Direction du satellite a l'instant ou il devient visible. N2YO ne la donne
 * que s'il est visible des son lever ; sinon elle vient de l'orbite, ou a
 * defaut des deux directions connues qui l'encadrent.
 */
function startDirection(ctx, item, track) {
    const pass = item.pass;
    if (item.fromRise) {
        return exactDirection(ctx.fmt, pass.start_az);
    }
    if (pass.max === item.start) {
        return exactDirection(ctx.fmt, pass.max_az);
    }
    if (track) {
        return exactDirection(ctx.fmt, track.path[0].az) + COMPUTED;
    }
    return item.maxBefore
        ? betweenDirections(ctx, pass.max_az, pass.end_az)
        : betweenDirections(ctx, pass.start_az, pass.max_az);
}

/**
 * Direction du satellite a l'instant ou il cesse d'etre visible : meme
 * principe. N2YO ne la donne que s'il reste visible jusqu'a son coucher.
 */
function endDirection(ctx, item, track) {
    const pass = item.pass;
    if (item.toSet) {
        return exactDirection(ctx.fmt, pass.end_az);
    }
    if (pass.max === item.end) {
        return exactDirection(ctx.fmt, pass.max_az);
    }
    if (track) {
        return exactDirection(ctx.fmt, track.path[track.path.length - 1].az) + COMPUTED;
    }
    return item.maxAfter
        ? betweenDirections(ctx, pass.start_az, pass.max_az)
        : betweenDirections(ctx, pass.max_az, pass.end_az);
}

/**
 * Les etapes d'un passage : debut visible, point le plus haut, fin. Chacune
 * avec son heure a la seconde, sa direction et sa hauteur. Une valeur
 * calculee a partir de l'orbite porte un asterisque.
 */
function stepsTable(ctx, item, track) {
    const { t, h, fmt, tz } = ctx;
    const pass = item.pass;
    const steps = [[t('sa.start'), fmt.timeSec(item.start, tz),
        startDirection(ctx, item, track), fmt.deg(pass.start_el)]];
    const maxHidden = item.maxBefore || item.maxAfter;
    if (!maxHidden) {
        steps.push([t('sa.top'), fmt.timeSec(pass.max, tz),
            exactDirection(fmt, pass.max_az), fmt.deg(pass.max_el)]);
    } else if (track) {
        // Le maximum annonce tombe hors de la partie visible : quand l'orbite
        // le permet, on donne a sa place le point visible le plus haut, s'il
        // ne se confond pas avec le debut ou la fin.
        const edge = item.maxBefore ? item.start : item.end;
        if (Math.abs(track.top.t - edge) > 15 || track.top.alt - item.topAlt > 1) {
            steps.push([t('sa.topVisible'), fmt.timeSec(track.top.t, tz) + COMPUTED,
                exactDirection(fmt, track.top.az) + COMPUTED, fmt.deg(track.top.alt) + COMPUTED]);
        }
    }
    steps.push([t(item.toSet ? 'sa.end' : 'sa.endVisible'), fmt.timeSec(item.end, tz),
        endDirection(ctx, item, track), fmt.deg(pass.end_el)]);
    const computed = steps.some((step) => step.some((text) => text.endsWith(COMPUTED)));
    const table = h('table', { class: 'sa-steps' },
        h('thead', null, h('tr', null,
            h('td', null),
            h('th', { scope: 'col' }, t('sa.colTime')),
            h('th', { scope: 'col' }, t('sa.colDir')),
            h('th', { scope: 'col' }, t('sa.colAlt')))),
        h('tbody', null, steps.map(([label, when, dir, alt]) => h('tr', null,
            h('th', { scope: 'row' }, label),
            h('td', null, when),
            h('td', null, dir),
            h('td', null, alt)))));
    return [
        table,
        maxHidden ? h('p', { class: 'note' }, t(item.maxBefore ? 'sa.maxBefore' : 'sa.maxAfter', {
            alt: fmt.deg(pass.max_el), time: fmt.timeSec(pass.max, tz)
        })) : null,
        computed ? h('p', { class: 'note' }, t('sa.computed')) : null
    ];
}

/** Duree visible et magnitude d'un passage. */
function passFacts(ctx, item) {
    const { t, fmt, kv } = ctx;
    return [
        kv(t('sa.duration'), fmt.duration(item.end - item.start)),
        kv(t('sa.mag'), fmt.known(item.pass.mag) ? fmt.mag(item.pass.mag) : t('sa.magUnknown'))
    ];
}

/**
 * Le trace d'un passage, a agrandir ; key distingue ses deux places dans la
 * page. Le prochain passage y figure deux fois : inList est vrai pour le trace
 * de la liste, dont le bouton porte alors un nom a lui.
 */
function plotOrNote(ctx, item, track, orbits, key, inList = false) {
    if (track) {
        const title = ctx.t('sa.plotFull', {
            name: item.name, day: ctx.fmt.day(item.start, ctx.tz), time: ctx.fmt.time(item.start, ctx.tz)
        });
        return zoomable(skyPlot(ctx, item, track), key, {
            title,
            name: inList ? ctx.t('sa.plotInList', { title }) : null,
            note: ctx.t('sa.plotHelp'),
            cls: 'sa-plot-zoom'
        });
    }
    return ctx.h('p', { class: 'note sa-plot-missing' },
        ctx.t(orbits.has(item.id) ? 'sa.plotMismatch' : 'sa.plotNoOrbit'));
}

function passCard(ctx, item, orbits) {
    const { h, fmt, tz } = ctx;
    const track = item.track;
    return h('article', {
        class: ['sa-pass', item.key === selectedKey ? 'is-selected' : null],
        id: `sa-pass-${item.key}`,
        tabindex: '-1'
    },
    h('h3', { class: 'sa-pass-title' },
        satShape(ctx, item.index, 16),
        h('span', { class: 'sa-pass-name' }, item.name),
        h('span', { class: 'sa-pass-time' }, fmt.time(item.start, tz))),
    h('div', { class: 'sa-pass-head' },
        h('div', { class: 'sa-pass-plot' }, plotOrNote(ctx, item, track, orbits, `sa-plot-${item.key}`, true)),
        h('div', { class: 'sa-pass-facts' }, passFacts(ctx, item))),
    stepsTable(ctx, item, track));
}

// --- Prochain passage ------------------------------------------------------------

function nextCard(ctx, feed, list, orbits) {
    const { t, h, fmt, tz, card, badge } = ctx;
    const title = [t('sa.next'), badge(feed, t('feed.data'))];
    if (list.length === 0) {
        return card(title, ctx.empty(t('sa.nextNone')));
    }
    const item = list[0];
    const track = item.track;
    const countdown = h('span', { class: 'sa-countdown' }, delayText(ctx, item));
    let done = false;
    // Le compte a rebours avance seul ; quand le passage est termine, la
    // rubrique est redessinee une fois pour presenter le suivant.
    ctx.every(1000, () => {
        if (ctx.nowSec() > item.end) {
            if (!done) {
                done = true;
                ctx.rerender();
            }
            return;
        }
        countdown.textContent = delayText(ctx, item);
    });
    return card(title,
        h('div', { class: 'sa-next' },
            h('div', { class: 'sa-next-main' },
                h('p', { class: 'sa-next-name' }, satShape(ctx, item.index, 20), item.name),
                h('p', { class: 'big sa-next-when' }, fmt.time(item.start, tz),
                    h('small', null, ` ${fmt.day(item.start, tz)}`)),
                h('p', { class: 'sa-next-delay' }, countdown)),
            h('div', { class: 'sa-next-plot' }, plotOrNote(ctx, item, track, orbits, 'sa-plot-next')),
            h('div', { class: 'sa-next-rows' }, passFacts(ctx, item), stepsTable(ctx, item, track))),
        track ? h('p', { class: 'note' }, t('sa.plotHelp')) : null);
}

// --- Visuel 7 : frise des dix jours ----------------------------------------------

/** Cle "annee-mois-jour" d'un instant dans le fuseau du site. */
function dayKey(ctx, when) {
    const parts = ctx.partsInZone(when, ctx.tz);
    return `${parts.year}-${parts.month}-${parts.day}`;
}

/** Nombre de jours que couvre la collecte des passages : dix si le fichier ne le dit pas bien. */
function passDays(feed) {
    const days = feed.data.days;
    return Number.isFinite(days) && days >= 1 && days <= 10 ? Math.round(days) : 10;
}

/** Les jours locaux de la fenetre des passages, du jour courant au dernier. */
function listDays(ctx, feed, list) {
    const nowSec = ctx.nowSec();
    const span = passDays(feed) * 86400;
    let last = (feed.fetched || nowSec) + span;
    for (const item of list) {
        last = Math.max(last, item.start);
    }
    // Une date abimee ne doit pas donner une liste de jours sans fin.
    last = Math.min(last, nowSec + 30 * 86400);
    const days = [];
    const seen = new Set();
    // Pas de six heures : aucun jour local ne peut etre saute, meme quand un
    // changement d'heure allonge ou raccourcit une journee.
    for (let at = nowSec; at <= last + 21600; at += 21600) {
        const stamp = Math.min(at, last);
        const key = dayKey(ctx, stamp);
        if (!seen.has(key)) {
            seen.add(key);
            days.push({ key, stamp, morning: [], evening: [] });
        }
    }
    const byKey = new Map(days.map((day) => [day.key, day]));
    for (const item of list) {
        const day = byKey.get(dayKey(ctx, item.start));
        if (day) {
            const hour = ctx.partsInZone(item.start, ctx.tz).hour;
            (hour < 12 ? day.morning : day.evening).push(item);
        }
    }
    return days;
}

function focusPass(key) {
    const target = document.getElementById(`sa-pass-${key}`);
    if (!target) {
        return;
    }
    for (const node of document.querySelectorAll('.sa-pass.is-selected')) {
        node.classList.remove('is-selected');
    }
    target.classList.add('is-selected');
    // Le jour de ce passage est peut-etre replie : on l'ouvre d'abord.
    const day = target.closest('details');
    if (day) {
        day.open = true;
    }
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
}

function passChip(ctx, item, isNext) {
    const { h, fmt, tz, t } = ctx;
    const plain = t('sa.chipLabel', {
        name: item.name, day: fmt.day(item.start, tz), time: fmt.time(item.start, tz), alt: fmt.deg(item.topAlt)
    });
    // La marque "prochain" est ecrite sur le bouton : son nom la dit aussi.
    const label = isNext ? t('sa.chipNext', { label: plain }) : plain;
    return h('button', {
        type: 'button',
        class: ['sa-chip', isNext ? 'is-next' : null],
        'aria-label': label,
        on: {
            click: () => {
                selectedKey = item.key;
                focusPass(item.key);
            }
        }
    },
    satShape(ctx, item.index, 14),
    h('span', { class: 'sa-chip-name' }, item.name),
    h('span', { class: 'sa-chip-time' }, fmt.time(item.start, tz)),
    h('span', { class: 'sa-chip-alt' }, fmt.deg(item.topAlt)),
    isNext ? h('span', { class: 'sa-chip-tag' }, t('sa.nextTag')) : null);
}

/** Satellites suivis que ce lieu ne verra jamais, et pourquoi. */
function tooLow(ctx, list, orbits) {
    const { t, h, fmt } = ctx;
    return [...orbits.values()].filter((orbit) => !list.some((item) => item.id === orbit.id))
        .map((orbit) => ({ name: ctx.satName(orbit.id, orbit.name), alt: sat.ceilingFrom(orbit, ctx.place) }))
        .filter(({ alt }) => alt < TOO_LOW)
        .map(({ name, alt }) => h('p', { class: 'note' }, t(ctx.place.lat > 0 ? 'sa.farSouth' : 'sa.farNorth', {
            name,
            site: ctx.place.name,
            limit: alt > 0 ? t('sa.low', { alt: fmt.deg(Math.ceil(alt)) }) : t('sa.under')
        })));
}

function overviewCard(ctx, feed, list, orbits) {
    const { t, h, fmt, tz, card, badge } = ctx;
    const days = listDays(ctx, feed, list);
    const nextKey = list.length > 0 ? list[0].key : null;
    const half = (label, items) => h('div', { class: 'sa-frise-half' },
        h('span', { class: 'sa-frise-label' }, label),
        h('div', { class: 'sa-frise-cell' },
            items.length > 0
                ? items.map((item) => passChip(ctx, item, item.key === nextKey))
                : h('span', { class: 'sa-frise-nothing' }, t('common.none'))));
    const rows = days.map((day) => {
        const none = day.morning.length + day.evening.length === 0;
        return h('li', { class: ['sa-frise-row', none ? 'is-empty' : null] },
            h('span', { class: 'sa-frise-day' }, fmt.day(day.stamp, tz)),
            none
                ? h('span', { class: 'sa-frise-none' }, t('sa.noPass'))
                : [half(t('sa.morning'), day.morning), half(t('sa.evening'), day.evening)]);
    });
    const title = t('sa.overview', { days: passDays(feed) });
    return card([title, badge(feed, t('feed.data'))],
        h('p', { class: 'note' }, t('sa.overviewHint')),
        h('ul', { class: 'sa-frise', 'aria-label': title }, rows),
        tooLow(ctx, list, orbits));
}

function detailsCard(ctx, feed, list, orbits) {
    const { t, h, fmt, tz, card, badge } = ctx;
    const groups = [];
    for (const item of list) {
        const key = dayKey(ctx, item.start);
        if (groups.length === 0 || groups[groups.length - 1].key !== key) {
            groups.push({ key, stamp: item.start, items: [] });
        }
        groups[groups.length - 1].items.push(item);
    }
    // Les deux premiers jours sont ouverts, les suivants replies pour garder
    // une page courte. Un jour ouvert ou referme a la main le reste.
    const dayBlock = (group, position) => {
        const holdsSelected = group.items.some((item) => item.key === selectedKey);
        const open = dayOpen.has(group.key) ? dayOpen.get(group.key) : position < 2;
        const count = group.items.length === 1
            ? t('sa.count1')
            : t('sa.countN', { n: group.items.length });
        return h('details', {
            class: 'sa-day',
            open: open || holdsSelected,
            on: { toggle: (event) => dayOpen.set(group.key, event.target.open) }
        },
        h('summary', { class: 'sa-day-title' },
            h('span', { class: 'sa-day-name' }, fmt.day(group.stamp, tz)), ' ',
            h('span', { class: 'sa-day-count' }, count)),
        h('div', { class: 'sa-pass-list' }, group.items.map((item) => passCard(ctx, item, orbits))));
    };
    // L'aide de lecture des traces figure deja dans le bloc du prochain
    // passage quand celui-ci en montre un.
    const helpHere = !list[0].track && list.some((item) => item.track);
    return card([t('sa.details'), badge(feed, t('feed.data'))],
        groups.map(dayBlock),
        helpHere ? h('p', { class: 'note' }, t('sa.plotHelp')) : null,
        h('p', { class: 'note' }, t('sa.passNote')));
}

// --- Visuel 8 : carte du monde ---------------------------------------------------
// Projection equirectangulaire : un degre vaut une unite du dessin. Les terres
// sont dessinees une fois ; toutes les cinq secondes, seuls les traces, les
// cercles de visibilite, la zone de nuit, les reperes et les valeurs changent.

function mapX(lon) {
    return lon + 180;
}

function mapY(lat) {
    return 90 - lat;
}

/**
 * Trace d'un contour ferme. Un contour qui franchit l'antimeridien saute de
 * plus de 180 degres d'un point au suivant : trace tel quel, il barrerait
 * toute la carte. Ses longitudes sont donc deroulees sans saut, et il est
 * dessine a sa place puis decale d'un tour de chaque cote : le cadre du dessin
 * coupe ce qui depasse.
 */
function ringPath(ctx, ring) {
    const lons = [];
    let shift = 0;
    ring.forEach((point, i) => {
        if (i > 0) {
            const step = point[0] - ring[i - 1][0];
            if (step > 180) {
                shift -= 360;
            } else if (step < -180) {
                shift += 360;
            }
        }
        lons.push(point[0] + shift);
    });
    const crosses = lons.some((lon) => lon < -180.001 || lon > 180.001);
    // Un contour qui fait le tour du pole (Antarctique) ne se referme pas sur
    // lui-meme : il est ferme par le bord de la carte.
    const turn = lons[lons.length - 1] - lons[0];
    const pole = Math.abs(turn) > 180 ? (ring[0][1] < 0 ? -90 : 90) : null;
    let d = '';
    for (const offset of crosses || pole !== null ? [-360, 0, 360] : [0]) {
        ring.forEach((point, i) => {
            d += `${i === 0 ? 'M' : 'L'}${ctx.px(mapX(lons[i] + offset))} ${ctx.px(mapY(point[1]))}`;
        });
        if (pole !== null) {
            d += `L${ctx.px(mapX(lons[lons.length - 1] + offset))} ${mapY(pole)}L${ctx.px(mapX(lons[0] + offset))} ${mapY(pole)}`;
        }
        d += 'Z';
    }
    return d;
}

/** Trace des terres du catalogue, calcule une seule fois par visite. */
function landPath(ctx, world) {
    if (landCache && landCache.source === world) {
        return landCache.d;
    }
    const d = world.land.map((polygon) => polygon.map((ring) => ringPath(ctx, ring)).join('')).join('');
    landCache = { source: world, d };
    return d;
}

/**
 * Trace passant par une suite de points { lat, lon }. Au passage de
 * l'antimeridien, le trait sort par un bord de la carte et rentre par l'autre.
 */
function lonLatPath(ctx, points) {
    const out = [];
    let prev = null;
    for (const point of points) {
        if (prev && Math.abs(point.lon - prev.lon) > 180) {
            const east = prev.lon > 0;
            const unwrapped = point.lon + (east ? 360 : -360);
            const share = ((east ? 180 : -180) - prev.lon) / (unwrapped - prev.lon);
            const lat = prev.lat + share * (point.lat - prev.lat);
            out.push([east ? 360 : 0, mapY(lat)], null, [east ? 0 : 360, mapY(lat)]);
        }
        out.push([mapX(point.lon), mapY(point.lat)]);
        prev = point;
    }
    return ctx.pathFrom(out);
}

/** Cercle de rayon donne (degres d'arc) autour d'un point de la sphere. */
function circlePoints(lat, lon, radius) {
    const points = [];
    const phi = lat * RAD;
    const rho = radius * RAD;
    for (let bearing = 0; bearing <= 360; bearing += 6) {
        const theta = bearing * RAD;
        const lat2 = Math.asin(Math.sin(phi) * Math.cos(rho) + Math.cos(phi) * Math.sin(rho) * Math.cos(theta));
        const lon2 = lon * RAD + Math.atan2(
            Math.sin(theta) * Math.sin(rho) * Math.cos(phi),
            Math.cos(rho) - Math.sin(phi) * Math.sin(lat2));
        points.push({ lat: lat2 / RAD, lon: wrapLon(lon2 / RAD) });
    }
    return points;
}

/** Contour de la partie de la Terre ou le Soleil est sous l'horizon. */
function nightPath(ctx, sun) {
    // A l'equinoxe exact la formule diverge : on s'en ecarte d'un rien.
    let dec = sun.lat;
    if (Math.abs(dec) < 0.05) {
        dec = dec < 0 ? -0.05 : 0.05;
    }
    // La nuit entoure le pole oppose au Soleil.
    const edge = dec > 0 ? 180 : 0;
    let d = `M0 ${edge}`;
    for (let lon = -180; lon <= 180; lon += 3) {
        const lat = Math.atan(-Math.cos((lon - sun.lon) * RAD) / Math.tan(dec * RAD)) / RAD;
        d += `L${mapX(lon)} ${ctx.px(mapY(lat))}`;
    }
    return `${d}L360 ${edge}Z`;
}

function coordText(ctx, value, positive, negative) {
    const letter = ctx.fmt.compass(value >= 0 ? positive : negative);
    return `${ctx.fmt.deg(Math.abs(value), 1)} ${letter}`;
}

/** Place un repere de la surcouche, en pourcentage de la carte. */
function placePin(pin, lat, lon) {
    const x = mapX(lon) / 3.6;
    pin.style.setProperty('left', `${x.toFixed(2)}%`);
    pin.style.setProperty('top', `${(mapY(lat) / 1.8).toFixed(2)}%`);
    // Pres du bord droit, l'etiquette passe a gauche du repere.
    pin.classList.toggle('is-left', x > 78);
}

function mapCard(ctx, tle, orbits, world) {
    const { t, h, s, fmt, tz, card, badge, kv } = ctx;
    const title = [t('sa.map'), badge(tle, t('sa.orbits'))];
    if (tle.state !== 'ok') {
        return card(title, ctx.feedMessage(tle));
    }
    const order = Array.isArray(ctx.app.satellites) ? ctx.app.satellites : [];
    const svg = ctx.svgRoot(360, 180, t('sa.mapTitle'), { class: 'sa-map-svg' });
    svg.appendChild(s('rect', { class: 'sa-sea', x: 0, y: 0, width: 360, height: 180 }));
    if (world && Array.isArray(world.land)) {
        svg.appendChild(s('path', { class: 'sa-land', d: landPath(ctx, world), 'fill-rule': 'evenodd' }));
    }
    for (const lat of [-60, -30, 0, 30, 60]) {
        svg.appendChild(s('line', { class: 'sa-graticule', x1: 0, y1: mapY(lat), x2: 360, y2: mapY(lat) }));
    }
    for (let lon = -120; lon <= 120; lon += 60) {
        svg.appendChild(s('line', { class: 'sa-graticule', x1: mapX(lon), y1: 0, x2: mapX(lon), y2: 180 }));
    }
    const night = svg.appendChild(s('path', { class: 'sa-night' }));
    const sunMark = svg.appendChild(s('circle', { class: 'sa-sun', r: 3 }));

    const overlay = h('div', { class: 'sa-pins' });
    const sitePin = h('div', { class: 'sa-pin sa-pin-site' },
        siteShape(ctx, 18), h('span', { class: 'sa-pin-label' }, ctx.place.name));
    placePin(sitePin, ctx.place.lat, ctx.place.lon);
    overlay.appendChild(sitePin);

    // Un jeu de noeuds par satellite, mis a jour par tick().
    const live = [];
    const panels = [];
    (tle.data.sats || []).forEach((entry, position) => {
        const index = order.indexOf(entry.id) >= 0 ? order.indexOf(entry.id) : position;
        const name = ctx.satName(entry.id, entry.name);
        // Une orbite lisible mais incoherente ne donne aucune position : elle
        // est traitee comme une orbite absente.
        const known = orbits.get(entry.id);
        const body = known && sat.stateAt(known, ctx.now()) ? known : null;
        const epoch = sat.epochOf(entry.line1 || '');
        const old = epoch && ctx.nowSec() - epoch.getTime() / 1000 > OLD_ORBIT_S;
        const value = () => h('span', { class: 'kv-value' }, '-');
        const nodes = {
            lat: value(), lon: value(), height: value(), light: value(), seen: value()
        };
        const row = (label, node) => h('div', { class: 'kv' }, h('span', { class: 'kv-label' }, label), node);
        panels.push(h('div', { class: 'sa-live' },
            h('h3', { class: 'sa-live-name' }, satShape(ctx, index, 16), name),
            body ? [
                row(t('sa.lat'), nodes.lat),
                row(t('sa.lon'), nodes.lon),
                row(t('sa.height'), nodes.height),
                row(t('sa.light'), nodes.light),
                row(t('sa.fromSite'), nodes.seen)
            ] : h('p', { class: 'note' }, t('sa.bad')),
            epoch ? kv(t('sa.epoch'), fmt.dateTime(epoch, tz)) : null,
            old ? h('p', { class: 'note sa-warning' }, ctx.levelShape('fair'), ' ', t('sa.old')) : null));
        if (!body) {
            return;
        }
        const pin = h('div', { class: 'sa-pin sa-pin-sat' },
            satShape(ctx, index, 18), h('span', { class: 'sa-pin-label' }, name));
        overlay.appendChild(pin);
        live.push({
            body,
            nodes,
            pin,
            past: svg.appendChild(s('path', { class: 'sa-track sa-track-past' })),
            next: svg.appendChild(s('path', { class: 'sa-track sa-track-next' })),
            foot: svg.appendChild(s('path', { class: 'sa-foot' }))
        });
    });

    function tick() {
        const date = ctx.now();
        const nowSec = date.getTime() / 1000;
        const sun = ctx.sky.sunOver(date);
        night.setAttribute('d', nightPath(ctx, sun));
        sunMark.setAttribute('cx', ctx.px(mapX(sun.lon)));
        sunMark.setAttribute('cy', ctx.px(mapY(sun.lat)));
        for (const item of live) {
            const state = sat.stateAt(item.body, date);
            if (!state) {
                item.pin.hidden = true;
                item.nodes.seen.textContent = t('sa.bad');
                continue;
            }
            item.pin.hidden = false;
            placePin(item.pin, state.lat, state.lon);
            item.past.setAttribute('d', lonLatPath(ctx,
                sat.groundTrack(item.body, nowSec - TRACK_PAST_S, nowSec, TRACK_STEP_S)));
            item.next.setAttribute('d', lonLatPath(ctx,
                sat.groundTrack(item.body, nowSec, nowSec + TRACK_NEXT_S, TRACK_STEP_S)));
            item.foot.setAttribute('d', lonLatPath(ctx,
                circlePoints(state.lat, state.lon, sat.footprintRadius(state.height))));
            item.nodes.lat.textContent = coordText(ctx, state.lat, 0, 180);
            item.nodes.lon.textContent = coordText(ctx, state.lon, 90, 270);
            item.nodes.height.textContent = fmt.distKm(state.height);
            item.nodes.light.textContent = t(state.lit ? 'sa.lit' : 'sa.shadow');
            const look = sat.lookFrom(state, ctx.place);
            item.nodes.seen.textContent = look.alt > 0
                ? t('sa.above', {
                    alt: fmt.deg(look.alt), dir: fmt.compass(look.az), az: fmt.deg(look.az), dist: fmt.distKm(look.range)
                })
                : t('sa.below');
        }
    }
    tick();
    ctx.every(5000, tick);

    const legendItem = (mark, key) => h('li', null, mark, t(key));
    const sample = (cls) => {
        const icon = ctx.svgRoot(26, 10, '', { class: 'sa-sample', 'aria-hidden': 'true', role: null, 'aria-label': null });
        icon.appendChild(s('path', { class: cls, d: 'M1 5H25' }));
        return icon;
    };
    return card(title,
        // La carte avance toute seule : sa copie agrandie la suit, a la seconde.
        zoomable(h('div', { class: 'sa-map' }, svg, overlay), 'sa-map', {
            label: t('sa.mapTitle'), title: t('sa.map'), note: t('sa.mapNote'), live: 1000
        }),
        world ? null : h('p', { class: 'note' }, t('sa.noLand')),
        h('ul', { class: 'legend' },
            legendItem(sample('sa-track sa-track-past'), 'sa.legPast'),
            legendItem(sample('sa-track sa-track-next'), 'sa.legNext'),
            legendItem(sample('sa-foot'), 'sa.legFoot'),
            legendItem(h('span', { class: 'swatch sa-night-swatch' }), 'sa.legNight'),
            legendItem(h('span', { class: 'swatch sa-sun-swatch' }), 'sa.legSun'),
            legendItem(siteShape(ctx, 16), 'sa.legSite')),
        h('div', { class: 'sa-live-list' }, panels),
        h('p', { class: 'note' }, t('sa.mapNote')));
}

// --- Rubrique ----------------------------------------------------------------------

export async function render(root, ctx) {
    const [passes, tle, world] = await Promise.all([
        ctx.feed('passes'),
        ctx.feed('tle'),
        ctx.catalog('world').catch(() => null)
    ]);
    const orbits = readOrbits(tle);
    const stale = (node, feed) => {
        node.classList.toggle('is-stale-block', feed.stale === true);
        return node;
    };

    if (passes.state === 'ok') {
        const list = collectPasses(ctx, passes.data);
        for (const item of list) {
            item.track = visiblePath(ctx, item, orbits);
        }
        if (selectedKey && !list.some((item) => item.key === selectedKey)) {
            selectedKey = null;
        }
        root.appendChild(stale(ctx.safe(() => nextCard(ctx, passes, list, orbits)), passes));
        root.appendChild(stale(ctx.safe(() => overviewCard(ctx, passes, list, orbits)), passes));
        if (list.length > 0) {
            root.appendChild(stale(ctx.safe(() => detailsCard(ctx, passes, list, orbits)), passes));
        }
    } else if (passes.state !== 'off') {
        root.appendChild(ctx.card(ctx.t('sa.next'), ctx.feedMessage(passes)));
    }
    if (tle.state !== 'off') {
        root.appendChild(stale(ctx.safe(() => mapCard(ctx, tle, orbits, world)), tle));
    }
}
