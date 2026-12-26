/**
 * Pelles historier: historierne fra Noeddeskoven, der kan laeses hele aaret, uden skaerm.
 *
 * Samme form som dagene i julekalenderen (jul/js/kalender.js), og de bruger
 * julekalenderens motor: tre afsnit med hvert sit malede billede (billeder/, 4:3),
 * en stemme, der laeser op, spoergsmaal, boernene svarer hoejt paa ({ spoerg, svar }:
 * pause efter spoerg, saa svaret), og en lille opgave bagefter fra jul/js/opgaver.js.
 * Der er ingen brik og intet puslespil.
 *
 * Historierne hoerer sammen: Bodil bygger broen i den foerste, og Bos skat ligger
 * under den i den anden. Hver foregaar paa sin aarstid, saa de ikke er bundet til jul.
 *
 * Teksten laeses i hele saetninger (lyd/klip.json). Replikker staar med tankestreg,
 * aldrig "?" eller "!" midt i en saetning foer "siger Pelle", og tal med bogstaver.
 * Saetninger, der allerede er indtalt i julekalenderen eller spillene, genbruges:
 * klippet faar samme filnavn og kopieres hertil (se README, Pelles historier).
 */
(function (rod) {
  'use strict';

  var TITEL = 'Pelles historier';

  var HISTORIER = [
    {
      dag: 1,
      titel: 'Broen over bækken',
      sted: 'Bæverdammen',
      emne: 'tal',
      aarstid: 'forår',
      moeder: ['kaja', 'bodil'],
      afsnit: [
        {
          billede: 'billeder/h1-1.jpg',
          tekst: [
            'Det er forår i Nøddeskoven. Sneen er smeltet, og alle bækkene er blevet store og glade.',
            'Pelle Pindsvin går en tur med Skaden Sanne.',
            'Skaden Sanne flyver foran og viser vejen.',
            'Ved bækken stopper de. På den anden side sidder Kaninen Kaja og ser ked ud af det.',
            '– Hej, Kaja, råber Pelle.',
            '– Bækken er blevet for stor, siger Kaja. Min have ligger på jeres side, og nu kan jeg ikke komme hjem.',
            '– Vi må have en bro, siger Sanne.',
            { spoerg: 'Hvem i Nøddeskoven er god til at bygge med træ?', svar: 'Bæveren Bodil. Hun bygger hele dæmninger.' },
            '– Vent her, Kaja, råber Pelle. Vi kommer tilbage med hjælp.'
          ]
        },
        {
          billede: 'billeder/h1-2.jpg',
          tekst: [
            'Ved Bæverdammen sidder Bæveren Bodil på sin bunke stammer.',
            'Hun gnaver med sine store tænder, og spånerne flyver.',
            '– En bro, siger Bodil. Det kan jeg godt. Men jeg skal bruge mange stammer.',
            'Bodil har to bunker.',
            'I den lille bunke ligger der tre stammer. I den store bunke ligger der seks.',
            { spoerg: 'Hvilken bunke har flest?', svar: 'Den store. Seks er flere end tre.' },
            { spoerg: 'Hvor mange flere er der i den store bunke?', svar: 'Tre flere. Tre og tre er seks.' },
            '– Seks stammer er ikke nok, siger Bodil. Bækken er bred. Vi skal bruge ti.',
            { spoerg: 'Vi har seks. Hvor mange mangler vi, før der er ti?', svar: 'Fire. Seks og fire er ti.' },
            'Pelle triller to stammer hen til dem. Bodil gnaver to nye. Og så er der ti.'
          ]
        },
        {
          billede: 'billeder/h1-3.jpg',
          tekst: [
            'De lægger stammerne over bækken, én efter én. Bodil binder dem sammen med siv.',
            { spoerg: 'Hvem skal over broen først?', svar: 'Kaja. Nu kan hun komme hjem.' },
            'Kaja tager et lille hop ud på broen. Den gynger lidt, men den holder.',
            '– Den holder, råber Kaja, og hun hopper hele vejen over.',
            '– Tak, Bodil, siger Kaja. Nu kan alle komme over bækken.',
            'Om aftenen sidder de alle fire på broen og dingler med benene over vandet.',
            '– En bro er god, siger Bodil. Den gør to steder til ét.'
          ]
        }
      ],
      opgave: {
        type: 'flest', ting: 'stamme', spoerg: 'Hvor er der flest stammer?',
        runder: [{ venstre: 3, hoejre: 6, raekke: true }, { venstre: 7, hoejre: 4, raekke: true }, { venstre: 5, hoejre: 8 }, { venstre: 8, hoejre: 9 }]
      }
    },
    {
      dag: 2,
      titel: 'Bos skattejagt',
      sted: 'Rimhulen',
      emne: 'rim',
      aarstid: 'sommer',
      moeder: ['bo'],
      afsnit: [
        {
          billede: 'billeder/h2-1.jpg',
          tekst: [
            'Det er sommer, og solen skinner på bjerget over Rimhulen.',
            'Bagerst i hulen ligger Bjørnen Bo.',
            'Men i dag sover han ikke. I dag har han lavet en skattejagt.',
            '– Jeg har gemt en skat, siger Bo. Men I skal selv finde den. Jeg siger kun, hvor den er, i rim.',
            '– Det kan vi godt, siger Pelle.',
            '– Den første seddel ligger ved noget, der rimer på mus, siger Bo. Det er noget, man kan bo i.',
            { spoerg: 'Hvad rimer på mus, og man kan bo i det?', svar: 'Hus. Mus og hus rimer.' },
            'Oppe i det store træ hænger et lille fuglehus.'
          ]
        },
        {
          billede: 'billeder/h2-2.jpg',
          tekst: [
            'Sanne flyver op til fuglehuset og kommer ned med en lille seddel i næbbet.',
            '– Næste sted rimer på sol, læser Sanne. Det er noget, man sidder på.',
            { spoerg: 'Hvad rimer på sol, og man sidder på det?', svar: 'Stol. Sol og stol rimer.' },
            'Midt på engen står en gammel stol. På stolen ligger tre ting: en kat, en hat og en bil.',
            { spoerg: 'Kat, hat og bil. Hvilket ord rimer ikke?', svar: 'Bil. Kat og hat rimer, men bil rimer ikke.' },
            'Under stolen ligger den sidste seddel.',
            '– Skatten ligger ved noget, der rimer på ko, læser Sanne. Man går over den, når man skal over vandet.',
            { spoerg: 'Hvad rimer på ko, og man går over den?', svar: 'Bro. Ko og bro rimer.' }
          ]
        },
        {
          billede: 'billeder/h2-3.jpg',
          tekst: [
            'Under broen over bækken står en stor kurv, og Bo sidder allerede og venter.',
            'I kurven er der honning og hindbær. Nok til alle.',
            '– Det er skatten, siger Bo. En skovtur til alle, der kan rime.',
            '– Før vi spiser, skal vi klappe, siger Bo.',
            'Klap med på honning.',
            { spoerg: 'Hvor mange klap var det?', svar: 'Honning har to klap.' },
            'Klap med på Rimhulen.',
            { spoerg: 'Hvor mange klap var det?', svar: 'Rimhulen har tre klap.' },
            'Så spiser de honning og hindbær, til solen går ned bag bjerget.',
            '– Den bedste skat er dem, man deler den med, siger Bo.'
          ]
        }
      ],
      opgave: {
        type: 'rim',
        runder: [{ ord: 'mus', rigtig: 'hus', andre: ['sko', 'ugle', 'bil'] }, { ord: 'bil', rigtig: 'pil', andre: ['sol', 'mus', 'kage'] }],
        ikke: [['kat', 'hat', 'fisk'], ['sol', 'stol', 'and']],
        par: [['ko', 'sko', 'bil', 'fisk']]
      }
    },
    {
      dag: 3,
      titel: 'Rasmus maler skilte',
      sted: 'Tegnestuen',
      emne: 'bogstaver',
      aarstid: 'efterår',
      moeder: ['rasmus'],
      afsnit: [
        {
          billede: 'billeder/h3-1.jpg',
          tekst: [
            'Det er efterår, og bladene falder i Nøddeskoven.',
            'Ved det store bord sidder Robotten Rasmus.',
            'Han har lavet små skilte af træ, ét til hver ven i skoven. Så kan alle se, hvem der bor hvor.',
            '– Jeg har malet det første bogstav i hvert navn, siger Rasmus. Men mine lamper blinker. Jeg tror, jeg har lavet fejl.',
            'Pelle tager det første skilt. Der står et stort S.',
            { spoerg: 'Hvem i Nøddeskoven har et navn, der starter med S?', svar: 'Skaden Sanne. Skaden Sanne starter med S.' },
            '– Det er rigtigt, siger Rasmus, og hans lamper lyser grønt.'
          ]
        },
        {
          billede: 'billeder/h3-2.jpg',
          tekst: [
            'På det næste skilt står der et G. Rasmus siger, at det er Bodils skilt.',
            { spoerg: 'Starter Bodil med G?', svar: 'Nej. Bodil starter med B. Grisen Gustav starter med G.' },
            '– Ups, siger Rasmus. Så får Gustav det her skilt. Og Bodil får et nyt med B.',
            'Rasmus maler et stort B, og hans lamper lyser grønt igen.',
            'På det sidste skilt står der et E.',
            { spoerg: 'Hvem kan det være?', svar: 'Egernet Egon. Egernet Egon starter med E.' }
          ]
        },
        {
          billede: 'billeder/h3-3.jpg',
          tekst: [
            'Hele eftermiddagen går de rundt i skoven og hænger skilte op. Ved stubben, ved dammen og ved køkkenet.',
            'Til sidst kommer de hjem til Pelle. Men der er ikke noget skilt tilbage.',
            '– Jeg har glemt dig, Pelle, siger Rasmus, og hans lamper bliver helt røde.',
            '– Det gør ikke noget, siger Pelle. Vi maler et nu.',
            { spoerg: 'Hvilket bogstav skal der stå på Pelles skilt?', svar: 'P. Pelle Pindsvin starter med P.' },
            'Rasmus maler et stort, flot P, og Pelle hænger det på sin dør.',
            '– Nu kan alle finde vej, siger Rasmus. Og hvis nogen kommer på besøg, ved de, hvor de skal banke på.'
          ]
        }
      ],
      opgave: {
        type: 'spor', bogstav: 'P', ord: 'P som i Pelle.', eksempel: 'Pelle',
        find: [{ rigtige: ['pizza', 'pil'], andre: ['kat', 'sol'] }, { rigtige: ['pingvin', 'pandekage'], andre: ['mus', 'egern'] }],
        hvilket: [{ ord: 'paraply', valg: ['P', 'K', 'E'] }]
      }
    }
  ];

  /*
   * De faste ting, opgaverne siger, ud over hver opgaves egne replikker. Julekalenderens
   * egne (brikken, guirlanden, Nis, glaedelig jul) er ikke med.
   */
  var FAELLES = ['godt', 'helt', 'ja', 'proevIgen', 'kigIgen', 'nu', 'tilbage', 'flere', 'mangler', 'toRigtige', 'enTil',
    'hvilketBogstav', 'rimer', 'rimerJa', 'rimerIkke', 'rimerIkkeJa', 'rimPar', 'klap', 'klapJa', 'flestKlap', 'flestKlapJa'];

  /** Alle historiernes replikker, som de staar (spoergsmaal og svar hver for sig). */
  function replikker() {
    var ud = [];
    HISTORIER.forEach(function (h) {
      h.afsnit.forEach(function (a) {
        a.tekst.forEach(function (t) { if (typeof t === 'string') ud.push(t); else { ud.push(t.spoerg); ud.push(t.svar); } });
      });
    });
    return ud;
  }

  /** Alt, historierne og opgaverne kan sige, som hele saetninger, delt som js/stemme.js deler dem. */
  function saetninger(Opgaver, Stemme) {
    var ud = [];
    function laeg(t) { Stemme.saetninger(t).forEach(function (s) { if (ud.indexOf(s) < 0) ud.push(s); }); }
    replikker().forEach(laeg);
    FAELLES.forEach(function (k) { laeg(Opgaver.TEKST[k]); });
    for (var n = 1; n <= 20; n++) laeg(Opgaver.tal(n));
    HISTORIER.forEach(function (h) { Opgaver.dagensReplikker(Opgaver.forbered(h)).forEach(laeg); });
    return ud;
  }

  var Historier = { TITEL: TITEL, HISTORIER: HISTORIER, FAELLES: FAELLES, replikker: replikker, saetninger: saetninger };
  if (typeof module !== 'undefined' && module.exports) module.exports = { Historier: Historier };
  else rod.Historier = Historier;
})(typeof window !== 'undefined' ? window : this);
