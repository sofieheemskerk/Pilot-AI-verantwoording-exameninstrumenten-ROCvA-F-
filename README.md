# AI-verantwoording exameninstrumenten

Een webtool voor domeinexamencommissies (DEC's). Per exameninstrument bepaalt en verantwoordt de DEC of generatieve AI is toegestaan, conform het uitgangspunt *AI toegestaan, tenzij* (Examenreglement ROCvA-F 2026, art. 4.2 lid 5).

De tool is één pagina met drie blokken:

1. **Beslissen.** Na de positie van de leverancier en het type examen volgen twee aspecten, apart beoordeeld:
   - **A · Het exameninstrument: kwetsbaarheid.** De AI-check van eduapp, als klikbare originele afbeelding. Output, context en proces geven samen een signaal. Setting plus de vervolgvraag over toezicht bepalen of een verbod te handhaven is.
   - **B · De student: validiteit.** Wat moet de student aantonen, en meten we met het examen *zoals het nu is* (zonder aanvullende borging) nog wat we willen meten als de student AI gebruikt? Dit oordeel van de DEC, met verplichte toelichting, stuurt het advies. Wijkt het sterk af van het signaal uit A, dan vraagt de tool om een onderbouwing.
2. **Borgen.** Alleen de vragen die bij het besluit horen.
3. **Vastleggen.** Oplegger, acties, Eduarte-tekst en vaststelling.

Eén keer de tool doorlopen is één besluit. Heeft een instrument meerdere onderdelen met een verschillend besluit, gebruik dan "Volgend onderdeel van dit instrument". De gegevens van het instrument blijven dan staan.

Op basis van de antwoorden geeft de tool een **advies met onderbouwing**. De DEC neemt het besluit, en moet een afwijking van het advies motiveren. Het resultaat is een PDF met drie delen:

- **A. Verantwoording**, voor het DEC-dossier
- **B. Oplegger**, de exameninstructies voor examinatoren en studenten
- **C. Actielijst**, met eigenaren per hefboom: oplegger, afname-organisatie, leveranciersgesprek

## Uitgangspunten in de logica

- **Zwart-wit per besluit.** Het uitgangspunt geldt (toegestaan), of er is sprake van *tenzij* (beperkt of uitgesloten). Wil je nuance, vul de tool dan per onderdeel in.
- **Een regel die je alleen achteraf kunt handhaven, is geen regel.** AI-gebruik is achteraf niet rechtsgeldig aan te tonen. Borging loopt daarom via *preventie* (afgeschermde omgeving, toezicht) of via *beoordeling* (mastering), nooit via opsporing. Een verbod of beperking voor werk dat buiten zicht ontstaat, markeert de tool als *niet handhaafbaar*.
- **Ingekochte examens.** De eisen van de leverancier zijn bindend (Handboek Examinering, bijlage 3). Is het besluit van de DEC ruimer dan de positie van de leverancier, of telt mastering mee in de beoordeling, dan komt er automatisch een leveranciersactie op de actielijst.

De regels staan in `js/logic.js`, in de functie `advies()`.

## Privacy

Alles draait in de browser. Er is geen server en er worden geen gegevens verstuurd.

- Wat de gebruiker invult, wordt automatisch bewaard in de `localStorage` van de eigen browser.
- Via **Werkbestand downloaden** sla je een `.json`-bestand op, bijvoorbeeld op SharePoint naast de PDF. Dat bestand kun je later weer openen in de tool.

## Publiceren op GitHub Pages

1. Maak een repository aan en zet de inhoud van deze map in de root.
2. Ga naar **Settings → Pages**. Kies bij *Source* "Deploy from a branch" en kies `main` / `/ (root)`.
3. Na een minuut staat de tool op `https://<organisatie>.github.io/<repository>/`.

Er is geen build-stap. Lokaal openen kan ook: dubbelklik op `index.html`.

## Nieuwe versie publiceren

In `index.html` staat achter elk css- en js-bestand een versienummer (`?v=0.25`). Verhoog dat bij elke wijziging. Anders blijven browsers de oude bestanden uit hun cache gebruiken.

## Structuur

```
index.html          Pagina-opzet
css/style.css       Huisstijl (scherm + PDF-opmaak)
js/config.js        Alle teksten, keuzelijsten, artikelverwijzingen, eigenaren  ← hier aanpassen
js/logic.js         Advies, handhaafbaarheid, automatische acties, oplegger-tekst
js/app.js           Stappen en invoer, opslaan/laden
js/report.js        PDF-rapport en AI-check-visual
js/voorbeeld.js     Fictief voorbeeld
img/                AI-check van eduapp (originele afbeelding, zie hieronder)
fonts/              Nunito Sans (SIL Open Font License)
```

## Aanpassen voor een andere instelling

- **Uitleg bij de vragen:** de uitklapbare teksten ("Meer uitleg") staan in `js/config.js` onder `uitleg`.
- **Teksten en verwijzingen:** pas `js/config.js` aan (instellingsnaam, reglement en artikelnummers, leveranciers, eigenaren, standaardclausule).
- **Kleur:** pas `--accent` aan in `css/style.css`.
- **Lettertype:** de tool gebruikt *Avenir* (huisstijlletter ROCvA-F) als die op het apparaat staat, en anders *Nunito Sans*. Avenir is een commercieel lettertype en zit daarom niet in deze repository. Wijzig `--font` in `css/style.css` voor een eigen letter.

## AI-check van eduapp

De AI-check is van eduapp en mag alleen in de huidige vorm en met bronvermelding worden gebruikt. De tool toont daarom de originele afbeelding (`img/ai-check-eduapp.jpg`) ongewijzigd, met onzichtbare klikvlakken over de bolletjes. Alleen de lege witruimte links en rechts valt buiten beeld. De posities van de klikvlakken en het zichtbare deel staan in `js/config.js` (`aiCheck.posities`, `aiCheck.zichtbaar`). Vervang je de afbeelding door een nieuwe versie, controleer die posities dan.

## Bronnen

- Examenreglement ROCvA-F 2026 (art. 4.2, 4.4)
- Handboek Examinering ROCvA-F 2026
- Advies *AI en examinering*, Netwerk Examenexperts
- AI-check © eduapp, gebruikt met bronvermelding

## Status

Versie 0.25, concept.

Belangrijkste wijzigingen sinds 0.11:
- Gegevens: keuzelijst ‘Verantwoordelijke DEC’ en vaste lijst leveranciers.
- Kennisexamen: zegt de leverancier niets over AI, dan geldt het uitgangspunt van het Examenreglement (toegestaan, tenzij). Bij een afgeschermde afname blijven maar een paar vragen over.
- Handhaafbaarheid: digitaal werken zonder afgeschermde omgeving of examen-pc is maar deels handhaafbaar (AI in een browsertabblad).
- Borging: onderscheid tussen borging die al in het exameninstrument zit en borging die de DEC toevoegt (ja/nee), elk met de vraag of het meetelt of een voorwaarde (go/no-go) is. Per gekozen vorm een tip voor de examinator.
- Studentenpagina: kort, zonder routing die al in het examen of het reglement staat.
- Actielijst: alleen acties van de DEC; wat anderen doen, staat onder ‘Geef het besluit door aan…’.
- Artikelen altijd met ‘van het Examenreglement’ erbij.

Werkbestanden (JSON) uit eerdere versies blijven te openen.
