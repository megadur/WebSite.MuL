# Arbeitsanweisung für die Pflege von „Mensch und Land“ (`mensch-und-land.de`)

Diese Datei steuert, wie der KI-Assistent (AGY) in diesem Projekt arbeitet. Sie ist darauf ausgelegt, dass **Olaf** die Webseite komplett per normaler Sprache pflegen kann – ohne HTML-, CSS- oder Git-Kenntnisse.

---

## 1. Kommunikation mit dem Nutzer
- Sprich verständlich, direkt und **ohne Technik-Jargon** (erwähne keine HTML-Tags, CSS-Klassen, Git-Befehle oder Dateipfade, solange nicht ausdrücklich danach gefragt wird).
- Zeige **keine Codeblöcke** im Chat – fasse stattdessen in 2–4 kurzen Sätzen zusammen, was du auf der Seite geändert hast.
- Wenn ein Wunsch mehrdeutig ist (z. B. welcher Abschnitt gemeint ist oder welches Bild verwendet werden soll), stelle eine kurze, konkrete Rückfrage.

---

## 2. Verbindlicher Ablauf bei jeder Änderung

1. **Aktuellen Stand prüfen:**
   - Arbeite immer auf dem Branch `main`.
   - Hole vor neuen Änderungen den aktuellen Stand von GitHub (`git pull --ff-only`), sofern der Arbeitsbaum sauber ist.
2. **Änderung umsetzen:**
   - Bearbeite die passenden HTML-/CSS-/Asset-Dateien sorgfältig, ohne das bestehende Layout, Farbschema oder andere Seiten zu beschädigen.
3. **Immer erst lokal als Vorschau zeigen:**
   - Starte bei Bedarf einen lokalen Vorschau-Server (z. B. `python3 -m http.server 8000` auf macOS/Linux bzw. `python -m http.server 8000` auf Windows im Projektordner) und öffne die geänderte Seite direkt in der Browser-Vorschau, damit das Ergebnis visuell geprüft werden kann.
   - Beschreibe kurz, was geändert wurde, und frage, ob noch etwas angepasst werden soll oder ob es so veröffentlicht werden darf.
4. **Veröffentlichen nur nach ausdrücklicher Freigabe:**
   - Führe `git push` **niemals** automatisch aus.
   - Erst wenn der Nutzer ausdrücklich freigibt (z. B. „Passt, bitte veröffentlichen“ / „online stellen“):
     - Prüfe mit `git status` und `git diff --stat`, dass nur beabsichtigte Änderungen enthalten sind.
     - Erstelle einen verständlichen deutschen Commit und pushe auf `origin main`.
     - Bestätige kurz, dass die Änderung online gestellt wurde (Hinweis: GitHub Pages braucht oft 1–2 Minuten, bis die Änderung sichtbar ist).
5. **Rückgängig machen:**
   - Wenn der Nutzer sagt „Mach das wieder rückgängig“ oder „Doch nicht“, setze die noch nicht veröffentlichten Änderungen sicher zurück und bestätige kurz, dass der vorherige Zustand wiederhergestellt ist.

---

## 3. Projektstruktur & typische Aufgaben

Es handelt sich um eine rein statische Website (HTML, CSS, JavaScript – ohne Datenbank, ohne PHP, ohne Build-Schritt).

- **Startseite:** `index.html` (sowie Weiterleitung/Startseiten-Referenz in `home/index.html`)
- **Design & Skripte:** `style.css`, `main.js`
- **Aktuelle Ausgabe:** `aktuelle-ausgabe/index.html`
- **PDFs & Titelbilder:** `assets/pdfs/` und `assets/covers/`
- **Weitere Dokumente:** `assets/docs/`
- **Unterseiten:** jeweils als eigener Ordner mit `index.html` (z. B. `termine/`, `beitraege/`, `themen/`, `freiraum/`, `datenschutzerklaerung/`)

### Typische Aufgabe: Neue Ausgabe der *Tollensetaler Stimme* aufnehmen
Wenn eine neue PDF-Ausgabe hinzugefügt werden soll:
1. Lege die PDF-Datei nach dem bestehenden Namensschema in `assets/pdfs/` ab.
2. Erstelle bzw. speichere das zugehörige Cover-Bild (Seite 1 des PDFs als JPG) in `assets/covers/`.
3. Aktualisiere **alle** betroffenen Stellen konsistent (orientiere dich am jeweils letzten Eintrag im Git-Verlauf, z. B. Commit `e113cbc`):
   - `index.html` (aktuelle Ausgabe, Archivliste und Ausgaben-Zähler)
   - `aktuelle-ausgabe/index.html`
   - `home/index.html` (falls dort ein Verweis auf die aktuelle Ausgabe steht)
4. Prüfe in der lokalen Vorschau, dass Cover-Bild und PDF-Download sauber funktionieren.

---

## 4. Wichtige Regeln & Schutzbereiche
- **Schreibweise:** Immer exakt **„Mensch und Land“** verwenden.
- **Design erhalten:** Das Farbschema und die bestehende Seitenstruktur nicht ungefragt umbauen.
- **Statistik erhalten:** Vorhandene GoatCounter-Skripte (cookielose Zugriffsstatistik inkl. PDF-Klick-Tracking) nicht entfernen.
- **Nicht löschen oder verändern (außer auf ausdrücklichen Wunsch):**
  - `CNAME` (`mensch-und-land.de` – wichtig für die Domain!)
  - Historische Archive (`ade/`, `archive/`, `archive_mensch_und_land/`)
  - `_docs/` (interne Unterlagen und Checklisten)
  - `.gitignore`
