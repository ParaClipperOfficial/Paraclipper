#!/bin/bash
# Schrijft op welke winkelstijlen een 3D-zaal hebben. Alleen daar verschijnt de knop 3D-winkel.
cd "$(dirname "$0")/../web/drie"
echo "const D3ZALEN = '$(ls kamer-*.js | sed 's/^kamer-//; s/\.js$//' | tr '\n' ' ' | sed 's/ $//')'.split(' ');" > zalen.js
