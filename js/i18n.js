// =============================================================================
// Astro Board - langues, unites et formats
//
// Tous les textes de l'interface vivent dans des dictionnaires : aucune chaine
// n'est ecrite en dur ailleurs. Chaque module d'onglet apporte le sien par
// register(). La langue est une preference du visiteur, pas du site observe :
// elle est memorisee par son navigateur. Les unites suivent la langue :
// metrique en francais, imperial en anglais.
//
// Les heures sont toujours donnees dans le fuseau du site d'observation,
// jamais dans celui du navigateur : chaque fonction d'heure recoit ce fuseau.
// =============================================================================

const LOCALES = { fr: 'fr-FR', en: 'en-US' };
const STORE_LANG = 'astro.lang';

const dict = { fr: {}, en: {} };
const listeners = new Set();
const cache = new Map();
let lang = 'fr';

// --- Memoire du navigateur ---------------------------------------------------
// Le stockage local peut manquer ou etre refuse (navigation privee) : la page
// doit alors marcher quand meme, sans memoire.

export function storeGet(key) {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

export function storeSet(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch {
        // Pas de memoire : le choix vaudra pour cette visite seulement.
    }
}

// --- Langue ------------------------------------------------------------------

/**
 * Choisit la langue du premier affichage. Dans l'ordre : le choix memorise du
 * visiteur, la langue imposee par la conf (fr ou en), puis, avec "auto", la
 * premiere langue connue parmi celles du navigateur. A defaut, l'anglais.
 */
export function chooseLang(appLang) {
    const saved = storeGet(STORE_LANG);
    if (saved === 'fr' || saved === 'en') {
        return saved;
    }
    if (appLang === 'fr' || appLang === 'en') {
        return appLang;
    }
    const wanted = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || 'en'];
    for (const tag of wanted) {
        const two = String(tag).slice(0, 2).toLowerCase();
        if (two === 'fr' || two === 'en') {
            return two;
        }
    }
    return 'en';
}

export function getLang() {
    return lang;
}

/** Change la langue. Avec remember, le choix est memorise par le navigateur. */
export function setLang(next, remember) {
    if (next !== 'fr' && next !== 'en') {
        return;
    }
    lang = next;
    cache.clear();
    document.documentElement.setAttribute('lang', lang);
    if (remember) {
        storeSet(STORE_LANG, lang);
    }
    for (const fn of listeners) {
        fn(lang);
    }
}

export function onLangChange(fn) {
    listeners.add(fn);
}

/** Vrai quand les unites sont imperiales, c'est-a-dire en anglais. */
export function imperial() {
    return lang === 'en';
}

// --- Dictionnaires -----------------------------------------------------------

/** Ajoute des textes : register({ fr: { 'cle': 'texte' }, en: { ... } }). */
export function register(strings) {
    for (const code of ['fr', 'en']) {
        Object.assign(dict[code], strings[code] || {});
    }
}

/**
 * Texte de la cle dans la langue courante. Les marques {nom} sont remplacees
 * par les valeurs de vars. Une cle absente s'affiche telle quelle : l'oubli
 * se voit a l'ecran au lieu de passer inapercu.
 */
export function t(key, vars) {
    let text = dict[lang][key];
    if (text === undefined) {
        text = dict.fr[key];
    }
    if (text === undefined) {
        return key;
    }
    if (lang === 'fr') {
        // Un signe double ne commence jamais une ligne : son espace est insecable.
        text = text.replace(/ (?=[:;?!](?:\s|$))/g, '\u00a0');
    }
    if (vars) {
        text = text.replace(/\{(\w+)\}/g, (all, name) => (vars[name] === undefined ? all : String(vars[name])));
    }
    return text;
}

/** Vrai si la cle existe dans la langue courante ou en francais. */
export function has(key) {
    return dict[lang][key] !== undefined || dict.fr[key] !== undefined;
}

// --- Nombres -----------------------------------------------------------------

function numberFormat(digits) {
    const id = `n${digits}`;
    if (!cache.has(id)) {
        cache.set(id, new Intl.NumberFormat(LOCALES[lang], {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits
        }));
    }
    return cache.get(id);
}

const DASH = '-';

function known(value) {
    return typeof value === 'number' && Number.isFinite(value);
}

/** Nombre avec un nombre fixe de decimales, ou un tiret s'il est inconnu. */
function num(value, digits = 0) {
    if (!known(value)) {
        return DASH;
    }
    // Evite d'afficher "-0".
    const rounded = Number(value.toFixed(digits));
    return numberFormat(digits).format(rounded === 0 ? 0 : rounded);
}

function withUnit(value, digits, unit) {
    return known(value) ? `${num(value, digits)}\u00a0${unit}` : DASH;
}

// --- Dates et heures ---------------------------------------------------------

function toDate(when) {
    if (when instanceof Date) {
        return when;
    }
    if (known(when)) {
        // Les fichiers de donnees portent des secondes Unix.
        return new Date(when * 1000);
    }
    return null;
}

/**
 * Vrai si le navigateur connait ce fuseau horaire. Un fuseau absent ne doit
 * jamais etre passe tel quel au navigateur : il prendrait le sien en silence,
 * et les heures ne seraient plus celles du site.
 */
export function zoneKnown(tz) {
    if (typeof tz !== 'string' || tz === '') {
        return false;
    }
    try {
        return Boolean(new Intl.DateTimeFormat('en-US', { timeZone: tz }));
    } catch {
        return false;
    }
}

function dateFormat(kind, tz, options) {
    const id = `d${kind}|${tz}`;
    if (!cache.has(id)) {
        // Fuseau absent ou inconnu du navigateur : on retombe sur l'UTC, et
        // l'heure affichee le dit par son suffixe.
        cache.set(id, zoneKnown(tz)
            ? new Intl.DateTimeFormat(LOCALES[lang], { timeZone: tz, ...options })
            : new Intl.DateTimeFormat(LOCALES[lang], { timeZone: 'UTC', timeZoneName: 'short', ...options }));
    }
    return cache.get(id);
}

function formatDate(kind, when, tz, options) {
    const date = toDate(when);
    if (!date || Number.isNaN(date.getTime())) {
        return DASH;
    }
    return firstOfMonth(dateFormat(kind, tz, options).format(date));
}

/** En francais, le premier jour du mois s'ecrit "1er" : "1 janvier" devient "1er janvier". */
export function firstOfMonth(text) {
    return lang === 'fr' ? text.replace(/(^|\s)1(?=\s\p{L})/u, '$11er') : text;
}

/**
 * Composantes d'une date dans un fuseau : { year, month, day, hour, minute,
 * weekday }, weekday allant de 0 (dimanche) a 6. Sert aux regroupements par
 * jour local du site.
 */
export function partsInZone(when, tz) {
    const date = toDate(when);
    const id = `parts|${tz}`;
    if (!cache.has(id)) {
        cache.set(id, new Intl.DateTimeFormat('en-US', {
            timeZone: zoneKnown(tz) ? tz : 'UTC',
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23'
        }));
    }
    const out = {};
    for (const part of cache.get(id).formatToParts(date)) {
        if (part.type === 'weekday') {
            out.weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(part.value);
        } else if (part.type !== 'literal') {
            out[part.type] = Number(part.value);
        }
    }
    return out;
}

/** Une heure s'ecrit "07:16" en francais, "7:16 AM" en anglais. */
const hourStyle = () => (lang === 'fr' ? '2-digit' : 'numeric');

// --- Formats publics ---------------------------------------------------------
// Les valeurs arrivent toujours dans les unites des fichiers de donnees :
// degres Celsius, metres par seconde, metres, hectopascals, secondes Unix.

const COMPASS = {
    fr: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'],
    en: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
};

export const fmt = {
    known,
    num,

    /** Entier. */
    int(value) {
        return num(value, 0);
    },

    /** Pourcentage : une espace devant le signe en francais, aucune en anglais. */
    percent(value, digits = 0) {
        return lang === 'fr' || !known(value) ? withUnit(value, digits, '%') : `${num(value, digits)}%`;
    },

    /** Temperature donnee en degres Celsius. */
    temp(celsius, digits = 1) {
        if (!known(celsius)) {
            return DASH;
        }
        // Le degre Fahrenheit est assez fin pour se passer de decimale.
        return imperial()
            ? withUnit(celsius * 9 / 5 + 32, 0, '\u00b0F')
            : withUnit(celsius, digits, '\u00b0C');
    },

    /** Ecart de temperature donne en degres Celsius (sans le decalage de 32). */
    tempDelta(celsius, digits = 1) {
        if (!known(celsius)) {
            return DASH;
        }
        return imperial()
            ? withUnit(celsius * 9 / 5, digits, '\u00b0F')
            : withUnit(celsius, digits, '\u00b0C');
    },

    /** Vitesse donnee en metres par seconde. */
    speed(ms, digits = 0) {
        if (!known(ms)) {
            return DASH;
        }
        return imperial() ? withUnit(ms * 2.2369363, digits, 'mph') : withUnit(ms * 3.6, digits, 'km/h');
    },

    /** Vitesse cosmique donnee en kilometres par seconde. */
    speedKms(kms, digits = 1) {
        if (!known(kms)) {
            return DASH;
        }
        return imperial() ? withUnit(kms * 0.6213712, digits, 'mi/s') : withUnit(kms, digits, 'km/s');
    },

    /** Distance au sol donnee en metres. */
    dist(meters) {
        if (!known(meters)) {
            return DASH;
        }
        if (imperial()) {
            const miles = meters / 1609.344;
            return miles < 0.2 ? withUnit(meters * 3.2808399, 0, 'ft') : withUnit(miles, miles < 10 ? 1 : 0, 'mi');
        }
        if (meters < 1000) {
            return withUnit(meters, 0, 'm');
        }
        const km = meters / 1000;
        return withUnit(km, km < 10 ? 1 : 0, 'km');
    },

    /** Grande distance donnee en kilometres. */
    distKm(km, digits = 0) {
        if (!known(km)) {
            return DASH;
        }
        return imperial() ? withUnit(km * 0.6213712, digits, 'mi') : withUnit(km, digits, 'km');
    },

    /** Altitude ou hauteur de nuages donnee en metres. */
    height(meters) {
        if (!known(meters)) {
            return DASH;
        }
        return imperial() ? withUnit(meters * 3.2808399, 0, 'ft') : withUnit(meters, 0, 'm');
    },

    /** Taille d'un objet donnee en metres (geocroiseurs). */
    size(meters) {
        if (!known(meters)) {
            return DASH;
        }
        return imperial() ? withUnit(meters * 3.2808399, 0, 'ft') : withUnit(meters, 0, 'm');
    },

    /** Pression donnee en hectopascals. */
    pressure(hpa) {
        if (!known(hpa)) {
            return DASH;
        }
        return imperial() ? withUnit(hpa * 0.0295299875, 2, 'inHg') : withUnit(hpa, 0, 'hPa');
    },

    /** Hauteur de pluie donnee en millimetres. */
    rain(mm) {
        if (!known(mm)) {
            return DASH;
        }
        return imperial() ? withUnit(mm / 25.4, 2, 'in') : withUnit(mm, 1, 'mm');
    },

    /** Angle en degres. */
    deg(value, digits = 0) {
        return known(value) ? `${num(value, digits)}\u00b0` : DASH;
    },

    /** Magnitude, toujours avec une decimale. */
    mag(value, digits = 1) {
        return num(value, digits);
    },

    /** Direction en points cardinaux pour un azimut en degres. */
    compass(azimuth) {
        if (!known(azimuth)) {
            return DASH;
        }
        const index = Math.round((((azimuth % 360) + 360) % 360) / 22.5) % 16;
        return COMPASS[lang][index];
    },

    /**
     * Instant arrondi a la minute la plus proche, pour l'heure d'un evenement
     * du ciel : un lever a 08:42:34 s'annonce a 08:43, comme dans les
     * ephemerides. Les fonctions d'heure coupent les secondes, ce qui convient
     * a une horloge. Rend "when" tel quel s'il n'est pas un instant.
     */
    minute(when) {
        const date = toDate(when);
        if (!date || Number.isNaN(date.getTime())) {
            return when;
        }
        return new Date(Math.round(date.getTime() / 60000) * 60000);
    },

    /** Heure et minutes, dans le fuseau du site. */
    time(when, tz) {
        return formatDate('time', when, tz, { hour: hourStyle(), minute: '2-digit' });
    },

    /**
     * Libelle court d'une heure pleine (0 a 23) pour un axe de graphique :
     * "18" en francais, "6p" en anglais (a pour le matin, p pour l'apres-midi).
     */
    hourTick(hour) {
        if (!known(hour)) {
            return DASH;
        }
        if (lang !== 'en') {
            return String(hour);
        }
        return `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'a' : 'p'}`;
    },

    /** Heure, minutes et secondes : pour les passages de satellites. */
    timeSec(when, tz) {
        return formatDate('timesec', when, tz, { hour: hourStyle(), minute: '2-digit', second: '2-digit' });
    },

    /** Jour court : "mer. 23 dec." ou "Wed, Dec 23". */
    day(when, tz) {
        return formatDate('day', when, tz, { weekday: 'short', day: 'numeric', month: 'short' });
    },

    /** Jour de la semaine seul. */
    weekday(when, tz) {
        return formatDate('weekday', when, tz, { weekday: 'long' });
    },

    /** Date complete avec l'annee. */
    date(when, tz) {
        return formatDate('date', when, tz, { day: 'numeric', month: 'long', year: 'numeric' });
    },

    /** Date et heure : "23 dec., 17:39". */
    dateTime(when, tz) {
        return formatDate('datetime', when, tz, {
            day: 'numeric', month: 'short', hour: hourStyle(), minute: '2-digit'
        });
    },

    /** Duree donnee en secondes : "45 s", "3 min 25 s", "2 h 10". */
    duration(seconds) {
        if (!known(seconds)) {
            return DASH;
        }
        const total = Math.max(0, Math.round(seconds));
        if (total < 60) {
            return `${total}\u00a0s`;
        }
        if (total < 3600) {
            const sec = total % 60;
            return sec === 0 ? `${Math.floor(total / 60)}\u00a0min` : `${Math.floor(total / 60)}\u00a0min ${sec}\u00a0s`;
        }
        const minutes = Math.round(total / 60);
        const hours = Math.floor(minutes / 60);
        const rest = minutes % 60;
        if (lang === 'en') {
            return rest === 0 ? `${hours}\u00a0h` : `${hours}\u00a0h ${rest}\u00a0min`;
        }
        return `${hours}\u00a0h ${String(rest).padStart(2, '0')}`;
    },

    /** Age d'une donnee, en secondes : "il y a 12 min" ou "12 min ago". */
    age(seconds) {
        if (!known(seconds)) {
            return DASH;
        }
        const s = Math.max(0, seconds);
        let amount;
        if (s < 90) {
            return t('age.now');
        } else if (s < 5400) {
            amount = t('age.min', { n: Math.round(s / 60) });
        } else if (s < 172800) {
            amount = t('age.hour', { n: Math.round(s / 3600) });
        } else {
            amount = t('age.day', { n: Math.round(s / 86400) });
        }
        return t('age.ago', { amount });
    }
};

// --- Textes du socle ---------------------------------------------------------

register({
    fr: {
        'app.title': 'Astro Board',
        'app.subtitle': "Tableau de bord d’astronomie",
        'app.error': 'Les données du tableau de bord sont introuvables.',
        'app.errorHint': "Le script de collecte a-t-il déjà tourné ? Vérifiez le dossier data/ du site.",
        'app.sites': "Sites d’observation",
        'app.tabs': 'Rubriques',
        'app.skip': 'Aller au contenu',
        'app.fallback': 'Aucun site configuré : le tableau de bord est réglé sur Paris.',
        'app.tabError': "Cette rubrique n’a pas pu s’afficher.",
        'app.tabErrorHint': "Les autres rubriques restent disponibles. Le détail technique est dans la console du navigateur.",
        'app.blockError': "Ce bloc n’a pas pu s’afficher.",
        'app.siteError': "Les données de ce lieu sont absentes ou incomplètes.",
        'app.siteErrorHint': "Lancez la collecte, puis vérifiez le fichier site.json de ce lieu dans data/sites/.",
        'app.noZone': "Fuseau horaire du lieu inconnu de ce navigateur : les heures sont données en UTC.",
        'tab.tonight': 'Ce soir',
        'tab.sky': 'Ciel',
        'tab.moon': 'Lune',
        'tab.planets': 'Planètes',
        'tab.sats': 'Satellites',
        'tab.clouds': 'Nuages',
        'tab.space': 'Espace',
        'tab.apod': 'APOD',
        'tab.agenda': 'Agenda',
        'tab.site': 'Site',
        'tab.learn': 'Apprendre',
        'btn.lang': 'English',
        'btn.langTitle': "Afficher la page en anglais, avec les unités impériales",
        'btn.night': 'Mode nuit',
        'btn.nightTitle': "Affichage rouge, pour préserver la vision de nuit",
        'btn.day': 'Mode normal',
        'box.open': 'Plein écran',
        'box.openOf': 'Plein écran : {title}',
        'box.close': 'Fermer',
        'box.back': 'Photo précédente',
        'box.forward': 'Photo suivante',
        'box.count': '{n} sur {total}',
        'box.missing': 'Image indisponible pour le moment.',
        'd3.play': 'Faire défiler le temps',
        'd3.pause': 'Arrêter le temps',
        'd3.reset': 'Revenir à la vue et à l’instant de départ',
        'd3.zoomIn': 'Se rapprocher',
        'd3.zoomOut': 'S’éloigner',
        'foot.dedication': 'Dédié à {name}',
        'foot.heart': 'cœur',
        'foot.clock': 'Heure locale ({site}) : {time}',
        'age.now': "à l’instant",
        'age.min': '{n} min',
        'age.hour': '{n} h',
        'age.day': '{n} j',
        'age.ago': 'il y a {amount}',
        'feed.stale': 'périmé',
        'feed.staleTitle': 'Donnée trop ancienne',
        'feed.ageTitle': 'Âge de cette donnée',
        'feed.allOff': "Rien à afficher ici pour l’instant : les sources de cet onglet sont éteintes, ou il leur manque une clé (INSTALLATION.fr.md, partie 3.5).",
        'feed.missing': 'Donnée indisponible pour le moment.',
        'feed.forecast': 'prévision',
        'feed.data': 'données',
        'feed.estimate': '(estimation)',
        'level.good': 'Bon',
        'level.fair': 'Moyen',
        'level.poor': 'Mauvais',
        'level.unknown': 'Inconnu',
        'verdict.excellent': 'Excellent',
        'verdict.good': 'Correct',
        'verdict.fair': 'Médiocre',
        'verdict.bad': 'Mauvais',
        'common.none': 'aucun',
        'common.night': 'Nuit du {day}',
        'common.rise': 'Lever',
        'common.set': 'Coucher',
        'common.transit': 'Culmination',
        'common.mag': 'Magnitude',
        'common.distance': 'Distance',
        'planet.Mercury': 'Mercure',
        'planet.Venus': 'Vénus',
        'planet.Mars': 'Mars',
        'planet.Jupiter': 'Jupiter',
        'planet.Saturn': 'Saturne',
        'planet.Uranus': 'Uranus',
        'planet.Neptune': 'Neptune',
        'planet.Sun': 'Soleil',
        'planet.Moon': 'Lune',
        'planet.Earth': 'Terre',
        'phase.new': 'Nouvelle Lune',
        'phase.waxingCrescent': 'Premier croissant',
        'phase.firstQuarter': 'Premier quartier',
        'phase.waxingGibbous': 'Gibbeuse croissante',
        'phase.full': 'Pleine Lune',
        'phase.waningGibbous': 'Gibbeuse décroissante',
        'phase.lastQuarter': 'Dernier quartier',
        'phase.waningCrescent': 'Dernier croissant'
    },
    en: {
        'app.title': 'Astro Board',
        'app.subtitle': 'Astronomy dashboard',
        'app.error': 'The dashboard data could not be found.',
        'app.errorHint': 'Has the collection script run yet? Check the data/ folder of the site.',
        'app.sites': 'Observing sites',
        'app.tabs': 'Sections',
        'app.skip': 'Skip to content',
        'app.fallback': 'No site is configured: the dashboard is set to Paris.',
        'app.tabError': 'This section could not be displayed.',
        'app.tabErrorHint': 'The other sections are still available. The technical detail is in the browser console.',
        'app.blockError': 'This block could not be displayed.',
        'app.siteError': 'The data for this site is missing or incomplete.',
        'app.siteErrorHint': 'Run the collection, then check the site.json file of this site in data/sites/.',
        'app.noZone': 'The time zone of the site is unknown to this browser: times are given in UTC.',
        'tab.tonight': 'Tonight',
        'tab.sky': 'Sky',
        'tab.moon': 'Moon',
        'tab.planets': 'Planets',
        'tab.sats': 'Satellites',
        'tab.clouds': 'Clouds',
        'tab.space': 'Space',
        'tab.apod': 'APOD',
        'tab.agenda': 'Calendar',
        'tab.site': 'Location',
        'tab.learn': 'Learn',
        'btn.lang': 'Français',
        'btn.langTitle': 'Show the page in French, with metric units',
        'btn.night': 'Night mode',
        'btn.nightTitle': 'Red display, to preserve night vision',
        'btn.day': 'Normal mode',
        'box.open': 'Full screen',
        'box.openOf': 'Full screen: {title}',
        'box.close': 'Close',
        'box.back': 'Previous photo',
        'box.forward': 'Next photo',
        'box.count': '{n} of {total}',
        'box.missing': 'Image unavailable for now.',
        'd3.play': 'Play',
        'd3.pause': 'Pause',
        'd3.reset': 'Reset view and time',
        'd3.zoomIn': 'Zoom in',
        'd3.zoomOut': 'Zoom out',
        'foot.dedication': 'Dedicated to {name}',
        'foot.heart': 'heart',
        'foot.clock': 'Time in {site}: {time}',
        'age.now': 'just now',
        'age.min': '{n} min',
        'age.hour': '{n} hours',
        'age.day': '{n} days',
        'age.ago': '{amount} ago',
        'feed.stale': 'stale',
        'feed.staleTitle': 'This data is too old',
        'feed.ageTitle': 'Age of this data',
        'feed.allOff': 'Nothing to show here yet: the sources of this tab are turned off, or they need a key (INSTALLATION.md, part 3.5).',
        'feed.missing': 'Data unavailable for now.',
        'feed.forecast': 'forecast',
        'feed.data': 'data',
        'feed.estimate': '(estimate)',
        'level.good': 'Good',
        'level.fair': 'Fair',
        'level.poor': 'Poor',
        'level.unknown': 'Unknown',
        'verdict.excellent': 'Excellent',
        'verdict.good': 'Good',
        'verdict.fair': 'Fair',
        'verdict.bad': 'Poor',
        'common.none': 'none',
        'common.night': 'Night of {day}',
        'common.rise': 'Rise',
        'common.set': 'Set',
        'common.transit': 'Highest',
        'common.mag': 'Magnitude',
        'common.distance': 'Distance',
        'planet.Mercury': 'Mercury',
        'planet.Venus': 'Venus',
        'planet.Mars': 'Mars',
        'planet.Jupiter': 'Jupiter',
        'planet.Saturn': 'Saturn',
        'planet.Uranus': 'Uranus',
        'planet.Neptune': 'Neptune',
        'planet.Sun': 'Sun',
        'planet.Moon': 'Moon',
        'planet.Earth': 'Earth',
        'phase.new': 'New Moon',
        'phase.waxingCrescent': 'Waxing crescent',
        'phase.firstQuarter': 'First quarter',
        'phase.waxingGibbous': 'Waxing gibbous',
        'phase.full': 'Full Moon',
        'phase.waningGibbous': 'Waning gibbous',
        'phase.lastQuarter': 'Last quarter',
        'phase.waningCrescent': 'Waning crescent'
    }
});
