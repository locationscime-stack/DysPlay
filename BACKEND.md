# DysPlay — backend OCR (branche main)

Proxy OCR Mistral pour DysPlay. La cle API reste cote Render (DYSPLAY_MISTRAL_API_KEY), jamais dans le code.

POST /api/ocr { image: dataUrl } -> { text }
GET / -> health check

CORS limite a https://locationscime-stack.github.io

## Deployer sur Render
1. dashboard.render.com -> New Web Service -> GitHub -> locationscime-stack/DysPlay -> branche main
2. render.yaml pre-remplit la config (Node, plan free, npm start, health check /)
3. Environment -> Add : DYSPLAY_MISTRAL_API_KEY = cle https://console.mistral.ai
4. URL obtenue -> la copier dans OCR_API dans js/app.js
