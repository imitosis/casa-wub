# 🏡 Casa WUB

> ## 📍 Breadcrumb – hier weitermachen (Stand 22.12.2026)

**🧪 Usability-Test durch Claude (23.12. 17:00) – als Babsi (iPhone) und Werner (Android, Erststart)**
Behoben: Abhaken ging auf Android nicht (Fokus blendete Kreis aus); ••• oben kleiner; ＋-Chip zentriert.
Vor dem Werner-Test lösen:
1. Namen-Vertauschung: Erststart fragt Namen vor Dropbox → beide Handys „Person 1“ → Namen/Zahler vertauscht. Einstieg umbauen (Dropbox zuerst, dann „Wer bin ich?“).
2. Dropbox-Verbindung (Code kopieren) für Werner zu kompliziert → gemeinsam machen oder Anleitung vereinfachen.
3. Erststart zeigt Artikel aus dem Import (Tiefkühlmais, Küchenreiniger) → leer starten.
Beobachten: Wort antippen öffnet Tastatur statt Abhaken; inaktiver Reiter nur Symbol; Ziehen/@-Tags versteckt; keine Live-Synchronisierung beim gleichzeitigen Einkaufen; „Ausgabe eintragen“ nur 8 s sichtbar.
Kleinigkeiten: Einstellungen in WUB Einkauf enthalten Money-Abschnitt und altes Feld „Kategorien“; Spracheingabe am iPhone ungetestet.

**📍 Breadcrumb – Stand 23.12. 16:46 (Session-Ende)**
Heute: Design stark weiterentwickelt (siehe Einträge 23.12. unten). Aktueller Stand gefällt Babsi grundsätzlich.
Nächstes Mal:
1. **Dropbox-Konto checken** mit Werner (beide Handys, jede Homescreen-App mit Babsis Konto; danach bei dropbox.com abmelden). Einstieg umbauen: erst Dropbox, dann nur „Wer bin ich?“.
2. **Auf dem echten Handy testen:** Ziehen & Ablegen mit dem Finger, Spracheingabe (bleibt das Mikro an?), weiße Statusleiste in der Homescreen-App, schwarzes Feld (Screenshot 16:13) klären.
3. **Offene Frage:** Soll der Hinweis (@Billa Plus) bei Standard-Artikeln nur für diesen Einkauf gelten?
4. Danach: Farben/Schrift Feinschliff, WUB-Money-Icon im neuen Stil, Splitwise-Import.
Nicht vergessen: Aufgabe Claude + Miro.

**Breadcrumb von Babsi (23.12. 11:05) – nächstes Mal in dieser Reihenfolge:**
1. **Dropbox-Konto checken** – beide Handys, jede Homescreen-App mit demselben Konto (Babsis) verbunden? Danach im Browser bei dropbox.com wieder abmelden. Einstieg umbauen: erst Dropbox, dann nur „Wer bin ich?“.
2. **Design**
3. **Farben und Schrift nochmal optimieren**

**Nächstes Mal ZUERST: Synchronisierung mit Werner (23.12.)**
- Problem: Babsi und Werner sehen nicht dieselben Daten.
- Wahrscheinliche Ursache: Die App nutzt einen Dropbox-App-Ordner. Der gehört immer dem Dropbox-Konto, mit dem man sich verbindet – App-Ordner lassen sich nicht zwischen zwei Konten teilen. Gemeinsam geht es nur, wenn beide Handys (jede Homescreen-App einzeln) mit DEMSELBEN Dropbox-Konto verbunden sind.
- Prüfen: Welches Konto ist auf welchem Handy/welcher App verbunden? Steht oben ein Sync-Fehler?
- Verbessern: Einstieg umbauen – zuerst „Mit Dropbox verbinden“, dann kommen die Namen automatisch aus Dropbox, man wählt nur noch „Wer bin ich?“. Namen nur beim allerersten Mal eingeben.
- Langfristig (falls zwei Konten gewünscht): gemeinsamer Ordner mit Vollzugriff oder eigener kleiner Server (siehe unten „Umzug auf den eigenen Server“).

**Nächstes Mal: Wireframe für den Einkaufszettel (Babsi, 22.12. 21:38)**
Ausgangspunkt ist die Version vom 22.12. abends (siehe unten). Dabei beachten / hinterfragen:
- Einmalige Artikel gut ergänzen können
- Typografie genau ausarbeiten, evtl. nochmal andere Schrift
- Mehr Kategorien (Sonstiges, eigene Listen hinzufügen)
- Alle Artikel jeder Liste zeigen – oder Vorschau / ausklappbar?
- Spracheingabe, wenn man gerade etwas anderes macht
- Homescreen-Widget (Android + iPhone) zum direkten Eingeben
- Braucht es wirklich eine extra Einkaufsansicht?
- Abhaken rechts bzw. Zeilen bis ganz rechts (Einhandbedienung), kein Fortschrittsanzeiger

**Gebaut am 22.12. abends als Grundlage:** Zettel einklappbar (zugeklappt: Vorschau „Milch · Brot +3“, Zahl offener Artikel), Haken rechts, ganze Zeile tippbar, keine Extra-Einkaufsansicht mehr (Bildschirm bleibt an, solange etwas offen ist), „＋ Neue Liste“ (eigene Listen mit eigener Farbe, ••• zum Umbenennen/Löschen), blaues 🎤 unten rechts: „Was fehlt?“ – sprechen oder tippen, „Milch, 2 Semmeln und Zahnpasta“ wird aufgeteilt und einsortiert. Wenn ein Zettel komplett abgehakt ist → „Supermarkt erledigt · Ausgabe eintragen“. Kurzbefehl/Widget: groceries.html?add=Milch,Brot fügt direkt hinzu; groceries.html?start=voice öffnet die Eingabe; Android: lange aufs Icon drücken → „Etwas hinzufügen“.

**23.12. umgesetzt (nach Skizze):** Einkaufsliste wie Apple Erinnerungen: Systemschrift, Zettel-Titel in Listenfarbe, Kategorie mit Linie, Artikel 17px, feine Linien über die ganze Zeile, Kreis rechts in 64px breiter Abhak-Zone. Text antippen = direkt bearbeiten (rechts erscheint ⓘ für Details: Menge, Hinweis-Tag, Kategorie). Farbiger Zettel-Kopf wieder da; 🎤 jetzt in jeder Hinzufügen-Zeile (statt groß unten). Abgehakt verschwindet → unten „Rückgängig“ (bei letztem Artikel zusätzlich „Ausgabe“). Keine Anzahl mehr. Tags (z. B. „Billa Plus“) unter dem Artikel.

**23.12. 12:50:** Apotheke als feste Liste (grün, Kreuz-Symbol, Wörter wie Nasenspray/Ibuprofen landen automatisch dort). Drogerie-Symbol: Tropfen frei neben dem Spender. Menü unten jetzt als iOS-Tab-Leiste über die ganze Breite: Einkaufsliste · Standardlisten · „Ich“ (Anfangsbuchstabe als Profilbild → Einstellungen); oben keine leere Zeile mehr; Sync-Fehler erscheint oben nur, wenn es einen gibt.

**23.12. 13:00:** Überschrift wieder oben neben ••• (Systemschrift fett 28px, wie iOS-Großtitel), Menü unten: Einkaufsliste · Standardlisten als schwebende Pille wie bei Craft (Babsi will diese behalten!). Standardlisten: Umschalter Supermarkt | Drogerie oben, eine Seite pro Geschäft, nach links/rechts wischen wechselt.

**23.12. 13:05 – Variante „weiß & klar“ (zum Ausprobieren):** weißer Hintergrund, Zettel mit feiner Kontur + weichem Schatten, Kopf weiß mit dunklem Titel, Farbe nur im runden Symbol (weißes Zeichen auf Listenfarbe). Vorher: graues iOS-Grau + farbige Pastell-Köpfe (Commit 398bca1) – zurück, falls die alte Variante besser war.

**23.12. 16:00 – Designsystem für schwebende Bedienelemente:** Menü unten, ••• oben und Umschalter Supermarkt|Drogerie sind dieselbe Pille (weiß, durchscheinend, gleicher Schatten, 48px hoch + 4px Rand, aktiv = Hellblau).

**23.12. 16:05:** Standardlisten: Umschalter volle Breite + flach (38px), Kartenkopf weg (nicht doppelt), Stift als runde Pille rechts neben dem Umschalter.

**23.12. 16:08:** Ausgewählte Kachel neutral hellgrau statt Pastell (kein „Zuckerl-Stil“). Umschalter + Stift bleiben beim Scrollen oben kleben, Titel scrollt weg.

**Designsystem – Rollen (23.12. 16:10, festgehalten):**
- Navigation = schwebende weiße Pille, aktiv Hellblau (Menü unten, ••• oben)
- Filter/Umschalter = zwei getrennte Chips mit feiner Kontur, aktiv zart in der Listenfarbe getönt mit farbiger Kontur (Supermarkt blau, Drogerie rosa), Stift im Kartenkopf neben dem Titel (Titel bewusst doppelt)
- Aktionen = blaue Knöpfe
- Listenfarben nur in den runden Symbolen und Listen-Chips; Auswahl neutral grau; ＋ bei „Hinzufügen“ grau wie der Text (wie Google Keep); Menge nur fett, nicht farbig

**23.12. 16:15:** „Liste bearbeiten“ jetzt direkt in der Ansicht statt Popup: Stift → Kacheln werden Bearbeiten-Zeilen (Icon antippen = wählen, Name direkt ändern, rotes − nimmt raus), „Neuer Artikel“ klebt oben unter den Chips (immer sichtbar), „Früher dabei“ unten; blaues Häkchen beendet. Zahnpasta-Emoji korrigiert.

**23.12. 16:20:** Artikel verschieben: Text antippen → ⓘ → „Liste“-Chips (Supermarkt/Drogerie/Sonstiges/Apotheke), ein Tipp verschiebt. Drag & Drop bewusst nicht (Konflikt mit Scrollen/Bearbeiten, zugeklappte Zettel).

**23.12. 16:25:** Einkaufsliste: kein ⓘ und kein Popup mehr. Text antippen → Zeile klappt auf (wie Erinnerungen): Listen-Chips zum Verschieben, Menge − n +, Hinweis-Feld, Löschen (mit Rückgängig). Daneben tippen klappt zu.

**23.12. 16:30 – Konzept Babsi:** Text antippen = bearbeiten (links Mengenfeld, Standard 1); Kreis = abhaken; lange drücken = ziehen (Reihenfolge ändern, auf andere Liste schieben, auch auf zugeklappte Zettel; rastet ein). Hinweis/Tag mit @ im Text („Avocado @Billa Plus“). Aufklappende Zeile von 16:25 wieder entfernt. Statusleiste oben weiß.

**23.12. 16:35:** Standardlisten: Suchfeld „Suchen oder hinzufügen“ oben (filtert Kacheln; ohne Treffer „„X“ auf die Einkaufsliste“ als Einmal-Artikel auf den gewählten Zettel; Enter = passender Standard oder neu). Bugfix: Umbenennen eines Standard-Artikels auf der Einkaufsliste ändert den Standard nicht mehr – die neue Fassung kommt als Einmal-Artikel. Zahl auf der Kachel ohne Funktion.

**23.12. 16:38:** Zugeklappte Zettel ohne Artikel-Vorschau. Orientierung: Zettel-Kopf ganz zart in der Listenfarbe (7 %), Rahmen im Hauch der Farbe, Liste selbst weiß.

**23.12. 16:42:** Menge wird aus dem Text erkannt („3 Eier“, „2x Zitronen“, „4 Stk Joghurt“ → 3×/2×/4×; „7Up“ bleibt Name). Beim Bearbeiten nur noch ein Textfeld („3× Eier @Bio“), kein extra Mengenfeld. ＋ verschwindet beim Tippen in „Hinzufügen“.

**23.12. 16:45:** Standardlisten-Kachel als Umschalter: Antippen (Kachel oder ＋) → kleiner dunkler Kreis mit ✓ (22px wie auf der Einkaufsliste, kein Blau), nochmal antippen → wieder runter. Links daneben Zähler − n + (− bei 1 ausgegraut).

**23.12. 16:48:** Neue Standardliste: ＋-Chip neben den Listen-Chips → Name direkt eintippen (kein Popup). Eigene Listen erscheinen in Standardlisten UND Einkaufsliste, mit eigener Farbe und Taschen-Symbol.

**23.12. 16:46:** Standardlisten-Häkchen ausgewählt = zarter Kreis in Listenfarbe mit Häkchen (statt schwarz/blau); − bei Menge 1 ausgegraut (bleibt so); Listen-Chips in einer Zeile, seitlich wischbar.

**23.12. 16:50:** Mikro bleibt an: hört durchgehend zu (ohne Neustart), nach 1,2 s Pause wird das Neue eingetragen; schnell gesprochene bekannte Artikel („Schlagobers Milch“) werden getrennt. Füllwörter (äh, ähm, hm) werden ignoriert. Hinweistext grau. Auf echtem iPhone testen!

**Deploy-Regel:** Bei jeder Änderung `?v=` in groceries.html/money.html UND version.txt auf denselben Zeitstempel setzen – die Apps laden sich dann beim Öffnen selbst neu.

**23.12. 16:55:** Eigene Liste löschen: Standardlisten → Liste wählen → Stift → unten „Liste „X“ löschen“ (zweimal tippen zur Sicherheit). Auf der Einkaufsliste weiterhin über ••• im Zettel-Kopf.

**23.12. 16:58:** Neue Standardliste mit gleichem Namen wie eine bestehende Liste (z. B. „Apotheke“, groß/klein egal) wird mit dieser verknüpft statt doppelt angelegt. Feste Listen (Sonstiges/Apotheke) lassen sich im Bearbeiten-Modus „aus den Standardlisten entfernen“ (bleiben auf der Einkaufsliste); eigene Listen „löschen“.

**02.01. 08:55:** Einkaufsliste: Icon antippen öffnet die Emoji-Auswahl (wie in den Basics); gilt dann überall für diesen Artikel.

**29.12. 21:05:** Bugfix Spracheingabe: Seit das Mikro erst nach Antippen der Zeile erscheint, verschwand es am iPhone schon beim Antippen (Feld verliert Fokus) → Tipp ging ins Leere. Jetzt bleibt das Mikro nach dem Verlassen 0,7 s sichtbar und reagiert direkt auf die Berührung (touchend).

**28.12. 11:25:** Bugfix: Basics-Kachel setzt sich sofort zurück, sobald der Artikel auf der Einkaufsliste abgehakt ist (vorher erst nach 2 h). Erneutes Antippen setzt ihn wieder auf die Liste.

**27.12. 21:55:** Basics-Bearbeiten: (1) Suchfeld bleibt auch im Bearbeiten-Modus (filtert die Zeilen, neuer Begriff → zu den Basics/einmal kaufen; ersetzt das Feld „Neuer Artikel für …“). (2) Jede Zeile hat eine Kategorie-Pille → natives Auswahlmenü mit Supermarkt-Kategorien und anderen Listen; Artikel wandert sofort dorthin (Hinweis unten). Basics-Regal-Entwurf verworfen: bleibt eine einfache Liste.

**27.12. 21:05:** Dunkelmodus: Toast („… erledigt · Rückgängig“) war weiß auf hell → jetzt dunkelgrau mit weißer Schrift, Rückgängig hellblau.

**27.12. 19:05:** Automatisch sortiert (Laufweg/Kategorie, dann Alphabet) nur noch Supermarkt und Drogerie. Sonstiges, Apotheke und eigene Listen (z. B. Packliste) behalten die Reihenfolge, in der etwas dazukam (Neues unten); per langem Drücken + Ziehen umsortierbar. Technisch: `addedAt` wird in save() gesetzt, sobald ein Artikel auf die Liste kommt.

**27.12. 13:55:** Liste teilen: ••• der Liste → „Liste teilen“ öffnet das Teilen-Menü des Handys (WhatsApp, Nachrichten, Notizen, Mail …) mit den offenen Artikeln als Text (☐, Menge, Hinweis, im Supermarkt nach Kategorien). Ohne Teilen-Menü: in die Zwischenablage, notfalls Text zum Kopieren.

**27.12. 09:55:** Dunkelmodus: Rahmen deutlich zurückgenommen (Karten, Kacheln, Suchfeld, Chips, Mengen-Pille, Kreise) – Flächen trennen sich durch Helligkeit statt Linien.

**27.12. 09:50:** Darstellung pro Handy wählbar: ••• → „Darstellung auf diesem Handy: Automatisch / Hell / Dunkel“ (Automatisch folgt dem Handy). Technisch: Dunkel-Regeln hängen an `html.dk`.

**27.12. 09:40: UX-Review umgesetzt (Nielsen)**
- Abgleich sichtbar: oranger Punkt am ••• nur bei Problem (nicht verbunden, kein Internet, Dropbox abgelaufen) + einmaliger Hinweis; „Wieder verbunden“, sobald es klappt; Neuversuch automatisch, wenn Internet zurück ist. Details in Einstellungen („Zuletzt abgeglichen …“).
- Beide Suchfelder gleich: neuer Begriff → „einmal kaufen“ / „zu den Basics“ (Einkaufsliste: „kaufen und zu den Basics“). Einkaufsliste: Liste per Chips „In: Supermarkt · Drogerie …“ wählbar (vorausgewählt = Vermutung). Enter = einmal kaufen (Einkaufsliste) bzw. zu den Basics (Basics).
- Wording überall „erledigt“: Menü „Erledigte unten anzeigen“, „Alle Erledigten wieder offen“, „Erledigte löschen“ (mit Rückgängig).
- Platzhalter beim Antippen von „Hinzufügen“: „z. B. 2 Milch“. Graue Texte dunkler (Kontrast). Hinweis, wenn ein neuer Artikel auch in einer anderen Liste existiert. Listen-Reihenfolge im Menü der Liste („Liste nach oben/unten“, gemeinsam).
- Dunkelmodus (folgt dem Handy): schwarze Seite, Karten #1c1c1e, Listenfarben gedämpft.

**27.12. 09:05:** Eigene Listen, deren Name „Pack“, „Koffer“, „Reise“ oder „Urlaub“ enthält (z. B. „Packliste“), bekommen automatisch ein Koffer-Icon statt der Tasche – überall (Einkaufsliste, Basics-Chips, Menü).

**27.12. 08:50:** Listen-Menü (•••) neu nach UX-Regeln, Wording wie Google Keep: Zeilen mit Icon + Text statt Knöpfen; Schalter „Markierte Elemente nach unten verschieben“ wirkt sofort; „Markierung aller Elemente aufheben“ und „Markierte Elemente löschen“ nur, wenn etwas markiert ist; bei eigenen Listen nach Trennlinie „Liste umbenennen“ und rot „Liste löschen“ (zweimal tippen).

**27.12. 08:40:** Jede Liste hat im Kopf ein •••-Menü (auch Supermarkt/Drogerie/…): „Abgehakte Artikel: Ausblenden / Unten anzeigen“ (pro Liste, auf diesem Handy gespeichert). „Unten anzeigen“: erledigte Artikel durchgestrichen unter „Erledigt · n“, Kreis antippen = wieder offen; nach 2 h verschwinden sie wie bisher. Eigene Listen: im selben Menü umbenennen/löschen.

**27.12. 08:20:** Icons: eigenes Wörterbuch auf ~500 Begriffe erweitert (österreichische Wörter wie Kren, Liptauer, Germ, Vogerlsalat) + offizielle deutsche Unicode-Emoji-Stichwörter (CLDR) als zweite Stufe – alles fest in der App, keine KI. Ohne passendes Emoji: Listen-Icon in Blassgrau (überall: Einkaufsliste, Basics, Vorschläge). Menü: iPhone-Nachfedern der Seite abgeschaltet (overscroll-behavior), damit das schwebende Menü beim Scrollen nicht mitwandert.

**27.12. 08:10:** Basics: lange auf eine Kachel drücken = Bearbeiten genau an dieser Stelle (Seite springt nicht, Artikel blinkt kurz hellblau). Im Bearbeiten-Modus schwebt unten links ein blauer „Fertig“-Knopf. Auch Stift oben behält jetzt die Scroll-Position.

**26.12. 21:45:** (1) Icons treffsicherer: Hauptwort hinten zählt („Ingwer-Zitrone-Tee“ = 🍵, „Eisbergsalat“ = 🥬), längster Treffer gewinnt, Mehrzahl wird erkannt; kein Kategorie-Ersatz-Icon mehr (lieber leer als falsch); Liste deutlich erweitert. Eigenes Icon jederzeit in Basics → Stift → Icon antippen. (2) Basics-Suche: neuer Begriff → „„X“ zu den Basics · Liste“ oder „„X“ nur einmal kaufen“; landet in der gewählten Liste.

**26.12. 19:15:** Einkaufsliste zeigt jetzt das Emoji-Icon vor jedem Artikel (wie in den Basics, gleiche Zuordnung). „Eier“ bekommt 🥚.

**25.12. 11:55:** Schrift pro Handy: ••• → „Ihr zwei“ → „Schrift auf diesem Handy: Standard / Verspielt“. Verspielt = Mali (frei, OFL, Datei in fonts/, nur Latein-Zeichen inkl. Umlaute), ähnlich wie Samsung „Choco cooky“ (die selbst nicht einbaubar ist). Gespeichert in conf (lokal, wird nicht synchronisiert) → für Werner einstellen.

**23.12. 22:25:** Navigation (Menü-Pille + •••) leicht grau getönt (`--nav-bg`), aktiver Knopf = weißes Feld (Apple-Umschalter); Hellblau nur noch für Filter-Chips. Radien konzentrisch (30/26). Menü-Label „Listen“ statt „Einkaufsliste“ (Seitentitel bleibt „Einkaufsliste“).

**23.12. 22:20:** Umbenannt: „Standardlisten“ heißen jetzt **Basics** (Titel, Menü, Texte, Wisch-Pille „＋ Basics“). Menü-Pille Variante B wie Gurkerl: Icon + kleiner Text darunter, rechts unten. Icons: Einkaufsliste = Zettel (wie vorher), Basics = Korb. (Im Code heißt der Tab weiter `liste`.)

**23.12. 22:05:** Einhandbedienung: Menü-Pille im bisherigen Design, aber rechts unten statt links (volle Breite verworfen).

**23.12. 21:10:** Zugeklappte Liste zeigt wieder die Vorschau (bis 4 Artikel + Anzahl, sonst „Nichts offen“) statt des Punkts.

**23.12. 21:05:** REGEL: Die Liste bestimmt der User. Eintippen/Sprechen in „Hinzufügen“ einer Liste landet immer in genau dieser Liste (gleichnamiger Artikel wird nur wiederverwendet, wenn er in derselben Liste ist; sonst neu). Vorschläge in der Zeile nur aus dieser Liste. Gilt auch für „Neuer Artikel“ in den Standardlisten (stiehlt nicht mehr aus anderen Listen). Nur das Suchfeld oben sortiert automatisch ein und zeigt die Liste vorher an.

**23.12. 21:00:** (1) Einmal-Artikel in Standardliste übernehmen: nach links wischen → blaue Pille „＋ Standard“ (neben „Löschen“), mit Rückgängig. Beim Wischen verschwindet der Abhak-Kreis, damit das Wort lesbar bleibt. (2) „Jedes dritte Enter speichert nicht“: Enter wird jetzt direkt am Feld abgefangen (nicht nur übers Formular), mit Wartezeit bei iOS-Wortvorschlag. Außerdem Hinweis, wenn der Artikel woanders landet („Brot → Supermarkt“) oder schon drauf ist – vermutete Hauptursache: Artikel landete in einer anderen bzw. zugeklappten Liste. Am iPhone prüfen!

**23.12. 20:50:** Zugeklappte Liste zeigt einen kleinen Punkt in Listenfarbe neben dem Namen, wenn etwas offen draufsteht (keine Zahl).

**23.12. 20:45:** „Hinzufügen“ speichert jetzt auch beim Verlassen der Zeile (Fertig / woanders hintippen), nicht nur mit Enter.

**23.12. 20:35:** Mikrofon in „Hinzufügen“ erscheint erst nach dem Antippen der Zeile (bleibt sichtbar, solange es zuhört).

**23.12. 17:30:** Nach links wischen auf der Einkaufsliste (rote Pille „Löschen“ wie Erinnerungen; Wort bleibt lesbar, Zeile wird von rechts schmäler): zeigt die Pille „Löschen“, gelöscht wird nur durch Tippen darauf (kein Löschen durch weites Wischen); mit Rückgängig. Bitte am iPhone testen.

**23.12. 17:25:** ＋-Chip: Icon absolut zentriert (war auf dem iPhone leicht verschoben). Bitte am iPhone prüfen. Session-Ende.

**23.12. 17:20:** Entfernen auf der Einkaufsliste: Tippen auf den Text, dann × rechts (wie Google Keep), oder Text leeren + Enter. Toast „X entfernt · Rückgängig“. Einmal-Artikel werden gelöscht, Standards nur von der Liste genommen.

**23.12. 17:15:** Revision abgeschlossen. Gleichzeitig einkaufen: Auf der Einkaufsliste wird alle 10 s abgeglichen, sonst alle 45 s. Kein Neuzeichnen während Abhaken oder Ziehen. Einstellungen im Einkauf ohne Money-Teil und ohne Feld „Kategorien“. Entschieden: Der neue Nutzer startet mit der gemeinsamen Liste, nicht leer. Keine Accounts nötig, weil nur wir zwei die App nutzen. Ausgaben bleiben vorerst unberührt.

**23.12. 17:05:** Einkaufsliste: „Suchen oder hinzufügen“ oben (klebt beim Scrollen). Vorschläge aus allen Standardlisten mit Listen-Etikett; sonst „„X“ hinzufügen“ mit automatisch erkanntem Zettel; „2 Milch“ = Menge 2; Enter = passender Standard oder neu.

**Morgen auch: kleine Analyse & Recherche (Babsi, 22.12. 22:30):** Am Handy wird oft viel kleinere Schrift genutzt, und Icons sind teils echt klein – trotzdem gut klickbar. Wie machen das gute Apps (Schriftgrößen, Icon-Größen vs. Tippfläche)? Ergebnis in die Typografie des Einkaufszettel-Wireframes einfließen lassen.

**Danach: Design testen.**
- **Sortiment nach Wireframe (22.12. abends) gebaut – testen:** Wochen-Standardliste wie Gurkerl, nur Supermarkt + Drogerie. Kachel = Icon (Emoji) + Name + ＋; auf dem Zettel Anzahl am Icon, links Mülleimer (bei 1) bzw. − (ab 2). Stift im Kopf = „Liste bearbeiten“ (Artikel raus, neue rein). Besonderes kommt per Hand auf die Einkaufsliste.
- Name jetzt „Standardlisten“. Liste bearbeiten: Namen direkt antippen, Icon antippen = Auswahl, nach Kategorie sortiert, unten eingeklappt „Früher dabei“ (aus der Liste genommene Standards, ＋ holt zurück). Vorschläge beim Tippen: in Liste bearbeiten aus „Früher dabei“, auf dem Einkaufszettel aus den Standards. Offen: Standardliste ausmisten auf das wirklich Wöchentliche.
- Einkauf im Alltag ausprobieren und notieren:
- Braucht es irgendwo Trennlinien?
- Muss etwas anders sortiert werden?
- Was stört beim Abhaken oder im Einkaufsmodus?

**Nicht vergessen (Babsi, vorgemerkt 22.12.):** Herausfinden, wie Claude und Miro gut zusammenarbeiten – welche Verbindungen sinnvoll sind und in welcher Form die Ergebnisse aus Miro an Claude übergeben werden. → *Beim nächsten Gespräch daran erinnern!*

**Stand 22.12.:**
- Zwei getrennte Apps: WUB Einkauf (groceries.html) und WUB Money (money.html), Startseite index.html zum Installieren
- Einkauf: Liste (antippen, Menge [−] n [+]), „＋“ für neue Artikel (automatisch Supermarkt/Drogerie/Sonstiges, Laufweg-Sortierung), Zettel pro Geschäft, Einkaufsmodus ohne Menüs, „Supermarkt erledigt“ → Ausgabe eintragen
- Design nach Vorbild Craft: Systemschrift, Blau #3b82f6 für Aktionen, eckige Kästchen, schwebende Leisten, Popups mit abgedunkeltem Hintergrund. Geschäfte: Supermarkt grün, Drogerie rosé, Sonstiges violett (17:07 geändert). Kein roter Zähler mehr am Zettel.

**22.12. Design-Review umgesetzt:** Namen „Einkauf“ (was wir kaufen) und „Sortiment“ (unsere Auswahl). Sync-Anzeige, Artikelzahl und „Einkaufen starten“ entfernt – oben nur noch •••. Schrift Plus Jakarta Sans, Seitentitel in Fraunces (Zettel-Titel wieder serifenlos); Artikel-Schrift Figtree (kompakter als Plus Jakarta Sans); Zeilen ohne Linien, nicht eingerückt. Jedes Geschäft ist eine weiße Karte mit Überschrift innen; Farbe nur am Symbol (Wagen orange, Seifenspender blau, Paket grün). Gruppen nur im Supermarkt, mit Trennlinie. Tipp auf Überschrift oder freie Fläche → Ladenansicht (nur dieses Geschäft, große Zeilen, Fortschrittsbalken, Bildschirm bleibt an, unten „Einkauf abschließen“). Designsystem: Raster 16px, alle Buttons 48px hoch.

**22.12. abends:** „Einkaufsliste“ (zum Abhaken) und „Sortiment“ (Auswahl). Schrift kleiner und kräftiger (15.5/500, wie Google Keep), Artikel im Supermarkt unter ihrer Gruppe eingerückt, feine Linien zwischen den Zeilen (zum Ausprobieren). Karten mit farbigem Kopf und Schatten in Geschäftsfarbe. ＋ jetzt blau. Sortiment als Kacheln (2 Spalten) mit Sprungleiste zu den Geschäften; lange drücken = Menge, Name, Kategorie.

**22.12. 17:15:** Kein „Einkauf abschließen“-Button mehr: Abgehaktes verschwindet beim Verlassen der Ladenansicht (mit Hinweis „Ausgabe eintragen“) bzw. automatisch nach 2 Stunden. Öffnen-Symbol (↗↙) statt Pfeil. Überschriften gleich groß wie Artikel. Sortiment wieder als Liste pro Kategorie (eine Kachel pro Zeile, Menge direkt an der Kachel). Aktiv/abgehakt in Geschäftsfarbe statt Blau, Schatten neutral.

**22.12. 17:25:** Gesicherter Stand davor: Branch `design-v1-2212` (zum Zurückgehen). Danach: alle drei Zettel bleiben sichtbar (auch leer), „＋ Hinzufügen“ direkt auf jedem Zettel (Einkaufsliste: Einmal-Artikel; Sortiment: neuer Standard), allgemeines ＋ weg. Überschriften ohne Farbe, nicht mehr eingerückt. Kleinere Kästchen (18px), Text näher dran, durchgezogene Linien wie liniertes Papier. Supermarkt = Blau.

**App-Icon WUB Einkauf (23.12.):** violetter Einkaufswagen mit Verlauf und weichem violetten Schatten auf weißem Verlauf (icons/groceries.svg). Schriftfarbe jetzt weiches Anthrazit-Navy #2a2c3b statt Schwarz. Hintergrund iOS-Systemgrau #f2f2f7 (wie Erinnerungen), fast keine Schatten, kein großer Seitentitel mehr, Zettel-Titel 16px.

**Danach:** „Bereit für Werner“ festlegen · Dropbox auf beiden Handys · Splitwise-CSV importieren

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
