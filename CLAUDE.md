# Retningslinjer for arbejde i dette projekt

Reklamefri spil til en SFO's iPads. Målgruppen er 6-årige. Læs README.md for
struktur og opsætning.

## Kør altid testen

`npm test` efter enhver ændring i et spils `physics.js` eller i en bane.
Susebane-testen kører 3 fulde omgange på hver bane uden browser og fanger, hvis en
ændring gør en bane uigennemførlig. Den har allerede fanget den fejl én gang.
Boldbane-testen tjekker mål, overligger, hop og at AI'en kan nå bolden.
Boblehav-testen lader en robot spille alle tolv baner igennem på alle tre
sværhedsgrader, så ingen bane kan blive umulig. Bogstavvejs-testen tjekker, at alle
68 tegn kan tegnes færdige af en finger, der følger stregen, også en skæv og en
hurtig finger, og at alle ord i Ord-legen kan tegnes og er indtalt. Den holder
også skrivemåden efter dansk grundskrift: lodrette streger nedad, vandrette fra
venstre mod højre, runde former mod uret, maver ud fra en stamme med uret, og
små bogstaver med stamme og bue (b, h, n, m, r, p, a, d, g, q, u) i én streg,
hvor man går tilbage op ad stammen. De store bogstaver følger skolens
skriveretningsplakater: A og Å to streger ned fra toppen og tværstregen sidst
(Å's ring med uret før tværstregen), M og N stammen ned og resten i én streg
(N slutter op ad højre stamme), R's ben i samme streg som bugen, og T
stammen før taget. Ret ikke et tegn uden at kende reglen. Skovkøkken-testen lader en robot hente på gården, servere og betale en hel
dag og tjekker, at alle bestillinger kan laves med det, der står på hylden, at
alle ingredienser har en kilde, og at alle regninger kan betales med pungens
mønter. Den tjekker også, at hver ret, ingrediens og gæst har en malet tegning,
at tegningerne er kvadratiske, og at ingen af dem fylder over 40 KB. Tegnestue-testen tjekker, at
alle 16 figurer kan tegnes, at puslespillet kan samles, og at hver figur er indtalt. Stjerneur-testen lader en
robot stille alle ure og vælge alle kort på alle niveauer og tjekker, at viserne
låser rigtigt og hænger sammen, og at tiden siges rigtigt på dansk. Nøddeskovs-testen
gennemspiller alle 36 baners gemte løsning i fysikken og fanger, hvis en
ændring gør en bane uløselig — præcis som susebane-testen. Den kræver også, at
løsningen tåler, at delene ligger op til 40 px skævt, så ingen bane er en nål i
en høstak, og at hver bane har faste pladser, som løsningen passer på. Den tjekker også de
enkelte dele (kanon, tragt, vippe, bånd, blæser), stoffet i murene (is, sne,
åkande) og at hvert kapitel har sine baner og sin kugle. Rimhule-testen lader en
robot spille rim og klappe stavelser på alle tre stjerner og tjekker, at hvert
spørgsmål har præcis ét rigtigt kort, at ingen forkerte kort rimer, og at alle
ord har billede, stemme og stavelser. Vrimleskov-testen lader en robot spille alle
steder på alle tre stjerner og tjekker, at tingene ligger frit og inden for
stedet eller præcis på deres plads (vindue, bænk, båd, træ), at ingen er helt
gemt bag et skjul, at hvert spørgsmål kan besvares med det, der er i billedet,
at der ved tre stjerner ligger en lookalike tæt ved hver ting, der spørges om,
og at kategorierne har to til fire medlemmer. Bog-testen tegner alle ti opslag i
Bogen om Nøddeskoven i et lærred uden browser og tjekker, at nøglen tegnes
præcis dér, hvor opslaget siger, at alle lånte billeder findes, at stederne
hedder det samme som spillene, og at bogens filer er i service workeren.
Himmelvejen-testen lader en robot flyve alle fire breve ud på alle tre
stjerner, både ved at trykke på dyrene (også et forkert først) og ved selv at
flyve, under broen og rundt om træet. Den tjekker, at hvert sted har tre ens
dyr, og at præcis ét sidder dér, hvor brevet siger, at der er plads under
broen, og at Sanne altid drejer hjem ude over havet.
Årstidshave-testen lader en robot opfylde Pelles ønsker på alle tre stjerner
og med to spillere og tjekker, at stemmen tæller med, at hver afgrøde og
kategori har et bed, at planten vokser ét trin pr. vand, at kaninen og fuglen
kan jages væk og kun sætter planten ét trin tilbage, og at vinteren, tørken og
efterårets frø virker, og at alt, haven kan sige, er indtalt.
Bæverdammen-testen løser alle 36 baner og kræver præcis det antal træk, der
står ved dem, og som passer til stjernerne, lader en robot rode rundt og så
følge hjælpen hele vejen ud, og tjekker, at alt, der siges, er indtalt.
Banerne laves med `vaerktoej/lav-baever-baner.js`; ret ikke en bane i hånden.
Egernrede-testen lader en robot spille Se hurtigt (subitizing), Gemmeleg og
Ryst og hæld (del og helhed) på alle tre stjerner og tjekker, at svaret gives
på en talrække med ét rigtigt, at nødderne ligger på stubben uden at røre
hinanden, at der er faste mønstre til fem før femmer-struktur og spredte, at
delene altid giver helheden, at Ryst og hæld finder alle måder, og at alt,
der siges, er indtalt. Designet bygger på research (README, Egernreden); lav
ikke delene om til en del-helhedsmodel med tal i cirkler, og gå ikke tilbage
til tre svarkort.
Historie-testen tjekker Pelles historier: tre afsnit med et malet billede i 4:3
hver, at teksten kan læses i hele sætninger, at en robot klarer opgaverne med
julekalenderens regler, at alt, siden låner fra julekalenderens motor, er i
`FILER`, og at alt, der siges, er indtalt. Tæl på billedet, før en historie
spørger "hvor mange": billedmodellen rammer ikke antal over cirka fem.
Kropshus-testen tjekker, at hver kropsdel har en plads på både Emil og Ella,
og at et tryk midt på den er rigtigt, også når den sidder inden i en større
(næsen i hovedet), at hvert organ kan findes med røntgenøjet (kraniet om
hjernen), at hver ting har det rigtige antal rigtige sansekort, og at alt,
der siges, er indtalt. Laves Emil eller Ella om, skal pladserne i `krop.js`
aflæses igen.

**Stemme.** Hele appen taler med den samme stemme: Google Gemini
(`gemini-3.8-flash-tts`, stemmen Kore). Klippene er små MP3-filer i hvert spils
`lyd/` (bogen i `bog/lyd/`) og laves én gang med
`vaerktoej/lav-lyd-gemini.py --spil <mappe>`. Mangler et klip, siger enhedens
egen talesyntese det i stedet, og kun stemmer med `localService` bruges, så der
aldrig går noget over nettet. Camilla fra ElevenLabs var stemmen før september
2026; Piper blev prøvet og forkastet på udtalen.

To slags spil:

- **Faste filnavne** (Bogstavvejen, Rimhulen, Vrimleskoven, Skovkøkkenet,
  Stjerneuret, Nøddeskoven, bogen): `lyd/klip.json` er en liste over filerne,
  og listen over, hvad hver fil siger, står i `lav-lyd-elevenlabs.py`
  (`ting()`, `restaurant()`, `klokken()` …), som Gemini-værktøjet også bruger.
  Bogstaver og tal indtales rene ("A.", "Tre."), og ordene i rammen "Her har
  du ordet kat.".
- **Hele sætninger** (Himmelvejen, Årstidshaven, Bæverdammen, Egernreden, Tegnestuen, Isvigen, Kropshuset, julekalenderen, Pelles historier): hver sætning er ét klip, og
  `lyd/klip.json` er `{ sætning: fil }`. `js/stemme.js` deler en replik i
  sætninger og spiller den længste række, der har ét klip, så en sammensat
  replik ("Pelle ønsker sig to gulerødder. Og så én agurk.") er flere klip i
  træk. Sætningerne står i spillets kode (`Haven.saetninger()`,
  `Oe.saetninger()`, `Daemning.saetninger()`, `Egern.saetninger()`, `Figurer.saetninger()`, `Helle.saetninger()`, `Krop.saetninger()`), og testen kræver, at alt, spillet kan sige, er indtalt.
  Ændrer du en sætning, så kør værktøjet igen. Byg nye replikker af hele
  sætninger, aldrig et klip midt i en sætning.

Stilen skal stå som "DIRECTOR'S NOTES" før teksten; skrives den som "Læs
varmt: …", læser stemmen også beskrivelsen op. Fra december 2026 læser
`gemini-3.8-flash-tts` også DIRECTOR'S NOTES højt (en sætning på to sekunder
blev til nitten), og et separat felt til stilen afvises stadig. Kør derfor
værktøjet med `--uden-stil`, som kun sender teksten; Kore er den samme stemme,
og kontrollen lytter stadig hvert klip. Pelles historier er indtalt sådan. Nøglen ligger som
API-credential til `generativelanguage.googleapis.com` med headeren
`x-goog-api-key`, aldrig i repoet. Den har betaling slået til (Tier 1), men
`gemini-3.8-flash-tts` giver stadig kun 10 kald i minuttet og 100 om dagen
(uden betaling 10 om dagen). Derfor læser værktøjet op til 12 sætninger i ét
kald og deler optagelsen op ved pauserne. Er dagens kald brugt, stopper det og
fortsætter næste dag, hvor det slap. Kør kun ét spil ad gangen: flere kørsler
samtidig deler de 10 i minuttet. Hele appen er cirka 25 minutters tale og
koster få kroner at lave om. Skift ikke model for enkelte klip: Kore lyder
forskelligt i hver model.

## Rammer der ikke skal brydes

**Ingen netværkskald.** Ingen analytics, ingen fonte fra CDN, ingen API'er,
intet login. Det er hele grundlaget for at der ikke skal en databehandleraftale
til, og det er projektets eksistensberettigelse. Alt indhold skal i repoet.

**Ingen browser-storage der ligner sporing.** Højscorelister og profiler pr.
barn skal ikke bygges. Det trækker persondata ind i noget der i dag er
fuldstændig neutralt.

**Ingen ophavsretsligt materiale.** Ingen figurer, navne, lyde eller grafik
fra kommercielle spil. Al grafik tegnes i kode eller har en fri licens (CC0,
Apache 2.0, CC BY) med licensteksten liggende i repoet ved siden af filerne.
Eksempel: `games/bogstaver/ting/` bruger Noto Emoji under Apache 2.0.

**Ingen binære assets uden grund.** Grafik tegnes med canvas eller er SVG
(tekst, små filer), lyd laves med oscillatorer. Det holder repoet lille og
offline-cachen hurtig. Nye filer skal med i `FILER` i `sw.js`.

## Grafik og spil er to ting

**En grafikændring må ikke ændre spillet.** Skal et spil se anderledes ud, er
det kun malingen, der skiftes: farver, billeder, skygger, baggrund. Banerne,
reglerne, styringen, knappernes placering og det, der kan trykkes på, bliver
som de er. Vil man ændre selve spillet, er det en anden opgave, som skal
aftales for sig.

To fælder, der allerede er trådt i:

- **Se den rigtige spilleplade først.** Boblehavet blev tegnet om som et helt
  andet spil, fordi kun menuen var åbnet. Start spillet, før du tegner.
- **Tydeligere er ikke det samme som pænere.** At gøre Susebanens styrezoner
  synlige er en ændring af spillet, ikke af grafikken — uanset hvor godt det
  lyder.

Boblehavet blev set efter og beholdt, som det er. Nøddeskovens faste pladser er den
ene undtagelse: dér blev spillet ændret, fordi det var det, der blev bedt om.

## Spillenes navne

Navnene er steder i den samme lille verden, og mappen hedder noget andet end
spillet. Koden er ikke doebt om: modulerne hedder stadig `Klatbold`, `Bobler`,
`Ur` og så videre.

| Spillet hedder | Mappen | Testen |
|---|---|---|
| Susebanen | `games/racer/` | `test/racer.test.js` |
| Boldbanen | `games/klatbold/` | `test/klatbold.test.js` |
| Boblehavet | `games/bobler/` | `test/bobler.test.js` |
| Bogstavvejen | `games/bogstaver/` | `test/bogstaver.test.js` |
| Skovkøkkenet | `games/restaurant/` | `test/restaurant.test.js` |
| Stjerneuret | `games/klokken/` | `test/klokken.test.js` |
| Nøddeskoven | `games/maskinen/` | `test/maskinen.test.js` |
| Tegnestuen | `games/tegn/` | `test/tegn.test.js` |
| Rimhulen | `games/rim/` | `test/rim.test.js` |
| Vrimleskoven | `games/find/` | `test/find.test.js` |
| Himmelvejen | `games/flyv/` | `test/flyv.test.js` |
| Årstidshaven | `games/have/` | `test/have.test.js` |
| Bæverdammen | `games/baever/` | `test/baever.test.js` |
| Egernreden | `games/egern/` | `test/egern.test.js` |
| Isvigen | `games/hvalros/` | `test/hvalros.test.js` |
| Kropshuset | `games/krop/` | `test/krop.test.js` |
| Bogen om Nøddeskoven | `bog/` | `test/bog.test.js` |
| Pelles historier | `historier/` | `test/historier.test.js` |

Bogen er ikke et spil: den ligger forrest på forsiden, har ingen knap ind i
spillene (kun linjen "Besøg mig på …"), og alle, Pelle møder, hedder noget i
formen "Ræven Rikke". Klaus er rød og Klara blå. Den, Pelle møder på et
opslag, skal være den figur, der faktisk er i spillet (Milo ved Stjerneuret,
Gustav i Skovkøkkenet). Skaden Sanne er bogens egen figur. Opslagene er
malet i ét billede pr. side med Gemini (`bog/billeder/opslag/`, 600 x 780,
nøglens plads i `malet.noegle` i `bog.js`); koden i `scener.js` tegner kun,
hvis et billede mangler. Der er ingen
printknap i appen; PDF'en laves med `vaerktoej/lav-bog-pdf.js` og sendes til
dem, der skal printe. Oplæsningen er ti klip i `bog/lyd/`, ét pr. opslag,
læst af Gemini (Kore) ud fra bogens egen tekst; de er MP3, fordi Ogg ikke kan
afspilles på ældre iPads. Oplæsningen er Kore, som resten af appen, lavet med
`vaerktoej/lav-lyd-gemini.py --spil bog`.

Navnet står tre steder pr. spil: `<title>` i `index.html`, `<h2>` i `visMenu`
og `navn` i `js/games.js`. App-ikonet er pindsvinet Pelle, den samme figur som
i Nøddeskoven; det ligger i `icons/` og bruges også som mærke på forsiden.

## Den malede palet

Alle spil bruger den samme dæmpede, malede palet. Skal noget have en farve,
tages den herfra i stedet for en ny neonfarve:

| Rolle | Farve |
|---|---|
| Blæk (streger, tekst) | `#5e4a3a`, lysere `#6b5545` |
| Papir og kort | `#f8f1e6`, knapper `#efe3d0` |
| Sand og træ | `#e5d3ae`, `#d9ba8a`, `#b18a56`, `#8a663d` |
| Grøn | `#93bc63`, dyb `#5f8240`, salvie til startknapper `#8fae86` |
| Blå | `#8fc7e8`, `#5f9fc9`, valgt-blå `#aed3e4` |
| Rød og fersken | `#d95f45`, `#e08a52`, `#f0c46a` |
| Lilla | `#9b7bd4` |

Kort og knapper har bløde skygger, ikke sorte kanter: `0 6px 0 rgba(107,85,68,.18)`
og `inset 0 3px 0 rgba(255,255,255,.85)`. Menuikonerne ligger i `js/menu.js` og
hjem-knappen i `js/skal.js`, så en ændring dér slår igennem i alle spil.

Malede billeder ligger i `assets/malet/` (forsiden),
`games/maskinen/billeder/` (Nøddeskoven), `games/restaurant/billeder/`
(Skovkøkkenets 16 ingredienser, 3 retter, 12 gæster og koen) og
`games/bogstaver/billeder/` (Bogstavvejens 69 ting, kvadratiske som
Skovkøkkenets; listen `MALET` i `ting.js` siger, hvilke ting der er malet).
Rimhulen, Vrimleskoven og Egernreden genbruger Bogstavvejens billeder og ordklip fra
`../bogstaver/`; Rimhulen har kun sine elleve ekstra rimord selv, og
Vrimleskoven har byens seks malede stykker i `games/find/billeder/` (husene
forrest i byen er tegnet i kode, fordi tingene skal kunne sidde i vinduerne).
Boldbanens klatter har en malet krop i `games/klatbold/billeder/`: ét
Canva-billede, farvet om i kode til de seks farver, med ansigtet fjernet, så
koden tegner ansigt og øjne. Kropshusets Emil og Ella set forfra ligger i
`games/krop/billeder/` (Canva, med Boblehavets figurer som forlæg). Bæveren Bodil ligger i `games/baever/billeder/`; stammerne og pladsen er
tegnet i kode. Boblehavets figurer ligger i
`games/bobler/billeder/`, ét malet billede pr. figur, og `MALEDE` i spillets
`game.js` siger, hvilke der er malet; resten er Kenney-sprites endnu.
Canvas AI-tilladelse er cirka 200 billeder om
måneden og bliver brugt op; farv hellere om i kode end at bede om et nyt.
Noto Emoji bruges stadig, hvor et barn skal kunne genkende en ting med det
samme: kortene i Stjerneuret, de sidste syv ting i Bogstavvejen (sol,
sommerfugl, ur, vandmelon, vante, vulkan, yoyo) og de få rekvisitter i
Skovkøkkenet, der ikke er mad — hjertet, mælken og bien. Skovkøkkenets ko er
malet som gæsterne, og klokken er Nøddeskovens malede messingklokke.

Skovkøkkenets tolv gæster er lavet med den samme prompt, hvor kun dyret er
skiftet ud. Det er grunden til, at de ligner hinanden. Skal en gæst laves om,
skal den samme prompt bruges igen — prompten står i
`games/restaurant/billeder/NOTICE.md`.

## Designregler for 6-årige

- Ingen tekst der skal læses for at kunne spille. Omgangstælleren er cirkler,
  ikke tal.
- Ingen game over, ingen straf. Kører bilen fast i græsset, sættes den tilbage
  på banen efter et par sekunder.
- Ingen tidspres og ingen højscore. Børnene sidder typisk to ved en iPad, og
  konkurrenceelementer skaber skænderier som pædagogerne skal håndtere.
- Store trykflader. Styrezonerne fylder hele skærmhøjden.
- To knapper i hjørnet hele tiden: huset øverst fører til forsiden, pilen
  under fører tilbage til spillets egen menu. Pilen ligger i `js/skal.js`, og
  hvert spil melder sig til med `Skal.menuKnap(visMenu)`. Den viser sig kun,
  mens man spiller, så man aldrig skal spille færdig for at skifte bane.
- Menuknapper er billeder, ikke ord. Ikonerne ligger i `js/menu.js` og bruges
  af alle spil: én eller to figurer for antal spillere, en trekant for start,
  en pil rundt for igen, en pil tilbage for menuen, og én, to eller tre
  stjerner for sværhed. Rækkefølgen er ens overalt: spillets egne valg,
  stjerner, og nederst de store grønne startknapper. Grøn betyder "gå i gang".

## Tekniske faldgruber der allerede er løst — lav dem ikke om

- **Multi-touch.** `input.js` følger hver finger via `pointerId`. Bruger man
  almindelige click-handlere eller kun én aktiv touch, dør spiller 2's input
  så snart spiller 1 holder en finger nede.
- **Kollision.** Banemasken læses som ét array-opslag pr. bil pr. frame.
  Kald ikke `getImageData` i spilløkken.
- **roundRect.** Polyfill ligger i `game.js`, fordi skole-iPads kan køre
  Safari under version 16.
- **Lyd på iOS.** Første tone skal udløses af et tryk. Derfor starter lyden
  først efter menuknappen.
- **Lydløs-knappen på iPhone.** Web Audio er stum, når knappen på siden står på
  lydløs. `js/skal.js` sætter `navigator.audioSession.type = 'playback'` (og en
  løkke af stilhed på ældre iOS), så lyden følger lydstyrken som i andre spil.
  AudioContext genoptages ved enhver tilstand, der ikke er `running`, fordi iOS
  også bruger `interrupted`.
- **Skovkøkkenets billeder skal være kvadratiske.** `tegnBillede` tegner hvert
  billede som `drawImage(img, -str/2, -str/2, str, str)`. Et billede, der ikke
  er kvadratisk, bliver trukket skævt — det ses tydeligst på en gæst med høje
  ører. Læg tegningen midt i et kvadratisk lærred, i stedet for at ændre
  `tegnBillede`. Testen fanger det.
- **Ordklippene siger "Her har du ordet kat" med vilje.** Et enkelt kort ord
  alene blev udtalt forkert af Camilla (ski blev til "skie"), så ordene er
  indtalt inde i den sætning. Nye sætninger, der bruger et ordklip, skal
  bygges, så rammen passer: "Her har du ordet kat. Hvad rimer på det?" —
  aldrig "Hvad rimer på" + ordklip. Rimhulen faldt i den fælde i v80.
- **Himmelvejens teksturer skal være 2^n.** WebGL 1 laver kun mipmaps på
  billeder med sider som 256 og 512; andre bliver sorte på iPad. `lavTekstur`
  skalerer derfor alt op, og billedets rigtige forhold gemmes i `forhold`.
  Himmelvejen og Årstidshaven har ingen egne billeder, men låner de malede
  fra de andre spil. Årstidshaven bruger den samme tegner.
- **Skallen tror, den ligger to mapper nede.** `js/skal.js` sætter hjem-knappen
  til `../../`, fordi spillene ligger i `games/<navn>/`. Bogen ligger i `bog/`
  og retter selv linket til `../` i sin `game.js`.
- **Service worker.** Nye filer skal tilføjes til `FILER` i `sw.js`, og
  `VERSION` skal tælles op. Ellers henter iPad'en den gamle version.
- **Offline skal testes med serveren slukket.** Playwrights `setOffline(true)`
  blokerer ikke 127.0.0.1: `navigator.onLine` bliver falsk, men filerne kommer
  stadig fra serveren, så alt ser ud til at virke. Luk serverprocessen i
  stedet, og kontrollér med et kald til en fil, der ikke findes, før du måler
  noget. Den fælde gav én gang et forkert svar begge veje.
- **Forsiden linker til mapper, `FILER` indeholder filer.** Kortene peger på
  `games/racer/`, men i cachen ligger `games/racer/index.html`. De to adresser
  er ikke den samme, så `caches.match` rammer forbi. Uden et fald tilbage til
  `index.html` i `fetch`-handleren kunne forsiden åbnes uden net, men ingen af
  spillene. Det stod der fra begyndelsen og blev først fanget i september 2026.
- **Alle filer i `FILER` skal findes.** `addAll` fejler på én 404, og så
  installerer den nye version aldrig: iPad'en beholder den gamle i stilhed,
  uden fejl nogen ser. Det samme sker, hvis en fil står to gange. Sletter
  man filer, skal deres linjer ud af `FILER` — og listen kan have samme
  mappe to steder, så søg på hele listen. Det skete med Bogstavvejens
  SVG'er i v77. `test/assets.test.js` fanger begge dele nu.
- **Service workeren må ikke hente fra browserens egen cache.** Filerne i
  `install` hentes med `cache: 'reload'`. Uden det fyldte den nye version sin
  cache med de gamle filer: cachen skiftede navn til den nye `VERSION`, men
  indholdet var uændret, og iPad'en viste det gamle spil. Kun helt nye filer
  kom igennem, så det lignede, at "kun ikonerne" var skiftet. Det skete én
  gang i september 2026 og kostede en hel udgivelse.
- **Installationen må ikke vente på julen.** Julekalenderens 23 MB
  (`FILER_JUL`) hentes ved siden af, efter aktiveringen og igen, hver gang en
  side åbnes — aldrig i `install` eller i `waitUntil` i `activate`. Fra v112
  til v114 ventede den nye version på dem, så en telefon skulle hente cirka
  40 MB, før de nye spil viste sig, og en afbrudt hentning begyndte forfra.
  En service worker besvarer heller ingen sider, mens `activate` venter.
  `test/assets.test.js` fanger det.
- **En jul-fil, der laves om, skal i `JUL_REV`.** Julens cache hentes ikke
  forfra ved en ny `VERSION`, og lydværktøjet giver et klip det samme navn,
  når det indtales igen. Står filen ikke i `JUL_REV` i `sw.js` med et højere
  nummer, beholder en iPad, der allerede har julen, det gamle klip for
  altid. Fanget med Egon-klippene i november 2026.
- **Julekalenderen er gemt mellem to jule.** `skjult: true` i `js/games.js` og
  `JUL_AKTIV = false` i `sw.js` holder den ude af appen, så iPad'erne ikke
  henter 23 MB til en kalender, ingen kan åbne. De skal skiftes sammen, og
  testen fanger det, hvis kun den ene er. Se "Julekalenderen næste år" i
  README, før den sættes ind igen.

## Sprog

Kode, kommentarer, commits og brugerflade er på dansk. Variabelnavne må gerne
være danske. Undgå æ, ø og å i filnavne og i felter der krydser filgrænser.
