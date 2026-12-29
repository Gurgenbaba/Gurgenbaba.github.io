# 3D-Grafik der Games

Quellcode der Grafik von Pfleg los! und Kaff ohne Ende. Handtuchkrieg nutzt dieselbe `glanz.js` in seinem eigenen Projekt.

- `glanz.js`: Bildaufbereitung (Leuchtschein, Kantenschatten, Filmfarben), Umgebungslicht, Material
- `kit.js`: Baukasten für runde Formen
- `pfleg3d.js` wird zu `pfleg-los/3d.js`
- `kaff-glanz.js` wird zu `kaff-ohne-ende/glanz.js`

```bash
npm install three@0.188.0 esbuild
node build.mjs pfleg3d.js ../../pfleg-los/3d.js
npx esbuild kaff-glanz.js --bundle --minify --format=iife --global-name=GLANZ --outfile=../../kaff-ohne-ende/glanz.js
```

Ist ein Gerät zu langsam, schalten die Games selbst Stufe für Stufe herunter. Ohne WebGL zeigt Pfleg los! die gezeichnete 2D-Szene.
