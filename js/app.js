// =============================================================================
// Astro Board - socle de la page
//
// Ce module construit l'en-tete (un bouton par site d'observation), la barre
// des rubriques et le pied de page, puis charge a la demande le module de la
// rubrique ouverte. Chaque rubrique vit dans son propre fichier js/tab-NOM.js
// et recoit un "contexte" : le site courant, les textes, les formats, l'acces
// aux donnees et quelques composants d'affichage communs.
//
// Contrat d'un module de rubrique :
//   export const strings = { fr: {...}, en: {...} }   ses textes (facultatif)
//   export const css = 'css/tab-NOM.css'              sa feuille (facultatif)
//   export async function render(root, ctx)           dessine la rubrique
//   export function dispose()                         arrete ses minuteries
//                                                     (facultatif)
// render() recoit un conteneur vide et le remplit. Il est rappele a chaque
// changement de site ou de langue, et a chaque rafraichissement des donnees.
// =============================================================================

/* global Astronomy */

// "?v=1.0.0-12" est un jeton de cache, pas la version : index.html et tous les
// imports de js/ portent le meme, et il change a chaque livraison. Un
// navigateur qui recharge la page prend ainsi d'un bloc les fichiers de la
// livraison, au lieu de meler a des modules neufs d'anciens modules gardes en
// memoire. Les bibliotheques de lib/ s'en passent : elles ne changent pas d'une
// livraison a l'autre.
import { h, s, clear, fill, svgRoot, pathFrom, px, keepFocus } from './dom.js?v=1.0.0-12';
import {
    t, fmt, register, has, chooseLang, getLang, setLang, onLangChange,
    storeGet, storeSet, imperial, partsInZone, zoneKnown
} from './i18n.js?v=1.0.0-12';
import { closeLightbox } from './lightbox.js?v=1.0.0-12';
import { Store, initClock, now, nowSec, isStale } from './store.js?v=1.0.0-12';
import * as sky from './sky.js?v=1.0.0-12';
import * as quality from './quality.js?v=1.0.0-12';

// Version de l'application. Git remplace ce texte par l'etiquette de la version
// quand il fabrique une archive : "git archive", ou celles que GitHub propose
// (voyez .gitattributes). Dans un clone, ou tant qu'aucune etiquette n'existe,
// il n'y a pas de numero : la page n'en invente pas.
const RELEASE = '$Format:%(describe:tags=true)$';
export const VERSION = RELEASE.startsWith('$') ? '' : RELEASE.replace(/^v/, '');

// Jeton de cache recu d'index.html : il sert aux fichiers charges plus tard.
const ASSETS = encodeURIComponent(new URL(import.meta.url).searchParams.get('v') || '0');

// Rubriques, dans l'ordre de la barre. Chacune a son module js/tab-ID.js.
const TABS = ['tonight', 'sky', 'moon', 'planets', 'sats', 'clouds', 'space', 'apod', 'agenda', 'site', 'learn'];

const REFRESH_MS = 300000;
const TICK_MS = 30000;

const store = new Store('data');
const modules = new Map();
const loadedCss = new Set();
const state = {
    tab: 'tonight',
    siteId: null,
    renderId: 0,
    current: null,
    nights: null,
    // Vrai quand le fuseau du site est inconnu du navigateur : heures en UTC.
    noZone: false
};

const el = {
    sites: document.getElementById('sites'),
    tabs: document.getElementById('tabs'),
    panel: document.getElementById('panel'),
    notice: document.getElementById('notice'),
    footer: document.getElementById('footer'),
    title: document.getElementById('title'),
    subtitle: document.getElementById('subtitle'),
    tools: document.getElementById('tools'),
    skip: document.getElementById('skip')
};

// --- Composants communs ------------------------------------------------------

/** Petite forme associee a un niveau : l'information ne tient pas a la couleur. */
function levelShape(level) {
    const icon = svgRoot(12, 12, '', { class: 'shape', 'aria-hidden': 'true', role: null, 'aria-label': null });
    if (level === 'good' || level === 'excellent') {
        icon.appendChild(s('circle', { cx: 6, cy: 6, r: 5 }));
    } else if (level === 'fair') {
        icon.appendChild(s('path', { d: 'M6 1 L11 11 L1 11 Z' }));
    } else if (level === 'poor' || level === 'bad') {
        icon.appendChild(s('rect', { x: 1.5, y: 1.5, width: 9, height: 9 }));
    } else {
        icon.appendChild(s('path', { d: 'M6 1 L11 6 L6 11 L1 6 Z', class: 'hollow' }));
    }
    return icon;
}

/** Pastille de niveau : good, fair, poor, ou inconnu. Le libelle est facultatif. */
function levelPill(level, label) {
    const known = level === 'good' || level === 'fair' || level === 'poor';
    return h('span', { class: ['pill', `level-${known ? level : 'unknown'}`] },
        levelShape(level), label || t(`level.${known ? level : 'unknown'}`));
}

/** Pastille de verdict : excellent, good, fair ou bad, avec la note sur 100. */
function verdictPill(verdict, score) {
    if (!verdict) {
        return h('span', { class: 'pill level-unknown' }, levelShape(null), t('level.unknown'));
    }
    const tone = { excellent: 'good', good: 'good', fair: 'fair', bad: 'poor' }[verdict];
    return h('span', { class: ['pill', `level-${tone}`, `verdict-${verdict}`] },
        levelShape(verdict === 'good' ? 'good' : verdict),
        t(`verdict.${verdict}`),
        fmt.known(score) ? h('span', { class: 'pill-score' }, `${fmt.int(score)}/100`) : null);
}

/** Met a jour une pastille d'age d'apres l'heure de sa donnee. */
function paintBadge(node) {
    const fetched = Number(node.dataset.fetched);
    const period = Number(node.dataset.period);
    const limit = Number(node.dataset.staleAfter);
    const age = nowSec() - fetched;
    const stale = node.dataset.forced === '1' ||
        (limit > 0 ? age > limit : isStale(fetched, period, nowSec()));
    node.classList.toggle('is-stale', stale);
    if (!node.firstChild) {
        if (node.dataset.what) {
            node.append(h('span', { class: 'badge-what' }, node.dataset.what));
        }
        node.append(h('span', { class: 'badge-age' }));
    }
    node.querySelector('.badge-age').textContent = fmt.age(age);
    const flag = node.querySelector('.badge-flag');
    if (stale && !flag) {
        node.append(h('span', { class: 'badge-flag', title: t('feed.staleTitle') }, t('feed.stale')));
    } else if (!stale && flag) {
        flag.remove();
    }
}

/**
 * Grise les blocs dont la donnee est perimee. Un bloc de classe stale-owner
 * suit sa premiere pastille d'age : il est repris a chaque battement de
 * l'horloge, comme la pastille, et se grise donc sans attendre un nouvel
 * affichage. Un bloc sans pastille marque data-follow="title" suit celle du
 * titre de sa carte.
 */
function greyStale() {
    for (const owner of el.panel.querySelectorAll('.stale-owner')) {
        const followed = owner.dataset.follow === 'title' ? owner.closest('.card') : null;
        const first = followed
            ? followed.querySelector('.card-title .badge[data-fetched]')
            : owner.querySelector('.badge[data-fetched]');
        owner.classList.toggle('is-stale-block', first !== null && first.classList.contains('is-stale'));
    }
}

/**
 * Pastille d'age d'une donnee : "il y a 5 min". Elle se remet a jour toute seule
 * a mesure que la donnee vieillit, et se signale quand elle est perimee. Le nom
 * des services qui fournissent les donnees n'est pas a l'ecran : il est dans
 * CREDITS.md.
 *   feed  objet rendu par ctx.feed(). Pour une mesure qui a sa propre heure
 *         (station, METAR), passez { fetched: heure de la mesure, staleAfter:
 *         age en secondes au-dela duquel elle est perimee }. Avec forceStale:
 *         true, elle est perimee quel que soit son age.
 *   what  facultatif : ce dont c'est l'age, si le contexte ne le dit pas
 *         ("prevision", nom de la station)
 * Rend null pour une donnee absente : le bloc le dit deja.
 */
function badge(feed, what = null) {
    if (!feed || !feed.fetched) {
        return null;
    }
    const node = h('span', {
        class: 'badge',
        title: t('feed.ageTitle'),
        data: {
            fetched: feed.fetched,
            period: feed.period || 0,
            staleAfter: feed.staleAfter || 0,
            forced: feed.forceStale === true ? '1' : '0',
            what
        }
    });
    paintBadge(node);
    return node;
}

/** Bloc titre : card('Titre', enfants...). Le titre peut etre un noeud. */
function card(title, ...children) {
    return h('section', { class: 'card' }, title ? h('h2', { class: 'card-title' }, title) : null, children);
}

/** Ligne "libelle : valeur", avec un complement facultatif (pastille, note). */
function kv(label, value, extra) {
    return h('div', { class: ['kv', extra ? 'stale-owner' : null] },
        h('span', { class: 'kv-label' }, label),
        h('span', { class: 'kv-value' }, value),
        extra ? h('span', { class: 'kv-extra' }, extra) : null);
}

/** Message discret : source eteinte, donnee absente, rien a afficher. */
function empty(text) {
    return h('p', { class: 'empty' }, text);
}

/**
 * Message d'une source attendue mais sans donnee pour le moment. Une source
 * eteinte dans la conf n'a pas de message : son bloc n'est pas affiche du tout
 * (testez feed.state === 'off' avant de construire le bloc).
 */
function feedMessage(feed) {
    return feed && feed.state === 'off' ? null : empty(t('feed.missing'));
}

/**
 * Construit un bloc sans laisser son echec faire tomber toute la rubrique :
 * safe(() => maCarte(ctx, donnees)). Si la construction echoue (fichier de
 * forme inattendue), le bloc est remplace par un message, les autres blocs
 * s'affichent, et l'erreur part dans la console du navigateur.
 */
function safe(build) {
    try {
        return build();
    } catch (error) {
        console.error(error);
        return h('section', { class: 'card error' }, h('p', { class: 'empty' }, t('app.blockError')));
    }
}

// --- Catalogues --------------------------------------------------------------
// Fichiers fixes livres avec la page (dossier catalog/) : etoiles,
// constellations, fond de carte... Chacun n'est lu qu'une fois par visite.

const catalogs = new Map();

function catalog(name) {
    if (!catalogs.has(name)) {
        const wanted = fetch(`catalog/${encodeURIComponent(name)}.json?v=${ASSETS}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`catalog/${name}.json : HTTP ${response.status}`);
                }
                return response.json();
            });
        // Un echec n'est pas garde : la prochaine demande reessaiera.
        wanted.catch(() => catalogs.delete(name));
        catalogs.set(name, wanted);
    }
    return catalogs.get(name);
}

// --- Minuteries des rubriques ------------------------------------------------
// Une rubrique qui s'anime (trace d'un satellite en direct) demande ses
// minuteries par ctx.every() : elles sont arretees d'office au prochain
// affichage, sans que la rubrique ait a s'en occuper.

const timers = new Map();

/** Arrete toutes les minuteries, sauf celles de l'affichage "keep". */
function stopTimers(keep) {
    for (const [id, owner] of timers) {
        if (owner !== keep) {
            window.clearInterval(id);
            timers.delete(id);
        }
    }
}

// Noms d'usage des satellites suivis par defaut, que N2YO appelle "SPACE STATION",
// "CSS (TIANHE-1)" et "HST". Tout autre satellite garde son nom.
const SAT_NAMES = { 25544: 'ISS', 48274: 'Tiangong', 20580: 'Hubble' };

/**
 * Rubriques montrees. Celle de l'image du jour n'a qu'une source : elle
 * disparait quand la conf l'eteint.
 */
function tabList() {
    const sources = (store.app && store.app.modules) || {};
    return TABS.filter((id) => id !== 'apod' || sources.apod !== false);
}

// --- Contexte passe aux rubriques --------------------------------------------

function makeContext(renderId) {
    const site = store.site;
    const observer = sky.observerOf(site.site);
    return {
        version: VERSION,
        /** Jeton de cache des fichiers de la page, pour les images de img/. */
        assets: ASSETS,
        app: store.app,
        site,
        siteId: state.siteId,
        place: site.site,
        observing: site.observing,
        /** Materiel du site ; liste vide : tout se fait a l'oeil nu. */
        instruments: site.observing.instruments,
        minAlt: typeof site.observing.min_alt === 'number' ? site.observing.min_alt : 20,
        tz: site.site.tz,
        observer,
        lang: getLang(),
        imperial: imperial(),
        now,
        nowSec,
        t,
        has,
        fmt,
        partsInZone,
        h,
        s,
        clear,
        /** Remplace le contenu d'un noeud, sans perdre le focus du clavier. */
        fill: (node, ...children) => keepFocus(node, () => fill(node, ...children)),
        svgRoot,
        pathFrom,
        px,
        sky,
        quality,
        Astronomy,
        feed: (name) => store.feed(name),
        status: (scope) => store.status(scope),
        fileUrl: (name, file, fetched) => store.fileUrl(name, file, fetched),
        catalog,
        /** Lieux de tous les sites, le courant compris. */
        places: () => store.places(),
        outLink,
        /** Nom d'usage d'un satellite : "ISS" plutot que "SPACE STATION". */
        satName: (id, name) => SAT_NAMES[Number(id)] || name || String(id),
        /** Lance fn toutes les ms millisecondes jusqu'au prochain affichage. */
        every(ms, fn) {
            // Un affichage deja remplace par un autre ne lance plus rien.
            if (renderId !== state.renderId) {
                return null;
            }
            const id = window.setInterval(fn, ms);
            timers.set(id, renderId);
            return id;
        },
        badge,
        card,
        kv,
        empty,
        feedMessage,
        safe,
        levelPill,
        verdictPill,
        levelShape,
        /** Les sept prochaines nuits du site, calculees une fois par affichage. */
        nights() {
            if (!state.nights) {
                state.nights = sky.nextNights(observer, now(), 7);
            }
            return state.nights;
        },
        rerender: () => renderTab(),
        openTab: (id) => openTab(id)
    };
}

// --- Rubriques ---------------------------------------------------------------

function loadCss(href) {
    if (!href || loadedCss.has(href)) {
        return;
    }
    loadedCss.add(href);
    document.head.appendChild(h('link', { rel: 'stylesheet', href: `${href}?v=${ASSETS}` }));
}

async function loadModule(id) {
    if (!modules.has(id)) {
        const mod = await import(`./tab-${id}.js?v=${ASSETS}`);
        if (mod.strings) {
            register(mod.strings);
        }
        loadCss(mod.css);
        modules.set(id, mod);
    }
    return modules.get(id);
}

// Le detail technique d'une erreur ne dit rien au visiteur : il part dans la
// console du navigateur, et la page explique quoi faire.
function showTabError() {
    fill(el.panel,
        h('div', { class: 'card error' },
            h('p', null, t('app.tabError')),
            h('p', { class: 'empty' }, t('app.tabErrorHint'))));
}

function showSiteError() {
    fill(el.panel,
        h('div', { class: 'card error' },
            h('p', null, t('app.siteError')),
            h('p', { class: 'empty' }, t('app.siteErrorHint'))));
}

/**
 * Charge un site. Si son fuseau horaire est absent ou inconnu du navigateur,
 * il est remplace par l'UTC et la page le dit dans son bandeau : les heures
 * ne tombent ainsi jamais dans le fuseau du navigateur.
 */
async function loadSite(id) {
    const site = await store.loadSite(id, () => state.siteId === id);
    if (!site) {
        return null;
    }
    state.noZone = !zoneKnown(site.site.tz);
    if (state.noZone) {
        site.site.tz = 'UTC';
    }
    return site;
}

/** Dessine la rubrique courante pour le site courant. */
async function renderTab() {
    const renderId = ++state.renderId;
    const id = state.tab;
    if (!store.site) {
        return;
    }
    el.panel.setAttribute('aria-busy', 'true');
    try {
        const mod = await loadModule(id);
        if (state.current && state.current !== mod && typeof state.current.dispose === 'function') {
            state.current.dispose();
        }
        state.current = mod;
        state.nights = null;
        stopTimers(renderId);
        const root = h('div', { class: ['tab-body', `tab-${id}`] });
        await mod.render(root, makeContext(renderId));
        // Toutes les sources de la rubrique sont eteintes : une ligne le dit,
        // plutot qu'une page vide.
        if (!root.firstChild) {
            root.appendChild(empty(t('feed.allOff')));
        }
        // Un autre affichage a pu etre demande entre-temps : le plus recent gagne.
        if (renderId === state.renderId) {
            // Le focus du clavier survit au remplacement de la rubrique.
            keepFocus(el.panel, () => fill(el.panel, root));
            greyStale();
        } else {
            stopTimers(state.renderId);
        }
    } catch (error) {
        if (renderId === state.renderId) {
            showTabError();
        }
        // Trace dans la console du navigateur, utile au depannage.
        console.error(error);
    } finally {
        if (renderId === state.renderId) {
            el.panel.removeAttribute('aria-busy');
        }
    }
}

function paintTabs() {
    fill(el.tabs, tabList().map((id) => h('button', {
        type: 'button',
        role: 'tab',
        id: `tab-${id}`,
        class: 'tab',
        data: { key: `tab-${id}` },
        'aria-selected': id === state.tab ? 'true' : 'false',
        'aria-controls': 'panel',
        tabindex: id === state.tab ? '0' : '-1',
        on: { click: () => openTab(id) }
    }, t(`tab.${id}`))));
    el.tabs.setAttribute('aria-label', t('app.tabs'));
    el.panel.setAttribute('aria-labelledby', `tab-${state.tab}`);
}

function updateAddress() {
    const url = new URL(window.location.href);
    url.searchParams.set('site', state.siteId);
    url.hash = state.tab;
    window.history.replaceState(null, '', url);
}

function openTab(id) {
    if (!tabList().includes(id)) {
        return;
    }
    // Une adresse peut changer de rubrique pendant un plein ecran.
    closeLightbox();
    state.tab = id;
    storeSet('astro.tab', id);
    keepFocus(el.tabs, paintTabs);
    updateAddress();
    revealTab();
    renderTab();
}

/** Amene le bouton de la rubrique ouverte a l'ecran, quand la barre defile. */
function revealTab() {
    const active = document.getElementById(`tab-${state.tab}`);
    if (active) {
        active.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
}

// Fleches gauche et droite : rubrique voisine, comme dans tout jeu d'onglets.
// Debut et Fin : premiere et derniere rubrique.
el.tabs.addEventListener('keydown', (event) => {
    const list = tabList();
    const here = list.indexOf(state.tab);
    const target = {
        ArrowRight: (here + 1) % list.length,
        ArrowLeft: (here - 1 + list.length) % list.length,
        Home: 0,
        End: list.length - 1
    }[event.key];
    if (target === undefined) {
        return;
    }
    event.preventDefault();
    const next = list[target];
    openTab(next);
    const button = document.getElementById(`tab-${next}`);
    if (button) {
        button.focus();
    }
});

// --- Sites -------------------------------------------------------------------

/** Texte du bouton d'un site : SITE_LABEL s'il est renseigne, sinon le nom du lieu. */
function siteLabel(site) {
    return typeof site.label === 'string' && site.label !== '' ? site.label : site.name;
}

function paintSites() {
    const sites = store.app.sites || [];
    el.sites.setAttribute('aria-label', t('app.sites'));
    fill(el.sites, sites.map((site) => {
        // Un bouton qui porte un prenom garde le nom du lieu dessous.
        const named = siteLabel(site) !== site.name;
        return h('button', {
            type: 'button',
            class: ['site-tab', named ? 'is-named' : null],
            data: { key: `site-${site.id}` },
            'aria-pressed': site.id === state.siteId ? 'true' : 'false',
            on: { click: () => selectSite(site.id) }
        }, named
            ? [h('span', { class: 'site-who' }, siteLabel(site)), ' ', h('span', { class: 'site-place' }, site.name)]
            : site.name);
    }));
    // Un seul site : inutile de montrer un choix qui n'en est pas un.
    el.sites.hidden = sites.length < 2;
}

async function selectSite(id) {
    state.siteId = id;
    storeSet('astro.site', id);
    keepFocus(el.sites, paintSites);
    try {
        await loadSite(id);
    } catch (error) {
        if (state.siteId !== id) {
            return;
        }
        console.error(error);
        store.site = null;
        paintShell();
        showSiteError();
        return;
    }
    // Un autre site a pu etre choisi pendant la lecture : le dernier gagne.
    if (state.siteId !== id) {
        return;
    }
    updateAddress();
    paintShell();
    await renderTab();
}

// --- En-tete, outils, pied de page -------------------------------------------

function paintTools() {
    const night = document.documentElement.classList.contains('night');
    fill(el.tools,
        h('button', {
            type: 'button',
            class: 'tool',
            data: { key: 'lang' },
            title: t('btn.langTitle'),
            on: { click: () => setLang(getLang() === 'fr' ? 'en' : 'fr', true) }
        // Le nom de l'autre langue est ecrit dans cette langue.
        }, h('span', { lang: getLang() === 'fr' ? 'en' : 'fr' }, t('btn.lang'))),
        h('button', {
            type: 'button',
            class: 'tool',
            data: { key: 'night' },
            title: t('btn.nightTitle'),
            // Le texte du bouton dit ce qu'il fera : il ne porte pas en plus
            // un etat enfonce, qui dirait le contraire.
            on: {
                click: () => {
                    const on = document.documentElement.classList.toggle('night');
                    storeSet('astro.theme', on ? 'night' : 'dark');
                    keepFocus(el.tools, paintTools);
                }
            }
        }, t(night ? 'btn.day' : 'btn.night')));
}

function paintClock() {
    const node = document.getElementById('clock');
    if (node && store.site) {
        node.textContent = t('foot.clock', {
            site: store.site.site.name,
            time: fmt.time(now(), store.site.site.tz)
        });
    }
}

/** Lien vers un site externe : nouvel onglet, sans transmettre la page d'origine. */
function outLink(href, text, title = null) {
    return h('a', { href, target: '_blank', rel: 'noopener noreferrer', title }, text);
}

function paintFooter() {
    const app = store.app;
    fill(el.footer,
        // La dedicace ouvre le pied de page, seule sur sa ligne. Le coeur est un
        // emoji, donne par son code ; le cadre "photo" le rougit en mode nuit.
        app.dedicated_to
            ? h('p', { class: 'foot-dedication' },
                h('span', { class: 'foot-dedication-text' }, t('foot.dedication', { name: app.dedicated_to })),
                h('span', { class: 'photo foot-heart', role: 'img', 'aria-label': t('foot.heart') }, '\u2764\ufe0f'))
            : null,
        h('div', { class: 'foot-main' },
            h('span', { class: 'foot-version' }, `${t('app.title')} ${VERSION}`.trim()),
            h('span', { class: 'foot-clock', id: 'clock' })));
    paintClock();
    paintCredits();
}

/**
 * Mentions des sources de index.html : eteintes a la livraison, a rallumer pour
 * une page ouverte au public. Quand elles sont la, l'annee qu'elles portent est
 * celle en cours.
 */
function paintCredits() {
    const year = String(new Date().getFullYear());
    for (const node of document.querySelectorAll('.credit-year')) {
        if (node.textContent !== year) {
            node.textContent = year;
        }
    }
}

function paintShell() {
    const entry = ((store.app && store.app.sites) || []).find((site) => site.id === state.siteId);
    document.title = store.site
        ? `${t('app.title')} - ${entry ? siteLabel(entry) : store.site.site.name}`
        : t('app.title');
    el.title.textContent = t('app.title');
    el.subtitle.textContent = t('app.subtitle');
    el.skip.textContent = t('app.skip');
    const notices = [];
    if (store.app && store.app.fallback) {
        notices.push(t('app.fallback'));
    }
    if (store.site && state.noZone) {
        notices.push(t('app.noZone'));
    }
    el.notice.hidden = notices.length === 0;
    el.notice.textContent = notices.join(' ');
    // Le focus du clavier survit au redessin de l'en-tete et des onglets.
    keepFocus(document.body, () => {
        paintSites();
        paintTabs();
        paintTools();
    });
    paintFooter();
}

// --- Minuteries ----------------------------------------------------------------

function tick() {
    paintClock();
    for (const node of document.querySelectorAll('.badge[data-fetched]')) {
        paintBadge(node);
    }
    greyStale();
}

async function refresh() {
    // Un curseur ou une scene en 3D que l'on tient : redessiner la rubrique la
    // ferait lacher. Le rafraichissement attend que le doigt se leve.
    if (el.panel.matches(':active')) {
        window.setTimeout(refresh, 2000);
        return;
    }
    // La liste des sites peut avoir change : app.json est relu lui aussi.
    try {
        await store.loadApp();
        const known = (store.app.sites || []).some((site) => site.id === state.siteId);
        if (!known && store.app.sites.length) {
            await selectSite(store.app.sites[0].id);
            return;
        }
        const site = await loadSite(state.siteId);
        if (!site) {
            return;
        }
    } catch {
        // Serveur momentanement injoignable : on garde l'affichage en place.
        return;
    }
    // La rubrique ouverte a pu disparaitre avec sa source.
    if (!tabList().includes(state.tab)) {
        openTab('tonight');
        return;
    }
    paintShell();
    await renderTab();
}

// --- Demarrage ---------------------------------------------------------------

function pickSite(sites) {
    const ids = sites.map((site) => site.id);
    const asked = new URLSearchParams(window.location.search).get('site');
    if (asked && ids.includes(asked)) {
        return asked;
    }
    const saved = storeGet('astro.site');
    if (saved && ids.includes(saved)) {
        return saved;
    }
    return ids[0];
}

function pickTab() {
    const list = tabList();
    const asked = window.location.hash.replace(/^#/, '');
    if (list.includes(asked)) {
        return asked;
    }
    const saved = storeGet('astro.tab');
    return list.includes(saved) ? saved : 'tonight';
}

// Le lien "Aller au contenu" porte le focus sur la rubrique sans toucher a
// l'adresse : son fragment designe la rubrique ouverte, pas un point de page.
// Certains navigateurs ne font pas defiler la page pour une commande deja
// visible en partie : celle qui recoit le focus du clavier derriere la barre
// d'onglets, restee collee en haut, est ramenee juste dessous.
document.addEventListener('focusin', (event) => {
    const node = event.target;
    if (!(node instanceof window.Element) || !el.panel.contains(node) || !node.matches(':focus-visible')) {
        return;
    }
    const bar = el.tabs.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    if (bar.top <= 0.5 && box.height > 0 && box.top < bar.bottom) {
        window.scrollBy({ top: box.top - bar.bottom - 8, behavior: 'instant' });
    }
});

el.skip.addEventListener('click', (event) => {
    event.preventDefault();
    el.panel.focus();
});

async function start() {
    initClock(window.location.search);
    // Le mode nuit memorise est deja pose par js/theme.js, charge avant tout
    // affichage ; ce second passage ne sert que si ce fichier a manque.
    if (storeGet('astro.theme') === 'night') {
        document.documentElement.classList.add('night');
    }
    try {
        await store.loadApp();
    } catch (error) {
        console.error(error);
        setLang(chooseLang('auto'), false);
        // Le lien d'evitement suit lui aussi la langue du message.
        el.skip.textContent = t('app.skip');
        fill(el.panel, h('div', { class: 'card error' },
            h('p', null, t('app.error')),
            h('p', { class: 'empty' }, t('app.errorHint'))));
        return;
    }
    setLang(chooseLang(store.app.lang), false);
    onLangChange(() => {
        paintShell();
        renderTab();
    });
    if (!Array.isArray(store.app.sites) || store.app.sites.length === 0) {
        fill(el.panel, h('div', { class: 'card error' }, h('p', null, t('app.error'))));
        return;
    }
    state.tab = pickTab();
    await selectSite(pickSite(store.app.sites));
    revealTab();
    window.setInterval(tick, TICK_MS);
    window.setInterval(refresh, REFRESH_MS);
    window.addEventListener('hashchange', () => {
        const asked = window.location.hash.replace(/^#/, '');
        if (asked !== state.tab) {
            openTab(asked);
        }
    });
}

start();
