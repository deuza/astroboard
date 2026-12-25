// =============================================================================
// Astro Board - rubrique "APOD"
//
// L'image d'astronomie du jour, choisie et expliquee par la NASA (Astronomy
// Picture of the Day). Le script de collecte la copie sur votre serveur avec
// son texte, deja debarrasse de tout HTML : la page l'affiche telle quelle et
// ne contacte jamais la NASA. Une image se voit en plein ecran ; un jour de
// video, son image fixe est montree, et un lien mene a la video.
// =============================================================================

import { openPhotos, photoButton } from './lightbox.js?v=1.0.0-12';

export const css = 'css/tab-apod.css';

export const strings = {
    fr: {
        'ap.title': 'L’image du jour',
        'ap.about': 'APOD, pour Astronomy Picture of the Day : chaque jour depuis 1995, la NASA choisit une image du ciel, expliquée par des astronomes.',
        'ap.credit': 'Crédit : {name}',
        'ap.english': 'Titre et explication sont en anglais.',
        'ap.video': 'Cette fois, c’est une vidéo : l’image en est extraite.',
        'ap.videoOnly': 'Cette fois, c’est une vidéo : elle se regarde sur sa page d’origine.',
        'ap.watch': 'Voir la vidéo sur sa page d’origine',
        'ap.page': 'Voir la page d’origine, avec tous ses liens',
        'ap.newTab': 'S’ouvre dans un nouvel onglet',
        'ap.noImage': 'Cette fois, pas d’image à montrer ici : voyez la page d’origine.',
        'ap.label': 'Image d’astronomie du jour : {title}'
    },
    en: {
        'ap.title': 'Picture of the day',
        'ap.about': 'APOD stands for Astronomy Picture of the Day: every day since 1995, NASA has picked an image of the sky, explained by astronomers.',
        'ap.credit': 'Credit: {name}',
        'ap.english': '',
        'ap.video': 'This time it is a video: the picture is taken from it.',
        'ap.videoOnly': 'This time it is a video: watch it on its original page.',
        'ap.watch': 'Watch the video on its original page',
        'ap.page': 'See the original page, with all its links',
        'ap.newTab': 'Opens in a new tab',
        'ap.noImage': 'This time there is no picture to show here: see the original page.',
        'ap.label': 'Astronomy picture of the day: {title}'
    }
};

/** Adresse de la page de la NASA, ou null : rien d'autre n'est jamais ouvert. */
function pageOf(data) {
    return typeof data.page === 'string' && /^https:\/\/(science|apod)\.nasa\.gov\//.test(data.page) ? data.page : null;
}

/** La photo, a toucher pour la voir en plein ecran. */
function picture(ctx, data) {
    const { t, h } = ctx;
    const src = ctx.fileUrl('apod', data.file, data.image_fetched);
    const alt = String(data.alt || data.title);
    return photoButton({ src, alt, lang: 'en', class: 'ap-image' }, 'apod', () => openPhotos([{
        src,
        alt,
        lang: 'en',
        caption: [
            h('strong', { lang: 'en' }, data.title),
            data.credit ? ['\u00a0- ', t('ap.credit', { name: data.credit })] : null
        ]
    }], { label: t('ap.label', { title: data.title }) }));
}

function pictureCard(ctx, feed) {
    const { t, h, fmt } = ctx;
    const data = feed.data;
    if (feed.state !== 'ok' || typeof data.title !== 'string' || typeof data.date !== 'string') {
        return ctx.card(t('ap.title'), ctx.empty(t('feed.missing')));
    }
    // L'age affiche est celui de la publication, vers 5 h UTC. Une image par
    // jour : au-dela de deux jours, il en manque une.
    const heading = [t('ap.title'), ctx.badge({ fetched: Date.parse(`${data.date}T05:00:00Z`) / 1000, staleAfter: 172800 })];
    const page = pageOf(data);
    const video = data.media === 'video';
    const shown = typeof data.file === 'string';
    // Le texte de la NASA est en anglais dans les deux langues de la page : les
    // lecteurs d'ecran doivent le savoir.
    const text = typeof data.text === 'string' ? data.text.split('\n').filter(Boolean) : [];
    const card = ctx.card(heading,
        h('div', { class: ['ap', shown ? null : 'is-bare'] },
            shown ? h('div', { class: 'ap-picture' }, picture(ctx, data)) : null,
            h('div', { class: 'ap-words' },
                h('p', { class: 'ap-date' }, fmt.date(new Date(`${data.date}T12:00:00Z`), 'UTC')),
                h('h3', { class: 'ap-name', lang: 'en' }, data.title),
                video && shown ? h('p', null, t('ap.video')) : null,
                shown || !page ? null : h('p', null, t(video ? 'ap.videoOnly' : 'ap.noImage')),
                video && page ? h('p', { class: 'ap-link' }, ctx.outLink(page, t('ap.watch'), t('ap.newTab'))) : null,
                h('div', { class: 'ap-text', lang: 'en' }, text.map((one) => h('p', null, one))),
                data.credit ? h('p', { class: 'ap-credit' }, t('ap.credit', { name: data.credit })) : null,
                page && !video ? h('p', { class: 'ap-link' }, ctx.outLink(page, t('ap.page'), t('ap.newTab'))) : null,
                h('p', { class: 'note' }, [t('ap.about'), t('ap.english')].filter(Boolean).join(' ')))));
    card.classList.add('stale-owner');
    return card;
}

export async function render(root, ctx) {
    const feed = await ctx.feed('apod');
    // Source eteinte dans la conf pendant que la page etait ouverte : la barre
    // garde ce bouton jusqu'au prochain rafraichissement.
    root.appendChild(feed.state === 'off'
        ? ctx.card(null, ctx.empty(ctx.t('feed.allOff')))
        : ctx.safe(() => pictureCard(ctx, feed)));
}
