// =============================================================================
// Astro Board - qualite du ciel
//
// Note d'observation heure par heure, verdicts d'une nuit, et niveaux de
// seeing, de transparence et de buee. Tout ici est une estimation tiree de
// previsions : les libelles de la page le disent.
//
// Note d'une heure, de 0 a 100 :
//     note = 100 x c x (0,40 + 0,60 x q)
//     q = (0,20 h + 0,15 u + 0,10 v + 0,10 s + 0,10 r) / 0,65
// Chaque terme va de 0 a 1, 1 etant favorable : c ciel degage, h absence de
// nuages hauts, u air sec, v vent faible, s visibilite, r ecart entre la
// temperature et le point de rosee. Les nuages multiplient la note au lieu de
// s'y ajouter : un ciel couvert ne peut pas obtenir une bonne note.
// =============================================================================

import { sunAltitude, horizontal } from './sky.js?v=1.0.0-13';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);

/** Note d'une heure a partir des valeurs de prevision (unites des fichiers). */
function hourScore(v) {
    if (!isNum(v.cloud)) {
        return null;
    }
    const c = clamp01((100 - v.cloud) / 100);
    const h = isNum(v.cloudHigh) ? clamp01((100 - v.cloudHigh) / 100) : c;
    const u = isNum(v.rh) ? clamp01((100 - v.rh) / 100) : 0.5;
    // Vent en m/s dans les fichiers ; le repere de 30 km/h vient de l'esquisse.
    const wind = isNum(v.wind) ? clamp01((30 - v.wind * 3.6) / 30) : 0.5;
    const s = isNum(v.visibility) ? clamp01(v.visibility / 20000) : 0.5;
    const r = isNum(v.temp) && isNum(v.dew) ? clamp01((v.temp - v.dew) / 10) : 0.5;
    const q = (0.20 * h + 0.15 * u + 0.10 * wind + 0.10 * s + 0.10 * r) / 0.65;
    return Math.round(100 * c * (0.40 + 0.60 * q));
}

/** Verdict d'une note : excellent, good, fair ou bad. */
export function verdictOf(score) {
    if (!isNum(score)) {
        return null;
    }
    if (score >= 70) {
        return 'excellent';
    }
    if (score >= 50) {
        return 'good';
    }
    if (score >= 30) {
        return 'fair';
    }
    return 'bad';
}

/**
 * Niveau de seeing d'apres l'indice 7Timer (1 : moins de 0,5 seconde d'arc,
 * 8 : plus de 2,5). Bon jusqu'a 1 seconde d'arc, moyen jusqu'a 1,5.
 */
export function seeingLevel(index) {
    if (!isNum(index)) {
        return null;
    }
    if (index <= 3) {
        return 'good';
    }
    return index <= 5 ? 'fair' : 'poor';
}

/**
 * Niveau de seeing estime d'apres le vent a 250 hPa, en m/s. Repere de
 * Meteoblue : mauvais au-dessus de 35 m/s, et aussi en dessous de 5 m/s.
 */
export function jetLevel(speed) {
    if (!isNum(speed)) {
        return null;
    }
    if (speed > 35 || speed < 5) {
        return 'poor';
    }
    return speed > 25 ? 'fair' : 'good';
}

/**
 * Niveau de transparence : indice 7Timer (1 : moins de 0,3 magnitude perdue
 * par masse d'air, 8 : plus de 1), degrade par les aerosols (epaisseur
 * optique de toute la colonne d'air), par les poussieres pres du sol (en
 * microgrammes par metre cube) et par un air sature. Le plus defavorable des
 * trois premiers l'emporte : les poussieres, deja comptees en partie dans
 * l'epaisseur optique, ne pesent donc jamais deux fois.
 */
export function transparencyLevel(index, aod, rh, dust) {
    const order = ['good', 'fair', 'poor'];
    let rank = null;
    const worst = (other) => {
        rank = rank === null ? other : Math.max(rank, other);
    };
    if (isNum(index)) {
        rank = index <= 3 ? 0 : index <= 5 ? 1 : 2;
    }
    if (isNum(aod)) {
        worst(aod < 0.15 ? 0 : aod < 0.35 ? 1 : 2);
    }
    if (isNum(dust)) {
        worst(dust < 50 ? 0 : dust < 150 ? 1 : 2);
    }
    if (rank === null) {
        return null;
    }
    if (isNum(rh) && rh >= 92 && rank < 2) {
        rank += 1;
    }
    return order[rank];
}

// Codes d'un METAR qui disent qu'aucun nuage n'est signale.
const METAR_CLEAR = ['CAVOK', 'CLR', 'SKC', 'NSC', 'NCD'];
const FT_TO_M = 0.3048;

/**
 * Nom d'un aeroport sans sa region ni son pays : "Paris/Orly" et non "Paris/Orly
 * Fld, ID, FR". A defaut de nom, son code.
 */
export function airportName(m) {
    const name = typeof m.name === 'string' ? m.name.split(',')[0].replace(/ (Fld|Arpt)$/, '').trim() : '';
    return name || (m.id === undefined || m.id === null ? '' : String(m.id));
}

/**
 * Lecture commune des nuages d'un METAR (contenu de metar.json), pour que
 * deux rubriques ne disent jamais deux choses du meme bulletin.
 *   state    "obscured"  ciel invisible : brouillard, neige, forte pluie (code
 *                        OVX ou visibilite verticale donnee). C'est le pire
 *                        des cas pour observer, meme sans couche signalee
 *            "layers"    au moins une couche de nuages
 *            "clear"     aucun nuage signale : cela vaut pour les nuages bas
 *                        seulement, jamais pour le ciel entier
 *            "unknown"   le bulletin ne dit rien d'exploitable
 *   layers   les couches, de la plus basse a la plus haute :
 *            { cover, base, height } ; base en pieds, ou null ; height est la
 *            hauteur a donner a fmt.height(), arrondie a la dizaine de metres
 *            en metrique puisque la base est publiee en centaines de pieds
 *   code     code d'ensemble du bulletin (CAVOK, BKN...), ou null
 *   vertVis  visibilite verticale, comme height, ou null (la source la donne
 *            en pieds : schema metar1_0.json d'aviationweather.gov)
 */
export function metarSky(m, imperial) {
    const toHeight = (feet) => {
        if (!isNum(feet)) {
            return null;
        }
        const meters = feet * FT_TO_M;
        return imperial ? meters : Math.round(meters / 10) * 10;
    };
    const list = m && Array.isArray(m.clouds) ? m.clouds.filter((x) => x && typeof x.cover === 'string') : [];
    const code = m && typeof m.cover === 'string' ? m.cover : null;
    const vertVis = toHeight(m ? m.vert_vis : null);
    const layers = list
        .filter((x) => !METAR_CLEAR.includes(x.cover) && x.cover !== 'OVX')
        .map((x) => ({ cover: x.cover, base: isNum(x.base) ? x.base : null, height: toHeight(x.base) }))
        .sort((a, b) => (a.base === null ? Infinity : a.base) - (b.base === null ? Infinity : b.base));
    let state = 'unknown';
    if (code === 'OVX' || vertVis !== null || list.some((x) => x.cover === 'OVX')) {
        state = 'obscured';
    } else if (layers.length > 0) {
        state = 'layers';
    } else if (METAR_CLEAR.includes(code) || list.some((x) => METAR_CLEAR.includes(x.cover))) {
        state = 'clear';
    }
    // Un ciel invisible peut donner sa hauteur dans une couche OVX.
    const hidden = list.find((x) => x.cover === 'OVX' && isNum(x.base));
    return { state, layers, code, vertVis: vertVis !== null ? vertVis : (hidden ? toHeight(hidden.base) : null) };
}

/** Risque de buee d'apres l'ecart entre temperature et point de rosee. */
export function dewLevel(spread) {
    if (!isNum(spread)) {
        return null;
    }
    if (spread >= 3) {
        return 'good';
    }
    return spread >= 1 ? 'fair' : 'poor';
}

/** Valeur d'une serie horaire a l'heure la plus proche d'un instant. */
export function nearest(times, values, atSec, maxGap) {
    if (!Array.isArray(times) || !Array.isArray(values)) {
        return null;
    }
    let best = -1;
    let gap = Infinity;
    for (let i = 0; i < times.length; i += 1) {
        const d = Math.abs(times[i] - atSec);
        if (d < gap && values[i] !== null && values[i] !== undefined) {
            gap = d;
            best = i;
        }
    }
    if (best < 0 || gap > (maxGap || 5400)) {
        return null;
    }
    return values[best];
}

/** Point 7Timer le plus proche d'un instant, a 3 heures pres. */
function seeingPoint(seeing, atSec) {
    if (!seeing || !Array.isArray(seeing.series)) {
        return null;
    }
    let best = null;
    let gap = Infinity;
    for (const p of seeing.series) {
        if (!p || !isNum(p.t)) {
            continue;
        }
        const d = Math.abs(p.t - atSec);
        if (d < gap) {
            gap = d;
            best = p;
        }
    }
    return gap <= 10800 ? best : null;
}

const FACTOR = { good: 1, fair: 0.85, poor: 0.65 };
const TRANSP_FACTOR = { good: 1, fair: 0.9, poor: 0.75 };

/** Meilleure moyenne glissante sur "span" heures consecutives au plus. */
function bestMean(values, span) {
    const known = values.filter(isNum);
    if (known.length === 0) {
        return null;
    }
    if (values.length <= span) {
        return known.reduce((a, b) => a + b, 0) / known.length;
    }
    let best = null;
    for (let i = 0; i + span <= values.length; i += 1) {
        const part = values.slice(i, i + span).filter(isNum);
        if (part.length === span) {
            const mean = part.reduce((a, b) => a + b, 0) / span;
            if (best === null || mean > best) {
                best = mean;
            }
        }
    }
    return best === null ? known.reduce((a, b) => a + b, 0) / known.length : best;
}

/** Niveau le plus frequent d'une liste, le plus defavorable en cas d'egalite. */
function dominant(levels) {
    const count = { good: 0, fair: 0, poor: 0 };
    let any = false;
    for (const level of levels) {
        if (level) {
            count[level] += 1;
            any = true;
        }
    }
    if (!any) {
        return null;
    }
    if (count.poor >= count.fair && count.poor >= count.good) {
        return 'poor';
    }
    return count.fair >= count.good ? 'fair' : 'good';
}

/**
 * Bilan d'une nuit (objet rendu par sky.nextNights) a partir des fichiers
 * forecast, seeing et air, l'un ou l'autre pouvant manquer (null).
 *   hours      une entree par heure de prevision entre coucher et lever :
 *              { t, score, cloud, low, mid, high, usable, dark, moonAlt,
 *                seeing, seeingFrom, transparency, dew, spread, model }
 *   best       plus longue suite d'heures utiles dont la note atteint 50 :
 *              { start, end, mean }, ou null
 *   planetary  { score, verdict } pour les planetes et la Lune
 *   deepSky    { score, verdict } pour le ciel profond, null sans nuit noire
 *   seeing, transparency, dew   niveau dominant de la nuit
 *   seeingFrom "7timer" ou "jet" (estimation par le vent d'altitude)
 */
export function nightReport(night, forecast, seeing, air, observer) {
    const report = {
        hours: [], best: null, planetary: null, deepSky: null,
        seeing: null, seeingFrom: null, transparency: null, dew: null
    };
    const fh = forecast && forecast.hourly;
    if (!fh || !Array.isArray(fh.t)) {
        return report;
    }
    const startSec = night.sunset.getTime() / 1000;
    const endSec = night.sunrise.getTime() / 1000;
    const ah = air && air.hourly;
    // Une serie absente du fichier vaut "inconnu" : elle ne fait rien tomber.
    const at = (series, i) => (Array.isArray(series) && series[i] !== undefined ? series[i] : null);

    for (let i = 0; i < fh.t.length; i += 1) {
        const t = fh.t[i];
        // Une heure de prevision vaut pour les 60 minutes qui suivent.
        if (!isNum(t) || t + 3600 <= startSec || t >= endSec) {
            continue;
        }
        const mid = new Date((t + 1800) * 1000);
        const sunAlt = sunAltitude(mid, observer);
        const moon = horizontal('Moon', mid, observer);
        const point = seeingPoint(seeing, t + 1800);
        const jet = at(fh.jet, i);
        const temp = at(fh.temp, i);
        const dew = at(fh.dew, i);
        const rh = at(fh.rh, i);
        const fromTimer = point ? seeingLevel(point.seeing) : null;
        const spread = isNum(temp) && isNum(dew) ? temp - dew : null;
        const aod = ah ? nearest(ah.t, ah.aod, t, 5400) : null;
        const dust = ah ? nearest(ah.t, ah.dust, t, 5400) : null;
        report.hours.push({
            t,
            score: hourScore({
                cloud: at(fh.cloud, i), cloudHigh: at(fh.cloud_high, i), rh,
                wind: at(fh.wind, i), visibility: at(fh.visibility, i), temp, dew
            }),
            cloud: at(fh.cloud, i),
            low: at(fh.cloud_low, i),
            mid: at(fh.cloud_mid, i),
            high: at(fh.cloud_high, i),
            usable: sunAlt < -6,
            dark: sunAlt < -18,
            moonAlt: moon.alt,
            seeing: fromTimer || jetLevel(jet),
            seeingFrom: fromTimer ? '7timer' : (isNum(jet) ? 'jet' : null),
            transparency: transparencyLevel(point ? point.transparency : null, aod, rh, dust),
            dew: dewLevel(spread),
            spread,
            model: at(fh.model, i)
        });
    }

    const usable = report.hours.filter((x) => x.usable);
    const dark = report.hours.filter((x) => x.dark);

    // Meilleur creneau : la plus longue suite d'heures utiles notees 50 ou plus.
    let run = [];
    let bestRun = [];
    for (const hour of usable) {
        if (isNum(hour.score) && hour.score >= 50 && (run.length === 0 || hour.t - run[run.length - 1].t === 3600)) {
            run.push(hour);
        } else {
            run = isNum(hour.score) && hour.score >= 50 ? [hour] : [];
        }
        if (run.length > bestRun.length) {
            bestRun = run.slice();
        }
    }
    if (bestRun.length > 0) {
        // Le creneau conseille ne deborde jamais de la nuit utile : une heure
        // de prevision peut commencer avant la fin du crepuscule civil.
        const from = night.civilEnd ? night.civilEnd.getTime() / 1000 : startSec;
        const until = night.civilStart ? night.civilStart.getTime() / 1000 : endSec;
        report.best = {
            start: Math.max(bestRun[0].t, Math.round(from)),
            end: Math.min(bestRun[bestRun.length - 1].t + 3600, Math.round(until)),
            mean: Math.round(bestRun.reduce((a, x) => a + x.score, 0) / bestRun.length)
        };
    }

    report.seeing = dominant(usable.map((x) => x.seeing));
    const sources = usable.map((x) => x.seeingFrom).filter(Boolean);
    report.seeingFrom = sources.length === 0 ? null : (sources.includes('7timer') ? '7timer' : 'jet');
    report.transparency = dominant((dark.length ? dark : usable).map((x) => x.transparency));
    report.dew = dominant(usable.map((x) => x.dew));

    // Planetes et Lune : la note des trois meilleures heures utiles, ponderee
    // par le seeing.
    const base = bestMean(usable.map((x) => x.score), 3);
    if (base !== null) {
        const score = Math.round(base * (FACTOR[report.seeing] || 0.85));
        report.planetary = { score, verdict: verdictOf(score) };
    }

    // Ciel profond : seulement en nuit noire, pondere heure par heure par la
    // transparence et par la Lune (fraction eclairee, hauteur sur l'horizon).
    if (dark.length > 0) {
        const fraction = night.moon ? night.moon.fraction : 0;
        const values = dark.map((x) => {
            if (!isNum(x.score)) {
                return null;
            }
            const moon = 1 - 0.75 * fraction * clamp01(x.moonAlt / 20);
            return x.score * moon * (TRANSP_FACTOR[x.transparency] || 0.9);
        });
        const deep = bestMean(values, 3);
        if (deep !== null) {
            const score = Math.round(deep);
            report.deepSky = { score, verdict: verdictOf(score) };
        }
    }
    return report;
}
