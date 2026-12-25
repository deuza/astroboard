// =============================================================================
// Astro Board - la Terre en 3D
//
// Un globe fait des photos de la journee (js/earth.js), que l'on tourne et que
// l'on agrandit comme les scenes de l'onglet "Planetes" (js/scene3d.js).
//
//   globeSkin()   la peau du globe : les photos assemblees en un planisphere, et
//                 la carte de nuit
//   earthScene()  ce que montre la scene : le globe, le jour et la nuit, les
//                 lieux, les satellites sur leur orbite
//
// La camera de la NASA voit toujours la face eclairee, et la Terre tourne devant
// elle : en une journee, chaque longitude passe au milieu d'une photo, vers midi.
// Chaque point du planisphere vient donc des deux photos qui l'ont vu de plus
// pres. Reste une calotte qu'aucune ne montre, autour du pole tourne a l'oppose
// du Soleil : elle garde la carte de nuit.
//
// Le monde de la scene tourne avec la Terre : x va vers la longitude 0, y vers
// 90 degres est, z vers le pole Nord. Son unite est un peu plus grande que le
// rayon terrestre : les satellites les plus proches y tiennent, a l'echelle.
// =============================================================================

import * as sat from './sat.js?v=1.0.0-12';

const RAD = Math.PI / 180;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const smooth = (x) => {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
};

// Rayon de la Terre dans la scene.
const GLOBE = 1 / 1.13;
// Au-dela de cette altitude, en kilometres, un satellite sortirait du dessin : il
// n'est pas montre.
const CEILING_KM = 1000;

// Planisphere : une colonne par longitude, une ligne par latitude.
const W = 2048;
const H = 1024;

// Une photo ne sert pas trop pres du bord du disque, ou tout est ecrase et voile
// par l'air. En sinus de la hauteur de la camera vue du sol : rien sous LOW, tout
// au-dessus de LOW + SPAN.
const LOW = 0.07;
const SPAN = 0.22;
// Deux photos plus proches que cela, en degres de longitude, feraient double
// emploi : en ete, la camera en prend une toutes les heures.
const APART = 24;

// --- Peau du globe ---------------------------------------------------------------

/** Image du serveur, ou null si elle manque. */
function fetchImage(src) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = src;
    });
}

/** Pixels d'une image, ramenee a la taille voulue. */
function pixelsOf(ctx, image, width, height) {
    const pen = ctx.h('canvas', { width, height }).getContext('2d', { willReadFrequently: true });
    pen.drawImage(image, 0, 0, width, height);
    return pen.getImageData(0, 0, width, height).data;
}

/** Ecart de longitude de a vers b, vers l'est, de 0 exclu a 360 degres. */
const eastward = (a, b) => ((((b - a) % 360) + 360) % 360) || 360;

/** Photos a assembler, d'ouest en est, sans celles qui feraient double emploi. */
export function pickFrames(frames) {
    const ring = [...frames].sort((a, b) => a.lon - b.lon);
    for (let i = 0; i < ring.length && ring.length > 1;) {
        const before = ring[(i + ring.length - 1) % ring.length];
        const after = ring[(i + 1) % ring.length];
        // Une photo de trop : ses voisines sont assez proches pour se passer d'elle.
        if (eastward(before.lon, ring[i].lon) < APART && eastward(before.lon, after.lon) < 2 * APART) {
            ring.splice(i, 1);
        } else {
            i += 1;
        }
    }
    return ring;
}

/**
 * Poles que ne montrent pas des photos prises au-dessus d'une latitude donnee :
 * "north", "south", ou "both" vers les equinoxes, quand les deux sont au bord.
 */
export function hiddenPoles(lat) {
    const height = Math.sin(lat * RAD);
    return height > LOW ? 'south' : height < -LOW ? 'north' : 'both';
}

// Tons des photos, un peu plus contrastes : l'air y met un voile gris.
const TONE = Uint8ClampedArray.from({ length: 256 }, (_, i) => i * 1.16 - 9);

/**
 * Remplit les colonnes du planisphere situees entre les centres de deux photos
 * voisines, a puis b vers l'est, en fondu de l'une a l'autre. L'opacite d'un point
 * dit s'il a ete bien vu, zero s'il ne l'a pas ete. Une photo : { lat, lon, dist, scale, side, data }, lat et
 * lon etant le point que la camera avait en face d'elle, dist sa distance en rayons
 * terrestres, scale le nombre de pixels d'un rayon vu a la distance 1, side le cote
 * de l'image.
 */
function stitch(day, a, b) {
    const gap = eastward(a.lon, b.lon);
    const first = Math.ceil((a.lon + 180) / 360 * W - 0.5);
    const count = Math.min(W, Math.ceil((a.lon + gap + 180) / 360 * W - 0.5) - first);
    const pair = [a, b].map((one) => ({
        one, sin: Math.sin(one.lat * RAD), cos: Math.cos(one.lat * RAD),
        turnSin: new Float64Array(count), turnCos: new Float64Array(count), share: new Float64Array(count)
    }));
    for (let i = 0; i < count; i += 1) {
        const lon = (first + i + 0.5) / W * 360 - 180;
        const share = smooth(((lon - a.lon) / gap - 0.25) * 2);
        pair.forEach((p, k) => {
            const turn = (lon - p.one.lon) * RAD;
            p.turnSin[i] = Math.sin(turn);
            p.turnCos[i] = Math.cos(turn);
            p.share[i] = k === 0 ? 1 - share : share;
        });
    }
    for (let j = 0; j < H; j += 1) {
        const lat = (0.5 - (j + 0.5) / H) * Math.PI;
        const sl = Math.sin(lat);
        const cl = Math.cos(lat);
        for (let i = 0; i < count; i += 1) {
            let red = 0;
            let green = 0;
            let blue = 0;
            let sum = 0;
            for (const p of pair) {
                const share = p.share[i];
                if (share === 0) {
                    continue;
                }
                const up = cl * p.turnCos[i];
                const z = p.sin * sl + p.cos * up;
                if (z <= LOW) {
                    continue;
                }
                const { data, side, dist, scale } = p.one;
                const k = scale / (dist - z);
                const x = clamp(side / 2 - 0.5 + cl * p.turnSin[i] * k, 0, side - 1.001);
                const y = clamp(side / 2 - 0.5 - (p.cos * sl - p.sin * up) * k, 0, side - 1.001);
                const x0 = x | 0;
                const y0 = y | 0;
                const fx = x - x0;
                const fy = y - y0;
                const o = (y0 * side + x0) * 4;
                const w = share * smooth((z - LOW) / SPAN);
                const w00 = (1 - fx) * (1 - fy) * w;
                const w10 = fx * (1 - fy) * w;
                const w01 = (1 - fx) * fy * w;
                const w11 = fx * fy * w;
                const below = o + side * 4;
                red += data[o] * w00 + data[o + 4] * w10 + data[below] * w01 + data[below + 4] * w11;
                green += data[o + 1] * w00 + data[o + 5] * w10 + data[below + 1] * w01 + data[below + 5] * w11;
                blue += data[o + 2] * w00 + data[o + 6] * w10 + data[below + 2] * w01 + data[below + 6] * w11;
                sum += w;
            }
            const o = (j * W + (first + i + W) % W) * 4;
            day[o + 3] = sum * 255;
            if (sum > 0) {
                day[o] = TONE[(red / sum + 0.5) | 0];
                day[o + 1] = TONE[(green / sum + 0.5) | 0];
                day[o + 2] = TONE[(blue / sum + 0.5) | 0];
            }
        }
    }
}

// La peau en place, gardee tant que les photos ne changent pas.
let skin = null;

/**
 * Peau du globe pour ces photos : [{ file, src, lat, lon, dist, scale, side }], voyez
 * stitch(). Elle est rendue tout de suite, puis se remplit. Celle d'avant, s'il y en
 * a une, reste visible jusqu'a ce que les photos la recouvrent.
 *   day, night  planispheres de W x H pixels ; l'opacite de day dit ce que les
 *               photos montrent
 *   stage       change a chaque progres, que onStep() annonce
 *   ready       vrai une fois les photos posees ; got compte celles qui sont venues
 *   whole       faux si une image a manque : la demande suivante reessaiera
 */
export function globeSkin(ctx, frames) {
    const ring = pickFrames(frames);
    const key = ring.map((one) => one.file).join('|');
    const again = skin !== null && skin.key === key;
    if (again && skin.whole) {
        return skin;
    }
    const mine = {
        key, stage: 0, whole: true, onStep: () => {},
        ready: again && skin.ready,
        got: again ? skin.got : 0,
        day: skin ? skin.day.slice() : new Uint8ClampedArray(W * H * 4),
        // Avant l'arrivee de la carte, une nuit unie.
        night: skin ? skin.night : new Uint8ClampedArray(W * H * 4).fill(16)
    };
    skin = mine;
    const step = () => {
        mine.stage += 1;
        mine.onStep();
    };
    const map = fetchImage(`img/earth-night.jpg?v=${ctx.assets}`).then((image) => {
        if (image) {
            mine.night = pixelsOf(ctx, image, W, H);
            step();
        }
        return image !== null;
    });
    (async () => {
        // Toutes les photos sont demandees d'un coup, puis posees d'ouest en est, a
        // mesure qu'elles arrivent. Trois au plus sont depliees en memoire : les deux
        // que l'on assemble, et la premiere, qui sert aussi en dernier.
        const slots = ring.map((frame) => fetchImage(frame.src));
        let got = 0;
        let first = null;
        let last = null;
        const join = async (next) => {
            stitch(mine.day, last, next);
            step();
            // La page garde la main entre deux fuseaux.
            await new Promise((resolve) => {
                window.setTimeout(resolve, 0);
            });
        };
        for (let i = 0; i < ring.length; i += 1) {
            const image = await slots[i];
            // Une photo perdue laisse la place a ses voisines.
            if (image) {
                const { side } = ring[i];
                const next = { ...ring[i], data: pixelsOf(ctx, image, side, side) };
                got += 1;
                if (last) {
                    await join(next);
                }
                first = first || next;
                last = next;
            }
        }
        if (last) {
            await join(first);
        }
        mine.got = got;
        mine.ready = true;
        step();
        mine.whole = got === ring.length && await map;
    })();
    return mine;
}

// --- Dessin du globe ---------------------------------------------------------------

// Part du jour, eclat du jour et lisere bleu de l'air, tabules : les deux premiers
// selon le sinus de la hauteur du Soleil, de -1 a 1, le dernier selon la pente du sol
// vue de l'ecran, de 0 au bord a 1 au centre.
const STEPS = 1023;
const tabled = (fn) => Float32Array.from({ length: STEPS + 1 }, (_, i) => fn(i / STEPS));
const DAYLIGHT = tabled((i) => smooth((i * 2 - 1 + 0.12) / 0.24));
const LIT = tabled((i) => 0.42 + 0.62 * smooth((i * 2 - 1 + 0.05) / 0.62));
const AIR = tabled((i) => 0.62 * (1 - i) ** 3.2);
// La ou il fait jour mais ou aucune photo ne montre rien : la carte de nuit, a
// moitie effacee sous une brume, et plafonnee a SOIL, ce qui eteint ses lumieres.
const SOIL = [20, 29, 52];
const MIST = [50, 62, 86];

/** Angle dont la tangente est y / x, en tours, a un cent-millieme pres : quatre fois plus vite que Math.atan2. */
function turnOf(y, x) {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const t = ax > ay ? ay / ax : ay === 0 ? 0 : ax / ay;
    const s = t * t;
    let a = t * (0.999866 + s * (-0.3302995 + s * (0.180141 + s * (-0.085133 + s * 0.0208351)))) / (2 * Math.PI);
    if (ay >= ax) {
        a = 0.25 - a;
    }
    if (x < 0) {
        a = 0.5 - a;
    }
    return y < 0 ? -a : a;
}

/**
 * Peint des lignes du globe dans "out", image de w x h pixels. look decrit la vue,
 * en pixels de cette image : centre x et y, rayon r, sinus et cosinus de la rotation
 * et de l'inclinaison de la camera, direction du Soleil vue d'elle. fine : quatre
 * points du planisphere pour chaque pixel, au lieu du plus proche.
 */
function paintRows(out, w, from, to, look, { day, night }, fine) {
    const { x: cx, y: cy, r, sy, cy: cosYaw, sp, cp, sun } = look;
    const inner = 1 - 1.5 / r;
    for (let j = from; j < to; j += 1) {
        const ny = (cy - j - 0.5) / r;
        const wide = 1 - ny * ny;
        let o = j * w * 4;
        if (wide <= 0) {
            out.fill(0, o, o + w * 4);
            continue;
        }
        for (let i = 0; i < w; i += 1, o += 4) {
            const nx = (i + 0.5 - cx) / r;
            const rest = wide - nx * nx;
            if (rest <= 0) {
                out[o + 3] = 0;
                continue;
            }
            const nz = Math.sqrt(rest);
            // Du regard de la camera au repere de la Terre.
            const depth = ny * sp - nz * cp;
            const ex = cosYaw * nx - sy * depth;
            const ey = sy * nx + cosYaw * depth;
            const ez = ny * cp + nz * sp;
            const u = (turnOf(ey, ex) + 0.5) * W;
            const v = (0.25 - turnOf(ez, Math.sqrt(ex * ex + ey * ey))) * 2 * H;
            const at = ((nx * sun[0] + ny * sun[1] + nz * sun[2] + 1) * 0.5 * STEPS) | 0;
            const light = DAYLIGHT[at];
            const lit = LIT[at];
            let red = 0;
            let green = 0;
            let blue = 0;
            if (fine) {
                const uu = u - 0.5;
                const vv = clamp(v - 0.5, 0, H - 1.001);
                const u0 = Math.floor(uu);
                const v0 = vv | 0;
                const fx = uu - u0;
                const fy = vv - v0;
                for (let k = 0; k < 4; k += 1) {
                    const part = (k & 1 ? fx : 1 - fx) * (k & 2 ? fy : 1 - fy);
                    const q = ((v0 + (k >> 1)) * W + ((u0 + (k & 1) + W) % W)) * 4;
                    const seen = light * day[q + 3] / 255;
                    const a = part * seen * lit;
                    const b = part * (1 - light);
                    const c = part * (light - seen);
                    red += day[q] * a + night[q] * b + (Math.min(night[q], SOIL[0]) * 0.55 + MIST[0]) * c;
                    green += day[q + 1] * a + night[q + 1] * b + (Math.min(night[q + 1], SOIL[1]) * 0.55 + MIST[1]) * c;
                    blue += day[q + 2] * a + night[q + 2] * b + (Math.min(night[q + 2], SOIL[2]) * 0.55 + MIST[2]) * c;
                }
            } else {
                const q = (Math.min(H - 1, v | 0) * W + (u | 0) % W) * 4;
                const seen = light * day[q + 3] / 255;
                const a = seen * lit;
                const b = 1 - light;
                const c = light - seen;
                red = day[q] * a + night[q] * b + (Math.min(night[q], SOIL[0]) * 0.55 + MIST[0]) * c;
                green = day[q + 1] * a + night[q + 1] * b + (Math.min(night[q + 1], SOIL[1]) * 0.55 + MIST[1]) * c;
                blue = day[q + 2] * a + night[q + 2] * b + (Math.min(night[q + 2], SOIL[2]) * 0.55 + MIST[2]) * c;
            }
            // L'air bleuit le bord du globe, surtout du cote du jour.
            const air = AIR[(nz * STEPS) | 0] * (0.16 + 0.84 * light);
            out[o] = red * (1 - air) + 92 * air;
            out[o + 1] = green * (1 - air) + 158 * air;
            out[o + 2] = blue * (1 - air) + 255 * air;
            // Bord adouci sur un pixel.
            const rho = nx * nx + ny * ny;
            out[o + 3] = rho < inner * inner ? 255 : 255 * clamp((1 - Math.sqrt(rho)) * r + 0.5, 0, 1);
        }
    }
}

/** Un dessin du globe, garde dans son propre canvas. */
function makeSheet(ctx) {
    return { canvas: ctx.h('canvas', { width: 1, height: 1 }), image: null, box: null, look: null };
}

// Taille du dessin pendant un mouvement, en part des pixels de l'ecran : elle
// s'ajuste a la vitesse de la machine.
let ease = 0.7;
const FAST_MS = 9;
const CALM_MS = 140;
const SLICE_MS = 10;
// Cote maximal du dessin soigne, en pixels.
const FINE_MAX = 1700;

/**
 * Peintre du globe. Rend paint(g, vue, encore) : pendant un mouvement, un dessin
 * rapide a chaque image ; des que la vue se pose, un dessin soigne, fait par
 * tranches pour ne pas figer la page, que encore() vient ensuite montrer.
 */
function globePainter(ctx) {
    const quick = makeSheet(ctx);
    let fine = makeSheet(ctx);
    let spare = makeSheet(ctx);
    let timer = null;
    let wanted = null;

    /** Partie du globe qui est dans le cadre, a "zoom" pixels de dessin par pixel de page. */
    function frame(view, zoom) {
        const x0 = Math.max(0, view.x - view.r - 1);
        const y0 = Math.max(0, view.y - view.r - 1);
        const w = Math.max(1, Math.ceil((Math.min(view.width, view.x + view.r + 1) - x0) * zoom));
        const h = Math.max(1, Math.ceil((Math.min(view.height, view.y + view.r + 1) - y0) * zoom));
        return { x0, y0, w, h, zoom, look: { ...view, x: (view.x - x0) * zoom, y: (view.y - y0) * zoom, r: view.r * zoom } };
    }

    /** Met une feuille a la taille voulue ; ses pixels restent d'une image a l'autre. */
    function open(sheet, box) {
        const { canvas } = sheet;
        if (!sheet.image || canvas.width !== box.w || canvas.height !== box.h) {
            canvas.width = box.w;
            canvas.height = box.h;
            sheet.image = canvas.getContext('2d').createImageData(box.w, box.h);
        }
        sheet.box = box;
        return { pen: canvas.getContext('2d'), image: sheet.image };
    }

    const lay = (g, sheet) => g.drawImage(sheet.canvas, sheet.box.x0, sheet.box.y0, sheet.box.w / sheet.box.zoom, sheet.box.h / sheet.box.zoom);

    /** Meme cadrage et meme peau. */
    const near = (a, b) => a !== null && a.skin === b.skin && a.stage === b.stage &&
        ['x', 'y', 'r', 'width', 'height', 'dpr', 'sy', 'cy', 'sp', 'cp'].every((k) => Math.abs(a[k] - b[k]) < 1e-9);
    /** Meme Soleil, a un cinquieme de degre pres : moins d'une minute les separe. */
    const sameSun = (a, b) => a.sun[0] * b.sun[0] + a.sun[1] * b.sun[1] + a.sun[2] * b.sun[2] > 0.999995;

    /** Dessin soigne de la derniere vue demandee, par tranches de quelques lignes. */
    function refine(again) {
        timer = null;
        const view = wanted;
        const across = Math.min(view.width, 2 * view.r) * view.dpr;
        const box = frame(view, view.dpr * Math.min(1, FINE_MAX / across));
        const { pen, image } = open(spare, box);
        let row = 0;
        const slice = () => {
            if (wanted !== view || !view.canvas.isConnected) {
                return;
            }
            const until = performance.now() + SLICE_MS;
            while (row < box.h && performance.now() < until) {
                const next = Math.min(box.h, row + 8);
                paintRows(image.data, box.w, row, next, box.look, view.skin, true);
                row = next;
            }
            if (row < box.h) {
                window.setTimeout(slice, 0);
                return;
            }
            pen.putImageData(image, 0, 0);
            spare.look = view;
            [fine, spare] = [spare, fine];
            again();
        };
        slice();
    }

    return (g, view, again) => {
        const settled = near(fine.look, view);
        const done = settled && sameSun(fine.look, view);
        if (!done && !(near(wanted, view) && sameSun(wanted, view) && wanted.canvas === view.canvas)) {
            wanted = view;
            window.clearTimeout(timer);
            // En lecture, chaque image remplace la precedente : rien ne se pose.
            timer = window.setTimeout(refine, CALM_MS, again);
        }
        if (settled) {
            lay(g, fine);
            return;
        }
        const begun = performance.now();
        const box = frame(view, view.dpr * ease);
        const { pen, image } = open(quick, box);
        paintRows(image.data, box.w, 0, box.h, box.look, view.skin, false);
        pen.putImageData(image, 0, 0);
        lay(g, quick);
        const spent = performance.now() - begun;
        ease = clamp(ease * (spent > FAST_MS * 1.5 ? 0.88 : spent < FAST_MS * 0.6 ? 1.05 : 1), 0.28, 1);
    };
}

// Un seul peintre pour la page et le plein ecran, garde d'un affichage a l'autre : le
// globe reste net quand la rubrique est rafraichie.
let painter = null;

// --- Scene ---------------------------------------------------------------------------

const GOLD = '#f2c96d';
// Teinte d'une orbite, puis du nom de son satellite : chacun la sienne.
const TINTS = [['#5fd6a2', '#a4f2d0'], ['#ff9a86', '#ffc6ba'], ['#b9a2ff', '#d8cbff'], ['#7cc7ff', '#c0e4ff']];
// Points d'une orbite dessinee.
const RING = 120;

const pointAt = (lat, lon, r) => [
    r * Math.cos(lat * RAD) * Math.cos(lon * RAD), r * Math.cos(lat * RAD) * Math.sin(lon * RAD), r * Math.sin(lat * RAD)
];

/** Vue qui met un lieu face a la camera, un peu au-dessus du milieu. */
export const facing = (place) => ({ yaw: place.lon + 90, pitch: clamp(place.lat * 0.55, -45, 45), zoom: 1 });

/** Vrai si un satellite est assez bas pour tenir dans le dessin. state : voyez sat.stateAt(). */
export const inReach = (state) => state !== null && state.height < CEILING_KM;

/** Rotation de la camera qui la laisse fixe dans l'espace pendant "ms" : la Terre tourne sous elle. */
export const spin = (ms) => -ms / 86164090.5 * 360;

/** Halo de l'air, plus vif du cote du Soleil. */
function drawHalo(g, { x, y, r, sun }) {
    const flat = Math.hypot(sun[0], sun[1]) || 1;
    const push = 0.018 * r * Math.min(1, flat * 1.4);
    const hx = x + sun[0] / flat * push;
    const hy = y - sun[1] / flat * push;
    const halo = g.createRadialGradient(hx, hy, r * 0.96, hx, hy, r * 1.075);
    // De face, la nuit ne laisse qu'un mince contre-jour.
    const force = 0.30 + 0.5 * clamp(sun[2] + 0.75, 0, 1);
    halo.addColorStop(0, `rgb(96 160 255 / ${Math.round(force * 100)}%)`);
    halo.addColorStop(0.42, `rgb(84 148 255 / ${Math.round(force * 34)}%)`);
    halo.addColorStop(1, 'rgb(70 130 255 / 0%)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(hx, hy, r * 1.075, 0, 2 * Math.PI);
    g.fill();
}

/**
 * Le globe, ses lieux et ses satellites, a l'instant que rend dateOf().
 *   skin        voyez globeSkin()
 *   places      [{ id, label, lat, lon }]
 *   satellites  [{ name, orbit }], orbit venant de sat.makeSat()
 *   stars       () => etoiles du fond, preparees par js/orrery.js, ou une liste vide
 * Rend paint(pen, again), que js/scene3d.js appelle a chaque image.
 */
export function earthScene(ctx, { skin: coat, places, satellites, stars, dateOf }) {
    const { t } = ctx;
    painter = painter || globePainter(ctx);

    return (pen, again) => {
        // Chaque progres de la peau se voit dans la derniere scene peinte.
        coat.onStep = again;
        const date = dateOf();
        const over = ctx.sky.sunOver(date);
        const sun = pen.turn(pointAt(over.lat, over.lon, 1));
        // Les etoiles ne tournent pas avec la Terre.
        pen.stars(stars(), ctx.Astronomy.SiderealTime(date) * 15);

        const middle = pen.at([0, 0, 0]);
        const r = GLOBE * pen.unit;
        pen.shape([0, 0, 0], (g) => {
            const view = { ...pen.camera, canvas: pen.canvas, x: middle.x, y: middle.y, r, sun, skin: coat, stage: coat.stage };
            drawHalo(g, view);
            painter(g, view, again);
        });

        /** Vrai pour un point que le globe ne cache pas. */
        const visible = (p) => p.z > 0 || Math.hypot(p.x - middle.x, p.y - middle.y) > r;

        // Les noms prennent place dans l'ordre : le lieu affiche, les autres, qui ne
        // bougent pas, puis les satellites.
        const order = [...places].sort((a, b) => Number(b.id === ctx.siteId) - Number(a.id === ctx.siteId));
        for (const place of order) {
            const here = place.id === ctx.siteId;
            const spot = pen.at(pointAt(place.lat, place.lon, GLOBE));
            if (spot.z <= 0.02) {
                continue;
            }
            // Un rien plus haut que ses voisins, son point passe devant les leurs.
            pen.shape(pointAt(place.lat, place.lon, GLOBE * (here ? 1.02 : 1.002)), (g) => {
                g.lineWidth = 2;
                g.strokeStyle = here ? 'rgb(8 11 18 / 80%)' : '#ffffff';
                g.fillStyle = here ? GOLD : 'rgb(8 11 18 / 55%)';
                g.beginPath();
                g.arc(spot.x, spot.y, here ? 5.5 : 4.5, 0, 2 * Math.PI);
                g.fill();
                g.stroke();
            });
            pen.name({ x: spot.x, y: spot.y, r: 6 }, place.label, { strong: here, color: here ? GOLD : '#ffffff' });
        }

        satellites.forEach(({ name, orbit }, rank) => {
            const state = sat.stateAt(orbit, date);
            const ring = inReach(state) ? sat.ringOf(orbit, date, RING) : null;
            if (!ring) {
                return;
            }
            const [tint, pale] = TINTS[rank % TINTS.length];
            const points = ring.map((p) => p.map((x) => x * GLOBE));
            pen.line(points, { color: tint, thick: 1.4, alpha: (i) => 0.16 + 0.8 * (i / RING) ** 2.2 });
            const here = pen.at(points[RING]);
            if (!visible(here)) {
                return;
            }
            // Un rien plus pres de l'oeil que sa trace, qui passe ainsi dessous.
            const near = here.z > 0 ? 1.02 : 0.98;
            pen.shape(points[RING].map((x) => x * near), (g) => {
                g.fillStyle = 'rgb(5 8 16 / 70%)';
                g.beginPath();
                g.arc(here.x, here.y, 6, 0, 2 * Math.PI);
                g.fill();
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.arc(here.x, here.y, 3.4, 0, 2 * Math.PI);
                g.fill();
                g.lineWidth = 1.6;
                g.strokeStyle = tint;
                g.stroke();
            });
            pen.name({ x: here.x, y: here.y, r: 6 }, state.lit ? name : t('ea.inShadow', { name }), { color: pale });
        });
    };
}
