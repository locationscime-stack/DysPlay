(function(){
  var VOICE_KEY = 'dysplay-voice-v1';
  var FS_KEY = 'dysplay-fs-v1';
  function pickVoices(){
    var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    var fr = vs.filter(function(v){ return /fr/i.test(v.lang); });
    return { all: fr, get: function(kind){
      if (!fr.length) return null;
      var names = kind === 'h' ? [/Thomas|Nicolas|Paul|Henri|male|homme/i] : [/Amelie|Audrey|Julie|Marie|female|femme|Google fr/i];
      for (var i = 0; i < names.length; i++) for (var j = 0; j < fr.length; j++) if (names[i].test(fr[j].name)) return fr[j];
      return fr[0];
    }};
  }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function(){};
  function speak(text, btn){
    if (!window.speechSynthesis) { alert('La lecture à voix haute n\u2019est pas disponible sur cet appareil.'); return; }
    speechSynthesis.cancel();
    var kind = 'f';
    try { kind = localStorage.getItem(VOICE_KEY) || 'f'; } catch(e){}
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoices().get(kind);
    if (v) u.voice = v;
    u.lang = 'fr-FR'; u.rate = 0.92;
    speechSynthesis.speak(u);
    if (btn) { btn.classList.add('talk'); speechSynthesis.onend = function(){ btn.classList.remove('talk'); }; }
  }
  var curVoice = 'f';
  try { curVoice = localStorage.getItem(VOICE_KEY) || 'f'; } catch(e){}
  var btnVoice = document.getElementById('btnVoice');
  btnVoice.textContent = curVoice === 'h' ? '🎙️ Voix homme' : '🎙️ Voix femme';
  btnVoice.onclick = function(){
    curVoice = curVoice === 'f' ? 'h' : 'f';
    try { localStorage.setItem(VOICE_KEY, curVoice); } catch(e){}
    btnVoice.textContent = curVoice === 'h' ? '🎙️ Voix homme' : '🎙️ Voix femme';
    speak(curVoice === 'h' ? 'Bonjour, je suis la voix homme.' : 'Bonjour, je suis la voix femme.');
  };
  function setFs(f){
    try { localStorage.setItem(FS_KEY, String(f)); } catch(e){}
    document.documentElement.style.setProperty('--fs', String(f));
  }
  var fs = 1;
  try { fs = pa
rseFloat(localStorage.getItem(FS_KEY) || '1') || 1; } catch(e){}
  setFs(fs);
  document.getElementById('btnFontUp').onclick = function(){ fs = Math.min(1.5, fs + 0.1); setFs(fs); };
  document.getElementById('btnFontDown').onclick = function(){ fs = Math.max(0.85, fs - 0.1); setFs(fs); };

  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function(t){
    t.onclick = function(){
      tabs.forEach(function(x){ x.classList.remove('on'); });
      t.classList.add('on');
      document.querySelectorAll('.sec').forEach(function(s){ s.classList.remove('on'); });
      document.getElementById('sec-' + t.dataset.tab).classList.add('on');
      if (window.speechSynthesis) speechSynthesis.cancel();
    };
  });

  function speakBtn(txt){
    var b = document.createElement('button');
    b.className = 'speak'; b.textContent = '🔊'; b.type = 'button';
    b.onclick = function(){ speak(txt, b); };
    return b;
  }
  function esc(s){ var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  var listVerbes = document.getElementById('listVerbes');
  function renderVerbes(q){
    q = (q || '').trim().toLowerCase();
    listVerbes.innerHTML = '';
    window.DYS.verbs.forEach(function(vb){
      if (q && vb.v.toLowerCase().indexOf(q) === -1 && vb.def.toLowerCase().indexOf(q) === -1) return;
      var c = document.createElement('div'); c.className = 'vcard';
      var h = document.createElement('div'); h.className = 'vhead';
      var ic = document.createElement('span'); ic.className = 'vic'; ic.textContent = vb.ic;
      var nm = document.createElement('span'); nm.className = 'vname'; nm.textContent = vb.v;
      h.appendChild(ic); h.appendChild(nm); h.appendChild(speakBtn(vb.v + '. ' + vb.def + ' Exemple : ' + vb.ex));
      var d1 = document.createElement('div'); d1.className = 'vdef'; d1.textContent = vb.def;
      var d2 = document.createElement('div'); d2.className = 'vex'; d2.textContent = 'Exemple : ' + vb.ex;
      c.appendChild(h); c.ap
pendChild(d1); c.appendChild(d2);
      listVerbes.appendChild(c);
    });
    if (!listVerbes.children.length) listVerbes.innerHTML = '<p class="vex">Aucun verbe trouvé.</p>';
  }
  document.getElementById('searchVerbes').oninput = function(e){ renderVerbes(e.target.value); };
  renderVerbes('');

  var selMat = document.getElementById('selMat');
  var listLexique = document.getElementById('listLexique');
  Object.keys(window.DYS.lexiques).forEach(function(k){
    var o = document.createElement('option'); o.value = k; o.textContent = window.DYS.lexiques[k].name;
    selMat.appendChild(o);
  });
  function renderLexique(){
    var lk = window.DYS.lexiques[selMat.value];
    listLexique.innerHTML = '';
    lk.words.forEach(function(w){
      var c = document.createElement('div'); c.className = 'vcard';
      var h = document.createElement('div'); h.className = 'vhead';
      var nm = document.createElement('span'); nm.className = 'vname'; nm.textContent = w.m;
      h.appendChild(nm); h.appendChild(speakBtn(w.m + '. ' + w.d));
      var d1 = document.createElement('div'); d1.className = 'vdef'; d1.textContent = w.d;
      c.appendChild(h); c.appendChild(d1);
      listLexique.appendChild(c);
    });
  }
  selMat.onchange = renderLexique;
  renderLexique();

  var ACT_RE = /\s+(?:et|ou)\s+(?=(?:en\s+(?:vert|bleu|rouge|noir|jaune|orange|violet|rose|gris|gras|pointillés?)\b)|(?:[a-zàâçéèêëîïôûùü]+(?:ez|er))\b|(?:puis\b|ensuite\b|alors\b|enfin\b))/gi;
  function lastImperative(s){
    var words = s.split(/\s+/).filter(function(w){ return /ez$/i.test(w); });
    return words.length ? words[words.length - 1].replace(/[.,;:!?]$/, '') : null;
  }
  function addPiece(piece, out){
    piece = piece.trim().replace(/^[,:]?\s*/, '').replace(/^\d+[.)]\s*/, '');
    if (piece.length < 2) return;
    var m = piece.match(/^(?:et|ou)\s+(en\s+(?:vert|bleu|rouge|noir|jaune|orange|violet|rose|gris|gras|pointillés?))\b(.*)$/i);
    if (m) {
      var v = lastImperative(out.length ? out[ou
t.length - 1] : '');
      piece = (v ? v + ' ' : '') + m[1] + m[2];
    } else piece = piece.replace(/^(?:et|ou)\s+/i, '');
    if (piece.length > 1) out.push(piece);
  }
  function splitSteps(t){
    t = t.replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var parts = t.split(/(?<=[.!?;:])\s+|\s+(?=puis\b|ensuite\b|alors\b|enfin\b|après\b)/i)
      .map(function(s){ return s.trim().replace(/^\d+[.)]\s*/, ''); })
      .filter(function(s){ return s.length > 1; });
    var out = [];
    parts.forEach(function(p){
      ACT_RE.lastIndex = 0;
      var cuts = [], m;
      while ((m = ACT_RE.exec(p)) !== null) cuts.push(m.index);
      if (cuts.length) {
        var prev = 0;
        cuts.forEach(function(ci){
          addPiece(p.slice(prev, ci), out);
          prev = ci;
        });
        addPiece(p.slice(prev), out);
      } else if (p.length > 110) {
        p.split(/,\s+(?=puis\b|ensuite\b|et\b|alors\b)/i).forEach(function(x){ if (x.trim().length > 1) out.push(x.trim()); });
      } else out.push(p);
    });
    return out;
  }
  function buildSteps(container, steps, origText){
    container.innerHTML = '';
    if (!steps.length) { container.innerHTML = '<p class="vex">Aucune consigne détectée.</p>'; return; }
    if (origText) {
      var orig = document.createElement('div'); orig.className = 'orig';
      orig.innerHTML = '<b>Consigne d\u2019origine :</b><br>' + esc(origText);
      container.appendChild(orig);
    }
    steps.forEach(function(s, i){
      var d = document.createElement('div'); d.className = 'step';
      var cb = document.createElement('input'); cb.type = 'checkbox';
      cb.onchange = function(){ d.classList.toggle('done', cb.checked); };
      var tx = document.createElement('span'); tx.className = 'steptxt'; tx.textContent = (i + 1) + '. ' + s;
      d.appendChild(cb); d.appendChild(tx); d.appendChild(speakBtn((i + 1) + '. ' + s));
      container.appendChild(d);
    });
    var all = document.createElement('button'); all.className 
= 'btn big'; all.type = 'button';
    all.style.marginTop = '0.9rem'; all.textContent = '🔊 Tout écouter';
    all.onclick = function(){ speak(steps.map(function(s, i){ return 'Étape ' + (i + 1) + '. ' + s; }).join(' ')); };
    container.appendChild(all);
  }

  var btnDecoupe = document.getElementById('btnDecoupe');
  var clairOut = document.getElementById('clairOut');
  btnDecoupe.onclick = function(){
    buildSteps(clairOut, splitSteps(document.getElementById('txtConsigne').value), document.getElementById('txtConsigne').value);
  };

  var OCR_API = '/api/ocr';
  var photos = [];
  var inpPhotos = document.getElementById('inpPhotos');
  var photoThumbs = document.getElementById('photoThumbs');
  var photoStatus = document.getElementById('photoStatus');
  var photoOut = document.getElementById('photoOut');
  var btnPhotoAnalyse = document.getElementById('btnPhotoAnalyse');
  function updateTrial(){
    fetch('/api/status').then(function(r){ return r.json(); }).then(function(j){
      var el = document.getElementById('photoTrial');
      var chip = document.getElementById('globalTrial');
      var txt = j.active
        ? '🧪 Test : ' + j.joursRestants + ' jour' + (j.joursRestants > 1 ? 's' : '') + ' restant' + (j.joursRestants > 1 ? 's' : '') + ' · ' + j.appels + ' appel' + (j.appels > 1 ? 's' : '')
        : '⛔ Test terminé : scan Mistral coupé';
      if (el) el.textContent = j.active ? txt + ' — le scan local reste disponible.' : '⛔ Période de test terminée : le scan Mistral est coupé. Utilise le scan local.';
      if (chip) chip.textContent = txt;
    }).catch(function(){
      var el = document.getElementById('photoTrial');
      if (el) el.textContent = 'Compteur test : serveur injoignable.';
    });
  }
  updateTrial();
  function renderThumbs(){
    photoThumbs.innerHTML = '';
    photos.forEach(function(p, i){
      var w = document.createElement('div'); w.style.position = 'relative';
      var img = document.createElement('img');
      img.src = p.dataUrl; img.alt = 'Photo ' + (i + 1);
      img.style.width = '84px'; img.style.height = '84px'; img.style.objectFit = 'cover';
      img.style.borderRadius = '10px'; img.style.bo
rder = '1px solid #34344e';
      var del = document.createElement('button'); del.className = 'speak'; del.type = 'button'; del.textContent = '✖';
      del.title = 'Retirer cette photo';
      del.style.position = 'absolute'; del.style.top = '-8px'; del.style.right = '-8px'; del.style.padding = '.15rem .4rem';
      del.onclick = function(){ photos.splice(i, 1); renderThumbs(); };
      w.appendChild(img); w.appendChild(del);
      photoThumbs.appendChild(w);
    });
  }
  inpPhotos.onchange = function(e){
    var files = Array.prototype.slice.call(e.target.files || []);
    files.forEach(function(f){
      if (photos.length >= 5) return;
      var rd = new FileReader();
      rd.onload = function(){ if (photos.length < 5) { photos.push({ dataUrl: rd.result }); renderThumbs(); } };
      rd.readAsDataURL(f);
    });
    inpPhotos.value = '';
  };
  function addPhotoCard(i, txt){
    var c = document.createElement('div'); c.className = 'vcard'; c.style.marginTop = '0.9rem';
    var h = document.createElement('div'); h.className = 'vhead';
    var nm = document.createElement('span'); nm.className = 'vname'; nm.textContent = '📷 Photo ' + (i + 1);
    h.appendChild(nm);
    var ta = document.createElement('textarea');
    ta.rows = 5; ta.value = txt;
    ta.placeholder = 'Texte détecté — tu peux le corriger ici avant de le mettre en forme.';
    var b = document.createElement('button'); b.className = 'btn big'; b.type = 'button';
    b.style.marginTop = '.6rem'; b.textContent = '🪜 Mettre en forme selon la méthode';
    b.onclick = function(){
      var zone = document.createElement('div');
      buildSteps(zone, splitSteps(ta.value), null);
      var old = c.querySelector('.stepsZone');
      if (old) old.remove();
      zone.className = 'stepsZone';
      c.appendChild(zone);
    };
    c.appendChild(h); c.appendChild(ta); c.appendChild(b);
    photoOut.appendChild(c);
  }
  function ocrMistral(dataUrl){
    return fetch(OCR_API, {
      method: 'POST',
      headers:
 { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataUrl })
    }).then(function(r){
      if (!r.ok) throw new Error('proxy ' + r.status);
      return r.json();
    }).then(function(j){
      if (!j.text) throw new Error('reponse vide');
      return j.text;
    });
  }
  function ocrLocal(dataUrl){
    if (!window.Tesseract) return Promise.reject(new Error('tesseract absent'));
    return window.Tesseract.recognize(dataUrl, 'fra').then(function(res){
      return (res && res.data && res.data.text ? res.data.text : '').replace(/[ \t]+\n/g, '\n').trim();
    });
  }
  btnPhotoAnalyse.onclick = function(){
    if (!photos.length) { alert('Ajoute d\u2019abord une photo.'); return; }
    var moteur = document.getElementById('selOcr').value;
    btnPhotoAnalyse.disabled = true;
    photoOut.innerHTML = '';
    var i = 0;
    var mode = moteur;
    function next(){
      if (i >= photos.length) {
        photoStatus.textContent = 'Analyse terminée. Vérifie le texte détecté, corrige-le si besoin, puis mets-le en forme.';
        btnPhotoAnalyse.disabled = false;
        updateTrial();
        return;
      }
      var idx = i++;
      photoStatus.textContent = (mode === 'mistral' ? '🤖 Scan Mistral' : '📴 Scan local') + ' — photo ' + (idx + 1) + '/' + photos.length + '…';
      var ocr = mode === 'mistral' ? ocrMistral(photos[idx].dataUrl) : ocrLocal(photos[idx].dataUrl);
      ocr.then(function(txt){
        addPhotoCard(idx, txt);
        next();
      }).catch(function(){
        if (mode === 'mistral') {
          photoStatus.textContent = 'Scan Mistral indisponible — bascule sur le scan local (Tesseract).';
          mode = 'local';
        }
        ocrLocal(photos[idx].dataUrl).then(function(txt){
          addPhotoCard(idx, txt);
          next();
        }).catch(function(){
          addPhotoCard(idx, '');
          next();
        });
      });
    }
    next();
  };

  var BETA_KEY = 'dysplay-beta-v1';
  function loadBeta(){ try { re
turn JSON.parse(localStorage.getItem(BETA_KEY) || '[]'); } catch(e){ return []; } }
  function saveBeta(a){ try { localStorage.setItem(BETA_KEY, JSON.stringify(a)); } catch(e){} }
  var betaOut = document.getElementById('betaOut');
  function renderBeta(){
    var arr = loadBeta();
    betaOut.innerHTML = '';
    if (!arr.length) { betaOut.innerHTML = '<p class="vex">Aucune note pour le moment.</p>'; return; }
    arr.forEach(function(e, i){
      var c = document.createElement('div'); c.className = 'vcard';
      var h = document.createElement('div'); h.className = 'vhead';
      var nm = document.createElement('span'); nm.className = 'vname';
      nm.textContent = (e.type === 'Amélioration' ? '💡' : '💬') + ' ' + e.type;
      var del = document.createElement('button'); del.className = 'speak'; del.type = 'button'; del.textContent = '✖';
      del.title = 'Supprimer cette note';
      del.onclick = function(){ var a = loadBeta(); a.splice(i, 1); saveBeta(a); renderBeta(); };
      h.appendChild(nm); h.appendChild(del);
      var d1 = document.createElement('div'); d1.className = 'vdef'; d1.textContent = e.text;
      var d2 = document.createElement('div'); d2.className = 'vex'; d2.textContent = new Date(e.date).toLocaleString('fr-FR');
      c.appendChild(h); c.appendChild(d1); c.appendChild(d2);
      betaOut.appendChild(c);
    });
  }
  document.getElementById('btnBetaAdd').onclick = function(){
    var t = document.getElementById('txtBeta').value.trim();
    if (!t) { alert('Écris d\u2019abord ta remarque.'); return; }
    var a = loadBeta();
    a.unshift({ type: document.getElementById('selBetaType').value, text: t, date: Date.now() });
    saveBeta(a);
    document.getElementById('txtBeta').value = '';
    renderBeta();
  };
  document.getElementById('btnBetaExport').onclick = function(){
    var a = loadBeta();
    if (!a.length) { alert('Rien à exporter.'); return; }
    var lines = ['DysPlay — Chat BetaTest', '=======================', ''];
    a.slice().
reverse().forEach(function(e){
      lines.push('[' + new Date(e.date).toLocaleString('fr-FR') + '] ' + e.type.toUpperCase());
      lines.push(e.text);
      lines.push('');
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url; link.download = 'dysplay-betatest.txt';
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  };
  document.getElementById('btnBetaClear').onclick = function(){
    if (confirm('Effacer toutes les notes ?')) { saveBeta([]); renderBeta(); }
  };
  renderBeta();
})();
