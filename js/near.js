// =============================================================================
// Astro Board - rapprochements
//
// Cherche les soirs et les matins ou la Lune passe pres d'une planete, et ou
// deux planetes se croisent, tels qu'on les voit du site : de nuit, les deux
// astres assez hauts. La Lune est proche : d'un continent a l'autre, elle se
// decale de pres de deux fois sa largeur devant les planetes. L'ecart annonce
// est donc celui du site, pas celui du centre de la Terre.
//
// Toutes les positions viennent d'Astronomy Engine. Un premier balayage, vu du
// centre de la Terre, situe chaque rencontre ; seules celles qui promettent
// sont ensuite suivies depuis le site.
// =============================================================================

/* global Astronomy */

import { PLANETS } from './sky.js?v=1.0.0-12';

const HOUR_MS = 3600000;
const DAY_MS = 86400000;
const MINUTE_MS = 60000;

// Ecart maximal retenu, en degres : les deux astres tiennent alors ensemble
// dans le champ de jumelles courantes.
const LIMIT = 5;

// Hauteur minimale des deux astres, et hauteur maximale du Soleil : en dessous
// de -6 degres, les planetes brillantes ressortent deja.
const MIN_ALT = 10;
const SUN_ALT = -6;

// Une planete plus faible que cette magnitude se perd dans la clarte de la
// Lune pour l'oeil nu : elle n'est annoncee que si le site a un instrument.
export const BRIGHT_MAG = 3;

// Celles-ci le sont toujours : sans instrument, inutile de les suivre.
const FAINT_PLANETS = ['Uranus', 'Neptune'];

// Rayon de la Lune en kilometres : en dessous de son rayon apparent, l'ecart
// n'est plus un rapprochement mais une occultation.
const MOON_KM = 1737.4;

// Vue du sol, la Lune se decale d'un degre au plus par rapport a sa position
// vue du centre de la Terre.
const PARALLAX = 1.02;

// Trop pres du Soleil, une planete ne se voit jamais de nuit.
const GLARE = 10;

// Deux planetes restent voisines plusieurs nuits : si la nuit la plus proche
// du plus petit ecart ne convient pas, les suivantes et les precedentes sont
// essayees, dans la limite de ce nombre de jours.
const NIGHTS = 10;

// Pas du premier examen d'une rencontre. En vingt minutes, la hauteur d'un
// astre change de cinq degres au plus : une fenetre plus courte que ce pas se
// devine aux deux instants qui l'entourent.
const STEP_MS = 20 * MINUTE_MS;
const STEP_ALT = 5.1;

// Un astre bas se cache vite derriere une maison. Tant que les deux ne sont pas
// a la hauteur confortable, un degre gagne vaut ce petit ecart de plus.
const ALT_WORTH = 0.05;

// Nombre de jours entre deux positions calculees : voir Table.
const TABLE_DAYS = { Moon: 1, Mercury: 2 };
const TABLE_DAYS_OTHERS = 4;

// --- Directions -----------------------------------------------------------------

/** Ramene un vecteur a la longueur 1. */
function unit(v) {
    const n = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / n, v[1] / n, v[2] / n];
}

/** Position exacte d'un corps vu du centre de la Terre : repere J2000, en unites astronomiques. */
function exact(body, ms) {
    const date = new Date(ms);
    const v = body === 'Moon' ? Astronomy.GeoMoon(date) : Astronomy.GeoVector(body, date, true);
    return [v.x, v.y, v.z];
}

/** Angle en degres entre deux vecteurs. */
function angle(a, b) {
    const [u, v] = [unit(a), unit(b)];
    return Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))) * Astronomy.RAD2DEG;
}

/** Instants ou une suite de valeurs passe par un minimum. */
function minima(values) {
    const list = [];
    for (let i = 1; i < values.length - 1; i += 1) {
        if (values[i] <= values[i - 1] && values[i] < values[i + 1]) {
            // Sommet de la parabole passant par le carre des trois ecarts : la
            // position du minimum entre deux pas, et sa valeur.
            const [a, b, c] = [values[i - 1] ** 2, values[i] ** 2, values[i + 1] ** 2];
            const bend = a - 2 * b + c;
            const shift = bend > 0 ? (a - c) / (2 * bend) : 0;
            list.push({ at: i + shift, value: Math.sqrt(Math.max(0, b - (a - c) * shift / 4)) });
        }
    }
    return list;
}

/**
 * Positions tabulees d'un corps, reliees par la courbe du troisieme degre qui
 * passe par les quatre plus proches. Bien plus rapide qu'un calcul exact, et
 * juste a deux milliemes de degre pres.
 */
class Table {
    constructor(body, from, until) {
        this.step = (TABLE_DAYS[body] || TABLE_DAYS_OTHERS) * DAY_MS;
        this.start = from - this.step;
        const count = Math.ceil((until - this.start) / this.step) + 3;
        this.list = Array.from({ length: count }, (unused, i) => exact(body, this.start + i * this.step));
    }

    at(ms) {
        const x = (ms - this.start) / this.step;
        const i = Math.max(1, Math.min(this.list.length - 3, Math.floor(x)));
        const p = x - i;
        // Poids de Lagrange des quatre positions voisines.
        const weights = [
            -p * (p - 1) * (p - 2) / 6, (p + 1) * (p - 1) * (p - 2) / 2,
            -(p + 1) * p * (p - 2) / 2, (p + 1) * p * (p - 1) / 6
        ];
        const out = [0, 0, 0];
        weights.forEach((weight, k) => {
            const v = this.list[i - 1 + k];
            out[0] += weight * v[0];
            out[1] += weight * v[1];
            out[2] += weight * v[2];
        });
        return out;
    }
}

// --- Vue depuis le site ------------------------------------------------------------

/** Ce que voit le site d'un couple d'astres. */
class Site {
    /** where donne la position d'un corps a un instant, d'apres les tables. */
    constructor(observer, where) {
        this.observer = observer;
        this.where = where;
    }

    /** Hauteur et azimut d'une position J2000 ; "bend" vaut 'normal' pour tenir compte de la refraction. */
    static horizon(rotation, time, v, bend) {
        const p = Astronomy.HorizonFromVector(
            Astronomy.RotateVector(rotation, new Astronomy.Vector(v[0], v[1], v[2], time)), bend);
        return { alt: p.lat, az: p.lon };
    }

    /**
     * Les deux astres a un instant : { ms, sep, alt, az, moon, margin }, avec leur
     * ecart, la hauteur du plus bas, l'azimut du second et le rayon apparent de
     * la Lune. margin dit de combien de degres on y voit : negatif, il fait trop
     * clair ou l'un des deux est trop bas. En plein jour, seul margin est rendu.
     */
    look(a, b, ms, where = this.where, always = false) {
        const time = Astronomy.MakeTime(new Date(ms));
        const rotation = Astronomy.Rotation_EQJ_HOR(time, this.observer);
        const dark = SUN_ALT - Site.horizon(rotation, time, this.where('Sun', ms), null).alt;
        if (dark < -STEP_ALT && !always) {
            return { ms, margin: dark };
        }
        let first = where(a, ms);
        let moon = 0;
        if (a === 'Moon') {
            // Vue du sol, et non du centre de la Terre.
            const ground = Astronomy.ObserverVector(time, this.observer, false);
            first = [first[0] - ground.x, first[1] - ground.y, first[2] - ground.z];
            moon = Math.asin(MOON_KM / (Math.hypot(...first) * Astronomy.KM_PER_AU)) * Astronomy.RAD2DEG;
        }
        const second = where(b, ms);
        const one = Site.horizon(rotation, time, first, 'normal');
        const two = Site.horizon(rotation, time, second, 'normal');
        const alt = Math.min(one.alt, two.alt);
        return { ms, sep: angle(first, second), alt, az: two.az, moon, margin: Math.min(dark, alt - MIN_ALT) };
    }

    /** Fenetres ou l'on voit les deux astres entre deux instants : [{ from, to }]. */
    windows(a, b, from, to) {
        const margin = (ms) => this.look(a, b, ms).margin;
        // Instant ou l'on commence, ou cesse, d'y voir entre "dim" et "clear".
        const edge = (dim, clear) => {
            let [no, yes] = [dim, clear];
            for (let i = 0; i < 7; i += 1) {
                const mid = (no + yes) / 2;
                if (margin(mid) < 0) {
                    no = mid;
                } else {
                    yes = mid;
                }
            }
            return yes;
        };
        // Meilleur instant entre deux autres ou l'on ne voit rien.
        const peak = (start, end) => {
            let [low, high] = [start, end];
            for (let i = 0; i < 10; i += 1) {
                const third = (high - low) / 3;
                if (margin(low + third) < margin(high - third)) {
                    low += third;
                } else {
                    high -= third;
                }
            }
            return (low + high) / 2;
        };
        const list = [];
        let open = null;
        let before = null;
        for (let ms = from; ms <= to; ms += STEP_MS) {
            const now = margin(ms);
            if (now >= 0 && open === null) {
                open = before === null ? ms : edge(ms - STEP_MS, ms);
            } else if (now < 0 && open !== null) {
                list.push({ from: open, to: edge(ms, ms - STEP_MS) });
                open = null;
            } else if (now < 0 && before !== null && before < 0 && now + before >= -STEP_ALT) {
                const top = peak(ms - STEP_MS, ms);
                if (margin(top) >= 0) {
                    list.push({ from: edge(ms - STEP_MS, top), to: edge(ms, top) });
                }
            }
            before = now;
        }
        if (open !== null) {
            list.push({ from: open, to });
        }
        return list;
    }

    /**
     * Meilleure vue d'un couple dans une suite de fenetres : celle dont le cout
     * est le plus faible, a la minute pres. null si l'ecart y depasse toujours
     * LIMIT.
     */
    best(a, b, windows, cost) {
        let best = null;
        const scan = (from, to, step) => {
            for (const slot of windows) {
                const end = Math.min(to, slot.to);
                for (let ms = Math.max(from, slot.from); ms <= end; ms = ms < end ? Math.min(end, ms + step) : Infinity) {
                    const view = this.look(a, b, ms, this.where, true);
                    if (view.sep <= LIMIT && (!best || cost(view) < cost(best))) {
                        best = view;
                    }
                }
            }
        };
        scan(-Infinity, Infinity, STEP_MS);
        for (const [reach, step] of [[STEP_MS, 4 * MINUTE_MS], [4 * MINUTE_MS, MINUTE_MS]]) {
            if (best) {
                scan(best.ms - reach, best.ms + reach, step);
            }
        }
        return best;
    }
}

/**
 * Meilleur moment pour voir la Lune pres d'une planete autour d'un instant, ou
 * null si la rencontre se passe de jour, sous l'horizon ou trop bas. C'est celui
 * du plus petit ecart, sauf si les deux astres sont alors bas et que patienter
 * un peu les montre mieux. comfort est la hauteur, en degres, au-dela de
 * laquelle il n'y a plus rien a y gagner.
 */
function bestMoonMoment(site, body, center, comfort) {
    // La Lune parcourt environ un demi-degre par heure : au-dela de treize
    // heures, elle est trop loin.
    const windows = site.windows('Moon', body, center - 13 * HOUR_MS, center + 13 * HOUR_MS);
    const closest = site.best('Moon', body, windows, (view) => view.sep);
    if (!closest || closest.sep < closest.moon) {
        return closest;
    }
    return site.best('Moon', body, windows, (view) => view.sep + Math.max(0, comfort - view.alt) * ALT_WORTH);
}

/**
 * Meilleur moment pour voir deux planetes voisines autour d'un instant. Leur
 * ecart change peu en une nuit : la nuit la plus proche du plus petit ecart
 * est retenue, au moment ou les deux astres y sont le plus haut.
 */
function bestPlanetMoment(site, a, b, center) {
    for (let day = 0; day <= NIGHTS; day += 1) {
        for (const shift of day === 0 ? [0] : [-day, day]) {
            const middle = center + shift * DAY_MS;
            const windows = site.windows(a, b, middle - 12 * HOUR_MS, middle + 12 * HOUR_MS);
            const best = site.best(a, b, windows, (view) => -view.alt);
            if (best) {
                return best;
            }
        }
    }
    return null;
}

/**
 * Debut et fin d'une occultation par la Lune autour d'un instant ou la
 * planete est cachee : { start, end } en millisecondes, chacun null s'il a
 * lieu de jour ou trop bas pour etre vu.
 */
function hiddenSpan(site, body, inside) {
    const edge = (sign) => {
        let near = 0;
        let far = 2 * HOUR_MS;
        for (let i = 0; i < 24; i += 1) {
            const mid = (near + far) / 2;
            const view = site.look('Moon', body, inside + sign * mid, exact, true);
            if (view.sep < view.moon) {
                near = mid;
            } else {
                far = mid;
            }
        }
        const view = site.look('Moon', body, inside + sign * near, exact, true);
        return view.margin >= 0 ? view.ms : null;
    };
    return { start: edge(-1), end: edge(1) };
}

// --- Recherche ----------------------------------------------------------------------

/**
 * Rapprochements visibles du site entre deux dates :
 *   [{ ms, a, b, sep, alt, az, dim, mag, hidden }]
 *   ms      meilleur moment
 *   a, b    les deux astres ; la Lune vient toujours en premier
 *   sep     ecart en degres, vu du site
 *   alt     hauteur du plus bas des deux ; az direction du second
 *   dim     le plus faible des deux, la Lune mise a part ; mag sa magnitude
 *   hidden  { start, end } si la Lune cache la planete, null sinon
 * Options :
 *   faint    vrai si le site a de quoi voir une planete faible pres de la Lune
 *   comfort  hauteur en degres a laquelle les astres se voient sans peine
 *   pause    fonction attendue entre deux etapes, pour laisser respirer la page
 */
export async function closeApproaches(observer, from, until, { faint = false, comfort = 20, pause = () => null } = {}) {
    const start = from.getTime() - DAY_MS;
    const end = until.getTime() + DAY_MS;
    const bodies = PLANETS.filter((body) => faint || !FAINT_PLANETS.includes(body));
    // Les tables couvrent aussi les nuits voisines des deux bouts.
    const tables = new Map();
    for (const body of ['Sun', 'Moon', ...bodies]) {
        tables.set(body, new Table(body, start - (NIGHTS + 1) * DAY_MS, end + (NIGHTS + 1) * DAY_MS));
        await pause();
    }
    const where = (body, ms) => tables.get(body).at(ms);
    const site = new Site(observer, where);
    const magnitude = (body, ms) => Astronomy.Illumination(body, new Date(ms)).mag;
    const hopeless = (body, ms) => angle(where(body, ms), where('Sun', ms)) < GLARE;
    /** Le plus faible des astres donnes a un instant : { dim, mag }. */
    const dimmest = (list, ms) => list.map((body) => ({ dim: body, mag: magnitude(body, ms) }))
        .reduce((x, y) => (y.mag > x.mag ? y : x));
    /** Instants ou l'ecart de deux corps, vu du centre de la Terre, passe par un minimum. */
    const meetings = (a, b, step) => {
        const gaps = [];
        for (let ms = start; ms <= end; ms += step) {
            gaps.push(angle(where(a, ms), where(b, ms)));
        }
        return minima(gaps).map((low) => ({ ms: start + low.at * step, value: low.value }));
    };

    const found = [];
    const keep = (a, b, view) => {
        if (!view || view.ms < from.getTime() || view.ms > until.getTime()) {
            return;
        }
        const { dim, mag } = dimmest(a === 'Moon' ? [b] : [a, b], view.ms);
        if (mag <= BRIGHT_MAG || faint) {
            const hidden = a === 'Moon' && view.sep < view.moon ? hiddenSpan(site, b, view.ms) : null;
            found.push({ ms: view.ms, a, b, sep: view.sep, alt: view.alt, az: view.az, dim, mag, hidden });
        }
    };

    for (const body of bodies) {
        for (const { ms, value } of meetings('Moon', body, DAY_MS / 4)) {
            if (value <= LIMIT + PARALLAX && !hopeless(body, ms)) {
                keep('Moon', body, bestMoonMoment(site, body, ms, comfort));
            }
        }
        await pause();
    }
    for (const [index, a] of bodies.entries()) {
        for (const b of bodies.slice(index + 1)) {
            for (const { ms, value } of meetings(a, b, DAY_MS)) {
                if (value <= LIMIT && !hopeless(a, ms) && !hopeless(b, ms)) {
                    keep(a, b, bestPlanetMoment(site, a, b, ms));
                }
            }
        }
        await pause();
    }
    return found.sort((x, y) => x.ms - y.ms);
}
