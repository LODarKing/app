#!/bin/bash
# envia um trecho de JS ao navegador persistente: ferramentas/nav.sh [porta] <<'JS' ... JS
PORT=${1:-9333}
curl -sS --noproxy 127.0.0.1 -X POST --data-binary @- http://127.0.0.1:$PORT/
echo
