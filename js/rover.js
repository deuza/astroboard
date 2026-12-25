// =============================================================================
// Astro Board - dernieres photos de Mars
//
// Les photos les plus recentes du robot Perseverance, choisies et copiees par
// le script de collecte : une grande, et les autres en vignettes. Chacune se
// voit en plein ecran, ou l'on passe de l'une a l'autre.
//
// Les textes sont dans js/tab-planets.js, les styles dans css/tab-planets.css.
// =============================================================================

import { openPhotos, photoButton } from './lightbox.js?v=1.0.0-12';

// Photo choisie, gardee d'un affichage a l'autre.
let chosen = null;

// Au-dela de sept jours sans photo nouvelle, le bloc est signale perime.
const STALE_S = 604800;

/** Bloc de l'onglet Planetes. */
export function roverCard(ctx, feed) {
    const { t, h, fmt, tz } = ctx;
    const photos = (feed.state === 'ok' && Array.isArray(feed.data.photos) ? feed.data.photos : [])
        .filter((one) => typeof one.file === 'string' && Number.isFinite(one.t));
    if (photos.length === 0) {
        return ctx.card(t('pl.rover.title'), ctx.empty(t('feed.missing')));
    }
    // L'age affiche est celui de la derniere photo, pas celui de sa copie ici.
    const title = [t('pl.rover.title'), ctx.badge({ fetched: Math.max(...photos.map((one) => one.t)), staleAfter: STALE_S })];
    const srcOf = (photo) => ctx.fileUrl('mars', photo.file);
    const altOf = (photo) => t('pl.rover.alt', {
        date: fmt.dateTime(photo.t, tz), camera: ctx.has(`pl.rover.${photo.kind}`) ? t(`pl.rover.${photo.kind}`) : ''
    });
    /** Legende : quand, a quelle heure de Mars, avec quelle camera. */
    const legendOf = (photo) => [
        h('strong', null, fmt.dateTime(photo.t, tz)),
        [
            '',
            photo.clock ? t('pl.rover.clock', { clock: marsClock(photo.clock, ctx.lang), sol: fmt.int(photo.sol) }) : t('pl.rover.sol', { sol: fmt.int(photo.sol) }),
            ctx.has(`pl.rover.${photo.kind}`) ? t(`pl.rover.${photo.kind}`) : null
        ].filter((one) => one !== null && one !== undefined).join(' · ')
    ];

    let index = Math.max(0, photos.findIndex((one) => one.id === chosen));
    const frame = h('div', { class: 'rv-main' });
    const legend = h('p', { class: 'rv-legend' });
    const thumbs = photos.map((photo, i) => h('button', {
        type: 'button', class: 'rv-thumb', 'aria-label': altOf(photo), data: { key: `rv-${i}` },
        on: { click: () => show(i) }
    }, h('span', { class: 'photo' }, h('img', {
        src: ctx.fileUrl('mars', photo.thumb || photo.file), alt: '', loading: 'lazy',
        // Vignette absente du serveur : un cadre vide, pas une image cassee.
        on: { error: (event) => { event.currentTarget.hidden = true; } }
    }))));

    function show(next) {
        index = next;
        chosen = photos[index].id;
        const photo = photos[index];
        ctx.fill(frame, photoButton({ src: srcOf(photo), alt: altOf(photo), class: 'rv-photo', loading: 'lazy' }, 'rv-main', () => openPhotos(
            photos.map((one) => ({ src: srcOf(one), alt: altOf(one), caption: legendOf(one) })),
            {
                label: t('pl.rover.title'),
                start: index,
                onLeave: (last) => {
                    show(last);
                    // Rubrique redessinee entre-temps : ce bloc n'y est plus.
                    if (!frame.isConnected) {
                        ctx.rerender();
                    }
                }
            }
        )));
        ctx.fill(legend, legendOf(photo));
        thumbs.forEach((node, i) => node.setAttribute('aria-pressed', i === index ? 'true' : 'false'));
    }

    show(index);
    const card = ctx.card(title,
        h('div', { class: 'rv' },
            h('div', { class: 'rv-view' }, frame, legend),
            h('div', { class: 'rv-side' },
                h('p', null, t('pl.rover.what', { date: fmt.date(new Date('2021-02-18T12:00:00Z'), 'UTC') })),
                photos.length > 1
                    ? h('div', { class: 'rv-thumbs', role: 'group', 'aria-label': t('pl.rover.others') }, thumbs)
                    : null,
                h('p', { class: 'note' }, t('pl.rover.note')))));
    card.classList.add('stale-owner');
    return card;
}

/** Heure de Mars "HH:MM", sur 12 heures en anglais. */
function marsClock(clock, lang) {
    const [hour, minute] = String(clock).split(':');
    return lang === 'en' ? `${hour % 12 || 12}:${minute}\u00a0${hour < 12 ? 'AM' : 'PM'}` : clock;
}
