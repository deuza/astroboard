// =============================================================================
// Astro Board - scene en 3D
//
// Un petit moteur de dessin, sans bibliotheque : une camera qui tourne autour
// d'un centre, une perspective legere, et un <canvas> ou tout est pose du plus
// loin au plus pres. js/orrery.js decrit le Systeme solaire et les lunes de
// Jupiter, js/globe.js la Terre ; ce module s'occupe du reste : rotation au doigt,
// a la souris et au clavier, zoom, plein ecran, passage du temps.
//
// Le monde est donne en unites de la scene : le centre est l'origine, tout ce
// qui compte tient dans une sphere de rayon 1, l'axe z pointe vers le haut. La
// camera a trois reglages, gardes par la rubrique d'un affichage a l'autre :
//   yaw    angle dont elle a tourne autour de l'axe z, en degres
//   pitch  sa hauteur au-dessus du plan, en degres (90 : vue de dessus)
//   zoom   1 : la scene entiere
// Rien n'est redessine tant que rien ne bouge, sauf une scene qui suit l'heure
// (option "beat").
// =============================================================================

import { h } from './dom.js?v=1.0.0-13';
import { t } from './i18n.js?v=1.0.0-13';
import { expandButton, openLightbox, roundButton } from './lightbox.js?v=1.0.0-13';

const RAD = Math.PI / 180;

// Distance de l'oeil au centre, en rayons de la scene : plus elle est grande,
// plus la perspective est legere.
const EYE = 4;
const ZOOM_MIN = 0.8;
const ZOOM_MAX = 8;
// Cote maximal du dessin d'un globe, en pixels : au-dela, il est agrandi.
const BALL_MAX = 360;
// Dans la page, hauteur laissee aux boutons sous la scene, en pixels.
const FOOT = 34;
// Duree de la bascule qui ouvre la scene, en millisecondes : elle part de la vue
// de dessus et descend jusqu'a la vue de depart.
const INTRO_MS = 1100;

const PLUS = 'M12 5V19M5 12H19';
const MINUS = 'M5 12H19';
const RESET = 'M6 9A7 7 0 1 1 5 13M6 4V9H11';
const PLAY = 'M8 5L19 12L8 19Z';
const PAUSE = 'M8 5V19M16 5V19';

// Directions ou un nom s'ecarte de son astre quand la place manque.
const AWAY = [[0.9, 0.44], [-0.9, 0.44], [0.9, -0.44], [-0.9, -0.44], [0.5, 0.87], [-0.5, 0.87], [0.5, -0.87], [-0.5, -0.87], [0, 1], [0, -1]];

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// Scene en plein ecran, ou null : tant qu'elle est ouverte, elle seule est
// animee, pas celle qui est restee dans la page.
let front = null;
// Scenes de la page qui ont voulu bouger pendant ce temps.
const asleep = new Set();

/**
 * Appelle fn quatre fois par seconde au plus, et une derniere fois a la fin : pour
 * les valeurs ecrites a cote d'une scene, qui suivent la lecture sans etre refaites
 * a chaque image.
 */
export function eased(fn) {
    let timer = null;
    return () => {
        if (timer === null) {
            timer = window.setTimeout(() => {
                timer = null;
                fn();
            }, 250);
        }
    };
}

// --- Globes ------------------------------------------------------------------

const looks = new Map();

/**
 * Teintes d'un globe par latitude, lues dans un tableau de 256 couleurs indexe
 * par le sinus de la latitude. bands : [[latitude, [rouge, vert, bleu]], ...],
 * du pole sud au pole nord.
 */
function tableOf(bands) {
    if (!looks.has(bands)) {
        const table = new Float32Array(256 * 3);
        for (let i = 0; i < 256; i += 1) {
            const lat = Math.asin(clamp(i / 127.5 - 1, -1, 1)) / RAD;
            let k = 0;
            while (k < bands.length - 2 && bands[k + 1][0] < lat) {
                k += 1;
            }
            const [from, a] = bands[k];
            const [to, b] = bands[Math.min(k + 1, bands.length - 1)];
            const mix = to > from ? clamp((lat - from) / (to - from), 0, 1) : 0;
            for (let c = 0; c < 3; c += 1) {
                table[i * 3 + c] = a[c] + (b[c] - a[c]) * mix;
            }
        }
        looks.set(bands, table);
    }
    return looks.get(bands);
}

// Un seul canvas de travail : les globes y sont peints l'un apres l'autre.
let bench = null;
let sheet = null;

/**
 * Peint un globe eclaire, point par point, centre en x, y et de rayon r, en
 * pixels du dessin.
 *   pole   direction de son pole nord, vue par la camera
 *   light  direction de la lumiere, vue par la camera
 *   dim    1 en plein Soleil, moins dans une ombre
 */
function drawBall(g, x, y, r, dpr, { bands, pole, light, dim = 1 }) {
    const size = Math.min(BALL_MAX, Math.ceil(r * dpr) * 2 + 4);
    if (!bench) {
        bench = h('canvas', { width: BALL_MAX, height: BALL_MAX });
    }
    const pen = bench.getContext('2d', { willReadFrequently: true });
    if (sheet && sheet.width === size) {
        sheet.data.fill(0);
    } else {
        sheet = pen.createImageData(size, size);
    }
    const { data } = sheet;
    const table = tableOf(bands);
    const middle = (size - 1) / 2;
    const real = middle - 1.5;          // rayon du globe dans le canvas de travail
    for (let j = 0; j < size; j += 1) {
        const v = (middle - j) / real;
        for (let i = 0; i < size; i += 1) {
            const u = (i - middle) / real;
            const rho2 = u * u + v * v;
            // Bord adouci sur un pixel.
            const cover = clamp((1 - Math.sqrt(rho2)) * real + 0.5, 0, 1);
            if (cover === 0) {
                continue;
            }
            const w = Math.sqrt(Math.max(0, 1 - rho2));
            const north = u * pole[0] + v * pole[1] + w * pole[2];
            const sun = u * light[0] + v * light[1] + w * light[2];
            // Le jour s'eteint progressivement au terminateur ; la nuit garde un
            // reste de lumiere, un peu plus au bord, sans quoi le globe se
            // perdrait dans le noir.
            const day = clamp((sun + 0.08) / 0.4, 0, 1);
            const edge = 1 - w;
            const shade = dim * ((0.11 + 0.89 * day * (0.55 + 0.45 * Math.max(0, sun))) * (1 - 0.22 * edge) + 0.13 * edge * edge);
            const k = clamp(Math.round((north + 1) * 127.5), 0, 255) * 3;
            const o = (j * size + i) * 4;
            data[o] = table[k] * shade;
            data[o + 1] = table[k + 1] * shade;
            data[o + 2] = table[k + 2] * shade;
            data[o + 3] = 255 * cover;
        }
    }
    // Le globe precedent etait peut-etre plus grand : ses restes, autour de celui
    // ci, passeraient dans l'agrandissement.
    pen.clearRect(0, 0, BALL_MAX, BALL_MAX);
    pen.putImageData(sheet, 0, 0);
    const half = r * (size / 2) / real;
    g.drawImage(bench, 0, 0, size, size, x - half, y - half, 2 * half, 2 * half);
}

/**
 * Moitie d'un anneau, derriere ou devant son globe. rings : [[bord interieur,
 * bord exterieur, couleur], ...] en rayons du globe.
 */
function drawRings(g, x, y, r, rings, pole, inFront) {
    const flat = Math.max(0.015, Math.abs(pole[2]));
    // Grand axe perpendiculaire a la projection du pole. Quand le pole penche
    // vers l'oeil, la moitie la plus proche est du cote oppose a ce pole.
    const turn = Math.atan2(-pole[1], pole[0]) + Math.PI / 2;
    const start = (pole[2] >= 0) === inFront ? 0 : Math.PI;
    for (const [inner, outer, color] of rings) {
        g.beginPath();
        g.ellipse(x, y, outer * r, outer * r * flat, turn, start, start + Math.PI);
        g.ellipse(x, y, inner * r, inner * r * flat, turn, start + Math.PI, start, true);
        g.closePath();
        g.fillStyle = color;
        g.fill();
    }
}

/** Le Soleil : un coeur presque blanc et un halo, pose par-dessus ce qui est derriere. */
function drawSun(g, x, y, r) {
    const halo = g.createRadialGradient(x, y, r * 0.7, x, y, r * 4.5);
    halo.addColorStop(0, 'rgb(255 196 92 / 60%)');
    halo.addColorStop(0.35, 'rgb(255 150 60 / 18%)');
    halo.addColorStop(1, 'rgb(255 120 40 / 0%)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(x, y, r * 4.5, 0, 2 * Math.PI);
    g.fill();
    const disc = g.createRadialGradient(x, y, 0, x, y, r);
    disc.addColorStop(0, '#fffdf2');
    disc.addColorStop(0.6, '#ffe9a6');
    disc.addColorStop(1, '#ffc04d');
    g.fillStyle = disc;
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fill();
}

// --- Plume ---------------------------------------------------------------------

/**
 * Ce que la rubrique utilise pour decrire sa scene. Traits et globes sont gardes,
 * puis poses du plus loin au plus pres ; les noms viennent en dernier, chacun a
 * la premiere place libre.
 *   memory  derniere place de chaque nom, pour qu'il n'en change pas sans raison
 *   foot    hauteur laissee aux boutons, en bas du dessin
 *   kept    rectangles { x0, x1, y0, y1 } ou aucun nom ne va : les commandes
 *   round   voyez makeStage()
 */
function makePen(g, { width, height, dpr, view, font, memory, foot, kept, round }) {
    const cy = Math.cos(view.yaw * RAD);
    const sy = Math.sin(view.yaw * RAD);
    const cp = Math.cos(view.pitch * RAD);
    const sp = Math.sin(view.pitch * RAD);
    // Hauteur de la scene a l'ecran, en rayons : elle grandit quand on la
    // regarde de plus haut, et la vue s'ajuste pour qu'elle tienne toujours.
    const tall = Math.abs(sp) * EYE / (EYE - cp);
    const room = height - foot;
    const fit = round ? Math.min(0.49 * width, 0.5 * room - 3) : Math.min(0.46 * width, 0.5 * room / (tall + 0.14));
    const unit = fit * view.zoom;
    const middle = { x: width / 2, y: room / 2 };
    const things = [];
    const names = [];

    /** Direction du monde vue par la camera : x a droite, y en haut, z vers l'oeil. */
    const turn = ([x, y, z]) => {
        const a = cy * x + sy * y;
        const b = cy * y - sy * x;
        return [a, b * sp + z * cp, z * sp - b * cp];
    };
    /** Place d'un point a l'ecran ; f est le grossissement de la perspective. */
    const at = (point) => {
        const [x, y, z] = turn(point);
        const f = round ? 1 : EYE / (EYE - z);
        return { x: middle.x + x * f * unit, y: middle.y - y * f * unit, z, f };
    };

    return {
        canvas: g.canvas,
        /** Rotation et inclinaison de la camera, et cadre du dessin en pixels de page. */
        camera: { sy, cy, sp, cp, width, height, dpr },
        unit,
        turn,
        at,
        /**
         * Trait passant par une suite de points. alpha(i) donne l'opacite du
         * segment i ; hole : { center, r }, sphere ou le trait s'interrompt.
         */
        line(points, { color, thick = 1.2, alpha = () => 1, hole = null }) {
            const inHole = (p) => hole !== null &&
                Math.hypot(p[0] - hole.center[0], p[1] - hole.center[1], p[2] - hole.center[2]) < hole.r;
            let a = at(points[0]);
            for (let i = 0; i + 1 < points.length; i += 1) {
                const b = at(points[i + 1]);
                if (!inHole(points[i]) && !inHole(points[i + 1])) {
                    const z = (a.z + b.z) / 2;
                    // Ce qui est loin s'efface un peu : l'oeil y lit la profondeur.
                    things.push({ z, a, b, color, thick: thick * (a.f + b.f) / 2, alpha: alpha(i) * (0.72 + 0.28 * clamp(z + 0.5, 0, 1)) });
                }
                a = b;
            }
        },
        /** Forme quelconque, dessinee par draw(g) au rang du point donne. */
        shape(point, draw) {
            things.push({ z: at(point).z, draw });
        },
        /** Globe eclaire : center et r en unites de la scene, light vers la lumiere. */
        ball(center, r, { bands, rings = null, pole, light, dim = 1, least = 1.5 }) {
            const p = at(center);
            const size = Math.max(least, r * unit * p.f);
            const look = { bands, pole: turn(pole), light: turn(light), dim };
            things.push({
                z: p.z,
                draw() {
                    if (rings) {
                        drawRings(g, p.x, p.y, size, rings, look.pole, false);
                    }
                    drawBall(g, p.x, p.y, size, dpr, look);
                    if (rings) {
                        drawRings(g, p.x, p.y, size, rings, look.pole, true);
                    }
                }
            });
            return { x: p.x, y: p.y, r: size };
        },
        /** Le Soleil. */
        sun(center, r) {
            const p = at(center);
            const size = r * unit * p.f;
            things.push({ z: p.z, draw: () => drawSun(g, p.x, p.y, size) });
            return { x: p.x, y: p.y, r: size };
        },
        /** Nom a ecrire a cote d'un dessin { x, y, r } ; les premiers sont les mieux places. */
        name(spot, text, { strong = false, color = '#e6ebf5' } = {}) {
            names.push({ spot, text, strong, color });
        },
        /**
         * Fond d'etoiles : [{ dir, r, alpha, color }], directions du monde. Il est
         * vu plus large que le reste, pour que l'on en voie assez, et le zoom ne
         * l'atteint pas : les etoiles sont trop loin pour se rapprocher. ahead :
         * degres dont le monde a tourne autour de son axe par rapport a elles.
         */
        stars(list, ahead = 0) {
            const far = EYE * fit * 0.6;
            const cs = Math.cos((view.yaw + ahead) * RAD);
            const sn = Math.sin((view.yaw + ahead) * RAD);
            for (const star of list) {
                const [dx, dy, dz] = star.dir;
                const deep = cs * dy - sn * dx;
                const x = cs * dx + sn * dy;
                const y = deep * sp + dz * cp;
                const z = dz * sp - deep * cp;
                if (z > -0.3) {
                    continue;
                }
                const px = middle.x - x / z * far;
                const py = middle.y + y / z * far;
                if (px < 0 || px > width || py < 0 || py > height) {
                    continue;
                }
                g.globalAlpha = star.alpha;
                g.fillStyle = star.color;
                g.beginPath();
                g.arc(px, py, star.r, 0, 2 * Math.PI);
                g.fill();
            }
            g.globalAlpha = 1;
        },
        /** Pose tout ce qui a ete decrit. */
        flush() {
            things.sort((a, b) => a.z - b.z);
            g.lineCap = 'butt';
            for (const one of things) {
                if (one.draw) {
                    g.globalAlpha = 1;
                    one.draw(g);
                } else {
                    g.globalAlpha = one.alpha;
                    g.strokeStyle = one.color;
                    g.lineWidth = one.thick;
                    g.beginPath();
                    g.moveTo(one.a.x, one.a.y);
                    g.lineTo(one.b.x, one.b.y);
                    g.stroke();
                }
            }
            g.globalAlpha = 1;
            const size = clamp(width / 46, 12, 16);
            const taken = [...kept, ...names.map(({ spot }) => ({
                x0: spot.x - spot.r, x1: spot.x + spot.r, y0: spot.y - spot.r, y1: spot.y + spot.r
            }))];
            g.lineJoin = 'round';
            g.textBaseline = 'middle';
            g.textAlign = 'left';
            for (const { spot, text, strong, color } of names) {
                g.font = `${strong ? 700 : 500} ${size}px ${font}`;
                const w = g.measureText(text).width;
                const gap = spot.r + 5;
                const low = spot.r + size * 0.75;
                const offsets = [
                    [gap, 0], [-gap - w, 0], [-w / 2, low], [-w / 2, -low],
                    [gap * 0.7, low], [-gap * 0.7 - w, low], [gap * 0.7, -low], [-gap * 0.7 - w, -low]
                ];
                // Tout est pris autour de l'astre : le nom s'ecarte, au bout d'un
                // trait fin.
                for (const reach of [1.8, 3, 4.4]) {
                    const far = spot.r + size * reach;
                    for (const [ux, uy] of AWAY) {
                        offsets.push([ux * far - (ux > 0.2 ? 0 : ux < -0.2 ? w : w / 2), uy * far, [ux * far, uy * far]]);
                    }
                }
                const places = offsets.map(([dx, dy, link = null]) => ({
                    x: spot.x + dx, y: spot.y + dy, link,
                    x0: spot.x + dx - 2, x1: spot.x + dx + w + 2, y0: spot.y + dy - size * 0.6, y1: spot.y + dy + size * 0.6
                }));
                const fits = (box) => box.x0 > 2 && box.x1 < width - 2 && box.y0 > 2 && box.y1 < height - 2 &&
                    !taken.some((o) => box.x0 < o.x1 && box.x1 > o.x0 && box.y0 < o.y1 && box.y1 > o.y0);
                // La place qu'il avait a l'image d'avant, si elle est libre.
                const last = places[memory.get(text)];
                const place = last && fits(last) ? last : places.find(fits);
                if (!place) {
                    continue;
                }
                memory.set(text, places.indexOf(place));
                taken.push(place);
                if (place.link) {
                    const [lx, ly] = place.link;
                    const part = (spot.r + 1) / Math.hypot(lx, ly);
                    const edge = lx > 0 ? -3 : 3;
                    g.lineWidth = 1;
                    g.strokeStyle = 'rgb(150 165 195 / 70%)';
                    g.beginPath();
                    g.moveTo(spot.x + lx * part, spot.y + ly * part);
                    g.lineTo(spot.x + lx + (Math.abs(lx) < 1 ? 0 : edge), spot.y + ly - (Math.abs(lx) < 1 ? Math.sign(ly) * size * 0.6 : 0));
                    g.stroke();
                }
                g.lineWidth = 3;
                g.strokeStyle = 'rgb(5 8 16 / 85%)';
                g.strokeText(text, place.x, place.y);
                g.fillStyle = color;
                g.fillText(text, place.x, place.y);
            }
        }
    };
}

// --- Scene -----------------------------------------------------------------------

/**
 * Cree une scene. Rend { stage, redraw, press } : le cadre a poser dans la page,
 * de quoi le redessiner quand ce qu'il montre a change, et ses touches.
 *   id       nom court, qui distingue ses commandes de celles d'une autre scene
 *   view     { yaw, pitch, zoom, playing, seen } : reglages gardes par la rubrique
 *   start    { yaw, pitch, zoom } : vue de depart
 *   from     { yaw, pitch } : d'ou part la bascule d'ouverture ; sinon, d'en haut
 *   round    vrai pour une boule, vue sans perspective, qui remplit le cadre ;
 *            sinon, la scene est un disque
 *   zoomMax  grossissement maximal
 *   beat     toutes les tant de millisecondes, la scene se redessine d'elle-meme
 *            si elle est a l'ecran : elle suit alors l'heure
 *   label    ce que montre la scene, lu par les lecteurs d'ecran
 *   paint    (plume, encore) => {} : decrit la scene, appele a chaque image ;
 *            encore() en demande une autre
 *   caption  () => texte : ligne ecrite en haut a gauche, la date montree
 *   advance  (secondes) => {} : fait passer le temps pendant la lecture
 *   rewind   () => {} : revient a l'instant present
 *   onOpen   () => {} : dans la page, passe en plein ecran ; absent en plein ecran
 */
function makeStage({
    id, view, start, from = { yaw: 0, pitch: 90 }, round = false, zoomMax = ZOOM_MAX, beat = 0,
    label, paint, caption, advance, rewind, onOpen = null
}) {
    const big = onOpen === null;
    const mark = big ? `${id}-big` : id;
    const canvas = h('canvas', {
        class: 'd3-canvas', role: 'img', tabindex: '0', 'aria-label': label, data: { key: `d3-canvas-${mark}` }
    });
    const stamp = h('p', { class: 'd3-stamp' });
    const me = {};
    const memory = new Map();
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;           // heure de l'image precedente, pendant la lecture
    let intro = null;       // bascule d'ouverture en cours : { begun }
    let shown = null;       // etat du bouton de lecture affiche
    let grip = null;        // ou et sur quelle vue un doigt ou la souris s'est pose
    const playButton = roundButton('d3-play', t('d3.play'), PLAY, () => {
        view.playing = !view.playing;
        last = 0;
        ask();
    });

    function draw() {
        const dpr = Math.min(3, window.devicePixelRatio || 1);
        const across = Math.round(width * dpr);
        const down = Math.round(height * dpr);
        if (canvas.width !== across || canvas.height !== down) {
            canvas.width = across;
            canvas.height = down;
        }
        const g = canvas.getContext('2d');
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const sky = g.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.hypot(width, height) / 2);
        sky.addColorStop(0, '#0a1020');
        sky.addColorStop(1, '#04060c');
        g.fillStyle = sky;
        g.fillRect(0, 0, width, height);
        // Les boutons en bas a droite, la croix ou "Plein ecran" en haut a droite,
        // la date en haut a gauche.
        const kept = [
            { x0: width - (big ? 234 : 206), x1: width, y0: height - (big ? 66 : 56), y1: height },
            { x0: width - 62, x1: width, y0: 0, y1: 62 }
        ];
        if (big) {
            kept.push({ x0: 0, x1: 230, y0: 0, y1: 52 });
        }
        const pen = makePen(g, {
            width, height, dpr, view, memory, font: window.getComputedStyle(canvas).fontFamily, foot: big ? 0 : FOOT, kept, round
        });
        paint(pen, ask);
        pen.flush();
        const text = caption();
        if (stamp.textContent !== text) {
            stamp.textContent = text;
        }
    }

    /** Le bouton de lecture dit ce qu'il fera : lancer le temps, ou l'arreter. */
    function paintPlay() {
        if (shown !== Boolean(view.playing)) {
            shown = Boolean(view.playing);
            const words = t(shown ? 'd3.pause' : 'd3.play');
            playButton.setAttribute('aria-label', words);
            playButton.setAttribute('title', words);
            playButton.querySelector('path').setAttribute('d', shown ? PAUSE : PLAY);
        }
    }

    /** Vrai si la scene est a l'ecran. */
    function inSight() {
        const box = canvas.getBoundingClientRect();
        return box.bottom > 0 && box.top < window.innerHeight;
    }

    function step(now) {
        frame = 0;
        if (!canvas.isConnected) {
            return;
        }
        if (front !== null && front !== me) {
            asleep.add(me);
            return;
        }
        if (intro) {
            const part = clamp((now - intro.begun) / INTRO_MS, 0, 1);
            const ease = 1 - (1 - part) ** 3;
            view.pitch = from.pitch + (start.pitch - from.pitch) * ease;
            view.yaw = from.yaw + (start.yaw - from.yaw) * ease;
            if (part === 1) {
                intro = null;
            }
        }
        if (view.playing) {
            // Un onglet du navigateur laisse de cote puis repris ne fait pas un
            // bond dans le temps.
            advance(last === 0 ? 0 : Math.min(0.1, (now - last) / 1000));
            last = now;
        }
        // Apres advance() : il arrete la lecture quand le temps ne peut aller plus loin.
        paintPlay();
        // Pendant la lecture, inutile de peindre ce que nul ne voit. A l'arret, la
        // scene est peinte meme hors de l'ecran : rien ne la referait a temps.
        if (!view.playing || inSight()) {
            draw();
        }
        if (intro || view.playing) {
            ask();
        }
    }

    function ask() {
        if (frame === 0 && width > 0) {
            frame = window.requestAnimationFrame(step);
        }
    }

    function change(values) {
        intro = null;
        Object.assign(view, values);
        view.pitch = clamp(view.pitch, -90, 90);
        view.zoom = clamp(view.zoom, ZOOM_MIN, zoomMax);
        ask();
    }

    const zoomBy = (k) => change({ zoom: view.zoom * k });

    /** Vue de depart, a l'instant present. */
    function reset() {
        view.playing = false;
        rewind();
        change(start);
    }

    // Un doigt ou la souris : la scene tourne. Deux doigts : elle grossit.
    const pointers = new Map();
    let spread = 0;
    let moved = 0;
    canvas.addEventListener('pointerdown', (event) => {
        if (event.button > 0) {
            return;
        }
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        canvas.setPointerCapture(event.pointerId);
        spread = 0;
        if (pointers.size === 1) {
            moved = 0;
            grip = { x: event.clientX, y: event.clientY, sure: big || event.pointerType !== 'touch', ...(intro ? start : view) };
        }
    });
    canvas.addEventListener('pointermove', (event) => {
        const point = pointers.get(event.pointerId);
        if (!point) {
            return;
        }
        const dx = event.clientX - point.x;
        const dy = event.clientY - point.y;
        point.x = event.clientX;
        point.y = event.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (pointers.size === 1) {
            // Dans la page, un doigt qui part a la verticale la fait defiler : la
            // scene ne tourne qu'une fois sure que le geste est pour elle.
            const across = Math.abs(event.clientX - grip.x);
            grip.sure = grip.sure || (across > 6 && across > Math.abs(event.clientY - grip.y));
            if (!grip.sure) {
                return;
            }
            // Traverser le cadre fait faire un demi-tour.
            change({ yaw: view.yaw - dx * 180 / width, pitch: view.pitch + dy * 120 / height });
        } else {
            const [a, b] = [...pointers.values()];
            const gap = Math.hypot(a.x - b.x, a.y - b.y);
            if (spread > 0) {
                zoomBy(gap / spread);
            }
            spread = gap;
        }
    });
    const release = (event) => {
        pointers.delete(event.pointerId);
        spread = 0;
    };
    canvas.addEventListener('pointerup', release);
    // Le navigateur reprend le doigt, qui fait defiler la page : la scene revient
    // comme elle etait.
    canvas.addEventListener('pointercancel', (event) => {
        release(event);
        change({ yaw: grip.yaw, pitch: grip.pitch });
    });
    /** Touches de la scene : sur l'image dans la page, partout en plein ecran. */
    function press(event) {
        if (event.altKey || event.ctrlKey || event.metaKey) {
            return;
        }
        const moves = {
            ArrowLeft: { yaw: view.yaw + 10 }, ArrowRight: { yaw: view.yaw - 10 },
            ArrowUp: { pitch: view.pitch + 6 }, ArrowDown: { pitch: view.pitch - 6 },
            '+': { zoom: view.zoom * 1.25 }, '=': { zoom: view.zoom * 1.25 }, '-': { zoom: view.zoom / 1.25 },
            Home: start
        };
        const move = moves[event.key];
        if (move) {
            event.preventDefault();
            change(move);
        }
    }
    if (big) {
        // En plein ecran, la page derriere ne defile pas : la molette est libre.
        canvas.addEventListener('wheel', (event) => {
            event.preventDefault();
            zoomBy(Math.exp(-clamp(event.deltaY, -120, 120) / 400));
        }, { passive: false });
    } else {
        canvas.addEventListener('keydown', press);
        // Toucher la scene sans la faire tourner l'ouvre, comme toute image de la
        // page. Le second clic d'un double clic ne compte pas.
        canvas.addEventListener('click', (event) => {
            if (moved < 6 && event.detail < 2) {
                enlarge();
            }
        });
    }

    /** Passe en plein ecran, sans y emporter une bascule d'ouverture a mi-course. */
    function enlarge() {
        if (intro) {
            change(start);
        }
        onOpen();
    }

    /** Redessine la scene de temps en temps : elle suit l'heure, tant qu'elle est dans la page. */
    function followTime() {
        const pulse = window.setInterval(() => {
            if (!canvas.isConnected) {
                window.clearInterval(pulse);
            } else if (!view.playing && !document.hidden && (front === null || front === me) && inSight()) {
                ask();
            }
        }, beat);
    }

    const watcher = new ResizeObserver((entries) => {
        const box = entries[0].contentRect;
        if (box.width === 0) {
            return;
        }
        const first = width === 0;
        width = box.width;
        height = box.height;
        if (first && beat > 0) {
            followTime();
        }
        if (first && !view.seen) {
            // Premiere ouverture : la vue de dessus bascule sous les yeux.
            view.seen = true;
            const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            Object.assign(view, start);
            if (!still) {
                intro = { begun: performance.now() };
            }
        }
        if (first) {
            // Sans attendre l'image suivante : le cadre resterait vide un instant.
            step(performance.now());
        } else {
            ask();
        }
    });

    const stage = h('div', { class: ['d3', big ? 'is-big' : null] },
        h('div', { class: 'photo d3-frame' }, canvas),
        stamp,
        h('div', { class: 'd3-tools' },
            playButton,
            roundButton('d3-reset', t('d3.reset'), RESET, reset),
            roundButton('d3-out', t('d3.zoomOut'), MINUS, () => zoomBy(1 / 1.4)),
            roundButton('d3-in', t('d3.zoomIn'), PLUS, () => zoomBy(1.4))),
        big ? null : expandButton(enlarge));
    // Chaque bouton garde le focus du clavier quand la rubrique est redessinee.
    for (const button of stage.querySelectorAll('button')) {
        button.dataset.key = `${button.className.split(' ').pop()}-${mark}`;
    }
    watcher.observe(canvas);
    return Object.assign(me, { stage, press, redraw: ask });
}

/**
 * La scene de la page, qui s'ouvre en plein ecran : les options sont celles de
 * makeStage(). onBack est appele a la fermeture du plein ecran, avec "vrai" si
 * la rubrique a ete redessinee entre-temps.
 */
export function makeScene({ onBack, ...options }) {
    const small = makeStage({
        ...options,
        onOpen() {
            const large = makeStage(options);
            const opening = openLightbox({
                label: options.label,
                cls: 'd3-full',
                content: large.stage,
                onClose() {
                    front = null;
                    // Les scenes de la page se reveillent, celle-ci comprise.
                    asleep.add(small);
                    asleep.forEach((scene) => scene.redraw());
                    asleep.clear();
                    onBack(!small.stage.isConnected);
                }
            });
            if (opening) {
                front = large;
                opening.box.addEventListener('keydown', large.press);
            }
        }
    });
    return small;
}
