// =============================================================================
// Astro Board - fabrication des catalogues embarques
//
// Ce script regenere quatre fichiers du dossier catalog/ a partir de sources
// publiques que vous telechargez vous-meme :
//   stars.json           etoiles jusqu'a la magnitude 6, avec leurs noms propres
//   constellations.json  les 88 constellations : noms et traces
//   dsos.json            objets du ciel profond : selection brillante et Messier
//   world.json           contour des terres, pour la carte du monde
//
// Il n'a besoin que de Node.js (teste avec les versions 22 et 24) : aucun
// paquet a installer. Vous n'avez a le lancer que pour changer de version des
// sources : les fichiers livres dans catalog/ sont deja prets.
//
// Usage :
//   node build-catalogs.mjs --celestial DOSSIER --world DOSSIER
//                           [--astronomy FICHIER] [--out DOSSIER]
//
//   --celestial  dossier du paquet d3-celestial (il contient package.json et
//                le sous-dossier data/)
//   --world      dossier du paquet world-atlas (il contient package.json et
//                land-110m.json)
//   --astronomy  bibliotheque Astronomy Engine, qui donne la constellation de
//                chaque objet. Par defaut : ../../lib/astronomy.browser.min.js
//   --out        dossier de sortie. Par defaut : ../../catalog
//
// Pour obtenir les deux paquets, dans un dossier de travail :
//   mkdir -p /tmp/astro-src/celestial /tmp/astro-src/world
//   cd /tmp/astro-src
//   npm pack d3-celestial@0.7.35 world-atlas@2.0.2
//   tar -xzf d3-celestial-0.7.35.tgz -C celestial
//   tar -xzf world-atlas-2.0.2.tgz -C world
// Puis, depuis un dossier qui contient cote a cote setup/, lib/ et catalog/,
// c'est-a-dire une archive fraichement decompressee (sur un serveur installe,
// setup/ a ete range ailleurs : decompressez l'archive dans un dossier de
// travail, ou donnez --astronomy et --out) :
//   node setup/tools/build-catalogs.mjs \
//       --celestial /tmp/astro-src/celestial/package \
//       --world /tmp/astro-src/world/package
//
// Le resultat ne depend que des sources : deux executions donnent des
// fichiers identiques, octet pour octet.
// =============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// Magnitude jusqu'a laquelle une etoile garde son nom propre sur la carte.
const NAME_LIMIT = 3.5;

// Un objet de la selection "brillante" place a plus de cet ecart, en degres,
// de sa position dans le catalogue principal du meme paquet est tenu pour
// errone : la position du catalogue principal est alors retenue.
const POSITION_TOLERANCE = 5;

// Noms anglais corriges. La source donne "Big Dipper" et "Little Dipper", qui
// designent des asterismes et non les constellations entieres : les noms
// retenus sont ceux de la liste des constellations de l'Union astronomique
// internationale (https://www.iau.org/public/constellations/).
// Quatre autres noms anglais sont precises : la source en donne un seul,
// "Compass", a deux constellations, et les noms de la meme liste levent le
// doute pour le Burin et la Croix du Sud.
const ENGLISH_FIXES = {
    UMa: 'Great Bear',
    UMi: 'Little Bear',
    Cae: 'Engraving Tool',
    Cir: 'Drawing Compass',
    Cru: 'Southern Cross',
    Pyx: 'Mariner’s Compass'
};

// Noms francais corriges : un accent oublie par la source, et l'adjectif ou le
// complement en minuscule, comme l'ecrivent les dictionnaires.
const FRENCH_FIXES = {
    Ant: 'Machine pneumatique',
    Aps: 'Oiseau de paradis',
    CVn: 'Chiens de chasse',
    CrA: 'Couronne australe',
    CrB: 'Couronne boréale',
    Eri: 'Éridan',
    Hya: 'Hydre femelle',
    Hyi: 'Hydre mâle',
    PsA: 'Poisson austral',
    TrA: 'Triangle austral',
    Vol: 'Poisson volant'
};

// Noms d'etoiles corriges : l'orthographe retenue par l'Union astronomique
// internationale, et un accent du francais que la source n'a pas.
const STAR_NAMES = { Shedar: 'Schedar' };
const FRENCH_STAR_NAMES = { Regulus: 'Régulus' };

// Types d'objets du ciel profond, tels que les code d3-celestial. Le code
// "pos" ne designe pas un objet a observer : c'est un repere de position.
// Le code "ast" est ajoute par ce script : le catalogue de Messier de la
// source range sous "pos" trois vrais objets a observer (le nuage d'etoiles
// M24, l'etoile double M40 et l'asterisme M73).
const DSO_TYPES = {
    gg: { fr: 'amas de galaxies', en: 'galaxy cluster' },
    g: { fr: 'galaxie', en: 'galaxy' },
    s: { fr: 'galaxie spirale', en: 'spiral galaxy' },
    s0: { fr: 'galaxie lenticulaire', en: 'lenticular galaxy' },
    // La source dit "naine spheroidale" ; elle range aussi sous ce code le
    // Grand Nuage de Magellan, d'ou un libelle volontairement plus large.
    sd: { fr: 'galaxie naine', en: 'dwarf galaxy' },
    i: { fr: 'galaxie irrégulière', en: 'irregular galaxy' },
    e: { fr: 'galaxie elliptique', en: 'elliptical galaxy' },
    oc: { fr: 'amas ouvert', en: 'open cluster' },
    gc: { fr: 'amas globulaire', en: 'globular cluster' },
    dn: { fr: 'nébuleuse obscure', en: 'dark nebula' },
    bn: { fr: 'nébuleuse brillante', en: 'bright nebula' },
    sfr: { fr: 'région de formation d’étoiles', en: 'star-forming region' },
    rn: { fr: 'nébuleuse par réflexion', en: 'reflection nebula' },
    en: { fr: 'nébuleuse en émission', en: 'emission nebula' },
    pn: { fr: 'nébuleuse planétaire', en: 'planetary nebula' },
    snr: { fr: 'rémanent de supernova', en: 'supernova remnant' },
    ast: { fr: 'astérisme ou nuage d’étoiles', en: 'asterism or star cloud' },
    pos: { fr: 'repère de position', en: 'position marker', marker: true }
};

// Types corriges. La source range M102 (NGC 5866) parmi les spirales : c'est
// une galaxie lenticulaire, vue par la tranche.
const TYPE_FIXES = { M102: 's0' };

// Noms francais d'usage courant, pour des objets celebres auxquels la source ne
// donne qu'un nom anglais, un nom de travers ou le surnom d'un autre (null :
// aucun nom).
const FRENCH_NAMES = {
    'Mel 20': "Amas d'Alpha Persei",
    'Mel 25': 'Hyades',
    'Mel 111': 'Amas de la Chevelure de Bérénice',
    'h Per': 'Double amas de Persée (h)',
    'χ Per': 'Double amas de Persée (χ)',
    'NGC 2244': 'Amas de la Rosette',
    'NGC 2264': "Amas de l'Arbre de Noël",
    M13: "Grand amas d'Hercule",
    M51: 'Galaxie du Tourbillon',
    M64: "Galaxie de l'Œil noir",
    M76: "Petite nébuleuse de l'Haltère",
    M87: 'Virgo A',
    M93: null,
    // Noms d'usage en francais, la ou la source traduit mot a mot.
    M8: 'Nébuleuse de la Lagune',
    M11: 'Amas du Canard sauvage',
    M20: 'Nébuleuse Trifide',
    M22: 'Grand amas du Sagittaire',
    M27: "Nébuleuse de l'Haltère",
    M43: 'Nébuleuse de Mairan',
    M44: 'Amas de la Crèche',
    M97: 'Nébuleuse du Hibou',
    // Une designation de catalogue, la meme dans toutes les langues.
    M40: 'Winnecke 4',
    // Un amas ouvert, que la source appelle "nebuleuse".
    'NGC 6231': 'Fausse Comète',
    // Surnoms anglais rares, que la source traduit mot a mot et que personne
    // n'emploie en francais : le numero suffit.
    M4: null,
    M5: null,
    M18: null,
    M21: null,
    M29: null,
    M30: null,
    M34: null,
    M36: null,
    M37: null,
    M38: null,
    M41: null,
    M50: null,
    M52: null,
    M55: null,
    M61: null,
    M62: null,
    M71: null,
    M78: null,
    M94: null,
    M99: null,
    M100: null,
    M107: null,
    M108: null,
    M109: null,
    // Nom d'un groupe ou d'une chaine de galaxies, pas de celle-ci.
    M65: null,
    M66: null,
    M84: null
};

// Noms anglais d'usage, la ou la source donne un nom peu connu ou le surnom d'un
// autre objet (null : aucun nom).
const ENGLISH_NAMES = {
    'h Per': 'Double Cluster (h)',
    'χ Per': 'Double Cluster (χ)',
    'NGC 2244': 'Rosette Nebula cluster',
    'NGC 2264': 'Christmas Tree Cluster',
    M44: 'Beehive Cluster',
    M51: 'Whirlpool Galaxy',
    M86: null,
    M87: 'Virgo A',
    M93: null,
    // Un amas ouvert, que la source appelle "nebuleuse".
    'NGC 6231': 'False Comet',
    // Nom d'un groupe ou d'une chaine de galaxies, pas de celle-ci.
    M65: null,
    M66: null,
    M84: null,
    // Une description, pas un nom.
    M73: null,
    M107: 'Crucifix Cluster'
};

// --- Outils ------------------------------------------------------------------

function fail(message) {
    console.error(`build-catalogs: ${message}`);
    process.exit(1);
}

function parseArgs(argv) {
    const args = {
        astronomy: path.join(HERE, '..', '..', 'lib', 'astronomy.browser.min.js'),
        out: path.join(HERE, '..', '..', 'catalog')
    };
    for (let i = 0; i < argv.length; i += 2) {
        const name = argv[i];
        const value = argv[i + 1];
        if (!['--celestial', '--world', '--astronomy', '--out'].includes(name) || value === undefined) {
            fail(`argument inattendu : ${name}. Lisez l'en-tete du script pour l'usage.`);
        }
        args[name.slice(2)] = value;
    }
    if (!args.celestial || !args.world) {
        fail('les options --celestial et --world sont obligatoires.');
    }
    return args;
}

function readJson(file) {
    let text;
    try {
        text = fs.readFileSync(file, 'utf8');
    } catch {
        fail(`fichier illisible : ${file}`);
    }
    try {
        return JSON.parse(text);
    } catch {
        return fail(`JSON invalide : ${file}`);
    }
}

/** Arrondit a un nombre de decimales, sans jamais rendre -0. */
function round(value, digits) {
    const rounded = Number(value.toFixed(digits));
    return rounded === 0 ? 0 : rounded;
}

/**
 * Longitude celeste de d3-celestial (de -180 a 180 degres) vers une ascension
 * droite en degres, de 0 inclus a 360 exclu.
 */
function toRa(lon, digits) {
    const ra = round(((lon % 360) + 360) % 360, digits);
    return ra >= 360 ? 0 : ra;
}

/** Ecart angulaire en degres entre deux points [longitude, latitude]. */
function separation(a, b) {
    const rad = Math.PI / 180;
    const cos = Math.sin(a[1] * rad) * Math.sin(b[1] * rad) +
        Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.cos((a[0] - b[0]) * rad);
    return Math.acos(Math.max(-1, Math.min(1, cos))) / rad;
}

/** Tableau JSON avec un element par ligne : lisible, et facile a comparer. */
function rows(list) {
    return list.length === 0 ? '[]' : `[\n${list.map((row) => JSON.stringify(row)).join(',\n')}\n]`;
}

/** Ecrit un objet JSON, une cle par ligne ; "raw" contient du JSON deja pret. */
function writeCatalog(file, entries) {
    const lines = entries.map(([key, value, raw]) => `${JSON.stringify(key)}: ${raw ? value : JSON.stringify(value)}`);
    fs.writeFileSync(file, `{\n${lines.join(',\n')}\n}\n`);
    const size = fs.statSync(file).size;
    console.log(`${path.basename(file).padEnd(20)} ${String(size).padStart(7)} octets`);
}

// --- Etoiles -----------------------------------------------------------------

function buildStars(dataDir, version, outDir) {
    const features = readJson(path.join(dataDir, 'stars.6.json')).features;
    const names = readJson(path.join(dataDir, 'starnames.json'));
    const stars = features.map((feature) => {
        const bv = Number.parseFloat(feature.properties.bv);
        return {
            hip: feature.id,
            row: [
                toRa(feature.geometry.coordinates[0], 3),
                round(feature.geometry.coordinates[1], 3),
                round(Number(feature.properties.mag), 2),
                Number.isFinite(bv) ? round(bv, 2) : null
            ]
        };
    });
    // De la plus brillante a la plus faible ; a magnitude egale, par numero
    // Hipparcos, pour un ordre toujours identique.
    stars.sort((a, b) => a.row[2] - b.row[2] || a.hip - b.hip);

    const proper = [];
    const french = [];
    const given = new Set();
    stars.forEach((star, index) => {
        const entry = names[star.hip];
        if (star.row[2] > NAME_LIMIT || !entry || !entry.name) {
            return;
        }
        const name = STAR_NAMES[entry.name] || entry.name;
        // Un nom ne sert qu'une fois, a l'etoile la plus brillante qui le
        // porte : la source donne "Alnair" a Alpha Gruis et a Zeta Centauri.
        if (given.has(name)) {
            return;
        }
        given.add(name);
        proper.push([index, name]);
        const local = FRENCH_STAR_NAMES[entry.name] || entry.fr;
        if (local && local !== name) {
            french.push([index, local]);
        }
    });

    if (stars.length < 5000 || stars[0].row[0] !== 101.287 || stars[0].row[1] !== -16.716) {
        fail('etoiles : Sirius devrait ouvrir la liste. Les sources ont-elles change de format ?');
    }
    writeCatalog(path.join(outDir, 'stars.json'), [
        ['schema', 1],
        ['source', `d3-celestial ${version} (stars.6.json, starnames.json), Olaf Frohn, BSD-3-Clause. ` +
            'Positions and magnitudes: XHIP, An Extended Hipparcos Compilation (Anderson and Francis, 2012).'],
        ['epoch', 'J2000'],
        ['fields', ['ra', 'dec', 'mag', 'bv']],
        ['stars', rows(stars.map((star) => star.row)), true],
        ['names', rows(proper), true],
        ['names_fr', rows(french), true]
    ]);
    return { stars: stars.length, names: proper.length, namesFr: french.length };
}

// --- Constellations ----------------------------------------------------------

function buildConstellations(dataDir, version, outDir) {
    const features = readJson(path.join(dataDir, 'constellations.json')).features;
    const lineFeatures = readJson(path.join(dataDir, 'constellations.lines.json')).features;
    const byId = new Map();
    for (const feature of features) {
        const p = feature.properties;
        const label = [toRa(feature.geometry.coordinates[0], 2), round(feature.geometry.coordinates[1], 2)];
        if (byId.has(feature.id)) {
            // Le Serpent est en deux morceaux (la Tete et la Queue) : une seule
            // constellation, avec une seconde position de nom.
            const first = byId.get(feature.id);
            first.la = p.la;
            first.label2 = label;
            continue;
        }
        byId.set(feature.id, {
            id: feature.id,
            // Nom de l'Union astronomique internationale. Pour la Couronne
            // australe, la source porte la variante "Corona Austrina" : sa
            // propriete "la" donne la forme officielle.
            la: plainSpaces(p.name === 'Corona Austrina' ? p.la : p.name),
            fr: FRENCH_FIXES[feature.id] || plainSpaces(p.fr),
            en: ENGLISH_FIXES[feature.id] || plainSpaces(p.en),
            label,
            lines: []
        });
    }
    for (const feature of lineFeatures) {
        const target = byId.get(feature.id);
        if (!target) {
            fail(`constellations : trace sans constellation (${feature.id}).`);
        }
        for (const line of feature.geometry.coordinates) {
            target.lines.push(line.map((point) => [toRa(point[0], 3), round(point[1], 3)]));
        }
    }
    const list = [...byId.values()].map((c) => {
        const out = { id: c.id, la: c.la, fr: c.fr, en: c.en, label: c.label };
        if (c.label2) {
            out.label2 = c.label2;
        }
        out.lines = c.lines;
        return out;
    });
    const empty = list.filter((c) => c.lines.length === 0 || !c.la || !c.fr || !c.en);
    if (list.length !== 88 || empty.length > 0) {
        fail(`constellations : 88 attendues avec noms et traces, ${list.length} trouvees, ${empty.length} incompletes.`);
    }
    writeCatalog(path.join(outDir, 'constellations.json'), [
        ['schema', 1],
        ['source', `d3-celestial ${version} (constellations.json, constellations.lines.json), Olaf Frohn, BSD-3-Clause. ` +
            'Names and lines after the IAU constellation pages; translations from Wikipedia. ' +
            'English names of Ursa Major and Ursa Minor after the IAU constellation list.'],
        ['epoch', 'J2000'],
        ['constellations', rows(list), true]
    ]);
    return { constellations: list.length, lines: list.reduce((n, c) => n + c.lines.length, 0) };
}

// --- Ciel profond --------------------------------------------------------------

/** "M 31" devient "M31" ; les autres designations sont gardees telles quelles. */
function tidyDesignation(text) {
    return text.replace(/^M (\d+)$/, 'M$1');
}

/** Nom avec les signes de la page : apostrophe courbe, "Œil" d'un seul tenant. */
function tidyText(name) {
    return name ? name.replace(/'/g, '’').replace(/\bOeil/g, 'Œil') : null;
}

/** La source separe les mots des noms composes par une espace fine (U+2005). */
function plainSpaces(name) {
    return name ? name.replace(/\u2005/g, ' ') : name;
}

/** Plus grande dimension, en minutes d'arc, d'un champ "189x61" ou "26.3". */
function largestSize(dim) {
    const parts = String(dim).split('x').map(Number).filter((n) => Number.isFinite(n) && n > 0);
    return parts.length ? round(Math.max(...parts), 1) : null;
}

/**
 * Fiche d'un objet du ciel profond au format du catalogue.
 *   set   "bright" pour la selection de la source, "messier" pour le
 *         catalogue de Messier ajoute a sa suite
 */
function describeDso(astronomy, fields) {
    const { id, alt, en, fr, type, position, magnitude, dim, set } = fields;
    if (!DSO_TYPES[type]) {
        fail(`ciel profond : type inconnu "${type}" pour ${id}.`);
    }
    const marker = DSO_TYPES[type].marker === true;
    const ra = toRa(position[0], 3);
    const dec = round(position[1], 3);
    const mag = Number(magnitude);
    const out = { id };
    if (alt && alt !== id) {
        out.alt = alt;
    }
    const french = id in FRENCH_NAMES ? FRENCH_NAMES[id] : fr;
    const english = id in ENGLISH_NAMES ? ENGLISH_NAMES[id] : en;
    out.names = english || french ? { fr: tidyText(french), en: tidyText(english) } : null;
    out.type = TYPE_FIXES[id] || type;
    out.ra = ra;
    out.dec = dec;
    // 999 code une magnitude inconnue dans la source ; un repere n'en a pas.
    out.mag = marker || !Number.isFinite(mag) || mag > 99 ? null : round(mag, 1);
    out.size = marker ? null : largestSize(dim);
    // Astronomy Engine attend une ascension droite en heures, a J2000.
    out.con = astronomy.Constellation(ra / 15, dec).symbol;
    out.set = set;
    return out;
}

function buildDsos(dataDir, version, astronomy, outDir) {
    const names = readJson(path.join(dataDir, 'dsonames.json'));
    const fixes = [];
    /** Position de la source, ou celle du catalogue de reference si elles divergent. */
    const checked = (label, position, ref) => {
        if (ref && separation(position, ref.geometry.coordinates) > POSITION_TOLERANCE) {
            fixes.push(`${label} : ${JSON.stringify(position)} remplace par ${JSON.stringify(ref.geometry.coordinates)}`);
            return ref.geometry.coordinates;
        }
        return position;
    };

    // 1. La selection "brillante" de la source : des objets visibles a l'oeil
    //    nu ou aux jumelles, sur tout le ciel.
    const reference6 = new Map(readJson(path.join(dataDir, 'dsos.6.json')).features.map((f) => [f.id, f]));
    const bright = readJson(path.join(dataDir, 'dsos.bright.json')).features.map((feature) => {
        const p = feature.properties;
        const id = tidyDesignation(p.desig);
        const named = names[feature.id] || names[p.desig];
        return describeDso(astronomy, {
            id,
            alt: tidyDesignation(feature.id),
            en: named && named.name && named.name !== id ? named.name : null,
            fr: named && named.fr ? named.fr : null,
            type: p.type,
            position: checked(feature.id, feature.geometry.coordinates, reference6.get(feature.id)),
            magnitude: p.mag,
            dim: p.dim,
            set: 'bright'
        });
    });

    // 2. Le catalogue de Messier du meme paquet, pour les instruments qui
    //    montrent plus que des jumelles. Un objet deja present dans la
    //    selection brillante n'est pas repete.
    const reference14 = new Map(readJson(path.join(dataDir, 'dsos.14.json')).features.map((f) => [f.id, f]));
    const known = new Set(bright.map((o) => o.id));
    const messier = readJson(path.join(dataDir, 'messier.json')).features
        .filter((feature) => !known.has(feature.id))
        .map((feature) => {
            const p = feature.properties;
            const named = names[p.desig] || names[feature.id.replace(/^M/, 'M ')];
            return describeDso(astronomy, {
                id: feature.id,
                alt: p.desig || null,
                en: (named && named.name) || p.alt || null,
                fr: named && named.fr ? named.fr : null,
                type: p.type === 'pos' ? 'ast' : p.type,
                position: checked(feature.id, feature.geometry.coordinates, reference14.get(p.desig)),
                magnitude: p.mag,
                dim: p.dim,
                set: 'messier'
            });
        });

    const objects = bright.concat(messier);
    if (bright.length < 30 || messier.length < 80 || new Set(objects.map((o) => o.id)).size !== objects.length) {
        fail('ciel profond : liste trop courte ou identifiants en double.');
    }
    writeCatalog(path.join(outDir, 'dsos.json'), [
        ['schema', 1],
        ['source', `d3-celestial ${version} (dsos.bright.json, messier.json, dsonames.json; dsos.6.json and ` +
            'dsos.14.json as position checks), Olaf Frohn, BSD-3-Clause. Messier data after H. Frommert, ' +
            'seds.org. Constellations computed with Astronomy Engine.'],
        ['epoch', 'J2000'],
        ['units', { ra: 'deg', dec: 'deg', size: 'arcmin, largest dimension' }],
        ['sets', {
            bright: { fr: 'sélection brillante de la source', en: 'bright showpieces selected by the source' },
            messier: { fr: 'catalogue de Messier', en: 'Messier catalogue' }
        }],
        ['types', DSO_TYPES],
        ['objects', rows(objects), true]
    ]);
    for (const fix of fixes) {
        console.log(`  position corrigee : ${fix}`);
    }
    return { objects: objects.length, bright: bright.length, messier: messier.length, fixes: fixes.length };
}

// --- Carte du monde ------------------------------------------------------------

/**
 * Decode un fichier TopoJSON (https://github.com/topojson/topojson-specification)
 * en polygones. Chaque arc est une suite de points codes en ecarts entiers,
 * a remettre a l'echelle ; un anneau enchaine des arcs, un indice negatif ~i
 * designant l'arc i parcouru a l'envers.
 */
function decodeLand(topology) {
    const { scale, translate } = topology.transform;
    const arcs = topology.arcs.map((arc) => {
        let x = 0;
        let y = 0;
        return arc.map(([dx, dy]) => {
            x += dx;
            y += dy;
            return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
        });
    });
    const ringOf = (indexes) => {
        const ring = [];
        for (const index of indexes) {
            const points = index >= 0 ? arcs[index] : arcs[~index].slice().reverse();
            // Le premier point d'un arc repete le dernier du precedent.
            ring.push(...(ring.length ? points.slice(1) : points));
        }
        // Deux decimales suffisent a cette echelle ; les points confondus par
        // l'arrondi sont retires.
        const rounded = [];
        for (const [lon, lat] of ring) {
            const point = [round(lon, 2), round(lat, 2)];
            const last = rounded[rounded.length - 1];
            if (!last || last[0] !== point[0] || last[1] !== point[1]) {
                rounded.push(point);
            }
        }
        return rounded;
    };
    const polygons = [];
    for (const geometry of topology.objects.land.geometries) {
        const list = geometry.type === 'Polygon' ? [geometry.arcs] : geometry.arcs;
        for (const polygon of list) {
            const rings = polygon.map(ringOf).filter((ring) => ring.length >= 4);
            if (rings.length) {
                polygons.push(rings);
            }
        }
    }
    return polygons;
}

function buildWorld(worldDir, outDir) {
    const version = readJson(path.join(worldDir, 'package.json')).version;
    const land = decodeLand(readJson(path.join(worldDir, 'land-110m.json')));
    const points = land.reduce((n, polygon) => n + polygon.reduce((m, ring) => m + ring.length, 0), 0);
    if (land.length < 100) {
        fail('carte du monde : trop peu de polygones.');
    }
    const body = `[\n${land.map((polygon) => JSON.stringify(polygon)).join(',\n')}\n]`;
    writeCatalog(path.join(outDir, 'world.json'), [
        ['schema', 1],
        ['source', `Natural Earth 1:110m land (public domain, naturalearthdata.com), version 4.1.0, ` +
            `as redistributed by world-atlas ${version} (land-110m.json).`],
        ['units', 'degrees, [longitude, latitude]'],
        ['land', body, true]
    ]);
    return { polygons: land.length, points };
}

// --- Programme -----------------------------------------------------------------

const args = parseArgs(process.argv.slice(2));
const dataDir = path.join(args.celestial, 'data');
const celestialVersion = readJson(path.join(args.celestial, 'package.json')).version;
if (!fs.existsSync(args.astronomy)) {
    fail(`bibliotheque Astronomy Engine introuvable : ${args.astronomy}`);
}
// Le fichier d'Astronomy Engine pour navigateur se charge aussi sous Node.
const astronomy = createRequire(import.meta.url)(path.resolve(args.astronomy));
fs.mkdirSync(args.out, { recursive: true });

const report = {
    stars: buildStars(dataDir, celestialVersion, args.out),
    constellations: buildConstellations(dataDir, celestialVersion, args.out),
    dsos: buildDsos(dataDir, celestialVersion, astronomy, args.out),
    world: buildWorld(args.world, args.out)
};
console.log(JSON.stringify(report));
