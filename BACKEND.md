# DysPlay — backend OCR (branche Dysplay-backend)

Proxy OCR Mistral pour DysPlay. La cle API reste cote Render (MISTRAL_API_KEY), jamais dans le code.

POST /api/ocr { image: dataUrl } -> { text }
GET / -> health check

CORS limite a https://locationscime-stack.github.io

## Deployer sur Render
1. dashboard.render.com -> New Web Service -> GitHub -> locationscime-stack/DysPlay
2. Branch : Dysplay-backend
3. render.yaml pre-remplit la config (Node, plan free, npm start, health check /)
4. Environment -> Add : MISTRAL_API_KEY = cle https://console.mistral.ai
5. URL obtenue -> la copier dans OCR_API dans js/app.js de la branche main
