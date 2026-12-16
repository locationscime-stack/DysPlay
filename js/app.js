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
  try { fs = parseFloat(localStorage.getItem(FS_KEY) || '1') || 1; } catch(e){}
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
      c.appendChild(h); c.appendChild(d1); c.appendChild(d2);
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

  var btnDecoupe = document.getElementById('btnDecoupe');
  var clairOut = document.getElementById('clairOut');
  function splitSteps(t){
    t = t.replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var parts = t.split(/(?<=[.!?;:])\s+|\s+(?=puis\b|ensuite\b|alors\b|enfin\b|après\b)/i).filter(function(s){ return s.trim().length > 1; });
    var out = [];
    parts.forEach(function(p){
      p = p.trim();
      if (p.length > 110) {
        p.split(/,\s+(?=puis\b|ensuite\b|et\b|alors\b)/i).forEach(function(x){ if (x.trim().length > 1) out.push(x.trim().replace(/^\d+[.)]\s*/, '')); });
      } else out.push(p.replace(/^\d+[.)]\s*/, ''));
    });
    return out;
  }
  btnDecoupe.onclick = function(){
    var t = document.getElementById('txtConsigne').value;
    var steps = splitSteps(t);
    clairOut.innerHTML = '';
    if (!steps.length) { clairOut.innerHTML = '<p class="vex">Écris d\u2019abord une consigne à découper.</p>'; return; }
    var orig = document.createElement('div'); orig.className = 'orig';
    orig.innerHTML = '<b>Consigne d\u2019origine :</b><br>' + esc(t);
    clairOut.appendChild(orig);
    steps.forEach(function(s, i){
      var d = document.createElement('div'); d.className = 'step';
      var cb = document.createElement('input'); cb.type = 'checkbox';
      cb.onchange = function(){ d.classList.toggle('done', cb.checked); };
      var tx = document.createElement('span'); tx.className = 'steptxt'; tx.textContent = (i + 1) + '. ' + s;
      d.appendChild(cb); d.appendChild(tx); d.appendChild(speakBtn((i + 1) + '. ' + s));
      clairOut.appendChild(d);
    });
    var all = document.createElement('button'); all.className = 'btn big'; all.type = 'button';
    all.style.marginTop = '0.9rem'; all.textContent = '🔊 Tout écouter';
    all.onclick = function(){ speak(steps.map(function(s, i){ return 'Étape ' + (i + 1) + '. ' + s; }).join(' ')); };
    clairOut.appendChild(all);
  };
})();
