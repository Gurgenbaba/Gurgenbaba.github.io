# BRUTRAX-Server

Rechnet die Online-Runden von [BRUTRAX](https://gurgenbaba.github.io/brutrax/) und liefert das Spiel aus.

1. Ordner anlegen, darin `git clone https://github.com/Gurgenbaba/Gurgenbaba.github.io.git seite`
2. Im selben Ordner `npm install three@0.170.0 ws@8`
3. `node seite/brutrax-server/server.mjs 4313`, dann http://localhost:4313 öffnen

Der Server hört nur auf dem eigenen Rechner. Nach außen geht es über einen Tunnel (TCP auf 127.0.0.1:4313).
