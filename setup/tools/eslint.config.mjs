// =============================================================================
// Astro Board - regles ESLint du projet (ESLint 9 ou plus, configuration "flat")
//
// Ce fichier ne sert qu'au developpement : la page n'en a pas besoin. Il ne
// depend d'aucun paquet en dehors d'ESLint lui-meme. Usage, depuis la racine
// du projet :
//
//     eslint --config setup/tools/eslint.config.mjs js setup/tools
//
// Deux regles traduisent des engagements du projet :
//   - aucune injection de HTML : innerHTML, outerHTML, insertAdjacentHTML et
//     document.write sont interdits, la page se construit noeud par noeud ;
//   - aucun code evalue : eval et new Function sont interdits, ce que la
//     politique de securite de index.html impose de toute facon.
// =============================================================================

const browserGlobals = {
    window: 'readonly',
    document: 'readonly',
    navigator: 'readonly',
    console: 'readonly',
    fetch: 'readonly',
    URL: 'readonly',
    URLSearchParams: 'readonly',
    Intl: 'readonly',
    Node: 'readonly',
    Image: 'readonly',
    ImageData: 'readonly',
    performance: 'readonly',
    requestAnimationFrame: 'readonly',
    cancelAnimationFrame: 'readonly',
    ResizeObserver: 'readonly',
    devicePixelRatio: 'readonly'
};

const nodeGlobals = {
    process: 'readonly',
    console: 'readonly',
    URL: 'readonly',
    Buffer: 'readonly'
};

const rules = {
    // Erreurs probables.
    'no-undef': 'error',
    'no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'none' }],
    'no-use-before-define': ['error', { functions: false, classes: true, variables: true }],
    'no-shadow': 'error',
    'no-redeclare': 'error',
    'no-dupe-keys': 'error',
    'no-dupe-args': 'error',
    'no-duplicate-case': 'error',
    'no-unreachable': 'error',
    'no-constant-condition': 'error',
    'no-self-assign': 'error',
    'no-self-compare': 'error',
    'no-unsafe-negation': 'error',
    'no-unsafe-optional-chaining': 'error',
    'no-loss-of-precision': 'error',
    'no-fallthrough': 'error',
    'no-empty': ['error', { allowEmptyCatch: false }],
    'use-isnan': 'error',
    'valid-typeof': 'error',
    'array-callback-return': 'error',
    'no-await-in-loop': 'off',
    'require-atomic-updates': 'off',

    // Style de code.
    eqeqeq: ['error', 'always'],
    curly: ['error', 'all'],
    'no-var': 'error',
    'prefer-const': 'error',
    'no-implicit-globals': 'error',
    'no-throw-literal': 'error',
    'no-useless-return': 'error',
    'no-else-return': 'off',
    'no-lonely-if': 'error',
    'no-nested-ternary': 'off',
    'default-case-last': 'error',
    'dot-notation': 'error',

    // Engagements du projet.
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    'no-restricted-properties': ['error',
        { property: 'innerHTML', message: 'Construisez les noeuds avec h() et s() : aucune injection de HTML.' },
        { property: 'outerHTML', message: 'Construisez les noeuds avec h() et s() : aucune injection de HTML.' },
        { property: 'insertAdjacentHTML', message: 'Construisez les noeuds avec h() et s() : aucune injection de HTML.' },
        { object: 'document', property: 'write', message: 'Construisez les noeuds avec h() et s().' },
        { object: 'document', property: 'writeln', message: 'Construisez les noeuds avec h() et s().' }
    ],
    'no-restricted-globals': ['error',
        { name: 'XMLHttpRequest', message: 'Utilisez fetch, et seulement vers le serveur de la page.' },
        { name: 'WebSocket', message: 'La page ne contacte que son propre serveur, en lecture.' },
        { name: 'EventSource', message: 'La page ne contacte que son propre serveur, en lecture.' }
    ]
};

export default [
    {
        files: ['js/**/*.js'],
        languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: browserGlobals },
        linterOptions: { reportUnusedDisableDirectives: 'error' },
        rules
    },
    {
        files: ['setup/tools/**/*.mjs'],
        languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: nodeGlobals },
        linterOptions: { reportUnusedDisableDirectives: 'error' },
        rules
    }
];
