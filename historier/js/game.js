/**
 * Pelles historier: skaermen, lyden og stemmen.
 *
 * Menuen (overlayet, saa pilen i hjoernet altid foerer hertil) er tre store
 * billeder, én pr. historie. Et tryk, og historien laeses som i julekalenderen:
 * tre afsnit med hvert sit malede billede, stemmen laeser én saetning ad gangen
 * med underteksten paa en papirstrimmel til den voksne, og ved et spoergsmaal
 * holdes en pause med et pulserende oere, saa boernene kan svare hoejt. Der er
 * ingen brik. Bagefter kommer historiens opgave (julekalenderens lege.js), en
 * lille fejring og tilbage til menuen.
 *
 * Motoren er laant fra jul/js/game.js; opgaverne, legene og maleriet fra jul/js/.
 * Ingen netvaerk, ingen lagring: intet huskes, naar siden lukkes.
 */
(function () {
  'use strict';

  var Hs = window.Historier, O = window.Opgaver, M = window.Maleri, LEGE = window.JulLege;
  var KANT = '#5e4a3a', PAPIR = '#f8f1e6';
  var LYT_TID = 5;                 // sekunder til at svare hoejt paa et spoergsmaal

  // Skallen tror, den ligger to mapper nede (games/x/); historierne ligger én, som bogen.
  var hjem = document.getElementById('hjem'); if (hjem) hjem.href = '../';

  var scene = document.getElementById('scene'), ctx = scene.getContext('2d');
  var overlay = document.getElementById('overlay'), valg = document.getElementById('valg');
  var styring = document.getElementById('styring'), undertekst = document.getElementById('undertekst'), linje = document.getElementById('linje');
  var knapTilbage = document.getElementById('tilbage'), knapPause = document.getElementById('pause'), knapFrem = document.getElementById('frem');
  var prikker = document.getElementById('prikker'), lydknap = document.getElementById('lydknap');

  /* ---------- lyd ---------- */

  var lydTil = true, lyd = null;
  function lydKontekst() {
    if (!lyd) lyd = new (window.AudioContext || window.webkitAudioContext)();
    if (lyd.state !== 'running') lyd.resume();
    return lyd;
  }
  // iOS: lyden maa foerst starte efter et tryk. Derfor laves konteksten foerst her.
  ['touchend', 'click'].forEach(function (type) {
    document.addEventListener(type, function () { try { lydKontekst(); } catch (e) { /* lyd er pynt */ } }, true);
  });
  function tone(frekvens, laengde, styrke, type) {
    if (!lydTil || !lyd) return;
    try {
      var k = lydKontekst(), o = k.createOscillator(), g = k.createGain();
      o.type = type || 'triangle'; o.frequency.value = frekvens; g.gain.value = styrke || 0.12;
      g.gain.exponentialRampToValueAtTime(0.0001, k.currentTime + laengde);
      o.connect(g); g.connect(k.destination); o.start(); o.stop(k.currentTime + laengde);
    } catch (e) { /* lyd er pynt */ }
  }
  function melodi(toner, mellemrum) { toner.forEach(function (f, i) { setTimeout(function () { tone(f, 0.18, 0.11); }, i * (mellemrum || 110)); }); }
  function dunk() { tone(180, 0.16, 0.16, 'sine'); }
  function klik() { tone(880, 0.06, 0.1, 'square'); tone(1320, 0.12, 0.08); }

  /* ---------- stemmen ---------- */

  var stemme = window.Stemme.ny({ mappe: 'lyd/', kontekst: function () { return lyd; }, til: function () { return lydTil; }, rate: 0.9 });
  var taleGen = 0, taleTimer = null, kilder = [];
  function tie() {
    taleGen++; clearTimeout(taleTimer);
    stemme.tie();
    kilder.forEach(function (k) { try { k.stop(); } catch (e) { /* allerede stoppet */ } });
    kilder = [];
  }
  /** Saa laenge tager en saetning cirka at sige. Bruges, naar der ingen stemme er, og som vagt. */
  function varighed(tekst) { return 700 + String(tekst).length * 62; }
  function sige(tekst, faerdig) {
    tie();
    var g = taleGen, start = Date.now(), slut = false, anslag = varighed(tekst);
    function done() { if (slut || g !== taleGen) return; slut = true; clearTimeout(taleTimer); if (faerdig) faerdig(); }
    function vagt() {
      if (g !== taleGen) return;
      try {
        if (window.speechSynthesis && window.speechSynthesis.speaking && Date.now() - start < anslag * 3) { taleTimer = setTimeout(vagt, 300); return; }
      } catch (e) { /* ingen stemme */ }
      done();
    }
    taleTimer = setTimeout(vagt, anslag);
    stemme.sig(tekst, done, function (sek) { if (g !== taleGen) return; clearTimeout(taleTimer); taleTimer = setTimeout(done, sek * 1000 + 700); });
  }
  /* Ordklippene ("Her har du ordet kat.") laanes fra Bogstavvejen og Rimhulen og spilles hele, for sig. */
  var buffere = {};
  function hentKlip(sti) {
    if (!buffere[sti]) {
      buffere[sti] = fetch('../' + sti).then(function (r) { if (!r.ok) throw new Error(sti); return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (ok, nej) { lydKontekst().decodeAudioData(ab, ok, nej); }); });
      buffere[sti].catch(function () { delete buffere[sti]; });
    }
    return buffere[sti];
  }
  function klip(ord, faerdig) {
    var info = O.ord(ord);
    if (!info) { if (faerdig) faerdig(); return; }
    if (!lydTil || !lyd) { sige(info.reserve, faerdig); return; }
    tie();
    var g = taleGen, slut = false;
    function done() { if (slut || g !== taleGen) return; slut = true; clearTimeout(taleTimer); if (faerdig) faerdig(); }
    taleTimer = setTimeout(function () { if (g === taleGen && !slut) sige(info.reserve, faerdig); }, 5000);
    hentKlip(info.klip).then(function (buf) {
      if (g !== taleGen) return;
      clearTimeout(taleTimer);
      var k = lydKontekst(), s = k.createBufferSource();
      s.buffer = buf; s.connect(k.destination); s.start(); kilder.push(s);
      s.onended = done; taleTimer = setTimeout(done, buf.duration * 1000 + 500);
    }).catch(function () { if (g === taleGen) sige(info.reserve, faerdig); });
  }
  /** Flere ting i traek: tekst (sige) eller { ord } (ordklip). Afbrydes, naar noget andet siges. */
  function raekke(trin, faerdig) {
    var i = 0;
    (function naeste() {
      if (i >= trin.length) { if (faerdig) faerdig(); return; }
      var t = trin[i++];
      if (typeof t === 'string') sige(t, naeste); else klip(t.ord, naeste);
    })();
  }

  /* ---------- billeder ---------- */

  // "jul:" foran en sti betyder i maleri.js: fra sidens egen mappe (her historier/)
  function billede(a) { return 'jul:' + a.billede; }
  Object.keys(O.FIGURER).forEach(function (n) { if (O.FIGURER[n]) M.hent(O.FIGURER[n]); });
  Object.keys(O.TING).forEach(function (n) { if (O.TING[n].billede) M.hent(O.TING[n].billede); });
  Hs.HISTORIER.forEach(function (h) { h.afsnit.forEach(function (a) { M.hent(billede(a)); }); });
  var tomt = document.createElement('canvas'); tomt.width = tomt.height = 4;
  /** Billedet daekker hele feltet (som CSS cover). */
  function daek(c, b, x, y, w, h) {
    var k = Math.max(w / b.naturalWidth, h / b.naturalHeight);
    c.drawImage(b, x + (w - b.naturalWidth * k) / 2, y + (h - b.naturalHeight * k) / 2, b.naturalWidth * k, b.naturalHeight * k);
  }
  /** Baggrunden bag opgaverne: historiens sidste billede, saa man stadig er det samme sted. */
  var opgaveHistorie = null;
  function tegnBaggrund(c, W, H) {
    var sti = opgaveHistorie ? billede(opgaveHistorie.afsnit[opgaveHistorie.afsnit.length - 1]) : null;
    if (sti && M.klar(sti)) daek(c, M.hent(sti), 0, 0, W, H);
    else { c.fillStyle = '#e5d3ae'; c.fillRect(0, 0, W, H); }
  }

  /* ---------- laerredet og stoerrelsen ---------- */

  var W = 0, H = 0;
  function dprNu() { return Math.min(window.devicePixelRatio || 1, 2); }
  function tilpas() {
    W = window.innerWidth; H = window.innerHeight;
    var d = dprNu();
    scene.width = Math.round(W * d); scene.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    placerUndertekst();
  }
  window.addEventListener('resize', tilpas);

  /* ---------- fest ---------- */

  var FARVER = ['#d95f45', '#5f9fc9', '#93bc63', '#f0c46a', '#9b7bd4', '#e08a52'];
  var partikler = [];
  function fest(x, y, antal, fart, form) {
    for (var i = 0; i < (antal || 30); i++) {
      var v = Math.random() * Math.PI * 2, s = (fart || 260) * (0.35 + Math.random() * 0.75);
      partikler.push({ x: x, y: y, vx: Math.cos(v) * s, vy: Math.sin(v) * s - (fart || 260) * 0.3, liv: 0, maks: 1 + Math.random() * 0.9,
        farve: FARVER[i % FARVER.length], r: 4 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, form: form || (i % 3 ? 'konfetti' : 'gnist') });
    }
  }
  function opdaterPartikler(dt) {
    for (var i = partikler.length - 1; i >= 0; i--) {
      var p = partikler[i];
      p.liv += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 0.985; p.rot += p.vr * dt;
      if (p.liv > p.maks) partikler.splice(i, 1);
    }
  }
  function tegnPartikler(c) {
    partikler.forEach(function (p) {
      var a = 1 - p.liv / p.maks;
      if (p.form === 'gnist') { M.gnist(c, p.x, p.y, p.r * 1.6, a); return; }
      c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.rot);
      c.fillStyle = p.farve; c.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      c.restore();
    });
  }

  /* ---------- ikoner ---------- */

  var PIL_FREM = '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M10 28h30" fill="none" stroke="#6b5545" stroke-width="7" stroke-linecap="round"/><path d="M30 14l15 14-15 14" fill="none" stroke="#6b5545" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PIL_TILBAGE = '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M46 28H16" fill="none" stroke="#6b5545" stroke-width="7" stroke-linecap="round"/><path d="M26 14L11 28l15 14" fill="none" stroke="#6b5545" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PAUSE = '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="15" y="12" width="9" height="32" rx="3" fill="#f8f1e6"/><rect x="32" y="12" width="9" height="32" rx="3" fill="#f8f1e6"/></svg>';
  var SPIL = '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M19 12l24 16-24 16z" fill="#f8f1e6" stroke="#f8f1e6" stroke-width="3" stroke-linejoin="round"/></svg>';
  knapTilbage.innerHTML = PIL_TILBAGE; knapFrem.innerHTML = PIL_FREM; knapPause.innerHTML = PAUSE;
  lydknap.innerHTML = window.Menu.lyd(lydTil);
  lydknap.addEventListener('click', function () { lydTil = !lydTil; if (!lydTil) tie(); lydknap.innerHTML = window.Menu.lyd(lydTil); });

  /** Hoejttaleren: tryk for at hoere spoergsmaalet igen. Tegnes paa laerredet. */
  function tegnHoejttaler(c, x, y, r) {
    c.save();
    c.fillStyle = PAPIR; c.shadowColor = 'rgba(107,85,68,.25)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = KANT; c.beginPath();
    c.moveTo(x - r * 0.45, y - r * 0.16); c.lineTo(x - r * 0.22, y - r * 0.16); c.lineTo(x + r * 0.06, y - r * 0.4); c.lineTo(x + r * 0.06, y + r * 0.4);
    c.lineTo(x - r * 0.22, y + r * 0.16); c.lineTo(x - r * 0.45, y + r * 0.16); c.closePath(); c.fill();
    c.strokeStyle = KANT; c.lineWidth = Math.max(2, r * 0.09); c.lineCap = 'round';
    c.beginPath(); c.arc(x + r * 0.1, y, r * 0.26, -0.8, 0.8); c.stroke();
    c.beginPath(); c.arc(x + r * 0.1, y, r * 0.46, -0.8, 0.8); c.stroke();
    c.restore();
  }
  /** Oeret, der pulserer, mens boernene svarer hoejt. */
  function tegnOere(c, x, y, r, t) {
    var puls = 1 + Math.sin(t * 5) * 0.08;
    c.save();
    for (var i = 0; i < 3; i++) {
      var k = ((t * 0.7 + i / 3) % 1);
      c.strokeStyle = 'rgba(240,196,106,' + (0.7 * (1 - k)) + ')'; c.lineWidth = 6;
      c.beginPath(); c.arc(x, y, r * (1.05 + k * 0.8), 0, 7); c.stroke();
    }
    c.fillStyle = 'rgba(248,241,230,.95)'; c.shadowColor = 'rgba(94,74,58,.3)'; c.shadowBlur = 16; c.shadowOffsetY = 6;
    c.beginPath(); c.arc(x, y, r * puls, 0, 7); c.fill(); c.shadowColor = 'transparent';
    c.translate(x, y); c.scale(r / 50 * puls, r / 50 * puls);
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#f4d3b4'; c.strokeStyle = KANT; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-6, 30); c.bezierCurveTo(-26, 26, -24, -2, -20, -14); c.bezierCurveTo(-14, -34, 18, -38, 22, -12);
    c.bezierCurveTo(25, 4, 10, 8, 8, 20); c.bezierCurveTo(6, 30, 0, 32, -6, 30); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-8, -6); c.bezierCurveTo(-6, -20, 12, -22, 10, -6); c.bezierCurveTo(9, 2, 0, 2, 0, 10); c.stroke();
    c.restore();
  }

  /* ================= menuen ================= */

  var skaerm = 'menu', hist = null, leg = null;

  // Ét stort billede pr. historie. Titlen staar der til den voksne; boernene vaelger efter billedet.
  valg.innerHTML = Hs.HISTORIER.map(function (h, i) {
    return '<button class="kort" type="button" data-nr="' + i + '" aria-label="' + h.titel + '">' +
      '<img src="' + h.afsnit[0].billede + '" alt=""><span>' + h.titel + '</span></button>';
  }).join('');
  valg.addEventListener('click', function (e) {
    var k = e.target.closest ? e.target.closest('.kort') : null;
    if (k) { klik(); startHistorie(Hs.HISTORIER[+k.getAttribute('data-nr')]); }
  });
  function visMenu() {
    tie(); hist = null; leg = null; opgaveHistorie = null; skaerm = 'menu';
    styring.hidden = true; undertekst.hidden = true; overlay.hidden = false;
  }

  /* ================= historien ================= */

  function billedFelt() {
    var V = 70, Hm = W > 700 ? 122 : 86, top = 12, bund = H > 520 ? 92 : 58;
    var b = Math.min(W - V - Hm, (H - top - bund) * 4 / 3), h = b * 3 / 4;
    return { x: V + (W - V - Hm - b) / 2, y: top + (H - top - bund - h) / 2, b: b, h: h };
  }
  function placerUndertekst() {
    var f = billedFelt();
    undertekst.style.left = f.x + 'px'; undertekst.style.width = f.b + 'px';
    undertekst.style.top = (f.y + f.h + 10) + 'px';
    undertekst.style.minHeight = Math.max(40, H - (f.y + f.h + 10) - 10) + 'px';
  }
  function visLinje(t) { linje.textContent = t; }
  function opdaterPrikker() {
    prikker.innerHTML = hist.h.afsnit.map(function (x, i) { return '<i class="' + (i === hist.afsnit ? 'her' : i < hist.afsnit ? 'set' : '') + '"></i>'; }).join('');
  }

  function startHistorie(h) {
    tie();
    overlay.hidden = true; styring.hidden = false; undertekst.hidden = false;
    skaerm = 'historie'; leg = null;
    hist = { h: h, f: O.forbered(h), afsnit: 0, replik: 0, del: 0, saetning: 0, pause: false, lyt: null, slut: false, gen: 0, tid: 0 };
    knapPause.innerHTML = PAUSE;
    placerUndertekst();
    visAfsnit(0);
  }
  function sidsteAfsnit() { return hist.afsnit === hist.h.afsnit.length - 1; }
  function visAfsnit(n) {
    tie();
    hist.afsnit = n; hist.replik = 0; hist.del = 0; hist.saetning = 0; hist.slut = false; hist.lyt = null;
    hist.pause = false; knapPause.innerHTML = PAUSE;
    opdaterPrikker();
    hist.gen++;
    var g = hist.gen;
    visLinje('');
    setTimeout(function () { if (hist && g === hist.gen) laes(); }, 500);
  }
  /** Laes fra det sted, historien er naaet til: én saetning ad gangen, med pause efter et spoergsmaal. */
  function laes() {
    if (!hist || hist.pause) return;
    hist.gen++;
    var g = hist.gen, a = hist.h.afsnit[hist.afsnit], r = a.tekst[hist.replik];
    if (!r) { afsnitSlut(); return; }
    var dele = typeof r === 'string' ? [r] : [r.spoerg, null, r.svar];
    if (hist.del >= dele.length) { hist.replik++; hist.del = 0; hist.saetning = 0; laes(); return; }
    if (dele[hist.del] === null) { hist.lyt = { t: 0, varer: LYT_TID }; return; }
    var s = O.saetningerAf(dele[hist.del]);
    if (hist.saetning >= s.length) { hist.del++; hist.saetning = 0; laes(); return; }
    visLinje(s[hist.saetning]);
    sige(s[hist.saetning], function () {
      if (!hist || g !== hist.gen) return;
      hist.saetning++;
      setTimeout(function () { if (hist && g === hist.gen) laes(); }, 160);
    });
  }
  function afsnitSlut() {
    hist.slut = true;
    var g = hist.gen;
    setTimeout(function () {
      if (!hist || g !== hist.gen || hist.pause) return;
      if (sidsteAfsnit()) startOpgave(); else visAfsnit(hist.afsnit + 1);
    }, sidsteAfsnit() ? 900 : 1300);
  }
  function startOpgave() {
    if (!hist) return;
    var h = hist.h, f = hist.f;
    tie();
    styring.hidden = true; undertekst.hidden = true;
    skaerm = 'opgave'; opgaveHistorie = h;
    leg = LEGE[f.type] ? LEGE[f.type](f, h, J, function () { opgaveFaerdig(f); }) : null;
    hist = null;
    if (!leg) opgaveFaerdig(f);
  }
  function opgaveFaerdig(f) {
    skaerm = 'fejring';
    melodi([523, 659, 784, 1047, 1319], 110);
    fest(W * 0.3, H * 0.4, 40, 320); fest(W * 0.7, H * 0.4, 40, 320);
    setTimeout(function () { if (skaerm === 'fejring') fest(W * 0.5, H * 0.3, 50, 360); }, 500);
    sige(f.fejring, function () { setTimeout(function () { if (skaerm === 'fejring') visMenu(); }, 1400); });
  }

  function opdaterHistorie(dt) {
    hist.tid += dt;
    if (hist.pause || !hist.lyt) return;
    hist.lyt.t += dt;
    if (hist.lyt.t >= hist.lyt.varer) { hist.lyt = null; hist.del++; hist.saetning = 0; laes(); }
  }
  function tegnHistorie(c) {
    var f = billedFelt(), sti = billede(hist.h.afsnit[hist.afsnit]);
    c.fillStyle = '#e5d3ae'; c.fillRect(0, 0, W, H);
    // Billedet i en bloed ramme med skygge
    c.save(); c.shadowColor = 'rgba(94,74,58,.35)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    M.rr(c, f.x - 6, f.y - 6, f.b + 12, f.h + 12, 18, PAPIR); c.restore();
    c.save(); c.beginPath(); c.roundRect(f.x, f.y, f.b, f.h, 12); c.clip();
    if (M.klar(sti)) c.drawImage(M.hent(sti), f.x, f.y, f.b, f.h);
    else { c.fillStyle = '#efe3d0'; c.fillRect(f.x, f.y, f.b, f.h); }
    c.restore();
    // Oeret, mens boernene svarer
    if (hist.lyt) tegnOere(c, f.x + f.b / 2, f.y + f.h * 0.78, Math.min(64, f.h * 0.11), hist.lyt.t);
    // Pause: et blegt lag over billedet
    if (hist.pause) { c.fillStyle = 'rgba(248,241,230,.35)'; c.beginPath(); c.roundRect(f.x, f.y, f.b, f.h, 12); c.fill(); }
  }

  /* Knapperne i historien */
  knapPause.addEventListener('click', function () {
    if (!hist) return;
    hist.pause = !hist.pause;
    knapPause.innerHTML = hist.pause ? SPIL : PAUSE;
    knapPause.setAttribute('aria-label', hist.pause ? 'Fortsæt' : 'Pause');
    if (hist.pause) { tie(); hist.gen++; return; }
    if (hist.lyt) return;
    if (hist.slut) afsnitSlut(); else laes();
  });
  knapTilbage.addEventListener('click', function () {
    if (!hist) return;
    tone(520, 0.1);
    visAfsnit(Math.max(0, hist.afsnit - 1));
  });
  knapFrem.addEventListener('click', function () {
    if (!hist) return;
    tone(660, 0.1);
    if (sidsteAfsnit()) startOpgave(); else visAfsnit(hist.afsnit + 1);
  });

  /* ================= opgaverne ================= */

  /** Hjaelperne, legene i jul/js/lege.js bruger. Puslespillet findes ikke her. */
  var J = {
    sige: sige, klip: klip, raekke: raekke, tie: tie, tone: tone, melodi: melodi, dunk: dunk, klik: klik,
    fest: function (x, y, antal, fart, form) { fest(x, y, antal, fart, form); },
    motivKilde: function () { return tomt; }, paaPlads: function () { return false; }, tegnBaggrund: tegnBaggrund,
    W: function () { return W; }, H: function () { return H; }
  };
  function hoejttalerPlads() { var r = Math.min(34, H * 0.05); return { x: W - r - 18, y: r + 18, r: r }; }
  function tegnOpgave(c, dt) {
    tegnBaggrund(c, W, H);
    c.fillStyle = 'rgba(248,241,230,.62)'; c.fillRect(0, 0, W, H);
    if (leg) { if (leg.opdater) leg.opdater(dt); leg.tegn(c, W, H); }
    if (skaerm === 'opgave' && leg && leg.gentag) { var hp = hoejttalerPlads(); tegnHoejttaler(c, hp.x, hp.y, hp.r); }
  }

  /* ---------- tryk paa laerredet: hver finger for sig (pointerId) ---------- */

  function punkt(e) { var r = scene.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  scene.addEventListener('pointerdown', function (e) {
    var p = punkt(e);
    if (skaerm === 'historie' && hist) { if (hist.lyt) hist.lyt.varer = 0; return; }   // et tryk springer pausen over
    if (skaerm === 'opgave' && leg) {
      var hp = hoejttalerPlads();
      if (leg.gentag && Math.hypot(p[0] - hp.x, p[1] - hp.y) < hp.r + 10) { tone(600, 0.08); leg.gentag(); return; }
      if (leg.ned) leg.ned(p[0], p[1], e.pointerId);
    }
  });
  scene.addEventListener('pointermove', function (e) { if (skaerm === 'opgave' && leg && leg.flyt) { var p = punkt(e); leg.flyt(p[0], p[1], e.pointerId); } });
  ['pointerup', 'pointercancel'].forEach(function (type) {
    scene.addEventListener(type, function (e) { if (skaerm === 'opgave' && leg && leg.op) { var p = punkt(e); leg.op(p[0], p[1], e.pointerId); } });
  });
  // Dobbelttryk-zoom findes stadig paa iPad selv med user-scalable=no.
  var sidsteTryk = 0;
  document.addEventListener('touchend', function (e) { var nu = Date.now(); if (nu - sidsteTryk < 320) e.preventDefault(); sidsteTryk = nu; }, { passive: false });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) return;
    tie();
    if (hist && !hist.pause) { hist.pause = true; hist.gen++; knapPause.innerHTML = SPIL; }
  });

  /* ---------- loekken ---------- */

  var sidst = 0;
  function loekke(nu) {
    // Naeste billede bestilles foerst, saa en fejl i én tegning aldrig stopper skaermen
    window.requestAnimationFrame(loekke);
    var dt = Math.min(0.05, sidst ? (nu - sidst) / 1000 : 0.016); sidst = nu;
    if (skaerm === 'menu') return;
    ctx.clearRect(0, 0, W, H);
    if (skaerm === 'historie' && hist) { opdaterHistorie(dt); if (hist) tegnHistorie(ctx); }
    else if (skaerm === 'opgave' || skaerm === 'fejring') tegnOpgave(ctx, dt);
    opdaterPartikler(dt);
    tegnPartikler(ctx);
  }

  tilpas();
  window.Skal.menuKnap(visMenu);
  visMenu();
  window.requestAnimationFrame(loekke);

  /* Til test i en browser-automat: hvor er vi, og hvad er fremme */
  window.HistorieSkaerm = {
    skaerm: function () { return skaerm; }, hist: function () { return hist; }, leg: function () { return leg; }, billedFelt: billedFelt,
    startHistorie: function (n) { startHistorie(Hs.HISTORIER[n - 1]); },
    startOpgave: function (n) { startHistorie(Hs.HISTORIER[n - 1]); startOpgave(); }
  };
})();
