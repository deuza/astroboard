// =============================================================================
// Astro Board - construction du document
//
// Toute la page est construite ici noeud par noeud. Aucune donnee, qu'elle
// vienne de la conf ou d'un service externe, n'est jamais injectee sous forme
// de HTML : le texte passe par des noeuds de texte, les attributs par
// setAttribute. Vous ne trouverez donc ni innerHTML ni insertAdjacentHTML dans
// ce projet.
// =============================================================================

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Ajoute des enfants a un noeud. Les chaines et les nombres deviennent des
 * noeuds de texte, les tableaux sont deplies, null, undefined et false sont
 * ignores : cela permet d'ecrire des enfants conditionnels.
 */
function append(node, children) {
    for (const child of children) {
        if (child === null || child === undefined || child === false) {
            continue;
        }
        if (Array.isArray(child)) {
            append(node, child);
        } else if (child instanceof Node) {
            node.appendChild(child);
        } else {
            node.appendChild(document.createTextNode(String(child)));
        }
    }
    return node;
}

/**
 * Applique des proprietes a un element.
 *   class   chaine, ou tableau dont les valeurs fausses sont ignorees
 *   text    contenu textuel
 *   on      { evenement: fonction }
 *   data    { cle: valeur } pour les attributs data-*
 *   style   { propriete: valeur }, noms CSS ou variables (--x)
 * Toute autre cle devient un attribut. Une valeur null, undefined ou false
 * est ignoree ; true donne un attribut vide.
 */
function applyProps(el, props) {
    if (!props) {
        return;
    }
    for (const [key, value] of Object.entries(props)) {
        if (value === null || value === undefined || value === false) {
            continue;
        }
        if (key === 'class') {
            const list = Array.isArray(value) ? value.filter(Boolean).join(' ') : value;
            if (list) {
                el.setAttribute('class', list);
            }
        } else if (key === 'text') {
            el.textContent = String(value);
        } else if (key === 'on') {
            for (const [type, handler] of Object.entries(value)) {
                el.addEventListener(type, handler);
            }
        } else if (key === 'data') {
            for (const [name, v] of Object.entries(value)) {
                if (v !== null && v !== undefined) {
                    el.dataset[name] = String(v);
                }
            }
        } else if (key === 'style') {
            for (const [name, v] of Object.entries(value)) {
                if (v !== null && v !== undefined) {
                    el.style.setProperty(name, String(v));
                }
            }
        } else {
            el.setAttribute(key, value === true ? '' : String(value));
        }
    }
}

/** Cree un element HTML : h('p', { class: 'note' }, 'texte', autreNoeud). */
export function h(tag, props, ...children) {
    const el = document.createElement(tag);
    applyProps(el, props);
    return append(el, children);
}

/** Cree un element SVG : s('circle', { cx: 5, cy: 5, r: 2 }). */
export function s(tag, props, ...children) {
    const el = document.createElementNS(SVG_NS, tag);
    applyProps(el, props);
    return append(el, children);
}

/** Vide un noeud de tous ses enfants. */
export function clear(node) {
    while (node.firstChild) {
        node.removeChild(node.firstChild);
    }
    return node;
}

/** Remplace le contenu d'un noeud par de nouveaux enfants. */
export function fill(node, ...children) {
    clear(node);
    return append(node, children);
}

const FOCUSABLE = 'button, select, input, summary, a[href], [tabindex], [data-key]';

/** Ce qui identifie une commande d'un affichage a l'autre. */
function focusKey(node) {
    const own = node.getAttribute('data-key') || node.getAttribute('id');
    return own || `${node.tagName}|${node.getAttribute('aria-label') || node.textContent}`;
}

/**
 * Reconstruit un morceau de page sans faire perdre le focus du clavier.
 * Une commande reconstruite par sa propre action disparait du document, et le
 * focus retombe en haut de page : il faudrait retraverser toute la page a la
 * touche Tab pour appuyer une seconde fois. Ici, la commande qui avait le
 * focus dans "scope" le retrouve apres rebuild(), reconnue par son attribut
 * data-key ou, a defaut, par sa nature et son libelle. Un champ de saisie
 * retrouve aussi son curseur et sa selection, si son texte n'a pas change.
 * rebuild peut rendre une promesse : le focus est rendu a sa fin.
 */
export function keepFocus(scope, rebuild) {
    const active = document.activeElement;
    const key = active && active !== document.body && scope.contains(active)
        ? focusKey(active)
        : null;
    // Curseur d'un champ de saisie. Tous les champs n'en ont pas : une case a
    // cocher rend null, d'autres navigateurs refusent la lecture.
    let caret = null;
    if (key !== null && active.localName === 'input') {
        try {
            if (typeof active.selectionStart === 'number') {
                caret = {
                    value: active.value, start: active.selectionStart,
                    end: active.selectionEnd, way: active.selectionDirection || 'none'
                };
            }
        } catch {
            caret = null;
        }
    }
    // Plusieurs commandes peuvent avoir la meme nature et le meme libelle (le
    // bouton "En 3D" est sur deux cartes) : leur rang les departage.
    const alike = () => [...scope.querySelectorAll(FOCUSABLE)].filter((node) => focusKey(node) === key);
    const rank = key === null ? 0 : alike().indexOf(active);
    // Un dessin peut n'arriver que quelques images plus tard, une fois sa
    // largeur connue : la commande est donc cherchee pendant un court moment.
    let tries = 20;
    const restore = () => {
        if (key === null) {
            return;
        }
        // Le focus est deja quelque part, pose par la rubrique ou par le
        // visiteur : il n'est pas deplace.
        const current = document.activeElement;
        if (current && current !== document.body) {
            return;
        }
        const found = alike();
        if (found.length > 0) {
            const next = found[Math.max(0, Math.min(rank, found.length - 1))];
            next.focus({ preventScroll: true });
            if (caret && next.localName === 'input' && next.value === caret.value) {
                try {
                    next.setSelectionRange(caret.start, caret.end, caret.way);
                } catch {
                    // Ce champ n'a pas de curseur a placer.
                }
            }
            return;
        }
        tries -= 1;
        if (tries > 0) {
            window.requestAnimationFrame(restore);
        }
    };
    const result = rebuild();
    if (result && typeof result.then === 'function') {
        return result.then((value) => {
            restore();
            return value;
        });
    }
    restore();
    return result;
}

/**
 * Racine d'un dessin SVG de taille logique largeur x hauteur. Le dessin
 * s'adapte a la largeur disponible ; son titre sert de description aux
 * lecteurs d'ecran.
 */
export function svgRoot(width, height, title, props) {
    const root = s('svg', {
        viewBox: `0 0 ${width} ${height}`,
        role: 'img',
        'aria-label': title,
        preserveAspectRatio: 'xMidYMid meet',
        ...props
    });
    if (title) {
        root.appendChild(s('title', null, title));
    }
    return root;
}

/** Arrondit un nombre pour un attribut SVG : deux decimales suffisent. */
export function px(value) {
    return Math.round(value * 100) / 100;
}

/** Chemin SVG passant par une suite de points [x, y] ; null coupe le trait. */
export function pathFrom(points) {
    let d = '';
    let pen = false;
    for (const p of points) {
        if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) {
            pen = false;
            continue;
        }
        d += `${pen ? 'L' : 'M'}${px(p[0])} ${px(p[1])}`;
        pen = true;
    }
    return d;
}
