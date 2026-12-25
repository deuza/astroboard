// =============================================================================
// Astro Board - calculs d'astronomie communs
//
// Tous les calculs passent par Astronomy Engine (lib/astronomy.browser.min.js,
// objet global Astronomy) : aucune formule maison pour les levers, les
// couchers et les phases. Ce module ne fait qu'enchainer ses fonctions pour
// les besoins de plusieurs onglets.
// =============================================================================

/* global Astronomy */

const DAY_MS = 86400000;

/** Corps du Systeme solaire visibles a l'oeil nu ou aux jumelles. */
export const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];

/**
 * Rayons equatorial et polaire du Soleil et des planetes, en kilometres : valeurs
 * de l'Union astronomique internationale (resolution B3 de 2015 pour le Soleil ;
 * groupe de travail sur les coordonnees cartographiques, rapport de 2015, pour les
 * planetes).
 */
export const RADII = {
    Sun: [695700, 695700],
    Mercury: [2440.53, 2438.26],
    Venus: [6051.8, 6051.8],
    Mars: [3396.19, 3376.2],
    Jupiter: [71492, 66854],
    Saturn: [60268, 54364],
    Uranus: [25559, 24973],
    Neptune: [24764, 24341]
};

/** Diametre apparent du Soleil ou d'une planete, en secondes d'arc, vu a cette distance (UA). */
export function apparentDiameter(body, distAu) {
    return 2 * Math.asin(RADII[body][0] / (distAu * Astronomy.KM_PER_AU)) * Astronomy.RAD2DEG * 3600;
}

/**
 * Instant d'une phase de la Lune tel que le donnent les almanachs : celui ou
 * la Lune, vue de la Terre, se trouve a "quarter" quarts de tour du Soleil
 * (0 : nouvelle Lune, 1 : premier quartier, 2 : pleine Lune, 3 : dernier
 * quartier). La bibliotheque compare les longitudes sans le trajet de la
 * lumiere, ce qui retarde l'instant de 40 secondes environ : son resultat,
 * "rough", sert de point de depart et il est rendu tel quel si l'affinage
 * echoue.
 */
export function moonQuarterTime(quarter, rough) {
    const longitude = (body, time) => Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon;
    const gap = (time) => {
        const angle = longitude('Moon', time) - longitude('Sun', time) - 90 * quarter;
        return ((angle + 540) % 360 + 360) % 360 - 180;
    };
    try {
        return Astronomy.Search(gap, rough.AddDays(-0.02), rough.AddDays(0.02)) || rough;
    } catch {
        return rough;
    }
}

/** Observateur d'Astronomy Engine pour un site (objet "site" de site.json). */
export function observerOf(site) {
    return new Astronomy.Observer(site.lat, site.lon, typeof site.alt === 'number' ? site.alt : 0);
}

function toDate(time) {
    return time ? time.date : null;
}

/** Hauteur et azimut d'un corps, en degres, refraction comprise. */
export function horizontal(body, date, observer) {
    const eq = Astronomy.Equator(body, date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    return { alt: hor.altitude, az: hor.azimuth, ra: eq.ra, dec: eq.dec, dist: eq.dist };
}

/** Hauteur du Soleil en degres, sans refraction : sert aux crepuscules. */
export function sunAltitude(date, observer) {
    const eq = Astronomy.Equator('Sun', date, observer, true, true);
    return Astronomy.Horizon(date, observer, eq.ra, eq.dec).altitude;
}

/** Hauteur et azimut d'un point du ciel donne par ses coordonnees J2000. */
export function horizontalOfStar(raHours, decDeg, date, observer) {
    // Precession de J2000 vers l'equinoxe de la date, comme pour les planetes.
    Astronomy.DefineStar('Star1', raHours, decDeg, 1000);
    const eq = Astronomy.Equator('Star1', date, observer, true, true);
    const hor = Astronomy.Horizon(date, observer, eq.ra, eq.dec, 'normal');
    return { alt: hor.altitude, az: hor.azimuth };
}

/** Nom de la phase de la Lune pour un angle de phase de 0 a 360 degres. */
export function moonPhaseKey(angle) {
    const a = ((angle % 360) + 360) % 360;
    if (a < 6 || a >= 354) {
        return 'phase.new';
    }
    if (a < 84) {
        return 'phase.waxingCrescent';
    }
    if (a < 96) {
        return 'phase.firstQuarter';
    }
    if (a < 174) {
        return 'phase.waxingGibbous';
    }
    if (a < 186) {
        return 'phase.full';
    }
    if (a < 264) {
        return 'phase.waningGibbous';
    }
    if (a < 276) {
        return 'phase.lastQuarter';
    }
    return 'phase.waningCrescent';
}

/** Etat de la Lune a un instant : phase, fraction eclairee, position. */
export function moonState(date, observer) {
    const angle = Astronomy.MoonPhase(date);
    const illum = Astronomy.Illumination('Moon', date);
    const pos = horizontal('Moon', date, observer);
    return {
        angle,
        fraction: illum.phase_fraction,
        key: moonPhaseKey(angle),
        alt: pos.alt,
        az: pos.az,
        // Distance entre les centres de la Terre et de la Lune : c'est elle
        // qui se compare au perigee et a l'apogee.
        distKm: Astronomy.GeoVector('Moon', date, true).Length() * Astronomy.KM_PER_AU
    };
}

function searchAltitude(observer, direction, start, altitude) {
    try {
        return toDate(Astronomy.SearchAltitude('Sun', observer, direction, start, 1, altitude));
    } catch {
        return null;
    }
}

function searchRiseSet(body, observer, direction, start, limitDays) {
    try {
        return toDate(Astronomy.SearchRiseSet(body, observer, direction, start, limitDays));
    } catch {
        return null;
    }
}

/** Prochain passage du Soleil au meridien (midi solaire) apres un instant. */
function solarNoon(observer, after) {
    try {
        return toDate(Astronomy.SearchHourAngle('Sun', observer, 0, after).time);
    } catch {
        return null;
    }
}

/**
 * Decrit une nuit a partir de son debut.
 *   sunset, sunrise      debut et fin de la nuit : coucher et lever du Soleil.
 *                        En nuit polaire le Soleil ne passe pas l'horizon : la
 *                        nuit va alors d'un midi solaire au suivant, et les
 *                        deux marques ci-dessous le disent
 *   noSunset             vrai si le debut n'est pas un coucher du Soleil
 *   noSunrise            vrai si la fin n'est pas un lever du Soleil
 *   civilEnd, civilStart fin du crepuscule civil du soir (Soleil a -6 degres)
 *                        et debut de celui du matin : entre les deux, la nuit
 *                        est "utile". null si le Soleil ne descend pas si bas
 *   nautEnd, nautStart   de meme a -12 degres
 *   darkStart, darkEnd   de meme a -18 degres : entre les deux, la nuit est
 *                        "noire"
 *   moonrise, moonset    lever et coucher de la Lune pendant cette nuit
 *   moon                 etat de la Lune au milieu de la nuit
 */
function describeNight(observer, sunset, noSunset) {
    let sunrise = searchRiseSet('Sun', observer, +1, sunset, 1);
    let noSunrise = false;
    if (!sunrise) {
        // Pas de lever dans les 24 heures : c'est la nuit polaire. La nuit
        // est close au prochain midi solaire, l'heure la moins sombre.
        sunrise = solarNoon(observer, new Date(sunset.getTime() + 3600000));
        noSunrise = true;
        if (!sunrise || sunrise.getTime() - sunset.getTime() > 1.5 * DAY_MS) {
            return null;
        }
    }
    // Periode passee sous une hauteur donnee du Soleil : elle commence des le
    // debut de la nuit si le Soleil est deja plus bas, et dure jusqu'a la fin
    // de la nuit s'il ne remonte pas avant.
    const span = (altitude) => {
        let begin = sunset;
        if (sunAltitude(sunset, observer) >= altitude) {
            begin = searchAltitude(observer, -1, sunset, altitude);
            if (!begin || begin >= sunrise) {
                return [null, null];
            }
        }
        const back = searchAltitude(observer, +1, begin, altitude);
        return [begin, back && back < sunrise ? back : sunrise];
    };
    const [civilEnd, civilStart] = span(-6);
    const [nautEnd, nautStart] = span(-12);
    const [darkStart, darkEnd] = span(-18);
    const middle = new Date((sunset.getTime() + sunrise.getTime()) / 2);
    const inNight = (date) => (date && date >= sunset && date <= sunrise ? date : null);
    return {
        sunset,
        sunrise,
        noSunset: noSunset === true,
        noSunrise,
        civilEnd,
        civilStart,
        nautEnd,
        nautStart,
        darkStart,
        darkEnd,
        middle,
        moonrise: inNight(searchRiseSet('Moon', observer, +1, sunset, 1)),
        moonset: inNight(searchRiseSet('Moon', observer, -1, sunset, 1)),
        moon: moonState(middle, observer)
    };
}

/**
 * Les prochaines nuits du site, a commencer par celle en cours s'il fait
 * deja nuit. Rend au plus "count" nuits ; aucune quand le Soleil ne se couche
 * pas (soleil de minuit). En nuit polaire, chaque nuit va d'un midi solaire au
 * suivant.
 */
export function nextNights(observer, from, count) {
    const nights = [];
    let start = null;
    let noSunset = false;
    // Dernier coucher et dernier lever avant "from", cherches sur 25 heures :
    // le plus recent des deux dit s'il fait nuit. La hauteur du Soleil seule
    // ne suffit pas : au moment meme du coucher, elle hesite.
    const last = (direction) => {
        let found = null;
        let next = searchRiseSet('Sun', observer, direction, new Date(from.getTime() - 25 * 3600000), 1.1);
        while (next && next <= from) {
            found = next;
            next = searchRiseSet('Sun', observer, direction, new Date(next.getTime() + 60000), 1.1);
        }
        return found;
    };
    const set = last(-1);
    const rise = last(+1);
    if (set && (!rise || rise < set)) {
        // Il fait nuit : la nuit en cours a commence a ce coucher.
        start = set;
    } else if (!set && !rise && sunAltitude(from, observer) < -0.8) {
        // Ni coucher ni lever, Soleil couche : c'est la nuit polaire, et la
        // nuit en cours a commence au dernier midi solaire.
        start = solarNoon(observer, new Date(from.getTime() - DAY_MS));
        noSunset = true;
        if (!start || start > from) {
            start = from;
        }
    } else {
        start = searchRiseSet('Sun', observer, -1, from, 2);
    }
    while (start && nights.length < count) {
        const night = describeNight(observer, start, noSunset);
        if (!night) {
            break;
        }
        // Au retour des nuits apres le soleil de minuit, la premiere peut ne
        // durer que quelques secondes : elle ne compte pas.
        if (night.sunrise.getTime() - night.sunset.getTime() > 60000) {
            nights.push(night);
        }
        if (night.noSunrise) {
            // La nuit polaire continue : la suivante part de ce midi solaire.
            start = night.sunrise;
            noSunset = true;
        } else {
            start = searchRiseSet('Sun', observer, -1, night.sunrise, 2);
            noSunset = false;
        }
    }
    return nights;
}

/** Ecart angulaire en degres entre deux directions (hauteur, azimut). */
export function separation(a, b) {
    const rad = Math.PI / 180;
    const cos = Math.sin(a.alt * rad) * Math.sin(b.alt * rad) +
        Math.cos(a.alt * rad) * Math.cos(b.alt * rad) * Math.cos((a.az - b.az) * rad);
    return Math.acos(Math.max(-1, Math.min(1, cos))) / rad;
}

/** Distance au sol en metres entre deux points (latitude, longitude). */
export function groundDistance(lat1, lon1, lat2, lon2) {
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(a)));
}

/**
 * Magnitude limite a l'oeil nu pour un fond de ciel SQM (magnitudes par
 * seconde d'arc carree) et une pupille en mm : formule de K. Fisher publiee
 * par Unihedron. Sans SQM, la base vaut 6.
 */
export function nakedEyeLimit(sqm, pupil) {
    const base = typeof sqm === 'number'
        ? 7.93 - 5 * Math.log10(10 ** (4.316 - sqm / 5) + 1)
        : 6;
    return base + 5 * Math.log10(pupil / 7);
}

/**
 * Magnitude limite d'un instrument de grossissement G et de diametre D en mm,
 * a partir de la magnitude limite a l'oeil nu et de la pupille.
 */
export function instrumentLimit(nakedEye, magnification, diameter, pupil) {
    const exit = Math.min(diameter / magnification, pupil);
    return nakedEye + 5 * Math.log10((magnification * exit) / pupil);
}

/**
 * Magnitude limite d'un instrument du site : celle qu'annonce le fabricant
 * pour un capteur, sinon l'estimation de instrumentLimit. Un capteur sans
 * magnitude annoncee est estime comme un instrument a l'oeil de meme diametre,
 * au grossissement qui remplit la pupille : une borne basse.
 */
export function reachOf(instrument, nakedEye, pupil) {
    if (instrument.kind !== 'camera') {
        return instrumentLimit(nakedEye, instrument.magnification, instrument.aperture, pupil);
    }
    return typeof instrument.limit_mag === 'number'
        ? instrument.limit_mag
        : instrumentLimit(nakedEye, instrument.aperture / pupil, instrument.aperture, pupil);
}

/**
 * Point de la Terre ou le Soleil est au zenith : { lat, lon } en degres.
 * Declinaison et ascension droite du Soleil et temps sideral de Greenwich viennent
 * d'Astronomy Engine.
 */
export function sunOver(date) {
    const sun = Astronomy.Equator('Sun', date, new Astronomy.Observer(0, 0, 0), true, true);
    const lon = (sun.ra - Astronomy.SiderealTime(date)) * 15;
    return { lat: sun.dec, lon: ((((lon + 180) % 360) + 360) % 360) - 180 };
}

/**
 * Angle en radians, autour d'un astre, entre le nord celeste et le zenith du
 * site, compte vers l'est : c'est ce dont un dessin "nord en haut" doit tourner
 * pour montrer l'astre comme on le voit.
 */
export function zenithAngle(body, observer, date) {
    const time = Astronomy.MakeTime(date);
    const eq = Astronomy.Equator(body, time, observer, true, true);
    const top = Astronomy.RotateVector(Astronomy.Rotation_HOR_EQD(time, observer), new Astronomy.Vector(0, 0, 1, time));
    const ra = eq.ra * Math.PI / 12;
    const dec = eq.dec * Math.PI / 180;
    const east = top.y * Math.cos(ra) - top.x * Math.sin(ra);
    const north = top.z * Math.cos(dec) - (top.x * Math.cos(ra) + top.y * Math.sin(ra)) * Math.sin(dec);
    return Math.atan2(east, north);
}

/** Prochain lever d'un astre, ou null s'il ne se leve pas dans les trois jours. */
export function nextRise(body, observer, date) {
    const rise = Astronomy.SearchRiseSet(body, observer, +1, date, 3);
    return rise ? rise.date : null;
}

/**
 * Lever, culmination et coucher d'un corps autour d'un instant de reference
 * (le milieu de la nuit). Rend { rise, transit: { time, alt }, set, state } ;
 * state vaut "circumpolar" ou "never" quand le corps ne croise pas l'horizon.
 */
export function eventsOf(body, observer, reference) {
    const out = { rise: null, transit: null, set: null, state: null };
    try {
        const from = new Date(reference.getTime() - 12 * 3600000);
        const top = Astronomy.SearchHourAngle(body, observer, 0, from, +1);
        out.transit = { time: top.time.date, alt: top.hor.altitude };
        const rise = Astronomy.SearchRiseSet(body, observer, +1, top.time, -1);
        const set = Astronomy.SearchRiseSet(body, observer, -1, top.time, 1);
        out.rise = rise ? rise.date : null;
        out.set = set ? set.date : null;
        if (!rise && !set) {
            const low = Astronomy.SearchHourAngle(body, observer, 12, top.time, +1);
            if (low.hor.altitude > 0) {
                out.state = 'circumpolar';
            } else if (top.hor.altitude < 0) {
                out.state = 'never';
            }
        }
    } catch {
        // Recherche impossible : la fiche s'affiche sans ces horaires.
    }
    return out;
}
