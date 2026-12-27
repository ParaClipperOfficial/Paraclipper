#!/bin/bash
# Rendert de nachtbeelden van elke gevel, parkeerplaats en stad, en de dagbeelden van de steden die 's avonds open zijn (nachtstad in web/daglicht.js).
# Gebruik: ./licht.sh <werkmap>; daarna python3 paklicht.py <werkmap>. Wat er al is, wordt overgeslagen. Duurt ongeveer drie kwartier.
cd "$(dirname "$0")"; O=$1; mkdir -p "$O"; export SPP=${SPP:-16} DRAAD=2
STAD="haven parijs cairo newyork londen berlijn venetie istanbul athene mumbai sydney rio west jungle snoep zee kerst"; NACHT="tokio lasvegas"
HUIS="steeg winkelstraat gracht veilinghuis warenhuis paleis molen station vuurtoren theater bibliotheek bank kasteel sterrenwacht wolkenkrabber"
J=(); add() { [ -f "$O/$2.png" ] || J+=("$1"); }  # klus = licht soort beeld
for k in $HUIS; do add "nacht rooms gevel:$k" gevel-$k-nacht; done
for k in $HUIS; do [ -f ../web/img/parkeer-$k.webp ] && add "nacht rooms parkeer:$k" parkeer-$k-nacht; done
# de garages: thuis alleen wat er echt kan, in de steden 2 tot en met 5 verdiepingen; eerst het gewone beeld (met GARAGE=1), dan dat van de andere helft van de dag
HG="bank:n5 bibliotheek:n5 gracht:n2 gracht:n3 kasteel:n5 molen:n4 molen:n5 neon:n2 neon:n3 neon:n4 neon:n5 paleis:n4 paleis:n5 ruimte:n2 ruimte:n3 ruimte:n4 ruimte:n5 spook:n2 spook:n3 spook:n4 spook:n5 station:n4 station:n5 sterrenwacht:n5 theater:n5 veilinghuis:n2 veilinghuis:n3 veilinghuis:n4 vuurtoren:n4 vuurtoren:n5 warenhuis:n3 warenhuis:n4 wolkenkrabber:n5"
for k in $STAD $NACHT; do for n in n2 n3 n4 n5; do HG="$HG $k:$n"; done; done
for h in $HG; do k=${h%:*}; e=$k-${h#*:}; [ "$GARAGE" ] && add "- rooms parkeer:$h" parkeer-$e; case $k in neon|spook|ruimte) continue;; tokio|lasvegas) l=dag;; *) l=nacht;; esac; add "$l rooms parkeer:$h" parkeer-$e-$l; done
for n in '' n1 n2 n3; do for k in $STAD $NACHT; do case " $NACHT " in *" $k "*) l=dag;; *) l=nacht;; esac; e=$k${n:+-$n}-$l
  add "$l uitzichten $k${n:+-$n}" uit-$e; add "$l rooms gevel:$k${n:+:$n}" gevel-$e; [ "$n" ] || add "$l rooms parkeer:$k" parkeer-$e; done; done
echo "nog ${#J[@]}"; doe() { read -r l s b <<<"$1"; LICHT=${l#-} timeout 400 python3 -W ignore $s.py "$2" "$b" 2>&1 | grep -E "Saved|Error" ; }; export -f doe
printf '%s\0' "${J[@]}" | xargs -0 -P2 -I{} bash -c 'doe "$1" "$2"' _ {} "$O"; echo klaar
