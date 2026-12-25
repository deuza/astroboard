// =============================================================================
// Astro Board - rubrique "Ce soir"
//
//   - la nuit en cours ou a venir : deux verdicts, meilleur creneau, horaires
//   - visuel 1 : la frise defilante des sept prochaines nuits, avec coucher et
//     lever du Soleil, crepuscules, note heure par heure, nuages et Lune
//   - la qualite du ciel du moment : nuages, seeing, transparence, buee, Lune
//   - les mesures en direct, chacune avec sa station, sa distance et son age
//
// Tout ce qui vient d'une prevision est une estimation, et la page le dit.
// =============================================================================

import { zoomable } from './lightbox.js?v=1.0.0-12';

export const css = 'css/tab-tonight.css';

export const strings = {
    fr: {
        'tn.tonight': 'Cette nuit',
        'tn.nextNight': 'La nuit prochaine',
        'tn.planetary': 'Planètes et Lune',
        'tn.deepSky': 'Ciel profond',
        'tn.noDark': 'pas de nuit noire',
        'tn.noUsable': 'pas de nuit utile',
        'tn.nonStop': 'sans interruption',
        'tn.polar': 'Nuit polaire : le Soleil ne se lève pas. La nuit est comptée d’un midi solaire au suivant.',
        'tn.polarEnd': 'Fin de la nuit polaire : cette nuit est comptée depuis le dernier midi solaire.',
        'tn.line': '{label} : {value}',
        'tn.estimated': '{level} (estimation)',
        'tn.usableShort': 'Nuit utile',
        'tn.darkShort': 'Nuit noire',
        'tn.best': 'Meilleur créneau',
        'tn.bestValue': '{start} - {end}, note moyenne {mean}',
        'tn.bestNone': 'aucune heure notée 50 ou plus',
        'tn.sunset': 'Coucher du Soleil',
        'tn.sunrise': 'Lever du Soleil',
        'tn.usable': 'Nuit utile (Soleil sous -6°)',
        'tn.dark': 'Nuit noire (Soleil sous -18°)',
        'tn.range': '{start} - {end}',
        'tn.moon': 'Lune',
        'tn.moonValue': '{phase}, éclairée à {pct}',
        'tn.moonrise': 'lever {time}',
        'tn.moonset': 'coucher {time}',
        'tn.moonUpAllNight': 'levée toute la nuit',
        'tn.moonDownAllNight': 'absente toute la nuit',
        'tn.seeing': 'Seeing',
        'tn.transparency': 'Transparence',
        'tn.dew': 'Buée',
        'tn.dewGood': 'risque faible',
        'tn.dewFair': 'risque moyen',
        'tn.dewPoor': 'risque fort',
        'tn.strip': 'Les sept prochaines nuits',
        'tn.stripHint': 'Faites défiler la frise vers la droite pour les nuits suivantes.',
        'tn.noNight': "Le Soleil ne se couche pas en ce moment à cette latitude : pas de nuit à présenter.",
        'tn.noForecast': 'Prévisions indisponibles : seuls les horaires sont affichés.',
        'tn.rowScore': 'Note',
        'tn.rowCloud': 'Nuages',
        'tn.rowLayers': 'Nuages hauts, moyens, bas (de haut en bas)',
        'tn.rowMoon': 'Lune levée',
        'tn.chartTitle': 'Nuit du {day} : note et nuages heure par heure, du coucher au lever du Soleil',
        'tn.chartTitlePolar': 'Nuit polaire du {day} : note et nuages heure par heure, d’un midi solaire au suivant',
        'tn.legEdge': 'trait vertical : passage d’un crépuscule à l’autre',
        'tn.legCivil': 'crépuscule civil',
        'tn.legNaut': 'crépuscule nautique',
        'tn.legAstro': 'crépuscule astronomique',
        'tn.legNight': 'nuit noire',
        'tn.legScore': 'note sur 100 : 70 excellent, 50 correct, 30 médiocre',
        'tn.legLayers': 'nuages en % du ciel, puis par étage : plus la case est claire, plus le ciel est couvert',
        'tn.legMoon': 'Lune au-dessus de l’horizon',
        'tn.legNow': 'maintenant',
        'tn.now': 'Qualité du ciel en ce moment',
        'tn.clouds': 'Nuages',
        'tn.cloudTotal': 'Couverture totale',
        'tn.cloudLow': 'Nuages bas',
        'tn.cloudMid': 'Nuages moyens',
        'tn.cloudHigh': 'Nuages hauts',
        'tn.metarLow': 'Nuages observés depuis le sol',
        'tn.metarNone': 'pas de nuage bas',
        'tn.metarUnknown': 'non signalés',
        'tn.metarObscured': 'ciel invisible',
        'tn.metarObscuredAt': 'ciel invisible, visibilité verticale {height}',
        'tn.metarBase': '{cover} à {base}',
        'tn.metarAuto': 'Station automatique : elle ne voit qu’à sa verticale.',
        'tn.seeingIndex': 'Indice, de 1 (le meilleur) à 8',
        'tn.seeingArc': '{range} seconde d’arc',
        'tn.jet': 'Vent à 10 km d’altitude',
        'tn.jetNote': 'Niveau du courant-jet (250 hPa) : ce vent ne se sent pas au sol, mais il trouble les images. Seeing estimé mauvais au-dessus de 126 km/h (35 m/s), et aussi en dessous de 18 km/h (5 m/s).',
        'tn.transpIndex': 'Indice, de 1 (le meilleur) à 8',
        'tn.transpMag': '{range} magnitude par masse d’air',
        'tn.aod': 'Aérosols (épaisseur optique)',
        'tn.dust': 'Poussières',
        'tn.spread': 'Écart température - point de rosée',
        'tn.humidity': 'Humidité',
        'tn.moonAlt': 'Hauteur en ce moment',
        'tn.moonBelow': 'sous l’horizon',
        'tn.moonIllum': 'Fraction éclairée',
        'tn.live': 'Mesures en direct',
        'tn.temp': 'Température',
        'tn.dewPoint': 'Point de rosée',
        'tn.rain': 'Pluie sur 6 minutes',
        'tn.wind': 'Vent',
        'tn.windValue': '{speed}, secteur {dir}',
        'tn.gust': 'Rafales',
        'tn.visibility': 'Visibilité',
        'tn.visPlus': '{value} ou plus',
        'tn.pressure': 'Pression (niveau de la mer)',
        'tn.stationAt': '{name}, à {dist}',
        'tn.station': 'Station météo',
        'tn.airport': 'Aéroport',
        'tn.liveNone': 'Aucune mesure au sol pour ce site : les valeurs ci-dessous sont des prévisions.',
        'tn.liveForecast': 'Prévision pour l’heure en cours',
        'tn.cover.CAVOK': 'CAVOK',
        'tn.cover.CLR': 'aucun nuage détecté',
        'tn.cover.SKC': 'ciel dégagé signalé',
        'tn.cover.NSC': 'pas de nuage significatif',
        'tn.cover.FEW': 'quelques nuages',
        'tn.cover.SCT': 'nuages épars',
        'tn.cover.BKN': 'ciel très nuageux',
        'tn.cover.OVC': 'ciel couvert',
        'tn.cover.other': 'nuages ({code})'
    },
    en: {
        'tn.tonight': 'Tonight',
        'tn.nextNight': 'Tonight',
        'tn.planetary': 'Planets and Moon',
        'tn.deepSky': 'Deep sky',
        'tn.noDark': 'no full darkness',
        'tn.noUsable': 'not tonight',
        'tn.nonStop': 'around the clock',
        'tn.polar': 'Polar night: the Sun does not rise. The night is counted from one solar noon to the next.',
        'tn.polarEnd': 'End of the polar night: this night is counted from the last solar noon.',
        'tn.line': '{label}: {value}',
        'tn.estimated': '{level} (estimate)',
        'tn.usableShort': 'Dark enough',
        'tn.darkShort': 'Full darkness',
        'tn.best': 'Best window',
        'tn.bestValue': '{start} - {end}, average score {mean}',
        'tn.bestNone': 'no hour scoring 50 or more',
        'tn.sunset': 'Sunset',
        'tn.sunrise': 'Sunrise',
        'tn.usable': 'Dark enough (Sun 6° below horizon)',
        'tn.dark': 'Full darkness (Sun 18° below horizon)',
        'tn.range': '{start} - {end}',
        'tn.moon': 'Moon',
        'tn.moonValue': '{phase}, {pct} lit',
        'tn.moonrise': 'rises {time}',
        'tn.moonset': 'sets {time}',
        'tn.moonUpAllNight': 'up all night',
        'tn.moonDownAllNight': 'down all night',
        'tn.seeing': 'Steadiness (seeing)',
        'tn.transparency': 'Transparency',
        'tn.dew': 'Dew',
        'tn.dewGood': 'low risk',
        'tn.dewFair': 'moderate risk',
        'tn.dewPoor': 'high risk',
        'tn.strip': 'The next seven nights',
        'tn.stripHint': 'Swipe or scroll sideways to see the following nights.',
        'tn.noNight': 'The Sun does not set at this latitude right now: there is no night to show.',
        'tn.noForecast': 'Forecast unavailable: only the times are shown.',
        'tn.rowScore': 'Score',
        'tn.rowCloud': 'Clouds',
        'tn.rowLayers': 'High, mid, low clouds (top to bottom)',
        'tn.rowMoon': 'Moon up',
        'tn.chartTitle': 'Night of {day}: hourly score and clouds, from sunset to sunrise',
        'tn.chartTitlePolar': 'Polar night of {day}: hourly score and clouds, from one solar noon to the next',
        'tn.legEdge': 'vertical mark: change from one twilight to the next',
        'tn.legCivil': 'civil twilight',
        'tn.legNaut': 'nautical twilight',
        'tn.legAstro': 'astronomical twilight',
        'tn.legNight': 'full darkness',
        'tn.legScore': 'score out of 100: 70+ excellent, 50+ good, 30+ fair',
        'tn.legLayers': 'clouds in % of the sky, then by level: the lighter the cell, the cloudier the sky',
        'tn.legMoon': 'Moon above the horizon',
        'tn.legNow': 'now',
        'tn.now': 'Sky quality right now',
        'tn.clouds': 'Clouds',
        'tn.cloudTotal': 'Total cover',
        'tn.cloudLow': 'Low clouds',
        'tn.cloudMid': 'Mid-level clouds',
        'tn.cloudHigh': 'High clouds',
        'tn.metarLow': 'Clouds observed from the ground',
        'tn.metarNone': 'no low clouds',
        'tn.metarUnknown': 'not reported',
        'tn.metarObscured': 'sky obscured',
        'tn.metarObscuredAt': 'sky obscured, vertical visibility {height}',
        'tn.metarBase': '{cover} at {base}',
        'tn.metarAuto': 'Automated station: it only sees straight overhead.',
        'tn.seeingIndex': 'Index, from 1 (best) to 8',
        'tn.seeingArc': 'stars blurred to {range} arcseconds',
        'tn.jet': 'Wind at 34,000 ft',
        'tn.jetNote': 'Jet stream level: this wind is not felt on the ground, but it blurs the view. Seeing is estimated as poor above 78 mph, and also below 11 mph.',
        'tn.transpIndex': 'Index, from 1 (best) to 8',
        'tn.transpMag': 'stars overhead dimmed by {range} magnitude',
        'tn.aod': 'Aerosols (optical depth)',
        'tn.dust': 'Dust',
        'tn.spread': 'Temperature - dew point spread',
        'tn.humidity': 'Humidity',
        'tn.moonAlt': 'Altitude right now',
        'tn.moonBelow': 'below the horizon',
        'tn.moonIllum': 'lit',
        'tn.live': 'Live measurements',
        'tn.temp': 'Temperature',
        'tn.dewPoint': 'Dew point',
        'tn.rain': 'Rain in the last 6 minutes',
        'tn.wind': 'Wind',
        'tn.windValue': '{speed}, from {dir}',
        'tn.gust': 'Gusts',
        'tn.visibility': 'Visibility',
        'tn.visPlus': '{value} or more',
        'tn.pressure': 'Sea-level pressure',
        'tn.stationAt': '{name}, {dist} away',
        'tn.station': 'Weather station',
        'tn.airport': 'Airport',
        'tn.liveNone': 'No ground measurement for this site: the values below are forecasts.',
        'tn.liveForecast': 'Forecast for the current hour',
        'tn.cover.CAVOK': 'CAVOK',
        'tn.cover.CLR': 'no clouds detected',
        'tn.cover.SKC': 'clear sky reported',
        'tn.cover.NSC': 'no significant clouds',
        'tn.cover.FEW': 'few clouds',
        'tn.cover.SCT': 'scattered clouds',
        'tn.cover.BKN': 'broken clouds',
        'tn.cover.OVC': 'overcast',
        'tn.cover.other': 'clouds ({code})'
    }
};

// Echelles de 7Timer (produit ASTRO), de l'indice 1 a l'indice 8.
const SEEING_ARC = [[null, 0.5], [0.5, 0.75], [0.75, 1], [1, 1.25], [1.25, 1.5], [1.5, 2], [2, 2.5], [2.5, null]];
const TRANSP_MAG = [[null, 0.3], [0.3, 0.4], [0.4, 0.5], [0.5, 0.6], [0.6, 0.7], [0.7, 0.85], [0.85, 1], [1, null]];

const KT_TO_MS = 0.514444;
const MILE_TO_M = 1609.344;

// Position de la frise des nuits, gardee d'un affichage a l'autre : la page se
// redessine toutes les cinq minutes, et qui lit la nuit de samedi ne doit pas
// etre ramene a ce soir. Elle repart du debut quand le site change.
const stripMemo = { site: null, left: 0 };

// Une mesure a sa propre heure, distincte de l'heure de collecte : c'est elle
// qui donne l'age affiche. Une station Meteo-France mesure toutes les six
// minutes, un aerodrome publie un METAR toutes les demi-heures ou toutes les
// heures : au-dela des ages ci-dessous, en secondes, la mesure est signalee
// perimee et ne sert plus de valeur "du moment".
const STATION_STALE_S = 2700;
const METAR_STALE_S = 8100;

function rangeText(ctx, pair, digits) {
    if (!pair) {
        return '-';
    }
    const [lo, hi] = pair;
    if (lo === null) {
        return `< ${ctx.fmt.num(hi, digits)}`;
    }
    if (hi === null) {
        return `> ${ctx.fmt.num(lo, digits)}`;
    }
    return `${ctx.fmt.num(lo, digits)} - ${ctx.fmt.num(hi, digits)}`;
}

function sec(date) {
    return date ? date.getTime() / 1000 : null;
}

// --- Resume d'une nuit ---------------------------------------------------------

function moonLine(ctx, night) {
    const { t, fmt, tz } = ctx;
    const parts = [t('tn.moonValue', {
        phase: t(night.moon.key),
        pct: fmt.percent(night.moon.fraction * 100)
    })];
    if (night.moonrise) {
        parts.push(t('tn.moonrise', { time: fmt.time(fmt.minute(night.moonrise), tz) }));
    }
    if (night.moonset) {
        parts.push(t('tn.moonset', { time: fmt.time(fmt.minute(night.moonset), tz) }));
    }
    if (!night.moonrise && !night.moonset) {
        parts.push(t(night.moon.alt > 0 ? 'tn.moonUpAllNight' : 'tn.moonDownAllNight'));
    }
    return parts.join(', ');
}

/** Pastille de seeing : une estimation par le vent d'altitude le dit. */
function seeingPill(ctx, level, from) {
    if (level && from === 'jet') {
        return ctx.levelPill(level, ctx.t('tn.estimated', { level: ctx.t(`level.${level}`) }));
    }
    return ctx.levelPill(level);
}

function qualityPills(ctx, report) {
    const { t, h, levelPill } = ctx;
    const dewText = { good: 'tn.dewGood', fair: 'tn.dewFair', poor: 'tn.dewPoor' };
    return h('div', { class: 'tn-quality' },
        h('span', { class: 'tn-q' }, h('span', { class: 'tn-q-label' }, t('tn.seeing')),
            seeingPill(ctx, report.seeing, report.seeingFrom)),
        h('span', { class: 'tn-q' }, h('span', { class: 'tn-q-label' }, t('tn.transparency')),
            levelPill(report.transparency)),
        h('span', { class: 'tn-q' }, h('span', { class: 'tn-q-label' }, t('tn.dew')),
            levelPill(report.dew, report.dew ? t(dewText[report.dew]) : null)));
}

function verdictRow(ctx, report) {
    const { t, h, verdictPill } = ctx;
    return h('div', { class: 'tn-verdicts' },
        h('div', { class: 'tn-verdict' },
            h('span', { class: 'tn-verdict-label' }, t('tn.planetary')),
            report.planetary ? verdictPill(report.planetary.verdict, report.planetary.score) : verdictPill(null)),
        h('div', { class: 'tn-verdict' },
            h('span', { class: 'tn-verdict-label' }, t('tn.deepSky')),
            report.deepSky
                ? verdictPill(report.deepSky.verdict, report.deepSky.score)
                : h('span', { class: 'note' }, t(report.hours.length ? 'tn.noDark' : 'level.unknown'))));
}

function bestText(ctx, report) {
    const { t, fmt, tz } = ctx;
    if (!report.best) {
        return t('tn.bestNone');
    }
    return t('tn.bestValue', {
        start: fmt.time(report.best.start, tz),
        end: fmt.time(report.best.end, tz),
        mean: fmt.int(report.best.mean)
    });
}

/**
 * "debut - fin" d'une periode de la nuit, ou le texte donne si elle manque. En
 * nuit polaire, une periode qui couvre toute la fenetre ne s'arrete jamais :
 * ses deux heures ne diraient rien d'utile.
 */
function rangeOf(ctx, night, start, end, noneKey) {
    const { t, fmt, tz } = ctx;
    if (night.noSunset && night.noSunrise && start === night.sunset && end === night.sunrise) {
        return t('tn.nonStop');
    }
    return start && end ? t('tn.range', { start: fmt.time(start, tz), end: fmt.time(end, tz) }) : t(noneKey);
}

function tonightCard(ctx, night, report, forecast, seeing) {
    const { t, h, fmt, tz, card, kv, badge } = ctx;
    const started = night.sunset <= ctx.now();
    // Ce qui vient des previsions porte son age, et se grise a part quand la
    // prevision est perimee : les horaires, eux, sont calcules et ne periment
    // pas.
    const fromForecast = forecast.state === 'off' ? null : h('div', { class: 'tn-forecast stale-owner' },
        h('div', { class: 'tn-forecast-head' },
            badge(forecast, t('feed.forecast')),
            seeing.state === 'ok' ? badge(seeing, t('tn.seeing')) : null),
        verdictRow(ctx, report),
        report.hours.length ? kv(t('tn.best'), bestText(ctx, report)) : h('p', { class: 'empty' }, t('tn.noForecast')),
        report.hours.length ? qualityPills(ctx, report) : null);
    return card(
        `${t(started ? 'tn.tonight' : 'tn.nextNight')} - ${t('common.night', { day: fmt.day(night.sunset, tz) })}`,
        fromForecast,
        night.noSunset || night.noSunrise
            ? h('p', { class: 'note' }, t(night.noSunrise ? 'tn.polar' : 'tn.polarEnd'))
            : null,
        night.noSunset ? null : kv(t('tn.sunset'), fmt.time(fmt.minute(night.sunset), tz)),
        kv(t('tn.usable'), rangeOf(ctx, night, night.civilEnd, night.civilStart, 'tn.noUsable')),
        kv(t('tn.dark'), rangeOf(ctx, night, night.darkStart, night.darkEnd, 'tn.noDark')),
        night.noSunrise ? null : kv(t('tn.sunrise'), fmt.time(fmt.minute(night.sunrise), tz)),
        kv(t('tn.moon'), moonLine(ctx, night)));
}

// --- Visuel 1 : la frise des nuits -------------------------------------------

/** Decoupe la nuit en bandes de crepuscule, par pas de dix minutes. */
function twilightBands(ctx, night) {
    const bands = [];
    const start = sec(night.sunset);
    const end = sec(night.sunrise);
    const phaseOf = (alt) => (alt > -6 ? 'civil' : alt > -12 ? 'naut' : alt > -18 ? 'astro' : 'night');
    for (let s0 = start; s0 < end; s0 += 600) {
        const s1 = Math.min(end, s0 + 600);
        const phase = phaseOf(ctx.sky.sunAltitude(new Date(((s0 + s1) / 2) * 1000), ctx.observer));
        const last = bands[bands.length - 1];
        if (last && last.phase === phase) {
            last.end = s1;
        } else {
            bands.push({ phase, start: s0, end: s1 });
        }
    }
    return bands;
}

/**
 * Largeur relative d'une nuit dans la frise. Jusqu'a seize heures et demie,
 * une nuit tient dans la largeur ordinaire ; au-dela (hautes latitudes, nuit
 * polaire de vingt-quatre heures) sa carte s'elargit d'autant, pour que les
 * cases horaires gardent une largeur lisible. La frise defile de toute facon.
 */
function nightRatio(night) {
    const hours = (sec(night.sunrise) - sec(night.sunset)) / 3600;
    return Math.max(1, hours / 16.5);
}

function nightChart(ctx, night, report) {
    const { t, s, fmt, tz, px, svgRoot } = ctx;
    // Dessin volontairement etroit (340 unites pour une nuit ordinaire) :
    // affiche sur un telephone, ses textes restent lisibles sans zoom. Les
    // libelles des lignes sont poses au-dessus d'elles, pas a leur gauche :
    // toute la largeur revient aux cases horaires.
    const W = Math.round(340 * nightRatio(night));
    const H = 226;
    const left = 4;
    const right = 4;
    const t0 = sec(night.sunset);
    const t1 = sec(night.sunrise);
    const x = (at) => left + ((at - t0) / (t1 - t0)) * (W - left - right);
    const polar = night.noSunset || night.noSunrise;
    const svg = svgRoot(W, H, t(polar ? 'tn.chartTitlePolar' : 'tn.chartTitle', { day: fmt.day(night.sunset, tz) }),
        { class: 'chart tn-chart' });

    // Bandes de crepuscule. Un trait vertical marque chaque passage de l'une
    // a l'autre : les bandes ne se distinguent pas par leur seule teinte.
    const bands = twilightBands(ctx, night);
    for (const band of bands) {
        svg.appendChild(s('rect', {
            class: `tn-band tn-band-${band.phase}`,
            x: px(x(band.start)), y: 4, width: px(Math.max(0.5, x(band.end) - x(band.start))), height: 18
        }));
    }
    for (const band of bands.slice(1)) {
        svg.appendChild(s('line', { class: 'tn-band-edge', x1: px(x(band.start)), y1: 1, x2: px(x(band.start)), y2: 25 }));
    }

    // Graduation horaire, en heure du site.
    const cell = (3600 / (t1 - t0)) * (W - left - right);
    const every = cell >= 26 ? 1 : 2;
    for (let at = Math.ceil(t0 / 3600) * 3600; at < t1; at += 3600) {
        const hour = ctx.partsInZone(at, tz).hour;
        svg.appendChild(s('line', { class: 'grid-line', x1: px(x(at)), y1: 22, x2: px(x(at)), y2: 28 }));
        // Aux deux bouts, un libelle deborderait du dessin : il est omis.
        if (hour % every === 0 && x(at) > left + 8 && x(at) < W - right - 8) {
            svg.appendChild(s('text', { x: px(x(at)), y: 41, 'text-anchor': 'middle' }, fmt.hourTick(hour)));
        }
    }

    // Libelles des lignes, au-dessus de chacune.
    const label = (y, key) => svg.appendChild(s('text', { x: left, y, class: 'tn-row-label' }, t(key)));
    label(58, 'tn.rowScore');
    label(104, 'tn.rowCloud');
    label(146, 'tn.rowLayers');
    label(194, 'tn.rowMoon');

    for (const hour of report.hours) {
        const a = Math.max(hour.t, t0);
        const b = Math.min(hour.t + 3600, t1);
        const cx = px(x(a));
        const w = px(Math.max(1, x(b) - x(a) - 1));
        const mid = px(x(a) + (x(b) - x(a)) / 2);
        const dim = hour.usable ? null : 'is-twilight';
        // Une case trop etroite (premiere ou derniere heure, entamee) reste
        // sans nombre plutot que de le voir deborder.
        const wide = w >= 15;
        // Un nombre de trois chiffres est resserre pour tenir dans sa case.
        const fit = (text) => (text.length > 2 && w < 25
            ? { textLength: px(w - 2), lengthAdjust: 'spacingAndGlyphs' }
            : null);

        // Note de l'heure.
        const verdict = ctx.quality.verdictOf(hour.score);
        svg.appendChild(s('rect', {
            class: ['tn-cell', verdict ? `tn-score-${verdict}` : 'tn-score-none', dim],
            x: cx, y: 62, width: w, height: 26, rx: 3
        }));
        if (wide && fmt.known(hour.score)) {
            svg.appendChild(s('text', {
                class: ['tn-cell-text', dim], x: mid, y: 80, 'text-anchor': 'middle', ...fit(String(hour.score))
            }, String(hour.score)));
        }

        // Couverture totale : plus la case est claire, plus c'est couvert.
        const layer = (y, height, percent, cls) => {
            svg.appendChild(s('rect', { class: 'tn-cloud-back', x: cx, y, width: w, height, rx: 2 }));
            if (fmt.known(percent)) {
                svg.appendChild(s('rect', {
                    class: ['tn-cloud', cls], x: cx, y, width: w, height, rx: 2,
                    'fill-opacity': px(Math.max(0, Math.min(1, percent / 100)))
                }));
            }
        };
        layer(108, 22, hour.cloud, null);
        if (wide && fmt.known(hour.cloud)) {
            const cloudText = String(Math.round(hour.cloud));
            svg.appendChild(s('text', {
                class: ['tn-cloud-text', hour.cloud >= 55 ? 'on-light' : null],
                x: mid, y: 124, 'text-anchor': 'middle', ...fit(cloudText)
            }, cloudText));
        }
        layer(150, 8, hour.high, 'tn-cloud-high');
        layer(160, 8, hour.mid, 'tn-cloud-mid');
        layer(170, 8, hour.low, 'tn-cloud-low');
    }

    // Lune levee : calculee par demi-heure, sans rien devoir aux previsions.
    let from = null;
    const flush = (until) => {
        if (from !== null) {
            svg.appendChild(s('rect', {
                class: 'tn-moon-up', x: px(x(from)), y: 198, width: px(Math.max(1, x(until) - x(from))), height: 6
            }));
            from = null;
        }
    };
    for (let a = t0; a < t1; a += 1800) {
        const b = Math.min(t1, a + 1800);
        const up = ctx.sky.horizontal('Moon', new Date(((a + b) / 2) * 1000), ctx.observer).alt > 0;
        if (up && from === null) {
            from = a;
        } else if (!up) {
            flush(a);
        }
    }
    flush(t1);
    svg.appendChild(s('line', { class: 'grid-line', x1: left, y1: 206.5, x2: W - right, y2: 206.5 }));

    // Trait "maintenant".
    const nowSec = ctx.nowSec();
    if (nowSec > t0 && nowSec < t1) {
        svg.appendChild(s('line', { class: 'now-line', x1: px(x(nowSec)), y1: 2, x2: px(x(nowSec)), y2: H - 18 }));
    }

    // Heures de debut et de fin de la nuit, aux deux bouts.
    svg.appendChild(s('text', { class: 'label-strong', x: left, y: H - 3 }, fmt.time(fmt.minute(night.sunset), tz)));
    svg.appendChild(s('text', {
        class: 'label-strong', x: W - right, y: H - 3, 'text-anchor': 'end'
    }, fmt.time(fmt.minute(night.sunrise), tz)));
    return svg;
}

function nightCard(ctx, night, report) {
    const { t, h, fmt, tz } = ctx;
    const line = (label, value) => h('p', { class: 'note' }, t('tn.line', { label, value }));
    const chart = nightChart(ctx, night, report);
    return h('article', { class: 'card tn-night', style: { '--tn-ratio': nightRatio(night).toFixed(3) } },
        h('h3', { class: 'tn-night-title' }, t('common.night', { day: fmt.day(night.sunset, tz) })),
        verdictRow(ctx, report),
        // Chaque nuit a son bouton : le coucher du Soleil les distingue.
        zoomable(chart, `tn-chart-${Math.round(sec(night.sunset))}`, { title: chart.getAttribute('aria-label') }),
        report.hours.length ? line(t('tn.best'), bestText(ctx, report)) : null,
        report.hours.length ? qualityPills(ctx, report) : null,
        // Les heures sont ecrites pour chaque nuit : les bandes du dessin ne
        // sont pas seules a les porter.
        line(t('tn.usableShort'), rangeOf(ctx, night, night.civilEnd, night.civilStart, 'tn.noUsable')),
        line(t('tn.darkShort'), rangeOf(ctx, night, night.darkStart, night.darkEnd, 'tn.noDark')),
        line(t('tn.moon'), moonLine(ctx, night)));
}

function stripLegend(ctx) {
    const { t, h } = ctx;
    const item = (cls, key) => h('li', null, h('span', { class: ['swatch', cls] }), t(key));
    return h('ul', { class: 'legend' },
        item('tn-band-civil', 'tn.legCivil'),
        item('tn-band-naut', 'tn.legNaut'),
        item('tn-band-astro', 'tn.legAstro'),
        item('tn-band-night', 'tn.legNight'),
        h('li', null, t('tn.legEdge')),
        item('tn-moon-up', 'tn.legMoon'),
        item('tn-swatch-now', 'tn.legNow'),
        h('li', null, t('tn.legScore')),
        h('li', null, t('tn.legLayers')));
}

// --- Qualite du ciel du moment -----------------------------------------------

/** Carte grisee tout entiere quand sa premiere source est perimee. */
function sourced(node) {
    node.classList.add('stale-owner');
    return node;
}

/** Entree de 7Timer la plus proche d'un instant, ou null. */
function timerPoint(ctx, seeing, at) {
    const series = seeing.state === 'ok' && Array.isArray(seeing.data.series) ? seeing.data.series : [];
    let best = null;
    for (const p of series) {
        if (p && ctx.fmt.known(p.t) && (!best || Math.abs(p.t - at) < Math.abs(best.t - at))) {
            best = p;
        }
    }
    return best && Math.abs(best.t - at) <= 10800 ? best : null;
}

/** Series horaires d'une source, ou null si le fichier n'en porte pas. */
function hourlyOf(feed) {
    const hourly = feed.state === 'ok' && feed.data ? feed.data.hourly : null;
    return hourly && Array.isArray(hourly.t) ? hourly : null;
}

/** Nuages d'un METAR en toutes lettres (lecture commune : quality.metarSky). */
function metarText(ctx, m) {
    const { t, fmt } = ctx;
    const seen = ctx.quality.metarSky(m, ctx.imperial);
    if (seen.state === 'obscured') {
        return seen.vertVis === null
            ? t('tn.metarObscured')
            : t('tn.metarObscuredAt', { height: fmt.height(seen.vertVis) });
    }
    if (seen.state === 'layers') {
        return seen.layers.map((layer) => {
            const cover = ctx.has(`tn.cover.${layer.cover}`)
                ? t(`tn.cover.${layer.cover}`)
                : t('tn.cover.other', { code: layer.cover });
            return layer.height === null ? cover : t('tn.metarBase', { cover, base: fmt.height(layer.height) });
        }).join(', ');
    }
    // Sans couche signalee, un METAR dit seulement qu'il n'y a pas de nuage
    // bas : ce n'est pas un ciel clair.
    return t(seen.state === 'clear' ? 'tn.metarNone' : 'tn.metarUnknown');
}

function cloudsNow(ctx, forecast, metar) {
    const { t, fmt, card, kv, badge, feedMessage, h } = ctx;
    const fh = hourlyOf(forecast);
    const at = ctx.nowSec() - 1800;
    const pick = (series) => (fh ? ctx.quality.nearest(fh.t, series, at, 3600) : null);
    const rows = [];
    if (fh) {
        // La prevision perimee se grise seule : le METAR, releve a part, est
        // justement le garde-fou qu'il faut continuer a lire.
        rows.push(h('div', { class: 'stale-owner', data: { follow: 'title' } },
            kv(t('tn.cloudTotal'), fmt.percent(pick(fh.cloud))),
            kv(t('tn.cloudHigh'), fmt.percent(pick(fh.cloud_high))),
            kv(t('tn.cloudMid'), fmt.percent(pick(fh.cloud_mid))),
            kv(t('tn.cloudLow'), fmt.percent(pick(fh.cloud_low)))));
    } else {
        rows.push(feedMessage(forecast));
    }
    if (metar.state === 'ok') {
        const m = metar.data;
        rows.push(kv(t('tn.metarLow'), metarText(ctx, m), [
            m.time ? badge({ fetched: m.time, staleAfter: METAR_STALE_S }) : null,
            // Un ciel invisible est le pire des cas pour observer.
            ctx.quality.metarSky(m, ctx.imperial).state === 'obscured' ? ctx.levelPill('poor') : null
        ]));
        if (m.auto) {
            rows.push(h('p', { class: 'note' }, t('tn.metarAuto')));
        }
    }
    return card([t('tn.clouds'), fh ? badge(forecast, t('feed.forecast')) : null], rows);
}

function seeingNow(ctx, seeing, forecast) {
    const { t, fmt, card, kv, badge, levelPill, h } = ctx;
    const at = ctx.nowSec();
    const rows = [];
    let level = null;
    const point = timerPoint(ctx, seeing, at);
    if (point && fmt.known(point.seeing)) {
        level = ctx.quality.seeingLevel(point.seeing);
        rows.push(kv(t('tn.seeingIndex'), `${point.seeing}/8`,
            t('tn.seeingArc', { range: rangeText(ctx, SEEING_ARC[point.seeing - 1], 2) })));
    }
    const fh = hourlyOf(forecast);
    const jet = fh ? ctx.quality.nearest(fh.t, fh.jet, at - 1800, 3600) : null;
    if (fmt.known(jet)) {
        const jetLevel = ctx.quality.jetLevel(jet);
        rows.push(kv(t('tn.jet'), fmt.speed(jet), [
            levelPill(jetLevel), ' ', t('feed.estimate'), ' ',
            badge(forecast, t('feed.forecast'))
        ]));
        rows.push(h('p', { class: 'note' }, t('tn.jetNote')));
        if (!level) {
            level = jetLevel;
        }
    }
    if (rows.length === 0) {
        rows.push(ctx.feedMessage(seeing) || ctx.empty(t('feed.missing')));
    }
    return sourced(card([t('tn.seeing'), levelPill(level), seeing.state === 'ok' ? badge(seeing) : null], rows));
}

function transparencyNow(ctx, seeing, air, forecast) {
    const { t, fmt, card, kv, badge, levelPill } = ctx;
    const at = ctx.nowSec();
    const rows = [];
    let index = null;
    const point = timerPoint(ctx, seeing, at);
    if (point && fmt.known(point.transparency)) {
        index = point.transparency;
        rows.push(kv(t('tn.transpIndex'), `${index}/8`,
            t('tn.transpMag', { range: rangeText(ctx, TRANSP_MAG[index - 1], 2) })));
    }
    const ah = hourlyOf(air);
    const aod = ah ? ctx.quality.nearest(ah.t, ah.aod, at - 1800, 5400) : null;
    const dust = ah ? ctx.quality.nearest(ah.t, ah.dust, at - 1800, 5400) : null;
    if (fmt.known(aod)) {
        rows.push(kv(t('tn.aod'), fmt.num(aod, 2), badge(air)));
    }
    if (fmt.known(dust)) {
        rows.push(kv(t('tn.dust'), `${fmt.num(dust, 0)}\u00a0\u00b5g/m\u00b3`, badge(air)));
    }
    const fh = hourlyOf(forecast);
    const rh = fh ? ctx.quality.nearest(fh.t, fh.rh, at - 1800, 3600) : null;
    const level = ctx.quality.transparencyLevel(index, aod, rh, dust);
    if (rows.length === 0) {
        rows.push(ctx.feedMessage(seeing) || ctx.empty(t('feed.missing')));
    }
    return sourced(card([t('tn.transparency'), levelPill(level), seeing.state === 'ok' ? badge(seeing) : null], rows));
}

/** Temperature et point de rosee les plus fiables du moment, et d'ou ils viennent. */
function currentAir(ctx, mf, metar, forecast) {
    const station = mf.state === 'ok' && mf.data.roles && Array.isArray(mf.data.stations)
        ? mf.data.stations.find((x) => x && x.id === mf.data.roles.temp)
        : null;
    const fresh = (time, limit) => ctx.fmt.known(time) && ctx.nowSec() - time <= limit;
    if (station && station.stale !== true && fresh(station.time, STATION_STALE_S) &&
        ctx.fmt.known(station.temp) && ctx.fmt.known(station.dew)) {
        return {
            temp: station.temp, dew: station.dew, rh: station.rh,
            feed: { fetched: station.time, staleAfter: STATION_STALE_S, forceStale: station.stale === true },
            from: station.name || station.id
        };
    }
    if (metar.state === 'ok' && fresh(metar.data.time, METAR_STALE_S) &&
        ctx.fmt.known(metar.data.temp) && ctx.fmt.known(metar.data.dewp)) {
        return {
            temp: metar.data.temp, dew: metar.data.dewp, rh: null,
            feed: { fetched: metar.data.time, staleAfter: METAR_STALE_S }, from: ctx.quality.airportName(metar.data)
        };
    }
    const fh = hourlyOf(forecast);
    if (fh) {
        const at = ctx.nowSec() - 1800;
        const temp = ctx.quality.nearest(fh.t, fh.temp, at, 3600);
        const dew = ctx.quality.nearest(fh.t, fh.dew, at, 3600);
        if (ctx.fmt.known(temp) && ctx.fmt.known(dew)) {
            return {
                temp, dew, rh: ctx.quality.nearest(fh.t, fh.rh, at, 3600),
                feed: forecast, from: ctx.t('feed.forecast')
            };
        }
    }
    return null;
}

function dewNow(ctx, mf, metar, forecast) {
    const { t, fmt, card, kv, badge, levelPill } = ctx;
    const air = currentAir(ctx, mf, metar, forecast);
    if (!air) {
        return card(t('tn.dew'), ctx.empty(t('feed.missing')));
    }
    const spread = air.temp - air.dew;
    const level = ctx.quality.dewLevel(spread);
    const text = { good: 'tn.dewGood', fair: 'tn.dewFair', poor: 'tn.dewPoor' }[level];
    return sourced(card([t('tn.dew'), levelPill(level, t(text)), badge(air.feed, air.from)],
        kv(t('tn.spread'), fmt.tempDelta(spread)),
        kv(t('tn.temp'), fmt.temp(air.temp)),
        kv(t('tn.dewPoint'), fmt.temp(air.dew)),
        fmt.known(air.rh) ? kv(t('tn.humidity'), fmt.percent(air.rh)) : null));
}

function moonNow(ctx) {
    const { t, fmt, card, kv } = ctx;
    const moon = ctx.sky.moonState(ctx.now(), ctx.observer);
    return card(t('tn.moon'),
        kv(t(moon.key), fmt.percent(moon.fraction * 100), t('tn.moonIllum')),
        kv(t('tn.moonAlt'), moon.alt > 0 ? `${fmt.deg(moon.alt)}, ${fmt.compass(moon.az)}` : t('tn.moonBelow')),
        kv(t('common.distance'), fmt.distKm(moon.distKm)));
}

// --- Mesures en direct -------------------------------------------------------

function stationBadge(ctx, station, staleAfter) {
    const dist = ctx.fmt.known(station.lat) && ctx.fmt.known(station.lon)
        ? ctx.sky.groundDistance(ctx.place.lat, ctx.place.lon, station.lat, station.lon)
        : null;
    const name = station.name || station.id;
    const label = dist === null ? name : ctx.t('tn.stationAt', { name, dist: ctx.fmt.dist(dist) });
    return ctx.badge({ fetched: station.time, staleAfter, forceStale: station.stale === true }, label);
}

/** Bloc d'une station : son nom, sa distance, son age, puis ses mesures. */
function stationBlock(ctx, title, badgeNode, rows) {
    const { h } = ctx;
    return h('div', { class: 'tn-station stale-owner' },
        h('div', { class: 'tn-station-head' }, h('span', { class: 'tn-station-name' }, title), badgeNode),
        h('div', { class: 'tn-station-values' }, rows));
}

function measure(ctx, label, text) {
    return ctx.h('div', { class: 'tn-value' },
        ctx.h('span', { class: 'tn-value-label' }, label),
        ctx.h('span', { class: 'tn-value-text' }, text));
}

function liveCard(ctx, mf, metar, forecast) {
    const { t, fmt, card, h } = ctx;
    const blocks = [];
    const windText = (speed, dir) => (fmt.known(dir)
        ? t('tn.windValue', { speed: fmt.speed(speed), dir: fmt.compass(dir) })
        : fmt.speed(speed));

    if (mf.state === 'ok' && Array.isArray(mf.data.stations)) {
        const roles = mf.data.roles || {};
        // Une meme station peut tenir plusieurs roles : elle n'est montree
        // qu'une fois, avec toutes les mesures qu'on attend d'elle.
        const wanted = new Map();
        for (const role of ['temp', 'wind', 'visibility']) {
            if (roles[role]) {
                if (!wanted.has(roles[role])) {
                    wanted.set(roles[role], new Set());
                }
                wanted.get(roles[role]).add(role);
            }
        }
        for (const [id, set] of wanted) {
            const st = mf.data.stations.find((x) => x && x.id === id && x.time);
            if (!st) {
                continue;
            }
            const rows = [];
            if (set.has('temp')) {
                rows.push(measure(ctx, t('tn.temp'), fmt.temp(st.temp)));
                rows.push(measure(ctx, t('tn.dewPoint'), fmt.temp(st.dew)));
                rows.push(measure(ctx, t('tn.humidity'), fmt.percent(st.rh)));
                if (fmt.known(st.rain)) {
                    rows.push(measure(ctx, t('tn.rain'), fmt.rain(st.rain)));
                }
            }
            if (set.has('wind') && fmt.known(st.wind)) {
                rows.push(measure(ctx, t('tn.wind'), windText(st.wind, st.wind_dir)));
                if (fmt.known(st.gust)) {
                    rows.push(measure(ctx, t('tn.gust'), fmt.speed(st.gust)));
                }
            }
            if (set.has('visibility')) {
                if (fmt.known(st.visibility)) {
                    rows.push(measure(ctx, t('tn.visibility'), fmt.dist(st.visibility)));
                }
                if (fmt.known(st.pressure_msl)) {
                    rows.push(measure(ctx, t('tn.pressure'), fmt.pressure(st.pressure_msl)));
                }
            }
            if (rows.length > 0) {
                blocks.push(stationBlock(ctx, t('tn.station'), stationBadge(ctx, st, STATION_STALE_S), rows));
            }
        }
    }

    if (metar.state === 'ok') {
        const m = metar.data;
        const rows = [
            measure(ctx, t('tn.temp'), fmt.temp(m.temp, 0)),
            measure(ctx, t('tn.dewPoint'), fmt.temp(m.dewp, 0))
        ];
        if (fmt.known(m.wspd)) {
            rows.push(measure(ctx, t('tn.wind'), windText(m.wspd * KT_TO_MS, m.wdir)));
        }
        if (fmt.known(m.wgst)) {
            rows.push(measure(ctx, t('tn.gust'), fmt.speed(m.wgst * KT_TO_MS)));
        }
        if (fmt.known(m.visib)) {
            // "6+" milles est la facon dont la source rend les 9999 m d'un
            // METAR metrique : en metrique, on affiche donc 10 km ou plus.
            const meters = m.visib_plus && m.visib === 6 && !ctx.imperial ? 10000 : m.visib * MILE_TO_M;
            const vis = fmt.dist(meters);
            rows.push(measure(ctx, t('tn.visibility'), m.visib_plus ? t('tn.visPlus', { value: vis }) : vis));
        }
        if (fmt.known(m.altim)) {
            rows.push(measure(ctx, t('tn.pressure'), fmt.pressure(m.altim)));
        }
        if (m.raw) {
            rows.push(h('code', { class: 'tn-metar' }, m.raw));
        }
        blocks.push(stationBlock(ctx, t('tn.airport'),
            stationBadge(ctx, { id: m.id, name: ctx.quality.airportName(m), lat: m.lat, lon: m.lon, time: m.time }, METAR_STALE_S),
            rows));
    }

    let note = null;
    const fh = hourlyOf(forecast);
    if (blocks.length === 0 && fh) {
        const at = ctx.nowSec() - 1800;
        const pick = (series) => ctx.quality.nearest(fh.t, series, at, 3600);
        note = h('p', { class: 'note tn-live-note' }, t('tn.liveNone'));
        blocks.push(stationBlock(ctx, t('tn.liveForecast'), ctx.badge(forecast), [
            measure(ctx, t('tn.temp'), fmt.temp(pick(fh.temp))),
            measure(ctx, t('tn.dewPoint'), fmt.temp(pick(fh.dew))),
            measure(ctx, t('tn.humidity'), fmt.percent(pick(fh.rh))),
            measure(ctx, t('tn.wind'), fmt.speed(pick(fh.wind))),
            measure(ctx, t('tn.visibility'), fmt.dist(pick(fh.visibility)))
        ]));
    }
    if (blocks.length === 0) {
        blocks.push(ctx.empty(t('feed.missing')));
    }
    return card(t('tn.live'), note, h('div', { class: 'tn-stations' }, blocks));
}

// --- Rubrique ------------------------------------------------------------------

export async function render(root, ctx) {
    const { t, h } = ctx;
    const [forecast, seeing, air, mf, metar] = await Promise.all([
        ctx.feed('forecast'), ctx.feed('seeing'), ctx.feed('air'), ctx.feed('meteofrance'), ctx.feed('metar')
    ]);
    const nights = ctx.nights();
    let strip = null;
    if (nights.length === 0) {
        root.appendChild(ctx.card(t('tn.tonight'), ctx.empty(t('tn.noNight'))));
    } else {
        const reports = nights.map((night) => ctx.quality.nightReport(
            night,
            forecast.state === 'ok' ? forecast.data : null,
            seeing.state === 'ok' ? seeing.data : null,
            air.state === 'ok' ? air.data : null,
            ctx.observer));
        root.appendChild(ctx.safe(() => tonightCard(ctx, nights[0], reports[0], forecast, seeing)));
        root.appendChild(ctx.safe(() => {
            strip = h('div', { class: 'strip tn-strip', tabindex: '0', role: 'group', 'aria-label': t('tn.strip') },
                nights.map((night, i) => nightCard(ctx, night, reports[i])));
            strip.addEventListener('scroll', () => {
                stripMemo.left = strip.scrollLeft;
            }, { passive: true });
            return h('section', { class: 'card stale-owner' },
                h('h2', { class: 'card-title' }, t('tn.strip'),
                    forecast.state === 'ok' ? ctx.badge(forecast, t('feed.forecast')) : null),
                h('p', { class: 'note tn-hint' }, t('tn.stripHint')),
                strip,
                stripLegend(ctx));
        }));
    }

    root.appendChild(h('h2', { class: 'tn-heading' }, t('tn.now')));
    const seeingUseful = seeing.state !== 'off' || forecast.state !== 'off';
    const weather = [mf, metar, forecast].some((feed) => feed.state !== 'off');
    root.appendChild(h('div', { class: 'grid tn-now' },
        // Un bloc dont toutes les sources sont eteintes n'est pas construit.
        forecast.state === 'off' && metar.state !== 'ok' ? null : ctx.safe(() => cloudsNow(ctx, forecast, metar)),
        seeingUseful ? ctx.safe(() => seeingNow(ctx, seeing, forecast)) : null,
        seeing.state === 'off' && air.state === 'off' ? null : ctx.safe(() => transparencyNow(ctx, seeing, air, forecast)),
        weather ? ctx.safe(() => dewNow(ctx, mf, metar, forecast)) : null,
        ctx.safe(() => moonNow(ctx))));
    if (weather) {
        root.appendChild(ctx.safe(() => liveCard(ctx, mf, metar, forecast)));
    }

    // La frise reprend sa position une fois la rubrique en place.
    if (stripMemo.site !== ctx.siteId) {
        stripMemo.site = ctx.siteId;
        stripMemo.left = 0;
    }
    const left = stripMemo.left;
    if (strip && left > 0) {
        window.requestAnimationFrame(() => strip.scrollTo({ left, behavior: 'instant' }));
    }
}
