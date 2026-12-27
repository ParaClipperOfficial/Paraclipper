#!/bin/bash
# Rendert de nachtbeelden van elke gevel, parkeerplaats en stad, en de dagbeelden van de steden die 's avonds open zijn (nachtstad in web/daglicht.js).
# Gebruik: ./licht.sh <werkmap>; daarna python3 paklicht.py <werkmap>. Wat er al is, wordt overgeslagen. Duurt ongeveer drie kwartier.
cd "$(dirname "$0")"; O=$1; mkdir -p "$O"; export SPP=${SPP:-16} DRAAD=2
STAD="haven parijs cairo newyork londen berlijn venetie istanbul athene mumbai sydney rio west jungle snoep zee kerst"; NACHT="tokio lasvegas"
HUIS="steeg winkelstraat gracht veilinghuis warenhuis paleis molen station vuurtoren theater bibliotheek bank kasteel sterrenwacht wolkenkrabber"
J=(); add() { [ -f "$O/$2.png" ] || J+=("$1"); }  # klus = licht soort beeld
for k in $HUIS; do add "nacht rooms gevel:$k" gevel-$k-nacht; done
for f in ../web/img/parkeer-*.webp; do f=$(basename $f .webp); f=${f#parkeer-}; case $f in *-nacht|*-dag) continue;; esac; k=${f%-n[123]}; n=${f#$k}; case " $HUIS " in *" $k "*) add "nacht rooms parkeer:$k${n:+:${n#-}}" parkeer-$f-nacht;; esac; done
for n in '' n1 n2 n3; do for k in $STAD $NACHT; do case " $NACHT " in *" $k "*) l=dag;; *) l=nacht;; esac; e=$k${n:+-$n}-$l
  add "$l uitzichten $k${n:+-$n}" uit-$e; add "$l rooms gevel:$k${n:+:$n}" gevel-$e; add "$l rooms parkeer:$k${n:+:$n}" parkeer-$e; done; done
echo "nog ${#J[@]}"; doe() { read -r l s b <<<"$1"; LICHT=$l timeout 400 python3 -W ignore $s.py "$2" "$b" 2>&1 | grep -E "Saved|Error" ; }; export -f doe
printf '%s\0' "${J[@]}" | xargs -0 -P2 -I{} bash -c 'doe "$1" "$2"' _ {} "$O"; echo klaar
