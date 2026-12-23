// =============================================================================
// Astro 1.0.0 - point d'entree du regroupement de satellite.js
//
// lib/satellite.min.js ne contient que les fonctions dont la page a besoin.
// Elles sont prises une a une dans le dossier dist/ du paquet : son fichier
// principal reexporte aussi un module WebAssembly, inutile ici.
//
// Pour refaire lib/satellite.min.js, dans un dossier de travail vide ou vous
// aurez copie ce fichier et satellite-banner.txt :
//
//   npm install --ignore-scripts satellite.js@7.2.0 esbuild@0.28.2
//   npx esbuild satellite-entry.mjs --bundle --format=esm --minify \
//       --target=es2020 --legal-comments=none \
//       "--banner:js=$(cat satellite-banner.txt)" --outfile=satellite.min.js
//
// Avec ces deux versions, le fichier obtenu est identique, octet pour octet,
// a celui qui est livre : son empreinte SHA-256 figure dans catalog/README.md.
// =============================================================================

export { twoline2satrec } from './node_modules/satellite.js/dist/io.js';
export { propagate, gstime } from './node_modules/satellite.js/dist/propagation.js';
export {
    eciToGeodetic, eciToEcf, geodeticToEcf, ecfToLookAngles, degreesLat, degreesLong
} from './node_modules/satellite.js/dist/transforms.js';
export { sunPos } from './node_modules/satellite.js/dist/sun.js';
export { shadowFraction } from './node_modules/satellite.js/dist/shadow.js';
