// Online spielen: Verbindung zum Server, Räume und Lobby
import { el } from './buch.js';
import { KARTEN } from './karte.js';
import { FAHR, WAFFE, SCHWER } from './regeln.js';
import { NETZ } from './netz.js';
const MOD = { team: 'Team-Schlacht', ero: 'Eroberung', ffa: 'Jeder gegen jeden', auge: 'Kessel', jagd: 'Brutrax-Jagd' };
// Verschlüsselte Leitung zum Spielserver: WebRTC ohne Vermittler. Der Server erkennt neue Gäste am Namen in der ersten Anfrage
class Leitung {
  constructor({ ip, port, fp }) { this.readyState = 0; this.auf({ ip, port, fp }).catch(() => this.close()); setTimeout(() => this.readyState || this.close(), 9000); }
  async auf({ ip, port, fp }) {
    const u = 'brx' + [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, 0)).join(''), pc = this.pc = new RTCPeerConnection(), c = this.c = pc.createDataChannel('', { negotiated: true, id: 0 }); pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) this.close(); };
    c.onopen = () => { if (this.readyState === 3) return; this.readyState = 1; this.onopen?.(); }; c.onclose = () => this.close(); c.onmessage = m => this.onmessage?.(m); const o = await pc.createOffer(); await pc.setLocalDescription({ type: 'offer', sdp: o.sdp.replace(/a=ice-ufrag:.*\r\n/g, `a=ice-ufrag:${u}\r\n`).replace(/a=ice-pwd:.*\r\n/g, `a=ice-pwd:${u}\r\n`) });
    await pc.setRemoteDescription({ type: 'answer', sdp: ['v=0', `o=- 0 0 IN IP4 ${ip}`, 's=-', 't=0 0', 'a=ice-lite', `m=application ${port} UDP/DTLS/SCTP webrtc-datachannel`, `c=IN IP4 ${ip}`, 'a=mid:0', 'a=ice-options:ice2', `a=ice-ufrag:${u}`, `a=ice-pwd:${u}`, `a=fingerprint:sha-256 ${fp}`, 'a=setup:passive', 'a=sctp-port:5000', 'a=max-message-size:262144', `a=candidate:1 1 UDP 1 ${ip} ${port} typ host`, 'a=end-of-candidates', ''].join('\r\n') });
  }
  send(t) { if (this.readyState === 1 && this.c.readyState === 'open') this.c.send(t); } close() { if (this.readyState === 3) return; this.readyState = 3; try { this.pc?.close(); } catch { } this.onclose?.(); }
}
export function onlineBauen({ S, merk, meiner, beginne, paket, tausch, namen, weg, neu, ton }) {
  const lokal = location.hash.match(/^#(?:test)?lokal=([\dA-F:]{95})$/); let ws = null, raum = null, liste = [], satz = '', ping = 0, ver = 0, wunsch = new URLSearchParams(location.search).get('raum'), tH = 0;
  const schick = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); }, hallo = () => { const m = meiner(); schick({ a: 'hallo', v: NETZ, name: S.name || 'Soldat', wagen: { ...m, teile: m.teile.map(({ i, an, p, q, s }) => ({ i, an, p, q, s })) } }); };
  function an() {
    if (ver) return; ver = 1; satz = ''; (lokal ? Promise.resolve({ ip: '127.0.0.1', port: 4313, fp: lokal[1] }) : fetch('online.json', { cache: 'no-store' }).then(r => r.json())).then(j => { if (!/^\d+\.\d+\.\d+\.\d+$/.test(j.ip) || !(j.port > 0 && j.port < 65536) || !/^[\dA-F:]{95}$/.test(j.fp)) throw 0; leg(j); }).catch(() => { ver = 0; satz = 'Hier ist kein Online-Server eingetragen.'; zeig(); });
  }
  function leg(j) {
    ws = new Leitung(j);
    ws.onopen = () => { ver = 2; satz = ''; hallo(); if (wunsch) { schick({ a: 'rein', c: wunsch }); wunsch = null; } zeig(); }; ws.onclose = () => { const war = raum; ws = null; raum = null; ver = 0; satz = war ? 'Die Verbindung ist abgerissen.' : 'Der Online-Server ist gerade aus. Er läuft auf einem privaten Rechner und ist nicht rund um die Uhr an.'; if (war) weg(); zeig(); };
    ws.onmessage = m => { let o; try { o = JSON.parse(m.data); } catch { return; } switch (o.a) { case 's': paket(o); break; case 'liste': liste = o.r; zeig(); break; case 'raum': raum = o; satz = ''; zeig(); break; case 'los': beginne(o); break; case 'tausch': tausch(o); break; case 'namen': namen(o.n); break; case 'nein': satz = o.t; zeig(); break; case 'warte': satz = 'Die Runde läuft schon. Du bist in der nächsten dabei.'; zeig(); break; case 'pong': ping = Math.round(performance.now() - o.t); break; } };
  }
  setInterval(() => schick({ a: 'ping', t: performance.now() }), 2500);
  const zeig = () => { if (!document.getElementById('buch').hidden && document.getElementById('buch').dataset.s === 'online') neu(); }, kn = (t, k, zu, f) => { const b = el('button', k, t); b.type = 'button'; b.disabled = !!zu; b.onclick = () => { ton.an(); f(b); }; return b; };
  const wahl = (t, L, ist, chef, f) => el('div', 'owahl', null, el('b', '', t), el('div', 'reihe', null, ...L.map(([k, n]) => { const b = kn(n, 'wahl', !chef && k !== ist, () => chef && f(k)); b.setAttribute('aria-pressed', k === ist); return b; })));
  function kopieren(b, t) { const ok = () => { b.textContent = 'Kopiert'; setTimeout(() => b.textContent = 'Link kopieren', 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, () => { }); else { const i = el('textarea'); i.value = t; i.style.cssText = 'position:fixed;left:-999px'; document.body.append(i); i.select(); try { document.execCommand('copy') && ok(); } catch { } i.remove(); } }
  function seite() {
    const kopf = (h, p) => el('div', 'bkopf', null, el('h2', '', h), el('p', '', p)), nm = el('input', 'name'); nm.type = 'text'; nm.maxLength = 14; nm.value = S.name || ''; nm.placeholder = 'Dein Name'; nm.setAttribute('aria-label', 'Dein Name'); nm.oninput = () => { S.name = nm.value; merk(); clearTimeout(tH); tH = setTimeout(hallo, 500); };
    if (!ver && !satz) an();
    const fuss = el('p', 'leg', 'Verbunden wird verschlüsselt über den Tunneldienst playit.gg, der dabei deine IP-Adresse sieht. Mitspieler sehen nur deinen Spielnamen.');
    if (ver !== 2) return [kopf('Online', ver ? 'Verbinde mit dem Online-Server …' : satz), kn(ver ? 'Moment …' : 'Nochmal versuchen', 'gross', ver === 1, () => { an(); neu(); }), fuss];
    if (!raum) return [kopf('Online', satz || 'Mach einen Raum auf oder steig irgendwo ein. Freie Plätze füllen Bots.'), el('div', 'reihe', null, nm, kn('Raum aufmachen', 'gross', 0, () => { hallo(); schick({ a: 'neu' }); })), (() => { const c = el('input', 'name kurz'); c.maxLength = 4; c.placeholder = 'Code'; c.setAttribute('aria-label', 'Raumcode'); return el('div', 'reihe', null, c, kn('Mit Code rein', 'wahl hell', 0, () => { hallo(); schick({ a: 'rein', c: c.value }); })); })(), el('h3', '', 'Offene Räume'), ...(liste.length ? liste.map(r => { const k = Object.hasOwn(KARTEN, r.karte) ? KARTEN[r.karte].name : ''; return el('div', 'oraum', null, el('div', '', null, el('b', '', `Raum von ${r.n}`), el('small', '', `${MOD[r.modus] || ''}, ${k}, ${r.z} von ${r.max} Plätzen${r.l ? ', Runde läuft' : ''}`)), kn('Beitreten', 'wahl hell', r.z >= r.max, () => { hallo(); schick({ a: 'rein', c: r.c }); })); }) : [el('p', 'leg', 'Gerade keiner da. Mach den ersten auf und schick den Link herum.')]), fuss];
    const R = raum, link = `${location.origin}${location.pathname}?raum=${R.code}`, w = o => schick({ a: 'wahl', ...o });
    return [kopf(`Raum ${R.code}`, satz || (R.chef ? 'Du bist Kommandant: Du stellst ein und startest.' : 'Der Kommandant stellt ein und startet.')), el('div', 'oraum', null, el('div', '', null, el('b', '', link), el('small', '', `Diesen Link an Mitspieler schicken. Ping ${ping} ms`)), kn('Link kopieren', 'wahl hell', 0, b => kopieren(b, link))),
      el('div', 'oleute', null, ...Array.from({ length: R.max }, (_, i) => { const p = R.leute[i]; return el('div', p ? p.ich ? 'selbst' : '' : 'frei', null, el('b', '', p ? p.n : 'Bot'), el('small', '', p ? `${FAHR[p.f]?.name}, ${(WAFFE[p.w]?.name || '').replace(/\u00ad/g, '')}${i ? '' : ', Kommandant'}` : 'rückt ein, bis jemand kommt')); })),
      wahl('Modus', Object.entries(MOD), R.modus, R.chef && !R.laeuft, k => w({ modus: k })), wahl('Karte', Object.entries(KARTEN).map(([k, v]) => [k, v.name]), R.karte, R.chef && !R.laeuft, k => w({ karte: k })), wahl('Bots', [0, 1, 2].map(i => [i, SCHWER[i].name]), R.schwer, R.chef && !R.laeuft, k => w({ schwer: k })),
      ...(R.modus === 'team' || R.modus === 'ero' ? [wahl('Seiten', [['gemischt', 'Auf beide verteilt'], ['zusammen', 'Alle zusammen gegen Bots']], R.seiten, R.chef && !R.laeuft, k => w({ seiten: k }))] : []), wahl('Raum', [[true, 'Für alle sichtbar'], [false, 'Nur mit Link']], R.offen, R.chef, k => w({ offen: k })),
      el('div', 'reihe', null, kn(R.laeuft ? 'Runde läuft' : R.chef ? 'Angriff starten' : 'Warten auf den Kommandanten', 'gross', !R.chef || R.laeuft, () => { hallo(); schick({ a: 'start' }); }), kn('Raum verlassen', 'wahl', 0, () => { raum = null; schick({ a: 'raus' }); })), nm, el('p', 'leg', 'Dein Panzer ist der aus der Werkstatt. Du kannst ihn bis zum Start noch umbauen.')];
  }
  return { seite, hallo, an, schick, get raum() { return raum; }, get verbunden() { return ver === 2; }, get wunsch() { return !!wunsch; }, raus() { raum = null; schick({ a: 'raus' }); }, get ping() { return ping; } };
}
