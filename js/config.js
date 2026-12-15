/*
 * CONFIGURATIE
 * ------------------------------------------------------------------
 * Alle instellingsspecifieke teksten, verwijzingen en keuzelijsten staan
 * in dit bestand. Een andere instelling past alleen dit bestand aan
 * (en eventueel de kleur/het lettertype in css/style.css).
 */
window.AIV = window.AIV || {};

AIV.config = {
  versie: "0.26 (concept)",

  instelling: {
    naam: "ROC van Amsterdam – Flevoland",
    kort: "ROCvA-F",
  },

  // Verwijzingen naar regelgeving. Pas aan als artikelnummers wijzigen.
  regels: {
    reglement: "Examenreglement ROCvA-F 2026",
    aiArtikel: "art. 4.2 lid 5",
    hulpmiddelArtikel: "art. 4.2 lid 1",
    apparatenArtikel: "art. 4.2 lid 6",
    fraudeArtikel: "art. 4.4 lid 2c",
    handboek: "Handboek Examinering ROCvA-F 2026",
    leverancierBindend: "Handboek Examinering, bijlage 3 (regels examenbeveiliging) lid 5",
    aansluitbeleid: "notitie ‘Aansluitbeleid Examenafname omgevingen’ (OI&I, 27 februari 2023)",
    advies: "advies ‘AI en examinering’ van het Netwerk Examenexperts",
  },

  // De examencommissies (DEC's) die een besluit kunnen nemen. Alfabetisch.
  decs: [
    "DEC Business studies",
    "DEC Entree",
    "DEC Generiek",
    "DEC Handel en Ondernemerschap",
    "DEC Horeca Bakkerij en Facilitaire Dienstverlening",
    "DEC ICT",
    "DEC Internationaal",
    "DEC Kunst en Cultuur",
    "DEC Media en Vormgeving",
    "DEC Mode & Interieur",
    "DEC Sport en Bewegen",
    "DEC Techniek en Technologie",
    "DEC Toerisme en Recreatie",
    "DEC Transport en Logistiek",
    "DEC Uiterlijke Verzorging",
    "DEC Veiligheid",
    "DEC Zorg en Welzijn",
  ],

  // Vaste lijst, zodat uitkomsten later per leverancier te bundelen zijn. "Anders" geeft een vrij veld.
  leveranciers: [
    "Boom mbo",
    "BSL Media & Learning (voorheen Dentallect)",
    "Bureau ICE",
    "Cambridge English",
    "Concreet Onderwijsproducten",
    "Consortium Beroepsonderwijs",
    "Coöperatie Examens MBO",
    "Edufocus",
    "ESM",
    "ESS examenservices",
    "Exa.men BV",
    "Exallent",
    "Examencentrum MAC",
    "Examengroep (Educatieve Examengroep)",
    "Examenservice MEI",
    "Examenwerk",
    "Expertisecentrum Meubel",
    "Groene Norm",
    "KWC-uv",
    "Litop B.V.",
    "Mister Dutch B.V.",
    "Noordhoff b.v.",
    "Pearson",
    "Prove2Move",
    "Savantis",
    "STeAG",
    "StECI",
    "Stem",
    "Stichting Duits in de Beroepscontext",
    "Stichting Examenplatform Entree",
    "Stichting Examenplatform UV",
    "Stichting Onderwijs en Examinering Specialistisch Vakmanschap",
    "Stichting Praktijkleren",
    "Stichting Vakbekwaamheid Hospitality (SVH)",
    "SVPB",
    "TCI",
    "Technicom",
    "TOSA",
    "Uitgeverij Deviant",
    "VAPRO",
    "Anders",
  ],

  /* ---------------------------------------------------------------- */
  /* Blok 1 — Beslissen                                                */
  /* ---------------------------------------------------------------- */

  leverancierPositie: [
    { id: "geen", label: "Niets geregeld" },
    { id: "toegestaan", label: "AI toegestaan" },
    { id: "beperkt", label: "AI beperkt" },
    { id: "uitgesloten", label: "AI uitgesloten" },
  ],

  examentype: [
    { id: "kennis", label: "Kennisexamen", help: "Toetst parate kennis, bijv. digitale toets, TOA of Cito." },
    { id: "proces", label: "Procesexamen", help: "Examinator is aanwezig tijdens de uitvoering, bijv. proeve van bekwaamheid." },
    { id: "product", label: "Productexamen", help: "Student levert (deels) buiten zicht een product op, bijv. verslag, plan, portfolio." },
  ],

  // AI-check van eduapp: vijf dimensies, drie niveaus.
  // 'telt' = dimensie telt mee in het signaal of AI het werk kan overnemen.
  aiCheck: {
    bron: "AI-check © eduapp — gebruikt met bronvermelding",
    // Originele afbeelding van eduapp (ongewijzigd). Posities van de bolletjes in pixels (afbeelding 1280 × 720).
    afbeelding: "img/ai-check-eduapp.jpg",
    breedte: 1280,
    hoogte: 720,
    diameter: 62,
    zichtbaar: [195, 1045], // horizontaal zichtbaar deel; alleen lege witruimte valt erbuiten
    posities: {
      output: { rood: [550, 235], oranje: [503, 171], groen: [456, 108] },
      context: { rood: [512, 362], oranje: [439, 392], groen: [366, 421] },
      proces: { rood: [620, 437], oranje: [620, 515], groen: [620, 594] },
      setting: { rood: [728, 362], oranje: [801, 392], groen: [873, 421] },
      veilig: { rood: [696, 237], oranje: [747, 177], groen: [798, 117] },
    },
    dimensies: [
      { id: "output", label: "Output", vraag: "Wat wordt er ingeleverd?", telt: true,
        niveaus: { rood: "Tekst", oranje: "Video of audio", groen: "Mondeling" } },
      { id: "context", label: "Context", vraag: "Waar gaat de opdracht over?", telt: true,
        niveaus: { rood: "Algemeen", oranje: "Toegespitst op praktijk", groen: "Uniek" } },
      { id: "proces", label: "Proces", vraag: "Hoe komt het werk tot stand?", telt: true,
        niveaus: { rood: "Geen inzicht", oranje: "Bronnen", groen: "Bronnen en prompts" } },
      { id: "setting", label: "Setting", vraag: "Waar wordt het werk gemaakt?",
        niveaus: { rood: "Thuis", oranje: "Samenwerken", groen: "Op school" } },
      { id: "veilig", label: "Veilig", vraag: "Hoe wordt omgegaan met data?",
        niveaus: { rood: "Persoons\u00ADgegevens", oranje: "Afhankelijk van onderwerp", groen: "Anoniem" } },
    ],
  },

  // Vervolgvraag op ‘setting’: bepaalt of een verbod te handhaven is.
  toezicht: [
    { id: "afgeschermd", label: "Ja, in een afgeschermde omgeving of examenzitting", controle: "volledig" },
    { id: "examinator", label: "Ja, de examinator kijkt mee", controle: "volledig" },
    { id: "deels", label: "Deels: een deel ontstaat buiten zicht", controle: "deels" },
    { id: "geen", label: "Nee", controle: "geen" },
  ],

  // De kernvraag: oordeel van de DEC over validiteit. Stuurt het advies.
  validiteit: [
    { id: "ja", label: "Ja", help: "Ook met AI blijft zichtbaar wat de student zelf kan." },
    { id: "deels", label: "Deels", help: "Een deel van wat we meten kan AI overnemen, de kern blijft zichtbaar." },
    { id: "nee", label: "Nee", help: "AI kan de kern van wat we meten overnemen." },
  ],

  aiBeroep: [
    { id: "ja", label: "Ja" },
    { id: "deels", label: "Deels" },
    { id: "nee", label: "Nee" },
  ],

  besluit: [
    { id: "toegestaan", label: "AI toegestaan als hulpmiddel", kort: "Toegestaan", sub: "Uitgangspunt reglement" },
    { id: "beperkt", label: "AI beperkt", kort: "Tenzij – beperkt", sub: "Tenzij" },
    { id: "uitgesloten", label: "AI uitgesloten", kort: "Tenzij – uitgesloten", sub: "Tenzij" },
  ],

  /* ---------------------------------------------------------------- */
  /* Blok 2 — Borgen                                                   */
  /* ---------------------------------------------------------------- */

  verantwoordingVormen: [
    "Verklaring in het examenproduct",
    "AI-logboek of promptoverzicht",
    "Verantwoordingsgesprek",
  ],

  borgingVormen: [
    { id: "mastering", label: "Masteringsgesprek / CGI" },
    { id: "presentatie", label: "Presentatie of verdediging" },
    { id: "demonstratie", label: "Demonstratie / praktijkobservatie" },
    { id: "scenario", label: "Scenario-opdracht" },
    { id: "verificatie", label: "Verificatie bij de praktijk" },
  ],

  // Per vorm: hoe een bestaand onderdeel ook toetst of de student zijn eigen werk beheerst
  borgingTips: {
    mastering: "Vraag door op het eigen werk: waarom deze keuze, waar komt dit vandaan, wat doe je als de situatie anders is? Laat de student een onderdeel ter plekke uitleggen of aanpassen.",
    presentatie: "Laat het niet bij een ingestudeerd verhaal. Stel vragen buiten de presentatie om: waarom deze keuze, wat liet je weg, wat als een gegeven anders was?",
    demonstratie: "Kijk of wat de student laat zien past bij het ingeleverde werk. Vraag tijdens of na de uitvoering waarom hij het zo doet.",
    scenario: "Verander een gegeven uit het eigen werk van de student en vraag hoe die zijn aanpak aanpast. Dat lukt alleen als hij het werk zelf beheerst.",
    verificatie: "Ga na of wat de student beschrijft echt is gebeurd. Let op: dit toont aan dat het werk klopt, niet dat de student het beheerst. Combineer het zo mogelijk met een gesprek.",
  },

  // Hoe horen studenten de AI-bepaling? De oplegger voor de student gaat altijd mee.
  communicatieKanalen: [
    "Oplegger bij de examenopdracht",
    "Toelichting in de les vóór de start",
    "Bericht via Eduarte of de ELO",
    "Bespreking bij de start van de bpv",
  ],

  masteringStatus: [
    { id: "beoordeling", label: "Telt mee in de beoordeling", help: "Wijziging van de beoordeling van een ingekocht instrument: akkoord van de leverancier nodig." },
    { id: "voorwaarde", label: "Telt niet mee: voorwaarde (go/no-go)", help: "Telt niet mee in het cijfer. Wordt de beheersing niet aangetoond, dan wordt het product niet beoordeeld." },
  ],

  // Bestaande borging: zo staat het al in het instrument, dus geen akkoord van de leverancier nodig
  bestaandStatus: [
    { id: "beoordeling", label: "Telt mee in de beoordeling", help: "Zo staat het in het instrument. Er verandert niets." },
    { id: "voorwaarde", label: "Telt niet mee: voorwaarde (go/no-go)", help: "Het instrument stelt het als voorwaarde. Wordt de beheersing niet aangetoond, dan wordt het product niet beoordeeld." },
  ],

  afdwingVormen: [
    { id: "afgeschermd", label: "Afgeschermde omgeving (Schoolyear o.i.d.)", oii: true },
    { id: "examenpc", label: "Examen-pc / examenlaptop", oii: true },
    { id: "surveillance", label: "Surveillance", oii: false },
    { id: "observatie", label: "Observatie door examinator", oii: false },
  ],

  apparaat: [
    { id: "byod", label: "Eigen apparaat" },
    { id: "onderwijspc", label: "Schoollaptop / onderwijs-pc" },
    { id: "examenpc", label: "Examen-pc / afgeschermd" },
    { id: "nvt", label: "Geen apparaat" },
  ],

  /* ---------------------------------------------------------------- */
  /* Uitleg (uitklapbaar bij de vragen)                                */
  /* Grotendeels overgenomen uit het format ‘Verantwoording            */
  /* exameninstrumenten gebruik generatieve AI’ en het advies van het  */
  /* Netwerk Examenexperts. HTML is toegestaan.                        */
  /* ---------------------------------------------------------------- */
  uitleg: {
    detailniveau: `<p>De DEC bepaalt of de verantwoording per exameninstrument, per examenvorm of voor een samenhangende set examenonderdelen wordt ingevuld. Kies het detailniveau waarop één eenduidig besluit kan worden genomen en verantwoord.</p>
      <p>Verschilt het besluit per onderdeel (bijvoorbeeld AI wel bij de voorbereiding, niet bij de uitvoering)? Vul de tool dan per onderdeel in. Gebruik daarvoor aan het eind ‘Volgend onderdeel van dit instrument’.</p>`,

    leverancier: `<p>Bij een ingekocht examen bepaalt de examenleverancier welke hulpmiddelen zijn toegestaan. Die eisen zijn bindend (Handboek Examinering, bijlage 3, lid 5). Kijk in de afnamecondities, de instructie voor de examinator of de handleiding bij het instrument.</p>
      <ul>
        <li><b>Niets geregeld:</b> de leverancier zegt niets over AI of digitale hulpmiddelen. De DEC besluit dan zelf. De tool zet wel een actie klaar om de positie van de leverancier na te vragen en vast te leggen.</li>
        <li><b>AI beperkt of uitgesloten:</b> de DEC kan dan niet zelfstandig ruimer besluiten. Wil de DEC dat toch, dan legt ze het besluit voor aan de leverancier. Tot de leverancier akkoord geeft, blijft diens positie gelden.</li>
      </ul>`,

    examentype: `<p><b>Kennisexamen.</b> Kennisexamens toetsen parate kennis. Inzet van AI is hier waarschijnlijk niet gewenst. De examenleverancier bepaalt welke hulpmiddelen zijn toegestaan; wijk hier in principe niet van af. Zegt de leverancier niets over AI, dan is AI volgens art. 4.2 lid 5 van het Examenreglement toegestaan, tenzij de exameninstructies het expliciet uitsluiten. Wil de DEC AI uitsluiten, besluit dat dan expliciet; het komt in de oplegger. Zo voorkom je discussie met art. 4.2 lid 1 van het Examenreglement (geen hulpmiddelen, tenzij toegestaan). De tool loopt daarom ook bij kennisexamens de volledige afweging door, behalve als de leverancier AI uitsluit en de afname afgeschermd is.</p>
      <p><b>Let op:</b> AI is niet alleen bereikbaar via een telefoon. Ook op de computer waarop het examen wordt gemaakt kan een student AI gebruiken, bijvoorbeeld in een tabblad van de browser. Art. 4.2 lid 6 (apparaten uit en opgeborgen) voorkomt dat niet; alleen een afgeschermde omgeving doet dat. Zorg voor een goed afgeschermde examenomgeving, zoals een examenlaptop of -computer of Schoolyear-software. Neem dit op in het opmerkingenveld in Eduarte: deze informatie is ook van belang voor surveillanten en toetsleiders.</p>
      <p><b>Procesexamen.</b> Examens waarbij examinatoren tijdens de uitvoering aanwezig zijn, zoals proeves van bekwaamheid, vaardigheidsexamens en examenprojecten. Bij deze examenvorm is het al dan niet toestaan van AI een belangrijke overweging. Sta je AI niet toe, denk dan bijvoorbeeld aan surveillance. Sta je het wel toe, denk dan aan het toevoegen van een CGI of examineren met een sluitende mix van examenvormen.</p>
      <p><b>Productexamen.</b> Examens waarbij studenten (deels) buiten het zicht van examinatoren een schriftelijk product opleveren. Uitgangspunt is dat studenten AI als hulpmiddel gebruiken, met het principe van mastering (zie blok 2).</p>
      <p><b>Twijfel je tussen proces en product?</b> Kijk waar het werk ontstaat dat beoordeeld wordt: onder het oog van de examinator (proces) of daarbuiten (product).</p>
      <p class="bron">Bron: advies ‘AI en examinering’, Netwerk Examenexperts.</p>`,

    instrument: `<p>Deel A gaat over het <b>exameninstrument</b>: hoe kwetsbaar is de opdracht voor AI? Klik per dimensie het bolletje aan dat het best past. Rood is kwetsbaar, groen is robuust.</p>
      <ul>
        <li><b>Output</b> — wat levert de student in? Een tekst kan AI goed maken, video of audio minder, een mondelinge prestatie nauwelijks.</li>
        <li><b>Context</b> — hoe algemeen is de opdracht? Een algemene opdracht kan AI makkelijk uitvoeren. Hoe specifieker de praktijksituatie (een eigen cliënt, casus of bpv-plek), hoe lastiger.</li>
        <li><b>Proces</b> — hoeveel inzicht is er in hoe het werk tot stand komt? Geen inzicht, alleen bronnen, of bronnen én prompts.</li>
        <li><b>Setting</b> — waar wordt het werk gemaakt? Thuis, samenwerkend of op school. Kies je samenwerken of op school, dan volgt een vraag over toezicht: alleen onder toezicht is een verbod te handhaven.</li>
        <li><b>Veilig</b> — hoe wordt omgegaan met data? Spelen er persoonsgegevens, dan mogen studenten die niet in AI-tools invoeren.</li>
      </ul>
      <p>Output, context en proces geven samen het signaal voor deel B. Setting en veilig spelen een rol bij de handhaafbaarheid en de privacy.</p>
      <p class="bron">AI-check © eduapp.</p>`,

    validiteit: `<p>Deel B gaat over de <b>student</b>: meten we nog wat we willen meten als de student AI gebruikt? Dit is de kernvraag uit het advies van het Netwerk Examenexperts.</p>
      <p><b>Het verschil met A.</b> A beoordeelt de opdracht, B het examen als meetinstrument. Een kwetsbare opdracht hoeft de validiteit niet aan te tasten, bijvoorbeeld als het examen vooral draait om een uitvoering onder toezicht en het schriftelijke deel alleen ondersteunt. Andersom kan een opdracht er robuust uitzien terwijl AI juist het deel overneemt waar het om draait.</p>
      <p><b>Zoals het examen nu is.</b> Beantwoord de vraag zonder aanvullende maatregelen mee te rekenen. Wie al uitgaat van een masteringsgesprek, antwoordt te snel ‘ja’; dan ontbreekt de onderbouwing waarom dat gesprek nodig is. Maatregelen komen in blok 2.</p>
      <ul>
        <li><b>Ja</b> — ook met AI blijft zichtbaar wat de student zelf kan.</li>
        <li><b>Deels</b> — AI kan een deel overnemen, de kern blijft zichtbaar.</li>
        <li><b>Nee</b> — AI kan de kern overnemen. De validiteit staat onder druk.</li>
      </ul>`,

    beroep: `<p>Wordt AI in de beroepspraktijk al gebruikt voor dit soort taken, of gaat dat de komende jaren gebeuren? Dan hoort verantwoord AI-gebruik bij beroepsbekwaam handelen, en maakt een verbod het examen minder beroepsecht.</p>
      <p>De vraag verschuift dan naar: beheerst de student wat AI oplevert, en kan hij dat beoordelen, aanpassen en verantwoorden?</p>`,

    besluit: `<p>Volgens het examenreglement (art. 4.2 lid 5) is generatieve AI toegestaan als hulpmiddel, <b>tenzij</b> de exameninstructies dit beperken of uitsluiten. Het besluit is zwart-wit: het uitgangspunt geldt, of er is sprake van ‘tenzij’.</p>
      <ul>
        <li><b>Toegestaan</b> — AI mag als hulpmiddel. De DEC legt vast wat ‘als hulpmiddel’ hier betekent en hoe de beheersing wordt geborgd.</li>
        <li><b>Beperkt</b> — AI mag alleen voor bepaalde doelen, bijvoorbeeld spellingcontrole. Wat wel en niet mag, moet concreet in de exameninstructies staan.</li>
        <li><b>Uitgesloten</b> — AI mag niet.</li>
      </ul>
      <p><b>Handhaafbaarheid.</b> AI-gebruik is achteraf niet rechtsgeldig aan te tonen, en AI-detectiesoftware is geen bewijs. Een beperking of verbod werkt dus alleen waar het werk onder toezicht ontstaat, zodat de TEC een overtreding kan waarnemen. Buiten zicht loopt de borging via beoordeling (mastering).</p>
      <p>De tool geeft een advies. De DEC besluit, en motiveert een afwijking van het advies.</p>`,

    verantwoording: `<p>De student maakt het gebruik van AI kenbaar en moet het eigen aandeel, de gemaakte keuzes en de bewerking van AI-output kunnen toelichten.</p>
      <p>Bepaal ook of prompts, output, chatlinks of een AI-logboek moeten worden bewaard of aangeleverd, bijvoorbeeld tot de uitslag is vastgesteld.</p>`,

    zelfDoen: `<p>Dit is de tegenhanger van ‘als hulpmiddel’: wat moet de student in dit examen écht zelf doen, zonder AI? Bijvoorbeeld de gesprekken met de cliënt of medewerker zelf voeren, de keuzes zelf maken en zelf kunnen toelichten.</p>
      <p>Het veld is voorgevuld met wat je in blok 1 schreef over wat van de student zelf blijft. Herschrijf het zo dat de student het begrijpt: het komt letterlijk in de oplegger voor de student, onder ‘Dit doe je zelf’.</p>`,

    communicatie: `<p>Een regel die de student niet kent, kan de TEC niet handhaven. De oplegger voor de student (pagina 2 van de PDF) is de vaste basis. Kies daarnaast hoe en wanneer de student het hoort.</p>
      <p>De gekozen kanalen komen in de instructie voor de examinator en op de actielijst, zodat iemand er verantwoordelijk voor is.</p>`,

    examinator: `<p>Deze tekst komt in de instructie voor de examinator (pagina 3 van de PDF). De student ziet hem niet.</p>
      <p>Denk aan: hoe verifieer je dat wat de student beschrijft echt is gebeurd; waar let je op in het gesprek of de presentatie; voorbeeldvragen die je niet kunt voorbereiden, zoals <em>‘Welke suggestie van AI heb je bewust niet overgenomen, en waarom?’</em> of <em>‘Wat zou je anders doen als de cliënt …?’</em>. Uniforme vragen beperken verschillen tussen examinatoren.</p>`,

    leverancierVraag: `<p>Loop je tegen iets aan dat de leverancier moet oplossen of verduidelijken? Noteer het hier. Het komt op de actielijst.</p>
      <p>Omdat de leverancier uit een vaste lijst komt, kunnen deze punten later per leverancier worden gebundeld. Zo kan de instelling de leveranciers met één overzicht benaderen.</p>`,

    mastering: `<p><b>Mastering</b> houdt in dat studenten verantwoordelijk zijn voor het product dat zij opleveren. Zij moeten de opbouw en de inhoud van het product kennen en kunnen toelichten alsof zij het volledig zelf geschreven hebben. Zij moeten in staat zijn op basis van veranderde omstandigheden binnen een redelijke tijd aanpassingen te maken. Het examenproduct moet wel aan de opgegeven (vorm)criteria blijven voldoen. Mastering vervangt dan de authenticiteitscheck.</p>
      <p>Om te achterhalen of een student het product mastert, kunnen aanvullende beoordelingsvormen worden voorgeschreven:</p>
      <ul>
        <li>masteringsgesprek of CGI-gesprek;</li>
        <li>masteringexamen: een kennisexamen over het eigen examenproduct in een afgeschermde omgeving;</li>
        <li>scenario-examen: een extra opdracht waarin de student moet inspelen op veranderde omstandigheden die de examinatoren bedenken.</li>
      </ul>
      <p><b>Verificatie bij de praktijk.</b> Mastering toont aan dat de student het product beheerst, niet dat wat erin staat ook echt is gebeurd. AI kan een overtuigende reflectie schrijven over een begeleidingstraject dat nooit heeft plaatsgevonden, en een student kan zo'n verhaal prima verdedigen. Bij examens over handelen in de praktijk is daarom verificatie nodig, bijvoorbeeld door contact met de praktijkbegeleider.</p>
      <p><b>Zit het al in het exameninstrument, of voegen we het toe?</b> Heeft het exameninstrument al een presentatie, verdediging of gesprek, dan is dat bestaande borging: die wordt beoordeeld zoals het instrument voorschrijft en er verandert niets. Let wel op: zo'n onderdeel toetst niet vanzelf of de student zijn eigen product beheerst; de examinator moet daar gericht op doorvragen. Geef in beide gevallen aan of het meetelt in de beoordeling of een voorwaarde is. Alleen een toegevoegd onderdeel dat meetelt verandert de beoordeling, en vraagt dus akkoord van de leverancier.</p>
      <p><b>Voorwaarde of meetellen?</b> Als voorwaarde (go/no-go) telt mastering niet mee in het cijfer: wordt de beheersing niet aangetoond, dan wordt het product niet beoordeeld. Telt het wel mee, dan verandert de beoordeling van een ingekocht instrument en is akkoord van de leverancier nodig. Leg in beide gevallen vast welke bevindingen worden geregistreerd.</p>
      <p class="bron">Bron: advies ‘AI en examinering’, Netwerk Examenexperts.</p>`,

    afdwingen: `<p>Een beperking of verbod werkt alleen als de TEC een overtreding kan <b>waarnemen</b>: een aangetroffen apparaat, een geopende AI-toepassing, een waarneming van de examinator. Kies daarom maatregelen die vooraf werken, niet maatregelen die achteraf iets moeten aantonen.</p>
      <p>Surveillance en ‘telefoons uit en opgeborgen’ (art. 4.2 lid 6 van het Examenreglement) voorkomen niet dat een student AI gebruikt op de computer waarop het examen wordt gemaakt, bijvoorbeeld in een browsertabblad. Wordt er digitaal gewerkt, dan is een afgeschermde omgeving of examen-pc nodig.</p>
      <p>Afgeschermde omgevingen en examen-pc's richt OI&amp;I in, volgens de notitie ‘Aansluitbeleid Examenafname omgevingen’. Bij surveillance gelden de regels van art. 4.2 lid 6 van het Examenreglement: apparaten uit en opgeborgen.</p>`,

    impact: `<p>Leidt het gebruik van AI ertoe dat het exameninstrument de eisen uit het kwalificatiedossier niet meer volledig dekt? Of verandert de cesuur of normering? Beschrijf dan hoe de dekking alsnog wordt geborgd, of onderbouw de aanpassing.</p>
      <p>Bij een ingekocht instrument stem je dit af met de leverancier; de tool zet daar een actie voor klaar.</p>`,

    uitvoerbaarheid: `<p>Beschrijf of de student op een eigen apparaat (BYOD), een onderwijs-pc of een examen-pc werkt, en of de digitale examenomgeving het besluit ondersteunt.</p>
      <p>Neem de uitvoerbaarheid mee voor studenten, examinatoren, surveillanten, examenadministratie en ICT, en de risico's rond privacy, gegevensverwerking en informatiebeveiliging.</p>`,
  },

  /* ---------------------------------------------------------------- */
  /* Oplegger voor de student: vaste teksten in eenvoudige taal (B1)   */
  /* Korte zinnen, je-vorm, geen artikelnummers in de lopende tekst.   */
  /* ---------------------------------------------------------------- */
  student: {
    kop: {
      toegestaan: "Je mag AI gebruiken. Maar niet voor alles.",
      toegestaanZonderZelf: "Je mag AI gebruiken als hulpmiddel.",
      beperkt: "Je mag AI alleen voor een paar dingen gebruiken.",
      uitgesloten: "Je mag geen AI gebruiken.",
    },
    titels: {
      hulp: "Hier mag AI je mee helpen",
      zelf: "Dit doe je zelf",
      wel: "Dit mag wel",
      niet: "Dit mag niet",
      geldtVoor: "Dit geldt voor",
      inleveren: "Dit lever je in",
      daarna: "Na het inleveren",
      tijdens: "Tijdens het examen",
      letop: "Let op",
      regels: "Houd je je niet aan deze regels?",
    },
    verantwoording: {
      "Verklaring in het examenproduct": "in je werk: waarvoor je AI hebt gebruikt",
      "AI-logboek of promptoverzicht": "je vragen aan AI (je chats) of je AI-logboek",
      "Verantwoordingsgesprek": "",
    },
    borging: {
      mastering: "Je hebt een gesprek met je examinator. Je laat zien dat je je werk kent en kunt uitleggen.",
      presentatie: "Je presenteert je werk en beantwoordt vragen.",
      demonstratie: "Je laat in de praktijk zien wat je kunt.",
      scenario: "Je krijgt een extra opdracht. De situatie verandert en jij past je werk aan.",
      verificatie: "Je examinator kan je praktijkbegeleider bellen. Om te checken of het echt zo is gegaan.",
    },
    bestaandBeoordeling: "Dit hoort al bij je examen en telt mee voor je cijfer.",
    bestaandVoorwaarde: "Dit hoort al bij je examen. Lukt het niet om te laten zien dat je je werk kent? Dan wordt je werk niet beoordeeld.",
    extra: "Extra:",
    verantwoordingGesprek: "Je legt in een gesprek uit hoe je AI hebt gebruikt.",
    voorwaarde: "Lukt het niet om te laten zien dat je je werk kent? Dan wordt je werk niet beoordeeld.",
    beoordeling: "Dit telt mee voor je cijfer.",
    twijfel: "Twijfelt je examinator of je het werk zelf kent? Dan krijg je een extra gesprek.",
    afdwingen: {
      afgeschermd: "Je werkt in een beveiligde examenomgeving.",
      examenpc: "Je werkt op een examencomputer.",
      surveillance: "Er is toezicht in het lokaal.",
      observatie: "Je examinator kijkt mee.",
    },
    apparaten: "Je telefoon, smartwatch en andere apparaten staan uit en zitten in je tas.",
    apparaat: {
      byod: "Je werkt op je eigen laptop.",
      onderwijspc: "Je werkt op een laptop of computer van school.",
      examenpc: "Je werkt op een examencomputer.",
    },
    privacy: "Zet nooit namen of gegevens van cliënten, klanten of collega's in AI.",
    tool: "Gebruik alleen deze AI-tool:",
    fraude: "Gebruik je AI op een manier die niet mag? Dan is dat fraude. De examencommissie beslist wat er dan gebeurt.",
    fraudeVerbod: "Gebruik je toch AI? Dan is dat fraude. De examencommissie beslist wat er dan gebeurt.",
  },

  // Standaardclausule voor de oplegger (altijd opgenomen bij toegestaan/beperkt)
  twijfelClausule:
    "Als de examinator twijfelt of je het examenproduct zelf beheerst, kan een aanvullend gesprek worden gevoerd. Daarin laat je zien dat je de opbouw en inhoud kent, je keuzes kunt toelichten en het product kunt aanpassen.",
};
