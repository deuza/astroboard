// =============================================================================
// Astro Board - calculs propres a Mars
//
// L'opposition autour de laquelle la page raconte Mars, sa taille apparente au
// fil des mois, sa boucle parmi les etoiles et la saison qu'il y fait. Toutes
// les positions viennent d'Astronomy Engine : ce module ne fait qu'enchainer
// ses fonctions, sans rien afficher.
// =============================================================================

/* global Astronomy */

import { apparentDiameter } from './sky.js?v=1.0.0-12';

const DAY_MS = 86400000;
const RAD = Math.PI / 180;

// Une opposition passee reste la reference pendant cinq mois : Mars se voit
// encore bien le soir, et la suivante n'arrive que deux ans plus tard.
const AFTER_DAYS = 150;

// A partir de cette taille, en secondes d'arc, une opposition est "grande" :
// il s'en produit une ou deux tous les quinze a dix-sept ans.
const GREAT_SIZE = 24;

// --- Petits outils -------------------------------------------------------------

const arr = (v) => [v.x, v.y, v.z];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const later = (date, days) => new Date(date.getTime() + days * DAY_MS);

function unit(a) {
    const n = Math.hypot(a[0], a[1], a[2]);
    return [a[0] / n, a[1] / n, a[2] / n];
}

/** Ramene un ecart d'angle en degres dans l'intervalle -180 a +180. */
function wrap180(angle) {
    return ((((angle + 180) % 360) + 360) % 360) - 180;
}

/** Instant ou fn change de signe entre deux dates : fn(from) negatif, fn(to) positif. */
function crossing(fn, from, to) {
    let a = from.getTime();
    let b = to.getTime();
    // Quarante moities : la date est connue bien mieux qu'a la seconde.
    for (let i = 0; i < 40; i += 1) {
        const mid = (a + b) / 2;
        if (fn(new Date(mid)) < 0) {
            a = mid;
        } else {
            b = mid;
        }
    }
    return new Date((a + b) / 2);
}

// --- Distance et taille ----------------------------------------------------------

/** Distance de la Terre a Mars, en unites astronomiques. */
export function distance(date) {
    return Astronomy.GeoVector('Mars', date, true).Length();
}

/** Diametre apparent de Mars, en secondes d'arc. */
export function sizeAt(date) {
    return apparentDiameter('Mars', distance(date));
}

/** Premiere opposition apres un instant. */
function oppositionAfter(date) {
    return Astronomy.SearchRelativeLongitude('Mars', 0, date).date;
}

/**
 * Opposition de reference : la derniere si elle date de moins de cinq mois,
 * la prochaine sinon. Deux oppositions sont separees de 764 a 812 jours : en
 * reculant de 820 jours, la derniere est forcement trouvee.
 */
export function referenceOpposition(now) {
    let last = null;
    let next = oppositionAfter(later(now, -820));
    while (next <= now) {
        last = next;
        next = oppositionAfter(later(next, 30));
    }
    return last && now - last <= AFTER_DAYS * DAY_MS ? last : next;
}

/**
 * Instant ou Mars passe au plus pres de la Terre autour d'une opposition. Les
 * deux dates different de quelques jours : l'orbite de Mars est ovale.
 */
export function closestApproach(opposition) {
    // La distance passe par un seul minimum : elle cesse de diminuer quand son
    // ecart sur deux heures change de signe.
    return crossing((date) => distance(later(date, 1 / 24)) - distance(later(date, -1 / 24)),
        later(opposition, -20), later(opposition, 20));
}

/** Prochaine grande opposition : { date, size }, ou null si elle est trop loin. */
export function nextGreatOpposition(now) {
    let start = now;
    for (let i = 0; i < 12; i += 1) {
        const date = oppositionAfter(start);
        const size = sizeAt(date);
        if (size >= GREAT_SIZE) {
            return { date, size };
        }
        start = later(date, 30);
    }
    return null;
}

// --- Boucle parmi les etoiles ------------------------------------------------------

/** Longitude ecliptique de Mars vue de la Terre, en degres. */
function longitude(date) {
    return Astronomy.Ecliptic(Astronomy.GeoVector('Mars', date, true)).elon;
}

/**
 * Debut et fin du recul apparent de Mars parmi les etoiles, autour d'une
 * opposition : les deux instants ou sa longitude cesse de croitre, puis de
 * decroitre. Le recul dure de 60 a 81 jours, a peu pres centre sur
 * l'opposition.
 */
export function retrograde(opposition) {
    const drift = (date) => wrap180(longitude(later(date, 0.25)) - longitude(later(date, -0.25)));
    return {
        start: crossing((date) => -drift(date), later(opposition, -65), opposition),
        end: crossing(drift, opposition, later(opposition, 65))
    };
}

/**
 * Positions de Mars entre deux dates, tous les "days" jours : [{ date, ra,
 * dec }], en degres et pour l'equinoxe J2000 comme le catalogue d'etoiles.
 */
export function track(from, to, days, observer) {
    const list = [];
    for (let ms = from.getTime(); ms <= to.getTime(); ms += days * DAY_MS) {
        list.push(place('Mars', new Date(ms), observer));
    }
    return list;
}

/** Position J2000 d'un corps, en degres : { date, ra, dec }. */
export function place(body, date, observer) {
    const eq = Astronomy.Equator(body, date, observer, false, true);
    return { date, ra: eq.ra * 15, dec: eq.dec };
}

// --- Saisons et inclinaison ----------------------------------------------------------

/**
 * Longitude du Soleil vu de Mars, en degres. Elle vaut 0 a l'equinoxe de
 * printemps de son hemisphere nord, 90 au solstice d'ete, et ainsi de suite.
 */
export function solarLongitude(date) {
    const time = Astronomy.MakeTime(date);
    const state = Astronomy.HelioState('Mars', time);
    const from = [state.x, state.y, state.z];
    const orbit = unit(cross(from, [state.vx, state.vy, state.vz]));
    const pole = arr(Astronomy.RotationAxis('Mars', time).north);
    // L'equinoxe est la direction ou le plan de l'orbite coupe celui de
    // l'equateur de Mars.
    const node = unit(cross(pole, orbit));
    const ahead = cross(orbit, node);
    const sun = from.map((v) => -v);
    return (Math.atan2(dot(sun, ahead), dot(sun, node)) / RAD + 360) % 360;
}

/**
 * Saison en cours sur Mars : { index, end }. index va de 0 (printemps de
 * l'hemisphere nord) a 3 (hiver) ; end est la date de la saison suivante. La
 * plus longue des saisons martiennes dure 199 jours.
 */
export function season(date) {
    const index = Math.floor(solarLongitude(date) / 90) % 4;
    const target = (index + 1) * 90;
    return {
        index,
        end: crossing((when) => wrap180(solarLongitude(when) - target), date, later(date, 205))
    };
}

/** Inclinaison du pole nord de Mars vers la Terre, en degres ; negative vers l'autre cote. */
export function poleTilt(date) {
    const time = Astronomy.MakeTime(date);
    const toMars = unit(arr(Astronomy.GeoVector('Mars', time, true)));
    const pole = arr(Astronomy.RotationAxis('Mars', time).north);
    return Math.asin(Math.max(-1, Math.min(1, -dot(toMars, pole)))) / RAD;
}
