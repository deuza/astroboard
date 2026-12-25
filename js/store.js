// =============================================================================
// Astro Board - acces aux donnees
//
// La page ne contacte jamais que son propre serveur : elle lit les fichiers
// que le script de collecte astro-fetch depose dans data/.
//   data/app.json           l'application : liste des sites, langue, satellites
//   data/NOM.json           sources generales, communes a tous les sites
//   data/sites/IDENT/       un dossier par site : site.json et ses sources
// Chaque fichier de source porte son heure de collecte ("fetched", en secondes
// Unix) : c'est elle qui donne l'age affiche a cote de chaque valeur.
// =============================================================================

// Sources generales ; toutes les autres appartiennent a un site.
const APP_FEEDS = ['kp', 'aurora', 'sun', 'tle', 'neo', 'apod', 'earth', 'mars'];

// --- Horloge -----------------------------------------------------------------
// Le parametre d'adresse ?now=2026-12-24T21:00:00Z fige le depart de l'horloge
// a cet instant : il sert aux essais et aux demonstrations. Sans lui, c'est
// l'heure reelle.

let clockOffset = 0;

export function initClock(search) {
    const wanted = new URLSearchParams(search).get('now');
    if (wanted) {
        const ms = Date.parse(wanted);
        if (Number.isFinite(ms)) {
            clockOffset = ms - Date.now();
        }
    }
}

/** L'instant courant. */
export function now() {
    return new Date(Date.now() + clockOffset);
}

/** L'instant courant en secondes Unix. */
export function nowSec() {
    return Math.floor((Date.now() + clockOffset) / 1000);
}

// --- Lecture -----------------------------------------------------------------

/** Lit un fichier JSON du serveur, sans passer par le cache du navigateur. */
export async function fetchJson(path) {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) {
        throw new Error(`${path} : HTTP ${response.status}`);
    }
    return response.json();
}

/**
 * Une donnee est perimee quand sa derniere collecte reussie date de plus de
 * deux periodes et un quart d'heure : le script a alors manque au moins deux
 * rendez-vous. Une source collectee une seule fois (periode 0) ne perime pas.
 */
export function isStale(fetched, period, atSec) {
    if (!period || !fetched) {
        return false;
    }
    return atSec - fetched > 2 * period + 900;
}

// Listes d'objets que portent les fichiers de source.
const LISTS = ['sats', 'stations', 'series', 'observed', 'forecast', 'objects', 'clouds', 'images', 'frames', 'photos'];

/**
 * Retire des listes d'un fichier de source les entrees qui ne sont pas des
 * objets (null, nombre, texte) : aucune rubrique n'a ainsi a s'en mefier.
 */
function dropStrays(data) {
    for (const name of LISTS) {
        if (Array.isArray(data[name])) {
            data[name] = data[name].filter((entry) => entry !== null && typeof entry === 'object');
        }
    }
    // Les passages sont une liste dans la liste des satellites.
    for (const entry of Array.isArray(data.sats) ? data.sats : []) {
        if (Array.isArray(entry.passes)) {
            entry.passes = entry.passes.filter((pass) => pass !== null && typeof pass === 'object');
        }
    }
}

/**
 * Materiel du site : les lignes INSTRUMENT de sa conf, publiees dans site.json
 * par astro-fetch. Une entree inutilisable (sans nom, sans diametre, ou a
 * l'oeil sans grossissement) est ignoree. Le nom sert d'identifiant : le
 * script refuse les doublons.
 */
function readInstruments(list) {
    const positive = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0;
    return (Array.isArray(list) ? list : []).filter((one) => one !== null && typeof one === 'object' &&
        typeof one.name === 'string' && one.name !== '' && positive(one.aperture) &&
        (one.kind === 'camera' || positive(one.magnification)));
}

export class Store {
    constructor(base) {
        this.base = base || 'data';
        this.app = null;
        this.site = null;
        this.siteId = null;
        this.cache = new Map();
    }

    /**
     * Charge data/app.json. Un fichier lisible mais qui n'est pas un objet
     * (null, tableau, nombre) est refuse comme un fichier absent.
     */
    async loadApp() {
        const app = await fetchJson(`${this.base}/app.json`);
        if (!app || typeof app !== 'object' || Array.isArray(app)) {
            throw new Error(`${this.base}/app.json : contenu inattendu`);
        }
        this.app = app;
        return this.app;
    }

    /**
     * Charge le site.json d'un site et en fait le site courant. Le fichier
     * doit au moins donner un lieu avec sa latitude et sa longitude en
     * nombres : sans elles, aucun calcul n'est possible, et mieux vaut le dire
     * tout de suite que laisser chaque rubrique echouer a sa facon.
     * wanted() dit si ce site est toujours celui que le visiteur demande : une
     * reponse arrivee trop tard est ignoree, et la fonction rend null.
     */
    async loadSite(id, wanted) {
        const path = `${this.base}/sites/${encodeURIComponent(id)}/site.json`;
        const site = await fetchJson(path);
        if (wanted && !wanted()) {
            return null;
        }
        const place = site && typeof site === 'object' ? site.site : null;
        const inRange = (value, limit) => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= limit;
        if (!place || typeof place !== 'object' || !inRange(place.lat, 90) || !inRange(place.lon, 180)) {
            throw new Error(`${path} : lieu sans coordonnees valides`);
        }
        if (typeof place.name !== 'string' || place.name === '') {
            place.name = String(id);
        }
        const observing = site.observing !== null && typeof site.observing === 'object' ? site.observing : {};
        site.observing = { ...observing, instruments: readInstruments(observing.instruments) };
        this.site = site;
        this.siteId = id;
        this.cache.clear();
        return site;
    }

    /**
     * Lieux de tous les sites, dans l'ordre de leurs boutons :
     * [{ id, label, lat, lon }], label etant le texte du bouton. Un site dont
     * le fichier manque ou n'a pas de position est laisse de cote.
     */
    places() {
        const key = 'places';
        if (!this.cache.has(key)) {
            this.cache.set(key, Promise.all((this.app.sites || []).map(async ({ id, name, label }) => {
                try {
                    const { site } = await fetchJson(`${this.base}/sites/${encodeURIComponent(id)}/site.json`);
                    return Number.isFinite(site.lat) && Number.isFinite(site.lon)
                        ? { id, label: label || name, lat: site.lat, lon: site.lon }
                        : null;
                } catch {
                    return null;
                }
            })).then((list) => list.filter(Boolean)));
        }
        return this.cache.get(key);
    }

    /** Oublie les donnees deja lues : la prochaine demande les relira. */
    invalidate() {
        this.cache.clear();
    }

    scopeOf(name) {
        return APP_FEEDS.includes(name) ? 'app' : 'site';
    }

    dirOf(name) {
        return this.scopeOf(name) === 'app'
            ? this.base
            : `${this.base}/sites/${encodeURIComponent(this.siteId)}`;
    }

    /**
     * Donne une source par son nom (forecast, kp, passes...). La promesse rend
     * toujours un objet, jamais d'erreur :
     *   state    "ok", "off" (source eteinte dans la conf) ou "missing"
     *   data     le contenu du fichier quand state vaut "ok"
     *   fetched  heure de collecte en secondes Unix
     *   period   periode de collecte en secondes
     *   stale    vrai si la donnee est perimee
     */
    feed(name) {
        if (!this.cache.has(name)) {
            this.cache.set(name, this.readFeed(name));
        }
        return this.cache.get(name);
    }

    async readFeed(name) {
        const scope = this.scopeOf(name);
        const owner = scope === 'app' ? this.app : this.site;
        const period = (owner && owner.periods && owner.periods[name]) || 0;
        const base = { name, scope, period, data: null, fetched: null, stale: false };
        if (!owner || !owner.modules || owner.modules[name] === false) {
            return { ...base, state: 'off' };
        }
        try {
            const data = await fetchJson(`${this.dirOf(name)}/${name}.json`);
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                return { ...base, state: 'missing' };
            }
            dropStrays(data);
            const fetched = typeof data.fetched === 'number' ? data.fetched : null;
            return { ...base, state: 'ok', data, fetched, stale: isStale(fetched, period, nowSec()) };
        } catch {
            return { ...base, state: 'missing' };
        }
    }

    /**
     * Adresse d'une image publiee avec une source (lights.jpg, sun.jpg...).
     * L'heure de collecte est ajoutee a l'adresse pour que le navigateur ne
     * resserve pas une ancienne image.
     */
    fileUrl(name, file, fetched) {
        const stamp = fetched ? `?v=${fetched}` : '';
        return `${this.dirOf(name)}/${encodeURIComponent(file)}${stamp}`;
    }

    /** Etat des collectes : fichier status.json general ou du site courant. */
    async status(scope) {
        const dir = scope === 'app' ? this.base : `${this.base}/sites/${encodeURIComponent(this.siteId)}`;
        try {
            return await fetchJson(`${dir}/status.json`);
        } catch {
            return null;
        }
    }
}
