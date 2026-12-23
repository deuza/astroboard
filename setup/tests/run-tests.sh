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
FIX=$HERE/fixtures
SH=${SH:-sh}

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
APP_KEYS_T='WEB_DIR SITES_DIR LANG_DEFAULT SAT_IDS KEY_NASA KEY_N2YO KEY_MF SHOW_LOGOS DEDICATED_TO'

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
forget() { rm -f "$STUB/requests.log" "$STUB/logger.log"; }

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

rule() { printf '%s\n' "$2" > "$STUB/rules/$1"; }
norules() { rm -f "$STUB/rules"/*; }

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
    chmod -R u+w "$WORK/web" 2> /dev/null
    rm -rf "$WORK/web" "$STUB" "$WORK/keys" "$SITES"
    mkdir -p "$DATA" "$WORK/web/local" "$STUB/rules" "$WORK/keys" "$SITES"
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
t "check compte 1 site et 15 sources actives" out_has '1 site(s), 15 source(s) active(s), 0 eteinte(s)'
t "check presente les sources generales, puis le site" scopes_are '[general] [site essai]'

fresh
examples
run check
t "les exemples de conf livres sont valides" rc_is 0
t "les exemples de conf activent 12 sources et en eteignent 3" out_has '12 source(s) active(s), 3 eteinte(s)'
t "les exemples de conf eteignent meteofrance, metar et clouds" \
    test "$(grep -c -E '^source +(meteofrance|metar|clouds) +eteinte' "$WORK/out")" -eq 3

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
printf 'SITE_NAME="Paris" Texas\n' >> "$SFILE"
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
t "all rafraichit les 15 sources" out_has '^bilan : 15 rafraichie(s), 0 en echec, 0 a jour, 0 eteinte(s)$'
t "all rend compte de chaque source" test "$(grep -c -E '^[a-z]+ +ok$' "$WORK/out")" -eq 15
t "all traite les sources generales, puis le site" scopes_are '[general] [site essai]'
t "all emet 23 requetes" nreq_is . 23
_missing=''
for _f in app status kp aurora sun tle neo; do
    jq -e '.schema == 1' "$DATA/$_f.json" > /dev/null 2>&1 || _missing="$_missing $_f"
done
t "les 7 fichiers JSON generaux sont presents et valides" test -z "$_missing"
_missing=''
for _f in site status elevation lights forecast grid air seeing meteofrance metar clouds passes; do
    jq -e '.schema == 1' "$SDATA/$_f.json" > /dev/null 2>&1 || _missing="$_missing $_f"
done
t "les 12 fichiers JSON du site sont presents et valides" test -z "$_missing"
tg "status.json general : 5 sources en etat ok" status.json \
    '[.sources[] | .state] | length == 5 and unique == ["ok"]'
tj "status.json du site : 10 sources en etat ok" status.json \
    '[.sources[] | .state] | length == 10 and unique == ["ok"]'
t "aucun dossier de travail ne reste" no_tmp_left
t "aucune cle dans data/, les sorties ni le journal" \
    secret_free "$DATA" "$WORK/out" "$WORK/err" "$STUB/logger.log"

tg "app.json : un site, 5 modules generaux, satellites, logos" app.json \
    '.sites == [{id: "essai", name: "Paris", tz: "Europe/Paris"}] and .fallback == false
     and (.modules | length == 5 and ([.[]] | unique) == [true]) and .satellites == [25544, 48274]
     and .logos == [] and .periods.kp == 900 and .version == "1.0.0"'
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

tj "passes : deux satellites, champs utiles seulement" passes.json \
    '(.sats | length) == 2 and .sats[0].id == 25544 and (.sats[0].passes | length) == 2
     and .sats[0].passes[0] == {start: 1798000000, start_az: 285, start_el: 12.5, max: 1798000300, max_az: 20, max_el: 45,
                                end: 1798000600, end_az: 110, end_el: 0.5, visible: 1798000400, duration: 200, mag: -1.5}'
tj "passes : magnitude 100000 rendue inconnue" passes.json \
    '.sats[1].name == "CSS (TIANHE-1)" and .sats[1].passes[0].mag == null and .sats[1].passes[0].visible == 1798040000'
t "passes : position arrondie et altitude lue dans l'URL" \
    req_has 'visualpasses/25544/48\.86/2\.35/50/10/60/&apiKey='
tg "tle : deux lignes de 69 caracteres par satellite" tle.json \
    '(.sats | length) == 2 and (.sats[0].line1 | startswith("1 25544U") and length == 69)
     and (.sats[1].line2 | startswith("2 48274") and length == 69)'
tg "neo : 39 objets tries par distance, fenetre de 7 jours" neo.json \
    '(.objects | length) == 39 and .start == "2026-12-23" and .end == "2026-12-29"
     and .objects[0].miss_km <= .objects[1].miss_km and (.objects | all(.[]; .name | test("[()]") | not))'
t "neo : la cle recopiee par l'API a disparu" not grep -q -e 'api_key' -e 'links' "$DATA/neo.json"

run status
t "status affiche le tableau des sources" out_has '^SOURCE'
t "status donne l'etat de chaque source" test "$(grep -c ' ok ' "$WORK/out")" -eq 15
t "status presente les sources generales, puis le site" scopes_are '[general] [site essai]'

# Second passage : le calque et les noms de stations ne sont pas redemandes.
forget
run all
t "second all : calque des cotes et liste des stations repris" nreq_is 'overlay|mfstations' 0
t "second all : 21 requetes" nreq_is . 21

# =============================================================================
section "Variantes"
# =============================================================================

fresh
setc WEATHER_MODEL best_match
setc METAR_ID kdfw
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
    '.id == "KDFW" and (.clouds | length) == 3 and .clouds[0] == {cover: "SCT", base: 4000} and .visib == 10 and .visib_plus and .wgst == null'
tj "meteofrance : zero de tete conserve, temperature negative" meteofrance.json \
    '(.stations | length) == 1 and .stations[0].id == "01014002" and .stations[0].name == "ARBENT" and .stations[0].temp == -1.8
     and .roles == {temp: "01014002", wind: "01014002", visibility: null}'
t "meteofrance : une station citee deux fois n'est demandee qu'une fois" nreq_is '^mf-01014002$' 1
tj "passes : un satellite sans passage donne une liste vide" passes.json '.sats[1].id == 20580 and .sats[1].passes == []'

fresh
examples
run -v all
t "exemples de conf : all reussit" rc_is 0
t "exemples de conf : 12 sources rafraichies, 3 eteintes" out_has '^bilan : 12 rafraichie(s), 0 en echec, 0 a jour, 3 eteinte(s)$'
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
setc SITE_LAT 32.8974
setc SITE_LON -97.022
setc CLOUD_IMAGE goes-east
run -v clouds
t "goes-east : clouds reussit" rc_is 0
tj "goes-east : heure annoncee par GIBS retenue" clouds.json \
    '.provider == "goes-east" and .bbox == {lat_min: 27.9, lon_min: -105.95, lat_max: 37.9, lon_max: -88.09}
     and .images[0].time == 1797985800 and .images[1].time == 1797985800 and .images[0].layer == "GOES-East_ABI_Band13_Clean_Infrared"'
t "goes-east : image demandee avec son heure" req_has 'gibs-ir-time.*&TIME=2026-12-23T00:30:00Z'
forget
rule gibs-ir-time 'once body blank.jpg'
run clouds
tj "goes-east : image vide, repli sur l'heure precedente" clouds.json '.images[0].time == 1797985200 and .images[1].time == 1797985800'
t "goes-east : deux essais dates pour la vue infrarouge" nreq_is '^gibs-ir-time$' 2
forget
rule gibs-ir-time 'body blank.jpg'
run clouds
tj "goes-east : toujours vide, repli sur l'image par defaut d'heure inconnue" clouds.json '.images[0].time == null'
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
    test "$(grep -c -E 'lon=2\.35&lat=48\.85&|visualpasses/[0-9]+/48\.85/2\.35/' "$STUB/requests.log")" -eq 3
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
t "PUBLIC_ROUND=1 : les six requetes ponctuelles au dixieme de degre" \
    test "$(grep -c -E 'latitude=48\.9&longitude=2\.3([&[:space:]]|$)|lon=2\.3&lat=48\.9&|visualpasses/[0-9]+/48\.9/2\.3/' "$STUB/requests.log")" -eq 6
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

t "pannes : aucune cle dans data/, les sorties ni le journal" \
    secret_free "$DATA" "$WORK/out" "$WORK/err" "$STUB/logger.log"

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
printf 'x\n' > "$WORK/web/local/nasa.png"
printf 'x\n' > "$WORK/web/local/esa.png"
printf 'x\n' > "$WORK/web/local/notes.txt"
printf 'x\n' > "$WORK/web/local/nom bizarre.png"
run kp
tg "logos : ignores tant que SHOW_LOGOS vaut 0" app.json '.show_logos == false and .logos == []'
setc SHOW_LOGOS 1
run kp
tg "logos : images de local/ listees, le reste ignore" app.json '.show_logos == true and .logos == ["esa.png", "nasa.png"]'

# =============================================================================
section "Mode auto : chaque source a sa frequence"
# =============================================================================

fresh
run auto
t "premier passage : rien sur les sorties" silent
t "premier passage : tout est collecte" nreq_is . 23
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
t "1 heure : previsions et Soleil en plus" routes_are \
    'aurora eum-color eum-ir forecast kpfc kpobs metar mf-99001001 mf-99002001 mf-99003001 sun'
t "le bilan compte les sources a jour" out_has '^bilan : 7 rafraichie(s), 0 en echec, 8 a jour, 0 eteinte(s)$'
forget
CLOCK=$((T0 + 10800))
run auto
t "3 heures : grille, aerosols et seeing en plus" test "$(routes | tr ' ' '\n' | grep -c -E '^(grid|air|seeing)$')" -eq 3
t "3 heures : ni passages, ni orbites, ni geocroiseurs, ni lumieres" nreq_is 'pass|tle|neo|lights|elevation' 0
forget
CLOCK=$((T0 + 21600))
run auto
t "6 heures : passages des satellites" nreq_is '^pass-' 2
t "6 heures : pas encore les orbites" nreq_is '^tle-' 0
forget
CLOCK=$((T0 + 43200))
run auto
t "12 heures : orbites" nreq_is '^tle-' 2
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
    'air elevation eum-color eum-ir forecast grid lights overlay pass-25544 pass-48274 seeing'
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

# Trois sites : Paris avec toutes ses sources, un site au Texas sans station
# Meteo-France, un site de l'hemisphere sud reduit au minimum.
three_sites() {
    fresh
    site_add 20-texas.conf 'SITE_NAME="Texas"' 'SITE_LAT=32.8974' 'SITE_LON=-97.022' \
        'SITE_TZ=America/Chicago' 'METAR_ID=KDFW' 'CLOUD_IMAGE=goes-east' 'SQM=17,81' 'BORTLE=8-9'
    site_add 30-sud.conf 'SITE_NAME="Le Cap"' 'SITE_LAT=-33.92' 'SITE_LON=18.42' 'SITE_TZ=Africa/Johannesburg'
}

three_sites
setc SITE_LABEL Ada
run check
t "trois sites : check les presente dans l'ordre" scopes_are '[general] [site essai] [site texas] [site sud]'
t "trois sites : 31 sources actives, 4 eteintes" out_has '3 site(s), 31 source(s) active(s), 4 eteinte(s)'
t "trois sites : hors de France, aucune station, et check le dit ainsi" test "$(grep -c -E \
    '^source +meteofrance +eteinte +aucune station Meteo-France pour ce site$' "$WORK/out")" -eq 2
run -v all
t "trois sites : all reussit" rc_is 0
t "trois sites : all les traite dans l'ordre" scopes_are '[general] [site essai] [site texas] [site sud]'
t "trois sites : bilan d'ensemble" out_has '^bilan : 31 rafraichie(s), 0 en echec, 0 a jour, 4 eteinte(s)$'
t "trois sites : 45 requetes" nreq_is . 45
t "sources generales : collectees une seule fois" \
    test "$(nreq '^kpobs$') $(nreq '^aurora$') $(nreq '^sun$') $(nreq '^neo$') $(nreq '^tle-')" = '1 1 1 1 2'
t "sources de site : collectees pour chaque site" \
    test "$(nreq '^forecast$') $(nreq '^seeing$') $(nreq '^pass-25544$') $(nreq '^metar$')" = '3 3 3 2'
tg "app.json : trois sites dans l'ordre, le texte de bouton du premier ne passe pas aux suivants" app.json \
    '.sites == [{id: "essai", name: "Paris", tz: "Europe/Paris", label: "Ada"}, {id: "texas", name: "Texas", tz: "America/Chicago"},
                {id: "sud", name: "Le Cap", tz: "Africa/Johannesburg"}]'
tg "aurora : les deux hemispheres, puisqu'un site est au sud" aurora.json \
    '.hemispheres == ["north", "south"] and (.north.points | length) == 6654 and (.south.points | length) == 11465'
t "chaque site recoit sa propre position arrondie" \
    test "$(grep -c -E 'forecast\?latitude=(48\.86&longitude=2\.35|32\.90&longitude=-97\.02|-33\.92&longitude=18\.42)&' "$STUB/requests.log")" -eq 3
use_site texas 20-texas.conf
tj "site texas : son site.json, ses reglages" site.json \
    '.id == "texas" and .site.lat == 32.9 and .site.lon == -97.02 and .site.tz == "America/Chicago"
     and .observing.sqm == 17.81 and .observing.bortle == "8-9" and .metar == "KDFW" and .clouds == "goes-east"
     and .weather.models == ["best_match"] and .modules.meteofrance == false'
tj "site texas : son METAR, pas celui du voisin" metar.json '.id == "KDFW"'
tj "site texas : ses nuages viennent de GOES-East" clouds.json '.provider == "goes-east" and .bbox.lon_min < -100'
t "site texas : rien n'est herite du site precedent" none_exist meteofrance.json
tj "site texas : son propre etat" status.json \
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
t "status : une section par portee" scopes_are '[general] [site essai] [site texas] [site sud]'
run -s texas status
t "status -s : la section generale et ce site seulement" scopes_are '[general] [site texas]'

# Option -s : un seul site.
forget
run -v -s texas forecast
t "option -s : un seul site traite" scopes_are '[site texas]'
t "option -s : une seule requete, a la position de ce site" \
    test "$(nreq .) $(grep -c 'latitude=32\.90&longitude=-97\.02&' "$STUB/requests.log")" = '1 1'
forget
run -s sud all
t "option -s avec all : sources generales et ce site" routes_are \
    'air aurora elevation forecast grid kpfc kpobs lights neo pass-25544 pass-48274 seeing sun tle-25544 tle-48274'

# Une panne chez un site ne touche pas les autres.
CLOCK=$((T0 + 60))
forget
rule metar 'once http 500'
run metar
t "panne chez un site : code de retour 1" rc_is 1
tlog "panne chez un site : le journal nomme ce site" 'essai/metar : echec (HTTP 500)'
tj "panne chez un site : son etat passe en erreur" status.json '.sources.metar.state == "error"'
use_site texas 20-texas.conf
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
site_add 20-texas.conf 'SITE_NAME="Texas"' 'SITE_LAT=32.8974' 'SITE_LON=-97.022' 'SITE_TZ=America/Chicago'
run auto
t "site ajoute : seules ses sources sont collectees" routes_are \
    'air elevation forecast grid lights pass-25544 pass-48274 seeing'
tg "site ajoute : app.json a un site de plus" app.json '[.sites[] | .id] == ["essai", "texas"]'
forget
CLOCK=$((T0 + 600))
site_add 30-sud.conf 'SITE_NAME="Le Cap"' 'SITE_LAT=-33.92' 'SITE_LON=18.42'
run auto
t "site ajoute dans l'autre hemisphere : l'ovale auroral est refait" nreq_is '^aurora$' 1
tg "site ajoute dans l'autre hemisphere : les deux moities sont gardees" aurora.json '.hemispheres == ["north", "south"]'

# Retrait d'un site : son dossier de donnees disparait, les autres restent.
forget
CLOCK=$((T0 + 660))
rm -f "$SITES/20-texas.conf"
run auto
t "site retire : son dossier de donnees disparait" test ! -e "$DATA/sites/texas"
t "site retire : le dossier du premier site reste" test -s "$DATA/sites/essai/forecast.json"
t "site retire : celui du troisieme aussi" test -s "$DATA/sites/sud/forecast.json"
tg "site retire : app.json ne l'a plus" app.json '[.sites[] | .id] == ["essai", "sud"]'
tlog "site retire : le journal le note" 'site texas : fichier de site disparu'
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

# Les reponses brutes, dont celle de NeoWs qui recopie la cle, ne passent
# jamais par data/ : le dossier servi ne contient que des fichiers finis.
t "reponses brutes : jamais ecrites dans le dossier servi" not grep -q 'TMP/raw' "$SCRIPT"

# Etat impossible a ecrire : aucune requete, au lieu d'une rafale par passage.
# Root ignore les droits d'ecriture : le controle n'a de sens que sans lui.
fresh
run auto
if [ "$(id -u)" -eq 0 ]; then
    skip "dossier de site non inscriptible : aucune requete" "lance par root"
else
    chmod 555 "$SDATA"
    CLOCK=$((T0 + 90000))
    forget
    run metar
    t "dossier de site non inscriptible : aucune requete" nreq_is . 0
    chmod 755 "$SDATA"
fi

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

printf '# %d controles, %d echec(s)\n' "$N" "$FAILED"
if [ "$FAILED" -gt 0 ]; then
    exit 1
fi
exit 0
