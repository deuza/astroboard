// =============================================================================
// Astro Board - satellites
//
// Position des satellites calculee dans le navigateur a partir de leurs
// orbites (fichier data/tle.json), avec la bibliotheque satellite.js
// (lib/satellite.min.js, modele SGP4). Sert a la trajectoire d'un passage dans
// le ciel et a la trace au sol sur la carte du monde.
//
// Le tableau des passages, lui, vient de N2YO : ce module ne le recalcule pas.
// Il permet seulement de verifier qu'une orbite est encore coherente avec un
// passage annonce avant de dessiner quoi que ce soit (fonction agrees).
// =============================================================================

import {
    twoline2satrec, propagate, gstime, eciToGeodetic, eciToEcf, ecfToLookAngles,
    degreesLat, degreesLong, sunPos, shadowFraction
} from '../lib/satellite.min.js';

const RAD = Math.PI / 180;
// Rayon de la Terre a l'equateur.
const EARTH_KM = 6378.137;

/** Jour julien d'une date : c'est ce qu'attend sunPos. */
function julianDay(date) {
    return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Prepare un satellite a partir d'une entree de tle.json ({ id, name, line1,
 * line2 }). Rend null si l'orbite est illisible.
 */
export function makeSat(entry) {
    if (!entry || typeof entry.line1 !== 'string' || typeof entry.line2 !== 'string') {
        return null;
    }
    try {
        const rec = twoline2satrec(entry.line1, entry.line2);
        if (!rec || rec.error) {
            return null;
        }
        return { id: entry.id, name: entry.name, rec, epoch: epochOf(entry.line1) };
    } catch {
        return null;
    }
}

/**
 * Date de reference d'une orbite, lue dans sa premiere ligne (colonnes 19 a
 * 32 : annee sur deux chiffres, puis jour de l'annee avec sa fraction).
 */
export function epochOf(line1) {
    const year = Number(line1.slice(18, 20));
    const day = Number(line1.slice(20, 32));
    if (!Number.isFinite(year) || !Number.isFinite(day)) {
        return null;
    }
    const full = year < 57 ? 2000 + year : 1900 + year;
    return new Date(Date.UTC(full, 0, 1) + (day - 1) * 86400000);
}

/**
 * Etat d'un satellite a un instant, ou null si le modele echoue :
 *   lat, lon   point survole, en degres
 *   height     altitude en km
 *   shadow     part du Soleil cachee par la Terre vue du satellite : 0 en
 *              plein soleil, 1 dans l'ombre
 *   lit        vrai tant que le satellite recoit du soleil
 *   ecf        position dans le repere terrestre, pour lookFrom
 */
export function stateAt(sat, date) {
    let pv;
    try {
        pv = propagate(sat.rec, date);
    } catch {
        return null;
    }
    if (!pv || !pv.position || typeof pv.position.x !== 'number' || Number.isNaN(pv.position.x)) {
        return null;
    }
    const gmst = gstime(date);
    const geo = eciToGeodetic(pv.position, gmst);
    const shadow = shadowFraction(sunPos(julianDay(date)).rsun, pv.position);
    return {
        t: date.getTime() / 1000,
        lat: degreesLat(geo.latitude),
        lon: degreesLong(geo.longitude),
        height: geo.height,
        shadow,
        lit: shadow < 0.99,
        ecf: eciToEcf(pv.position, gmst)
    };
}

/**
 * Direction d'un satellite vu d'un lieu : hauteur et azimut en degres,
 * distance en km. "place" est l'objet site de site.json (lat, lon, alt).
 */
export function lookFrom(state, place) {
    const look = ecfToLookAngles({
        latitude: place.lat * RAD,
        longitude: place.lon * RAD,
        height: (typeof place.alt === 'number' ? place.alt : 0) / 1000
    }, state.ecf);
    return {
        alt: look.elevation / RAD,
        az: (((look.azimuth / RAD) % 360) + 360) % 360,
        range: look.rangeSat
    };
}

// Duree la plus longue d'une trajectoire dans le ciel, en secondes. Un passage
// visible dure quelques minutes : au-dela d'une heure, les instants recus sont
// faux, et les suivre point par point figerait la page.
const PATH_MAX_S = 3600;

/**
 * Trajectoire dans le ciel entre deux instants (secondes Unix), un point tous
 * les "step" secondes, plus un a la fin meme quand le pas n'y tombe pas :
 * [{ t, alt, az, range, lit, height }]. Elle s'arrete au bout d'une heure, et
 * elle est vide si l'un des deux instants n'est pas un nombre.
 */
export function skyPath(sat, place, startSec, endSec, step) {
    const out = [];
    if (!Number.isFinite(startSec) || !Number.isFinite(endSec)) {
        return out;
    }
    const pace = Math.max(1, step || 10);
    const lastSec = Math.min(endSec, startSec + PATH_MAX_S);
    const times = [];
    for (let t = startSec; t < lastSec; t += pace) {
        times.push(t);
    }
    if (lastSec >= startSec) {
        times.push(lastSec);
    }
    for (const t of times) {
        const state = stateAt(sat, new Date(t * 1000));
        if (!state) {
            return [];
        }
        const look = lookFrom(state, place);
        out.push({ t, alt: look.alt, az: look.az, range: look.range, lit: state.lit, height: state.height });
    }
    return out;
}

/**
 * Trace au sol entre deux instants : [{ t, lat, lon, lit, height }].
 */
export function groundTrack(sat, startSec, endSec, step) {
    const out = [];
    const pace = Math.max(1, step || 30);
    for (let t = startSec; t <= endSec + 0.001; t += pace) {
        const state = stateAt(sat, new Date(t * 1000));
        if (!state) {
            return [];
        }
        out.push({ t, lat: state.lat, lon: state.lon, lit: state.lit, height: state.height });
    }
    return out;
}

/**
 * Le tour d'orbite qui s'acheve a un instant : count + 1 points [x, y, z] en rayons
 * terrestres, dans le repere qui tourne avec la Terre, le dernier etant la place du
 * satellite. Tous sont donnes pour ce meme instant : c'est l'orbite elle-meme, un
 * cercle ou presque, et non la trace au sol. Rend null si le modele echoue.
 */
export function ringOf(sat, date, count) {
    const turnMs = 2 * Math.PI / sat.rec.no * 60000;
    const gmst = gstime(date);
    const cos = Math.cos(gmst) / EARTH_KM;
    const sin = Math.sin(gmst) / EARTH_KM;
    const out = [];
    for (let i = 0; i <= count; i += 1) {
        let pv;
        try {
            pv = propagate(sat.rec, new Date(date.getTime() - turnMs * (1 - i / count)));
        } catch {
            return null;
        }
        if (!pv || !pv.position || !Number.isFinite(pv.position.x)) {
            return null;
        }
        const { x, y, z } = pv.position;
        out.push([x * cos + y * sin, y * cos - x * sin, z / EARTH_KM]);
    }
    return out;
}

/**
 * Rayon, en degres d'arc a la surface, du cercle d'ou un satellite a cette
 * altitude (km) est au-dessus de l'horizon.
 */
export function footprintRadius(heightKm) {
    const earth = 6371;
    return Math.acos(earth / (earth + Math.max(0, heightKm))) / RAD;
}

/**
 * Plus grande hauteur qu'un satellite peut prendre dans le ciel d'un lieu, en
 * degres : a son apogee, sur le meridien du lieu, aussi pres de lui que
 * l'inclinaison de l'orbite le permet. Negative s'il ne s'y leve jamais.
 */
export function ceilingFrom(sat, place) {
    const tilt = sat.rec.inclo / RAD;
    const gap = Math.max(0, Math.abs(place.lat) - Math.min(tilt, 180 - tilt)) * RAD;
    return Math.atan2(Math.cos(gap) - 1 / (1 + sat.rec.alta), Math.sin(gap)) / RAD;
}

/**
 * Verifie qu'une orbite retrouve un passage annonce par N2YO : la hauteur
 * calculee a l'instant du maximum doit approcher la hauteur annoncee. Une
 * orbite trop ancienne, ou une manoeuvre du satellite depuis sa publication,
 * fait echouer ce controle : mieux vaut alors ne pas dessiner de trajectoire.
 *   pass   un passage de passes.json ({ max, max_el, ... })
 * Rend { ok, delta } ou delta est l'ecart en degres (null si incalculable).
 */
export function agrees(sat, place, pass, tolerance) {
    if (!pass || typeof pass.max !== 'number' || typeof pass.max_el !== 'number') {
        return { ok: false, delta: null };
    }
    const state = stateAt(sat, new Date(pass.max * 1000));
    if (!state) {
        return { ok: false, delta: null };
    }
    const delta = Math.abs(lookFrom(state, place).alt - pass.max_el);
    return { ok: delta <= (tolerance || 5), delta };
}

/**
 * Partie visible d'un passage de passes.json : elle commence a "visible" et
 * dure "duration" secondes. Le matin, elle court jusqu'au coucher ("end"). Le
 * soir, elle s'arrete souvent avant : le satellite entre dans l'ombre de la
 * Terre alors qu'il est encore haut.
 */
export function visibleWindow(pass) {
    const start = typeof pass.visible === 'number' ? pass.visible : pass.start;
    const end = typeof pass.duration === 'number' && typeof pass.visible === 'number'
        ? Math.min(pass.end, pass.visible + pass.duration)
        : pass.end;
    return { start, end };
}
