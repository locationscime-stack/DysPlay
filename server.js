// Serveur Render — proxy OCR Mistral pour DysPlay
var express = require('express');
var app = express();
app.use(express.json({ limit: '15mb' }));

var ALLOWED = 'https://locationscime-stack.github.io';
app.use(function(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  next();
});

app.post('/api/ocr', async function(req, res) {
  var key = process.env.DYSPLAY_MISTRAL_API_KEY;
  if (!key) return res.status(500).json({ error: 'DYSPLAY_MISTRAL_API_KEY non configurée' });
  var image = req.body && req.body.image;
  if (!image || typeof image !== 'string' || image.indexOf('data:image/') !== 0) {
    return res.status(400).json({ error: 'Champ image (data URL) manquant' });
  }
  try {
    var r = await fetch('https://api.mistralai.com/v1/ocr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({ model: 'mistral-ocr-latest', pages: [{ type: 'image_url', image_url: image }] })
    });
    var data = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'Mistral OCR ' + r.status, detail: data });
    var text = (data.pages && data.pages[0] && data.pages[0].markdown ? data.pages[0].markdown : '')
      .replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '').replace(/^>\s?/gm, '').trim();
    res.json({ text: text });
  } catch (e) {
    res.status(500).json({ error: 'Erreur proxy : ' + (e && e.message) });
  }
});

app.get('/', function(req, res) { res.send('DysPlay backend OK'); });

var port = process.env.PORT || 3000;
app.listen(port, function() { console.log('Backend DysPlay sur le port ' + port); });
