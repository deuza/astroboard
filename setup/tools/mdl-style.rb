# Astro Board - style de controle des fichiers Markdown par mdl.
# Usage, depuis la racine du projet :
#   mdl -s setup/tools/mdl-style.rb *.md catalog/README.md img/screenshots/*.md
#
# Toutes les regles de mdl s'appliquent, avec cinq reglages :
#   - les lignes de tableau et les blocs de code peuvent depasser 80 colonnes
#     (une sortie de commande ne se coupe pas) ;
#   - les listes numerotees se numerotent 1, 2, 3 et non 1, 1, 1 ;
#   - un meme titre peut revenir dans deux parties differentes (dans
#     CHANGELOG.md, "Added" et "Fixed" reviennent a chaque version) ;
#   - un titre peut finir par un point d'exclamation ("7Timer!" est un nom).
#   - le HTML est admis : la ligne de pied des README est centree par une
#     balise, ce que Markdown ne sait pas faire.
all
rule 'MD013', :tables => false, :ignore_code_blocks => true
rule 'MD029', :style => :ordered
rule 'MD024', :allow_different_nesting => true
rule 'MD026', :punctuation => '.,;:?'
exclude_rule 'MD033'
