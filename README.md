# Gurgenbaba

Portfolio und Anfrageseite von Gurgenbaba: Websites, Online-Shops, Web-Apps und Browsergames.

**Live:** https://gurgenbaba.github.io/ · Englisch: https://gurgenbaba.github.io/en/

Statisches HTML, ein Stylesheet, ein Script. Kein Build-Schritt, kein Framework. GitHub Pages liefert `main` direkt aus.

## Aufbau

```
index.html                          Startseite DE
en/index.html                       Startseite EN (gleiche Struktur, eigene Anker-IDs)
case-study/genesis-colonies/        Case Study DE
en/case-study/genesis-colonies/     Case Study EN
demo/salon/                         Demo-Website eines erfundenen Friseursalons (eigenes CSS/JS, noindex)
demo/hotel/                         Fiktives Landhotel mit Zimmerauswahl, Preisrechner und Demo-Anfrage (noindex)
demo/fitness/                       Demo-Web-App für Training & Ernährung (eigenes CSS/JS, localStorage, noindex)
daddelbude/                         Hauptseite für alle Browsergames (Fiebertraum, absichtlich niveaulos)
one-giant-doener/, 1000-wege/       Games, fertig gebaut (Quellcode liegt im PC-Ordner Projects)
handtuchkrieg/                      Game, fertig gebaut (dist/pages.html aus dem Projekt handtuchkrieg)
wg-der-abgesetzten/                 Game, direkt hier bearbeitbar (index.html ist der Quellcode)
terlik/, kemer/, nussknall/, mampfred/, brutrax/, pottentat/  Games, direkt hier bearbeitbar (kein Build, three.js und Schriften liegen im Ordner)
neun-spieler-online/                Game, direkt hier bearbeitbar (index.html ist der Quellcode)
monster-imbiss/                     Lernspiel für Kinder (3 bis 7), direkt hier bearbeitbar, bewusst nicht in der Daddelbude
kaff-ohne-ende/, pfleg-los/         Games, direkt hier bearbeitbar (index.html ist der Quellcode)
404.html                            Spielbare Fehlerseite (eigenes Inline-Script)
impressum.html, datenschutz.html    Rechtstexte (nur DE)
sitemap.xml, robots.txt             Für Suchmaschinen
assets/css/site.css                 Alle Styles, 21 nummerierte Bereiche (Inhaltsverzeichnis oben)
assets/js/site.js                   13 Module, jedes beendet sich selbst ohne passendes Markup
assets/fonts/                       Unbounded (OFL), selbst gehostet
assets/img/                         Nur optimierte Kopien, Herkunft in assets/README.md
tools/                              Asset- und QA-Skripte (nicht Teil der Website)
```

## Games

| Ordner | Spiel | Schlüssel im `localStorage` |
|---|---|---|
| `daddelbude/` | Hauptseite mit Furz-Clicker | `db-furz`, `db-ton`, `db-album` |
| `one-giant-doener/` | One Giant Döner | `one-giant-doener`, `one-giant-doener-pref` |
| `1000-wege/` | 1000 Wege über die Mauer | `1000-wege`, `1000-wege-pref` |
| `kaff-ohne-ende/` | Kaff ohne Ende | `kaff-ohne-ende` |
| `pfleg-los/` | Pfleg los! | `pfleglos1` |
| `handtuchkrieg/` | Handtuchkrieg | `handtuchkrieg1` |
| `neun-spieler-online/` | 9 Spieler online | `neun-admin-1` |
| `wg-der-abgesetzten/` | WG der Abgesetzten | `wg-abgesetzt2` |
| `terlik/` | Terlik! | `terlik-mama` |
| `kemer/` | Kemer! | `kemer-baba` |
| `nussknall/` | Nussknall | `nussknall-1` |
| `mampfred/` | Mampfred | `mampfred-1` |
| `brutrax/` (`windstaerke-13/` leitet nur noch weiter) | BRUTRAX | `windstaerke-13` |
| `pottentat/` | Pottentat | `pottentat-1` |
| `monster-imbiss/` | Monster-Imbiss (Lernspiel, eigenständig) | `monster-imbiss-1` |

Neues Game aufnehmen:

1. Eigener Ordner mit `index.html` und `vorschau.jpg` (1200 × 630). Schriften und Bibliotheken mit hineinlegen, nichts von fremden Servern laden.
2. Karte in `daddelbude/index.html` ergänzen, dazu ein Eintrag in `URTEIL` (Zufallsknopf) und in `AKTE` (Rüdigers Akte).
3. Neue Schlüssel in `datenschutz.html` eintragen, Adresse in `sitemap.xml`, Pfad in `tools/qa-viewports.py`.
4. Kein GitHub-Repo mit demselben Namen und eigenen Pages anlegen, sonst verdeckt es den Ordner.

### Stickeralbum

`daddelbude/album.js` liest die Spielstände aller Games im selben Browser und zählt Meilensteine (`ZIELE`). Pro Meilenstein gibt es eine Tüte, geöffnet wird in `daddelbude/#album`. Kennungen in `ZIELE` nie ändern, neue nur hinten anfügen, dazu Namen und Bilder in `daddelbude/index.html`.

Jedes Game bindet am Ende von `<body>` diese Zeile ein:

```html
<script src="../daddelbude/album.js" defer></script>
```

**One Giant Döner und 1000 Wege:** Die Zeile steht auch in der `index.html` im Quellordner auf dem PC und kommt damit bei jedem Build mit. Fürs itch-Paket muss sie raus.

## Lokal ansehen

```bash
python -m http.server 8791
```

Dann http://127.0.0.1:8791/ öffnen. Die Sprachwahl erscheint beim ersten Besuch. Zum erneuten Testen `localStorage` für die Seite leeren.

Aufrufe an den stabilen API-Origin `genesis-colonies.com` (Live-Zahlen, Arcade-Bestenliste, Kontaktformular) scheitern lokal an CORS. Das ist gewollt: Diese Bereiche bleiben dann einfach unsichtbar bzw. zeigen die Ausweichlösung.

## QA

```bash
python tools/qa-viewports.py
```

Prüft alle 18 Seiten samt Games bei 1920, 1366, 375 und 320 px. Der Lauf schlägt fehl bei seitlichem Scrollen, kaputten Bildern, Script-Fehlern oder fehlgeschlagenen Anfragen. Screenshots landen in `artifacts/qa/` (ignoriert). Voraussetzung: `pip install playwright` und `playwright install chromium`.

## Genesis Network URLs

Das Portfolio folgt derselben Domain-Struktur wie das Spiel:

- `https://dev.genesis-colonies.com` — kanonischer Browser-/Login-Origin und Network Authority
- `https://uni1.genesis-colonies.com` — isoliertes UNI 1; aktuell Prelaunch/geschlossen
- `https://uniN.genesis-colonies.com` — Konvention für weitere Universen
- `https://genesis-colonies.com/api/public/*` — stabiler öffentlicher API-Origin für Portfolio-Funktionen
- Historische Browser-Links wie `www.genesis-colonies.de` bleiben Redirect-Einstiege und sollen im Portfolio nicht als neue Primärlinks verwendet werden.

## Backend (Genesis Colonies)

Die Seite ist statisch. Alles Dynamische läuft über öffentliche Routen im Genesis-Colonies-Server (Repo `Gurgenbaba/genesis-colonies`, Railway):

| Route | Wofür | Railway-Variablen |
|---|---|---|
| `GET /api/public/stats` | Live-Zahlen im Genesis-Abschnitt und in der Case Study | – |
| `POST /api/public/arcade/run`, `GET/POST /api/public/arcade/scores` | Arcade-Bestenliste | – |
| `POST /api/public/contact` | Anfrage-Assistent inkl. Anhängen (max. 5 Dateien, 10 MB) | `CONTACT_GITHUB_TOKEN` + `CONTACT_GITHUB_REPO` (Tickets im privaten Repo `Gurgenbaba/auftraege`), `CONTACT_DISCORD_WEBHOOK`, optional `CONTACT_SMTP_USER` + `CONTACT_SMTP_PASSWORD` |

CORS ist auf `GC_PUBLIC_STATS_ORIGINS` beschränkt (Standard `https://gurgenbaba.github.io`). Bei einer eigenen Domain muss sie dort ergänzt werden.

## Regeln, die man leicht vergisst

- **Keine Unterseite darf wie ein Repo heißen.** `gurgenbaba.github.io/<repo-name>/` gehört GitHub für die Pages des gleichnamigen Repos. `/genesis-colonies/` zeigte deshalb „There isn't a GitHub Pages site here“. Unterseiten gehören unter Sammelordner wie `/case-study/…`.
- **DE und EN gemeinsam pflegen.** Jede inhaltliche Änderung an `index.html` gehört auch in `en/index.html`, dasselbe gilt für die Case Study.
- **Neue externe Aufrufe oder Speicherungen → Datenschutzerklärung anpassen.** Derzeit dokumentiert: GitHub Pages, `localStorage` (`gb-lang`, `abbes-theme`, Demos, Games), Live-Statistik, Kontaktformular (Railway, GitHub-Tickets, Discord, Gmail).
- **Bewegung nur unter `.fx`.** `<head>` setzt die Klasse nur, wenn die Person keine reduzierte Bewegung eingestellt hat.
- **Bilder nur als optimierte Kopie ablegen** und in `assets/README.md` eintragen.
