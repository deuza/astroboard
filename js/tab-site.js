// =============================================================================
// Astro 1.0.0 - rubrique "Site"
//
//   - visuel 15 : les lumieres nocturnes autour du lieu, avec le fond de ciel
//     de la conf (SQM, Bortle) et la magnitude limite a l'oeil nu
//   - ce que montrent sous ce ciel les instruments de la conf du site
//   - la fiche du lieu : position publiee, altitude, fuseau, reglages
//   - l'etat et l'age de chaque flux de donnees, pour le depannage
//
// Les magnitudes limites sont des ordres de grandeur tires d'une formule, pas
// des mesures : la page le dit.
// =============================================================================

export const css = 'css/tab-site.css';

export const strings = {
    fr: {
        'si.lightsTitle': 'Lumières nocturnes et fond de ciel',
        'si.skyTitle': 'Fond de ciel du lieu',
        'si.lightsAlt': 'Lumières nocturnes vues de l’espace autour du site {site}, nord en haut',
        'si.lightsRead': 'Plus c’est clair, plus le sol éclaire le ciel : villes, routes, zones d’activité.',
        'si.lightsFixed': 'Image fixe : elle est collectée une seule fois et ne change pas d’une nuit à l’autre.',
        'si.extent': 'Étendue : {w} d’ouest en est, {h} du nord au sud. Nord en haut.',
        'si.imgError': 'L’image n’a pas pu être affichée.',
        'si.sqm': 'SQM',
        'si.sqmValue': '{value} mag/arcsec²',
        'si.bortle': 'Échelle de Bortle',
        'si.bortleValue': 'classe {value}',
        'si.notSet': 'non renseigné',
        'si.notSetF': 'non renseignée',
        'si.nakedEye': 'Magnitude limite à l’œil nu',
        'si.about': 'environ {value}',
        'si.forPupil': 'pour une pupille de {value} mm',
        'si.pupil': 'Pupille de l’œil dans le noir',
        'si.gear': 'Matériel',
        'si.gearNone': 'aucun, tout est jugé à l’œil nu',
        'si.mm': '{value} mm',
        'si.minAlt': 'Hauteur minimale des cibles',
        'si.skyNote': 'Le SQM et la classe de Bortle viennent de la conf du site : la page ne les mesure pas. La magnitude limite en est déduite par la formule de K. Fisher (Unihedron).',
        'si.skyNoSqm': 'Sans SQM dans la conf, la magnitude limite part d’une base de 6.',
        'si.bortle.1': 'site d’un noir excellent',
        'si.bortle.2': 'site vraiment noir',
        'si.bortle.3': 'ciel rural',
        'si.bortle.4': 'transition entre rural et périurbain',
        'si.bortle.5': 'ciel périurbain',
        'si.bortle.6': 'ciel périurbain lumineux',
        'si.bortle.7': 'transition entre périurbain et urbain',
        'si.bortle.8': 'ciel de ville',
        'si.bortle.9': 'ciel de centre-ville',
        'si.bortleRange': '{from}, voire {to}',
        'si.instTitle': 'Ce que montrent vos instruments ici',
        'si.inst': 'Instrument',
        'si.magnification': 'Grossissement',
        'si.aperture': 'Diamètre',
        'si.exitPupil': 'Pupille de sortie',
        'si.field': 'Champ',
        'si.limit': 'Magnitude limite',
        'si.eye': 'Œil nu',
        'si.times': '{value}x',
        'si.sensor': 'capteur',
        'si.fieldDeg': '{value}°',
        'si.fieldArcmin': '{a} x {b} minutes d’arc',
        'si.limitMaker': '{value}, annoncée par le fabricant, avec empilement',
        'si.useful': '{value} mm (utile : {eye} mm)',
        'si.instNote': 'Magnitudes limites estimées pour ce fond de ciel : des ordres de grandeur, pas des mesures. Plus le nombre est grand, plus l’instrument montre d’astres faibles.',
        'si.instWide': 'Une pupille de sortie plus large que celle de l’œil ne sert qu’en partie : seule la lumière qui entre dans l’œil compte.',
        'si.placeTitle': 'Fiche du lieu',
        'si.name': 'Nom',
        'si.position': 'Position publiée',
        'si.north': 'N',
        'si.south': 'S',
        'si.east': 'E',
        'si.west': 'O',
        'si.altitude': 'Altitude',
        'si.altFrom.conf': 'fournie par la conf',
        'si.altFrom.open-meteo': 'lue chez Open-Meteo',
        'si.altUnknown': 'inconnue',
        'si.tz': 'Fuseau horaire',
        'si.localTime': 'Heure locale',
        'si.localValue': '{time} ({offset})',
        'si.model': 'Modèle météo',
        'si.modelJoin': '{first}, complété par {rest}',
        'si.metar': 'Aérodrome du METAR',
        'si.cloudImage': 'Image satellite des nuages',
        'si.none': 'aucun',
        'si.noneF': 'aucune',
        'si.sats': 'Satellites suivis',
        'si.version': 'Version d’Astro',
        'si.default': 'Aucune position n’est réglée pour ce site : il est placé à Paris par défaut.',
        'si.fallback': 'Aucun site n’est configuré : le tableau de bord montre Paris par défaut.',
        'si.privacy': 'La position affichée est celle que publie le script de collecte, arrondie selon la conf. La position exacte ne quitte pas le serveur.',
        'si.feedsTitle': 'État des flux de données',
        'si.lastRun': 'Dernière activité du script de collecte',
        'si.lastRunValue': '{age} ({when})',
        'si.late': 'en retard',
        'si.lateHint': 'Le script de collecte ne semble plus tourner : vérifiez sa tâche planifiée (cron) sur le serveur.',
        'si.noStatus': 'État des collectes indisponible pour le moment.',
        'si.scope.app': 'Sources générales, communes à tous les sites',
        'si.scope.site': 'Sources de ce site',
        'si.col.source': 'Source',
        'si.col.state': 'État',
        'si.col.lastOk': 'Dernière réussite',
        'si.col.period': 'Période',
        'si.col.next': 'Prochaine collecte',
        'si.state.ok': 'à jour',
        'si.state.partial': 'partielle',
        'si.state.error': 'en échec',
        'si.state.stale': 'périmée',
        'si.state.off': 'éteinte',
        'si.state.never': 'jamais collectée',
        'si.stateWith': '{state} : {reason}',
        'si.never': 'jamais',
        'si.once': 'une seule fois',
        'si.lastOkValue': '{age} ({when})',
        'si.overdue': 'attendue depuis {amount}',
        'si.src.kp': 'Indice Kp (NOAA SWPC)',
        'si.src.aurora': 'Ovale auroral (NOAA SWPC)',
        'si.src.sun': 'Image du Soleil (NASA SDO)',
        'si.src.tle': 'Orbites des satellites (N2YO)',
        'si.src.neo': 'Géocroiseurs (NASA NeoWs)',
        'si.src.elevation': 'Altitude du lieu (Open-Meteo)',
        'si.src.lights': 'Lumières nocturnes (NASA GIBS)',
        'si.src.forecast': 'Prévisions météo (Open-Meteo)',
        'si.src.grid': 'Grille de nuages (Open-Meteo)',
        'si.src.air': 'Aérosols et poussières (Open-Meteo)',
        'si.src.seeing': 'Seeing et transparence (7Timer)',
        'si.src.meteofrance': 'Stations Météo-France',
        'si.src.metar': 'METAR (NOAA AWC)',
        'si.src.clouds': 'Image satellite des nuages',
        'si.src.passes': 'Passages de satellites (N2YO)',
        'si.why.conf': 'valeur fournie par la conf',
        'si.why.no_station': 'aucune station Météo-France pour ce site',
        'si.why.no_airfield': 'aucun aérodrome METAR pour ce site',
        'si.why.no_sat': 'aucun satellite dans SAT_IDS',
        'si.why.no_key': 'clé absente',
        'si.why.pending': 'collecte en cours ou interrompue',
        'si.why.disabled': 'désactivée dans la conf',
        'si.why.timeout': 'délai dépassé',
        'si.why.network': 'réseau injoignable',
        'si.why.tls': 'erreur de connexion sécurisée (TLS)',
        'si.why.too_big': 'réponse trop volumineuse',
        'si.why.http': 'réponse HTTP {code}',
        'si.why.bad_json': 'réponse illisible',
        'si.why.bad_format': 'réponse de forme inattendue',
        'si.why.bad_image': 'image invalide',
        'si.why.empty': 'réponse vide',
        'si.why.api_error': 'erreur signalée par le service',
        'si.why.bad_key': 'clé illisible ou refusée',
        'si.why.bad_request': 'requête refusée',
        'si.why.write': 'écriture impossible dans data/',
        'si.why.curl': 'erreur curl {code}',
        'si.why.other': 'code {code}'
    },
    en: {
        'si.lightsTitle': 'Night lights and sky background',
        'si.skyTitle': 'Sky background at the site',
        'si.lightsAlt': 'Night lights seen from space around {site}, north up',
        'si.lightsRead': 'The lighter, the more the ground lights up the sky: cities, roads, industrial areas.',
        'si.lightsFixed': 'Fixed image: it is collected only once and does not change from one night to the next.',
        'si.extent': 'Extent: {w} from west to east, {h} from north to south. North is up.',
        'si.imgError': 'The image could not be displayed.',
        'si.sqm': 'SQM',
        'si.sqmValue': '{value} mag/arcsec²',
        'si.bortle': 'Bortle scale',
        'si.bortleValue': 'class {value}',
        'si.notSet': 'not set',
        'si.notSetF': 'not set',
        'si.nakedEye': 'Naked-eye limiting magnitude',
        'si.about': 'about {value}',
        'si.forPupil': 'for a {value} mm pupil',
        'si.pupil': 'Dark-adapted eye pupil',
        'si.gear': 'Equipment',
        'si.gearNone': 'none, everything is judged with the naked eye',
        'si.mm': '{value} mm',
        'si.minAlt': 'Minimum target altitude',
        'si.skyNote': 'The SQM and the Bortle class come from the site configuration: the page does not measure them. The limiting magnitude is derived from them with the formula by K. Fisher (Unihedron).',
        'si.skyNoSqm': 'Without an SQM in the configuration, the limiting magnitude starts from a base of 6.',
        'si.bortle.1': 'excellent dark-sky site',
        'si.bortle.2': 'truly dark site',
        'si.bortle.3': 'rural sky',
        'si.bortle.4': 'rural to suburban transition',
        'si.bortle.5': 'suburban sky',
        'si.bortle.6': 'bright suburban sky',
        'si.bortle.7': 'suburban to urban transition',
        'si.bortle.8': 'city sky',
        'si.bortle.9': 'inner-city sky',
        'si.bortleRange': '{from}, or even {to}',
        'si.instTitle': 'What your instruments show here',
        'si.inst': 'Instrument',
        'si.magnification': 'Magnification',
        'si.aperture': 'Aperture',
        'si.exitPupil': 'Exit pupil',
        'si.field': 'Field',
        'si.limit': 'Limiting magnitude',
        'si.eye': 'Naked eye',
        'si.times': '{value}x',
        'si.sensor': 'sensor',
        'si.fieldDeg': '{value}°',
        'si.fieldArcmin': '{a} x {b} arcminutes',
        'si.limitMaker': '{value}, announced by the maker, with stacking',
        'si.useful': '{value} mm (useful: {eye} mm)',
        'si.instNote': 'Limiting magnitudes estimated for this sky background: orders of magnitude, not measurements. The larger the number, the fainter the objects the instrument shows.',
        'si.instWide': 'An exit pupil wider than the eye pupil is only partly used: only the light entering the eye counts.',
        'si.placeTitle': 'Site sheet',
        'si.name': 'Name',
        'si.position': 'Published position',
        'si.north': 'N',
        'si.south': 'S',
        'si.east': 'E',
        'si.west': 'W',
        'si.altitude': 'Elevation',
        'si.altFrom.conf': 'set in the configuration',
        'si.altFrom.open-meteo': 'read from Open-Meteo',
        'si.altUnknown': 'unknown',
        'si.tz': 'Time zone',
        'si.localTime': 'Local time',
        'si.localValue': '{time} ({offset})',
        'si.model': 'Weather model',
        'si.modelJoin': '{first}, extended by {rest}',
        'si.metar': 'METAR airfield',
        'si.cloudImage': 'Cloud satellite image',
        'si.none': 'none',
        'si.noneF': 'none',
        'si.sats': 'Tracked satellites',
        'si.version': 'Astro version',
        'si.default': 'No position is set for this site: it is placed in Paris by default.',
        'si.fallback': 'No site is configured: the dashboard shows Paris by default.',
        'si.privacy': 'The position shown is the one published by the collection script, rounded as set in the configuration. The exact position never leaves the server.',
        'si.feedsTitle': 'Data feed status',
        'si.lastRun': 'Last activity of the collection script',
        'si.lastRunValue': '{age} ({when})',
        'si.late': 'late',
        'si.lateHint': 'The collection script no longer seems to run: check its scheduled task (cron) on the server.',
        'si.noStatus': 'Collection status unavailable for now.',
        'si.scope.app': 'General sources, shared by all sites',
        'si.scope.site': 'Sources of this site',
        'si.col.source': 'Source',
        'si.col.state': 'Status',
        'si.col.lastOk': 'Last success',
        'si.col.period': 'Period',
        'si.col.next': 'Next collection',
        'si.state.ok': 'up to date',
        'si.state.partial': 'partial',
        'si.state.error': 'failing',
        'si.state.stale': 'stale',
        'si.state.off': 'off',
        'si.state.never': 'never collected',
        'si.stateWith': '{state}: {reason}',
        'si.never': 'never',
        'si.once': 'only once',
        'si.lastOkValue': '{age} ({when})',
        'si.overdue': 'expected for {amount}',
        'si.src.kp': 'Kp index (NOAA SWPC)',
        'si.src.aurora': 'Auroral oval (NOAA SWPC)',
        'si.src.sun': 'Sun image (NASA SDO)',
        'si.src.tle': 'Satellite orbits (N2YO)',
        'si.src.neo': 'Near-Earth objects (NASA NeoWs)',
        'si.src.elevation': 'Site elevation (Open-Meteo)',
        'si.src.lights': 'Night lights (NASA GIBS)',
        'si.src.forecast': 'Weather forecast (Open-Meteo)',
        'si.src.grid': 'Cloud grid (Open-Meteo)',
        'si.src.air': 'Aerosols and dust (Open-Meteo)',
        'si.src.seeing': 'Seeing and transparency (7Timer)',
        'si.src.meteofrance': 'Météo-France stations',
        'si.src.metar': 'METAR (NOAA AWC)',
        'si.src.clouds': 'Cloud satellite image',
        'si.src.passes': 'Satellite passes (N2YO)',
        'si.why.conf': 'value set in the configuration',
        'si.why.no_station': 'no Météo-France station for this site',
        'si.why.no_airfield': 'no METAR airfield for this site',
        'si.why.no_sat': 'no satellite in SAT_IDS',
        'si.why.no_key': 'key missing',
        'si.why.pending': 'collection in progress or interrupted',
        'si.why.disabled': 'disabled in the configuration',
        'si.why.timeout': 'timed out',
        'si.why.network': 'network unreachable',
        'si.why.tls': 'secure connection (TLS) error',
        'si.why.too_big': 'response too large',
        'si.why.http': 'HTTP response {code}',
        'si.why.bad_json': 'unreadable response',
        'si.why.bad_format': 'unexpected response layout',
        'si.why.bad_image': 'invalid image',
        'si.why.empty': 'empty response',
        'si.why.api_error': 'error reported by the service',
        'si.why.bad_key': 'key unreadable or rejected',
        'si.why.bad_request': 'request rejected',
        'si.why.write': 'cannot write to data/',
        'si.why.curl': 'curl error {code}',
        'si.why.other': 'code {code}'
    }
};

// Noms des fournisseurs d'image de nuages, tels qu'ils doivent etre lus.
const PROVIDERS = {
    eumetsat: 'EUMETSAT, Meteosat',
    'goes-east': 'NASA GIBS, GOES-East'
};

// Sources suivies par le script de collecte, dans l'ordre ou il les traite.
const APP_SOURCES = ['kp', 'aurora', 'sun', 'tle', 'neo'];
const SITE_SOURCES = ['elevation', 'lights', 'forecast', 'grid', 'air', 'seeing', 'meteofrance', 'metar', 'clouds', 'passes'];

// Regles du script de collecte, reprises ici pour annoncer la suite : apres
// un echec, il retente au bout d'un quart d'heure ; une source reussie est
// perimee quand elle a manque deux rendez-vous.
const RETRY_S = 900;
const STALE_EXTRA_S = 900;
// Sans activite du script depuis ce delai, il ne tourne sans doute plus : la
// source la plus frequente est collectee tous les quarts d'heure au moins.
const SILENT_S = 2700;
// Retard tolere avant de dire qu'une collecte se fait attendre : le script
// passe toutes les cinq minutes.
const LATE_S = 600;

// --- Outils ------------------------------------------------------------------

/**
 * Place d'un point dans une emprise geographique, en fractions de 0 a 1
 * comptees depuis le coin nord-ouest (projection equirectangulaire, celle de
 * l'image demandee par le script de collecte).
 */
function locate(bbox, lat, lon) {
    const x = (lon - bbox.lon_min) / (bbox.lon_max - bbox.lon_min);
    const y = (bbox.lat_max - lat) / (bbox.lat_max - bbox.lat_min);
    return { x, y, inside: x >= 0 && x <= 1 && y >= 0 && y <= 1 };
}

/** Largeur et hauteur au sol d'une emprise, en metres, prises en son milieu. */
function extentOf(ctx, bbox) {
    const lat = (bbox.lat_min + bbox.lat_max) / 2;
    const lon = (bbox.lon_min + bbox.lon_max) / 2;
    return {
        width: ctx.sky.groundDistance(lat, bbox.lon_min, lat, bbox.lon_max),
        height: ctx.sky.groundDistance(bbox.lat_min, lon, bbox.lat_max, lon)
    };
}

/** Repere du site sur une image : un anneau, quatre tirets et le nom du lieu. */
function sitePin(ctx, bbox) {
    const { h, s, svgRoot, px } = ctx;
    const at = locate(bbox, ctx.place.lat, ctx.place.lon);
    if (!at.inside) {
        return null;
    }
    const icon = svgRoot(28, 28, '', { class: 'si-pin-icon', 'aria-hidden': 'true', role: null, 'aria-label': null });
    for (const cls of ['si-pin-halo', 'si-pin-line']) {
        icon.appendChild(s('circle', { class: cls, cx: 14, cy: 14, r: 6 }));
        icon.appendChild(s('path', { class: cls, d: 'M14 1 V6 M14 22 V27 M1 14 H6 M22 14 H27' }));
    }
    return h('div', {
        class: ['si-pin', at.x > 0.68 ? 'is-left' : null],
        style: { left: `${px(at.x * 100)}%`, top: `${px(at.y * 100)}%` }
    }, icon, h('span', { class: 'si-pin-label' }, ctx.place.name));
}

/** Nombre sans decimales inutiles : "5", "4,7". */
function plain(ctx, value, digits) {
    return ctx.fmt.num(value, Number.isInteger(Math.round(value * 10 ** digits) / 10 ** digits) ? 0 : digits);
}

/**
 * Coordonnee telle qu'elle est publiee : le nombre de decimales du fichier
 * est repris tel quel, jamais augmente, pour ne pas suggerer une precision
 * que la conf a voulu retirer.
 */
function coordinate(ctx, value, positive, negative) {
    if (!ctx.fmt.known(value)) {
        return '-';
    }
    const text = String(Math.abs(value));
    const dot = text.indexOf('.');
    const digits = dot < 0 || text.includes('e') ? 0 : Math.min(6, text.length - dot - 1);
    return `${ctx.fmt.num(Math.abs(value), digits)}\u00b0\u00a0${value < 0 ? negative : positive}`;
}

/** Decalage du fuseau du site par rapport a l'UTC a un instant : "UTC+1". */
function utcOffset(ctx, when) {
    const p = ctx.partsInZone(when, ctx.tz);
    const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    const real = Math.floor(when.getTime() / 60000) * 60000;
    const minutes = Math.round((wall - real) / 60000);
    const sign = minutes < 0 ? '-' : '+';
    const abs = Math.abs(minutes);
    const rest = abs % 60;
    return `UTC${sign}${Math.floor(abs / 60)}${rest ? `:${String(rest).padStart(2, '0')}` : ''}`;
}

// --- Visuel 15 : lumieres nocturnes et fond de ciel --------------------------

/** Cadre de l'image des lumieres nocturnes, avec le repere du site. */
function lightsFrame(ctx, feed) {
    const { t, h } = ctx;
    const data = feed.data;
    const frame = h('div', {
        class: 'si-frame',
        style: { 'aspect-ratio': `${data.width || 4} / ${data.height || 3}` }
    });
    frame.appendChild(h('img', {
        class: 'si-img photo',
        src: ctx.fileUrl('lights', data.file, feed.fetched),
        alt: t('si.lightsAlt', { site: ctx.place.name }),
        on: {
            // Fichier absent ou illisible : un message, pas une image cassee.
            error: () => ctx.fill(frame, h('p', { class: 'empty si-frame-msg' }, t('si.imgError')))
        }
    }));
    const pin = sitePin(ctx, data.bbox);
    if (pin) {
        frame.appendChild(pin);
    }
    return frame;
}

/** Description d'une classe de Bortle, ou d'une fourchette comme "8-9". */
function bortleText(ctx, bortle) {
    const { t } = ctx;
    const classes = (String(bortle).match(/[1-9]/g) || []).filter((c) => ctx.has(`si.bortle.${c}`));
    if (classes.length === 0) {
        return null;
    }
    const first = t(`si.bortle.${classes[0]}`);
    const last = t(`si.bortle.${classes[classes.length - 1]}`);
    return classes.length > 1 && last !== first ? t('si.bortleRange', { from: first, to: last }) : first;
}

/** Reglages d'observation du site, avec la pupille par defaut du projet. */
function observingOf(ctx) {
    const o = ctx.observing || {};
    return {
        sqm: ctx.fmt.known(o.sqm) ? o.sqm : null,
        bortle: o.bortle === null || o.bortle === undefined || o.bortle === '' ? null : String(o.bortle),
        pupil: ctx.fmt.known(o.eye_pupil) && o.eye_pupil > 0 ? o.eye_pupil : 7
    };
}

/**
 * Un seul bloc pour le visuel 15 : l'image des lumieres vues de l'espace,
 * puis ce que la conf dit du fond de ciel et ce qu'on en deduit pour l'oeil.
 */
function skyCard(ctx, feed) {
    const { t, h, fmt, kv } = ctx;
    const o = observingOf(ctx);
    const limit = ctx.sky.nakedEyeLimit(o.sqm, o.pupil);
    const parts = [];
    let source = null;

    // Source eteinte : pas d'image. Source absente : un message discret.
    if (feed.state === 'ok' && feed.data.file && feed.data.bbox) {
        const size = extentOf(ctx, feed.data.bbox);
        source = ctx.badge(feed, 'NASA GIBS, VIIRS Black Marble');
        parts.push(
            lightsFrame(ctx, feed),
            h('p', { class: 'note si-first-note' }, t('si.lightsRead')),
            h('p', { class: 'note' }, t('si.extent', { w: fmt.dist(size.width), h: fmt.dist(size.height) })),
            h('p', { class: 'note si-last-note' }, t('si.lightsFixed')));
    } else if (feed.state !== 'off') {
        parts.push(ctx.feedMessage(feed));
    }

    parts.push(
        kv(t('si.sqm'), o.sqm === null ? t('si.notSet') : t('si.sqmValue', { value: fmt.num(o.sqm, 2) })),
        kv(t('si.bortle'), o.bortle === null ? t('si.notSetF') : t('si.bortleValue', { value: o.bortle }),
            o.bortle === null ? null : bortleText(ctx, o.bortle)),
        kv(t('si.nakedEye'), t('si.about', { value: fmt.mag(limit) }),
            t('si.forPupil', { value: plain(ctx, o.pupil, 1) })),
        o.sqm === null ? h('p', { class: 'note' }, t('si.skyNoSqm')) : null,
        h('p', { class: 'note' }, t('si.skyNote')));
    return h('section', { class: ['card', feed.stale ? 'is-stale-block' : null] },
        h('h2', { class: 'card-title' }, t(feed.state === 'off' ? 'si.skyTitle' : 'si.lightsTitle'), source),
        parts);
}

// --- Instruments -------------------------------------------------------------

/** Une ligne du tableau : chaque case garde son titre pour l'affichage etroit. */
function row(ctx, cells) {
    return ctx.h('tr', null, cells.map((cell, index) => ctx.h(index === 0 ? 'th' : 'td', {
        scope: index === 0 ? 'row' : null,
        data: { label: cell.label }
    }, cell.value)));
}

/** Le materiel du site sous ce ciel, ou null quand il n'en a aucun. */
function instrumentsCard(ctx) {
    const { t, h, fmt, card } = ctx;
    const list = ctx.instruments;
    if (list.length === 0) {
        return null;
    }
    const o = observingOf(ctx);
    const naked = ctx.sky.nakedEyeLimit(o.sqm, o.pupil);
    const labels = ['si.inst', 'si.magnification', 'si.aperture', 'si.exitPupil', 'si.field', 'si.limit'].map((key) => t(key));
    const line = (values) => row(ctx, values.map((value, index) => ({ label: labels[index], value })));
    let wide = false;

    const rows = [line([
        t('si.eye'), t('si.times', { value: 1 }), t('si.mm', { value: plain(ctx, o.pupil, 1) }),
        '-', '-', t('si.about', { value: fmt.mag(naked) })
    ])];
    for (const item of list) {
        const aperture = t('si.mm', { value: plain(ctx, item.aperture, 1) });
        const reach = fmt.mag(ctx.sky.reachOf(item, naked, o.pupil));
        if (item.kind === 'camera') {
            const fov = Array.isArray(item.fov_arcmin) && item.fov_arcmin.length === 2
                ? t('si.fieldArcmin', { a: plain(ctx, item.fov_arcmin[0], 1), b: plain(ctx, item.fov_arcmin[1], 1) })
                : '-';
            rows.push(line([
                item.name, t('si.sensor'), aperture, '-', fov,
                t(fmt.known(item.limit_mag) ? 'si.limitMaker' : 'si.about', { value: reach })
            ]));
        } else {
            const exit = item.aperture / item.magnification;
            let exitText = t('si.mm', { value: plain(ctx, exit, 1) });
            if (exit > o.pupil + 0.05) {
                // Faisceau plus large que la pupille de l'oeil : seule une
                // partie de l'objectif sert.
                wide = true;
                exitText = t('si.useful', { value: plain(ctx, exit, 1), eye: plain(ctx, o.pupil, 1) });
            }
            rows.push(line([
                item.name,
                t('si.times', { value: plain(ctx, item.magnification, 1) }),
                aperture,
                exitText,
                fmt.known(item.fov) ? t('si.fieldDeg', { value: plain(ctx, item.fov, 1) }) : '-',
                t('si.about', { value: reach })
            ]));
        }
    }
    return card(t('si.instTitle'),
        h('div', { class: 'table-wrap' },
            h('table', { class: 'data si-table' },
                h('thead', null, h('tr', null, labels.map((label) => h('th', { scope: 'col' }, label)))),
                h('tbody', null, rows))),
        h('p', { class: 'note si-first-note' }, t('si.instNote')),
        wide ? h('p', { class: 'note' }, t('si.instWide')) : null);
}

// --- Fiche du lieu -----------------------------------------------------------

/** Ligne de l'heure locale du site : elle se remet a l'heure toute seule. */
function localTimeRow(ctx) {
    const { t, fmt } = ctx;
    const text = () => {
        const now = ctx.now();
        return t('si.localValue', { time: fmt.time(now, ctx.tz), offset: utcOffset(ctx, now) });
    };
    const line = ctx.kv(t('si.localTime'), text(), fmt.date(ctx.now(), ctx.tz));
    const value = line.querySelector('.kv-value');
    const day = line.querySelector('.kv-extra');
    ctx.every(20000, () => {
        if (value) {
            value.textContent = text();
        }
        if (day) {
            day.textContent = fmt.date(ctx.now(), ctx.tz);
        }
    });
    return line;
}

function placeCard(ctx, tle) {
    const { t, h, fmt, card, kv } = ctx;
    const place = ctx.place;
    const models = ctx.site.weather && Array.isArray(ctx.site.weather.models) ? ctx.site.weather.models : [];
    const modelText = models.length > 1
        ? t('si.modelJoin', { first: models[0], rest: models.slice(1).join(', ') })
        : (models[0] || t('si.none'));

    // Les noms des satellites viennent des orbites collectees, quand il y en a.
    const names = new Map();
    if (tle.state === 'ok' && Array.isArray(tle.data.sats)) {
        for (const sat of tle.data.sats) {
            if (sat && sat.name) {
                names.set(Number(sat.id), String(sat.name));
            }
        }
    }
    const tracked = Array.isArray(ctx.app.satellites) ? ctx.app.satellites : [];
    const satList = tracked.length === 0
        ? t('si.none')
        : h('ul', { class: 'si-list' }, tracked.map((id) => h('li', null,
            `${ctx.satName(id, names.get(Number(id)))} (${id})`)));

    let altitude = t('si.altUnknown');
    let altitudeFrom = null;
    if (fmt.known(place.alt)) {
        altitude = fmt.height(place.alt);
        altitudeFrom = ctx.has(`si.altFrom.${place.alt_source}`) ? t(`si.altFrom.${place.alt_source}`) : null;
    }
    const provider = ctx.site.clouds && ctx.site.clouds !== 'none'
        ? (PROVIDERS[ctx.site.clouds] || String(ctx.site.clouds))
        : t('si.noneF');

    return card(t('si.placeTitle'),
        ctx.app.fallback ? h('p', { class: 'note si-warning' }, t('si.fallback')) : null,
        !ctx.app.fallback && place.is_default ? h('p', { class: 'note si-warning' }, t('si.default')) : null,
        kv(t('si.name'), place.name),
        kv(t('si.position'), [
            coordinate(ctx, place.lat, t('si.north'), t('si.south')), ', ',
            coordinate(ctx, place.lon, t('si.east'), t('si.west'))
        ]),
        kv(t('si.altitude'), altitude, altitudeFrom),
        kv(t('si.tz'), place.tz),
        localTimeRow(ctx),
        kv(t('si.model'), modelText),
        kv(t('si.metar'), ctx.site.metar || t('si.none')),
        kv(t('si.cloudImage'), provider),
        kv(t('si.sats'), satList),
        ctx.instruments.length === 0 ? kv(t('si.gear'), t('si.gearNone')) : null,
        kv(t('si.pupil'), t('si.mm', { value: plain(ctx, observingOf(ctx).pupil, 1) })),
        kv(t('si.minAlt'), fmt.deg(ctx.minAlt)),
        kv(t('si.version'), ctx.version),
        h('p', { class: 'note' }, t('si.privacy')));
}

// --- Etat des flux -----------------------------------------------------------

/** Motif d'un etat, traduit : code d'extinction ou d'erreur du script. */
function reasonText(ctx, code) {
    const { t } = ctx;
    if (typeof code !== 'string' || code === '') {
        return null;
    }
    if (ctx.has(`si.why.${code}`) && code !== 'http' && code !== 'curl' && code !== 'other') {
        return t(`si.why.${code}`);
    }
    const http = /^http_(\d{3})$/.exec(code);
    if (http) {
        return t('si.why.http', { code: http[1] });
    }
    const curl = /^curl_(\d{1,3})$/.exec(code);
    if (curl) {
        return t('si.why.curl', { code: curl[1] });
    }
    // Code inconnu de cette version de la page : il est montre tel quel.
    return t('si.why.other', { code: code.slice(0, 40) });
}

/**
 * Lecture d'une entree de status.json : niveau (forme et couleur), libelle,
 * derniere reussite et prochaine collecte attendue.
 */
function describe(ctx, entry) {
    const { t, fmt } = ctx;
    const now = ctx.nowSec();
    if (!entry || typeof entry !== 'object') {
        return { level: null, state: t('si.state.never'), flagged: false, lastOk: null, period: null, next: null, once: false };
    }
    const period = fmt.known(entry.period) ? entry.period : 0;
    const lastOk = fmt.known(entry.ok) ? entry.ok : null;
    const reason = reasonText(ctx, entry.msg);
    const withReason = (key) => (reason ? t('si.stateWith', { state: t(key), reason }) : t(key));
    const out = { level: null, state: '', flagged: false, lastOk, period, next: null, once: false };

    if (entry.state === 'off') {
        out.state = withReason('si.state.off');
        out.lastOk = null;
        out.period = null;
        return out;
    }
    if (entry.state === 'error' && entry.msg === 'pending') {
        // La tentative est notee avant la requete : ce n'est pas un echec.
        out.level = 'fair';
        out.state = t('si.why.pending');
        if (fmt.known(entry.try)) {
            out.next = entry.try + (period > 0 ? Math.min(RETRY_S, period) : RETRY_S);
        }
        return out;
    }
    if (entry.state === 'error') {
        out.level = 'poor';
        out.flagged = true;
        out.state = withReason('si.state.error');
        if (fmt.known(entry.try)) {
            out.next = entry.try + (period > 0 ? Math.min(RETRY_S, period) : RETRY_S);
        }
        return out;
    }
    if (entry.state === 'ok') {
        if (period > 0 && lastOk !== null && now - lastOk > 2 * period + STALE_EXTRA_S) {
            out.level = 'poor';
            out.flagged = true;
            out.state = t('si.state.stale');
        } else if (entry.msg === 'partial') {
            out.level = 'fair';
            out.state = t('si.state.partial');
        } else {
            out.level = 'good';
            out.state = t('si.state.ok');
        }
        if (period > 0 && lastOk !== null) {
            out.next = lastOk + period;
        } else {
            out.once = true;
        }
        return out;
    }
    out.state = t('si.state.never');
    return out;
}

function feedsTable(ctx, title, names, status) {
    const { t, h, fmt, tz } = ctx;
    const now = ctx.nowSec();
    const labels = ['si.col.source', 'si.col.state', 'si.col.lastOk', 'si.col.period', 'si.col.next'].map((key) => t(key));
    const sources = status && status.sources && typeof status.sources === 'object' ? status.sources : {};
    const rows = names.map((name) => {
        const d = describe(ctx, sources[name]);
        let next = '-';
        if (d.once) {
            next = t('si.once');
        } else if (d.next !== null) {
            next = now - d.next > LATE_S
                ? h('span', { class: 'si-flag' }, t('si.overdue', { amount: fmt.duration(now - d.next) }))
                : fmt.dateTime(d.next, tz);
        }
        // Une source collectee une seule fois n'a pas de periode.
        const period = d.period !== null && d.period > 0 ? fmt.duration(d.period) : '-';
        return h('tr', { class: d.flagged ? 'si-row-flagged' : null },
            h('th', { scope: 'row', data: { label: labels[0] } }, ctx.has(`si.src.${name}`) ? t(`si.src.${name}`) : name),
            h('td', { data: { label: labels[1] } },
                h('span', { class: ['si-state', `level-${d.level || 'unknown'}`] }, ctx.levelShape(d.level), d.state)),
            h('td', { data: { label: labels[2] } }, d.lastOk === null
                ? (d.period === null ? '-' : t('si.never'))
                : t('si.lastOkValue', { age: fmt.age(now - d.lastOk), when: fmt.dateTime(d.lastOk, tz) })),
            h('td', { data: { label: labels[3] } }, period),
            h('td', { data: { label: labels[4] } }, next));
    });
    return h('div', { class: 'si-feeds' },
        h('h3', null, title),
        h('div', { class: 'table-wrap' },
            h('table', { class: 'data si-table' },
                h('thead', null, h('tr', null, labels.map((label) => h('th', { scope: 'col' }, label)))),
                h('tbody', null, rows))));
}

function feedsCard(ctx, appStatus, siteStatus) {
    const { t, h, fmt, card, kv } = ctx;
    if (!appStatus && !siteStatus) {
        return card(t('si.feedsTitle'), ctx.empty(t('si.noStatus')));
    }
    const now = ctx.nowSec();
    const stamps = [appStatus, siteStatus].map((x) => (x && fmt.known(x.updated) ? x.updated : null)).filter((x) => x !== null);
    const last = stamps.length > 0 ? Math.max(...stamps) : null;
    const silent = last !== null && now - last > SILENT_S;
    return card(t('si.feedsTitle'),
        last === null ? null : kv(t('si.lastRun'),
            t('si.lastRunValue', { age: fmt.age(now - last), when: fmt.dateTime(last, ctx.tz) }),
            silent ? ctx.levelPill('poor', t('si.late')) : null),
        silent ? h('p', { class: 'note si-warning' }, t('si.lateHint')) : null,
        appStatus ? feedsTable(ctx, t('si.scope.app'), APP_SOURCES, appStatus) : null,
        siteStatus ? feedsTable(ctx, t('si.scope.site'), SITE_SOURCES, siteStatus) : null);
}

// --- Rubrique ----------------------------------------------------------------

export async function render(root, ctx) {
    const { h } = ctx;
    const [lights, tle, appStatus, siteStatus] = await Promise.all([
        ctx.feed('lights'),
        ctx.feed('tle'),
        ctx.status('app'),
        ctx.status('site')
    ]);
    root.appendChild(h('div', { class: 'grid-2 si-top' }, skyCard(ctx, lights), placeCard(ctx, tle)));
    const table = instrumentsCard(ctx);
    if (table) {
        root.appendChild(table);
    }
    root.appendChild(feedsCard(ctx, appStatus, siteStatus));
}
