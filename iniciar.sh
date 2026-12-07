#!/usr/bin/env bash
# Abre la plataforma en http://localhost:4173
cd "$(dirname "$0")"
[ -d .next ] || npm run build
(sleep 2; xdg-open http://localhost:4173 >/dev/null 2>&1) &
npm start
