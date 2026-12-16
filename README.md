# 🏡 Casa WUB

> ## 📍 Stand & nächste Schritte (15.12.2026)
> **Die App ist bewusst reduziert auf zwei Bereiche: Einkauf und Ausgaben.**
> Haushalts-Aufgaben und Schwedi/Logo sind vorerst raus (die Aufgaben bleiben im Speicher erhalten, `schwedi.js` liegt noch im Repo).
>
> **Nächster Schritt:** Die App anschauen – was ist aktuell drin? → https://imitosis.github.io/casa-wub
> **Danach:** Weitere Anforderungen definieren (was fehlt, was ist zu viel?).
>
> **Ziel: Version 1 für Werner** – Checkliste:
> 1. ✅ Einkauf + Ausgaben reduziert
> 2. ✅ Ausgaben sicher (Dropbox + tägliche Kopie in /sicherungen + Sicherung zum Mitnehmen)
> 3. 🔄 Design: Post-it-Zettel, Farben zur Orientierung, Plus Jakarta Sans, WUB-Haus-Icon – Feedback offen
> 4. ⬜ Splitwise-Import (CSV aus Splitwise → alle Einträge übernehmen)
> 5. ⬜ Dropbox auf beiden Handys verbinden, eine Woche zu zweit testen
>
> **Ideen für danach:** absolute Standards in der Einkaufsliste hervorheben (z. B. Stern per langem Drücken)

*get it done, together.* Eure Haushalts-App für zwei: gemeinsame Ausgaben (wie Splitwise) und eine Einkaufsliste, die sich eure Standard-Einkäufe merkt.

**Aufbau:** Eine App mit vier Eingängen, die jeweils ein eigenes Icon am Homescreen bekommen:

| Seite | Icon | Öffnet |
|---|---|---|
| `money.html` | 💶 WUB Money | direkt „Neue Ausgabe“ |
| `groceries.html` | 🛒 WUB Groceries | direkt die Einkaufsliste |
| `chores.html` | 🧺 WUB Chores | direkt die Haushaltsaufgaben von heute |
| `index.html` | 🏡 Casa WUB | alles |

Alle drei teilen denselben Code (`app.js`, `app.css`) und dieselben Daten. Die gemeinsamen Daten liegen in eurer Dropbox (eigener App-Ordner). Zusätzlich speichert jedes Handy alles lokal, sodass die App auch offline funktioniert.

---

## Einrichtung (ca. 10 Minuten, einmalig)

### 1. App-Repo anlegen (öffentlich, enthält nur Code)
1. Auf GitHub → **New repository** → Name z. B. `casa-wub` → **Public** → Create.
2. **Add file → Upload files** → den **Inhalt** des entpackten `casa-wub`-Ordners hochladen (alle Dateien **und** den Ordner `icons`). Am besten am Computer, dort kann man alles auf einmal reinziehen. → Commit.
3. **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, Ordner `/ (root)` → Save.
4. Nach ca. 1 Minute läuft die App unter `https://imitosis.github.io/casa-wub/`

> Warum öffentlich? GitHub Pages ist für private Repos nur im Bezahl-Abo verfügbar. Das ist unproblematisch, weil hier nur Code liegt und keine Daten.

### 2. Mit Dropbox verbinden (gemeinsame Daten)
Die Daten liegen in eurer gemeinsamen Dropbox im Ordner **Apps/Casa WUB Haushalt** (Dropbox-App mit App key `pzrv6kmfg2b68vv`, nur App-Ordner, kein Secret).
1. App öffnen → Namen eintragen → **Einstellungen** (Symbol oben rechts) → **Gemeinsam speichern**
2. **„1 · Bei Dropbox anmelden“** → bei Dropbox **„Zulassen“** → Code kopieren → zurück in die App
3. Code einfügen → **„3 · Verbinden“**. Oben rechts steht dann „synchron“.

Auf dem zweiten Handy (oder in jedem weiteren iPhone-Icon) dasselbe – oder im Willkommens-Fenster direkt „Mit Dropbox verbinden“ tippen. Namen und Listen kommen dann automatisch.

### 6. Icons auf den Homescreen legen
Unter **Einstellungen → Die Casa-WUB-Apps** sind alle drei Seiten verlinkt. Jede einzeln öffnen und:
- **iPhone (Safari):** Teilen → „Zum Home-Bildschirm“. ⚠️ Auf dem iPhone hat jedes Icon seinen eigenen Speicher. Darum im neuen Icon beim Start einmal **„Mit Dropbox verbinden“** tippen. Danach ist alles da.
- **Android (Chrome):** ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“. Hier teilen sich alle Icons den Speicher, die Einrichtung ist nur einmal nötig. Bonus: Icon lange drücken → Schnellmenü „Neue Ausgabe“ / „Einkaufsliste“.

---

## Funktionen (v1)

**💶 Ausgaben**
- Betrag, Titel, Kategorie (👶 Kind, 🏠 Allgemein, 🥦 Lebensmittel, 🧴 Drogerie, 💡 Wohnen & Fixkosten, 🎉 Freizeit, 🚗 Mobilität, 📦 Sonstiges)
- Wer hat bezahlt? Für wen war's? (beide 50/50, nur eine Person oder eigene Prozent-Aufteilung)
- Kontostand „X schuldet dir …“ und **Schulden ausgleichen** (auch als Teilbetrag)
- Monatsübersicht mit Balken pro Kategorie und „dein Anteil“
- Filter nach Kategorie, Sortierung nach Datum oder Betrag
- Tippen auf einen Eintrag öffnet ihn zum Bearbeiten oder Löschen

**🛒 Einkauf**
- **„Was haben wir?“**: eure Standardliste nach Ladenbereichen. Antippen, was aus ist.
- **Einkaufsliste**: nur, was fehlt. Abhaken = gekauft (mit Konfetti 🎉). Standard-Sachen gehen zurück in den Vorrat, einmalige Sachen verschwinden.
- Eigene Artikel und Bereiche anlegen, umbenennen und löschen

**⚙️ Sonstiges:** Backup exportieren/importieren, Namen und Emojis anpassen

## Gut zu wissen
- Synchronisiert wird automatisch beim Öffnen, nach jeder Änderung und alle 45 Sekunden.
- Ändert ihr gleichzeitig verschiedene Dinge, bleibt beides erhalten. Beim selben Eintrag gewinnt die neueste Änderung.
- Zusätzlich ab und zu unter Einstellungen → Sicherung exportieren.
- Dropbox hebt ältere Versionen der Datei automatisch auf.

**🧺 Haushalt**
- Eure 74 Aufgaben aus Microsoft To Do sind übernommen, mit Bereich und Wiederholung (aus eurer Erledigt-Historie berechnet). Start ist frisch ab dem ersten Öffnen, ohne alte Termine.
- Putzfrau-Aufgaben: alle 2 Wochen am Freitag, zählen nicht zu euren täglichen Aufgaben
- **Heute / Woche / Alle**, Filter nach Person oder Putzfrau
- Abhaken setzt automatisch den nächsten Termin, nochmal tippen macht es rückgängig
- **Neustart**: alles Liegengebliebene wird ab heute fair auf die nächsten Tage verteilt
- **Fair aufteilen**: offene Aufgaben nach Aufwand pro Woche auf euch zwei verteilen
- Lange drücken: bearbeiten, überspringen, löschen

## Roadmap
- 🍝 Wochen-Essensplan mit „Zutaten auf die Einkaufsliste“

## Ideen (noch nicht umgesetzt)
- ~~Schwedi~~ ✓ erste Version eingebaut (Onboarding, Einladung, Neustart, „Alles erledigt“, leere Listen). Weitere Ideen: Schwedi erklärt neue Funktionen.
- **Schwedi, das Maskottchen:** ein kleines, absichtlich etwas peinliches Haus mit Gesicht, Augen und Armen. Schwedi führt durchs Onboarding, erklärt neue Funktionen und taucht bei Erfolgen auf („Alles erledigt“, Einkauf fertig, Schulden ausgeglichen).
- Eine warme Akzentfarbe, sparsam eingesetzt (+, Fortschritt, Abhaken)
- Eigene Illustrationen für leere Zustände
- Insider-Sprüche, die sich abwechseln

## Später: Umzug auf den eigenen Server
Geplant ist ein gemeinsamer Server zu Hause (Raspberry Pi mit PocketBase) für alle Apps.
Casa WUB ist darauf vorbereitet:
1. **Sicherung:** Einstellungen → Sicherung → „Als Datei“ oder „Als Text kopieren“. Enthält alle Ausgaben, Listen und Aufgaben, aber keine Zugangsdaten.
2. **Datenschicht:** In `app.js` läuft alles Gemeinsame über den Abschnitt `DATENSCHICHT` (`BACKENDS`, aktuell Dropbox). Ein anderes Ziel = nur ein weiteres Backend mit `ready()`, `pull()` und `push()`.
3. **Umzug:** Sicherung exportieren → neue Version mit PocketBase öffnen → Sicherung wiederherstellen → testen → alte Version als Archiv behalten.

Casa WUB nutzt keinen OpenAI-Schlüssel und keine geheimen Schlüssel im Code. Der App key von Dropbox ist öffentlich; der Dropbox-Zugang entsteht erst beim Verbinden und liegt nur auf den Handys.
