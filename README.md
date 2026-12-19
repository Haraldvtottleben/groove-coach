# groove-coach
Groove-Coach: Zählhilfe für Gitarre. Eine Stimme zählt Zählzeiten und Teilschläge mit, ein Laufband zeigt die kommenden Anschläge, das Mikrofon misst dein Timing (nur Zeitpunkte, keine Aufnahme).

- Seite: `index.html` (wird mit `python3 build.py` aus `src/coach.src.html` und `src/voice.js` gebaut)
- Stimme: Piper-Modell Thorsten (CC0), als Base64 in `src/voice.js`
- Test: `node test/pruefen.js http://localhost:8000/index.html` (Playwright, erfundene Signale; Server: `python3 -m http.server 8000`)
- Mikrofon braucht https oder localhost. Mit Kopfhörern üben.
- Stand 19.12.2026: Erkennung nur mit erfundenen Signalen geprüft, nicht mit echter Gitarre.
