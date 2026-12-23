// =============================================================================
// Astro 1.0.0 - rubrique "Planetes"
//
//   - le tableau des planetes : magnitude, hauteur, lever, culmination,
//     coucher, constellation, elongation, et un verdict pour ce soir
//   - visuel 5 : Jupiter et ses quatre lunes, puis l'ouverture des anneaux de
//     Saturne
//   - visuel 6 : le Systeme solaire vu de dessus
//
// Toutes les positions viennent d'Astronomy Engine. Ce module n'ajoute que la
// geometrie des dessins : projection sur le plan du ciel, mise a l'echelle.
// =============================================================================

/* global Astronomy */

export const css = 'css/tab-planets.css';

export const strings = {
    fr: {
        'pl.table': 'Les planètes ce soir',
        'pl.windowNote': 'Verdict calculé sur la nuit utile (Soleil sous -6°), de {from} à {to}, pour une hauteur minimale de {min}.',
        'pl.noWindow': 'Pas de nuit utile en ce moment à cette latitude : aucun verdict.',
        'pl.col.planet': 'Planète',
        'pl.col.tonight': 'Ce soir',
        'pl.col.alt': 'En ce moment',
        'pl.col.const': 'Constellation',
        'pl.col.elong': 'Écart au Soleil',
        'pl.altNow': '{alt}, {dir}',
        'pl.belowNow': 'sous l’horizon',
        'pl.transitValue': '{time}, à {alt}',
        'pl.elongValue': '{angle}, {side}',
        'pl.side.morning': 'matin',
        'pl.side.evening': 'soir',
        'pl.v.visible': 'Visible ce soir',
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
        'pl.computed': 'Positions calculées dans votre navigateur avec Astronomy Engine, pour {site}.',
        'pl.jup.title': 'Jupiter et ses quatre lunes',
        'pl.jup.group': 'Instant affiché',
        'pl.jup.back': '- 1 h',
        'pl.jup.now': 'Maintenant',
        'pl.jup.fwd': '+ 1 h',
        'pl.jup.at': 'Le {date}',
        'pl.jup.viewGroup': 'Orientation du dessin',
        'pl.jup.viewNorth': 'Nord céleste en haut',
        'pl.jup.viewSky': 'Comme dans le ciel',
        'pl.jup.label': 'Jupiter et ses lunes vus depuis {site} le {date}',
        'pl.jup.east': 'E',
        'pl.jup.west': 'O',
        'pl.jup.north': 'N',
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
        'pl.jup.visible': 'visible',
        'pl.jup.transit': 'devant le disque',
        'pl.jup.occulted': 'cachée derrière Jupiter',
        'pl.jup.eclipsed': 'dans l’ombre de Jupiter',
        'pl.jup.noteNorth': 'Nord céleste en haut, est à gauche. Les lunes s’alignent sur l’équateur de Jupiter, penché par rapport à l’est-ouest du ciel. Écarts en rayons de Jupiter.',
        'pl.jup.noteSky': 'Zénith en haut : la disposition que montrent des jumelles depuis {site}. Écarts en rayons de Jupiter.',
        'pl.jup.noteBelow': 'Jupiter est sous l’horizon à cet instant : le dessin est présenté nord céleste en haut. Écarts en rayons de Jupiter.',
        'pl.sat.title': 'Anneaux de Saturne',
        'pl.sat.tilt': 'Inclinaison des anneaux',
        'pl.sat.face': 'Face tournée vers la Terre',
        'pl.sat.north': 'face nord',
        'pl.sat.south': 'face sud',
        'pl.sat.label': 'Saturne : anneaux inclinés de {tilt}, {face} tournée vers la Terre',
        'pl.sat.edge': 'Anneaux presque vus par la tranche : ils sont difficiles à distinguer.',
        'pl.sat.note': 'Dessin de principe : anneaux à l’horizontale, nord de Saturne en haut. À 0° les anneaux se présentent par la tranche ; ils s’ouvrent au plus de 27° environ.',
        'pl.sys.title': 'Système solaire vu de dessus',
        'pl.sys.label': 'Position des planètes autour du Soleil le {date}, vues depuis le nord de l’écliptique',
        'pl.sys.vernal': 'point vernal',
        'pl.sys.note': 'Vue depuis le nord de l’écliptique : les planètes tournent dans le sens inverse des aiguilles d’une montre. Les angles sont exacts ; les distances sont resserrées (échelle logarithmique) et les orbites dessinées en cercles. Le trait pointillé prolonge la ligne Soleil-Terre : une planète extérieure proche de ce trait est à l’opposition.',
        'pl.sys.col.lon': 'Longitude',
        'pl.sys.col.sun': 'Distance au Soleil',
        'pl.sys.col.earth': 'Distance à la Terre',
        'pl.au': '{value} UA'
    },
    en: {
        'pl.table': 'The planets tonight',
        'pl.windowNote': 'Verdict computed over the usable night (Sun below -6°), from {from} to {to}, for a minimum altitude of {min}.',
        'pl.noWindow': 'No usable night at this latitude right now: no verdict.',
        'pl.col.planet': 'Planet',
        'pl.col.tonight': 'Tonight',
        'pl.col.alt': 'Right now',
        'pl.col.const': 'Constellation',
        'pl.col.elong': 'Angle from the Sun',
        'pl.altNow': '{alt}, {dir}',
        'pl.belowNow': 'below the horizon',
        'pl.transitValue': '{time}, at {alt}',
        'pl.elongValue': '{angle}, {side}',
        'pl.side.morning': 'morning',
        'pl.side.evening': 'evening',
        'pl.v.visible': 'Visible tonight',
        'pl.v.low': 'Below the minimum altitude',
        'pl.v.brief': 'Too brief',
        'pl.v.sun': 'Too close to the Sun',
        'pl.v.below': 'Below the horizon tonight',
        'pl.v.none': 'No usable night',
        'pl.v.faint': 'Too faint here',
        'pl.d.window': 'Above {min} from {from} to {to}, highest at {time} ({alt}).',
        'pl.d.brief': 'Above {min} for a few minutes only, highest at {time} ({alt}).',
        'pl.d.low': 'Does not rise above {alt} during the usable night.',
        'pl.d.sun': 'Only {angle} from the Sun.',
        'pl.d.needed': 'Magnitude {mag}: an instrument is needed here.',
        'pl.d.faintEye': 'Magnitude {mag}: beyond the naked eye.',
        'pl.d.faintGear': 'Magnitude {mag}: beyond the equipment of this site.',
        'pl.computed': 'Positions computed in your browser with Astronomy Engine, for {site}.',
        'pl.jup.title': 'Jupiter and its four moons',
        'pl.jup.group': 'Displayed time',
        'pl.jup.back': '- 1 h',
        'pl.jup.now': 'Now',
        'pl.jup.fwd': '+ 1 h',
        'pl.jup.at': 'On {date}',
        'pl.jup.viewGroup': 'Drawing orientation',
        'pl.jup.viewNorth': 'Celestial north up',
        'pl.jup.viewSky': 'As seen in the sky',
        'pl.jup.label': 'Jupiter and its moons seen from {site} on {date}',
        'pl.jup.east': 'E',
        'pl.jup.west': 'W',
        'pl.jup.north': 'N',
        'pl.jup.zenith': 'zenith',
        'pl.jup.scale': '10 Jupiter radii',
        'pl.moon.io': 'Io',
        'pl.moon.europa': 'Europa',
        'pl.moon.ganymede': 'Ganymede',
        'pl.moon.callisto': 'Callisto',
        'pl.jup.col.moon': 'Moon',
        'pl.jup.col.pos': 'Offset from Jupiter',
        'pl.jup.col.state': 'State',
        'pl.jup.posEast': '{n} radii east',
        'pl.jup.posWest': '{n} radii west',
        'pl.jup.visible': 'visible',
        'pl.jup.transit': 'in front of the disc',
        'pl.jup.occulted': 'hidden behind Jupiter',
        'pl.jup.eclipsed': 'in the shadow of Jupiter',
        'pl.jup.noteNorth': 'Celestial north up, east to the left. The moons line up along the equator of Jupiter, which is tilted from the east-west line of the sky. Offsets in Jupiter radii.',
        'pl.jup.noteSky': 'Zenith up: the layout binoculars show from {site}. Offsets in Jupiter radii.',
        'pl.jup.noteBelow': 'Jupiter is below the horizon at this time: the drawing is shown with celestial north up. Offsets in Jupiter radii.',
        'pl.sat.title': 'Rings of Saturn',
        'pl.sat.tilt': 'Ring tilt',
        'pl.sat.face': 'Face turned toward Earth',
        'pl.sat.north': 'north face',
        'pl.sat.south': 'south face',
        'pl.sat.label': 'Saturn: rings tilted by {tilt}, {face} turned toward Earth',
        'pl.sat.edge': 'Rings almost edge-on: they are hard to make out.',
        'pl.sat.note': 'Schematic drawing: rings horizontal, north of Saturn up. At 0° the rings are edge-on; they open to about 27° at most.',
        'pl.sys.title': 'Solar System seen from above',
        'pl.sys.label': 'Position of the planets around the Sun on {date}, seen from north of the ecliptic',
        'pl.sys.vernal': 'vernal equinox',
        'pl.sys.note': 'Seen from north of the ecliptic: the planets move counterclockwise. Angles are exact; distances are compressed (logarithmic scale) and orbits drawn as circles. The dashed line extends the Sun-Earth line: an outer planet close to it is at opposition.',
        'pl.sys.col.lon': 'Longitude',
        'pl.sys.col.sun': 'Distance from the Sun',
        'pl.sys.col.earth': 'Distance from Earth',
        'pl.au': '{value} AU'
    }
};

// --- Etat de l'interface -----------------------------------------------------

// Heures ajoutees a l'instant present pour faire tourner les lunes de Jupiter.
let jupiterShift = 0;

// Orientation du dessin de Jupiter : "north" (nord celeste en haut) ou "sky"
// (zenith en haut, comme on le voit depuis le site).
let jupiterMode = 'north';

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
    return sameDay(ctx, date, ctx.now()) ? ctx.fmt.time(date, ctx.tz) : ctx.fmt.dateTime(date, ctx.tz);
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
 * Verdict d'une planete pour ce soir : { level, label, detail }.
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
        return { level: 'good', label: t('pl.v.visible'), detail };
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
                    h('td', null, text.alt),
                    h('td', null, text.rise),
                    h('td', null, text.transit),
                    h('td', null, text.set),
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
        h('p', { class: 'note pl-table-note' }, note),
        h('p', { class: 'note' }, t('pl.computed', { site: ctx.place.name })));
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
    // Une etiquette peut toucher le point qu'elle nomme (zone marquee "owner").
    const hits = (a, b) => !(b.owner && b.owner === a.mark) &&
        a.x0 - 4 < b.x1 && b.x0 - 4 < a.x1 && Math.abs(a.y - b.y) < 12;
    return options.map((choices) => {
        const chosen = choices.find((trial) => !placed.some((other) => hits(trial, other))) || choices[0];
        placed.push(chosen);
        return chosen;
    });
}

/** Les memes places decalees vers le bas et vers le haut, de plus en plus loin. */
function shifted(label) {
    return [0, 12, -12, 24, -24, 36, -36].map((step) => ({ ...label, y: label.y + step }));
}

/** Largeur approchee d'un texte de 11,5 unites de haut. */
function textWidth(text) {
    return text.length * 6.3 + 4;
}

// --- Visuel 5a : Jupiter et ses lunes ------------------------------------------

/**
 * Jupiter et ses lunes sur le plan du ciel, a un instant, en rayons de
 * Jupiter : x vers la droite du dessin, y vers le haut. La lumiere met une
 * quarantaine de minutes a nous parvenir : les lunes sont donc calculees a
 * l'instant ou elle les a quittees.
 *   zenithUp  vrai si le haut du dessin est le zenith du site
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

    const hor = ctx.sky.horizontal('Jupiter', date, ctx.observer);
    const zenithUp = jupiterMode === 'sky' && hor.alt > 0;
    const zenith = arr(Astronomy.RotateVector(
        Astronomy.Rotation_HOR_EQJ(time, ctx.observer), new Astronomy.Vector(0, 0, 1, time)));
    const up = zenithUp ? across(zenith) : north;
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
        const ox = 24;
        const oy = H - 40;
        const n = view.north;
        const e = { x: -n.y, y: n.x };
        svg.appendChild(s('path', {
            class: 'axis',
            d: `M${px(ox + e.x * 15)} ${px(oy - e.y * 15)}L${ox} ${oy}L${px(ox + n.x * 15)} ${px(oy - n.y * 15)}`
        }));
        svg.appendChild(s('text', {
            x: px(ox + n.x * 22), y: px(oy - n.y * 22 + 4), 'text-anchor': 'middle'
        }, t('pl.jup.north')));
        svg.appendChild(s('text', {
            x: px(ox + e.x * 22), y: px(oy - e.y * 22 + 4), 'text-anchor': 'middle'
        }, t('pl.jup.east')));
        fixed.push({ x0: 0, x1: 50, y: oy - 12 }, { x0: 0, x1: 50, y: oy }, { x0: 0, x1: 50, y: oy + 12 });
    } else {
        // Nord en haut : l'axe est-ouest du ciel passe par Jupiter.
        svg.appendChild(s('line', { class: 'grid-line', x1: 16, y1: cy, x2: W - 16, y2: cy }));
        svg.appendChild(s('text', { class: 'label-strong', x: 3, y: cy + 4 }, t('pl.jup.east')));
        svg.appendChild(s('text', { class: 'label-strong', x: W - 3, y: cy + 4, 'text-anchor': 'end' }, t('pl.jup.west')));
        svg.appendChild(s('text', { class: 'label-strong', x: cx, y: 12, 'text-anchor': 'middle' }, t('pl.jup.north')));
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

function jupiterCard(ctx, jupiter) {
    const { t, h, fmt, tz } = ctx;
    const stage = h('div', { class: 'pl-stage' });
    const stamp = h('p', { class: 'pl-stamp' });
    const note = h('p', { class: 'note' });
    const body = h('tbody', null);
    const button = (label, handler) => h('button', { type: 'button', class: 'tool pl-btn', on: { click: handler } }, label);
    const nowButton = button(t('pl.jup.now'), () => shift(0, true));
    const northButton = button(t('pl.jup.viewNorth'), () => orient('north'));
    const skyButton = button(t('pl.jup.viewSky'), () => orient('sky'));

    function paint() {
        const date = new Date(ctx.now().getTime() + jupiterShift * 3600000);
        const view = jupiterView(ctx, date);
        ctx.fill(stage, jupiterDrawing(ctx, view));
        stamp.textContent = t('pl.jup.at', { date: fmt.dateTime(date, tz) });
        nowButton.setAttribute('aria-pressed', jupiterShift === 0 ? 'true' : 'false');
        northButton.setAttribute('aria-pressed', jupiterMode === 'north' ? 'true' : 'false');
        skyButton.setAttribute('aria-pressed', jupiterMode === 'sky' ? 'true' : 'false');
        let key = 'pl.jup.noteNorth';
        if (jupiterMode === 'sky') {
            key = view.zenithUp ? 'pl.jup.noteSky' : 'pl.jup.noteBelow';
        }
        note.textContent = t(key, { site: ctx.place.name });
        ctx.fill(body, view.moons.map((moon) => h('tr', null,
            h('th', { scope: 'row' }, t(`pl.moon.${moon.key}`)),
            h('td', null, t(moon.east ? 'pl.jup.posEast' : 'pl.jup.posWest', { n: fmt.num(moon.gap, 1) })),
            h('td', null, t(`pl.jup.${moon.state}`)))));
    }

    function shift(hours, absolute) {
        jupiterShift = absolute ? hours : Math.max(-240, Math.min(240, jupiterShift + hours));
        paint();
    }

    function orient(mode) {
        jupiterMode = mode;
        paint();
    }

    paint();
    return ctx.card(t('pl.jup.title'),
        h('div', { class: 'pl-controls', role: 'group', 'aria-label': t('pl.jup.group') },
            button(t('pl.jup.back'), () => shift(-1, false)),
            nowButton,
            button(t('pl.jup.fwd'), () => shift(1, false)),
            stamp),
        h('div', { class: 'pl-controls', role: 'group', 'aria-label': t('pl.jup.viewGroup') }, northButton, skyButton),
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
    const svg = ctx.svgRoot(W, H, t('pl.sat.label', { tilt: fmt.deg(Math.abs(tilt), 1), face: t(faceKey) }), { class: 'chart pl-sat' });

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
        saturnDrawing(ctx, tilt, faceKey),
        kv(t('pl.sat.tilt'), fmt.deg(Math.abs(tilt), 2)),
        kv(t('pl.sat.face'), t(faceKey)),
        kv(t('common.mag'), fmt.mag(saturn.mag)),
        Math.abs(tilt) < 2 ? h('p', { class: 'note' }, t('pl.sat.edge')) : null,
        h('p', { class: 'note' }, t('pl.sat.note')),
        tonightLine(ctx, saturn));
}

// --- Visuel 6 : Systeme solaire vu de dessus -----------------------------------

/** Rayon d'une orbite sur le dessin : echelle logarithmique, de Mercure a Neptune. */
function orbitRadius(au) {
    return 24 + 57.1 * (Math.log10(au) - Math.log10(0.387));
}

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

function systemCard(ctx, rows) {
    const { t, h, fmt } = ctx;
    const date = ctx.now();
    const byName = new Map(rows.map((row) => [row.body, row]));
    const bodies = ORBITS.map(([body, orbit]) => {
        const helio = Astronomy.HelioVector(body, date);
        return {
            body,
            orbit,
            lon: Astronomy.Ecliptic(helio).elon,
            sunDist: helio.Length(),
            earthDist: byName.has(body) ? byName.get(body).earthDist : null
        };
    });
    const au = (value) => (fmt.known(value) ? t('pl.au', { value: fmt.num(value, 2) }) : '-');
    return ctx.card(t('pl.sys.title'),
        h('div', { class: 'pl-sys-layout' },
            h('div', { class: 'pl-sys-drawing' }, systemDrawing(ctx, date, bodies)),
            h('div', { class: 'table-wrap' },
                h('table', { class: 'data pl-sys-table' },
                    h('thead', null, h('tr', null,
                        h('th', { scope: 'col' }, t('pl.col.planet')),
                        h('th', { scope: 'col' }, t('pl.sys.col.lon')),
                        h('th', { scope: 'col' }, t('pl.sys.col.sun')),
                        h('th', { scope: 'col' }, t('pl.sys.col.earth')))),
                    h('tbody', null, bodies.map((b) => h('tr', null,
                        h('th', { scope: 'row', class: 'pl-name' }, glyph(ctx, b.body), t(`planet.${b.body}`)),
                        h('td', null, fmt.deg(b.lon)),
                        h('td', null, au(b.sunDist)),
                        h('td', null, au(b.earthDist)))))))),
        h('p', { class: 'note' }, t('pl.sys.note')));
}

// --- Rubrique ------------------------------------------------------------------

export async function render(root, ctx) {
    const { h } = ctx;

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
    root.appendChild(h('div', { class: 'grid-2' },
        jupiterCard(ctx, byName.get('Jupiter')),
        saturnCard(ctx, byName.get('Saturn'))));
    root.appendChild(systemCard(ctx, rows));
}
