/*
 * BESLISLOGICA
 * ------------------------------------------------------------------
 * Advies, handhaafbaarheid, automatische acties en gegenereerde teksten
 * (oplegger, Eduarte, TEC). Pure functies op de state, geen interface.
 */
(function () {
  const C = AIV.config;
  const R = C.regels;

  const find = (list, id) => list.find((x) => x.id === id);
  const label = (list, id) => (find(list, id) || {}).label || "";

  // Kleine letter aan het begin van woorden; afkortingen (CGI, OI&I) en merknamen blijven intact
  const BEHOUD = ["Schoolyear", "Copilot", "Microsoft", "Eduarte", "Cito", "AI"];
  const lc = (s) => String(s || "").replace(/(^|[\s(\/-])([A-ZÀ-Ý])([a-zà-ÿ]+)/g, (m, voor, a, rest) =>
    BEHOUD.includes(a + rest) ? m : voor + a.toLowerCase() + rest);
  // Eerste letter klein (midden in een zin), behalve bij afkortingen zoals ‘AI’ of ‘CGI’
  const kleinBegin = (t) => { t = String(t || "").trim(); return /^[A-ZÀ-Ý][A-ZÀ-Ý]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); };
  const grootBegin = (t) => { t = String(t || "").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
  const lijst = (arr) => {
    const a = arr.filter(Boolean);
    return a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " en " + a[a.length - 1];
  };
  const zin = (s) => { s = (s || "").trim(); return !s ? "" : /[.!?]$/.test(s) ? s : s + "."; };

  // Naam van de leverancier: uit de vaste lijst, of de vrij ingevulde naam bij "Anders"
  const leverancierNaam = (s) => {
    const l = (s.meta || {}).leverancier;
    return l === "Anders" ? ((s.meta.leverancierAnders || "").trim() || "") : l || "";
  };

  /* -------------------------------------------------------------- */
  /* Afgeleide waarden                                               */
  /* -------------------------------------------------------------- */
  const isKennis = (s) => s.type === "kennis";

  // Mate van toezicht: volledig / deels / geen / null (onbekend)
  function controle(s) {
    const set = (s.check || {}).setting;
    if (set === "rood") return "geen"; // thuis
    if (!set || !s.toezicht) return null;
    return (find(C.toezicht, s.toezicht) || {}).controle || null;
  }
  // Korte route: alleen als de leverancier AI uitsluit (bindend) én de afname afgeschermd is.
  // Zegt de leverancier niets, dan geldt het uitgangspunt van het reglement (toegestaan, tenzij)
  // en maakt de DEC ook bij een kennisexamen de volledige afweging.
  const isKortePad = (s) => isKennis(s) && (s.leverancier || {}).positie === "uitgesloten" && s.toezicht === "afgeschermd" && (s.check || {}).setting && s.check.setting !== "rood";

  // Werkt de student digitaal zonder afgeschermde omgeving? Dan voorkomt toezicht niet dat AI
  // in een browsertabblad wordt gebruikt.
  const digitaalOpen = (s) => {
    const app = (s.uitv || {}).apparaat, afdw = (s.m || {}).afdwingen || [];
    return (app === "byod" || app === "onderwijspc") && s.toezicht !== "afgeschermd" && !afdw.includes("afgeschermd") && !afdw.includes("examenpc");
  };

  // Signaal uit de AI-check: hoe kwetsbaar is het werk voor AI? (output, context, proces)
  // Dit is input voor de kernvraag, niet het oordeel zelf.
  function signaal(s) {
    const c = s.check || {};
    const dims = C.aiCheck.dimensies.filter((d) => d.telt);
    if (dims.some((d) => !c[d.id])) return null;
    const punten = dims.reduce((t, d) => t + ({ rood: 2, oranje: 1, groen: 0 }[c[d.id]]), 0);
    return punten >= 4 ? "hoog" : punten >= 2 ? "middel" : "laag";
  }
  const SIGNAAL_TEKST = {
    hoog: "AI kan dit werk grotendeels maken",
    middel: "AI kan een deel van dit werk maken",
    laag: "AI kan dit werk nauwelijks maken",
  };

  /* -------------------------------------------------------------- */
  /* ADVIES                                                          */
  /* -------------------------------------------------------------- */
  function advies(s) {
    const lev = (s.leverancier || {}).positie;
    const ctrl = controle(s);
    const res = { uitkomst: null, redenen: [], aandacht: [], validiteitsrisico: false };

    if (!s.type) { res.redenen.push("Kies het type examen."); return res; }
    if (!ctrl) { res.redenen.push("Vul bij de AI-check in waar het werk wordt gemaakt en of er toezicht is."); return res; }

    if (lev === "uitgesloten") {
      res.uitkomst = "uitgesloten";
      res.redenen.push(`De leverancier sluit AI uit. Dat is bindend (${R.leverancierBindend}).`);
      if (isKortePad(s)) res.redenen.push("De afname is afgeschermd, dus het verbod is preventief geborgd.");
      if (ctrl !== "volledig") res.aandacht.push("Dit verbod is zonder toezicht niet te handhaven. Bespreek met de leverancier hoe dit geborgd wordt.");
      return afronden(res, s);
    }

    if (isKennis(s)) {
      res.redenen.push(lev === "toegestaan" || lev === "beperkt"
        ? `Kennisexamen: de leverancier staat AI ${lev === "beperkt" ? "beperkt " : ""}toe.`
        : `Kennisexamen: de leverancier zegt niets over AI. Volgens ${art(R.aiArtikel)} is AI dan toegestaan, tenzij de exameninstructies het expliciet uitsluiten. Wil de DEC AI uitsluiten, dan moet dat een expliciet besluit zijn.`);
    }

    const val = s.validiteit;
    if (!val) { res.redenen.push("Beantwoord de kernvraag: meten we nog wat we willen meten?"); return res; }
    if (!s.aiBeroep) { res.redenen.push("Geef aan of AI-gebruik hoort bij het beroep."); return res; }
    const ov = { ja: "nee", deels: "deels", nee: "grotendeels" }[val];
    res.redenen.push({
      ja: "Validiteit (B): ook als de student AI gebruikt, meten we nog wat we willen meten.",
      deels: "Validiteit (B): AI kan een deel van wat we meten overnemen, de kern blijft zichtbaar.",
      nee: "Validiteit (B): AI kan de kern van wat we meten overnemen. De validiteit staat onder druk.",
    }[val]);
    const sig = signaal(s);
    if ((sig === "hoog" && val === "ja") || (sig === "laag" && val === "nee")) {
      res.aandacht.push(`De kwetsbaarheid van het instrument (A: ${lc(SIGNAAL_TEKST[sig])}) wijkt sterk af van het validiteitsoordeel (B). Onderbouw dat in de toelichting.`);
    }

    if (ov === "nee") {
      res.uitkomst = "toegestaan";
      res.redenen.push("AI hoeft dus niet beperkt te worden.");
    } else if (s.aiBeroep === "ja") {
      res.uitkomst = "toegestaan";
      res.redenen.push("AI-gebruik hoort bij het beroep. De vraag is dan of de student de AI-output beheerst en kan verantwoorden.");
    } else if (ctrl === "volledig") {
      res.uitkomst = ov === "grotendeels" ? "uitgesloten" : "beperkt";
      res.redenen.push(digitaalOpen(s)
        ? `Het werk ontstaat onder toezicht, maar op een eigen of schoolapparaat. Een ${ov === "grotendeels" ? "verbod" : "beperking"} is alleen goed te handhaven met een afgeschermde omgeving of examen-pc.`
        : `Het werk ontstaat onder toezicht, dus een ${ov === "grotendeels" ? "verbod" : "beperking"} is te handhaven.`);
    } else if (ctrl === "deels") {
      res.uitkomst = "toegestaan";
      res.redenen.push("Een deel ontstaat buiten zicht. Daar is een verbod niet te handhaven.");
      res.aandacht.push("Wil je AI uitsluiten voor het deel onder toezicht? Vul de tool dan apart in voor dat onderdeel.");
    } else {
      res.uitkomst = "toegestaan";
      res.redenen.push("Het werk ontstaat buiten zicht. Een verbod is niet te handhaven, want AI-gebruik is achteraf niet rechtsgeldig aan te tonen. Borg daarom via beoordeling (mastering).");
      if (ov === "grotendeels") {
        res.validiteitsrisico = true;
        res.aandacht.push("AI kan de kern van dit examen overnemen. Zonder stevige borging meet het examen niet meer wat het moet meten. Bespreek de examenvorm met de leverancier.");
      }
    }

    if (lev === "beperkt" && res.uitkomst === "toegestaan") {
      res.uitkomst = "beperkt";
      res.redenen.push(`De leverancier staat AI alleen beperkt toe. Dat is bindend (${R.leverancierBindend}).`);
    }
    return afronden(res, s);
  }

  function afronden(res, s) {
    const lev = (s.leverancier || {}).positie;
    if (isKennis(s) && res.uitkomst === "toegestaan" && lev !== "toegestaan") {
      res.aandacht.push("Een kennisexamen toetst meestal parate kennis. Klopt het dat AI hier niets afdoet aan wat getoetst wordt? Zo niet, besluit dan expliciet tot ‘tenzij’.");
    }
    if (isKennis(s) && controle(s) !== "volledig" && s.validiteit && s.validiteit !== "ja") {
      res.aandacht.push("Dit kennisexamen wordt (deels) buiten toezicht gemaakt, terwijl AI wat getoetst wordt kan overnemen. Neem het af in een afgeschermde omgeving; dan is een verbod wel te handhaven.");
    } else if (isKennis(s) && res.uitkomst && res.uitkomst !== "toegestaan" && s.toezicht !== "afgeschermd") {
      res.aandacht.push("Neem een kennisexamen waarbij AI is beperkt of uitgesloten bij voorkeur af in een afgeschermde omgeving.");
    }
    if (res.uitkomst && res.uitkomst !== "toegestaan" && digitaalOpen(s)) {
      res.aandacht.push("De student werkt op een eigen of schoolapparaat zonder afgeschermde omgeving. Toezicht voorkomt niet dat AI in een browsertabblad wordt gebruikt.");
    }
    if (lev === "toegestaan" && res.uitkomst && res.uitkomst !== "toegestaan") {
      res.aandacht.push("De leverancier staat AI toe; dit advies is strenger. Dat mag, maar ga na of het instrument juist is ontworpen voor gebruik van AI. Overleg in dat geval met de leverancier.");
    }
    if ((s.check || {}).veilig === "rood") {
      res.aandacht.push("Er spelen persoonsgegevens: studenten mogen die niet in AI-tools invoeren.");
    }
    return res;
  }

  /* -------------------------------------------------------------- */
  /* HANDHAAFBAARHEID VAN HET BESLUIT                                */
  /* -------------------------------------------------------------- */
  function handhaafbaarheid(s) {
    const keuze = (s.besluit || {}).keuze;
    if (!keuze || keuze === "toegestaan") return { status: "ok", tekst: "" };
    const ctrl = controle(s);
    const wat = keuze === "beperkt" ? "Deze beperking" : "Dit verbod";
    if (ctrl === "geen") return { status: "nee", tekst: `${wat} is niet handhaafbaar: het werk ontstaat buiten zicht en AI-gebruik is achteraf niet aan te tonen. De TEC komt dan klem te zitten.` };
    if (ctrl === "volledig" && digitaalOpen(s)) return { status: "deels", tekst: `${wat} is maar deels te handhaven: de student werkt op een eigen of schoolapparaat zonder afgeschermde omgeving, en AI kan dan in een browsertabblad worden gebruikt. Kies bij ‘Hoe wordt het afgedwongen?’ een afgeschermde omgeving of examen-pc.` };
    if (ctrl === "deels") return { status: "deels", tekst: `${wat} is alleen te handhaven voor het deel onder toezicht. Beschrijf precies waarvoor het geldt.` };
    return { status: "ok", tekst: `${wat} is te handhaven: het werk ontstaat onder toezicht.` };
  }

  /* -------------------------------------------------------------- */
  /* WAT ONTBREEKT NOG (per blok)                                    */
  /* -------------------------------------------------------------- */
  function ontbreekt(s) {
    const o = { gegevens: [], beslissen: [], borgen: [], vastleggen: [] };
    const b = s.besluit || {}, m = s.m || {}, c = s.check || {};
    if (!s.meta.instrument) o.gegevens.push("naam exameninstrument");
    if (!(s.leverancier || {}).positie) o.beslissen.push("positie leverancier");
    if (!s.type) o.beslissen.push("type examen");
    if (!isKortePad(s) && !s.aantonen) o.beslissen.push("wat de student moet aantonen");
    if (!isKortePad(s)) C.aiCheck.dimensies.forEach((d) => { if (!c[d.id]) o.beslissen.push("AI-check: " + lc(d.label)); });
    if (isKortePad(s) && !c.setting) o.beslissen.push("AI-check: setting");
    if (c.setting && c.setting !== "rood" && !s.toezicht) o.beslissen.push("toezicht");
    if (!isKortePad(s) && !s.validiteit) o.beslissen.push("validiteit (B)");
    if (!isKortePad(s) && s.validiteit && !s.validiteitAI) o.beslissen.push("wat AI kan overnemen");
    if (!isKortePad(s) && s.validiteit && !s.validiteitZelf) o.beslissen.push("wat van de student zelf blijft");
    if (!isKortePad(s) && !s.aiBeroep) o.beslissen.push("AI en het beroep");
    if (!b.keuze) o.beslissen.push("besluit");
    const adv = advies(s).uitkomst;
    if (b.keuze && adv && b.keuze !== adv && !b.motivering) o.beslissen.push("motivering afwijking");
    if (handhaafbaarheid(s).status === "nee" && !b.handhaving) o.beslissen.push("toelichting handhaving");
    if (b.keuze === "toegestaan" && !m.hulpmiddel) o.borgen.push("wat ‘als hulpmiddel’ betekent");
    if (b.keuze === "beperkt" && (!m.beperktWel || !m.beperktNiet)) o.borgen.push("wat wel/niet mag");
    if (b.keuze === "uitgesloten" && !m.geldtVoor) o.borgen.push("waarvoor het verbod geldt");
    if (b.keuze && b.keuze !== "toegestaan" && !(m.afdwingen || []).length && !(m.afdwingToel || "").trim()) o.borgen.push("hoe het wordt afgedwongen");
    if (b.keuze && b.keuze !== "uitgesloten" && !(m.zelfDoen || "").trim() && !isKortePad(s)) o.borgen.push("wat de student zelf doet");
    if (b.keuze && !(m.communicatieVia || []).length && !(m.communicatie || "").trim()) o.vastleggen.push("communicatie aan studenten");
    if (b.keuze === "toegestaan" && (m.borgingBestaand || []).length && !m.bestaandStatus) o.borgen.push("of de bestaande borging meetelt");
    if (b.keuze === "toegestaan" && !m.borgingToevoegen) o.borgen.push("of er borging wordt toegevoegd");
    if (b.keuze === "toegestaan" && m.borgingToevoegen === "ja" && !toeg(m).length) o.borgen.push("welke borging wordt toegevoegd");
    if (b.keuze === "toegestaan" && toeg(m).length && !m.masteringStatus) o.borgen.push("of de toegevoegde borging meetelt");
    if (b.keuze && !m.impact) o.borgen.push("dekking/cesuur");
    if ((s.vaststelling || {}).status !== "vastgesteld") o.vastleggen.push("vaststelling DEC");
    return o;
  }

  /* -------------------------------------------------------------- */
  /* ACTIES                                                          */
  /* -------------------------------------------------------------- */
  const OM = "Onderwijsteam / OM";
  // Toegevoegde borging telt alleen als de DEC ‘ja, we voegen borging toe’ heeft gekozen
  const toeg = (m) => (m.borgingToevoegen === "nee" ? [] : (m.borging || []));
  // Artikelen altijd met de naam van het reglement erbij, zodat niemand denkt aan een wetsartikel
  const art = (a) => `${a} van het Examenreglement`;
  function acties(s) {
    const out = [];
    const add = (hefboom, eigenaar, tekst) => out.push({ hefboom, eigenaar, tekst });
    const lev = (s.leverancier || {}).positie;
    const levNaam = leverancierNaam(s) || "de leverancier";
    const b = s.besluit || {}, m = s.m || {};
    const h = handhaafbaarheid(s);

    if (!lev || lev === "geen") add("leverancier", "DEC", `Vraag ${levNaam} naar hun positie over AI en digitale hulpmiddelen, en leg het antwoord schriftelijk vast.`);
    if (!b.keuze) return out;

    add("oplegger", "DEC", "Stel de oplegger (exameninstructies) met de AI-bepaling vast.");
    const kanalen = (m.communicatieVia || []).concat((m.communicatie || "").trim() ? [m.communicatie.trim()] : []);
    if (kanalen.length) add("oplegger", OM, `Informeer studenten via: ${lc(lijst(kanalen))}.`);
    if ((m.leverancierVraag || "").trim()) add("leverancier", "DEC", `Vraag of aandachtspunt voor ${levNaam}: ${zin(m.leverancierVraag)}`);

    const streng = { toegestaan: 1, beperkt: 2, uitgesloten: 3 };
    if (streng[lev] && streng[b.keuze] < streng[lev]) add("leverancier", "DEC", `Het besluit is ruimer dan ${levNaam} toestaat. Leg het besluit voor aan de leverancier. Tot die akkoord geeft, blijft de positie van de leverancier gelden.`);

    const borg = toeg(m).map((id) => label(C.borgingVormen, id));
    if (borg.length && b.keuze !== "uitgesloten") {
      add("leverancier", "DEC", m.masteringStatus === "beoordeling"
        ? `${lijst(borg)} gaat meetellen in de beoordeling. Vraag vooraf akkoord aan ${levNaam}.`
        : `Laat ${levNaam} bevestigen dat ${lc(lijst(borg))} als voorwaarde past binnen het instrument.`);
      add("afname", OM, `Organiseer ${lc(lijst(borg))}: tijd en instructie voor examinatoren, en vastlegging van bevindingen.`);
      if (toeg(m).includes("verificatie")) add("afname", OM, "Spreek af hoe de verificatie bij de praktijkplek verloopt: wie neemt contact op, wanneer, en hoe wordt het vastgelegd.");
    }
    if (m.impact === "ja") add("leverancier", "DEC", `Dekking of cesuur verandert. Stem dit af met ${levNaam}.`);

    const afdw = m.afdwingen || [];
    const oii = afdw.filter((id) => (find(C.afdwingVormen, id) || {}).oii).map((id) => label(C.afdwingVormen, id));
    if (b.keuze !== "toegestaan" && oii.length) add("afname", "OI&I", `Richt in: ${lc(lijst(oii))}, conform de ${R.aansluitbeleid}.`);
    if (b.keuze !== "toegestaan" && afdw.includes("surveillance")) add("afname", OM, `Instrueer surveillanten over de AI-bepaling en ${art(R.apparatenArtikel)}.`);
    if (isKennis(s) && s.toezicht !== "afgeschermd" && (b.keuze !== "toegestaan" || (s.validiteit && s.validiteit !== "ja"))) add("afname", "OI&I", "Neem dit kennisexamen af in een afgeschermde omgeving.");
    if (h.status !== "ok") add("leverancier", "DEC", `Het besluit is ${h.status === "nee" ? "niet" : "maar deels"} handhaafbaar. Herzie het, of bespreek de examenvorm met ${levNaam}.`);
    if (advies(s).validiteitsrisico && b.keuze === "toegestaan") add("leverancier", "DEC", `AI kan de kern van dit examen overnemen. Bespreek met ${levNaam} of de examenvorm nog valide is.`);
    if ((s.check || {}).veilig === "rood") add("afname", "OI&I", "Zorg voor een door de instelling goedgekeurde AI-tool waarin geen persoonsgegevens terechtkomen.");
    if ((s.uitv || {}).aandacht) add("afname", OM, `Uitvoerbaarheid: ${s.uitv.aandacht}`);

    add("overig", "DEC", "Informeer de TEC over het besluit en de handhaving.");
    add("overig", OM, "Neem de tekst voor het opmerkingenveld op in Eduarte.");

    // De actielijst is van de DEC. Wat anderen uitvoeren, wordt één DEC-actie: het besluit doorgeven.
    const dec = out.filter((x) => x.eigenaar === "DEC");
    const door = out.filter((x) => x.eigenaar !== "DEC");
    if (door.length) {
      const wie = [...new Set(door.map((x) => x.eigenaar === OM ? "het onderwijsteam" : x.eigenaar))];
      dec.push({ hefboom: "overig", eigenaar: "DEC", tekst: `Geef het besluit door aan ${lijst(wie)}, met deze punten:`,
        punten: door.map((x) => `${x.eigenaar === OM ? "Onderwijsteam" : x.eigenaar}: ${kleinBegin(x.tekst)}`) });
    }
    return dec;
  }

  /* -------------------------------------------------------------- */
  /* TEKSTEN                                                         */
  /* -------------------------------------------------------------- */
  function opleggerTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    const p = [];
    const ref = `(${R.reglement}, ${R.aiArtikel})`;
    if (b.keuze === "toegestaan") {
      p.push(`Bij dit examen(onderdeel) mag je generatieve AI gebruiken als hulpmiddel ${ref}.`);
      if (m.hulpmiddel) p.push(`Hier mag AI je bij helpen: ${zin(kleinBegin(m.hulpmiddel))}`);
      if ((m.zelfDoen || "").trim()) p.push(`Dit doe je zelf: ${zin(kleinBegin(m.zelfDoen))}`);
    } else if (b.keuze === "beperkt") {
      p.push(`Bij dit examen(onderdeel) is het gebruik van generatieve AI beperkt ${ref}.`);
      if (m.beperktWel) p.push(`Wel toegestaan: ${zin(m.beperktWel)}`);
      if (m.beperktNiet) p.push(`Niet toegestaan: ${zin(m.beperktNiet)}`);
      if ((m.zelfDoen || "").trim()) p.push(`Dit doe je zelf: ${zin(kleinBegin(m.zelfDoen))}`);
    } else if (b.keuze === "uitgesloten") {
      p.push(`Bij dit examen(onderdeel) is het gebruik van generatieve AI niet toegestaan ${ref}.`);
      if (m.geldtVoor) p.push(`Dit geldt voor: ${zin(m.geldtVoor)}`);
    } else return [];

    if (m.aiTool && b.keuze !== "uitgesloten") p.push(`Toegestane AI-tool: ${zin(m.aiTool)}`);
    const app = (s.uitv || {}).apparaat;
    if (app && app !== "nvt") p.push(`Je werkt op: ${lc(label(C.apparaat, app))}.`);
    if ((s.check || {}).veilig === "rood" && b.keuze !== "uitgesloten") p.push("Voer nooit persoonsgegevens (van jezelf, cliënten, klanten of collega's) in een AI-tool in.");

    if (b.keuze !== "uitgesloten") {
      const vv = m.verantwoording || [];
      if (vv.length) p.push(`Je verantwoordt je AI-gebruik via: ${lijst(vv.map(lc))}.`);
      const bestaand = (m.borgingBestaand || []).map((id) => label(C.borgingVormen, id));
      if (bestaand.length) p.push(`Onderdeel van je examen: ${lijst(bestaand.map(lc))}. Daarin laat je ook zien dat je je eigen werk kent en kunt uitleggen. ${m.bestaandStatus === "voorwaarde" ? "Dit is een voorwaarde: je werk wordt pas beoordeeld als je laat zien dat je het beheerst." : m.bestaandStatus === "beoordeling" ? "Dit telt mee in je beoordeling." : ""}`.trim());
      const borg = toeg(m).map((id) => label(C.borgingVormen, id));
      if (borg.length) p.push(`${bestaand.length ? "Daarnaast laat je" : "Je laat"} zien dat je je werk zelf beheerst via: ${lijst(borg.map(lc))}. ${m.masteringStatus === "beoordeling" ? "Dit telt mee in je beoordeling." : "Dit is een voorwaarde: je werk wordt pas beoordeeld als je laat zien dat je het beheerst."}`);
      if (toeg(m).concat(m.borgingBestaand || []).includes("verificatie")) p.push("De examinator kan bij je praktijkplek nagaan of wat je beschrijft ook echt heeft plaatsgevonden.");
      p.push(C.twijfelClausule);
      p.push(`Gebruik van AI buiten deze voorwaarden geldt als gebruik van een niet-toegestaan hulpmiddel (${art(R.fraudeArtikel)}).`);
    }
    const afdw = (m.afdwingen || []).map((id) => lc(label(C.afdwingVormen, id)));
    if (b.keuze !== "toegestaan" && afdw.length) p.push(`Toezicht: ${lijst(afdw)}.`);
    if (b.keuze !== "toegestaan" && (m.afdwingToel || "").trim()) p.push(afdw.length ? zin(m.afdwingToel) : `Toezicht: ${zin(m.afdwingToel)}`);
    if (b.keuze === "uitgesloten") {
      if (s.toezicht === "afgeschermd" || (m.afdwingen || []).includes("surveillance")) p.push(`Telefoons, smartwatches, AI-brillen en andere elektronische apparaten zijn uitgeschakeld en opgeborgen (${art(R.apparatenArtikel)}).`);
      p.push(`Gebruik van AI geldt als gebruik van een niet-toegestaan hulpmiddel (${art(R.fraudeArtikel)}).`);
    }
    return p;
  }

  /* -------------------------------------------------------------- */
  /* TEKST VAN DE DEC OMZETTEN NAAR OPSOMMING VOOR DE STUDENT        */
  /* -------------------------------------------------------------- */
  // Herkent: losse regels, lijstjes met streepjes/bolletjes/nummers, losse zinnen,
  // en opsommingen in één zin (‘a, b en c’). Zet je zelf elk punt op een eigen regel,
  // dan wint dat altijd.
  const LIJSTTEKEN = /^\s*(?:[-*•·–—▪◦‣]|\d+[.)]|[a-z][.)])\s+/i;
  function schoonPunt(t, zin_) {
    t = String(t || "").replace(LIJSTTEKEN, "").replace(/\s+/g, " ").trim().replace(/[;,]+$/, "").trim();
    if (!t) return "";
    if (!zin_) { t = t.replace(/\.$/, ""); t = kleinBegin(t); }
    return t;
  }
  function punten(tekst) {
    const t = String(tekst || "").trim();
    if (!t) return [];
    // 1. Meerdere regels: elke regel een punt (kop-regel eindigend op ':' valt weg)
    const regels = t.split(/\n+/).map((r) => r.trim()).filter(Boolean);
    if (regels.length > 1) {
      return regels.filter((r, i) => !(i === 0 && /:$/.test(r))).map((r) => schoonPunt(r, /[.!?]$/.test(r) && r.split(/\s+/).length > 4)).filter(Boolean);
    }
    let een = regels[0];
    // 2. Meerdere zinnen: elke zin een punt
    const zinnen = een.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý"'‘(])/).map((z) => z.trim()).filter(Boolean);
    if (zinnen.length > 1) return zinnen.map((z) => schoonPunt(z, true)).filter(Boolean);
    // 3. Eén zin met een opsomming: ‘inleiding: a, b en c’ of ‘… met a, b en c’
    let inleiding = "";
    const dubbelepunt = een.indexOf(":");
    if (dubbelepunt > 0 && dubbelepunt < een.length - 3) { inleiding = een.slice(0, dubbelepunt); een = een.slice(dubbelepunt + 1); }
    const zonderPunt = een.replace(/[.!?]\s*$/, "");
    const delen = zonderPunt.split(/\s*[,;]\s*/);
    if (delen.length >= 2 || (/\s(en|of)\s/.test(zonderPunt) && delen.length >= 2)) {
      const laatste = delen.pop();
      // ‘…, en c’ (komma vóór en): het laatste deel is al één punt
      const m = /^(?:en|of)\s/i.test(laatste) ? null : laatste.match(/^(.*\S)\s+(?:en|of)\s+(.+)$/);
      if (m) delen.push(m[1], m[2]); else delen.push(laatste.replace(/^(?:en|of)\s+/i, ""));
      // Lange aanloop in het eerste deel (‘AI mag je helpen met informatie zoeken’) inkorten
      if (!inleiding && delen.length >= 3) {
        const gem = delen.slice(1).reduce((n, d) => n + d.split(/\s+/).length, 0) / (delen.length - 1);
        const eerste = delen[0];
        const v = eerste.match(/^.*?\b(?:met|bij|voor|om|aan|zoals|namelijk)\s+(.+)$/i);
        if (v && eerste.split(/\s+/).length > gem * 2) delen[0] = v[1];
      }
      const p = delen.map((d) => schoonPunt(d, false)).filter(Boolean);
      if (p.length >= 2 && p.every((x) => x.split(/\s+/).length <= 14)) return p;
    }
    return [schoonPunt(regels[0], true)];
  }

  /* -------------------------------------------------------------- */
  /* OPLEGGER VOOR DE STUDENT (eenvoudige taal, vaste opbouw)        */
  /* -------------------------------------------------------------- */
  function studentOplegger(s) {
    const b = s.besluit || {}, m = s.m || {}, ST = C.student;
    if (!b.keuze) return null;
    const blokken = [];
    const blok = (titel, items, soort) => { const it = (items || []).filter(Boolean); if (it.length) blokken.push({ titel, items: it, soort: soort || "lijst" }); };
    const zelf = punten(m.zelfDoen);
    const afdw = (m.afdwingen || []).map((id) => ST.afdwingen[id]).filter(Boolean).concat((m.afdwingToel || "").trim() ? [zin(grootBegin(m.afdwingToel))] : []);
    const zitting = s.toezicht === "afgeschermd" || (m.afdwingen || []).includes("surveillance");

    if (b.keuze === "toegestaan") {
      blok(ST.titels.hulp, punten(m.hulpmiddel));
      blok(ST.titels.zelf, zelf);
    } else if (b.keuze === "beperkt") {
      blok(ST.titels.wel, punten(m.beperktWel));
      blok(ST.titels.niet, punten(m.beperktNiet));
      blok(ST.titels.zelf, zelf);
    } else {
      blok(ST.titels.geldtVoor, punten(m.geldtVoor));
    }

    if (b.keuze !== "uitgesloten") {
      const inl = (m.verantwoording || []).map((v) => ST.verantwoording[v]).filter(Boolean);
      blok(ST.titels.inleveren, inl);
      const na = (m.borgingBestaand || []).map((id) => ST.borging[id]).filter(Boolean);
      if (na.length) na.push(m.bestaandStatus === "voorwaarde" ? ST.bestaandVoorwaarde : ST.bestaandBeoordeling);
      na.push(...toeg(m).map((id) => ST.borging[id] ? `${ST.extra} ${ST.borging[id]}` : "").filter(Boolean));
      if ((m.verantwoording || []).includes("Verantwoordingsgesprek")) na.unshift(ST.verantwoordingGesprek);
      if (toeg(m).length) na.push(m.masteringStatus === "beoordeling" ? ST.beoordeling : ST.voorwaarde);
      na.push(ST.twijfel);
    }
    if (b.keuze !== "toegestaan") {
      const tijdens = afdw.slice();
      if (b.keuze === "uitgesloten" && zitting) tijdens.push(ST.apparaten);
      blok(ST.titels.tijdens, tijdens, "tekst");
    }

    const letop = [];
    if ((m.aiTool || "").trim() && b.keuze !== "uitgesloten") letop.push(`${ST.tool} ${m.aiTool.trim()}.`.replace(/\.\.$/, "."));
    if ((s.check || {}).veilig === "rood" && b.keuze !== "uitgesloten") letop.push(ST.privacy);
    const app = (s.uitv || {}).apparaat;
    if (app && ST.apparaat[app] && !(b.keuze !== "toegestaan" && app === "examenpc" && (m.afdwingen || []).includes("examenpc"))) letop.push(ST.apparaat[app]);


    const kop = b.keuze === "toegestaan" ? (zelf.length ? ST.kop.toegestaan : ST.kop.toegestaanZonderZelf) : ST.kop[b.keuze];
    const voetnoot = `Dit is een exameninstructie volgens het ${R.reglement}: ${R.aiArtikel} (AI als hulpmiddel) en ${R.fraudeArtikel} (fraude).`;
    return { soort: b.keuze, kop, blokken, voetnoot };
  }

  // Instructie voor de examinator: wat moet je doen en waar let je op. Niet voor de student.
  function examinatorTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    if (!b.keuze) return [];
    const blokken = [];
    const kort = { toegestaan: "AI is toegestaan als hulpmiddel.", beperkt: "AI is beperkt toegestaan.", uitgesloten: "AI is niet toegestaan." }[b.keuze];
    blokken.push({ kop: "Besluit", tekst: [kort + (s.aantonen ? ` De student moet aantonen: ${zin(kleinBegin(s.aantonen))}` : "")] });
    if (b.keuze === "beperkt") blokken.push({ kop: "Wat mag wel en niet", tekst: [m.beperktWel ? `Wel: ${zin(m.beperktWel)}` : "", m.beperktNiet ? `Niet: ${zin(m.beperktNiet)}` : ""].filter(Boolean) });
    if ((m.zelfDoen || "").trim() && b.keuze !== "uitgesloten") blokken.push({ kop: "Wat de student zelf moet doen", tekst: [zin(grootBegin(m.zelfDoen))] });
    const borg = toeg(m).map((id) => label(C.borgingVormen, id));
    const bestaand = (m.borgingBestaand || []).map((id) => label(C.borgingVormen, id));
    if ((borg.length || bestaand.length) && b.keuze !== "uitgesloten") {
      blokken.push({ kop: "Borging van beheersing", tekst: [
        bestaand.length ? `Al onderdeel van het exameninstrument: ${lc(lijst(bestaand))}. ${m.bestaandStatus === "voorwaarde" ? "Voorwaarde (go/no-go) zoals het instrument voorschrijft: telt niet mee in het cijfer." : m.bestaandStatus === "beoordeling" ? "Telt mee in de beoordeling, volgens de bestaande criteria." : ""} ${(m.borgingBestaand || []).map((id) => `${label(C.borgingVormen, id)}: ${kleinBegin(C.borgingTips[id] || "")}`).join(" ")}` : "",
        borg.length ? `Toegevoegd door de DEC: ${lc(lijst(borg))}. ${m.masteringStatus === "beoordeling" ? "Telt mee in de beoordeling." : "Voorwaarde (go/no-go): het product wordt pas beoordeeld als de student de beheersing heeft aangetoond. Telt niet mee in het cijfer."}` : "",
        toeg(m).concat(m.borgingBestaand || []).includes("verificatie") ? "Verificatie bij de praktijk: ga na of wat de student beschrijft echt heeft plaatsgevonden, bijvoorbeeld via de praktijkbegeleider. Leg vast met wie en wanneer contact is geweest." : "",
        "Leg de bevindingen vast op het beoordelingsformulier.",
      ].filter(Boolean) });
    }
    const vv = m.verantwoording || [];
    if (vv.length && b.keuze !== "uitgesloten") blokken.push({ kop: "Controleer de verantwoording", tekst: [`De student levert aan: ${lc(lijst(vv))}. Ontbreekt een verplichte verantwoording, meld dat dan aan de TEC.`] });
    const afdw = (m.afdwingen || []).map((id) => label(C.afdwingVormen, id));
    if (b.keuze !== "toegestaan" && (afdw.length || (m.afdwingToel || "").trim())) blokken.push({ kop: "Toezicht", tekst: [afdw.length ? grootBegin(lc(lijst(afdw))) + "." : "", zin(m.afdwingToel)].filter(Boolean) });
    if ((m.examinator || "").trim()) blokken.push({ kop: "Aanwijzingen en voorbeeldvragen", tekst: [m.examinator.trim()] });
    const kanalen = (m.communicatieVia || []).concat((m.communicatie || "").trim() ? [m.communicatie.trim()] : []);
    if (kanalen.length) blokken.push({ kop: "Zo is de student geïnformeerd", tekst: [`${grootBegin(lc(lijst(kanalen)))}. Controleer bij de start dat de student de oplegger kent.`] });
    blokken.push({ kop: "Bij twijfel of een vermoeden", tekst: b.keuze === "uitgesloten"
      ? ["Leg waarnemingen vast (wat, wanneer, welk apparaat of welke toepassing) en meld ze bij de TEC. De uitslag van AI-detectiesoftware is geen bewijs."]
      : ["Twijfel je of de student het werk beheerst? Voer een aanvullend gesprek. Niet aangetoonde beheersing is een beoordelingsuitkomst, geen fraudezaak. Meld waarneembare overtredingen bij de TEC. De uitslag van AI-detectiesoftware is geen bewijs."] });
    return blokken;
  }

  function tecTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    const p = [];
    if (b.keuze === "toegestaan") {
      p.push("AI is toegestaan: de TEC hoeft AI-gebruik niet vast te stellen.");
      if (toeg(m).length) p.push("Toont de student de beheersing niet aan, dan is dat een beoordelingsuitkomst, geen fraudezaak.");
      p.push(`Fraude (${art(R.fraudeArtikel)}) speelt alleen bij een waarneembare overtreding, bijvoorbeeld een verplichte verantwoording die ontbreekt.`);
    } else if (b.keuze) {
      p.push("De TEC stelt een overtreding vast op basis van wat is waargenomen (proces-verbaal, examinator), bijvoorbeeld een aangetroffen apparaat of geopende AI-toepassing.");
      p.push("Achteraf aan het product bewijzen dat AI is gebruikt, is niet nodig en niet mogelijk.");
    }
    p.push("De uitslag van AI-detectiesoftware is geen bewijs.");
    return p;
  }

  function eduarteTekst(s) {
    const b = s.besluit || {}, m = s.m || {};
    if (!b.keuze) return "";
    const naam = s.meta.onderdeel || s.meta.instrument || "Dit examen";
    let t = `${naam}: generatieve AI ${{ toegestaan: "toegestaan als hulpmiddel", beperkt: "beperkt toegestaan", uitgesloten: "niet toegestaan" }[b.keuze]}.`;
    const afdw = (m.afdwingen || []).map((id) => lc(label(C.afdwingVormen, id)));
    if (b.keuze !== "toegestaan" && afdw.length) t += ` Afname: ${afdw.join(", ")}.`;
    if (b.keuze === "uitgesloten" && (s.toezicht === "afgeschermd" || (m.afdwingen || []).includes("surveillance"))) t += ` Apparaten uit en opgeborgen (${art(R.apparatenArtikel)}).`;
    return t + " Zie oplegger.";
  }

  AIV.logic = { toeg, punten, studentOplegger, lc, kleinBegin, grootBegin, leverancierNaam, examinatorTekst, find, label, controle, signaal, SIGNAAL_TEKST, isKennis, isKortePad, advies, handhaafbaarheid, ontbreekt, acties, opleggerTekst, tecTekst, eduarteTekst };
})();
