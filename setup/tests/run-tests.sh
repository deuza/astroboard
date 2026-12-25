#!/bin/sh
# =============================================================================
# Tests hors ligne d'astro-fetch
#
# Aucun acces reseau, aucune cle reelle : curl et logger sont remplaces par
# les doublures du dossier bin/, qui servent les jeux d'essai de fixtures/.
# Rien n'est ecrit hors d'un dossier temporaire, efface en fin de course.
#
# Usage
#   sh run-tests.sh                  avec le shell "sh" du systeme
#   SH=dash sh run-tests.sh          avec un autre shell (bash, "busybox sh"...)
#
# Lancez-les sous un utilisateur ordinaire, astro-fetch refusant root :
#   runuser -u www-data -- sh run-tests.sh
#
# Sortie : une ligne "ok" ou "not ok" par controle, puis un bilan. Le code de
# retour vaut 0 si tout passe, 1 sinon.
# =============================================================================

# Les fonctions de controle sont passees par leur nom a la fonction t :
# l'analyseur ne peut pas le voir et les croit inaccessibles (SC2317). Les
# filtres jq sont entre apostrophes a dessein : le shell n'a rien a y
# developper (SC2016).
# shellcheck disable=SC2317,SC2016

set -u
LC_ALL=C
export LC_ALL
umask 022

# CDPATH est neutralise le temps du cd : herite de l'environnement, il ferait
# afficher a cd le dossier atteint et fausserait le chemin releve.
HERE=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd) || exit 2
SCRIPT=$HERE/../astro-fetch
EXAMPLE=$HERE/../astro.conf.example
EXAMPLE_SITE=$HERE/../site.conf.example
EXAMPLE_CITIES=$HERE/../astro-sites.example
LEARN_LINKS=$HERE/../tools/learn-links
LEARN_CATALOG=$HERE/../../catalog/learn.json
FIX=$HERE/fixtures
SH=${SH:-sh}
# Lance par runuser depuis /root, ce script n'aurait pas acces a son dossier de
# depart, et find s'en plaindrait : tous les chemins sont absolus, on en sort.
cd / || exit 2

if [ "$(id -u)" -eq 0 ]; then
    printf 'Ces tests se lancent sous un utilisateur ordinaire, par exemple :\n' >&2
    printf '  runuser -u www-data -- sh %s\n' "$0" >&2
    exit 2
fi
for _dep in jq flock awk sed tr od wc cmp gzip grep; do
    command -v "$_dep" > /dev/null 2>&1 || {
        printf 'commande introuvable : %s\n' "$_dep" >&2
        exit 2
    }
done

# Garde-fou : ces tests ne doivent jamais toucher au reseau. Si le shell ne
# trouve pas la doublure de curl en premier (droit d'execution perdu a la
# copie, montage noexec), le vrai curl partirait a sa place : on s'arrete
# avant le premier appel.
# shellcheck disable=SC2086  # $SH peut contenir deux mots, comme "busybox sh"
if [ "$(env PATH="$HERE/bin:$PATH" $SH -c 'command -v curl' 2> /dev/null)" != "$HERE/bin/curl" ]; then
    printf 'doublure inutilisable : %s/bin/curl\n' "$HERE" >&2
    printf 'Verifiez son droit d execution (chmod 755) : sans elle, les tests\n' >&2
    printf 'appelleraient le vrai curl. Abandon.\n' >&2
    exit 2
fi

# Dossier de travail : son chemin doit rester simple, astro-fetch refuse les
# chemins exotiques.
_tmp=${TMPDIR:-/tmp}
case $_tmp in
    *[!A-Za-z0-9/._-]*) _tmp=/tmp ;;
esac
# Un TMPDIR herite d'un autre compte n'est pas inscriptible ici : c'est le cas
# sous runuser quand root a le sien (libpam-tmpdir). Repli sur /tmp.
if [ ! -d "$_tmp" ] || [ ! -w "$_tmp" ] || [ ! -x "$_tmp" ]; then
    _tmp=/tmp
fi
WORK=${_tmp%/}/astro-tests.$$
(umask 077 && mkdir "$WORK") || {
    printf 'creation impossible : %s\n' "$WORK" >&2
    exit 2
}
HOLDER=''
cleanup() {
    if [ -n "$HOLDER" ]; then kill "$HOLDER" 2> /dev/null; fi
    chmod -R u+w "$WORK" 2> /dev/null
    rm -rf "$WORK"
}
trap cleanup EXIT
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM

# Fausses cles, de la forme de celles des trois services.
K_NASA=FAUSSEcleNASApourLESTESTS0000000000000000
K_N2YO=FAUSSE-CLEN2Y-POURLE-STES
K_MF=fausse.cle_METEOFRANCE+pour/les-tests==

# Une apostrophe, pour les valeurs de test qui en contiennent.
APOS="'"

# Horloge des tests : 23 decembre 2026 a 01:20 UTC, peu apres la capture des
# jeux d'essai.
T0=1797988800

# Arborescence de test. DATA recoit les fichiers generaux, SDATA ceux du site
# d'essai courant, que use_site designe.
DATA=$WORK/web/data
SITES=$WORK/sites
STUB=$WORK/stub
CONF=$WORK/astro.conf
SID=essai
SFILE=$SITES/10-essai.conf
SDATA=$DATA/sites/$SID
CLOCK=$T0
RC=0
N=0
FAILED=0

# Cles de la conf de l'application : setc s'en sert pour choisir le fichier a
# modifier.
APP_KEYS_T='WEB_DIR SITES_DIR LANG_DEFAULT SAT_IDS KEY_NASA KEY_N2YO KEY_MF SHOW_APOD DEDICATED_TO'

# --- Outils ------------------------------------------------------------------

pass() {
    N=$((N + 1))
    printf 'ok %d - %s\n' "$N" "$1"
}

fail() {
    N=$((N + 1))
    FAILED=$((FAILED + 1))
    printf 'not ok %d - %s\n' "$N" "$1"
    if [ -n "${2:-}" ]; then printf '#     %s\n' "$2"; fi
}

# skip DESCRIPTION MOTIF : controle saute, compte comme reussi.
skip() {
    N=$((N + 1))
    printf 'ok %d - %s # saute : %s\n' "$N" "$1" "$2"
}

section() {
    printf '# %s\n' "$1"
}

# t DESCRIPTION COMMANDE... : controle reussi si la commande reussit.
t() {
    _t_d=$1
    shift
    if "$@" > "$WORK/t.out" 2>&1; then
        pass "$_t_d"
    else
        fail "$_t_d" "$(head -n 2 "$WORK/t.out" | tr '\n' ' ')"
    fi
}

# tj DESCRIPTION FICHIER FILTRE : controle reussi si le filtre jq est vrai sur
# ce fichier du site d'essai courant.
tj() {
    if jq -e "$3" "$SDATA/$2" > /dev/null 2>&1; then
        pass "$1"
    else
        fail "$1" "filtre faux sur sites/$SID/$2"
    fi
}

# tg DESCRIPTION FICHIER FILTRE : le meme controle sur un fichier general.
tg() {
    if jq -e "$3" "$DATA/$2" > /dev/null 2>&1; then
        pass "$1"
    else
        fail "$1" "filtre faux sur $2"
    fi
}

not() {
    if "$@"; then return 1; fi
    return 0
}

rc_is() { [ "$RC" -eq "$1" ]; }
out_has() { grep -q -e "$1" "$WORK/out"; }
err_has() { grep -q -e "$1" "$WORK/err"; }
log_has() { [ -f "$STUB/logger.log" ] && grep -q -e "$1" "$STUB/logger.log"; }
silent() { [ ! -s "$WORK/out" ] && [ ! -s "$WORK/err" ]; }
req_has() { [ -f "$STUB/requests.log" ] && grep -q -e "$1" "$STUB/requests.log"; }

# nreq MOTIF : nombre de requetes dont la route correspond au motif.
nreq() {
    if [ -f "$STUB/requests.log" ]; then
        awk -F '\t' -v r="$1" '$1 ~ r { n++ } END { print n + 0 }' "$STUB/requests.log"
    else
        echo 0
    fi
}
nreq_is() { [ "$(nreq "$1")" -eq "$2" ]; }
# forget : oublie les requetes et le journal. Celui-ci est d'abord recopie : le
# dernier controle y cherche les cles, toutes les pannes comprises.
forget() {
    cat "$STUB/logger.log" >> "$WORK/journal" 2> /dev/null
    rm -f "$STUB/requests.log" "$STUB/logger.log"
}

# routes : liste triee des routes demandees, sur une ligne.
routes() {
    if [ -f "$STUB/requests.log" ]; then
        cut -f 1 "$STUB/requests.log" | sort | tr '\n' ' ' | sed 's/ $//'
    fi
}
routes_are() { [ "$(routes)" = "$1" ]; }

# scopes : titres des portees affiches par la derniere commande, sur une ligne.
scopes() {
    grep -E '^\[' "$WORK/out" | tr '\n' ' ' | sed 's/ $//'
}
scopes_are() { [ "$(scopes)" = "$1" ]; }

rule() {
    rm -f "$STUB/rules/.$1"
    printf '%s\n' "$2" > "$STUB/rules/$1"
}
norules() { rm -f "$STUB/rules"/* "$STUB/rules"/.[a-z]*; }

# follows ROUTE 0|1 : toutes les demandes de cette route suivaient (1), ou non
# (0), les redirections. Il en faut au moins une.
follows() {
    awk -F '\t' -v r="$1" -v f="$2" '$1 ~ r { n++; if ($4 != f) { bad = 1 } } END { exit (n == 0 || bad) }' "$STUB/requests.log"
}

# photos MOTIF : nombre de fichiers de data/ dont le nom correspond au motif.
photos() { find "$DATA" -maxdepth 1 -name "$1" | wc -l | tr -d ' '; }

# cited_exist FICHIER : toute photo que cite ce JSON est en place.
cited_exist() {
    jq -r '(.frames, .photos) | arrays | .[] | .file, .thumb | strings' "$DATA/$1" > "$WORK/cited" || return 1
    [ -s "$WORK/cited" ] || return 1
    while IFS= read -r _ce_f; do
        [ -s "$DATA/$_ce_f" ] || return 1
    done < "$WORK/cited"
}

# use_site IDENT FICHIER : designe le site d'essai courant, celui que visent
# tj, setc, all_exist et none_exist.
use_site() {
    SID=$1
    SFILE=$SITES/$2
    SDATA=$DATA/sites/$SID
}

# setc CLE VALEUR : remplace ou ajoute un reglage, dans la conf de
# l'application ou dans le fichier du site courant selon la cle.
setc() {
    case " $APP_KEYS_T " in
        *" $1 "*) _sc_f=$CONF ;;
        *) _sc_f=$SFILE ;;
    esac
    grep -v "^$1=" "$_sc_f" > "$_sc_f.new"
    printf '%s=%s\n' "$1" "$2" >> "$_sc_f.new"
    mv "$_sc_f.new" "$_sc_f"
}

# site_add FICHIER LIGNE... : ecrit un autre fichier de site.
site_add() {
    _sa_f=$SITES/$1
    shift
    printf '%s\n' "$@" > "$_sa_f"
}

# fresh : repart d'un environnement vierge : une application et un site
# d'essai, toutes sources actives, position par defaut (Paris).
fresh() {
    forget
    chmod -R u+w "$WORK/web" 2> /dev/null
    rm -rf "$WORK/web" "$STUB" "$WORK/keys" "$SITES"
    mkdir -p "$DATA" "$STUB/rules" "$WORK/keys" "$SITES"
    printf '%s\n' "$K_NASA" > "$WORK/keys/nasa.key"
    printf '%s\n' "$K_N2YO" > "$WORK/keys/space.key"
    printf '%s\n' "$K_MF" > "$WORK/keys/meteofrance.key"
    CLOCK=$T0
    use_site essai 10-essai.conf
    cat > "$CONF" << EOF
# conf d'application de test
WEB_DIR=$WORK/web
SITES_DIR=$SITES
KEY_NASA=$WORK/keys/nasa.key
KEY_N2YO=$WORK/keys/space.key
KEY_MF=$WORK/keys/meteofrance.key
EOF
    cat > "$SFILE" << EOF
# site de test : toutes les sources actives, position par defaut (Paris)
SITE_NAME=Paris
SITE_TZ=Europe/Paris
WEATHER_MODEL=meteofrance_seamless
METAR_ID=LFPO
MF_STATION_TEMP=99001001
MF_STATION_WIND=99002001
MF_STATION_VISI=99003001
CLOUD_IMAGE=eumetsat
EOF
}

# examples : remplace la conf de test par les deux exemples livres, seuls les
# chemins etant adaptes au dossier de travail.
examples() {
    rm -f "$SITES"/*.conf
    {
        cat "$EXAMPLE"
        printf 'WEB_DIR=%s\nSITES_DIR=%s\nKEY_NASA=%s\nKEY_N2YO=%s\nKEY_MF=%s\n' \
            "$WORK/web" "$SITES" "$WORK/keys/nasa.key" "$WORK/keys/space.key" "$WORK/keys/meteofrance.key"
    } > "$CONF"
    use_site exemple 10-exemple.conf
    cp "$EXAMPLE_SITE" "$SFILE"
}

# run ARGUMENTS... : lance astro-fetch avec les doublures et l'horloge de test.
run() {
    RC=0
    # shellcheck disable=SC2086  # $SH peut contenir deux mots, comme "busybox sh"
    env PATH="$HERE/bin:$PATH" STUB_DIR="$STUB" STUB_FIXTURES="$FIX" \
        STUB_KEY_NASA="$K_NASA" STUB_KEY_N2YO="$K_N2YO" STUB_KEY_MF="$K_MF" \
        ASTRO_NOW="$CLOCK" ASTRO_LOCK_WAIT=1 \
        $SH "$SCRIPT" -c "$CONF" "$@" > "$WORK/out" 2> "$WORK/err" || RC=$?
    cat "$WORK/out" "$WORK/err" >> "$WORK/journal"
}

same_file() { cmp -s "$1" "$2"; }

# all_exist FICHIER... : tous presents et non vides dans le dossier du site.
all_exist() {
    for _ae in "$@"; do
        [ -s "$SDATA/$_ae" ] || return 1
    done
    return 0
}

# none_exist FICHIER... : aucun present dans le dossier du site.
none_exist() {
    for _ne in "$@"; do
        [ ! -e "$SDATA/$_ne" ] || return 1
    done
    return 0
}

# g_none FICHIER... : aucun present parmi les fichiers generaux.
g_none() {
    for _gn in "$@"; do
        [ ! -e "$DATA/$_gn" ] || return 1
    done
    return 0
}

# mf_key_in_header_only : la cle Meteo-France n'apparait dans aucune URL.
mf_key_in_header_only() {
    awk -F '\t' -v k="$K_MF" '$1 ~ /^mf/ { n++; if (index($2, k)) bad = 1; if (!index($3, k)) bad = 1 }
        END { exit (bad || n == 0) }' "$STUB/requests.log"
}
no_tmp_left() { [ -z "$(find "$DATA" -name '.astro-tmp.*' 2> /dev/null)" ]; }

# secret_free : aucune des trois cles dans les fichiers et dossiers donnes.
secret_free() {
    for _sf in "$@"; do
        [ -e "$_sf" ] || continue
        for _k in "$K_NASA" "$K_N2YO" "$K_MF"; do
            if grep -r -q -F -e "$_k" "$_sf" 2> /dev/null; then
                printf 'cle trouvee dans %s\n' "$_sf"
                return 1
            fi
        done
    done
    return 0
}

# Certains shells (busybox) preferent leur propre logger a celui du PATH : les
# controles sur le journal systeme sont alors sautes.
JOURNAL=1
# shellcheck disable=SC2086
if [ "$(env PATH="$HERE/bin:$PATH" $SH -c 'command -v logger' 2> /dev/null)" != "$HERE/bin/logger" ]; then
    JOURNAL=0
fi

# tlog DESCRIPTION MOTIF : controle sur le contenu du journal systeme.
tlog() {
    if [ "$JOURNAL" -eq 1 ]; then
        t "$1" log_has "$2"
    else
        skip "$1" "ce shell n'appelle pas le logger du PATH"
    fi
}

printf '# astro-fetch : tests hors ligne (shell : %s)\n' "$SH"

# =============================================================================
section "Configuration"
# =============================================================================

fresh
run check
t "check accepte une conf complete" rc_is 0
t "check annonce Paris par defaut" out_has 'Paris par defaut'
t "check compte 1 site et 18 sources actives" out_has '1 site(s), 18 source(s) active(s), 0 eteinte(s)'
t "check presente les sources generales, puis le site" scopes_are '[general] [site essai]'

fresh
examples
run check
t "les exemples de conf livres sont valides" rc_is 0
t "les exemples de conf activent 15 sources et en eteignent 3" out_has '15 source(s) active(s), 3 eteinte(s)'
t "les exemples de conf eteignent meteofrance, metar et clouds" \
    test "$(grep -c -E '^source +(meteofrance|metar|clouds) +eteinte' "$WORK/out")" -eq 3

# L'extrait Apache et l'exemple nginx posent les memes en-tetes de securite,
# avec les memes valeurs : qui en change un doit changer l'autre. Chaque ligne
# donne l'en-tete, sa valeur, s'il est livre actif ou commente, et s'il part
# toujours ou en HTTPS seulement. Cote nginx, une valeur ecrite comme une
# variable est lue dans son bloc map.
headers_of() {
    case $1 in
        apache)
            sed -n 's/^ *\(#\{0,1\}\)Header always set \([A-Za-z-]*\) "\([^"]*\)"\(.*\)$/\2|\3|\1|\4/p' \
                "$HERE/../apache-astro.conf.example" |
                sed -e 's/|#|/|commente|/' -e 's/||/|actif|/' -e 's/| "expr=%{HTTPS} == .on."$/|https/' -e 's/|$/|toujours/'
            ;;
        nginx)
            awk '
                /^map \$https \$/ { name = $3; next }
                name != "" && $1 == "on" { value[name] = $2; gsub(/[";]/, "", value[name]); next }
                /^}/ { name = "" }
                /^ *#?add_header / && $2 != "Cache-Control" {
                    state = ($1 ~ /^#/) ? "commente" : "actif"
                    line = $0; sub(/^ *#?add_header [A-Za-z-]+ /, "", line)
                    if (line ~ /^"/) { sub(/^"/, "", line); sub(/" always;$/, "", line); print $2 "|" line "|" state "|toujours" }
                    else { var = $3; print $2 "|" value[var] "|" state "|https" }
                }' "$HERE/../nginx-astro.conf.example"
            ;;
    esac | sort
}
t "apache et nginx : huit en-tetes de securite chacun" \
    test "$(headers_of apache | wc -l | tr -d ' ')$(headers_of nginx | wc -l | tr -d ' ')" = 88
t "apache et nginx : memes en-tetes, memes valeurs" test "$(headers_of apache)" = "$(headers_of nginx)"
# Un add_header ecrit dans un bloc location ferait oublier a ce bloc tous ceux
# du serveur.
t "nginx : neuf lignes d en-tete, toutes au niveau du serveur" \
    test "$(grep -c -E '^ *#?add_header ' "$HERE/../nginx-astro.conf.example")$(grep -c -E '^    #?add_header ' "$HERE/../nginx-astro.conf.example")" = 99

# Les cinq lieux d'exemple : l'application marche telle quelle avec eux.
fresh
rm -f "$SITES"/*.conf
cp "$EXAMPLE_CITIES"/*.conf "$SITES/"
run check
t "les lieux d'exemple sont valides" rc_is 0
t "lieux d'exemple : cinq lieux, 50 sources actives" out_has '5 site(s), 50 source(s) active(s), 8 eteinte(s)'
t "lieux d'exemple : deux altitudes donnees, un lieu sans aerodrome" \
    test "$(grep -c -E '^source +elevation +eteinte +valeur fournie par la conf' "$WORK/out")$(grep -c -E '^source +metar +eteinte' "$WORK/out")" = 21
t "lieux d'exemple : le materiel du lieu vitrine, des jumelles au capteur" \
    test "$(sed -n '/^\[site paranal\]/,/^\[site tromso\]/p' "$WORK/out" | grep -c '^materiel ')" -eq 9
run all
t "lieux d'exemple : tout se collecte" rc_is 0
tg "lieux d'exemple : ordre et fuseaux" app.json \
    '[.sites[] | "\(.id) \(.tz)"] == ["paris Europe/Paris", "washington America/New_York", "flagstaff America/Phoenix", "paranal America/Santiago", "tromso Europe/Oslo"]'
tg "lieux d'exemple : un nom garde sa lettre hors ASCII" app.json '.sites[4].name == "Troms\u00f8"'
t "lieux d'exemple : un aerodrome pour quatre d'entre eux" \
    test "$(cd "$DATA/sites" && jq -r '.id' paris/metar.json washington/metar.json flagstaff/metar.json tromso/metar.json | tr '\n' ' ')" = 'LFPO KDCA KFLG ENTC '
t "lieux d'exemple : pas de bulletin pour le lieu sans aerodrome" test ! -e "$DATA/sites/paranal/metar.json"
# Les valeurs que la documentation des exemples annonce : position publiee,
# fond de ciel, classe et grossissement de chaque instrument.
t "lieux d'exemple : position, ciel et materiel de chacun" \
    jq -e -s 'map([.id, .site.lat, .site.lon, .observing.sqm, .observing.bortle, [.observing.instruments[] | .magnification // .kind]]) == [["paris", 48.85, 2.35, 17.5, "8-9", [10]], ["washington", 38.9, -77.04, 17.5, "8-9", [30, 75]], ["flagstaff", 35.2, -111.67, 20.2, "4-5", [8, 48, 120]], ["paranal", -24.63, -70.41, 21.7, "1", [2.1, 10, 15, 24, 70, 81, 58, 200, "camera"]], ["tromso", 69.65, 18.96, 19, "6-7", [2.1, 7]]]' \
    "$DATA/sites/paris/site.json" "$DATA/sites/washington/site.json" "$DATA/sites/flagstaff/site.json" \
    "$DATA/sites/paranal/site.json" "$DATA/sites/tromso/site.json"
t "lieux d'exemple : l'altitude donnee est publiee telle quelle" \
    jq -e '.site.alt == 2635 and .site.alt_source == "conf" and .observing.sqm == 21.7 and (.observing.instruments | length) == 9' \
    "$DATA/sites/paranal/site.json"

fresh
printf 'SITE_LATT=48.1\n' >> "$SFILE"
run check
t "une cle inconnue est refusee" rc_is 2
t "le message nomme le fichier et la cle inconnue" err_has '10-essai.conf : ligne [0-9]* : cle inconnue "SITE_LATT"'

fresh
printf 'COULEUR=bleu\n' >> "$CONF"
run check
t "une cle inconnue dans la conf de l'application est refusee" err_has 'astro.conf : ligne [0-9]* : cle inconnue "COULEUR"'

fresh
printf 'SITE_NAME=Ailleurs\nSITE_LABEL=Ada\nMETAR_ID=LFPG\n' >> "$CONF"
run check
t "un reglage de site dans la conf de l'application est refuse" rc_is 2
t "le message dit de le ranger dans un fichier de site" \
    err_has 'astro.conf : reglage(s) a ranger dans un fichier de site : SITE_NAME SITE_LABEL METAR_ID'

fresh
printf 'KEY_NASA=/tmp/x\n' >> "$SFILE"
run check
t "un reglage d'application dans un fichier de site est refuse" \
    err_has "10-essai.conf : reglage(s) a ranger dans la conf de l${APOS}application : KEY_NASA"

fresh
setc SITE_LAT 91
setc SITE_LON 2
run check
t "une latitude hors bornes est refusee" rc_is 2
t "le message nomme SITE_LAT" err_has 'SITE_LAT doit'

fresh
setc SITE_LAT 48.85
run check
t "une latitude sans longitude est refusee" rc_is 2

fresh
setc SITE_LAT 91
setc LANG_DEFAULT de
setc MF_STATION_TEMP 1234567
run check
t "toutes les erreurs, application et site, sont annoncees d'un coup" err_has '3 erreur(s)'

fresh
printf 'SITE_NAME="Paris\n' >> "$SFILE"
run check
t "un guillemet non ferme est refuse" err_has 'guillemet non ferme'

fresh
printf 'SITE_NAME="Paris" Colorado\n' >> "$SFILE"
run check
t "du texte apres un guillemet fermant est refuse" err_has 'texte inattendu'

fresh
setc BORTLE 10
run check
t "une classe de Bortle invalide est refusee" rc_is 2

fresh
setc SAT_IDS '"25544 iss"'
run check
t "un numero NORAD invalide est refuse" err_has 'numero NORAD'

if [ -d /usr/share/zoneinfo ]; then
    fresh
    setc SITE_TZ Europe/Parris
    run check
    t "un fuseau inconnu du systeme est refuse" err_has 'fuseau inconnu'
fi

fresh
_long=$(printf '%070d' 0)
setc DEDICATED_TO "$_long"
run check
t "une dedicace trop longue est refusee" err_has 'DEDICATED_TO depasse'

# Les longueurs se comptent en caracteres, pas en octets : soixante lettres
# accentuees, soit cent vingt octets en UTF-8, tiennent dans la dedicace.
_e=$(printf '\303\251')
_s60=''
_i=0
while [ "$_i" -lt 60 ]; do
    _s60=$_s60$_e
    _i=$((_i + 1))
done
fresh
setc DEDICATED_TO "\"$_s60\""
run kp
t "une dedicace de 60 lettres accentuees est acceptee" rc_is 0
tg "une dedicace de 60 lettres accentuees est publiee entiere" app.json '.dedicated_to | length == 60'
fresh
setc DEDICATED_TO "\"$_s60$_e\""
run check
t "une dedicace de 61 lettres accentuees est refusee" err_has 'DEDICATED_TO depasse 60 caracteres'
fresh
setc SITE_NAME "\"$_s60$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e\""
run kp
t "un nom de site de 80 lettres accentuees est accepte" rc_is 0
tj "un nom de site de 80 lettres accentuees est publie entier" site.json '.site.name | length == 80'
fresh
setc SITE_NAME "\"$_s60$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e\""
run check
t "un nom de site de 81 lettres accentuees est refuse" err_has 'SITE_NAME depasse 80 caracteres'
fresh
setc SITE_NAME '"  "'
run check
t "un nom de site fait d'espaces est refuse" err_has 'SITE_NAME ne peut pas etre vide'
_s40=${_s60#"$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e$_e"}
fresh
setc SITE_LABEL "\"$_s40\""
run kp
t "un texte de bouton de 40 lettres accentuees est accepte" rc_is 0
tg "un texte de bouton de 40 lettres accentuees est publie entier" app.json '.sites[0].label | length == 40'
fresh
setc SITE_LABEL "\"$_s40$_e\""
run check
t "un texte de bouton de 41 lettres accentuees est refuse" err_has 'SITE_LABEL depasse 40 caracteres'

fresh
RC=0
# shellcheck disable=SC2086
env PATH="$HERE/bin:$PATH" STUB_DIR="$STUB" $SH "$SCRIPT" -c "$WORK/absente.conf" check > "$WORK/out" 2> "$WORK/err" || RC=$?
t "une conf designee par -c mais absente est une erreur" rc_is 2
run nimporte
t "une commande inconnue est une erreur" rc_is 2
run check kp
t "check s'emploie seule" rc_is 2
run status
t "status sans collecte prealable le dit" out_has 'aucune collecte'
run -V
t "l'option -V donne la version" out_has '^astro-fetch 1\.0\.0$'
run -h
t "l'option -h donne l'aide" out_has '^Usage'
run -s ailleurs check
t "l'option -s refuse un site inconnu" err_has 'site inconnu : ailleurs'

# Un fichier de site ecrit a la francaise, sous Windows, avec des commentaires.
fresh
{
    printf 'SITE_NAME="L%sIsle-sur-Test"   # commentaire\r\n' "$APOS"
    printf 'SQM = 21,65\r\nBORTLE=4\t# tabulation\r\n'
    printf 'SITE_LAT=48,853412\r\nSITE_LON=2,348897 # virgules\r\nMIN_ALT=25\r\n'
} >> "$SFILE"
run kp
t "un fichier avec CRLF, virgules decimales et commentaires est lu" rc_is 0
tj "site.json reprend le nom entre guillemets, apostrophe comprise" site.json \
    ".site.name == \"L${APOS}Isle-sur-Test\""
tj "site.json reprend SQM, Bortle et la hauteur minimale" site.json \
    '.observing.sqm == 21.65 and .observing.bortle == "4" and .observing.min_alt == 25'
tj "site.json publie la position arrondie a 2 decimales" site.json \
    '.site.lat == 48.85 and .site.lon == 2.35 and .site.is_default == false'

fresh
setc SITE_NAME '"Saint-Exemple-des-Bois"'
setc SITE_LAT 48.853412
setc SITE_LON 2.348897
setc PUBLIC_ROUND 1
run check
t "check signale REQUEST_ROUND ramene a PUBLIC_ROUND" out_has 'REQUEST_ROUND ramene'
t "check n'affiche ni coordonnees, ni nom de lieu, ni identifiant de station" \
    not grep -q -E '48\.8|2\.3[45]|Saint-Exemple|LFPO|9900[123]001' "$WORK/out"

fresh
printf 'CLE "AVEC" GUILLEMETS\n' > "$WORK/keys/space.key"
run check
t "check signale une cle mal formee" out_has 'cle vide ou mal formee'
t "check ne recopie jamais le contenu d'une cle" not grep -q -e 'GUILLEMETS' "$WORK/out" "$WORK/err"

fresh
setc DEDICATED_TO '"Ada"'
setc LANG_DEFAULT en
run kp
tg "app.json : dedicace et langue imposee" app.json '.dedicated_to == "Ada" and .lang == "en"'

# =============================================================================
section "Sites : un fichier par site, Paris en repli"
# =============================================================================

fresh
rm -f "$SITES"/*.conf
run check
t "aucun fichier de site : check l'annonce" out_has 'aucun fichier \.conf dans .* : Paris par defaut'
t "aucun fichier de site : le site de repli prend le relais" scopes_are '[general] [site paris]'
run -v all
t "site de repli : all reussit" rc_is 0
tg "site de repli : app.json le signale" app.json \
    '.fallback == true and .sites == [{id: "paris", name: "Paris", tz: "Europe/Paris"}]'
use_site paris -
tj "site de repli : site.json regle sur Paris, sans source a identifiant" site.json \
    '.id == "paris" and .site.is_default == true and .site.lat == 48.86 and .site.lon == 2.35
     and .modules.metar == false and .modules.meteofrance == false and .modules.clouds == false and .modules.forecast == true'
t "site de repli : ses previsions sont collectees" all_exist forecast.json seeing.json passes.json

fresh
rm -rf "$SITES"
run check
t "dossier des sites absent : Paris en repli, sans erreur" rc_is 0
t "dossier des sites absent : check l'annonce" out_has 'Paris par defaut'

fresh
rm -f "$SITES"/*.conf
site_add 20-Amie.conf 'SITE_NAME=Amie'
site_add 10-maison.conf 'SITE_NAME=Maison'
site_add 2ciel.conf 'SITE_NAME=Ciel'
site_add notes.txt 'ceci n est pas un site'
site_add 30-vieux.conf.bak 'SITE_NAME=Vieux'
run check
t "identifiants tires des noms de fichiers : prefixe numerique retire, minuscules" \
    scopes_are '[general] [site maison] [site amie] [site 2ciel]'
t "seuls les fichiers .conf sont des sites" out_has '3 site(s)'
run kp
tg "app.json : les sites dans l'ordre des noms de fichiers" app.json \
    '[.sites[] | .id] == ["maison", "amie", "2ciel"] and [.sites[] | .name] == ["Maison", "Amie", "Ciel"] and .fallback == false'

site_add 40-maison.conf 'SITE_NAME=Double'
run check
t "deux fichiers pour un meme identifiant : refuse" err_has '40-maison.conf : identifiant "maison" deja pris'
rm -f "$SITES/40-maison.conf"
printf 'SITE_NAME=Espace\n' > "$SITES/ma ville.conf"
run check
t "nom de fichier avec une espace : refuse" err_has 'ma ville.conf : nom de fichier refuse'
rm -f "$SITES/ma ville.conf"
printf 'SITE_NAME=Cache\n' > "$SITES/.cache.conf"
run check
t "fichier cache : ignore" out_has '3 site(s)'

fresh
_i=11
while [ "$_i" -le 22 ]; do
    site_add "$_i-s$_i.conf" "SITE_NAME=S$_i"
    _i=$((_i + 1))
done
run check
t "plus de 12 sites : refuse" err_has '12 sites au plus, 13 fichiers trouves'
rm -f "$SITES/22-s22.conf"
run check
t "12 sites : acceptes" out_has '12 site(s)'

# =============================================================================
section "Collecte complete"
# =============================================================================

fresh
run -v all
t "all reussit" rc_is 0
t "all rafraichit les 18 sources" out_has '^bilan : 18 rafraichie(s), 0 en echec, 0 a jour, 0 eteinte(s)$'
t "all rend compte de chaque source" test "$(grep -c -E '^[a-z]+ +ok$' "$WORK/out")" -eq 18
t "all traite les sources generales, puis le site" scopes_are '[general] [site essai]'
t "all emet 42 requetes" nreq_is . 42
_missing=''
for _f in app status kp aurora sun tle neo apod earth mars; do
    jq -e '.schema == 1' "$DATA/$_f.json" > /dev/null 2>&1 || _missing="$_missing $_f"
done
t "les 10 fichiers JSON generaux sont presents et valides" test -z "$_missing"
_missing=''
for _f in site status elevation lights forecast grid air seeing meteofrance metar clouds passes; do
    jq -e '.schema == 1' "$SDATA/$_f.json" > /dev/null 2>&1 || _missing="$_missing $_f"
done
t "les 12 fichiers JSON du site sont presents et valides" test -z "$_missing"
tg "status.json general : 8 sources en etat ok" status.json \
    '[.sources[] | .state] | length == 8 and unique == ["ok"]'
tj "status.json du site : 10 sources en etat ok" status.json \
    '[.sources[] | .state] | length == 10 and unique == ["ok"]'
t "aucun dossier de travail ne reste" no_tmp_left
t "aucune cle dans data/, les sorties ni le journal" \
    secret_free "$DATA" "$WORK/out" "$WORK/err" "$STUB/logger.log"

tg "app.json : un site, 8 modules generaux, satellites" app.json \
    '.sites == [{id: "essai", name: "Paris", tz: "Europe/Paris"}] and .fallback == false
     and (.modules | length == 8 and ([.[]] | unique) == [true]) and .satellites == [25544, 48274, 20580]
     and .periods.kp == 900 and .version == "1.0.0"'
tg "app.json : langue automatique et pas de dedicace par defaut" app.json '.lang == "auto" and .dedicated_to == null'
tj "site.json : identifiant, position, fuseau, altitude lue" site.json \
    '.id == "essai" and .site == {name: "Paris", lat: 48.86, lon: 2.35, alt: 50, alt_source: "open-meteo", tz: "Europe/Paris", is_default: true}'
tj "site.json : 10 modules de site actifs, periodes" site.json \
    '(.modules | length == 10 and ([.[]] | unique) == [true]) and .periods.metar == 900 and .metar == "LFPO"'
tj "elevation.json" elevation.json '.elevation == 50 and .req == {lat: 48.86, lon: 2.35}'

tj "forecast : 216 heures a partir de la veille 00:00 UTC" forecast.json \
    '(.hourly.t | length) == 216 and .hourly.t[0] == 1797897600 and .hourly.t[1] == 1797901200'
tj "forecast : relais du modele principal vers best_match" forecast.json \
    '.models == ["meteofrance_seamless", "best_match"] and .hourly.model[0] == 0 and .hourly.model[-1] == 1
     and (.hourly.model | indices(0) | length) == 121'
tj "forecast : aucune valeur manquante apres le relais" forecast.json \
    '[.hourly.cloud, .hourly.cloud_low, .hourly.rh, .hourly.temp, .hourly.visibility, .hourly.jet]
     | flatten | length == 1296 and (map(select(type == "null")) | length) == 0'
t "forecast : chaque heure vient du premier modele qui la fournit" jq -e -n \
    --slurpfile raw "$FIX/om-forecast-2models.json" --slurpfile out "$SDATA/forecast.json" '
    $raw[0].hourly as $h | $out[0].hourly as $o
    | [range(0; $h.time | length) as $i
       | (if $h.cloud_cover_meteofrance_seamless[$i] != null
          then $h.cloud_cover_meteofrance_seamless[$i] else $h.cloud_cover_best_match[$i] end) == $o.cloud[$i]
         and $h.visibility_best_match[$i] == $o.visibility[$i]]
    | all'

tj "grid : 5 x 7 points sur l'emprise des lumieres, 72 heures" grid.json \
    '.rows == 5 and .cols == 7 and (.cloud | length) == 72 and (.cloud[0] | length) == 35 and .t[0] == 1797984000
     and .lats == [49.46, 49.16, 48.86, 48.56, 48.26] and .lons == [1.05, 1.48, 1.92, 2.35, 2.78, 3.22, 3.65]'
t "grid : le point central reprend la serie du lieu" jq -e -n \
    --slurpfile raw "$FIX/om-grid-2models.json" --slurpfile out "$SDATA/grid.json" '
    $raw[0][17].hourly as $h
    | [range(0; 72) as $i
       | (if $h.cloud_cover_low_meteofrance_seamless[$i] != null
          then $h.cloud_cover_low_meteofrance_seamless[$i] else $h.cloud_cover_low_best_match[$i] end)
         == $out[0].cloud_low[$i][17]]
    | all'
tj "air : 120 heures d'aerosols" air.json '(.hourly.t | length) == 120 and .hourly.aod[0] != null and .hourly.t[0] == 1797984000'
tj "seeing : heure d'initialisation et premier point" seeing.json \
    '.init == 1797962400 and (.series | length) == 24
     and .series[0] == {t: 1797973200, cloud: 9, seeing: 5, transparency: 3, lifted_index: 15, rh: 9, wind_dir: "NW", wind: 2, temp: 6, prec: "none"}'

tj "meteofrance : roles et noms des stations" meteofrance.json \
    '.roles == {temp: "99001001", wind: "99002001", visibility: "99003001"}
     and [.stations[] | .name] == ["ESSAI-TEMP", "ESSAI-VENT", "ESSAI-VISI"] and .stations[0].alt == 75'
tj "meteofrance : kelvins convertis en degres Celsius" meteofrance.json \
    '.stations[0].temp == 3.9 and .stations[0].dew == 3.5 and .stations[1].temp == 4.4 and .stations[2].temp == 5'
tj "meteofrance : heure de mesure en secondes Unix" meteofrance.json \
    '.stations[0].time == 1797979680 and .stations[0].stale == false'
tj "meteofrance : vent, rafales, visibilite, pression en hPa" meteofrance.json \
    '.stations[1].wind == 2.1 and .stations[1].gust == 3.2 and .stations[1].wind_dir == 270
     and .stations[2].visibility == 19890 and .stations[2].pressure == 1009.1 and .stations[2].pressure_msl == 1022.5
     and .stations[0].wind == null and .stations[0].visibility == null'
t "meteofrance : la cle part en en-tete, jamais dans l'URL" mf_key_in_header_only

tj "metar : station demandee, heure, visibilite 6 miles et plus" metar.json \
    '.id == "LFPO" and .time == 1797985800 and .visib == 6 and .visib_plus == true and .temp == 5 and .dewp == 4'
tj "metar : CAVOK sans couche, station non automatique" metar.json \
    '.cover == "CAVOK" and .clouds == [] and .auto == false'

tg "kp : 24 dernieres valeurs observees, heures UTC" kp.json \
    '(.observed | length) == 24 and .observed[-1] == {t: 1797973200, kp: 0.67}'
tg "kp : prevision complete avec sa nature" kp.json \
    '(.forecast | length) == 81 and .forecast[-1] == {t: 1798243200, kp: 2.33, kind: "predicted", scale: null}
     and ([.forecast[] | select(.kind == "estimated")] | length) == 8'

tg "aurora : hemisphere nord seul, valeurs non nulles, equateur exclu" aurora.json \
    '.hemispheres == ["north"] and (has("south") | not) and (.north.points | length) == 6654 and .north.max == 17
     and (.north.points | all(.[]; .[1] > 0 and .[2] > 0))'
tg "aurora : heures d'observation et de prevision" aurora.json '.observed == 1797988320 and .forecast == 1797993300'

tj "clouds : emprise, deux vues, calque" clouds.json \
    '.provider == "eumetsat" and .bbox == {lat_min: 43.86, lon_min: -9.05, lat_max: 53.86, lon_max: 13.75}
     and [.images[] | .id] == ["ir", "color"] and .overlay == "clouds-overlay.png" and .width == 900 and .height == 600'
tj "clouds : heure de prise de vue lue dans l'en-tete Warning" clouds.json \
    '.images[0].time == 1797987600 and .images[0].layer == "mtg_fd:ir105_hrfi" and .images[1].time == 1797987000'
t "clouds : les trois images sont en place" all_exist clouds-ir.jpg clouds-color.jpg clouds-overlay.png
t "sun : image copiee telle quelle" same_file "$DATA/sun.jpg" "$FIX/sun.jpg"
tj "lights : emprise de la carte" lights.json \
    '.bbox == {lat_min: 48.11, lon_min: 0.83, lat_max: 49.61, lon_max: 3.87} and .file == "lights.jpg" and .width == 800'
t "lights : image copiee telle quelle" same_file "$SDATA/lights.jpg" "$FIX/lights.jpg"

tj "passes : trois satellites, champs utiles seulement" passes.json \
    '(.sats | length) == 3 and .sats[0].id == 25544 and (.sats[0].passes | length) == 2
     and .sats[0].passes[0] == {start: 1798000000, start_az: 285, start_el: 12.5, max: 1798000300, max_az: 20, max_el: 45,
                                end: 1798000600, end_az: 110, end_el: 0.5, visible: 1798000400, duration: 200, mag: -1.5}'
tj "passes : magnitude 100000 rendue inconnue" passes.json \
    '.sats[1].name == "CSS (TIANHE-1)" and .sats[1].passes[0].mag == null and .sats[1].passes[0].visible == 1798040000'
t "passes : position arrondie et altitude lue dans l'URL" \
    req_has 'visualpasses/25544/48\.86/2\.35/50/10/60/&apiKey='
tg "tle : deux lignes de 69 caracteres par satellite" tle.json \
    '(.sats | length) == 3 and (.sats[0].line1 | startswith("1 25544U") and length == 69)
     and (.sats[1].line2 | startswith("2 48274") and length == 69)
     and (.sats[2].line2 | startswith("2 20580") and length == 69)'
tg "neo : 39 objets tries par distance, fenetre de 7 jours" neo.json \
    '(.objects | length) == 39 and .start == "2026-12-23" and .end == "2026-12-29"
     and .objects[0].miss_km <= .objects[1].miss_km and (.objects | all(.[]; .name | test("[()]") | not))'
t "neo : la cle recopiee par l'API a disparu" not grep -q -e 'api_key' -e 'links' "$DATA/neo.json"

tg "apod : date, titre, nature et page" apod.json \
    '.date == "2026-12-23" and .title == "Essai d\u0027une image du jour" and .media == "image"
     and .page == "https://science.nasa.gov/image-article/apod-2026-december-23-essai/"'
tg "apod : texte sans balise, entites decodees, ni titre ni annonce du lendemain" apod.json \
    '.text == "Texte d\u0027essai sur une n\u00e9buleuse, \u00e0 3 < 4 ann\u00e9es-lumi\u00e8re & plus.\nGalerie: d\u0027autres images"'
tg "apod : credit sans son etiquette" apod.json '.credit == "Pr\u00e9nom Nom (Club d\u0027essai)"'
tg "apod : description de l'image" apod.json '.alt == "Une n\u00e9buleuse rouge au milieu des \u00e9toiles."'
tg "apod : image demandee a 1600 pixels, nom de fichier code" apod.json \
    '.image == "https://assets.science.nasa.gov/dynamicimage/assets/science/cds/apod/apod/2026/december/Essai%20Jesli%C4%8Dky%2001.jpg?w=1600&h=1600&fit=clip"
     and .file == "apod.jpg" and .image_fetched == .fetched'
t "apod : image copiee telle quelle" same_file "$DATA/apod.jpg" "$FIX/sun.jpg"

tg "earth : trois photos dans l'ordre, les entrees inutilisables ecartees" earth.json \
    '[.frames[] | .id] == ["epic_1b_20261221005515", "epic_1b_20261221114528", "epic_1b_20261221181540"]
     and [.frames[] | .file] == ["earth-20261221-005027.jpg", "earth-20261221-114039.jpg", "earth-20261221-181051.jpg"]
     and .image_fetched == .fetched'
tg "earth : heure, point vise et distance du satellite" earth.json \
    '.frames[1] == {id: "epic_1b_20261221114528", t: 1797853239, lat: -29.08, lon: 7.9, km: 1500000, file: "earth-20261221-114039.jpg"}'
t "earth : photo demandee dans le dossier de son jour" req_has 'archive/natural/2026/12/21/jpg/epic_1b_20261221114528\.jpg'
t "earth : photos copiees telles quelles" same_file "$DATA/earth-20261221-181051.jpg" "$FIX/sun.jpg"

tg "mars : de vraies vues en couleurs, une par direction, la plus recente en tete" mars.json \
    '[.photos[] | .id] == ["NLF_0100_0000000001_000ECM_HORIZON", "ZL0_0100_0000000012_000EBY_ROCHER",
                           "FLF_0100_0000000007_000ECM_AVANT", "ZR0_0099_0000000014_000EBY_VEILLE"]
     and [.photos[] | .kind] == ["navcam", "mastcam", "front", "mastcam"]'
tg "mars : heure, jour martien, credit, fichiers" mars.json \
    '.photos[1] | .t == 1797964200 and .sol == 100 and .clock == "12:27" and .credit == "NASA/JPL-Caltech/ASU"
     and .file == "mars-ZL0_0100_0000000012_000EBY_ROCHER.jpg" and .thumb == "mars-ZL0_0100_0000000012_000EBY_ROCHERs.jpg"'
t "mars : la photo coupee en route a ete demandee, puis ecartee" test "$(nreq '^marsimg$') $(nreq '^marssmall$')" = '5 4'
t "mars : photos et vignettes en place" cited_exist mars.json
t "mars : la photo ecartee n'est pas gardee" test "$(photos 'mars-*.jpg')" -eq 8
t "les flux des services sans cle suivent les redirections" follows '^(apod|epic|marsnav|marsmast|sun|kpobs|metar|forecast)$' 1
t "les images, non" follows '^(apodimg|epicimg|marsimg|marssmall)$' 0
t "ni aucune requete qui porte une cle" follows '^(neo|tle-|pass-|mf)' 0

run status
t "status affiche le tableau des sources" out_has '^SOURCE'
t "status donne l'etat de chaque source" test "$(grep -c ' ok ' "$WORK/out")" -eq 18
t "status presente les sources generales, puis le site" scopes_are '[general] [site essai]'

# Second passage : le calque et les noms de stations ne sont pas redemandes.
forget
run all
t "second all : calque des cotes, liste des stations et images inchangees repris" \
    nreq_is 'overlay|mfstations|apodimg|epicimg|marsimg|marssmall' 0
t "second all : 27 requetes" nreq_is . 27
CLOCK=$((T0 + 60))
run apod earth
for _f in apod earth; do
    tg "$_f : images inchangees, date de copie inchangee" $_f.json ".fetched == $((T0 + 60)) and .image_fetched == $T0"
done

# =============================================================================
section "Variantes"
# =============================================================================

fresh
setc WEATHER_MODEL best_match
setc METAR_ID kden
setc MF_STATION_TEMP 01014002
setc MF_STATION_WIND 01014002
setc MF_STATION_VISI ''
setc SAT_IDS '"25544 20580"'
run -v all
t "variante : all reussit" rc_is 0
tj "un seul modele : variables sans suffixe" forecast.json \
    '.models == ["best_match"] and (.hourly.cloud | length) == 216 and (.hourly.model | unique) == [0] and .hourly.jet[0] != null'
tj "un seul modele : grille complete" grid.json \
    '(.cloud | length) == 72 and (.cloud[0] | length) == 35 and (.cloud | flatten | map(select(type == "null")) | length) == 0'
tj "metar : code en minuscules accepte, trois couches, 10 miles et plus" metar.json \
    '.id == "KDEN" and (.clouds | length) == 3 and .clouds[0] == {cover: "FEW", base: 11000} and .visib == 10 and .visib_plus and .wgst == null'
tj "meteofrance : zero de tete conserve, temperature negative" meteofrance.json \
    '(.stations | length) == 1 and .stations[0].id == "01014002" and .stations[0].name == "ARBENT" and .stations[0].temp == -1.8
     and .roles == {temp: "01014002", wind: "01014002", visibility: null}'
t "meteofrance : une station citee deux fois n'est demandee qu'une fois" nreq_is '^mf-01014002$' 1
tj "passes : un satellite sans passage donne une liste vide" passes.json '.sats[1].id == 20580 and .sats[1].passes == []'

fresh
examples
run -v all
t "exemples de conf : all reussit" rc_is 0
t "exemples de conf : 15 sources rafraichies, 3 eteintes" out_has '^bilan : 15 rafraichie(s), 0 en echec, 0 a jour, 3 eteinte(s)$'
tj "exemples de conf : modele unique, sources eteintes connues de la page" site.json \
    '.weather.models == ["best_match"] and .modules.metar == false and .modules.clouds == false and .modules.meteofrance == false and .metar == null'

fresh
printf '  %s  \r\n' "$K_N2YO" > "$WORK/keys/space.key"
run passes
t "cle suivie d'espaces et d'un retour chariot : acceptee" rc_is 0

fresh
setc SITE_LAT -0.001
setc SITE_LON 179.95
run lights forecast
t "latitude arrondie a zero : pas de signe moins" req_has 'latitude=0\.00&longitude=179\.95&'
tj "emprise bornee a 180 degres de longitude" lights.json '.bbox.lon_max == 180 and .bbox.lat_min == -0.75'
setc SITE_LAT 89.6
setc SITE_LON 10
run lights
tj "emprise bornee a 90 degres de latitude" lights.json '.bbox.lat_max == 90 and .bbox.lon_min >= -180'

fresh
rule kpobs 'body kp-observed-legacy.json'
run kp
tg "kp : l'ancienne forme du produit (lignes avec en-tete) est lue" kp.json \
    '(.observed | length) == 24 and .observed[-1] == {t: 1797973200, kp: 0.67}'

fresh
setc SITE_LAT -33.92
setc SITE_LON 18.42
run aurora
tg "aurora : hemisphere sud pour une latitude negative" aurora.json \
    '.hemispheres == ["south"] and (has("north") | not) and (.south.points | length) == 11465 and .south.max == 13
     and (.south.points | all(.[]; .[1] < 0))'

# Chemin goes-east : heure de la derniere image demandee a GIBS.
fresh
setc SITE_LAT 39.8466
setc SITE_LON -104.6562
setc CLOUD_IMAGE goes-east
run -v clouds
t "goes-east : clouds reussit" rc_is 0
tj "goes-east : heure annoncee par GIBS retenue" clouds.json \
    '.provider == "goes-east" and .bbox == {lat_min: 34.85, lon_min: -114.43, lat_max: 44.85, lon_max: -94.89}
     and .images[0].time == 1797985800 and .images[1].time == 1797985800 and .images[0].layer == "GOES-East_ABI_Band13_Clean_Infrared"'
t "goes-east : image demandee avec son heure" req_has 'gibs-ir-time.*&TIME=2026-12-23T00:30:00Z'
forget
rule gibs-ir-time 'once body blank.jpg'
run clouds
tj "goes-east : image vide, repli sur l'heure precedente" clouds.json '.images[0].time == 1797985200 and .images[1].time == 1797985800'
t "goes-east : deux essais dates pour la vue infrarouge" nreq_is '^gibs-ir-time$' 2
forget
rule gibs-ir-time 'first 5 body blank.jpg'
run clouds
tj "goes-east : cinq images vides, remontee de cinquante minutes" clouds.json '.images[0].time == 1797982800 and .images[1].time == 1797985800'
t "goes-east : la sixieme heure demandee est la bonne" req_has 'gibs-ir-time.*&TIME=2026-12-22T23:40:00Z'
forget
rule gibs-ir-time 'body blank.jpg'
run clouds
tj "goes-east : toujours vide, repli sur l'image par defaut d'heure inconnue" clouds.json '.images[0].time == null'
t "goes-east : six essais dates, pas davantage" nreq_is '^gibs-ir-time$' 6
t "goes-east : image par defaut demandee sans heure" nreq_is '^gibs-ir$' 1

# =============================================================================
section "Vie privee"
# =============================================================================

fresh
setc SITE_LAT 48.853412
setc SITE_LON 2.348897
run all
t "position precise : all reussit" rc_is 0
t "aucune requete ne porte la position precise" not grep -q -E '48\.853|2\.348' "$STUB/requests.log"
t "les requetes portent la position arrondie a 0,01 degre" req_has 'latitude=48\.85&longitude=2\.35&'
t "7Timer et N2YO recoivent la meme position arrondie" \
    test "$(grep -c -E 'lon=2\.35&lat=48\.85&|visualpasses/[0-9]+/48\.85/2\.35/' "$STUB/requests.log")" -eq 4
t "aucun fichier de data/ ne contient la position precise" not grep -r -q -E '48\.8534|2\.3488' "$DATA"

fresh
setc SITE_LAT 48.853412
setc SITE_LON 2.348897
setc REQUEST_ROUND 1
run forecast
t "REQUEST_ROUND=1 : une decimale dans les requetes" req_has 'latitude=48\.9&longitude=2\.3&'
tj "REQUEST_ROUND=1 : la publication reste a 2 decimales" site.json '.site.lat == 48.85 and .site.lon == 2.35'

# Jamais plus de deux decimales, ni dans les requetes ni dans la publication :
# une valeur plus grande arrete tout, avant la moindre requete.
for _k in REQUEST_ROUND PUBLIC_ROUND; do
    for _v in 3 6; do
        fresh
        setc SITE_LAT 48.853412
        setc SITE_LON 2.348897
        setc "$_k" "$_v"
        run forecast
        t "$_k=$_v : refuse" rc_is 2
        t "$_k=$_v : le message nomme le reglage et sa plage" err_has "$_k doit valoir 0, 1 ou 2"
        t "$_k=$_v : aucune requete" nreq_is . 0
        t "$_k=$_v : rien de publie sur ce site" not test -e "$SDATA/site.json"
    done
done

# Flou : une decimale, puis aucune, partout.
fresh
setc SITE_LAT 48.853412
setc SITE_LON 2.348897
setc PUBLIC_ROUND 1
run all
t "PUBLIC_ROUND=1 : les sept requetes ponctuelles au dixieme de degre" \
    test "$(grep -c -E 'latitude=48\.9&longitude=2\.3([&[:space:]]|$)|lon=2\.3&lat=48\.9&|visualpasses/[0-9]+/48\.9/2\.3/' "$STUB/requests.log")" -eq 7
t "PUBLIC_ROUND=1 : aucune requete ne porte la position a 2 decimales" \
    not grep -q -E 'latitude=48\.85|longitude=2\.35|lat=48\.85|lon=2\.35|/48\.85/2\.35/' "$STUB/requests.log"
tj "PUBLIC_ROUND=1 : publication au dixieme de degre" site.json '.site.lat == 48.9 and .site.lon == 2.3'
tj "PUBLIC_ROUND=1 : les fichiers de donnees ne gardent que cette position" forecast.json '.req == {lat: 48.9, lon: 2.3}'
tj "PUBLIC_ROUND=1 : emprise des images centree sur la position floutee" lights.json \
    '.bbox.lat_min == 48.15 and .bbox.lat_max == 49.65'

fresh
setc SITE_LAT 48.853412
setc SITE_LON 2.348897
setc PUBLIC_ROUND 0
run forecast
t "PUBLIC_ROUND=0 : requetes au degre" req_has 'latitude=49&longitude=2&'
tj "PUBLIC_ROUND=0 : publication au degre" site.json '.site.lat == 49 and .site.lon == 2'

# =============================================================================
section "Pannes : le dernier fichier valide reste en place"
# =============================================================================

fresh
run all
mkdir "$WORK/ref" "$WORK/refg"
cp "$SDATA"/*.json "$SDATA"/*.jpg "$SDATA"/*.png "$WORK/ref/"
cp "$DATA"/*.json "$DATA"/*.jpg "$WORK/refg/"
CLOCK=$((T0 + 60))

rule metar 'http 500'
run metar
t "HTTP 500 : code de retour 1" rc_is 1
t "sous cron : rien sur les sorties" silent
tlog "sous cron : l'echec part dans le journal, avec le nom du site" \
    'essai/metar : echec (HTTP 500), dernier fichier valide conserve'
t "HTTP 500 : fichier precedent intact" same_file "$SDATA/metar.json" "$WORK/ref/metar.json"
tj "HTTP 500 : etat en erreur, heure du dernier succes gardee" status.json \
    ".sources.metar | .state == \"error\" and .msg == \"http_500\" and .ok == $T0 and .try == $((T0 + 60))"
forget
run metar
t "sous cron : un echec qui dure n'est note qu'une fois" not log_has 'metar'
run -v metar
t "mode bavard : echec annonce sur la sortie" out_has '^metar  *ECHEC  *HTTP 500$'
norules
forget
run metar
t "service revenu : code de retour 0" rc_is 0
tlog "sous cron : le retablissement est note" 'essai/metar : retabli'

rule kpobs 'exit 28'
run kp
tg "delai depasse" status.json '.sources.kp.msg == "timeout"'
tlog "source generale en echec : journal sans nom de site" ' -- kp : echec (delai depasse)'
rule kpobs 'exit 6'
run kp
tg "reseau injoignable" status.json '.sources.kp.msg == "network"'
t "kp : fichier precedent intact" same_file "$DATA/kp.json" "$WORK/refg/kp.json"
norules

rule seeing 'body wms-error.xml'
run seeing
tj "corps non JSON avec un code 200" status.json '.sources.seeing.msg == "bad_json"'
rule air 'body om-elevation.json'
run air
tj "JSON valide de forme inattendue" status.json '.sources.air.msg == "bad_format"'
rule metar 'body empty-array.json'
run metar
tj "METAR vide" status.json '.sources.metar.msg == "empty"'
rule forecast 'http 429'
run forecast
tj "HTTP 429 traite comme un echec ordinaire" status.json '.sources.forecast.msg == "http_429"'
t "forecast : fichier precedent intact" same_file "$SDATA/forecast.json" "$WORK/ref/forecast.json"
t "seeing : fichier precedent intact" same_file "$SDATA/seeing.json" "$WORK/ref/seeing.json"
t "air : fichier precedent intact" same_file "$SDATA/air.json" "$WORK/ref/air.json"
norules

forget
rule grid 'once exit 28'
run grid
t "Open-Meteo : seconde tentative apres un delai depasse" rc_is 0
t "Open-Meteo : deux requetes pour la grille" nreq_is '^grid$' 2
norules

rule eum-ir 'body wms-error.xml'
rule eum-color 'body wms-error.xml'
run clouds
tj "erreur WMS en XML avec un code 200 : image refusee" status.json '.sources.clouds.msg == "bad_image"'
t "clouds : images precedentes intactes" same_file "$SDATA/clouds-ir.jpg" "$WORK/ref/clouds-ir.jpg"
rule eum-ir 'body blank.jpg'
rule eum-color 'body blank.jpg'
run clouds
tj "image de nuages vide refusee" status.json '.sources.clouds.msg == "empty"'
norules
CLOCK=$((T0 + 120))
rule eum-color 'http 503'
run clouds
t "clouds : une vue sur deux suffit" rc_is 0
tj "clouds : succes partiel note" status.json '.sources.clouds | .state == "ok" and .msg == "partial"'
tj "clouds : la vue en echec garde son ancienne entree" clouds.json \
    ".images[0].fetched == $((T0 + 120)) and .images[1].id == \"color\" and .images[1].fetched == $T0"
norules

rule mf-99002001 'http 500'
run meteofrance
t "meteofrance : une station en panne n'arrete pas les autres" rc_is 0
tj "meteofrance : succes partiel note" status.json '.sources.meteofrance.msg == "partial"'
tj "meteofrance : la station en panne garde sa mesure, marquee perimee" meteofrance.json \
    ".stations[1].stale == true and .stations[1].wind == 2.1 and .stations[1].fetched == $T0"
tj "meteofrance : les autres stations sont a jour" meteofrance.json \
    ".stations[0].stale == false and .stations[0].fetched == $((T0 + 120))"
rule mf-99001001 'http 500'
rule mf-99003001 'exit 28'
cp "$SDATA/meteofrance.json" "$WORK/ref/meteofrance.json"
run meteofrance
t "meteofrance : toutes les stations en panne, echec" rc_is 1
t "meteofrance : fichier precedent intact" same_file "$SDATA/meteofrance.json" "$WORK/ref/meteofrance.json"
norules
setc MF_STATION_VISI 99009999
forget
run meteofrance
tj "meteofrance : station inconnue sans mesure, les autres servies" meteofrance.json \
    '.stations[2].id == "99009999" and .stations[2].time == null and .stations[2].stale == true and .stations[2].name == null
     and .stations[0].temp == 3.9 and .stations[0].name == "ESSAI-TEMP"'
t "meteofrance : la liste nationale est consultee pour la nouvelle station" nreq_is '^mfstations$' 1
forget
run meteofrance
t "meteofrance : station inconnue, la liste n'est pas redemandee a chaque collecte" nreq_is '^mfstations$' 0
setc MF_STATION_VISI 99003001

rm -f "$SDATA/meteofrance.json"
forget
rule mfstations 'once http 400'
run meteofrance
t "meteofrance : liste des stations redemandee avec le format precise" req_has 'liste-stations?format=csv'
tj "meteofrance : noms trouves a la seconde demande" meteofrance.json '.stations[0].name == "ESSAI-TEMP" and (.lookup | length) == 3'
rm -f "$SDATA/meteofrance.json"
rule mfstations 'http 500'
run meteofrance
t "meteofrance : liste indisponible, les mesures passent quand meme" rc_is 0
tj "meteofrance : sans liste, pas de nom, recherche a refaire" meteofrance.json \
    '.stations[0].name == null and .stations[0].temp == 3.9 and .lookup == []'
norules
run meteofrance
tj "meteofrance : noms completes des que la liste revient" meteofrance.json '.stations[0].name == "ESSAI-TEMP" and .stations[2].alt == 108'

printf 'MAUVAISE-CLE\n' > "$WORK/keys/meteofrance.key"
run meteofrance
tj "meteofrance : cle refusee par le service" status.json '.sources.meteofrance.msg == "http_401"'
printf '%s\n' "$K_MF" > "$WORK/keys/meteofrance.key"

printf 'AUTRE-CLE-N2YO\n' > "$WORK/keys/space.key"
run passes tle
tj "N2YO : erreur signalee dans le corps avec un code 200, passages" status.json '.sources.passes.msg == "api_error"'
tg "N2YO : erreur signalee dans le corps avec un code 200, orbites" status.json '.sources.tle.msg == "api_error"'
t "N2YO : fichiers precedents intacts" same_file "$SDATA/passes.json" "$WORK/ref/passes.json"
forget
printf 'CLE "AVEC" GUILLEMETS&\n' > "$WORK/keys/space.key"
run passes
tj "cle mal formee : refusee" status.json '.sources.passes.msg == "bad_key"'
t "cle mal formee : aucune requete emise" nreq_is . 0
printf '%s\n' "$K_N2YO" > "$WORK/keys/space.key"

printf 'AUTRECLENASA\n' > "$WORK/keys/nasa.key"
run neo
tg "NASA : cle refusee" status.json '.sources.neo.msg == "http_403"'
printf '%s\n' "$K_NASA" > "$WORK/keys/nasa.key"

printf 'ceci n est pas du JSON' > "$DATA/status.json"
printf 'ceci non plus' > "$SDATA/status.json"
run kp metar
tg "status.json general corrompu : reconstruit" status.json '.schema == 1 and .sources.kp.state == "ok"'
tj "status.json du site corrompu : reconstruit" status.json '.schema == 1 and .sources.metar.state == "ok"'

mkdir "$DATA/.astro-tmp.99999"
printf 'reste\n' > "$DATA/.astro-tmp.99999/raw"
run kp
t "reste d'une execution interrompue : nettoye" no_tmp_left

_gen=$(jq -r '.generated' "$SDATA/site.json")
CLOCK=$((T0 + 120))
setc SITE_LABEL '"Ada et Zoe"'
run kp
tg "app.json : le texte du bouton est publie, a cote du nom du lieu" app.json \
    ".sites == [{id: \"essai\", name: \"Paris\", tz: \"Europe/Paris\", label: \"Ada et Zoe\"}] and .generated == $((T0 + 120))"
setc SITE_LABEL ''
run kp
tg "app.json : texte du bouton vide, pas de cle label" app.json '.sites[0] | has("label") | not'
setc SITE_LABEL '"   "'
run kp
tg "app.json : un texte de bouton fait d'espaces compte comme vide" app.json '.sites[0] | has("label") | not'
_gena=$(jq -r '.generated' "$DATA/app.json")
CLOCK=$((T0 + 180))
run kp
tj "site.json inchange : pas reecrit" site.json ".generated == $_gen"
tg "app.json inchange : pas reecrit" app.json ".generated == $_gena"
setc MIN_ALT 30
setc DEDICATED_TO Ada
run kp
tj "site.json : reecrit quand le fichier du site change" site.json '.observing.min_alt == 30'
tg "app.json : reecrit quand la conf de l'application change" app.json ".dedicated_to == \"Ada\" and .generated == $((T0 + 180))"

chmod 555 "$DATA"
run kp
t "dossier data/ en lecture seule : erreur d'environnement" rc_is 2
t "le message nomme le dossier" err_has 'non inscriptible'
chmod 755 "$DATA"

# Image du jour : elle change avec la date, et ne part jamais sans son texte.
rule apod 'body apod-video.json'
rule apodimg 'http 503'
run apod
t "apod : image du jour injoignable, echec" rc_is 1
t "apod : le texte de la veille reste en place" same_file "$DATA/apod.json" "$WORK/refg/apod.json"
t "apod : son image aussi" same_file "$DATA/apod.jpg" "$WORK/refg/apod.jpg"
rule apodimg 'body wms-error.xml'
run apod
tg "apod : une image qui n'en est pas une est refusee" status.json '.sources.apod.msg == "bad_image"'
rule apodimg 'body tronque.png'
run apod
tg "apod : un PNG coupe en route est refuse" status.json '.sources.apod.msg == "bad_image"'
rm -f "$STUB/rules/apodimg"
forget
run apod
tg "apod : jour de video, image fixe a 1200 pixels, description passe-partout ecartee" apod.json \
    '.date == "2026-12-24" and .media == "video" and .title == "Essai d\u0027une vid\u00e9o du jour" and .file == "apod.png"
     and .text == "Un film d\u0027essai." and .credit == "NASA, License: domaine public" and .alt == null
     and (.image | endswith("/december/Essai_film.PNG?w=1200&h=1200&fit=clip"))'
t "apod : nouvelle image en place" same_file "$DATA/apod.png" "$FIX/overlay.png"
t "apod : celle de la veille, d'un autre format, est retiree" g_none apod.jpg
rm -f "$DATA/apod.png"
forget
run apod
t "apod : image effacee a la main, redemandee" routes_are 'apod apodimg'
rm -f "$DATA/apod.png"
rule apodimg 'body point.gif'
run apod
t "apod : une image GIF est reconnue" same_file "$DATA/apod.gif" "$FIX/point.gif"
rm -f "$STUB/rules/apodimg"
rule apod 'body apod-sans-image.json'
forget
run apod
tg "apod : jour sans image, la vignette passe-partout est ecartee" apod.json \
    '.date == "2026-12-25" and .media == "video" and .image == null and .file == null and .page == null'
t "apod : jour sans image, aucune image demandee ni gardee" test "$(nreq '^apodimg$') $(photos 'apod.[jpg]*')" = '0 1'
tg "apod : un credit sans etiquette est rendu entier" apod.json '.credit == "Apollo 99, NASA; Stereo Image Copyright: Pr\u00e9nom Nom"'
# Un texte demesure ne tient pas la collecte en haleine.
awk 'BEGIN { printf "[{\"date\":\"2026-12-26\",\"title\":\"Long\",\"explanation\":\""; for (i = 0; i < 200000; i++) printf "<"; print "\"}]" }' > "$WORK/apod-long.json"
rule apod "body $WORK/apod-long.json"
_tl=$(date +%s)
run apod
t "apod : un texte de 200 000 signes est coupe, sans attente" test "$(jq -r '.date' "$DATA/apod.json")" = 2026-12-26 -a "$(($(date +%s) - _tl))" -lt 40
rule apod 'body apod-hostile.json'
forget
run apod
tg "apod : ni balise, ni script, ni caractere interdit" apod.json \
    '.title == "Titre" and .text == "Avant <script>alert(3)</script> apr\u00e8s" and .media == "other" and .credit == null and .alt == null'
tg "apod : adresses etrangeres ecartees" apod.json '.page == null and .image == null and .file == null'
t "apod : aucune demande a une adresse etrangere" routes_are 'apod'
t "apod : pas d'image, donc pas de fichier d'image" g_none apod.jpg apod.png apod.gif
cp "$DATA/apod.json" "$WORK/refg/apod.json"
rule apod 'body empty-array.json'
run apod
tg "apod : reponse vide" status.json '.sources.apod.msg == "bad_format"'
rule apod 'body wms-error.xml'
run apod
tg "apod : reponse qui n'est pas du JSON" status.json '.sources.apod.msg == "bad_json"'
t "apod : fichier precedent intact" same_file "$DATA/apod.json" "$WORK/refg/apod.json"
norules

# Photos de la Terre : la page ne change de journee qu'une fois la nouvelle en
# place.
rule epic 'body epic-court.json'
rule epicimg 'exit 28'
run earth
t "earth : photo injoignable, echec" rc_is 1
t "earth : la journee precedente reste en place" same_file "$DATA/earth.json" "$WORK/refg/earth.json"
rule epicimg 'body wms-error.xml'
run earth
tg "earth : une photo qui n'en est pas une est refusee" status.json '.sources.earth.msg == "bad_image"'
rm -f "$STUB/rules/epicimg"
run earth
tg "earth : journee suivante, plus courte" earth.json '[.frames[] | .file] == ["earth-20261222-114039.jpg"]'
t "earth : les photos de la veille restent pour les pages deja ouvertes" test "$(photos 'earth-*.jpg')" -eq 4
forget
run earth
t "earth : elles partent au passage suivant, sans rien redemander" test "$(photos 'earth-*.jpg') $(nreq '^epicimg$')" = '1 0'
rm -f "$DATA/earth-20261222-114039.jpg"
forget
run earth
t "earth : photo effacee a la main, redemandee" routes_are 'epic epicimg'
rule epic 'body empty-array.json'
run earth
tg "earth : liste vide" status.json '.sources.earth.msg == "empty"'
rule epic 'body om-elevation.json'
run earth
tg "earth : reponse de forme inattendue" status.json '.sources.earth.msg == "bad_format"'
t "earth : fichier precedent intact" cited_exist earth.json

# Photos de Mars.
rule marsimg 'http 503'
rm -f "$DATA/mars-ZL0_0100_0000000012_000EBY_ROCHER.jpg"
run mars
t "mars : photo injoignable, echec" rc_is 1
t "mars : le choix precedent reste en place" same_file "$DATA/mars.json" "$WORK/refg/mars.json"
rm -f "$STUB/rules/marsimg" "$DATA/mars-NLF_0100_0000000001_000ECM_HORIZONs.jpg"
forget
run mars
t "mars : seules la photo et la vignette effacees sont redemandees" test "$(nreq '^marsimg$') $(nreq '^marssmall$')" = '1 1'
t "mars : tout est de nouveau en place" cited_exist mars.json
rule marsmast 'body empty-array.json'
run mars
tg "mars : un des deux flux de forme inattendue" status.json '.sources.mars.msg == "bad_format"'
rule marsmast 'body mars-nav.json'
run mars
tg "mars : choix plus court" mars.json '[.photos[] | .kind] == ["navcam", "front"]'
run mars
t "mars : les photos sorties du choix partent au passage suivant" test "$(photos 'mars-*.jpg')" -eq 4
norules

t "pannes : aucune cle dans data/, les sorties ni le journal" \
    secret_free "$DATA" "$WORK/out" "$WORK/err" "$STUB/logger.log"

# Serie coupee en plein milieu, puis reprise.
fresh
rule epicimg 'at 3 exit 28'
rule marsimg 'at 4 exit 28'
run earth mars
t "series : coupees en route, echec" rc_is 1
t "series : rien n'est annonce a la page" g_none earth.json mars.json
forget
run earth mars
t "series : la suite ne redemande que ce qui manque" test "$(nreq '^epicimg$') $(nreq '^marsimg$') $(nreq '^marssmall$')" = '1 2 2'
t "series : la Terre au complet" test "$(jq '.frames | length' "$DATA/earth.json")" -eq 3
t "series : Mars au complet" test "$(jq '.photos | length' "$DATA/mars.json")" -eq 4

# Une photo annoncee mais absente chez la NASA n'arrete pas les autres.
fresh
rule epicimg 'at 2 http 404'
run earth
t "earth : une photo absente, les autres paraissent" rc_is 0
tg "earth : seules les photos en place sont annoncees" earth.json '[.frames[] | .id] == ["epic_1b_20261221005515", "epic_1b_20261221181540"]'
tg "earth : la collecte se dit partielle" status.json '.sources.earth | .state == "ok" and .msg == "partial"'
forget
run earth
t "earth : au passage suivant, elle seule est redemandee" nreq_is '^epicimg$' 1
tg "earth : la journee est complete" earth.json '(.frames | length) == 3'
tg "earth : la collecte n'est plus partielle" status.json '.sources.earth.msg == ""'
rule marsimg 'at 2 http 404'
rule marssmall 'at 2 http 403'
run mars
tg "mars : photo ou vignette absente, les autres paraissent" mars.json \
    '[.photos[] | .id] == ["ZL0_0100_0000000012_000EBY_ROCHER", "ZR0_0099_0000000014_000EBY_VEILLE"]'
t "mars : chaque photo annoncee est en place" cited_exist mars.json
forget
run mars
t "mars : les absentes sont redemandees, pas la ratee" test "$(nreq '^marsimg$') $(nreq '^marssmall$')" = '2 2'
tg "mars : elles reprennent leur rang" mars.json '[.photos[] | .kind] == ["navcam", "mastcam", "front", "mastcam"]'
tg "mars : la photo ratee est notee" mars.json '.light == ["ZR0_0100_0000000011_000EBY_COUPEE"]'

# Une reponse passagere qui n'est pas une image n'ecarte pas la photo pour de bon.
fresh
rule marsimg 'at 2 body wms-error.xml'
run mars
tg "mars : une photo illisible manque, sans etre dite ratee" mars.json '(.photos | length) == 3 and (.light | length) == 1'
run mars
tg "mars : elle revient au passage suivant" mars.json '(.photos | length) == 4'

# Journee pas encore en ligne, puis longues listes.
fresh
rule epic 'body epic-longue.json'
rule epicimg 'http 404'
run earth
tg "earth : aucune photo en ligne, le motif est donne" status.json '.sources.earth | .state == "error" and .msg == "http_404"'
t "earth : abandon apres trois photos absentes" nreq_is '^epicimg$' 3
rm -f "$STUB/rules/epicimg"
run earth
tg "earth : 24 photos au plus" earth.json '(.frames | length) == 24 and .frames[0].file == "earth-20260621-000000.jpg"'
rule marsimg 'body clouds.jpg'
run mars
tg "mars : que des photos ratees" status.json '.sources.mars.msg == "bad_image"'
forget
run mars
t "mars : que des ratees, elles ne sont pas redemandees" nreq_is '^marsimg$' 0
rm -f "$STUB/rules/marsimg"
rule marsnav 'body mars-longue.json'
rule marsmast 'body mars-longue.json'
run mars
tg "mars : six photos au plus, trois par camera et par jour" mars.json '[.photos[] | "\(.sol) \(.kind)"] == ["200 navcam", "200 navcam", "200 navcam", "199 navcam", "199 navcam", "199 navcam"]'
norules

# Service lent : une fois son temps ecoule, la serie attend la tentative
# suivante. Copie du script ou ce temps est nul : une photo par passage.
fresh
sed 's/^SERIES_S=.*/SERIES_S=0/' "$SCRIPT" > "$WORK/astro-fetch-presse"
_script=$SCRIPT
SCRIPT=$WORK/astro-fetch-presse
run earth
tg "service lent : la serie s'arrete, le motif est donne" status.json '.sources.earth | .state == "error" and .msg == "timeout"'
t "service lent : une photo est deja la, sans etre annoncee" test "$(photos 'earth-*.jpg') $(photos 'earth.json')" = '1 0'
run earth
run earth
t "service lent : la serie s'acheve passage apres passage" test "$(jq '.frames | length' "$DATA/earth.json")" -eq 3
_i=0
while [ "$_i" -lt 9 ]; do
    run mars
    _i=$((_i + 1))
done
t "service lent : une photo ratee en tete de liste n'arrete pas la serie" test "$(jq '.photos | length' "$DATA/mars.json")" -eq 4
SCRIPT=$_script

# =============================================================================
section "Sources eteintes"
# =============================================================================

fresh
run all
rm -f "$WORK/keys/nasa.key"
run -v neo
t "cle absente : pas d'erreur" rc_is 0
t "cle absente : source annoncee eteinte" out_has '^neo  *eteinte  *cle absente$'
t "cle absente : fichier retire" g_none neo.json
tg "cle absente : etat eteint" status.json '.sources.neo | .state == "off" and .msg == "no_key"'
tg "cle absente : app.json le sait" app.json '.modules.neo == false and .modules.kp == true'

setc CLOUD_IMAGE none
setc METAR_ID ''
setc SITE_ALT 120
setc SAT_IDS ''
forget
run -v auto
t "auto avec sources eteintes : pas d'erreur" rc_is 0
t "sources de site eteintes : fichiers retires" none_exist clouds.json clouds-ir.jpg clouds-color.jpg clouds-overlay.png \
    metar.json passes.json elevation.json
t "sources generales eteintes : fichiers retires" g_none tle.json neo.json
tj "sources de site eteintes : motifs notes" status.json \
    '.sources.clouds.msg == "disabled" and .sources.metar.msg == "no_airfield" and .sources.passes.msg == "no_sat" and .sources.elevation.msg == "conf"'
tg "sources generales eteintes : motifs notes" status.json '.sources.tle.msg == "no_sat" and .sources.neo.msg == "no_key"'
tj "altitude de la conf : reprise dans site.json" site.json '.site.alt == 120 and .site.alt_source == "conf" and .clouds == null and .metar == null'
tg "aucun satellite suivi : app.json le sait" app.json '.satellites == [] and .modules.tle == false'
t "sources eteintes : aucune requete pour elles" nreq_is 'eum|overlay|metar|pass|tle|elevation|neo' 0
run check
t "sources eteintes : check dit laquelle manque de quoi" test "$(grep -c -E \
    'eteinte +(aucun aerodrome METAR pour ce site|aucun satellite dans SAT_IDS)$' "$WORK/out")" -eq 3

fresh
setc SITE_ALT 120
run passes
t "altitude de la conf : envoyee a N2YO" req_has 'visualpasses/25544/48\.86/2\.35/120/10/60/'

fresh
run apod
t "image du jour : en place par defaut" test -s "$DATA/apod.jpg"
setc SHOW_APOD 0
forget
run -v auto
tg "SHOW_APOD=0 : app.json le sait" app.json '.modules.apod == false'
tg "SHOW_APOD=0 : motif note" status.json '.sources.apod | .state == "off" and .msg == "disabled"'
t "SHOW_APOD=0 : texte et image retires" g_none apod.json apod.jpg apod.png apod.gif
t "SHOW_APOD=0 : plus aucune demande" nreq_is 'apod' 0
setc SHOW_APOD oui
run check
t "SHOW_APOD : autre chose que 0 ou 1 refuse" err_has 'SHOW_APOD doit valoir 0 ou 1'

# =============================================================================
section "Mode auto : chaque source a sa frequence"
# =============================================================================

fresh
run auto
t "premier passage : rien sur les sorties" silent
t "premier passage : tout est collecte" nreq_is . 42
forget
CLOCK=$((T0 + 300))
run auto
t "5 minutes plus tard : rien a faire" nreq_is . 0
forget
CLOCK=$((T0 + 600))
run auto
t "10 minutes : seules les mesures au sol" routes_are 'mf-99001001 mf-99002001 mf-99003001'
forget
CLOCK=$((T0 + 900))
run auto
t "15 minutes : METAR, Kp, aurores, nuages" routes_are 'aurora eum-color eum-ir kpfc kpobs metar'
forget
CLOCK=$((T0 + 3600))
run -v auto
t "1 heure : previsions, Soleil et image du jour en plus" routes_are \
    'apod aurora eum-color eum-ir forecast kpfc kpobs metar mf-99001001 mf-99002001 mf-99003001 sun'
t "le bilan compte les sources a jour" out_has '^bilan : 8 rafraichie(s), 0 en echec, 10 a jour, 0 eteinte(s)$'
forget
CLOCK=$((T0 + 10800))
run auto
t "3 heures : grille, aerosols, seeing et Mars en plus" test "$(routes | tr ' ' '\n' | grep -c -E '^(grid|air|seeing|marsnav)$')" -eq 4
t "3 heures : ni passages, ni orbites, ni geocroiseurs, ni lumieres, ni Terre" nreq_is 'pass|tle|neo|lights|elevation|epic' 0
forget
CLOCK=$((T0 + 21600))
run auto
t "6 heures : passages des satellites" nreq_is '^pass-' 3
t "6 heures : liste des photos de la Terre" nreq_is '^epic$' 1
t "6 heures : pas encore les orbites" nreq_is '^tle-' 0
forget
CLOCK=$((T0 + 43200))
run auto
t "12 heures : orbites" nreq_is '^tle-' 3
forget
CLOCK=$((T0 + 86400))
run auto
t "1 jour : geocroiseurs" nreq_is '^neo$' 1
t "1 jour : lumieres et altitude jamais redemandees" nreq_is 'lights|elevation' 0

# Reprise apres un echec : nouvelle tentative au bout de 15 minutes.
fresh
rule neo 'http 500'
run auto
t "echec en mode auto : code de retour 1" rc_is 1
tlog "echec en mode auto : note dans le journal" 'neo : echec'
forget
CLOCK=$((T0 + 300))
run auto
t "echec : pas de nouvelle tentative avant 15 minutes" nreq_is '^neo$' 0
CLOCK=$((T0 + 900))
run auto
t "echec : nouvelle tentative a 15 minutes" nreq_is '^neo$' 1
norules
forget
CLOCK=$((T0 + 1800))
run auto
t "echec : reprise des que le service repond" nreq_is '^neo$' 1
tg "echec : retour a l'etat ok" status.json '.sources.neo.state == "ok"'
forget
CLOCK=$((T0 + 2700))
run auto
t "apres la reprise : periode normale" nreq_is '^neo$' 0

# Changement de position dans le fichier du site : tout ce qui en depend est
# refait.
fresh
run auto
forget
CLOCK=$((T0 + 300))
setc SITE_LAT 43.3
setc SITE_LON 5.37
run auto
t "position modifiee : sources liees au lieu refaites aussitot" routes_are \
    'air elevation eum-color eum-ir forecast grid lights overlay pass-20580 pass-25544 pass-48274 seeing'
tj "position modifiee : site.json suit" site.json '.site.lat == 43.3 and .site.lon == 5.37 and .site.is_default == false'
tj "position modifiee : nouvelle emprise des nuages" clouds.json '.bbox.lat_min == 38.3 and .bbox.lat_max == 48.3'

fresh
run auto
forget
rm -f "$DATA/sun.json" "$SDATA/seeing.json"
CLOCK=$((T0 + 300))
run auto
t "fichiers effaces a la main : sources refaites" routes_are 'seeing sun'

fresh
rm -f "$WORK/keys/nasa.key"
run auto
_upd=$(jq -r '.updated' "$DATA/status.json")
_upds=$(jq -r '.updated' "$SDATA/status.json")
CLOCK=$((T0 + 300))
run auto
tg "passage sans rien a faire : status.json general pas reecrit" status.json ".updated == $_upd"
tj "passage sans rien a faire : status.json du site pas reecrit" status.json ".updated == $_upds"
printf '%s\n' "$K_NASA" > "$WORK/keys/nasa.key"
forget
CLOCK=$((T0 + 600))
run auto
t "cle ajoutee : la source se rallume au passage suivant" test "$(routes | tr ' ' '\n' | grep -c '^neo$')" -eq 1

# =============================================================================
section "Plusieurs sites"
# =============================================================================

# Trois sites : Paris avec toutes ses sources, un site au Colorado sans station
# Meteo-France, un site de l'hemisphere sud reduit au minimum.
three_sites() {
    fresh
    site_add 20-colorado.conf 'SITE_NAME="Colorado"' 'SITE_LAT=39.8466' 'SITE_LON=-104.6562' \
        'SITE_TZ=America/Denver' 'METAR_ID=KDEN' 'CLOUD_IMAGE=goes-east' 'SQM=17,81' 'BORTLE=8-9'
    site_add 30-sud.conf 'SITE_NAME="Le Cap"' 'SITE_LAT=-33.92' 'SITE_LON=18.42' 'SITE_TZ=Africa/Johannesburg'
}

three_sites
setc SITE_LABEL Ada
run check
t "trois sites : check les presente dans l'ordre" scopes_are '[general] [site essai] [site colorado] [site sud]'
t "trois sites : 34 sources actives, 4 eteintes" out_has '3 site(s), 34 source(s) active(s), 4 eteinte(s)'
t "trois sites : hors de France, aucune station, et check le dit ainsi" test "$(grep -c -E \
    '^source +meteofrance +eteinte +aucune station Meteo-France pour ce site$' "$WORK/out")" -eq 2
run -v all
t "trois sites : all reussit" rc_is 0
t "trois sites : all les traite dans l'ordre" scopes_are '[general] [site essai] [site colorado] [site sud]'
t "trois sites : bilan d'ensemble" out_has '^bilan : 34 rafraichie(s), 0 en echec, 0 a jour, 4 eteinte(s)$'
t "trois sites : 66 requetes" nreq_is . 66
t "sources generales : collectees une seule fois" \
    test "$(nreq '^kpobs$') $(nreq '^aurora$') $(nreq '^sun$') $(nreq '^neo$') $(nreq '^tle-') $(nreq '^apod') $(nreq '^epic$')" = '1 1 1 1 3 2 1'
t "sources de site : collectees pour chaque site" \
    test "$(nreq '^forecast$') $(nreq '^seeing$') $(nreq '^pass-25544$') $(nreq '^metar$')" = '3 3 3 2'
tg "app.json : trois sites dans l'ordre, le texte de bouton du premier ne passe pas aux suivants" app.json \
    '.sites == [{id: "essai", name: "Paris", tz: "Europe/Paris", label: "Ada"}, {id: "colorado", name: "Colorado", tz: "America/Denver"},
                {id: "sud", name: "Le Cap", tz: "Africa/Johannesburg"}]'
tg "aurora : les deux hemispheres, puisqu'un site est au sud" aurora.json \
    '.hemispheres == ["north", "south"] and (.north.points | length) == 6654 and (.south.points | length) == 11465'
t "chaque site recoit sa propre position arrondie" \
    test "$(grep -c -E 'forecast\?latitude=(48\.86&longitude=2\.35|39\.85&longitude=-104\.66|-33\.92&longitude=18\.42)&' "$STUB/requests.log")" -eq 3
use_site colorado 20-colorado.conf
tj "site colorado : son site.json, ses reglages" site.json \
    '.id == "colorado" and .site.lat == 39.85 and .site.lon == -104.66 and .site.tz == "America/Denver"
     and .observing.sqm == 17.81 and .observing.bortle == "8-9" and .metar == "KDEN" and .clouds == "goes-east"
     and .weather.models == ["best_match"] and .modules.meteofrance == false'
tj "site colorado : son METAR, pas celui du voisin" metar.json '.id == "KDEN"'
tj "site colorado : ses nuages viennent de GOES-East" clouds.json '.provider == "goes-east" and .bbox.lon_min < -100'
t "site colorado : rien n'est herite du site precedent" none_exist meteofrance.json
tj "site colorado : son propre etat" status.json \
    '(.sources | length) == 10 and .sources.meteofrance.state == "off" and .sources.forecast.state == "ok"'
use_site sud 30-sud.conf
tj "site sud : reglages par defaut, sources a identifiant eteintes" site.json \
    '.site.lat == -33.92 and .weather.model == "best_match" and .metar == null and .clouds == null
     and .modules.metar == false and .modules.clouds == false and .modules.forecast == true'
t "site sud : ni METAR, ni nuages, ni mesures au sol" none_exist metar.json clouds.json meteofrance.json
use_site essai 10-essai.conf
tj "site essai : inchange par ses voisins" site.json '.site.lat == 48.86 and .metar == "LFPO" and .weather.model == "meteofrance_seamless"'
t "trois sites : aucune cle dans data/" secret_free "$DATA"

run status
t "status : une section par portee" scopes_are '[general] [site essai] [site colorado] [site sud]'
run -s colorado status
t "status -s : la section generale et ce site seulement" scopes_are '[general] [site colorado]'

# Option -s : un seul site.
forget
run -v -s colorado forecast
t "option -s : un seul site traite" scopes_are '[site colorado]'
t "option -s : une seule requete, a la position de ce site" \
    test "$(nreq .) $(grep -c 'latitude=39\.85&longitude=-104\.66&' "$STUB/requests.log")" = '1 1'
forget
run -s sud all
t "option -s avec all : sources generales et ce site" routes_are \
    'air apod aurora elevation epic forecast grid kpfc kpobs lights marsmast marsnav neo pass-20580 pass-25544 pass-48274 seeing sun tle-20580 tle-25544 tle-48274'

# Une panne chez un site ne touche pas les autres.
CLOCK=$((T0 + 60))
forget
rule metar 'once http 500'
run metar
t "panne chez un site : code de retour 1" rc_is 1
tlog "panne chez un site : le journal nomme ce site" 'essai/metar : echec (HTTP 500)'
tj "panne chez un site : son etat passe en erreur" status.json '.sources.metar.state == "error"'
use_site colorado 20-colorado.conf
tj "panne chez un site : le voisin est servi" status.json ".sources.metar.state == \"ok\" and .sources.metar.ok == $((T0 + 60))"
use_site essai 10-essai.conf

# Mode auto avec plusieurs sites : chacun suit ses echeances.
three_sites
run auto
forget
CLOCK=$((T0 + 600))
run auto
t "auto, trois sites : a 10 minutes, les seules mesures au sol du site qui en a" \
    routes_are 'mf-99001001 mf-99002001 mf-99003001'
forget
CLOCK=$((T0 + 900))
run auto
t "auto, trois sites : a 15 minutes, METAR et nuages de chaque site qui en a" routes_are \
    'aurora eum-color eum-ir gibs-color-time gibs-ir-time gibsdom-color gibsdom-ir kpfc kpobs metar metar'

# Ajout d'un site : il est collecte au passage suivant, sans toucher aux autres.
fresh
run auto
forget
CLOCK=$((T0 + 300))
site_add 20-colorado.conf 'SITE_NAME="Colorado"' 'SITE_LAT=39.8466' 'SITE_LON=-104.6562' 'SITE_TZ=America/Denver'
run auto
t "site ajoute : seules ses sources sont collectees" routes_are \
    'air elevation forecast grid lights pass-20580 pass-25544 pass-48274 seeing'
tg "site ajoute : app.json a un site de plus" app.json '[.sites[] | .id] == ["essai", "colorado"]'
forget
CLOCK=$((T0 + 600))
site_add 30-sud.conf 'SITE_NAME="Le Cap"' 'SITE_LAT=-33.92' 'SITE_LON=18.42'
run auto
t "site ajoute dans l'autre hemisphere : l'ovale auroral est refait" nreq_is '^aurora$' 1
tg "site ajoute dans l'autre hemisphere : les deux moities sont gardees" aurora.json '.hemispheres == ["north", "south"]'

# Retrait d'un site : son dossier de donnees disparait, les autres restent.
forget
CLOCK=$((T0 + 660))
rm -f "$SITES/20-colorado.conf"
run auto
t "site retire : son dossier de donnees disparait" test ! -e "$DATA/sites/colorado"
t "site retire : le dossier du premier site reste" test -s "$DATA/sites/essai/forecast.json"
t "site retire : celui du troisieme aussi" test -s "$DATA/sites/sud/forecast.json"
tg "site retire : app.json ne l'a plus" app.json '[.sites[] | .id] == ["essai", "sud"]'
tlog "site retire : le journal le note" 'site colorado : fichier de site disparu'
t "site retire : aucune requete" nreq_is . 0
mkdir "$DATA/sites/Pas-Un-Site" "$DATA/sites/vieux"
printf 'x\n' > "$DATA/sites/vieux/forecast.json"
run auto
t "menage : un dossier au nom d'identifiant inconnu est retire" test ! -e "$DATA/sites/vieux"
t "menage : un dossier qui n'a pas un nom d'identifiant est laisse" test -d "$DATA/sites/Pas-Un-Site"

# Du site de repli au premier vrai site, et retour.
fresh
rm -f "$SITES"/*.conf
run auto
t "site de repli : son dossier de donnees est cree" test -s "$DATA/sites/paris/forecast.json"
site_add 10-maison.conf 'SITE_NAME=Maison' 'SITE_LAT=45.76' 'SITE_LON=4.84'
CLOCK=$((T0 + 300))
run auto
t "premier vrai site : il est collecte" test -s "$DATA/sites/maison/forecast.json"
t "premier vrai site : le site de repli s'efface" test ! -e "$DATA/sites/paris"
tg "premier vrai site : app.json quitte le repli" app.json '.fallback == false and [.sites[] | .id] == ["maison"]'
rm -f "$SITES/10-maison.conf"
CLOCK=$((T0 + 600))
run auto
tg "plus aucun fichier : retour au site de repli" app.json '.fallback == true and [.sites[] | .id] == ["paris"]'
t "retour au repli : les donnees du site disparu sont gardees" test -s "$DATA/sites/maison/forecast.json"

# Flou propre a chaque site.
fresh
setc SITE_LAT 48.853412
setc SITE_LON 2.348897
site_add 20-flou.conf 'SITE_NAME=Flou' 'SITE_LAT=45.764043' 'SITE_LON=4.835659' 'PUBLIC_ROUND=1'
run forecast
t "flou par site : chacun sa precision dans les requetes" \
    test "$(grep -c -E 'latitude=(48\.85&longitude=2\.35|45\.8&longitude=4\.8)&' "$STUB/requests.log")" -eq 2
use_site flou 20-flou.conf
tj "flou par site : publication au dixieme pour celui-la" site.json '.site.lat == 45.8 and .site.lon == 4.8'
tj "flou par site : ses donnees ne gardent que la position floutee" forecast.json '.req == {lat: 45.8, lon: 4.8}'
use_site essai 10-essai.conf

# =============================================================================
section "Materiel : propre a chaque site"
# =============================================================================

# Un site et ses cinq instruments, ecrits de plusieurs facons, a cote d'un
# voisin qui n'en a aucun.
fresh
{
    printf 'INSTRUMENT="Jumelles 10x50 ; 10 ; 50 ; 6,5"\n'
    printf 'INSTRUMENT = "Grand angle, 2x54;2;54;36"   # commentaire\r\n'
    printf 'INSTRUMENT=Lunette sans champ ; 40.0 ; 80\n'
    printf 'INSTRUMENT="T%sl%sscope ; Capteur ; 114 ; 34,2 x 45.6 ; 18.2"\n' "$_e" "$_e"
    printf 'INSTRUMENT="Boitier nu ; sensor ; 60"\nINSTRUMENT=\n'
} >> "$SFILE"
site_add 20-voisin.conf 'SITE_NAME=Voisin'
run check
t "materiel : cinq instruments sur un site, aucun sur l'autre, conf acceptee" rc_is 0
t "materiel : check montre comment chaque ligne est comprise" test "$(grep -c '^materiel   ' "$WORK/out")" -eq 6
t "materiel : un instrument a l'oeil en clair" out_has '^materiel   Jumelles 10x50 : 10x, 50 mm, champ 6\.5 degres$'
t "materiel : un capteur en clair" \
    out_has "^materiel   T.*scope : capteur, 114 mm, champ 34\.2 x 45\.6 minutes d${APOS}arc, magnitude 18\.2$"
t "materiel : sans aucune ligne, l'oeil nu" out_has '^materiel   aucun : oeil nu$'
run kp
tj "materiel : la liste est publiee dans site.json, dans l'ordre" site.json \
    '.observing.instruments == [
        {name: "Jumelles 10x50", kind: "visual", magnification: 10, aperture: 50, fov: 6.5},
        {name: "Grand angle, 2x54", kind: "visual", magnification: 2, aperture: 54, fov: 36},
        {name: "Lunette sans champ", kind: "visual", magnification: 40, aperture: 80, fov: null},
        {name: "T\u00e9l\u00e9scope", kind: "camera", aperture: 114, fov_arcmin: [34.2, 45.6], limit_mag: 18.2},
        {name: "Boitier nu", kind: "camera", aperture: 60, fov_arcmin: null, limit_mag: null}]'
use_site voisin 20-voisin.conf
tj "materiel : rien ne passe au site voisin" site.json '.observing.instruments == []'
use_site essai 10-essai.conf

# Un instrument de plus : la page le voit au passage suivant, sans requete.
run auto
forget
CLOCK=$((T0 + 60))
printf 'INSTRUMENT="Lunette 60 ; 30 ; 60 ; 1.5"\n' >> "$SFILE"
run auto
tj "materiel : un ajout est publie au passage suivant" site.json \
    '(.observing.instruments | length) == 6 and .observing.instruments[5].name == "Lunette 60"'
t "materiel : un ajout ne declenche aucune requete" nreq_is . 0

fresh
{
    printf 'INSTRUMENT="Nom seul"\n'
    printf 'INSTRUMENT="A ; dix ; 50 ; 6.5"\n'
    printf 'INSTRUMENT="B ; 10 ; cinquante ; 6.5"\n'
    printf 'INSTRUMENT="C ; 10 ; 50 ; large"\n'
    printf 'INSTRUMENT=" ; 10 ; 50"\n'
    printf 'INSTRUMENT="D ; 10 ; 50 ; 6 ; 12"\n'
    printf 'INSTRUMENT="E ; capteur ; 114 ; 34.2"\n'
    printf 'INSTRUMENT="F ; capteur ; 114 ; 34.2x45.6 ; faible"\n'
    printf 'INSTRUMENT="G ; 10 ; 50"\nINSTRUMENT="G ; 8 ; 42"\n'
} >> "$SFILE"
run check
t "materiel : les neuf lignes fautives sont annoncees d'un coup" err_has '9 erreur(s)'
t "materiel : champs manquants, avec le numero de la ligne" \
    err_has '10-essai.conf : ligne 10 : INSTRUMENT, forme attendue : nom ; grossissement ; diametre ; champ, ou nom ; capteur'
t "materiel : grossissement refuse" err_has 'ligne 11 : INSTRUMENT, grossissement'
t "materiel : diametre refuse" err_has 'ligne 12 : INSTRUMENT, diametre'
t "materiel : champ refuse" err_has 'ligne 13 : INSTRUMENT, champ en degres'
t "materiel : nom vide refuse" err_has 'ligne 14 : INSTRUMENT, nom de 1 a 60'
t "materiel : champ de trop refuse" err_has 'ligne 15 : INSTRUMENT, forme attendue'
t "materiel : champ d'un capteur refuse" err_has 'ligne 16 : INSTRUMENT, champ du capteur'
t "materiel : magnitude refusee" err_has 'ligne 17 : INSTRUMENT, magnitude'
t "materiel : nom en double refuse" err_has 'ligne 19 : INSTRUMENT, nom deja pris'

# Valeurs lisibles mais hors de toute plage plausible : une par borne.
fresh
{
    printf 'INSTRUMENT="A ; 0 ; 50"\nINSTRUMENT="B ; 1001 ; 50"\n'
    printf 'INSTRUMENT="C ; 10 ; 4"\nINSTRUMENT="D ; 10 ; 3001"\n'
    printf 'INSTRUMENT="E ; 10 ; 50 ; 0"\nINSTRUMENT="F ; 10 ; 50 ; 181"\n'
    printf 'INSTRUMENT="G ; capteur ; 50 ; 0x10"\nINSTRUMENT="H ; capteur ; 50 ; 10x10 ; 31"\n'
} >> "$SFILE"
run check
t "materiel : les valeurs hors bornes sont toutes refusees" err_has '8 erreur(s)'

fresh
printf 'INSTRUMENT="Objectif grand angle ; capteur ; 13 ; 3186x4422"\n' >> "$SFILE"
run check
t "materiel : un objectif grand angle est accepte" \
    out_has "^materiel   Objectif grand angle : capteur, 13 mm, champ 3186 x 4422 minutes d${APOS}arc$"

fresh
_i=1
while [ "$_i" -le 12 ]; do
    printf 'INSTRUMENT="Jumelles %s ; 10 ; 50"\n' "$_i" >> "$SFILE"
    _i=$((_i + 1))
done
run check
t "materiel : 12 instruments acceptes" rc_is 0
printf 'INSTRUMENT="Jumelles 13 ; 10 ; 50"\n' >> "$SFILE"
run check
t "materiel : le treizieme est refuse" err_has 'INSTRUMENT : 12 instruments au plus'

fresh
printf 'INSTRUMENT="A ; 10 ; 50"\nINSTRUMENT="B ; 10 ; 50"\n' >> "$CONF"
run check
t "materiel dans la conf de l'application : renvoye au fichier de site, nomme une fois" \
    err_has 'astro.conf : reglage(s) a ranger dans un fichier de site : INSTRUMENT$'

# =============================================================================
section "Robustesse : cas releves a la relecture"
# =============================================================================

# Etat impossible a ecrire : aucune requete, au lieu d'une rafale par passage.
fresh
run auto
chmod 555 "$SDATA"
CLOCK=$((T0 + 90000))
forget
run metar
t "dossier de site non inscriptible : aucune requete" nreq_is . 0
chmod 755 "$SDATA"

# Horloge qui recule : tout est redemande une fois, puis le rythme reprend.
fresh
CLOCK=$((T0 + 2592000))
run kp
CLOCK=$T0
forget
run auto
t "horloge qui recule : la source est redemandee" req_has '^kpobs'
forget
CLOCK=$((T0 + 300))
run auto
t "horloge qui recule : le rythme normal reprend ensuite" not req_has '^kpobs'

# Meme recul, mais la source tombe en panne : le quart d'heure tient.
fresh
CLOCK=$((T0 + 2592000))
run kp
CLOCK=$T0
rule kpobs 'http 500'
run auto
forget
CLOCK=$((T0 + 300))
run auto
t "horloge qui recule et panne : pas de nouvel essai avant un quart d'heure" not req_has '^kpobs'

# Une execution tuee net laisse son dossier de reponses brutes : la suivante
# l'efface. Le nom porte l'empreinte du dossier data/.
fresh
_rest=$_tmp/astro-fetch.$(printf '%s' "$DATA" | cksum | cut -d ' ' -f 1).reste
mkdir "$_rest"
run kp
t "reste d'une execution tuee net : efface a l'execution suivante" test ! -e "$_rest"
rm -rf "$_rest"

# Fichiers de conf malmenes.
fresh
printf 'SITE_LAT SITE_LON=43.3\n' >> "$SFILE"
run check
t "nom de cle contenant une espace : refuse" rc_is 2
fresh
{
    printf '\357\273\277'
    cat "$SFILE"
} > "$SFILE.new"
mv "$SFILE.new" "$SFILE"
run check
t "marque d'ordre d'octets UTF-8 en tete de fichier : acceptee" rc_is 0
fresh
awk 'BEGIN { printf "SITE_NAME="; for (i = 0; i < 2000; i++) printf "a"; print "" }' >> "$SFILE"
run check
t "ligne de conf demesuree : refusee d'emblee" err_has 'plus de 1024 octets'
fresh
setc KEY_NASA ''
run check
t "KEY_NASA vide : configuration valide" rc_is 0
t "KEY_NASA vide : la source s'eteint" out_has '^source  *neo  *eteinte'

# Images : la fin d'un JPEG est verifiee, une image perdue est refaite.
fresh
rule sun 'body tronque.jpg'
run sun
t "JPEG tronque : rien n'est publie" test ! -e "$DATA/sun.jpg"
tg "JPEG tronque : l'echec est note" status.json '.sources.sun.state == "error"'
norules
run sun
rm -f "$DATA/sun.jpg"
CLOCK=$((T0 + 300))
run auto
t "image effacee : refaite au passage suivant" test -s "$DATA/sun.jpg"

# Calque en panne, images en ordre : un succes sans code d'erreur.
fresh
rule overlay 'http 500'
run clouds
tj "calque en panne : clouds reste un succes sans message" status.json \
    '.sources.clouds | .state == "ok" and .msg == ""'

# Etat valide mais de forme inattendue : repare au lieu de figer la source.
fresh
printf '{"schema":1,"sources":{"kp":"x"}}\n' > "$DATA/status.json"
run auto
tg "status.json de forme inattendue : la source est reparee" status.json '.sources.kp.state == "ok"'

# Qualite de l'air sans aucune des series attendues.
fresh
rule air 'body om-forecast-1model.json'
run air
tj "qualite de l'air sans serie attendue : refusee" status.json '.sources.air.msg == "bad_format"'

# Visibilite verticale : gardee si la source la donne, nulle sinon.
fresh
run metar
tj "metar : la visibilite verticale a sa place, meme absente" metar.json 'has("vert_vis") and .vert_vis == null'
rule metar 'body metar-brouillard.json'
run metar
tj "metar : par brouillard, la visibilite verticale est gardee" metar.json '.vert_vis == 200 and .cover == "OVX"'

# =============================================================================
section "Verrou"
# =============================================================================

fresh
run kp
flock -o "$DATA/.lock" sleep 15 &
HOLDER=$!
# Attendre que le verrou soit reellement pris, machine chargee ou non : tant
# que l'essai sans attente reussit, le detenteur n'est pas encore en place.
_w=0
while [ "$_w" -lt 5 ] && flock -n "$DATA/.lock" true 2> /dev/null; do
    sleep 1
    _w=$((_w + 1))
done
forget
run auto
t "verrou occupe : le cron passe son tour sans erreur" rc_is 0
t "verrou occupe : le cron ne dit rien" silent
t "verrou occupe : aucune requete" nreq_is . 0
run -v auto
t "verrou occupe : en mode bavard, le cron passe encore son tour" rc_is 0
t "verrou occupe : en mode bavard, il dit pourquoi" out_has 'une collecte est deja en cours'
t "verrou occupe : en mode bavard, toujours aucune requete" nreq_is . 0
run -v kp
t "verrou occupe : une commande manuelle renonce avec le code 3" rc_is 3
t "verrou occupe : le message le dit" err_has 'verrou occupe'
kill "$HOLDER" 2> /dev/null
wait "$HOLDER" 2> /dev/null
HOLDER=''
run kp
t "verrou libere : la commande passe" rc_is 0

# =============================================================================
section "Onglet Apprendre : catalogue et controle des liens"
# =============================================================================

# Le catalogue livre avec la page : chaque theme et chaque entree ont tout ce
# que la page attend, et aucun article n'est donne deux fois parmi les termes.
# Sans le catalogue a cote de setup/, ces controles sont sautes un a un : leur
# nombre ne change pas.
if [ -f "$LEARN_CATALOG" ]; then
    lt() { t "$@"; }
else
    lt() { skip "$1" "catalog/learn.json n est pas a cote de setup/"; }
fi
lt "apprendre : le catalogue livre est du JSON" jq -e . "$LEARN_CATALOG"
lt "apprendre : chaque theme a son nom, sa presentation et ses onglets" jq -e '
    (.sections | length) > 0 and all(.sections[];
        (.id | type) == "string" and (.kind == "terms" or .kind == "list")
        and ([.fr, .en, .ifr, .ien] | all(type == "string" and length > 0))
        and (.tabs | type) == "array" and (.items | length) > 0)' "$LEARN_CATALOG"
lt "apprendre : les onglets cites existent" jq -e '
    [.sections[].tabs[]] | unique
    - ["tonight", "sky", "moon", "planets", "sats", "clouds", "space", "apod", "agenda", "site"] == []' "$LEARN_CATALOG"
lt "apprendre : chaque entree a ses deux noms et au moins un article" jq -e '
    all(.portals[], .sections[].items[];
        ([.fr, .en] | all(type == "string" and length > 0))
        and ([.wfr, .wen] | map(select(type == "string" and length > 0)) | length) > 0
        and ((has("gfr") | not) or ((.gfr | length) > 0 and (.gen | length) > 0)))' "$LEARN_CATALOG"
lt "apprendre : aucun titre ne porte d espace en trop ni de tiret bas" jq -e '
    [.portals[], .sections[].items[] | .wfr, .wen | strings
     | select(test("^ | $|  |_|[#<>\\[\\]{}|]"))] == []' "$LEARN_CATALOG"
lt "apprendre : aucun article en double parmi les termes" jq -e '
    [.sections[] | select(.kind == "terms") | .items[].wen | strings]
    | length == (unique | length)' "$LEARN_CATALOG"
lt "apprendre : les themes ont des identifiants distincts" jq -e '
    [.sections[].id] | length == (unique | length)' "$LEARN_CATALOG"
lt "apprendre : la date du controle est une date" jq -e '
    .checked | test("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")' "$LEARN_CATALOG"

# runll ARGUMENTS... : lance learn-links avec les doublures de curl et de
# sleep. Les pauses du script sont notees, pas attendues.
runll() {
    RC=0
    rm -f "$STUB/sleep.log" "$STUB/agents.log"
    mkdir -p "$WORK/lltmp"
    # shellcheck disable=SC2086  # $SH peut contenir deux mots, comme "busybox sh"
    env PATH="$HERE/bin:$PATH" STUB_DIR="$STUB" STUB_FIXTURES="$FIX" TMPDIR="$WORK/lltmp" \
        STUB_TIME="${LL_TIME:-0.050000}" STUB_RETRY_AFTER="${LL_RETRY:-}" \
        STUB_RETRY_NAME="${LL_RETRY_NAME:-}" LEARN_CONTACT="${LL_ENV:-}" \
        $SH "$LEARN_LINKS" "$@" > "$WORK/out" 2> "$WORK/err" || RC=$?
    cat "$WORK/out" "$WORK/err" >> "$WORK/journal"
    LL_TIME=''
    LL_RETRY=''
    LL_RETRY_NAME=''
    LL_ENV=''
}
LL_TIME=''
LL_RETRY=''
LL_RETRY_NAME=''
LL_ENV=''
# Certains shells (busybox) preferent leur propre sleep a celui du PATH : les
# controles sur les pauses sont alors sautes, et l'outil attend pour de bon.
PAUSES=1
# shellcheck disable=SC2086
if [ "$(env PATH="$HERE/bin:$PATH" $SH -c 'command -v sleep' 2> /dev/null)" != "$HERE/bin/sleep" ]; then
    PAUSES=0
fi
# tsleep DESCRIPTION 'N N...' : controle sur les pauses demandees, dans l'ordre.
tsleep() {
    if [ "$PAUSES" -eq 1 ]; then
        t "$1" sleeps_are "$2"
    else
        skip "$1" "ce shell n'appelle pas le sleep du PATH"
    fi
}
# no_leftover : l'outil n'a rien laisse dans son dossier temporaire.
no_leftover() { [ -z "$(ls -A "$WORK/lltmp")" ]; }
LL_CONTACT=astro@example.org
# only_wiki : toutes les requetes sont parties vers Wikipedia, et nulle part
# ailleurs. Il en faut au moins une.
only_wiki() {
    awk -F '\t' '{ n++; if ($2 !~ /^https:\/\/(fr|en)\.wikipedia\.org\/w\/api\.php\?/) { bad = 1 } } END { exit (n == 0 || bad) }' "$STUB/requests.log"
}
out_is() { [ "$(cat "$WORK/out")" = "$1" ]; }
agent_is() { [ "$(cut -f 2 "$STUB/agents.log" | sort -u)" = "$1" ]; }
# sleeps_are 'N N...' : les pauses demandees, dans l'ordre.
sleeps_are() {
    _sa=''
    if [ -f "$STUB/sleep.log" ]; then
        _sa=$(tr '\n' ' ' < "$STUB/sleep.log")
    fi
    [ "${_sa% }" = "$1" ]
}

fresh
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : tout est bon, code 0" rc_is 0
t "liens : le bilan compte les titres et les requetes" out_is 'bilan : 5 titre(s) en francais, 6 en anglais, 2 requete(s), 0 anomalie(s)'
t "liens : une requete par langue" routes_are 'wiki-en wiki-fr'
t "liens : rien ne part ailleurs que vers Wikipedia" only_wiki
t "liens : les titres partent encodes, apostrophe et accents compris" req_has 'titles=C%C3%A9ph%C3%A9ide%7CLune%20bleue%20%28astrologie%29%7CMasse%20d%27air%20%28astronomie%29%7CParsec%7CPortail%3AAstronomie'
t "liens : aucune redirection n est suivie" follows wiki 0
t "liens : l agent donne le projet et le contact" agent_is 'AstroBoard-learn-links-bot/1.0.0 (https://github.com/deuza/astroboard; astro@example.org)'
tsleep "liens : une seconde de pause entre les deux requetes" '1'
t "liens : aucun dossier de travail ne reste" no_leftover
forget
runll -c https://example.org/moi -n 2 "$FIX/learn-catalog.json"
t "liens : -n 2 decoupe en paquets de deux titres" nreq_is wiki 6
t "liens : le bilan compte ces six requetes" out_has '6 requete(s), 0 anomalie(s)$'
tsleep "liens : une pause avant chaque requete, sauf la premiere" '1 1 1 1 1'
t "liens : une adresse de site sert aussi de contact" agent_is 'AstroBoard-learn-links-bot/1.0.0 (https://github.com/deuza/astroboard; https://example.org/moi)'
forget
LL_TIME=1.204000
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : reponse lente, tout passe" rc_is 0
tsleep "liens : reponse lente, cinq secondes avant la requete suivante" '5'
forget
runll -c "$LL_CONTACT" "$FIX/learn-anomalies.json"
t "liens : sans consigne, le catalogue des anomalies a ses oublis" rc_is 1
forget
rule wiki-fr 'body wiki-fr-anomalies.json'
runll -c "$LL_CONTACT" "$FIX/learn-anomalies.json"
t "liens : une anomalie donne le code 1" rc_is 1
t "liens : titre reecrit signale" out_has "^normalise	fr	parsec -> Parsec$"
t "liens : redirection signalee avec sa cible" out_has "^redirige	fr	Carte stellaire -> Star Wars: Knights of the Old Republic$"
t "liens : article absent signale" out_has "^absent	fr	Titre qui n${APOS}existe pas du tout xyz$"
t "liens : titre refuse signale" out_has "^invalide	fr	A\[B$"
t "liens : page d homonymie signalee" out_has "^homonymie	fr	Lune bleue$"
t "liens : titre sans reponse signale" out_has "^oublie	fr	C.*ide$"
t "liens : les titres sains ne sont pas cites" not out_has "	Parsec$\|Masse d"
t "liens : l anglais, lui, est bon" not out_has "	en	"
t "liens : le bilan compte six anomalies" out_has '8 titre(s) en francais, 4 en anglais, 2 requete(s), 6 anomalie(s)$'
norules
forget
rule wiki-fr 'once http 429'
LL_RETRY=7
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : un HTTP 429 passager, tout passe" rc_is 0
tsleep "liens : le script attend le temps demande, puis reprend" '7 1'
t "liens : la requete refusee est refaite" out_has '3 requete(s), 0 anomalie(s)$'
norules
forget
rule wiki-fr 'once http 429'
LL_RETRY=7
LL_RETRY_NAME='Retry-After'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
tsleep "liens : l en-tete se lit aussi avec des majuscules" '7 1'
norules
forget
rule wiki-fr 'once http 429'
LL_RETRY='99|7'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
tsleep "liens : de deux en-tetes Retry-After, le dernier compte" '7 1'
norules
forget
rule wiki-fr 'once http 429'
LL_RETRY=0
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : attente annoncee nulle, tout passe" rc_is 0
tsleep "liens : attente annoncee nulle, la pause ordinaire est gardee" '1 1'
norules
forget
rule wiki-fr 'once http 429'
LL_RETRY=08
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : attente ecrite avec un zero de tete, tout passe" rc_is 0
tsleep "liens : attente ecrite avec un zero de tete, huit secondes" '8 1'
norules
forget
rule wiki-fr 'once http 429'
LL_RETRY=120
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : 120 secondes demandees, le script les attend" rc_is 0
tsleep "liens : 120 secondes demandees, pas une de moins" '120 1'
norules
forget
rule wiki-fr 'http 429'
LL_RETRY=121
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : 121 secondes demandees, code 2" rc_is 2
t "liens : le message le dit" err_has 'plus de 120 secondes (HTTP 429)'
norules
forget
rule wiki-fr 'http 429'
LL_RETRY='Fri, 25 Dec 2026 12:00:00 GMT'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : attente donnee par une date, code 2" rc_is 2
t "liens : le message le dit" err_has 'sans donner un nombre de secondes (HTTP 429)'
t "liens : le script renonce sans insister" nreq_is wiki 1
t "liens : meme apres un refus, aucun dossier de travail ne reste" no_leftover
norules
forget
rule wiki-en 'once http 503'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : un HTTP 503 sans delai annonce, tout passe" rc_is 0
tsleep "liens : cinq secondes d attente par defaut" '1 5'
norules
forget
rule wiki-en 'http 429'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : Wikipedia demande toujours d attendre, code 2" rc_is 2
t "liens : le message le dit" err_has 'apres 3 essais (HTTP 429)'
t "liens : trois essais, pas un de plus" nreq_is wiki-en 3
tsleep "liens : l attente s allonge d un essai a l autre" '1 5 10'
norules
forget
rule wiki-fr 'http 429'
LL_RETRY=3600
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : attente demandee trop longue, code 2" rc_is 2
t "liens : le message le dit" err_has 'plus de 120 secondes (HTTP 429)'
t "liens : le script renonce sans insister" nreq_is wiki 1
norules
forget
rule wiki-fr 'http 429'
LL_RETRY=99999999999999999999
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : attente demandee demesuree, code 2 sans debordement" rc_is 2
t "liens : le message le dit" err_has 'plus de 120 secondes'
norules
forget
rule wiki-fr 'http 500'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : erreur du serveur, code 2" rc_is 2
t "liens : le message donne le code HTTP" err_has 'HTTP 500'
t "liens : une erreur du serveur n est pas retentee" nreq_is wiki 1
norules
rule wiki-fr 'exit 28'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : delai depasse, code 2" rc_is 2
t "liens : le message le dit" err_has 'injoignable'
norules
rule wiki-fr 'body wiki-erreur.json'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : refus de l API, code 2" rc_is 2
t "liens : le message donne le motif du refus" err_has 'motif : badvalue)$'
norules
printf '{"error":{"code":"bad\\u001b[31m value; rm -rf"}}\n' > "$WORK/tordu.json"
rule wiki-fr "body $WORK/tordu.json"
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : motif de refus hostile, seuls ses lettres, chiffres et tirets sont montres" err_has 'motif : bad31mvaluerm-rf)$'
norules
printf '{"batchcomplete":true,"query":{"pages":"rien"}}\n' > "$WORK/tordu.json"
rule wiki-fr "body $WORK/tordu.json"
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : reponse de forme inattendue, code 2" rc_is 2
t "liens : le message le dit" err_has 'illisible'
norules
printf '<html>panne</html>\n' > "$WORK/tordu.json"
rule wiki-fr "body $WORK/tordu.json"
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : reponse qui n est pas du JSON, code 2" rc_is 2
t "liens : le message le dit" err_has 'illisible'
norules
rule wiki-fr 'body wiki-fr-morceau.json'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json"
t "liens : reponse en plusieurs morceaux, code 2" rc_is 2
t "liens : le message le dit" err_has 'incomplete'
norules
forget
runll -c "$LL_CONTACT" "$WORK/absent.json"
t "liens : catalogue absent, code 2" rc_is 2
t "liens : catalogue absent, aucune requete" nreq_is . 0
printf '{"sections": 3}\n' > "$WORK/faux.json"
runll -c "$LL_CONTACT" "$WORK/faux.json"
t "liens : catalogue invalide, code 2" rc_is 2
runll -c "$LL_CONTACT" -n 51 "$FIX/learn-catalog.json"
t "liens : plus de 50 titres par requete, refuse" rc_is 2
runll -c "$LL_CONTACT" -n 0 "$FIX/learn-catalog.json"
t "liens : zero titre par requete, refuse" rc_is 2
runll -c "$LL_CONTACT" -n 08 "$FIX/learn-catalog.json"
t "liens : nombre de titres avec un zero de tete, refuse" rc_is 2
t "liens : le message rappelle les bornes" err_has 'nombre de 1 a 50'
printf '{"sections": []}\n' > "$WORK/vide.json"
runll -c "$LL_CONTACT" "$WORK/vide.json"
t "liens : catalogue sans aucun titre, code 2" rc_is 2
t "liens : le message le dit" err_has 'sans aucun titre'
printf '{"sections": [{"items": [{"wfr": "Ligne1\\nLigne2", "wen": "Parsec"}]}]}\n' > "$WORK/saut.json"
runll -c "$LL_CONTACT" "$WORK/saut.json"
t "liens : titre avec un saut de ligne, code 2" rc_is 2
t "liens : le message le dit" err_has 'caractere de controle'
runll -c "$LL_CONTACT" "$FIX/learn-catalog.json" "$FIX/learn-catalog.json"
t "liens : deux catalogues, l usage est rappele" err_has '^usage : learn-links -c CONTACT'
t "liens : deux catalogues, code 2" rc_is 2
runll "$FIX/learn-catalog.json"
t "liens : sans contact, refuse" rc_is 2
t "liens : le message demande un contact" err_has 'moyen de vous joindre'
runll -c 'moi' "$FIX/learn-catalog.json"
t "liens : contact qui n est ni un courriel ni un site, refuse" rc_is 2
runll -c 'a@b.c (x)' "$FIX/learn-catalog.json"
t "liens : contact avec espace et parentheses, refuse" rc_is 2
# Cinq contacts interdits : parentheses, point-virgule, guillemet, barre oblique
# inverse, octets hors ASCII. Les trois derniers caracteres sont ecrits en
# octal, puis le contact passe tel quel : donne comme motif a printf, il
# n'aurait pas le meme sort d'un shell a l'autre.
for _bad in 'a@b.c(x)' 'a@b.c;x' "$(printf 'a@b.c\042x')" "$(printf 'a@b.c\134x')" "$(printf 'jos\303\251@example.org')"; do
    runll -c "$_bad" "$FIX/learn-catalog.json"
    t "liens : contact refuse pour un caractere interdit ($(printf '%s' "$_bad" | tr -cd 'a-z@.();\042'))" rc_is 2
done
t "liens : le message dit ce qu un contact ne peut pas porter" err_has 'ASCII seulement'
runll -c 'contact@example.org
ligne' "$FIX/learn-catalog.json"
t "liens : contact avec un saut de ligne, refuse" rc_is 2
runll -c "$LL_CONTACT"
t "liens : sans catalogue, l usage est rappele" err_has '^usage : learn-links -c CONTACT'
t "liens : tous ces refus sans aucune requete" nreq_is . 0
LL_ENV=env@example.org
runll "$FIX/learn-catalog.json"
t "liens : le contact se donne aussi par LEARN_CONTACT" rc_is 0
t "liens : il part alors dans l agent" agent_is 'AstroBoard-learn-links-bot/1.0.0 (https://github.com/deuza/astroboard; env@example.org)'
forget
jq '.sections[0].items += [.sections[0].items[0], {"fr": "x", "en": "x", "wfr": "", "wen": 12}]' \
    "$FIX/learn-catalog.json" > "$WORK/double.json"
runll -c "$LL_CONTACT" "$WORK/double.json"
t "liens : titres en double ou vides, comptes une fois ou pas du tout" out_is 'bilan : 5 titre(s) en francais, 6 en anglais, 2 requete(s), 0 anomalie(s)'

forget
t "journal et sorties de tous ces tests : aucune cle" secret_free "$WORK/journal"

# =============================================================================

printf '# %d controles, %d echec(s)\n' "$N" "$FAILED"
if [ "$FAILED" -gt 0 ]; then
    exit 1
fi
exit 0
