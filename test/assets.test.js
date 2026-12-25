/**
 * Test af sprites: alt der refereres i spillene findes, er med i offline-cachen,
 * og licensen ligger ved siden af. Koeres med `npm test`.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const ROD = path.join(__dirname, '..');

let fejl = 0;
function tjek(navn, betingelse, detalje) {
  if (betingelse) console.log('  ok    ' + navn);
  else { console.log('  FEJL  ' + navn + (detalje ? '  ->  ' + detalje : '')); fejl++; }
}

console.log('\nSprites\n');

const jsFiler = [];
(function find(d) {
  fs.readdirSync(d).forEach(n => {
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) { if (n !== 'node_modules' && n !== '.git') find(p); }
    else if (n.endsWith('.js')) jsFiler.push(p);
  });
})(path.join(ROD, 'games'));

const brugte = new Set();
jsFiler.forEach(f => {
  const kilde = fs.readFileSync(f, 'utf8');
  (kilde.match(/assets\/kenney\/[\w.-]+\.png/g) || []).forEach(s => brugte.add(s));
  // Praefiks + navn bygget af dele: fx 'bil_' + farve + '_' + n + '.png'
});
const sw = fs.readFileSync(path.join(ROD, 'sw.js'), 'utf8');
const iMappen = fs.readdirSync(path.join(ROD, 'assets', 'kenney')).filter(n => n.endsWith('.png'));

tjek('der er sprites i assets/kenney', iMappen.length > 0, iMappen.length + ' filer');
const ikkeICache = iMappen.filter(n => !sw.includes("'assets/kenney/" + n + "'"));
tjek('alle sprites er med i service workerens FILER', ikkeICache.length === 0, 'mangler: ' + ikkeICache.join(', '));
const mangler = [...brugte].filter(s => !fs.existsSync(path.join(ROD, s)));
tjek('alle sprites spillene naevner direkte findes', mangler.length === 0, 'mangler: ' + mangler.join(', '));
tjek('licens og NOTICE ligger ved siden af sprites',
  fs.existsSync(path.join(ROD, 'assets', 'kenney', 'LICENSE.txt')) && fs.existsSync(path.join(ROD, 'assets', 'kenney', 'NOTICE.md')));
const total = iMappen.reduce((a, n) => a + fs.statSync(path.join(ROD, 'assets', 'kenney', n)).size, 0);
tjek('sprites fylder under 300 KB i alt', total < 300 * 1024, Math.round(total / 1024) + ' KB');
tjek('sprites.js er med i service workerens FILER', sw.includes("'js/sprites.js'"));
tjek('skal.js er med i service workerens FILER', sw.includes("'js/skal.js'"));
// En ny version skal hentes uden om browserens egen cache. Uden det fik cachen det
// nye navn, men det gamle indhold, og iPad'en blev ved med at vise det gamle spil.
tjek('service workeren henter nye filer uden om browserens cache', /cache:\s*'reload'/.test(sw));
// Forsiden linker til mapper (games/racer/), men FILER indeholder filen
// (games/racer/index.html). De to adresser er ikke den samme, saa uden et fald
// tilbage til index.html kan spillene ikke aabnes uden net — kun forsiden.
tjek('service workeren falder tilbage til index.html paa en mappe-adresse',
  /mode === 'navigate'/.test(sw) && /index\.html'/.test(sw));
const stier = [...fs.readFileSync(path.join(ROD, 'js', 'games.js'), 'utf8')
  .matchAll(/sti:\s*'([^']+)'/g)].map(m => m[1]);
const spilStier = stier.filter(s2 => s2.startsWith('games/'));
tjek('forsiden linker til alle seksten spil', spilStier.length === 16, spilStier.length + ' stier');
// Laerersiden (laerer/) ligger offentligt uden login: den maa intet hente udefra, og opgavearkene skal findes
{
  const side = fs.readFileSync(path.join(ROD, 'laerer', 'index.html'), 'utf8');
  const lokale = [...side.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]);
  tjek('laerersiden henter intet udefra, og alle dens filer findes',
    !/https?:\/\/|<script/.test(side) && lokale.every(f => fs.existsSync(path.join(ROD, 'laerer', f))) && lokale.includes('opgaveark.pdf'),
    lokale.filter(f => !fs.existsSync(path.join(ROD, 'laerer', f))).join());
}
// Julekalenderen er laast med en kode til 30. november og laaser saa op af sig selv (js/shell.js)
const shell = fs.readFileSync(path.join(ROD, 'js', 'shell.js'), 'utf8');
tjek('laaste kort spoerger om koden og gemmer intet', /erLaast\(spil\)/.test(shell) && /var KODE = '\d{4}'/.test(shell) && !/localStorage|sessionStorage|indexedDB|cookie/.test(shell));
{
  const vm = require('vm');
  const kort = d => {
    const grid = { kort: [], appendChild(a) { this.kort.push(a); } };
    const ctx = { window: { SPIL: [{ id: 'x', navn: 'X', tekst: '', sti: 'x/', laast: '2026-11-30' }], addEventListener() {} }, navigator: {},
      document: { getElementById: () => grid, addEventListener() {}, createElement: () => ({ style: {}, addEventListener() {} }) } };
    ctx.Date = class extends Date { constructor(...a) { super(...(a.length ? a : [d])); } };
    vm.runInNewContext(shell, ctx); return grid.kort[0].innerHTML;
  };
  const skjultKort = (() => {
    const grid = { kort: [], appendChild(a) { this.kort.push(a); } };
    const ctx = { window: { SPIL: [{ id: 'x', navn: 'X', tekst: '', sti: 'x/', skjult: true }], addEventListener() {} }, navigator: {},
      document: { getElementById: () => grid, addEventListener() {}, createElement: () => ({ style: {}, addEventListener() {} }) } };
    vm.runInNewContext(shell, ctx); return grid.kort.length;
  })();
  tjek('et skjult kort vises ikke paa forsiden', skjultKort === 0);
  tjek('et kort med en dato er laast dagen foer og aabent fra datoen', /class="laas"/.test(kort('2026-11-29T23:00:00')) && !/class="laas"/.test(kort('2026-11-30T07:00:00')));
}
tjek('forsiden linker til bogen', stier.includes('bog/'));
const udenIndex = stier.filter(s2 => !sw.includes("'" + s2 + "index.html'"));
tjek('hvert spil forsiden linker til har sin index.html i FILER', udenIndex.length === 0, udenIndex.join());

// Findes en fil i FILER ikke, fejler addAll i install med en 404, og iPad'en
// beholder den gamle version i stilhed. Det skete med Bogstavvejens SVG'er i v77.
const alleFiler = [...sw.match(/const FILER = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const ikkePaaDisk = alleFiler.filter(f => !f.endsWith('/') && !fs.existsSync(path.join(ROD, f)));
tjek('alle filer i FILER findes paa disken', ikkePaaDisk.length === 0, 'mangler: ' + ikkePaaDisk.slice(0, 5).join());
const dubletter = alleFiler.filter((f, i) => alleFiler.indexOf(f) !== i);
tjek('ingen fil staar to gange i FILER (addAll afviser dubletter)', dubletter.length === 0, 'to gange: ' + dubletter.join());
// Julekalenderens billeder og lyd ligger i deres egen cache (FILER_JUL), som ikke hentes forfra ved hver VERSION.
// Den skrives af vaerktoej/registrer-jul.js; er den tom, er billederne og stemmen ikke lavet endnu.
const julBlok = sw.match(/const FILER_JUL = \[([\s\S]*?)\];/);
tjek('service workeren har listen FILER_JUL til julekalenderens billeder og lyd', !!julBlok);
const julFiler = julBlok ? [...julBlok[1].matchAll(/'([^']+)'/g)].map(m => m[1]) : [];
const julIkkePaaDisk = julFiler.filter(f => !fs.existsSync(path.join(ROD, f)));
tjek('alle filer i FILER_JUL findes paa disken', julIkkePaaDisk.length === 0, 'mangler: ' + julIkkePaaDisk.slice(0, 5).join());
const julDubletter = julFiler.filter((f, i) => julFiler.indexOf(f) !== i);
tjek('ingen fil staar to gange i FILER_JUL', julDubletter.length === 0, 'to gange: ' + julDubletter.join());
const iBegge = julFiler.filter(f => alleFiler.indexOf(f) >= 0);
tjek('ingen fil staar baade i FILER og FILER_JUL', iBegge.length === 0, iBegge.join());
// Installationen maa ikke vente paa julens 23 MB: saa saa en telefon aldrig de nye spil (v112-v114)
const installBlok = (sw.match(/addEventListener\('install'[\s\S]*?\n\}\);/) || [''])[0];
const aktiverBlok = (sw.match(/addEventListener\('activate'[\s\S]*?\n\}\);/) || [''])[0];
tjek('installationen og aktiveringen venter kun paa FILER, og julen hentes ved siden af',
  !/hentJul/.test(installBlok) && !/\.then\(\(\) => hentJul/.test(aktiverBlok) && /\n  \);\n[\s\S]*hentJulEngang\(\)/.test(aktiverBlok));
// En jul-fil, der laves om under samme navn, skal staa i JUL_REV, ellers beholder iPad'en den gamle
const julRev = [...((sw.match(/const JUL_REV = \{([\s\S]*?)\};/) || ['', ''])[1]).matchAll(/'([^']+)':\s*(\d+)/g)].map(m => m[1]);
tjek('alle filer i JUL_REV staar i FILER_JUL og findes', julRev.length > 0 && julRev.every(f => julFiler.includes(f) && fs.existsSync(path.join(ROD, f))), julRev.filter(f => !julFiler.includes(f)).join());
// Julekalenderen gemmes mellem to jule: skjult kort i games.js og JUL_AKTIV = false i sw.js
// skal foelges ad. Ellers hentes 23 MB, ingen kan aabne, eller kortet viser en kalender uden billeder.
{
  const games = fs.readFileSync(path.join(ROD, 'js', 'games.js'), 'utf8');
  const julKort = (games.match(/\{[^{}]*id: 'jul'[\s\S]*?\n  \}/) || [''])[0];
  const julSkjult = /skjult: true/.test(julKort);
  const aktiv = (sw.match(/const JUL_AKTIV = (true|false);/) || [])[1];
  tjek('julekortets skjult og JUL_AKTIV i sw.js passer sammen', !!julKort && !!aktiv && julSkjult === (aktiv === 'false'),
    'skjult: ' + julSkjult + ', JUL_AKTIV: ' + aktiv);
  tjek('naar julen er slukket, hentes den ikke og JUL-cachen slettes',
    /function hentJulEngang\(\) \{\n  if \(!JUL_AKTIV\) return/.test(sw) && /!\(JUL_AKTIV && n === JUL\)/.test(sw) && /JUL_AKTIV && JUL_ADRESSER/.test(sw));
}
tjek('en manglende jul-fil vaelter ikke installationen, men FILER skal stadig hentes med addAll',
  /c\.addAll\(FILER\.map/.test(sw) && /function hentJul\(\)[\s\S]*?\.catch\(\(\) => null\)/.test(sw));
const spilSider = ['racer', 'klatbold', 'bobler', 'bogstaver', 'restaurant', 'tegn', 'klokken', 'maskinen', 'rim', 'find', 'flyv', 'have', 'baever', 'egern', 'hvalros', 'krop'].map(s => fs.readFileSync(path.join(ROD, 'games', s, 'index.html'), 'utf8'));
tjek('alle spilsider har skallen med hjem-knappen', spilSider.every(h => h.includes('js/skal.js')));
// Vend-skaermen maa ikke vaere en blindgyde: kan enheden ikke dreje (rotationslaas, delt skaerm,
// Facebooks indbyggede browser), skal den voksne faa at vide hvorfor. Fanget i december 2026.
const skalKode = fs.readFileSync(path.join(ROD, 'js/skal.js'), 'utf8');
tjek('vend-skaermen forklarer rotationslaasen og de indbyggede browsere i Facebook og co.',
  skalKode.includes('rotationslåsen') && /FBAN[^']*Instagram[^']*LinkedInApp/.test(skalKode));
tjek('menu.js er med i service workerens FILER', sw.includes("'js/menu.js'"));
tjek('alle spilsider bruger de faelles menu-ikoner', spilSider.every(h => h.includes('js/menu.js')));
// Ingen knap i menuerne maa kraeve laesning: start, igen og menu er ikoner
const spilKode = ['racer', 'klatbold', 'bobler', 'bogstaver', 'restaurant', 'tegn', 'klokken', 'maskinen', 'rim', 'find', 'flyv', 'have', 'baever', 'egern', 'hvalros', 'krop'].map(s => fs.readFileSync(path.join(ROD, 'games', s, 'js', 'game.js'), 'utf8'));
// Hvert spil skal kunne komme tilbage til sin egen menu midt i et spil
const udenMenuKnap = ['racer', 'klatbold', 'bobler', 'bogstaver', 'restaurant', 'tegn', 'klokken', 'maskinen', 'rim', 'find', 'flyv', 'have', 'baever', 'egern', 'hvalros', 'krop']
  .filter((s, i) => !/Skal\.menuKnap\(/.test(spilKode[i]));
tjek('alle spil melder deres menu til pilen i hjoernet', udenMenuKnap.length === 0, udenMenuKnap.join());
tjek('ingen spil har tekstknapper til start, igen eller menu', spilKode.every(k => !/>(1 spiller|2 spillere|Spil!|Kør!|Spil igen|Kør igen|Igen|Menu|Fri leg|Tegn alle)</.test(k)), 'tekstknapper: ' + ['racer', 'klatbold', 'bobler', 'bogstaver', 'restaurant', 'tegn', 'klokken', 'maskinen', 'rim', 'find', 'flyv', 'have', 'baever', 'egern'].filter((s, i) => /(>(1 spiller|2 spillere|Spil!|Kør!|Spil igen|Kør igen|Igen|Menu|Fri leg|Tegn alle)<)/.test(spilKode[i])));
// Overlayet skal vaere det der ruller (ikke kortet med en hoejde i vh: paa iOS er 100vh hoejere
// end det synlige felt, saa knappen i bunden fjedrede tilbage), og lave skaerme skal have et kompakt layout.
tjek('alle spilsider lader overlayet rulle og centrerer kortet med margin:auto',
  spilSider.every(h => h.includes('overflow-y:auto') && h.includes('.kort{margin:auto') && !h.includes('.kort{max-height')));
tjek('alle spilsider har et kompakt layout til lave skaerme', spilSider.every(h => h.includes('@media (max-height:520px)')));

console.log(fejl ? '\n' + fejl + ' test(s) fejlede.' : '\nAlle tests bestaaet.');
process.exit(fejl ? 1 : 0);
