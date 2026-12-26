# Hero Line Wars RoC v5.5 – Guide & Team-Generator

Statische Web-App für **Warcraft III: Hero Line Wars RoC v5.5** (optimiert für Hostinger Git Auto-Deploy).

## Inhalte
- **Helden:** Alle 40 regulären Helden mit Spielstil, Schwierigkeitsstufe (4 Stufen), 2×2-Tavernenposition, Stärkenprofil, Fähigkeiten (CD/Mana) und Early/Mid/Endgame-Item-Builds.
- **Teams:** Zufalls-Team-Generator (`1v1`, `2–5` Spieler, Schwierigkeitsstufen, Fixieren/Neu-Würfeln) + 16 stufenreine Synergie-Vorschläge.
- **Items:** Alle 30 Shop-Items mit Original-Icons und 3-Shop-Übersicht.
- **Regeln & Befehle:** 60-Sekunden-Guide, WC3-Kontrollgruppen-Bindings (`Strg + 1..6`), Creep-Timing und Chatbefehle.

## Struktur
```text
├── index.html          # Einstiegspunkt mit automatischem Cache-Busting (?v=...)
├── css/style.css       # Stylesheet (Option A: Hauptmenü-Gold)
├── fonts/              # Selbstgehostete WOFF2-Fonts (Cinzel & Inter)
├── js/data.js          # Helden-, Item- & Team-Daten
├── js/app.js           # UI-, Filter- & Generator-Logik
├── images/
│   ├── heroes/         # 40 Helden-Icons (64x64 PNG)
│   └── items/          # 30 Item-Icons (64x64 PNG)
└── .htaccess           # HTTPS-Redirect, Gzip & Caching für Hostinger/LiteSpeed
```
