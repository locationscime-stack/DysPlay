// Serveur Render — DysPlay complet : site statique + proxy OCR Mistral
// Compteur test : le service s'arrete le 22 janvier 2027 (30 jours a partir du 23/12/2026).
var express = require('express');
var path = require('path');
var app = express();
app.use(express.json({ limit: '15mb' }));

// Site statique servi depuis la racine du repo (index.html, css/, js/)
app.use(express.static(path.join(__dirname)));

var TRIAL_END = new Date('2027-01-22T00:00:00Z').getTime();
var calls = 0;

function trialState() {
  var left = TRIAL_END - Date.now();
  return { active: left > 0, joursRestants: Math.max(0, Math.ceil(left / 86400000)) };
}

app.get('/api/status', function(req, res) {
  var s = trialState();
  res.json({ active: s.active, joursRestants: s.joursRestants, appels: calls });
});

app.post('/api/ocr', async function(req, res) {
  var s = trialState();
  if (!s.active) return res.status(403).json({ error: 'Période de test terminée. Le scan Mistral est coupé.', joursRestants: 0 });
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
    calls++;
    var text = (data.pages && data.pages[0] && data.pages[0].markdown ? data.pages[0].markdown : '')
      .replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '').replace(/^>\s?/gm, '').trim();
    res.json({ text: text, joursRestants: trialState().joursRestants, appels: calls });
  } catch (e) {
    res.status(500).json({ error: 'Erreur proxy : ' + (e && e.message) });
  }
});

var port = process.env.PORT || 3000;
app.listen(port, function() { console.log('DysPlay sur le port ' + port); });
