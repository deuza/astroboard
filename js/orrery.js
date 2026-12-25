// =============================================================================
// Astro Board - planetaire
//
// Ce que montrent les deux scenes en 3D de l'onglet "Planetes" :
//   solarSystem()    le Soleil et ses huit planetes
//   jupiterSystem()  Jupiter et ses quatre grandes lunes
// Places, orbites, inclinaisons, axes des poles et cotes eclaires sont calcules
// par Astronomy Engine. Deux libertes sont prises, et dites sous le dessin : les
// distances au Soleil sont resserrees, sans quoi les planetes proches seraient
// confondues avec lui, et les astres sont grossis. Autour de Jupiter, distances
// et taille de la planete sont a la meme echelle.
//
// Chaque fonction rend paint(pen), que js/scene3d.js appelle a chaque image.
// =============================================================================

/* global Astronomy */

const RAD = Math.PI / 180;
const DAY_MS = 86400000;

const arr = (v) => [v.x, v.y, v.z];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const times = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

function unit(a) {
    const n = Math.hypot(a[0], a[1], a[2]);
    return [a[0] / n, a[1] / n, a[2] / n];
}

// --- Aspect des astres ---------------------------------------------------------
// Teintes par latitude, du pole sud au pole nord : [latitude, [rouge, vert, bleu]].

const BANDS = {
    Mercury: [[-90, [148, 138, 128]], [0, [172, 162, 150]], [90, [148, 138, 128]]],
    Venus: [[-90, [214, 186, 134]], [-40, [238, 218, 172]], [0, [230, 204, 150]], [40, [240, 220, 174]], [90, [216, 188, 136]]],
    Earth: [
        [-90, [246, 249, 252]], [-70, [236, 243, 250]], [-61, [62, 112, 178]], [-40, [44, 104, 192]], [-20, [52, 122, 196]],
        [-6, [64, 138, 176]], [6, [72, 142, 158]], [18, [86, 140, 152]], [32, [74, 130, 170]], [48, [66, 124, 172]],
        [62, [120, 156, 180]], [73, [228, 238, 246]], [90, [248, 250, 253]]
    ],
    Mars: [
        [-90, [242, 236, 230]], [-82, [226, 196, 176]], [-72, [184, 100, 64]], [-30, [154, 78, 50]], [0, [202, 114, 72]],
        [40, [208, 126, 82]], [70, [186, 108, 74]], [80, [236, 226, 216]], [90, [246, 241, 237]]
    ],
    Jupiter: [
        [-90, [122, 110, 98]], [-55, [164, 146, 126]], [-42, [216, 198, 170]], [-32, [196, 168, 136]], [-25, [230, 214, 188]],
        [-21, [176, 120, 86]], [-9, [164, 106, 74]], [-5, [236, 224, 202]], [6, [240, 228, 206]], [9, [152, 98, 70]],
        [17, [174, 120, 86]], [21, [234, 220, 194]], [26, [194, 154, 116]], [31, [226, 208, 178]], [42, [202, 180, 152]],
        [56, [160, 142, 124]], [90, [124, 112, 102]]
    ],
    Saturn: [
        [-90, [176, 164, 132]], [-55, [210, 190, 144]], [-20, [230, 210, 164]], [0, [244, 228, 188]], [20, [228, 206, 158]],
        [50, [210, 190, 146]], [78, [182, 176, 154]], [90, [156, 162, 154]]
    ],
    Uranus: [[-90, [176, 220, 226]], [0, [158, 214, 224]], [45, [180, 224, 230]], [90, [210, 236, 238]]],
    Neptune: [[-90, [96, 140, 214]], [-30, [112, 160, 226]], [0, [124, 172, 232]], [40, [112, 160, 226]], [90, [98, 142, 214]]],
    io: [[-90, [196, 176, 112]], [0, [240, 222, 128]], [90, [198, 178, 114]]],
    europa: [[-90, [220, 206, 182]], [0, [240, 230, 208]], [90, [220, 206, 182]]],
    ganymede: [[-90, [176, 164, 148]], [0, [160, 146, 128]], [90, [190, 180, 166]]],
    callisto: [[-90, [116, 106, 96]], [0, [134, 122, 108]], [90, [116, 106, 96]]]
};

// Anneaux de Saturne, en rayons de la planete : C, B et A.
const RINGS = [
    [1.239, 1.527, 'rgb(150 140 118 / 35%)'], [1.527, 1.951, 'rgb(228 210 172 / 92%)'], [2.027, 2.269, 'rgb(202 186 152 / 80%)']
];

/** Teinte d'une etoile d'apres son indice de couleur B-V, du bleute a l'orange. */
function tint(bv) {
    if (typeof bv !== 'number') {
        return '#ffffff';
    }
    return bv < 0 ? '#cfdcff' : bv < 0.4 ? '#eef2ff' : bv < 0.9 ? '#fff6e6' : bv < 1.4 ? '#ffdcae' : '#ffc392';
}

/**
 * Etoiles du fond, a leur vraie place. catalog est catalog/stars.json ; toWorld
 * passe d'une direction equatoriale J2000 au monde de la scene.
 */
function skyOf(catalog, toWorld) {
    const rows = Array.isArray(catalog.stars) ? catalog.stars : [];
    const out = [];
    for (const [ra, dec, mag, bv] of rows) {
        // Rangees par eclat : la suite est trop faible pour ce decor.
        if (mag > 5.6) {
            break;
        }
        const cd = Math.cos(dec * RAD);
        out.push({
            dir: toWorld([cd * Math.cos(ra * RAD), cd * Math.sin(ra * RAD), Math.sin(dec * RAD)]),
            r: Math.max(0.62, Math.min(1.8, (6.2 - mag) * 0.34)),
            alpha: Math.max(0.42, Math.min(0.95, 1.1 - mag * 0.13)),
            color: tint(bv)
        });
    }
    return out;
}

/** Fond d'etoiles calcule une fois, des que leur catalogue est la. */
export function skyWhenReady(stars, toWorld) {
    let sky = null;
    return () => {
        const catalog = sky ? null : stars();
        if (catalog) {
            sky = skyOf(catalog, toWorld);
        }
        return sky || [];
    };
}

/** Opacite d'une orbite, segment par segment : une trainee qui s'eteint derriere l'astre. */
const trail = (count, faint) => (i) => faint + (0.95 - faint) * (i / count) ** 2.4;

// --- Systeme solaire -----------------------------------------------------------

// Cote de la scene, dans les unites du dessin vu de dessus : le rayon 1 est un
// peu au-dela de l'orbite de Neptune.
const SYSTEM_RADIUS = 140;

/** Rayon dessine pour une distance au Soleil, en UA : echelle logarithmique. */
export function orbitRadius(au) {
    return 24 + 57.1 * (Math.log10(au) - Math.log10(0.387));
}

// Rayon dessine de chaque astre, dans la meme unite, et couleur de son orbite.
const PLANETS = [
    ['Earth', 4.2, '#5fa8ff'], ['Jupiter', 8.4, '#d8b48a'], ['Saturn', 6.8, '#e3cf93'], ['Mars', 3.3, '#e0744f'],
    ['Venus', 4, '#ead9a0'], ['Mercury', 2.7, '#a9a7a1'], ['Uranus', 5.3, '#9bd9dc'], ['Neptune', 5.2, '#7f9cf2']
];
const SUN_RADIUS = 10.5;

// Orbites deja calculees : elles servent toute la visite.
const orbits = new Map();

/** Place d'un vecteur heliocentrique dans la scene : direction exacte, distance resserree. */
function placeOf(vector, toEcliptic) {
    const v = arr(Astronomy.RotateVector(toEcliptic, vector));
    const au = Math.hypot(v[0], v[1], v[2]);
    return times(v, orbitRadius(au) / SYSTEM_RADIUS / au);
}

/**
 * Orbite d'une planete : sa place a "count" instants regulierement espaces sur
 * la periode qui precede "since".
 */
function orbitOf(body, time, toEcliptic) {
    if (!orbits.has(body)) {
        const period = Astronomy.PlanetOrbitalPeriod(body);
        const mean = Math.cbrt((period / 365.25636) ** 2);
        const count = Math.round(80 + orbitRadius(mean));
        const points = [];
        for (let i = 0; i < count; i += 1) {
            points.push(placeOf(Astronomy.HelioVector(body, time.AddDays(-period * (count - i) / count)), toEcliptic));
        }
        orbits.set(body, { period, since: time.ut, points });
    }
    return orbits.get(body);
}

/** Orbite relue depuis le point qui suit l'astre jusqu'a l'astre lui-meme. */
function trailTo(orbit, time, place) {
    const { points, period, since } = orbit;
    const n = points.length;
    const turns = (time.ut - since) / period;
    const head = Math.floor((turns - Math.floor(turns)) * n);
    const out = [];
    for (let i = 1; i <= n; i += 1) {
        out.push(points[(head + i) % n]);
    }
    // Le dernier point tombe sur l'astre ou juste derriere lui.
    out[n - 1] = place;
    return out;
}

/**
 * Le Soleil et ses planetes. stars() rend catalog/stars.json, ou null tant qu'il
 * n'est pas arrive ; dateOf() rend l'instant montre.
 */
export function solarSystem(ctx, { stars, dateOf }) {
    const { t } = ctx;
    const toEcliptic = Astronomy.Rotation_EQJ_ECL();
    const now = Astronomy.MakeTime(dateOf());
    const world = (v) => arr(Astronomy.RotateVector(toEcliptic, new Astronomy.Vector(v[0], v[1], v[2], now)));
    const sky = skyWhenReady(stars, world);
    const poles = new Map(PLANETS.map(([body]) => [
        body, arr(Astronomy.RotateVector(toEcliptic, Astronomy.RotationAxis(body, now).north))
    ]));

    return (pen) => {
        const time = Astronomy.MakeTime(dateOf());
        pen.stars(sky());
        const sun = pen.sun([0, 0, 0], SUN_RADIUS / SYSTEM_RADIUS);
        const spots = [];
        for (const [body, size, color] of PLANETS) {
            const place = placeOf(Astronomy.HelioVector(body, time), toEcliptic);
            const orbit = orbitOf(body, now, toEcliptic);
            const r = size / SYSTEM_RADIUS;
            pen.line(trailTo(orbit, time, place), {
                color, thick: 1.4, alpha: trail(orbit.points.length, 0.2), hole: { center: place, r }
            });
            if (body === 'Earth') {
                // Ligne Soleil-Terre prolongee : une planete qui s'y trouve est a
                // l'opposition.
                const way = unit(place);
                const from = Math.hypot(place[0], place[1], place[2]) + r;
                const dashes = [];
                for (let d = from; d < 0.98; d += 0.018) {
                    dashes.push(times(way, d));
                }
                pen.line(dashes, { color, thick: 1, alpha: (i) => (i % 2 === 0 ? 0.55 : 0) });
            }
            spots.push([body, pen.ball(place, r, {
                bands: BANDS[body], rings: body === 'Saturn' ? RINGS : null, pole: poles.get(body), light: times(unit(place), -1)
            })]);
        }
        for (const [body, spot] of spots) {
            // Le nom de Saturne laisse la place a ses anneaux.
            pen.name(body === 'Saturn' ? { ...spot, r: spot.r * 2.1 } : spot, t(`planet.${body}`), {
                strong: body === 'Earth', color: body === 'Earth' ? '#9ccaff' : '#e6ebf5'
            });
        }
        pen.name({ ...sun, r: sun.r * 1.2 }, t('planet.Sun'), { color: '#f2c96d' });
    };
}

// --- Jupiter et ses lunes ---------------------------------------------------------

// Cote de la scene, en rayons de Jupiter : Callisto s'en ecarte de 26,5.
const JUPITER_RADIUS = 30;
const MOONS = [
    ['ganymede', 0.42, '#c9bda9'], ['callisto', 0.4, '#a89b8a'], ['io', 0.36, '#f0de80'], ['europa', 0.34, '#f0e6d0']
];

/**
 * Jupiter, ses lunes, son ombre et la direction de la Terre. Le plan de la scene
 * est celui de l'equateur de Jupiter, ou tournent ses lunes ; l'axe x y pointe
 * vers la Terre.
 */
export function jupiterSystem(ctx, { stars, dateOf }) {
    const { t } = ctx;
    const radius = Astronomy.JUPITER_EQUATORIAL_RADIUS_KM / Astronomy.KM_PER_AU;

    /** Repere de la scene a un instant, et ce qu'il faut pour y placer les lunes. */
    function frameAt(date) {
        const time = Astronomy.MakeTime(date);
        const seen = Astronomy.GeoVector('Jupiter', time, true);
        // La lumiere met une quarantaine de minutes a nous parvenir : les lunes
        // sont montrees la ou on les voit, comme dans le dessin a plat.
        const emitted = time.AddDays(-seen.Length() / Astronomy.C_AUDAY);
        const up = unit(arr(Astronomy.RotationAxis('Jupiter', emitted).north));
        const home = times(unit(arr(seen)), -1);
        const across = unit(cross(up, home));
        const ahead = cross(across, up);
        const world = (v) => [dot(v, ahead), dot(v, across), dot(v, up)];
        return {
            world,
            moons: Astronomy.JupiterMoons(emitted),
            dark: world(unit(arr(Astronomy.HelioVector('Jupiter', emitted))))
        };
    }

    const sky = skyWhenReady(stars, frameAt(dateOf()).world);
    const place = (v) => times(v, 1 / radius / JUPITER_RADIUS);

    return (pen) => {
        const { world, moons, dark } = frameAt(dateOf());
        const light = times(dark, -1);
        const size = 1 / JUPITER_RADIUS;
        pen.stars(sky());

        // Ombre de Jupiter, une colonne a peine plus claire que le fond : une lune
        // qui la traverse s'eteint.
        const end = times(dark, 0.97);
        pen.shape(times(dark, 0.45), (g) => {
            const a = pen.at([0, 0, 0]);
            const b = pen.at(end);
            const angle = Math.atan2(b.y - a.y, b.x - a.x);
            const ra = size * pen.unit * a.f;
            const rb = size * pen.unit * b.f;
            const side = (p, r, k) => [p.x - k * r * Math.sin(angle), p.y + k * r * Math.cos(angle)];
            const fade = g.createLinearGradient(a.x, a.y, b.x, b.y);
            fade.addColorStop(0, 'rgb(120 140 190 / 34%)');
            fade.addColorStop(1, 'rgb(120 140 190 / 0%)');
            g.fillStyle = fade;
            g.beginPath();
            g.moveTo(...side(a, ra, 1));
            g.lineTo(...side(b, rb, 1));
            g.lineTo(...side(b, rb, -1));
            g.lineTo(...side(a, ra, -1));
            g.fill();
        });

        // Vers la Terre : des tirets, et une pointe.
        const dashes = [];
        for (let d = 1.6; d <= 28.4; d += 0.55) {
            dashes.push([d / JUPITER_RADIUS, 0, 0]);
        }
        pen.line(dashes, { color: '#5fa8ff', thick: 1.1, alpha: (i) => (i % 2 === 0 ? 0.8 : 0) });
        const tip = [28.6 / JUPITER_RADIUS, 0, 0];
        pen.line([[27 / JUPITER_RADIUS, 0.8 / JUPITER_RADIUS, 0], tip, [27 / JUPITER_RADIUS, -0.8 / JUPITER_RADIUS, 0]], {
            color: '#5fa8ff', thick: 1.6
        });

        const jupiter = pen.ball([0, 0, 0], size, { bands: BANDS.Jupiter, pole: [0, 0, 1], light, least: 4 });
        const spots = MOONS.map(([key, wide, color]) => {
            const moon = moons[key];
            const p = world(arr(moon));
            const here = place(p);
            // L'orbite est un cercle, a un centieme pres : celui que decrivent la
            // place et la vitesse de la lune.
            const u = unit(p);
            const w = unit(cross(cross(p, world([moon.vx, moon.vy, moon.vz])), p));
            const r = Math.hypot(here[0], here[1], here[2]);
            const count = 150;
            const ring = [];
            for (let i = 0; i <= count; i += 1) {
                const a = (i / count - 1) * 2 * Math.PI;
                ring.push([0, 1, 2].map((k) => r * (u[k] * Math.cos(a) + w[k] * Math.sin(a))));
            }
            const own = wide / JUPITER_RADIUS;
            pen.line(ring, { color, thick: 1.3, alpha: trail(count, 0.24), hole: { center: here, r: own } });
            // Dans l'ombre : du cote oppose au Soleil, a moins d'un rayon de l'axe.
            const along = dot(here, dark);
            const aside = Math.hypot(...here.map((x, k) => x - along * dark[k]));
            const hidden = along > 0 && aside < size;
            return [key, hidden, pen.ball(here, own, {
                bands: BANDS[key], pole: [0, 0, 1], light, dim: hidden ? 0.28 : 1, least: 2.6
            })];
        });

        pen.name(jupiter, t('planet.Jupiter'), { strong: true, color: '#f2c96d' });
        for (const [key, hidden, spot] of spots) {
            const name = t(`pl.moon.${key}`);
            pen.name(spot, hidden ? t('pl.jup.inShadow', { name }) : name, { color: hidden ? '#9aa7c2' : '#e6ebf5' });
        }
        const home = pen.at(tip);
        pen.name({ x: home.x, y: home.y, r: 3 }, t('pl.jup.toEarth'), { color: '#9ccaff' });
    };
}

/** Instant decale d'un nombre de jours, borne a deux siecles autour de maintenant. */
export function dateAfter(now, days) {
    return new Date(now.getTime() + Math.max(-73000, Math.min(73000, days)) * DAY_MS);
}
