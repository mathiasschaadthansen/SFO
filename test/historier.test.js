/**
 * Test af Pelles historier — koeres med `npm test`. Kraever ingen browser.
 *
 * Tjekker historierne (tre afsnit hver med et malet billede i 4:3), at teksten
 * kan laeses i hele saetninger (ingen anfoerselstegn, intet "?" eller "!" foer
 * "siger"), at hver opgave er gyldig og kan klares af en robot med
 * julekalenderens regler (opgaver.js), ogsaa med et forkert svar foerst, at
 * alle ord har billede og ordklip, at alt, der siges, er indtalt og ligger i
 * lyd/klip.json, at alt, siden bruger, er i service workerens FILER (ogsaa
 * julekalenderens motor, som historierne laaner), og at navnet staar de tre
 * steder.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const ROD = path.join(__dirname, '..');
const MAPPE = path.join(ROD, 'historier');
const { Historier: Hs } = require(path.join(MAPPE, 'js', 'historier.js'));
const { Opgaver: O } = require(path.join(ROD, 'jul', 'js', 'opgaver.js'));
const { Rim } = require(path.join(ROD, 'games', 'rim', 'js', 'rim.js'));
const { Glyffer } = require(path.join(ROD, 'games', 'bogstaver', 'js', 'glyffer.js'));
const { Spor } = require(path.join(ROD, 'games', 'bogstaver', 'js', 'spor.js'));
const { Stemme } = require(path.join(ROD, 'js', 'stemme.js'));
const SW = fs.readFileSync(path.join(ROD, 'sw.js'), 'utf8');
const FILER = [...SW.match(/const FILER = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);

let fejl = 0;
function tjek(navn, betingelse, detalje) {
  if (betingelse) console.log('  ok    ' + navn);
  else { console.log('  FEJL  ' + navn + (detalje ? '  ->  ' + detalje : '')); fejl++; }
}
const findes = rel => fs.existsSync(path.join(ROD, rel));
const H = Hs.HISTORIER;

console.log('\nPelles historier\n');

/* Historierne */
{
  tjek('tre historier med numrene 1, 2 og 3', H.length === 3 && H.every((h, i) => h.dag === i + 1));
  tjek('hver historie har titel, sted, emne og aarstid', H.every(h => h.titel && h.sted && ['tal', 'rim', 'bogstaver'].indexOf(h.emne) >= 0 && h.aarstid));
  tjek('hver historie har tre afsnit med tekst', H.every(h => h.afsnit.length === 3 && h.afsnit.every(a => a.tekst.length >= 5)));
  tjek('hver historie stiller mindst tre spoergsmaal, boernene kan svare hoejt paa', H.every(h => h.afsnit.reduce((n, a) => n + a.tekst.filter(t => typeof t !== 'string').length, 0) >= 3));
  tjek('alle moedte figurer har et billede fra spillene', H.every(h => h.moeder.every(m => O.FIGURER[m] && findes(O.FIGURER[m]))));
  const steder = H.map(h => h.sted), spil = fs.readFileSync(path.join(ROD, 'js', 'games.js'), 'utf8');
  tjek('stederne hedder det samme som spillene', steder.every(s => spil.indexOf("navn: '" + s + "'") >= 0), steder.join());

  const repl = Hs.replikker();
  tjek('ingen replik har anfoerselstegn (stemmen deler ved punktum)', repl.every(t => !/["“”„«»]/.test(t)), repl.filter(t => /["“”„«»]/.test(t)).join(' | '));
  const midt = repl.filter(t => /[?!]\s*,?\s*(siger|råber|spørger|læser)/.test(t));
  tjek('intet "?" eller "!" midt i en saetning foer "siger"', midt.length === 0, midt.join(' | '));
  tjek('tal staar med bogstaver, saa stemmen siger dem rigtigt', repl.every(t => !/\d/.test(t)));
  tjek('hvert spoergsmaal ender med et spoergsmaalstegn', H.every(h => h.afsnit.every(a => a.tekst.every(t => typeof t === 'string' || /\?$/.test(t.spoerg)))));
}

/* Billederne: malede, 4:3, 1024 x 768, ikke for store, og i FILER */
{
  const billeder = H.reduce((a, h) => a.concat(h.afsnit.map(x => 'historier/' + x.billede)), []);
  const mangler = billeder.filter(b => !findes(b) || FILER.indexOf(b) < 0);
  tjek('alle ni billeder findes paa disken og i FILER', billeder.length === 9 && mangler.length === 0, mangler.join());
  // JPEG-stoerrelsen laeses i filen (SOF0/SOF2), saa testen ikke kraever andet end Node
  function maal(fil) {
    const b = fs.readFileSync(path.join(ROD, fil));
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1], l = b.readUInt16BE(i + 2);
      if (m === 0xc0 || m === 0xc2) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
      i += 2 + l;
    }
    return null;
  }
  const skaeve = billeder.filter(f => findes(f)).filter(f => { const s = maal(f); return !s || s.w !== 1024 || s.h !== 768; });
  tjek('alle billeder er 1024 x 768 (4:3, som julekalenderens)', skaeve.length === 0, skaeve.join());
  const store = billeder.filter(f => findes(f) && fs.statSync(path.join(ROD, f)).size > 260 * 1024);
  tjek('intet billede fylder over 260 KB', store.length === 0, store.join());
  tjek('billederne har en NOTICE.md med, hvordan de er lavet', findes('historier/billeder/NOTICE.md'));
}

/* Opgaverne: gyldige og til at klare */
{
  const problemer = [];
  const lyd = w => w.charAt(0).toUpperCase();
  H.forEach(h => {
    const o = h.opgave, f = O.forbered(h), n = h.titel + ' (' + o.type + ')';
    if (f.type !== o.type) problemer.push(n + ': forbered giver typen ' + f.type);
    if (!(f.dele.length >= 3 && f.dele.length <= 8)) problemer.push(n + ': ' + f.dele.length + ' dele, ikke 3-8');
    f.dele.forEach((x, i) => {
      const m = n + ', del ' + (i + 1) + ' (' + x.type + (x.variant ? ':' + x.variant : '') + ')';
      if (x.type === 'flest') {
        if (!(x.venstre >= 1 && x.hoejre >= 1 && x.venstre <= 10 && x.hoejre <= 10) || x.venstre === x.hoejre) problemer.push(m + ': ' + x.venstre + ' mod ' + x.hoejre);
        if (!O.tingFindes(x.ting)) problemer.push(m + ': tingen ' + x.ting + ' kendes ikke');
        if (x.flest !== (x.venstre > x.hoejre ? 'venstre' : 'hoejre') || x.flere.svar !== Math.abs(x.venstre - x.hoejre)) problemer.push(m + ': flest eller flere er forkert');
      }
      if (x.type === 'spor') {
        const liste = x.stor ? Glyffer.BOGSTAVER : Glyffer.SMAA;
        if (!Glyffer.GLYFFER[x.glyf] || liste.indexOf(x.glyf) < 0) problemer.push(m + ': ' + x.bogstav + ' findes ikke i Bogstavvejen');
      }
      if (x.type === 'kort') {
        const ord = x.kort.map(k => k.ord).filter(Boolean);
        if (x.variant === 'forlyd') ord.forEach(w => { const r = x.rigtige.indexOf(w) >= 0; if (r !== (lyd(w) === x.lyd)) problemer.push(m + ': ' + w + (r ? ' starter ikke med ' : ' starter ogsaa med ') + x.lyd); });
        if (x.variant === 'bogstav' && (x.rigtige.length !== 1 || x.rigtige[0] !== lyd(x.ord))) problemer.push(m + ': ' + x.ord + ' starter ikke med ' + x.rigtige[0]);
        if (x.variant === 'rim') {
          const g = Rim.GRUPPE[x.ord];
          if (x.kort.length !== 4 || x.rigtige.length !== 1 || g === undefined || Rim.GRUPPE[x.rigtige[0]] !== g) problemer.push(m + ': ' + x.rigtige[0] + ' rimer ikke paa ' + x.ord);
          ord.forEach(w => { if (w !== x.rigtige[0] && Rim.GRUPPE[w] === g) problemer.push(m + ': ' + w + ' rimer ogsaa paa ' + x.ord); });
        }
        if (x.variant === 'rimIkke') {
          const andre = ord.filter(w => w !== x.rigtige[0]);
          if (x.kort.length !== 3 || Rim.GRUPPE[andre[0]] === undefined || Rim.GRUPPE[andre[0]] !== Rim.GRUPPE[andre[1]] || Rim.GRUPPE[x.rigtige[0]] === Rim.GRUPPE[andre[0]]) problemer.push(m + ': ikke praecis ét, der ikke rimer');
        }
        if (x.variant === 'rimPar') {
          const g = Rim.GRUPPE[x.rigtige[0]];
          if (x.kort.length !== 4 || x.rigtige.length !== 2 || g === undefined || Rim.GRUPPE[x.rigtige[1]] !== g) problemer.push(m + ': ikke praecis to, der rimer');
        }
      }
    });
    if (o.type === 'flest' && !f.dele.some(x => Math.abs(x.venstre - x.hoejre) <= 1)) problemer.push(n + ': ingen bunker med taette tal');
    if (o.type === 'rim' && !['rim', 'rimIkke', 'rimPar'].every(v => f.dele.some(x => x.variant === v))) problemer.push(n + ': rim, rimer ikke og rimpar');
    if (o.type === 'spor' && !(f.dele[0].stor && !f.dele[1].stor && f.dele.some(x => x.variant === 'forlyd' && x.rigtige.length === 2))) problemer.push(n + ': stort, lille og to af fire billeder med lyden');
  });
  tjek('hver opgave er gyldig (tallene, rimene, bogstavet)', problemer.length === 0, problemer.slice(0, 4).join(' | '));
  tjek('de tre historier har hver sin slags opgave: tal, rim og bogstaver', H.map(h => h.opgave.type).join() === 'flest,rim,spor');

  // En robot klarer alle dele med opgaver.js' regler, ogsaa med et forkert svar foerst
  const fejlR = [];
  let dele = 0, forkerte = 0;
  H.forEach(h => {
    O.forbered(h).dele.forEach((x, i) => {
      const m = h.titel + ', del ' + (i + 1) + ' (' + x.type + ')', r = O.runde(x);
      dele++;
      const forkert = r.forkert();
      if (forkert) {
        const svar = forkert.map(v => r.svar(v));
        if (svar[svar.length - 1].rigtig || svar.some(s => s.faerdig)) fejlR.push(m + ': et forkert svar blev godtaget'); else forkerte++;
      }
      let s = { faerdig: false }, n = 0;
      while (!s.faerdig && n++ < 100) {
        const v = r.loesning(); s = r.svar(v);
        if (!s.rigtig) { fejlR.push(m + ': loesningen blev ikke godtaget'); break; }
      }
      if (!s.faerdig || !r.t.faerdig) fejlR.push(m + ': blev ikke faerdig');
      if (x.type === 'spor') {
        const sp = new Spor(Glyffer.GLYFFER[x.glyf], 14);
        sp.streger.forEach(st => { sp.start(st[0][0], st[0][1]); st.forEach(q => sp.flyt(q[0] + 3, q[1])); sp.slip(); });
        if (!sp.faerdig) fejlR.push(m + ': fingeren tegnede ikke ' + x.bogstav + ' faerdigt');
      }
    });
  });
  tjek('en robot klarer alle ' + dele + ' dele, ogsaa med et forkert svar foerst (' + forkerte + ' gange)', fejlR.length === 0, fejlR.slice(0, 4).join(' | '));

  const ord = O.ordene({ DAGE: H }), info = ord.map(o => O.ord(o));
  tjek('alle ord i opgaverne findes i Bogstavvejen eller Rimhulen', info.every(Boolean), ord.filter((o, i) => !info[i]).join());
  const udenBillede = info.filter(i => i && !(i.billede && findes(i.billede) && FILER.indexOf(i.billede) >= 0));
  tjek('alle ord har et billede paa disken og i FILER', udenBillede.length === 0, udenBillede.map(i => i.ord).join());
  const udenKlip = info.filter(i => i && !(findes(i.klip) && FILER.indexOf(i.klip) >= 0));
  tjek('alle ord har et ordklip ("Her har du ordet kat.") paa disken og i FILER', udenKlip.length === 0, udenKlip.map(i => i.ord).join());
}

/* Siden, motoren og service workeren */
{
  const html = fs.readFileSync(path.join(MAPPE, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => path.posix.normalize('historier/' + m[1]));
  const udenFor = scripts.filter(s => !findes(s) || FILER.indexOf(s) < 0);
  tjek('alle scripts, siden bruger (ogsaa julekalenderens motor), findes og er i FILER', udenFor.length === 0, udenFor.join());
  tjek('siden henter intet udefra', !/https?:\/\//.test(html.replace(/<!--[\s\S]*?-->/g, '')));
  const skal = ['historier/', 'historier/index.html', 'historier/js/historier.js', 'historier/js/game.js', 'historier/lyd/klip.json'];
  tjek('historiernes egne filer er i FILER', skal.every(f => FILER.indexOf(f) >= 0), skal.filter(f => FILER.indexOf(f) < 0).join());
  const game = fs.readFileSync(path.join(MAPPE, 'js', 'game.js'), 'utf8');
  tjek('stemmen er js/stemme.js med lyd/klip.json', /Stemme\.ny\(\{ mappe: 'lyd\/'/.test(game));
  tjek('pilen i hjoernet foerer til historiernes menu', /Skal\.menuKnap\(visMenu\)/.test(game));
  tjek('intet gemmes i browseren', !/localStorage|sessionStorage|indexedDB|document\.cookie/.test(game));
  // Navnet staar tre steder: <title>, overskriften i menuen og navn i js/games.js
  const spil = fs.readFileSync(path.join(ROD, 'js', 'games.js'), 'utf8');
  tjek('navnet staar i <title>, i menuens overskrift og i js/games.js', html.includes('<title>' + Hs.TITEL + '</title>') && html.includes('<h2>' + Hs.TITEL + '</h2>') && spil.includes("navn: '" + Hs.TITEL + "'"));
  const kort = (spil.match(/\{[^{}]*id: 'historier'[\s\S]*?\n  \}/) || [''])[0];
  tjek('kortet paa forsiden er hele aaret og uden kode', !!kort && !/maaneder|laast|skjult/.test(kort));
  const pkg = JSON.parse(fs.readFileSync(path.join(ROD, 'package.json'), 'utf8'));
  tjek('testen er med i npm test', pkg.scripts.test.includes('test/historier.test.js'));
  tjek('lydvaerktoejet kender historierne', /SAETNINGSSPIL = \([^)]*'historier'/.test(fs.readFileSync(path.join(ROD, 'vaerktoej', 'lav-lyd-gemini.py'), 'utf8')));
}

/* Stemmen: alt, der siges, er indtalt */
{
  let klip = {};
  try { klip = JSON.parse(fs.readFileSync(path.join(MAPPE, 'lyd', 'klip.json'), 'utf8')); } catch (e) { /* tom */ }
  const alt = Hs.saetninger(O, Stemme);
  const ikkeIndtalt = alt.filter(t => !klip[t]);
  const filer = Object.values(klip), udenFil = filer.filter(f => !fs.existsSync(path.join(MAPPE, 'lyd', f)) || FILER.indexOf('historier/lyd/' + f) < 0);
  tjek('alt, historierne og opgaverne siger, er indtalt, findes paa disken og i FILER', ikkeIndtalt.length === 0 && udenFil.length === 0,
    ikkeIndtalt.length + ' af ' + alt.length + ' saetninger mangler klip' + (udenFil.length ? ', ' + udenFil.length + ' filer mangler' : '') + (ikkeIndtalt.length ? ', fx: ' + ikkeIndtalt[0].slice(0, 60) : ''));
  // Alt, en replik siger, kan spilles som hele klip i traek
  const repl = Hs.replikker().filter(t => !Stemme.del(t, klip));
  tjek('hver replik kan spilles som hele klip i traek', repl.length === 0, repl.slice(0, 2).join(' | '));
}

console.log(fejl ? '\n' + fejl + ' test(s) fejlede.' : '\nAlle tests bestaaet.');
process.exit(fejl ? 1 : 0);
