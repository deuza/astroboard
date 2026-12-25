// =============================================================================
// Astro Board - plein ecran
//
// Une fenetre qui couvre toute la page, avec une croix en haut a droite. C'est
// l'element <dialog> du navigateur : il retient le clavier, se ferme avec la
// touche Echap et cache le reste de la page aux lecteurs d'ecran. Elle est
// posee hors de la rubrique : le rafraichissement des donnees, toutes les cinq
// minutes, ne la referme donc pas.
//
//   openLightbox()  la fenetre seule : la rubrique y met ce qu'elle veut
//   closeLightbox() ferme celle qui est ouverte, s'il y en a une
//   openPhotos()    une photo, ou plusieurs que l'on fait defiler
//   openCopy()      la copie agrandie d'un dessin ou d'un cadre de la page
//   expandButton()  dans la page, le bouton rond "Plein ecran"
//   zoomButton()    dans la page, une image qui est elle-meme ce bouton
//   photoButton()   la meme chose, pour une simple photo
//   zoomable()      dans la page, un dessin que l'on peut voir en grand
//   roundButton()   un bouton rond quelconque, au meme dessin que la croix
// =============================================================================

import { h, s, fill } from './dom.js?v=1.0.0-12';
import { t } from './i18n.js?v=1.0.0-12';

let opened = null;
// Instant de la derniere fermeture d'une fenetre.
let closedAt = -Infinity;

/**
 * Vrai pour un appui qui ne doit rien ouvrir : le second clic d'un double clic,
 * ou un appui arrive juste apres la fermeture d'une fenetre. Le premier clic
 * d'un double clic referme le plein ecran, et le second tombe sur la page
 * revenue dessous : sans cela il le rouvrirait aussitot. Certains navigateurs
 * annoncent le second toucher d'un double toucher comme un appui simple.
 */
function strayClick(event) {
    // Un appui au clavier (detail nul) n'est jamais le second d'un double clic.
    return event.detail > 1 || (event.detail > 0 && performance.now() - closedAt < 400);
}

// Ce second appui tombe sur la page : il n'y selectionne pas non plus le mot
// qui se trouve dessous.
document.addEventListener('mousedown', (event) => {
    if (event.detail > 1 && performance.now() - closedAt < 400) {
        event.preventDefault();
    }
}, true);

/** Petit dessin d'un bouton, trace dans un carre de 24 unites. */
function sign(d) {
    return s('svg', { viewBox: '0 0 24 24', width: 24, height: 24, class: 'box-sign', 'aria-hidden': 'true' }, s('path', { d }));
}

const CROSS = 'M5 5L19 19M19 5L5 19';
const EXPAND = 'M14 4H20V10M20 4L13 11M10 20H4V14M4 20L11 13';
const BACK = 'M15 5L8 12L15 19';
const FORWARD = 'M9 5L16 12L9 19';

/**
 * Bouton rond qui ne porte qu'un dessin : son nom est donne a part. Sans
 * handler, c'est a qui le pose d'ecouter ses appuis.
 */
export function roundButton(cls, label, d, handler = null) {
    return h('button', {
        type: 'button', class: ['box-button', cls], 'aria-label': label, title: label,
        on: handler ? { click: handler } : null
    }, sign(d));
}

/**
 * Bouton "Plein ecran", a poser dans le coin d'une image. key l'identifie d'un
 * affichage a l'autre : il en faut une par bouton quand une rubrique en montre
 * plusieurs.
 */
export function expandButton(handler, key = 'box-expand') {
    const button = roundButton('box-expand', t('box.open'), EXPAND, handler);
    button.dataset.key = key;
    return button;
}

/**
 * Ouvre la fenetre.
 *   label    ce qu'elle montre, lu par les lecteurs d'ecran
 *   content  ce qu'il faut y mettre
 *   cls      classe de plus sur la fenetre
 *   opener   bouton qui aura le focus a la fermeture, quand la fenetre s'ouvre
 *            aussi en touchant une image qui n'en est pas un
 *   onClose  appele apres la fermeture
 * Rend { box, close }, ou null dans un navigateur sans <dialog>, trop ancien
 * pour la page. Une seule fenetre est ouverte a la fois.
 */
export function openLightbox({ label, content, cls = null, opener = null, onClose = null }) {
    if (typeof window.HTMLDialogElement !== 'function') {
        return null;
    }
    closeLightbox();
    if (opener) {
        opener.focus({ preventScroll: true });
    }
    const from = document.activeElement;
    const key = from && from.dataset ? from.dataset.key : null;
    const cross = roundButton('box-close', t('box.close'), CROSS, () => cross.closest('dialog').close());
    // Le clavier part de la croix, puis passe au contenu.
    cross.setAttribute('autofocus', '');
    const box = h('dialog', { class: ['box', cls], 'aria-label': label }, cross, content);
    // L'instant de la fermeture est note des qu'elle est demandee, par la croix
    // ou par un appui : l'evenement "close" n'arrive qu'un peu plus tard, et
    // le second clic d'un double clic peut le devancer. La touche Echap ferme
    // sans passer par ici : aucun second clic ne la suit.
    const shut = box.close.bind(box);
    box.close = () => {
        closedAt = performance.now();
        shut();
    };
    box.addEventListener('close', () => {
        box.remove();
        if (opened === box) {
            opened = null;
            document.documentElement.classList.remove('has-box');
        }
        // Le navigateur rend le focus a la commande qui avait ouvert la
        // fenetre. Si la rubrique a ete redessinee entre-temps, c'est sa
        // remplacante qui le recoit.
        if (key && !from.isConnected) {
            const again = document.querySelector(`#panel [data-key="${window.CSS.escape(key)}"]`);
            if (again) {
                again.focus({ preventScroll: true });
            }
        }
        if (onClose) {
            onClose();
        }
    });
    document.body.appendChild(box);
    document.documentElement.classList.add('has-box');
    opened = box;
    box.showModal();
    return { box, close: () => box.close() };
}

/** Ferme la fenetre ouverte, s'il y en a une. */
export function closeLightbox() {
    if (opened) {
        opened.close();
    }
}

/**
 * Montre des photos en plein ecran. photos : [{ src, alt, lang, caption }], lang
 * etant la langue du texte de remplacement si ce n'est pas celle de la page, et
 * caption le texte ou les noeuds de la legende. A partir de deux photos, deux
 * boutons et les fleches du clavier passent de l'une a l'autre. onLeave recoit
 * le rang de la derniere photo vue.
 */
export function openPhotos(photos, { label, start = 0, onLeave = null }) {
    // La photo prend toute la place permise par ses proportions, lues une fois
    // l'image recue : autour, le fond noir reste libre. Tant qu'elle n'est pas
    // la, l'ancienne est assombrie : elle ne va plus avec la legende.
    const image = h('img', {
        class: 'box-image', alt: '',
        on: {
            load: () => {
                image.parentNode.style.setProperty('--ratio', String(image.naturalWidth / image.naturalHeight));
                settle(true);
            },
            error: () => settle(false)
        }
    });
    const missing = h('p', { class: 'box-missing', role: 'status', hidden: true }, t('box.missing'));
    const caption = h('figcaption', { class: 'box-caption' });
    const count = h('span', { class: 'box-count', role: 'status' });
    const several = photos.length > 1;
    let index = start;

    /** Image arrivee, ou introuvable : un message, pas une image cassee. */
    function settle(ok) {
        image.classList.remove('is-late');
        image.hidden = !ok;
        missing.hidden = ok;
    }

    function show(next) {
        index = (next + photos.length) % photos.length;
        const photo = photos[index];
        image.classList.add('is-late');
        image.setAttribute('src', photo.src);
        image.setAttribute('alt', photo.alt || '');
        if (photo.lang) {
            image.setAttribute('lang', photo.lang);
        }
        fill(caption, photo.caption);
        count.textContent = t('box.count', { n: index + 1, total: photos.length });
    }

    const figure = h('figure', { class: 'box-figure' },
        h('div', { class: 'box-frame' }, h('span', { class: 'photo box-photo' }, image), missing),
        caption);
    // Le second clic d'un double clic qui ouvre la photo peut tomber sur une
    // fleche, qui vient d'apparaitre sous la souris : il ne compte pas.
    const since = performance.now();
    const turn = (step) => (event) => {
        if (event.detail < 2 || performance.now() - since > 600) {
            show(index + step);
        }
    };
    const opening = openLightbox({
        label,
        cls: 'box-photos',
        content: [
            figure,
            several ? h('div', { class: 'box-steps' },
                roundButton('box-back', t('box.back'), BACK, turn(-1)),
                count,
                roundButton('box-forward', t('box.forward'), FORWARD, turn(1))) : null
        ],
        onClose: () => {
            if (onLeave) {
                onLeave(index);
            }
        }
    });
    if (!opening) {
        return;
    }
    const { box } = opening;
    if (several) {
        box.addEventListener('keydown', (event) => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
            // Alt et une fleche : c'est l'historique du navigateur.
            if (step && !event.altKey && !event.ctrlKey && !event.metaKey) {
                event.preventDefault();
                show(index + step);
            }
        });
    }
    // Toucher le fond noir, a cote de la photo, referme aussi la fenetre. Le
    // second clic d'un double clic, celui qui vient de l'ouvrir, ne compte pas,
    // ni le second toucher d'un double toucher.
    figure.addEventListener('click', (event) => {
        if (event.detail < 2 && performance.now() - since > 400
            && (event.target.classList.contains('box-frame') || event.target === figure)) {
            box.close();
        }
    });
    show(start);
}

// Attributs qui designent d'autres elements par leur identifiant.
const ID_LISTS = ['aria-labelledby', 'aria-describedby', 'aria-controls', 'for'];

/**
 * Copie d'un morceau de la page. Deux elements d'un document ne portent pas le
 * meme identifiant : ceux de la copie sont renommes, avec tout ce qui les
 * designe dans la copie. Les styles poses par le code sont repris un a un et un
 * <canvas> en 2D retrouve l'image de son modele : la copie du navigateur ne
 * garde pas toujours les premiers, et jamais la seconde.
 */
function copyOf(source) {
    const copy = source.cloneNode(true);
    const from = [source, ...source.querySelectorAll('*')];
    const to = [copy, ...copy.querySelectorAll('*')];
    const names = new Map();
    to.forEach((node, i) => {
        const model = from[i];
        if (model.style && model.style.cssText) {
            node.style.cssText = model.style.cssText;
        }
        if (model instanceof window.HTMLCanvasElement && model.width > 0 && model.height > 0) {
            node.getContext('2d').drawImage(model, 0, 0);
        }
        if (node.id) {
            names.set(node.id, `${node.id}-copy`);
            node.id = names.get(node.id);
        }
    });
    if (names.size === 0) {
        return copy;
    }
    const renamed = (id) => names.get(id) || id;
    // url(#nom), avec ou sans guillemets autour du nom.
    const urls = (value) => value.replace(/url\((["']?)#([^)"']+)\1\)/g, (all, quote, id) => `url(${quote}#${renamed(id)}${quote})`);
    for (const node of to) {
        for (const attr of [...node.attributes]) {
            const value = attr.value;
            let next = value;
            if (attr.name === 'id') {
                continue;
            }
            if (attr.name === 'style') {
                if (value.includes('url(')) {
                    node.style.cssText = urls(node.style.cssText);
                }
                continue;
            }
            if (ID_LISTS.includes(attr.name)) {
                next = value.split(/\s+/).map(renamed).join(' ');
            } else if (attr.localName === 'href' && value.startsWith('#')) {
                next = `#${renamed(value.slice(1))}`;
            } else if (value.includes('url(')) {
                next = urls(value);
            }
            if (next !== value) {
                attr.value = next;
            }
        }
    }
    return copy;
}

/**
 * Montre en plein ecran la copie d'un dessin ou d'un cadre de la page, entier
 * et aussi grand que la fenetre le permet. C'est une image : prise a
 * l'ouverture, elle ne repond a rien et ne bouge plus, meme si son modele est
 * redessine entre-temps. Elle n'est refaite que si la fenetre change de taille,
 * et le dessin avec elle : un telephone que l'on couche, par exemple. Un appui
 * n'importe ou la referme.
 *   label    ce qu'elle montre, lu par les lecteurs d'ecran
 *   caption  texte ou noeuds de la legende, facultatif
 *   opener   bouton qui retrouvera le focus a la fermeture
 *   dark     vrai pour le fond noir des photos, au lieu de celui des cartes
 *   model    fonction qui rend le dessin du moment, ou null s'il n'existe
 *            plus : celui qui a remplace la source si la rubrique a ete
 *            redessinee. A defaut, la source tant qu'elle est dans la page.
 *   onClose  appele apres la fermeture
 *   every    pour un dessin qui bouge tout seul : la copie est refaite toutes
 *            les "every" millisecondes d'apres model(), et garde son dernier
 *            etat quand model() rend null
 */
export function openCopy(source, {
    label, caption = null, opener = null, dark = false, model = null, every = 0, onClose = null
}) {
    let real = source.getBoundingClientRect();
    if (real.width < 1 || real.height < 1) {
        return;
    }
    const current = model || (() => (source.isConnected ? source : null));
    // La copie garde la taille de son modele, donc sa mise en page au pixel
    // pres ; elle est ensuite grossie d'un bloc, textes compris. Elle est
    // inerte : ni le clavier ni la souris n'y trouvent rien.
    const sheet = h('div', {
        class: 'box-sheet', inert: true, 'aria-hidden': 'true',
        style: { width: `${real.width}px`, height: `${real.height}px` }
    }, copyOf(source));
    const stage = h('div', { class: 'box-stage' }, sheet);
    const figure = h('figure', { class: 'box-figure' },
        stage,
        caption ? h('figcaption', { class: 'box-caption' }, caption) : null);
    let cross = null;
    const fit = () => {
        // Au pixel pres : la place mesuree n'est pas toujours un nombre entier.
        const room = stage.getBoundingClientRect();
        // La croix occupe un coin de la scene. Le dessin se range sous elle ou
        // a cote d'elle : la ou il sera le plus grand.
        const mark = cross ? cross.getBoundingClientRect() : null;
        const above = mark ? Math.max(0, mark.bottom + 6 - room.top) : 0;
        const beside = mark ? Math.max(0, room.right - mark.left + 6) : 0;
        const under = { top: above, width: room.width, height: room.height - above };
        const aside = { top: 0, width: room.width - beside, height: room.height };
        const size = (place) => Math.min(place.width / real.width, place.height / real.height);
        const place = size(aside) > size(under) ? aside : under;
        const scale = size(place);
        if (scale > 0) {
            const x = (place.width - real.width * scale) / 2;
            const y = place.top + (place.height - real.height * scale) / 2;
            sheet.style.setProperty('transform', `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${scale.toFixed(5)})`);
        }
    };
    let opening = null;
    /** Une image qui n'arrive pas : la page le dit a sa place, la copie se referme. */
    const watch = () => {
        for (const image of sheet.querySelectorAll('img')) {
            image.addEventListener('error', () => opening && opening.close());
        }
    };
    let copied = source;
    /** Refait la copie d'apres le dessin du moment. Faux s'il n'existe plus. */
    const redo = () => {
        const node = current();
        const size = node ? node.getBoundingClientRect() : null;
        if (!size || size.width < 1 || size.height < 1) {
            return false;
        }
        real = size;
        copied = node;
        sheet.style.setProperty('width', `${real.width}px`);
        sheet.style.setProperty('height', `${real.height}px`);
        fill(sheet, copyOf(node));
        watch();
        return true;
    };
    // La fenetre change de taille : la page se remet en place derriere, et le
    // dessin n'a plus forcement la meme forme. La copie le suit, deux images
    // plus tard : certains dessins ne se refont eux-memes qu'a l'image
    // suivante, et la copie serait faite d'apres l'ancien trace.
    let later = 0;
    const follow = typeof window.ResizeObserver === 'function' ? new window.ResizeObserver(() => {
        fit();
        window.cancelAnimationFrame(later);
        later = window.requestAnimationFrame(() => {
            later = window.requestAnimationFrame(() => {
                const node = current();
                const size = node ? node.getBoundingClientRect() : null;
                if (size && (node !== copied
                    || Math.abs(size.width - real.width) > 0.5 || Math.abs(size.height - real.height) > 0.5)) {
                    redo();
                    fit();
                }
            });
        });
    }) : null;
    let timer = null;
    opening = openLightbox({
        label,
        cls: dark ? 'box-copy box-dark' : 'box-copy',
        content: figure,
        opener,
        onClose: () => {
            if (follow) {
                follow.disconnect();
            }
            window.cancelAnimationFrame(later);
            window.clearInterval(timer);
            if (onClose) {
                onClose();
            }
        }
    });
    if (!opening) {
        return;
    }
    cross = opening.box.querySelector('.box-close');
    watch();
    fit();
    if (follow) {
        follow.observe(stage);
    }
    if (every > 0) {
        timer = window.setInterval(() => {
            if (redo()) {
                fit();
            }
        }, every);
    }
    // Le second clic d'un double clic, celui qui vient d'ouvrir la fenetre, ne
    // la referme pas : ni le second toucher d'un double toucher, que certains
    // navigateurs annoncent comme un appui simple. La legende se laisse
    // selectionner.
    const since = performance.now();
    figure.addEventListener('click', (event) => {
        if (event.detail < 2 && performance.now() - since > 400 && !event.target.closest('.box-caption')) {
            opening.close();
        }
    });
}

/**
 * Image de la page qui s'ouvre en plein ecran quand on la touche. label : ce
 * qu'elle montre, lu par les lecteurs d'ecran, dans la langue lang si ce n'est
 * pas celle de la page ; key : ce qui l'identifie d'un affichage a l'autre.
 */
export function zoomButton({ label, lang = null, key, handler }, ...children) {
    return h('button', {
        type: 'button', class: 'photo-button', data: { key }, title: t('box.open'),
        on: {
            click: (event) => {
                if (!strayClick(event)) {
                    handler(event);
                }
            }
        }
    },
    h('span', { class: 'sr-only', lang }, `${label.replace(/[\s.]+$/, '')}. `),
    h('span', { 'aria-hidden': 'true' }, children),
    h('span', { class: 'sr-only' }, t('box.open')),
    h('span', { class: 'box-button box-expand', 'aria-hidden': 'true' }, sign(EXPAND)));
}

/**
 * Le meme bouton, autour d'une photo dont voici les attributs (lang : langue de
 * son texte de remplacement). Si elle manque sur le serveur, un message prend sa
 * place.
 */
export function photoButton({ alt, lang = null, ...attrs }, key, handler) {
    const button = zoomButton({ label: alt, lang, key, handler }, h('span', { class: 'photo' }, h('img', {
        ...attrs,
        alt: '',
        on: { error: () => button.replaceWith(h('p', { class: 'empty' }, t('box.missing'))) }
    })));
    return button;
}

/**
 * Dessin ou cadre de la page que l'on peut voir en plein ecran. Un bouton rond
 * apparait dans son coin au survol et au clavier ; un appui n'importe ou sur le
 * dessin l'ouvre aussi. Rend ce qu'il faut poser dans la page a sa place.
 *   key    ce qui identifie le bouton d'un affichage a l'autre
 *   title  titre ecrit sous la copie agrandie
 *   name   nom du bouton, quand deux dessins de la rubrique ont le meme
 *          titre ; a defaut, le titre
 *   note   texte qui le suit, ou fonction qui le rend a chaque ouverture
 *   label  ce que montre le dessin, pour les lecteurs d'ecran ; a defaut, la
 *          description qu'il porte deja, puis le titre
 *   busy   vrai si le dessin repond deja aux appuis : seul le bouton ouvre
 *   photo  vrai pour un cadre qui montre une photo : son bouton reste visible,
 *          comme sur les autres photos, et sa copie s'ouvre sur fond noir
 *   live   pour un dessin qui bouge tout seul : la copie est refaite toutes les
 *          "live" millisecondes
 *   cls    classe de plus sur le cadre, pour sa place dans la page
 */
export function zoomable(node, key, {
    title, name = null, note = null, label = null, busy = false, photo = false, live = 0, cls = null
}) {
    const button = expandButton(null, key);
    button.classList.add('zoom-button');
    // Une page porte plusieurs de ces boutons : chacun dit ce qu'il agrandit.
    const named = t('box.openOf', { title: name || title });
    button.setAttribute('aria-label', named);
    button.title = named;
    // Le cadre d'un <div> est un <div>, celui d'un dessin un <figure> : le rang
    // des blocs voisins parmi ceux de meme balise, dont depend parfois leur
    // style, ne change pas.
    const frame = h(node.localName === 'div' ? 'div' : 'figure', {
        class: ['zoom', busy ? null : 'zoom-all', photo ? 'zoom-photo' : null, cls]
    }, node, button);
    // Le modele du moment : ce dessin ou, si la rubrique a ete redessinee
    // pendant le plein ecran, celui qui l'a remplace.
    const model = () => {
        if (node.isConnected) {
            return node;
        }
        const twin = document.querySelector(`#panel .zoom > [data-key="${window.CSS.escape(key)}"]`);
        return twin ? twin.parentNode.firstElementChild : null;
    };
    const open = (opener, onClose = null) => {
        const more = typeof note === 'function' ? note() : note;
        openCopy(node, {
            label: label || node.getAttribute('aria-label') || title,
            caption: [h('strong', null, title), more ? ['\u00a0- ', more] : null],
            opener,
            dark: photo,
            model,
            every: live,
            onClose
        });
    };
    // L'appui sur le bouton remonte jusqu'au cadre, et le bouton retrouve le
    // focus a la fermeture. Au clavier, il le garde. A la souris ou au doigt,
    // il le passe aussitot au cadre : sinon il le garderait sans se montrer,
    // et la barre d'espace rouvrirait le plein ecran au lieu de faire defiler
    // la page. Le clavier repart ainsi de cet endroit, et non du haut de la
    // page. Le cadre ne reste pas une etape du clavier pour autant.
    // Ailleurs sur le dessin, l'appui n'ouvre que si le dessin n'en fait rien
    // lui-meme, et le focus reste ou il etait. Tirer la souris pour
    // selectionner un texte du dessin n'ouvre rien.
    frame.addEventListener('click', (event) => {
        if (strayClick(event)) {
            return;
        }
        if (button.contains(event.target)) {
            open(button, event.detail > 0 ? () => {
                const now = document.querySelector(`#panel [data-key="${window.CSS.escape(key)}"]`);
                const box = now && document.activeElement === now ? now.closest('.zoom') : null;
                if (box) {
                    box.setAttribute('tabindex', '-1');
                    box.addEventListener('blur', () => box.removeAttribute('tabindex'), { once: true });
                    box.focus({ preventScroll: true });
                }
            } : null);
            return;
        }
        const picked = typeof window.getSelection === 'function' ? window.getSelection() : null;
        const selecting = picked && !picked.isCollapsed && frame.contains(picked.anchorNode);
        if (!busy && !selecting) {
            open(null);
        }
    });
    return frame;
}
