#!/bin/bash
# Rendert alle winkels (duurt een paar uur; de grafzalen staan in graf.py) en zet ze als webp in web/img. Gebruik: ./alles.sh <werkmap>. Bestaande beelden worden overgeslagen.
cd "$(dirname "$0")"; O=$1; mkdir -p "$O" ../web/img; J=()
add() { J+=("$1"); }
H="steeg:2.9:3.4:4:4.8 winkelstraat:3.4:4:4.8:5.8 gracht:4:4.8:5.8 veilinghuis:4.8:5.8 warenhuis:4.8:5.8 paleis:5.8 molen:5.8 station:5.8 vuurtoren:5.8 theater:5.8 bibliotheek:5.8 bank:5.8 kasteel:5.8 sterrenwacht:5.8 wolkenkrabber:5.8"; N9="londen berlijn venetie istanbul athene mumbai sydney rio lasvegas"; F="$N9 haven parijs tokio cairo newyork west jungle snoep zee spook kerst neon ruimte"
for h in $H; do IFS=: read -r k z1 z2 z3 z4 <<<"$h"; add toog:$k; add gevel:$k; add opslag:$k; for p in groen wijn paars oker; do for z in $z1 $z2 $z3 $z4; do add zaal:$k:$z:$p; done; for v in balie vitrine muur vloer glas; do add $v:$k:$p; done; done; done
for k in $F; do for v in balie toog vitrine muur vloer glas gevel; do add $v:$k; done; for z in 2.9 3.4 4 4.8 5.8; do add zaal:$k:$z; done; done
for k in haven parijs tokio cairo newyork $N9; do add opslag:$k; done; for k in steeg winkelstraat $F; do add parkeer:$k; done
for k in gracht:n1 veilinghuis:n1 veilinghuis:n2 warenhuis:n1 warenhuis:n2 paleis:n2 molen:n2 station:n2 vuurtoren:n2 paleis:n3 molen:n3 station:n3 vuurtoren:n3 theater:n3 bibliotheek:n3 bank:n3 kasteel:n3 sterrenwacht:n3 wolkenkrabber:n3; do add parkeer:$k; done  # thuis alleen de garages die echt kunnen
for h in $H; do add hoek:${h%%:*}; done; for k in $F; do add hoek:$k; done
add titel:gracht
# verbouwde winkels (bouw.py): n1, n2 en n3. De zaal wordt bij elke fase ook minstens zo diep; daarna met MASKER=1 en verf.py de verfbeelden van deze zalen maken
for k in $F; do for n in n1 n2 n3; do add gevel:$k:$n; add parkeer:$k:$n; case $k in west|jungle|snoep|zee|spook|kerst|neon|ruimte) ;; *) add opslag:$k:$n;; esac; done; for q in 4:n1 4.8:n1 5.8:n1 4.8:n2 5.8:n2 5.8:n3; do add zaal:$k:$q; done; done
T=(); for j in "${J[@]}"; do IFS=: read -r v k a b <<<"$j"; case $a in 4) a=4.0;; esac; n="$v-$k${a:+-$a}${b:+-$b}"; [ -f "$O/$n.png" ] || T+=("$j"); done
echo "${#J[@]} beelden, nog ${#T[@]}"; N=8; for ((i = 0; i < ${#T[@]}; i += N)); do python3 -W ignore rooms.py "$O" "${T[@]:i:N}" | grep -c Saved; done
# de stad op de achtergrond groeit mee: python3 uitzichten.py <map> haven-n1,haven-n2,haven-n3 (alle steden, thema's en stad0 tot stad3) en dan python3 pakuit.py <map>
# avond en dag: ./licht.sh <map> en dan python3 paklicht.py <map>
