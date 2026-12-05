/**
 * Faelles skal for alle spilsider: en hjem-knap, en menu-knap og en
 * "vend enheden"-skaerm.
 *
 * Hjem-knappen ligger fast oeverst til venstre, ogsaa midt i et loeb, og
 * foerer til forsiden. Paa en iPad eller iPhone med siden paa hjemmeskaermen
 * er der ingen browser-tilbageknap, saa uden den her sidder man fast.
 *
 * Menu-knappen sidder lige under og foerer tilbage til spillets egen menu,
 * saa man kan skifte bane, figur eller svaerhed uden at spille faerdig.
 * Spillet melder sig til med Skal.menuKnap(visMenu); knappen viser sig kun,
 * mens man spiller, og gemmer sig af sig selv, naar menuen staar aaben.
 *
 * Vend-skaermen vises i portraet paa spil der kraever landskab. Et spil
 * der virker i portraet saetter data-portraet="ok" paa <body>.
 * Barnet ser et telefon-ikon der drejer. Kan enheden ikke dreje, kommer
 * der efter tre sekunder en linje til den voksne om hvorfor.
 */
(function () {
  'use strict';

  var stil = document.createElement('style');
  stil.textContent =
    '#hjem{position:fixed;z-index:30;display:flex;align-items:center;justify-content:center;' +
    'top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));' +
    'width:48px;height:48px;border-radius:18px;background:#f8f1e6;border:0;' +
    'box-shadow:0 5px 0 rgba(107,85,68,.18),0 8px 16px rgba(107,85,68,.18),inset 0 2px 0 rgba(255,255,255,.85);' +
    'opacity:.92;text-decoration:none;-webkit-tap-highlight-color:transparent}' +
    '#hjem:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(107,85,68,.18)}' +
    '#hjem svg{display:block}' +
    '#spilmenu{position:fixed;z-index:30;display:flex;align-items:center;justify-content:center;' +
    'top:calc(max(8px,env(safe-area-inset-top)) + 56px);left:max(8px,env(safe-area-inset-left));' +
    'width:48px;height:48px;padding:0;border-radius:18px;background:#f8f1e6;border:0;cursor:pointer;' +
    'box-shadow:0 5px 0 rgba(107,85,68,.18),0 8px 16px rgba(107,85,68,.18),inset 0 2px 0 rgba(255,255,255,.85);' +
    'opacity:.92;-webkit-tap-highlight-color:transparent}' +
    '#spilmenu[hidden]{display:none}' +
    '#spilmenu:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(107,85,68,.18)}' +
    '#spilmenu svg{display:block}' +
    '#vend{position:fixed;inset:0;z-index:25;display:none;flex-direction:column;align-items:center;justify-content:center;' +
    'gap:28px;background:#e5d3ae;padding:24px}' +
    '#vend p{max-width:420px;margin:0;padding:14px 18px;border-radius:18px;background:#f8f1e6;color:#5e4a3a;' +
    'font:600 17px/1.4 system-ui,-apple-system,sans-serif;text-align:center;' +
    'box-shadow:0 6px 0 rgba(107,85,68,.18),inset 0 3px 0 rgba(255,255,255,.85);' +
    'opacity:0;animation:vendhjaelp .6s ease-out 3s forwards}' +
    '@keyframes vendhjaelp{to{opacity:1}}' +
    '#vend svg{width:min(50vw,220px);height:auto;animation:vend 2.2s ease-in-out infinite}' +
    '@keyframes vend{0%,25%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}' +
    '@media (orientation:portrait){body:not([data-portraet="ok"]) #vend{display:flex}}';
  document.head.appendChild(stil);

  var hjem = document.createElement('a');
  hjem.id = 'hjem';
  hjem.href = '../../';
  hjem.setAttribute('aria-label', 'Til menuen');
  hjem.innerHTML =
    '<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">' +
    '<path d="M4 15L15 5l11 10" fill="none" stroke="#6b5545" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M7 13v11h6v-7h4v7h6V13" fill="#f0c46a" stroke="#6b5545" stroke-width="3" stroke-linejoin="round"/>' +
    '</svg>';
  hjem.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  hjem.addEventListener('click', function () {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignorer */ }
  });

  /* Tilbage til spillets egen menu. Pilen er den samme som i menuerne. */
  var spilmenu = document.createElement('button');
  spilmenu.id = 'spilmenu';
  spilmenu.type = 'button';
  spilmenu.hidden = true;
  spilmenu.setAttribute('aria-label', 'Til spillets menu');
  spilmenu.innerHTML =
    '<svg width="30" height="30" viewBox="0 0 56 56" aria-hidden="true">' +
    '<path d="M46 28H16" fill="none" stroke="#6b5545" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M26 14L11 28l15 14" fill="none" stroke="#6b5545" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
  spilmenu.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  var tilMenu = null, overlay = null;
  function opdaterSpilmenu() {
    spilmenu.hidden = !tilMenu || !overlay || !overlay.hidden;
  }
  spilmenu.addEventListener('click', function (e) {
    e.stopPropagation();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (fejl) { /* ignorer */ }
    if (tilMenu) tilMenu();
    opdaterSpilmenu();
  });

  /**
   * Spillet melder sin egen menu til. Knappen foelger selv med paa, om
   * overlayet staar aabent, saa den kun er fremme, mens man spiller.
   */
  window.Skal = {
    menuKnap: function (aabnMenu) {
      tilMenu = aabnMenu;
      overlay = document.getElementById('overlay');
      opdaterSpilmenu();
      if (overlay && window.MutationObserver) {
        new MutationObserver(opdaterSpilmenu).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
      }
    }
  };

  var vend = document.createElement('div');
  vend.id = 'vend';
  vend.setAttribute('aria-label', 'Vend enheden om paa siden');
  vend.innerHTML =
    '<svg viewBox="0 0 120 200" aria-hidden="true">' +
    '<rect x="8" y="8" width="104" height="184" rx="18" fill="#f8f1e6" stroke="#6b5545" stroke-width="6"/>' +
    '<rect x="20" y="28" width="80" height="140" rx="6" fill="#b5d6e6"/>' +
    '<circle cx="60" cy="181" r="5" fill="#6b5545"/>' +
    '<path d="M40 98a20 20 0 0 1 34-14" fill="none" stroke="#6b5545" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M74 72v14H60" fill="none" stroke="#6b5545" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  /*
   * Kan enheden ikke dreje, sidder man fast her. Det sker, naar rotationslaasen er slaaet til,
   * naar iPad'en deler skaermen, og naar linket er aabnet inde i Facebook, Instagram, Messenger
   * eller LinkedIn: deres indbyggede browser staar altid paa hoejkant paa en iPhone. Nogle
   * browsere goer det samme (det blev meldt fra DuckDuckGo), saa linjen peger ogsaa paa Safari. Efter tre
   * sekunder kommer en linje til den voksne. Den er aldrig noedvendig for et barn, der bare
   * drejer iPad'en, for saa forsvinder skaermen, foer linjen viser sig.
   */
  var ua = navigator.userAgent || '';
  var hjaelp = document.createElement('p');
  if (/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|LinkedInApp/.test(ua)) {
    hjaelp.textContent = 'Siden er åbnet inde i en anden app, som ikke kan vende skærmen. ' +
      'Tryk på de tre prikker eller Del og vælg at åbne den i Safari eller Chrome.';
  } else if (!(navigator.maxTouchPoints > 0)) {
    hjaelp.textContent = 'Gør vinduet bredere, end det er højt, så kan spillet være der.';
  } else {
    hjaelp.textContent = 'Drejer billedet ikke med? Så er rotationslåsen nok slået til. På iPad og iPhone ' +
      'slår du den fra i Kontrolcenter (træk ned fra hjørnet øverst til højre). ' +
      'Deler iPad\'en skærmen med en anden app, så giv spillet hele skærmen. ' +
      'Hjælper det ikke, så åbn siden i Safari: nogle browsere kan ikke vende skærmen.';
  }
  vend.appendChild(hjaelp);

  function saet() {
    document.body.appendChild(hjem);
    document.body.appendChild(spilmenu);
    document.body.appendChild(vend);
  }
  if (document.body) saet(); else document.addEventListener('DOMContentLoaded', saet);

  /*
   * Lyd paa iPhone. Spillenes lyd laves med Web Audio, og den regner iOS for "ringelyd": staar
   * knappen paa siden af telefonen paa lydloes, er spillet helt stumt, selv om lydstyrken er skruet
   * op. Her bedes iOS om at behandle siden som et spil (medieafspilning), saa lyden foelger
   * lydstyrke-knapperne i stedet. Nyere iOS har navigator.audioSession til det. Paa aeldre iOS
   * goer en loekke af stilhed i et <audio>-element det samme. Stilheden laves her i koden, saa
   * der hverken er en fil eller et netvaerkskald.
   */
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* ikke understoettet */ }

  var erIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (erIOS && !navigator.audioSession) {
    var stilhed = null;
    var startStilhed = function () {
      if (stilhed) { if (stilhed.paused) stilhed.play().catch(function () { /* naeste tryk proever igen */ }); return; }
      var n = 4000, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
      function tekst(sted, t) { for (var i = 0; i < t.length; i++) v.setUint8(sted + i, t.charCodeAt(i)); }
      tekst(0, 'RIFF'); v.setUint32(4, 36 + n, true); tekst(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); tekst(36, 'data'); v.setUint32(40, n, true);
      for (var i = 0; i < n; i++) v.setUint8(44 + i, 128);
      stilhed = document.createElement('audio');
      stilhed.setAttribute('playsinline', ''); stilhed.loop = true;
      stilhed.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
      stilhed.play().catch(function () { /* naeste tryk proever igen */ });
    };
    document.addEventListener('touchend', startStilhed, true);
    document.addEventListener('click', startStilhed, true);
    document.addEventListener('visibilitychange', function () { if (stilhed && document.hidden) stilhed.pause(); });
  }
})();
