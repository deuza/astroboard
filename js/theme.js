// =============================================================================
// Astro 1.0.0 - mode nuit pose avant le premier affichage
//
// Ce petit fichier est charge dans l'en-tete, sans attendre le reste : la page
// ne montre donc jamais le theme normal, meme un instant, a qui a choisi le
// mode nuit. Ce n'est volontairement pas un module : un module attendrait la
// fin de la lecture du document.
// =============================================================================

try {
    if (window.localStorage.getItem('astro.theme') === 'night') {
        document.documentElement.classList.add('night');
    }
} catch {
    // Stockage refuse par le navigateur : pas de choix memorise a reprendre.
}
