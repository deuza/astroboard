// =============================================================================
// Astro Board - rubrique "Apprendre"
//
// Les mots du ciel et de l'espace, classes par themes : ceux que la page
// emploie, et ceux qui aident a aller plus loin. Chaque entree renvoie vers
// son article de Wikipedia, en francais et en anglais.
//
// Tout vient de catalog/learn.json, livre avec la page : la rubrique ne
// contacte personne, elle ne fait qu'afficher des liens. Les titres des
// articles ont ete controles un par un (l'article existe, ce n'est ni une
// redirection ni une page d'homonymie) ; setup/tools/learn-links refait ce
// controle a la demande.
// =============================================================================

export const css = 'css/tab-learn.css';

export const strings = {
    fr: {
        'le.title': 'Apprendre',
        'le.lead': '{n} mots du ciel et de l’espace, rangés en {themes} thèmes : ceux qu’emploie cette page, et ceux qui aident à aller plus loin. Chaque mot est un lien vers son article de Wikipédia en français ; les rares qui n’en ont pas mènent à l’article anglais (EN). Les liens s’ouvrent dans un nouvel onglet.',
        'le.checked': 'Liens vérifiés le {date}.',
        'le.portals': 'Pour commencer',
        'le.search': 'Chercher un mot',
        'le.searchHint': 'parsec, Apollo, Orion...',
        'le.tabs': 'Mots de l’onglet',
        'le.all': 'Tous',
        'le.count': '{n} entrées',
        'le.countOne': '1 entrée',
        'le.countNone': 'Aucune entrée',
        'le.none': 'Aucune entrée ne correspond. Essayez un autre mot, ou son nom anglais.',
        'le.linkFr': 'Article de Wikipédia en français (nouvel onglet)',
        'le.linkEn': 'Article de Wikipédia en anglais (nouvel onglet)',
        'le.missing': 'Le catalogue de cet onglet n’a pas pu être lu.'
    },
    en: {
        'le.title': 'Learn',
        'le.lead': '{n} words of the sky and of space, sorted into {themes} topics: those this page uses, and those that help you go further. Each word is a link to its Wikipedia article in English. Links open in a new tab.',
        'le.checked': 'Links checked on {date}.',
        'le.portals': 'To get started',
        'le.search': 'Look up a word',
        'le.searchHint': 'parsec, Apollo, Orion...',
        'le.tabs': 'Words of the tab',
        'le.all': 'All',
        'le.count': '{n} entries',
        'le.countOne': '1 entry',
        'le.countNone': 'No entries',
        'le.none': 'No entry matches. Try another word, or its French name.',
        'le.linkFr': 'Wikipedia article in French (new tab)',
        'le.linkEn': 'Wikipedia article in English (new tab)',
        'le.missing': 'The catalog of this tab could not be read.'
    }
};

// Onglets de la page auxquels un theme peut se rattacher, dans l'ordre de la barre.
const TABS = ['tonight', 'sky', 'moon', 'planets', 'sats', 'clouds', 'space', 'apod', 'agenda', 'site'];

// Une recherche deplie les themes tant qu'elle ne retient pas plus d'entrees.
const UNFOLD_MAX = 150;
// Attente apres la derniere frappe avant de refaire la liste, en millisecondes.
const TYPING_MS = 150;

// Ce que le visiteur a choisi. Garde hors de render() : la rubrique est
// redessinee a chaque rafraichissement des donnees, sans rien oublier.
const ui = {
    query: '',          // texte cherche
    tab: null,          // onglet dont on veut les mots, null pour tous
    open: new Set()     // themes deplies
};

/** Texte ramene a ses lettres : minuscules, sans accents ni ligatures. */
function fold(text) {
    return String(text)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\u0153/g, 'oe')
        .replace(/\u00e6/g, 'ae')
        .replace(/\u00f8/g, 'o')
        .replace(/[\u2019']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Adresse d'un article, ecrite comme Wikipedia l'ecrit elle-meme : les espaces
 * en tirets bas, l'apostrophe encodee, les deux-points, la barre oblique et la
 * virgule laisses tels quels. L'hote est fixe et le titre passe par
 * encodeURIComponent : rien de ce que contient le catalogue ne peut mener
 * ailleurs que sur Wikipedia. Rend null pour un titre que l'on ne peut pas
 * ecrire dans une adresse.
 */
function articleUrl(lang, title) {
    let path = null;
    try {
        path = encodeURIComponent(String(title).replace(/ /g, '_'));
    } catch {
        return null;
    }
    path = path
        .replace(/%3A/g, ':')
        .replace(/%2F/g, '/')
        .replace(/%2C/g, ',')
        .replace(/'/g, '%27');
    return `https://${lang === 'fr' ? 'fr' : 'en'}.wikipedia.org/wiki/${path}`;
}

/**
 * Le nom d'une entree, qui est aussi son lien : vers l'article dans la langue
 * de la page, ou dans l'autre langue si celui-ci manque, ce qu'une petite
 * marque signale alors. Sans article lisible, le nom reste un simple texte.
 */
function nameLink(ctx, item, name) {
    const { t, h } = ctx;
    const order = ctx.lang === 'fr' ? ['fr', 'en'] : ['en', 'fr'];
    for (const lang of order) {
        const title = lang === 'fr' ? item.wfr : item.wen;
        const href = typeof title === 'string' && title !== '' ? articleUrl(lang, title) : null;
        if (href) {
            const link = ctx.outLink(href, name, t(lang === 'fr' ? 'le.linkFr' : 'le.linkEn'));
            link.className = 'le-link';
            link.setAttribute('hreflang', lang);
            if (lang !== ctx.lang) {
                link.appendChild(h('span', { class: 'le-other' }, ` (${lang.toUpperCase()})`));
            }
            return link;
        }
    }
    return name;
}

/** Une entree : son nom, qui mene a son article, et sa ligne d'explication. */
function entry(ctx, item) {
    const { h } = ctx;
    const fr = ctx.lang === 'fr';
    const name = (fr ? item.fr : item.en) || item.en || item.fr;
    const gloss = fr ? item.gfr : item.gen;
    return h('div', { class: 'le-item' },
        h('dt', { class: 'le-name' }, nameLink(ctx, item, name)),
        gloss ? h('dd', { class: 'le-more' }, h('span', { class: 'le-gloss' }, gloss)) : null);
}

/** Ce sur quoi porte la recherche : les deux noms, l'explication, les titres. */
function haystack(ctx, item) {
    if (!item.hay) {
        item.hay = {};
    }
    if (!item.hay[ctx.lang]) {
        const fr = ctx.lang === 'fr';
        item.hay[ctx.lang] = fold([item.fr, item.en, fr ? item.gfr : item.gen, item.wfr, item.wen]
            .filter(Boolean).join(' '));
    }
    return item.hay[ctx.lang];
}

export async function render(root, ctx) {
    const { t, h, fmt } = ctx;
    let data = null;
    try {
        data = await ctx.catalog('learn');
    } catch (error) {
        console.error(error);
    }
    // Une entree abimee du catalogue ne fait pas tomber les autres.
    const sound = (items) => (Array.isArray(items) ? items.filter((item) => item && typeof item === 'object') : []);
    const sections = (data && Array.isArray(data.sections) ? data.sections : [])
        .filter((one) => one && typeof one === 'object')
        .map((one) => ({ ...one, items: sound(one.items) }))
        .filter((one) => one.items.length > 0);
    if (sections.length === 0) {
        root.appendChild(ctx.card(t('le.title'), ctx.empty(t('le.missing'))));
        return;
    }
    const fr = ctx.lang === 'fr';
    const total = sections.reduce((sum, one) => sum + one.items.length, 0);
    // Onglets qui ont des mots, et qui sont montres dans la barre.
    const shown = (ctx.app && ctx.app.modules) || {};
    const tabs = TABS.filter((id) => (id !== 'apod' || shown.apod !== false) &&
        sections.some((one) => Array.isArray(one.tabs) && one.tabs.includes(id)));
    if (ui.tab && !tabs.includes(ui.tab)) {
        ui.tab = null;
    }

    /** "Aucune entree", "1 entree" ou "12 entrees". */
    const howMany = (n) => {
        if (n === 0) {
            return t('le.countNone');
        }
        return n === 1 ? t('le.countOne') : t('le.count', { n: fmt.int(n) });
    };
    const count = h('p', { class: 'le-count', role: 'status' });
    let typing = 0;
    const chips = h('div', { class: 'le-chips', role: 'group', 'aria-labelledby': 'le-chips-label' });
    const list = h('div', { class: 'le-sections' });

    /** Un theme : un bloc qui se deplie, avec ses entrees. */
    const sectionNode = (section, items, forced) => {
        const node = h('details', {
            class: ['card', 'le-section', section.kind === 'list' ? 'le-compact' : null],
            data: { id: section.id },
            open: forced || ui.open.has(section.id)
        },
        h('summary', { class: 'le-summary', data: { key: `le-${section.id}` } },
            h('h2', { class: 'le-heading' }, fr ? section.fr : section.en),
            h('span', { class: 'le-size' }, howMany(items.length)),
            h('span', { class: 'le-intro' }, fr ? section.ifr : section.ien)),
        h('dl', { class: 'le-list' }, items.map((item) => entry(ctx, item))));
        // Un theme deplie pendant une recherche l'est par elle : ce choix-la
        // n'est pas retenu.
        node.addEventListener('toggle', () => {
            if (forced) {
                return;
            }
            if (node.open) {
                ui.open.add(section.id);
            } else {
                ui.open.delete(section.id);
            }
        });
        return node;
    };

    const paint = () => {
        const words = fold(ui.query).split(' ').filter(Boolean);
        const searching = words.length > 0;
        const kept = [];
        let found = 0;
        for (const section of sections) {
            if (ui.tab && !(Array.isArray(section.tabs) && section.tabs.includes(ui.tab))) {
                continue;
            }
            const items = searching
                ? section.items.filter((item) => words.every((word) => haystack(ctx, item).includes(word)))
                : section.items;
            if (items.length === 0) {
                continue;
            }
            found += items.length;
            kept.push({ section, items });
        }
        // Une recherche deplie les themes qu'elle garde, tant qu'elle reste
        // precise : une seule lettre retient presque tout le catalogue, et le
        // deplier en entier figerait un telephone lent a chaque frappe.
        const forced = searching && found <= UNFOLD_MAX;
        const blocks = kept.map((one) => sectionNode(one.section, one.items, forced));
        ctx.fill(list, blocks.length > 0 ? blocks : ctx.empty(t('le.none')));
        // Le compte est annonce par les lecteurs d'ecran : il n'est reecrit que
        // s'il change.
        const text = howMany(found);
        if (count.textContent !== text) {
            count.textContent = text;
        }
    };

    const paintChips = () => {
        const chip = (id, label) => h('button', {
            type: 'button',
            class: 'le-chip',
            data: { key: `le-tab-${id || 'all'}` },
            'aria-pressed': ui.tab === id ? 'true' : 'false',
            on: {
                click: () => {
                    ui.tab = id;
                    paintChips();
                    paint();
                }
            }
        }, label);
        ctx.fill(chips, chip(null, t('le.all')), tabs.map((id) => chip(id, t(`tab.${id}`))));
    };

    const input = h('input', {
        type: 'search',
        id: 'le-search',
        class: 'le-input',
        data: { key: 'le-search' },
        placeholder: t('le.searchHint'),
        autocomplete: 'off',
        spellcheck: 'false',
        enterkeyhint: 'search',
        on: {
            // La liste attend la fin de la frappe : un mot tape d'un trait ne
            // la refait qu'une fois.
            input: () => {
                ui.query = input.value;
                window.clearTimeout(typing);
                typing = window.setTimeout(() => {
                    if (list.isConnected) {
                        paint();
                    }
                }, TYPING_MS);
            },
            keydown: (event) => {
                if (event.key === 'Enter') {
                    window.clearTimeout(typing);
                    paint();
                }
            }
        }
    });
    input.value = ui.query;

    const portals = sound(data.portals);
    const checked = typeof data.checked === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.checked)
        ? t('le.checked', { date: fmt.date(new Date(`${data.checked}T12:00:00Z`), 'UTC') })
        : null;

    root.appendChild(ctx.card(t('le.title'),
        h('p', { class: 'le-lead' }, t('le.lead', { n: fmt.int(total), themes: fmt.int(sections.length) }),
            checked ? ` ${checked}` : null),
        h('div', { class: 'le-tools' },
            h('div', { class: 'le-field' },
                h('label', { class: 'le-label', for: 'le-search' }, t('le.search')),
                input),
            count),
        h('p', { class: 'le-chips-label', id: 'le-chips-label' }, t('le.tabs')),
        chips,
        portals.length > 0 ? h('h3', { class: 'le-sub' }, t('le.portals')) : null,
        portals.length > 0 ? h('dl', { class: 'le-portals' }, portals.map((item) => entry(ctx, item))) : null));
    root.appendChild(list);
    paintChips();
    paint();
}
