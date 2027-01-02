# BRUTRAX-Server

Rechnet die Online-Runden von [BRUTRAX](https://gurgenbaba.github.io/brutrax/). Die Spieler verbinden sich per WebRTC (verschlüsselt) über einen einzigen UDP-Port.

1. Ordner anlegen, darin `git clone https://github.com/Gurgenbaba/Gurgenbaba.github.io.git seite`
2. Im selben Ordner `npm install three@0.170.0 node-datachannel@0.33.7`
3. Ausweis erzeugen: Ordner `zert` anlegen, dann
   `openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 3650 -subj "/CN=brutrax" -keyout zert/k.pem -out zert/c.pem`
4. `node seite/brutrax-server/server.mjs 4313`

Der Server hört nur auf 127.0.0.1. Nach außen geht es über einen UDP-Tunnel auf 127.0.0.1:4313. Adresse, Port und der beim Start angezeigte Ausweis gehören in `brutrax/online.json`. `zert/k.pem` ist geheim und gehört nie ins Repo.
