// =============================================================================
// Astro Board - la Terre vue de l'espace
//
// Les photos que la camera EPIC de la NASA prend a bord du satellite DSCOVR,
// au fil d'une journee. Deux vues, au choix du visiteur :
//   - les photos elles-memes, qu'un curseur fait defiler ;
//   - un globe en 3D fait de ces photos (js/globe.js), avec le jour et la nuit,
//     et les satellites, a l'heure presente ou a une autre.
// Chaque site de la conf y est marque a sa place.
//
// Le satellite se tient entre la Terre et le Soleil, a plus d'un million de
// kilometres : il voit toujours la face eclairee, nord en haut. Le fichier de
// donnees donne, pour chaque photo, le point de la Terre qu'il avait en face de
// lui et sa distance. Cela suffit pour placer un lieu : une projection sur la
// face visible de la sphere.
//
// Les textes sont dans js/tab-space.js, les styles dans css/tab-space.css.
// =============================================================================

import { earthScene, facing, globeSkin, hiddenPoles, inReach, spin } from './globe.js?v=1.0.0-12';
import { openLightbox, zoomButton } from './lightbox.js?v=1.0.0-12';
import { skyWhenReady } from './orrery.js?v=1.0.0-12';
import { makeSat, stateAt } from './sat.js?v=1.0.0-12';
import { eased, makeScene } from './scene3d.js?v=1.0.0-12';

const RAD = Math.PI / 180;
const EARTH_KM = 6378.137;
const SIDE_PX = 1080;       // cote des photos, en pixels
// Echelle des photos, en pixels par degre : mesuree sur le bord du disque de six
// photos prises entre 1,38 et 1,57 million de kilometres, puis verifiee en y
// superposant le trace des cotes.
const PX_PER_DEG = 1734;
const MARGIN = 1.02;        // rayon du cadre, celui de la Terre valant 1
// Plus pres du bord, un lieu est trop ecrase pour etre montre.
const EDGE = 0.03;
// Deux lieux plus proches que cela, en part de la largeur, partagent un point.
const CLOSE = 0.05;
// Place que prend un nom, en part de la largeur du globe : hauteur d'une ligne,
// largeur moyenne d'une lettre, ecart au point. Valeurs d'un petit globe, de
// 280 pixels : c'est la que les noms se genent le plus.
const LINE = 0.08;
const LETTER = 0.029;
const LEAD = 0.04;
// Au-dela, deux points sont trop loin l'un de l'autre pour partager un nom.
const FAR = 0.15;
// Le bouton "Plein ecran" occupe le coin en haut a droite.
const CORNER = 0.84;
const CORNER_Y = 0.2;
// Au-dela de sept jours sans photo nouvelle, la NASA ne publie plus : le
// satellite s'est deja arrete, neuf mois de suite, en 2019 et 2020.
const STALE_S = 604800;

// Vue en 3D. Une seconde de lecture fait passer douze minutes : une journee dure
// deux minutes, et un tour de la Terre en satellite, moins de huit secondes.
const PLAY_RATE = 720;
const HOUR_MS = 3600000;
// Meme limite que dans la rubrique Satellites : au-dela de sept jours, une orbite ne
// donne plus que des places approchees. L'heure montree ne va donc pas plus loin.
const OLD_ORBIT_S = 7 * 86400;
const SHIFT_MAX = OLD_ORBIT_S * 1000;
// Hauteur du Soleil a son lever et a son coucher, en degres.
const SUNRISE = -0.833;

// Heure choisie avec le curseur, gardee d'un affichage a l'autre tant que ni le
// site ni les photos ne changent.
const kept = { for: null, index: 0 };
// Vue choisie : "photos" ou "3d".
let mode = 'photos';
// Vue en 3D : le site qu'elle met en face, la camera, d'ou elle est partie, et
// l'ecart entre l'heure montree et l'heure presente, en millisecondes.
const globe3d = { siteId: null, view: {}, from: null, shift: 0 };

/**
 * Agrandissement d'une photo pour que la Terre emplisse le cadre rond : autour
 * d'elle, plus ou moins large selon la distance du satellite, il n'y a que du
 * noir. Un mince lisere reste, pour l'atmosphere.
 */
function zoomOf(frame) {
    const radius = Math.asin(EARTH_KM / frame.km) / RAD * PX_PER_DEG / SIDE_PX;
    return 0.5 / (radius * MARGIN);
}

/**
 * Place d'un lieu dans le cadre : x et y en part de sa largeur, depuis le coin
 * en haut a gauche ; z positif si le lieu est du cote visible, et d'autant plus
 * grand qu'il est pres du centre.
 */
function locate(frame, place) {
    const lat = place.lat * RAD;
    const lat0 = frame.lat * RAD;
    const turn = (place.lon - frame.lon) * RAD;
    const radius = 0.5 / MARGIN;
    return {
        x: 0.5 + radius * Math.cos(lat) * Math.sin(turn),
        y: 0.5 - radius * (Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * Math.cos(lat) * Math.cos(turn)),
        z: Math.sin(lat0) * Math.sin(lat) + Math.cos(lat0) * Math.cos(lat) * Math.cos(turn)
    };
}

/** Rang de la photo ou un lieu se voit le mieux. */
function bestFrame(frames, place) {
    let best = 0;
    frames.forEach((frame, i) => {
        if (locate(frame, place).z > locate(frames[best], place).z) {
            best = i;
        }
    });
    return best;
}

/** Photos utilisables : sans leurs mesures, aucun lieu ne peut y etre place. */
function readFrames(data) {
    return (Array.isArray(data.frames) ? data.frames : []).filter((one) => typeof one.file === 'string' &&
        [one.t, one.lat, one.lon, one.km].every(Number.isFinite) && one.km > EARTH_KM);
}

/** Noms a la suite ; un point-virgule les separe si l'un d'eux porte deja une virgule. */
function listOf(ctx, names) {
    const space = ctx.lang === 'fr' ? '\u00a0' : '';
    return names.join(names.some((name) => name.includes(',')) ? `${space}; ` : ', ');
}

/** Lieux visibles sur une photo, de gauche a droite. */
function seenOn(ctx, frame, places) {
    return places.map((place) => ({ ...locate(frame, place), name: place.label, here: place.id === ctx.siteId }))
        .filter((one) => one.z >= EDGE)
        .sort((a, b) => a.x - b.x);
}

/**
 * Ou s'ecrivent les noms d'un groupe de lieux : a cote du dernier point, du cote
 * ou il reste le plus de place. from et to : ce que le texte occupe en largeur.
 */
function labelOf(group) {
    const first = group[0];
    const last = group[group.length - 1];
    const toLeft = first.x > 1 - last.x;
    const at = toLeft ? first : last;
    const text = group.map((one) => one.name).join(', ');
    const y = Math.max(LINE / 2, Math.min(1 - LINE / 2, at.y));
    const room = Math.max(0, toLeft ? at.x : (y < CORNER_Y ? CORNER : 1) - at.x) - LEAD;
    const width = Math.min(room, text.length * LETTER);
    return {
        group, text, toLeft, room, y,
        x: at.x,
        from: toLeft ? at.x - LEAD - width : at.x + LEAD,
        to: toLeft ? at.x - LEAD : at.x + LEAD + width
    };
}

/** Noms a ecrire : ceux qui se generaient s'ecrivent ensemble. */
function labelsOf(seen) {
    const labels = seen.map((one) => labelOf([one]));
    for (let i = 0; i < labels.length; i += 1) {
        const k = labels.findIndex((one, n) => n > i && Math.abs(one.y - labels[i].y) < LINE &&
            one.from < labels[i].to && labels[i].from < one.to);
        if (k > 0 && labels[k].group[0].x - labels[i].group[labels[i].group.length - 1].x > FAR) {
            // Leurs points sont loin l'un de l'autre : reunis, ces noms
            // designeraient le mauvais. Le plus long est coupe avant l'autre.
            const [short, long] = [labels[i], labels[k]].sort((a, b) => (a.to - a.from) - (b.to - b.from));
            const over = Math.min(short.to, long.to) - Math.max(short.from, long.from) + 0.005;
            long.room = Math.max(0, Math.min(long.room, long.to - long.from) - over);
            long[long.toLeft ? 'from' : 'to'] += long.toLeft ? over : -over;
            i = -1;
        } else if (k > 0) {
            const both = [...labels[i].group, ...labels[k].group].sort((a, b) => a.x - b.x);
            labels.splice(k, 1);
            labels[i] = labelOf(both);
            // Le nouveau nom est plus long : tout est a revoir.
            i = -1;
        }
    }
    return labels;
}

/** Points et noms des lieux visibles. */
function marksOf(ctx, seen) {
    const { h } = ctx;
    const pct = (value) => `${(value * 100).toFixed(2)}%`;
    // Le site courant passe devant ses voisins.
    const dots = [];
    for (const one of [...seen].sort((a, b) => Number(b.here) - Number(a.here))) {
        if (!dots.some((other) => Math.hypot(other.x - one.x, other.y - one.y) < CLOSE)) {
            dots.push(one);
        }
    }
    return [
        ...dots.map((one) => h('span', { class: ['ea-mark', one.here ? 'is-here' : null], style: { left: pct(one.x), top: pct(one.y) } })),
        ...labelsOf(seen).map((one) => h('span', {
            class: ['ea-name', one.toLeft ? 'is-left' : null],
            style: { [one.toLeft ? 'right' : 'left']: pct(one.toLeft ? 1 - one.x : one.x), top: pct(one.y), 'max-width': pct(one.room) }
        }, one.text))
    ];
}

/**
 * Le globe : les photos empilees, les reperes, et le curseur qui passe d'une
 * heure a l'autre. start est le rang de la premiere photo montree. Rend
 * { picture, controls, wake, index, turnTo }.
 */
function makeGlobe(ctx, frames, places, start) {
    const { t, h, fmt, tz } = ctx;
    let index = start;
    const srcOf = (i) => ctx.fileUrl('earth', frames[i].file);

    // Photos introuvables sur le serveur : un message, pas une image cassee.
    const lost = new Set();
    // Une image par heure : celles qui ne sont pas montrees restent chargees, et
    // le globe tourne sans attendre le serveur.
    const images = frames.map((one, i) => h('img', {
        class: 'ea-image', alt: '', width: SIDE_PX, height: SIDE_PX,
        src: i === start ? srcOf(i) : null, hidden: i !== start,
        style: { transform: `scale(${zoomOf(one).toFixed(4)})` },
        on: {
            load: () => reveal(i),
            error: () => {
                lost.add(i);
                reveal(i);
            }
        }
    }));
    const missing = h('span', { class: 'ea-missing', hidden: true }, t('box.missing'));
    const marks = h('span', { class: 'ea-marks' });
    const when = h('p', { class: 'ea-when' });
    const sights = h('p', { class: 'ea-sights' });
    const slider = h('input', {
        type: 'range', class: 'ea-slider', min: 0, max: frames.length - 1, step: 1,
        'aria-label': t('ea.slider'), data: { key: 'ea-slider' },
        on: { pointerdown: wake, focus: wake, input: () => turnTo(Number(slider.value)) }
    });
    slider.value = String(start);

    /** Demande toutes les photos, au premier usage du curseur seulement. */
    function wake() {
        images.forEach((image, i) => {
            if (!image.hasAttribute('src')) {
                image.setAttribute('src', srcOf(i));
            }
        });
    }

    /** Passe a une autre heure. Sa photo, si elle n'est pas la, viendra d'elle-meme. */
    function turnTo(next) {
        index = next;
        wake();
        if (lost.has(index) || (images[index].complete && images[index].naturalWidth > 0)) {
            reveal(index);
        }
    }

    /** Montre la photo demandee, avec son heure et les lieux qui s'y voient. */
    function reveal(i) {
        if (i !== index) {
            return;
        }
        images.forEach((image, k) => {
            image.hidden = k !== i || lost.has(i);
        });
        missing.hidden = !lost.has(i);
        const seen = seenOn(ctx, frames[i], places);
        ctx.clear(marks).append(...(lost.has(i) ? [] : marksOf(ctx, seen)));
        when.textContent = t('ea.when', { date: fmt.dateTime(frames[i].t, tz), site: ctx.place.name });
        sights.textContent = seen.length > 0
            ? t('ea.seen', { names: listOf(ctx, seen.map((one) => one.name)) })
            : t('ea.unseen');
        slider.setAttribute('aria-valuetext', `${when.textContent}. ${sights.textContent}`);
    }

    reveal(index);
    return {
        picture: h('span', { class: 'photo ea-globe' }, h('span', { class: 'ea-disc' }, images, missing), marks),
        controls: h('div', { class: 'ea-controls' }, frames.length > 1 ? slider : null, when, sights),
        wake,
        index: () => index,
        turnTo(next) {
            slider.value = String(next);
            turnTo(next);
        }
    };
}

// --- Vue en photos -------------------------------------------------------------------

/** Les photos et leur curseur : ce qu'il faut poser dans le bloc. */
function photoView(ctx, feed, frames, places) {
    const { t, h, fmt } = ctx;
    const mine = `${ctx.siteId}|${feed.data.image_fetched}`;
    if (kept.for !== mine || kept.index >= frames.length) {
        kept.for = mine;
        kept.index = bestFrame(frames, ctx.place);
    }
    const label = t('ea.alt');
    const globe = makeGlobe(ctx, frames, places, kept.index);
    const remember = () => {
        kept.index = globe.index();
    };
    globe.controls.addEventListener('input', remember);

    const enlarge = () => {
        const big = makeGlobe(ctx, frames, places, globe.index());
        openLightbox({
            label,
            cls: 'ea-full',
            content: [h('div', { class: 'ea-full-frame' }, big.picture), big.controls],
            onClose: () => {
                globe.turnTo(big.index());
                remember();
                // Rubrique redessinee entre-temps : ce globe n'y est plus.
                if (!globe.picture.isConnected) {
                    ctx.rerender();
                }
            }
        });
        big.wake();
    };
    // Distance arrondie dans l'unite qui sera affichee.
    const unit = ctx.imperial ? 0.6213712 : 1;
    const distance = Math.round(frames[0].km * unit / 10000) * 10000 / unit;
    return [
        h('div', { class: 'ea-stage' }, zoomButton({ label, key: 'ea-globe', handler: enlarge }, globe.picture)),
        globe.controls,
        h('p', null, t('ea.what', { dist: fmt.distKm(distance) }), frames.length > 1 ? ` ${t('ea.turn')}` : null),
        h('p', { class: 'note' }, t('ea.note'))
    ];
}

// --- Vue en 3D ------------------------------------------------------------------------

/** Rangee de boutons, qui porte un nom pour les lecteurs d'ecran. */
function bar(ctx, label, ...children) {
    return ctx.h('div', { class: 'ea-bar', role: 'group', 'aria-label': label }, children);
}

const press = (button, on) => button.setAttribute('aria-pressed', on ? 'true' : 'false');

/** Vue de depart, le site en face. La Terre y vient en tournant, depuis la vue d'avant. */
function openingOn(ctx) {
    const start = facing(ctx.place);
    const { view } = globe3d;
    if (globe3d.siteId !== ctx.siteId) {
        // D'un site a l'autre, par le plus court ; la premiere fois, sur un tiers de tour.
        const turn = view.seen ? ((((view.yaw - start.yaw + 180) % 360) + 360) % 360) - 180 : 120;
        globe3d.from = { yaw: start.yaw + turn, pitch: view.seen ? view.pitch : start.pitch };
        globe3d.siteId = ctx.siteId;
        Object.assign(view, start, { seen: false });
    }
    return start;
}

/** Le globe en 3D et ses commandes : ce qu'il faut poser dans le bloc. */
function globeView(ctx, frames, places, tle) {
    const { t, h, fmt, tz } = ctx;
    const start = openingOn(ctx);
    const { view } = globe3d;
    const skin = globeSkin(ctx, frames.map((one) => ({
        ...one, src: ctx.fileUrl('earth', one.file), side: SIDE_PX, dist: one.km / EARTH_KM, scale: PX_PER_DEG / RAD
    })));
    const satellites = (tle.state === 'ok' && Array.isArray(tle.data.sats) ? tle.data.sats : [])
        .map((entry) => ({ name: ctx.satName(entry.id, entry.name), orbit: makeSat(entry) }))
        .filter(({ orbit }) => orbit && stateAt(orbit, ctx.now()));
    const old = satellites.some(({ orbit }) => orbit.epoch && ctx.nowSec() - orbit.epoch.getTime() / 1000 > OLD_ORBIT_S);
    const absent = satellites.length === 0 ? 'ea.noOrbit' : 'ea.tooHigh';
    const none = !satellites.some(({ orbit }) => inReach(stateAt(orbit, ctx.now())));
    const dateOf = () => new Date(ctx.now().getTime() + globe3d.shift);

    const button = (key, handler) => h('button', { type: 'button', class: 'tool', data: { key }, on: { click: handler } }, t(key));
    const nowButton = button('ea.now', () => leap(-globe3d.shift));
    const when = h('p', { class: 'ea-when' });
    const sides = h('p', { class: 'ea-sides' });

    /** Change l'heure montree. La camera reste ou elle est : c'est la Terre qui tourne. */
    function move(ms) {
        const next = Math.max(-SHIFT_MAX, Math.min(SHIFT_MAX, globe3d.shift + ms));
        view.yaw += spin(next - globe3d.shift);
        view.playing = view.playing && next < SHIFT_MAX;
        globe3d.shift = next;
    }

    /** L'heure, et ce qu'elle change, en toutes lettres. */
    function paintValues() {
        const date = dateOf();
        const inDay = (place) => ctx.sky.sunAltitude(date, ctx.sky.observerOf(place)) > SUNRISE;
        const names = (list) => listOf(ctx, list.map((one) => one.label));
        const day = places.filter(inDay);
        const night = places.filter((one) => !inDay(one));
        when.textContent = t('ea.when', { date: fmt.dateTime(date, tz), site: ctx.place.name });
        const lines = skin.ready ? [
            skin.got === 0 ? t('box.missing') : null,
            day.length > 0 ? t('ea.day', { names: names(day) }) : null,
            night.length > 0 ? t('ea.night', { names: names(night) }) : null
        ] : [t('ea.wait')];
        sides.textContent = lines.filter(Boolean).join(' ');
        press(nowButton, globe3d.shift === 0);
    }

    const follow = eased(paintValues);
    let catalog = null;
    const paint = earthScene(ctx, {
        skin, places, satellites, dateOf, stars: skyWhenReady(() => catalog, (dir) => dir)
    });
    const scene = makeScene({
        id: 'earth',
        view,
        start,
        from: globe3d.from,
        round: true,
        zoomMax: 4,
        beat: 2000,
        label: t('ea.label3d'),
        paint(pen, again) {
            paint(pen, again);
            follow();
        },
        caption: () => fmt.dateTime(dateOf(), tz),
        advance: (seconds) => move(seconds * PLAY_RATE * 1000),
        rewind: () => move(-globe3d.shift),
        onBack: (redone) => (redone ? ctx.rerender() : paintValues())
    });
    ctx.catalog('stars').then((stars) => {
        catalog = stars;
        scene.redraw();
    }, () => {
        // Catalogue absent : un ciel sans etoiles.
    });

    /** Saute d'un coup a une autre heure, et arrete la lecture. */
    function leap(ms) {
        view.playing = false;
        move(ms);
        paintValues();
        scene.redraw();
    }

    paintValues();
    // La photo du milieu : les premieres sont parfois de la veille, a l'heure du site.
    const taken = frames[frames.length >> 1].t;
    return [
        bar(ctx, t('ea.timeGroup'),
            button('ea.back', () => leap(-HOUR_MS)), nowButton, button('ea.fwd', () => leap(HOUR_MS)), when),
        scene.stage,
        sides,
        h('p', null, t('ea.what3d')),
        h('p', { class: 'note' }, t('ea.note3d', { date: fmt.date(taken, tz) }), ' ',
            t(`ea.pole.${hiddenPoles(frames[0].lat)}`)),
        none && tle.state !== 'off' ? h('p', { class: 'note' }, t(absent)) : null,
        old && !none ? h('p', { class: 'note' }, ctx.levelShape('fair'), ' ', t('ea.oldOrbit')) : null
    ];
}

// --- Bloc -----------------------------------------------------------------------------

/**
 * Bloc de l'onglet Espace. places : les lieux de tous les sites ; tle : la source des
 * orbites.
 */
export function earthCard(ctx, feed, places, tle) {
    const { t, h } = ctx;
    const frames = feed.state === 'ok' ? readFrames(feed.data) : [];
    if (frames.length === 0) {
        return ctx.card(t('ea.title'), ctx.empty(t('feed.missing')));
    }
    // L'age affiche est celui de la derniere photo, pas celui de sa copie ici.
    const title = [t('ea.title'), ctx.badge({ fetched: Math.max(...frames.map((one) => one.t)), staleAfter: STALE_S })];
    const body = h('div', null);
    const views = [['photos', 'ea.viewPhotos'], ['3d', 'ea.view3d']].map(([key, label]) => ({
        key,
        node: h('button', {
            type: 'button', class: 'tool', data: { key: `ea-view-${key}` },
            on: {
                click() {
                    mode = key;
                    globe3d.view.playing = false;
                    paint();
                }
            }
        }, t(label))
    }));

    function paint() {
        views.forEach(({ key, node }) => press(node, key === mode));
        ctx.fill(body, mode === '3d' ? globeView(ctx, frames, places, tle) : photoView(ctx, feed, frames, places));
    }

    paint();
    const card = ctx.card(title, bar(ctx, t('ea.viewGroup'), views.map((one) => one.node)), body);
    card.classList.add('stale-owner');
    return card;
}

/** La rubrique est quittee : au retour, le temps ne defile pas tout seul. */
export function restEarth() {
    globe3d.view.playing = false;
}
