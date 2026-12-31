// Endloser Fortschritt: Preise, Wirkungen, Nüsse. Reine Rechnung, ohne Bild und Ton
const MAX=1e300,hoch=(b,n)=>Math.min(MAX,Math.pow(b,n)),kl=v=>Math.min(MAX,v);
export const LEER={v:1,kerne:0,gesamt:0,etappe:1,etappeMax:1,nuss:0,k:{},z:{},t:{},h:{},hut:'',hand:0,rang:0,laut:100,gold:0,schlaf:0,nuesse:0,bosse:0,vollgas:0,kritisch:0,kino:0,grafik:0,fps:false,zuletzt:0,ton:true,musik:40,stimme:true,intro:0};
// Ein neues Teil gibt es bei diesen Stufen, danach alle 50. Jedes Teil: gesamter Schaden ×1,15
export const TEIL_AB=[10,25,50,100,150,200,250];
// Fäuste wechseln viel öfter, damit man ständig etwas Neues in der Hand hat
export const FAUST_AB=[3,6,10,15,20,26,32,38,45,52,60,68,76,85,94,103,112,122,135,150];
const liste=id=>id==='faust'?[FAUST_AB,25]:[TEIL_AB,50];
export const teil=(s,id)=>{const[l,w]=liste(id),e=l[l.length-1];let n=0;for(const a of l)if(s>=a)n++;return n+(s>e?Math.floor((s-e)/w):0)};
export const naechstes=(s,id)=>{const[l,w]=liste(id),e=l[l.length-1];for(const a of l)if(s<a)return a;return e+(Math.floor((s-e)/w)+1)*w};
export const voriges=(s,id)=>{const[l,w]=liste(id),e=l[l.length-1];return s>=e?e+Math.floor((s-e)/w)*w:[0,...l].filter(a=>a<=s).pop()};
// Neue Ausbauten nur hinten anfügen, die id bleibt im Spielstand
export const UP=[
 {id:'zahn',n:'Zähne',k:10,f:1.2,t:['Milchzähne','Stahlbeißer','Diamantgebiss','Kreissäge','Laserbeißer','Plasmahauer','Zähne mit eigenen Zähnen','Schwarzes Loch'],w:s=>`Schaden ×${kurz(hoch(1.08,s))}`},
 {id:'faust',n:'Fäuste',k:30,f:1.3,t:['Nackte Pfoten','Topflappen von Oma','Boxhandschuhe','Eisenkrallen','Hummerscheren','Presslufthämmer','Abrissbirnen','Kettensägen','Kaktusfäuste','Raketenfäuste','Ambosse','Eisfäuste','Gewitterfäuste','Zwei Kleinwagen','Lavafäuste','Haifischfäuste','Waschmaschinen','Tunnelbohrer','Discofäuste','Schwarze Löcher','Faust Gottes, gebraucht'],w:s=>`${kurz(takt(s))} Schläge pro Sekunde`},
 {id:'mucki',n:'Muckis',k:120,f:1.23,t:['Spargel','Hantelbank','Türsteher','Kleiderschrank','Doppelgarage','Bagger','Mittelgebirge','Eigene Postleitzahl'],w:s=>`Schaden ×${kurz(hoch(1.045,s))}`},
 {id:'bunker',n:'Nussbunker',k:200,f:1.26,t:['Backentasche','Erdloch','Tresorraum','Offshore-Baum','Hedgefonds','Zentralbank','Kryptoeiche','Weltwirtschaft'],w:s=>`Kerne ×${kurz(hoch(1.04,s))}`},
 {id:'schweif',n:'Schweif',k:400,f:1.24,t:['Serie','Heckspoiler','Doppelauspuff','Düsentriebwerk','Unterbodenlicht','Nachbrenner','Warpantrieb','Nicht mehr straßenzugelassen'],w:s=>`Vollgas-Wucht ×${kurz(5*hoch(1.05,s))}`},
 {id:'riecher',n:'Riecher',k:900,f:1.3,t:['Stupsnase','Schnüffelbrille','Nachtsicht','Nuss-Radar','Röntgenblick','Drittes Auge','Viertes bis neuntes Auge','Allwissend, trotzdem doof'],w:s=>`${Math.round(kritC(s)*100)} % kritisch, ×${kurz(kritX(s))}`},
 {id:'crew',n:'Hamster-Crew',k:1500,f:1.21,t:['Keiner','Horst','Horst und Horst','Horst-Trio','Horst-Quartett','Horst-Fünferpack','Horst-Bataillon','Republik Horst'],w:s=>s?`Knackt mit, auch offline`:'Knackt mit, auch wenn du weg bist'},
 {id:'lack',n:'Lackiererei',k:2500,f:1.25,t:['Serienfell','Rennstreifen','Mattschwarz','Flammen','Kettenhemd','Glutspitzen','Galaxis','Regenbogen, bedrohlich'],w:s=>`Absolutes Kino ×${kurz(kinoX({k:{lack:s}}))}`}];
export const st=(S,id)=>S.k[id]||0;
export const teilName=(u,s)=>{const t=teil(s,u.id),n=u.t.length;return t<n?u.t[t]:u.t[n-1]+' '+roem(t-n+2)};
export const teile=S=>UP.reduce((a,u)=>a+teil(st(S,u.id),u.id)*(u.id==='faust'?.45:1),0);
export const preis=(u,s)=>Math.round(kl(u.k*hoch(u.f,s)));
export function menge(S,u,wie){let s=st(S,u.id),n=0,sum=0;const z=wie==='max'?5e3:wie;while(n<z){const p=preis(u,s+n);if(wie==='max'&&sum+p>S.kerne)break;sum+=p;n++;if(sum>=MAX){sum=MAX;break}}return n?{n,sum}:{n:1,sum:preis(u,s)}}
export function kaufen(S,u,wie){const m=menge(S,u,wie);if(m.sum>S.kerne)return 0;S.kerne-=m.sum;S.k[u.id]=st(S,u.id)+m.n;return m.n}
// Träume: nach jedem Winterschlaf einer von dreien, bleibt für immer, stapelt sich
export const TRAUM=[
 {id:'wut',n:'Traum von Gewalt',x:'Aller Schaden ×1,25'},
 {id:'gier',n:'Traum vom großen Haufen',x:'Alle Kerne ×1,25'},
 {id:'vor',n:'Traum vom Vordrängeln',x:'Du startest zwei Etappen später',max:20},
 {id:'kino',n:'Traum vom Director’s Cut',x:'Absolutes Kino dauert 1,5 Sekunden länger',max:8},
 {id:'horst',n:'Traum von Horst',x:'Die Crew knackt ×1,5'},
 {id:'uhr',n:'Traum ohne Wecker',x:'Bosse bleiben 5 Sekunden länger',max:10},
 {id:'glanz',n:'Traum in Gold',x:'Goldene Nüsse kommen öfter',max:8},
 {id:'schlaf',n:'Traum vom Ausschlafen',x:'Winterschlaf bringt 20 % mehr goldene Eicheln',max:15},
 {id:'lader',n:'Traum vom Bleifuß',x:'Vollgas lädt 15 % schneller',max:10}];
// Hüte: Bossbeute. Aufgesetzt wirkt einer, jede Stufe im Schrank gibt +2 % auf Schaden und Kerne. Nur hinten anfügen
export const HUT=[
 {id:'eimer',n:'Blecheimer',x:l=>`Bosspanzer brechen nach ${Math.max(2,6-l)} statt 8 Schlägen`},
 {id:'zyl',n:'Zylinder vom Paten',x:l=>`Kerne +${30*hs(l)|0} %`},
 {id:'helm',n:'Bauhelm von Horst',x:l=>`Hamster-Crew +${50*hs(l)|0} %`},
 {id:'krone',n:'Krone aus Pappe',x:l=>`Bosse zahlen +${60*hs(l)|0} %`},
 {id:'party',n:'Partyhut, benutzt',x:l=>`Absolutes Kino lädt +${30*hs(l)|0} % schneller`},
 {id:'prop',n:'Propellermütze',x:l=>`Kalle schlägt +${20*hs(l)|0} % schneller`},
 {id:'wiki',n:'Helm von Onkel Knut',x:l=>`Kritische Treffer +${40*hs(l)|0} %`},
 {id:'koch',n:'Kochmütze mit Vorgeschichte',x:l=>`Vollgas-Wucht +${40*hs(l)|0} %`},
 {id:'cow',n:'Hut vom Letzten seiner Art',x:l=>`Konter treffen +${60*hs(l)|0} %`},
 {id:'heil',n:'Heiligenschein, Leihgabe',x:l=>`Goldene Nüsse: +${(2.5*hs(l)).toFixed(1).replace('.',',')} % Chance`},
 {id:'topf',n:'Geranie',x:l=>`Offline-Kerne +${100*hs(l)|0} %`},
 {id:'disco',n:'Diskokugel',x:l=>`Schaden und Kerne +${15*hs(l)|0} %`}];
const hs=l=>1+.25*(l-1);
export const hutL=(S,id)=>S.h?.[id]||0;export const hutW=(S,id)=>S.hut===id&&hutL(S,id)?hs(hutL(S,id)):0;
export const hutZahl=S=>Object.keys(S.h||{}).length;export const hutStufen=S=>Object.values(S.h||{}).reduce((a,b)=>a+b,0);
export function hutBeute(S){const n=hutZahl(S);if(n&&Math.random()>.30)return null;const neu=HUT.filter(h=>!hutL(S,h.id)),alt=HUT.filter(h=>hutL(S,h.id)),l=neu.length&&(!alt.length||Math.random()<.62)?neu:alt,h=l[Math.random()*l.length|0];S.h[h.id]=hutL(S,h.id)+1;if(S.h[h.id]===1)S.hut=h.id;return{h,neu:S.h[h.id]===1,l:S.h[h.id]}}
// Welche Faust man sieht: 0 = immer die neueste, sonst Nummer + 1
export const handNr=S=>{const t=teil(st(S,'faust'),'faust');return S.hand?Math.min(S.hand-1,t):t};
// Rang: hängt an der weitesten Etappe, bleibt für immer. Jeder Rang +10 % und ein Teil, das man sieht
export const RANG=[['Straßenhörnchen',3,'Rotes Halstuch'],['Nussgeldeintreiber',8,'Goldkette mit Nuss'],['Schrecken des Waldes',14,'Schulterpanzer aus Altreifen'],['Backenbaron',22,'Meisterschaftsgürtel'],['Kernschmelzer',32,'Stahlkappen'],['Endgegner der Allergiker',45,'Patronengurt aus Gold'],['Naturgesetz',60,'Sechs Nüsse, die um ihn kreisen'],['Vorstand des Universums',80,'Heiligensägeblatt'],['Kalle, der Letzte',110,'Er glüht einfach']];
export const rang=S=>RANG.filter(r=>S.etappeMax>=r[1]).length;
// Überhörnchen: Formen ab bestimmter Etappe
export const FORM=[{n:'Goldhörnchen',ab:5,x:6,f:'#ff9a10',s:'#fff0a0'},{n:'Überhörnchen',ab:15,x:9,f:'#ffb820',s:'#fffbe0',b:'#ffe890'},{n:'Zornhörnchen',ab:30,x:14,f:'#ff1a08',s:'#ffb070',b:'#ff6a4a'},{n:'Frosthörnchen',ab:50,x:22,f:'#1a6aff',s:'#d8f2ff',b:'#9cd0ff'},{n:'Allhörnchen',ab:80,x:36,f:'#a030ff',s:'#ffe8ff',b:'#ff9aff'}];
export const form=S=>FORM.filter(f=>S.etappeMax>=f.ab).length-1;
export const ueberX=S=>{const i=form(S);return i<0?1:FORM[i].x*(S.etappeMax>=100?hoch(1.4,Math.floor((S.etappeMax-80)/20)):1)};
export const tr=(S,id)=>S.t?.[id]||0;
export function dreiTraeume(S){const a=TRAUM.filter(t=>!t.max||tr(S,t.id)<t.max),o=[];while(o.length<3&&a.length)o.push(a.splice(Math.random()*a.length|0,1)[0]);return o}
// Orden: [Text, Ziel, Zähler]. Jeder +3 % auf Schaden und Kerne. Nur hinten anfügen
export const ORDEN=[
 ['Erste Schale','10 Nüsse knacken',10,s=>s.nuesse],['Allergieauslöser','500 Nüsse knacken',500,s=>s.nuesse],['Naturkatastrophe','5.000 Nüsse knacken',5e3,s=>s.nuesse],['Ausgestorben','50.000 Nüsse knacken',5e4,s=>s.nuesse],
 ['Betriebsunfall','5 Bosse erledigen',5,s=>s.bosse],['Chefsache','50 Bosse erledigen',50,s=>s.bosse],['Führungsvakuum','500 Bosse erledigen',500,s=>s.bosse],
 ['Bastelstube','10 Tuningteile einbauen',10,s=>s.z.teile],['Ohne TÜV','60 Tuningteile einbauen',60,s=>s.z.teile],['Sondermüll','300 Tuningteile einbauen',300,s=>s.z.teile],
 ['Bleifuß','25-mal Vollgas geben',25,s=>s.vollgas],['Führerschein weg','500-mal Vollgas geben',500,s=>s.vollgas],
 ['Absolutes Kino','Einmal Absolutes Kino',1,s=>s.kino],['Überlänge','25-mal Absolutes Kino',25,s=>s.kino],['Kinderkarte abgelehnt','200-mal Absolutes Kino',200,s=>s.kino],
 ['Weichgekocht','300 kritische Treffer',300,s=>s.kritisch],['Punktlandung','10.000 kritische Treffer',1e4,s=>s.kritisch],
 ['Nervöser Finger','500-mal tippen',500,s=>s.z.tipp],['Sehnenscheide','10.000-mal tippen',1e4,s=>s.z.tipp],
 ['Goldzahn','5 goldene Nüsse',5,s=>s.z.goldnuss],['Midas mit Schweif','100 goldene Nüsse',100,s=>s.z.goldnuss],
 ['Bielefeld gesehen','Etappe 10 erreichen',10,s=>s.etappeMax],['Weiter als gesund','Etappe 30 erreichen',30,s=>s.etappeMax],['Es hört nicht auf','Etappe 75 erreichen',75,s=>s.etappeMax],
 ['Mittagsschlaf','Einmal Winterschlaf',1,s=>s.schlaf],['Siebenschläfer','7-mal Winterschlaf',7,s=>s.schlaf],
 ['Laufbursche','20 Aufträge von Horst',20,s=>s.z.auftrag],['Horsts bester Mann','200 Aufträge von Horst',200,s=>s.z.auftrag],
 ['Panzerknacker','15 Bosspanzer aufbrechen',15,s=>s.z.panzer],['Unheimlich','30 Vorfälle überstehen',30,s=>s.z.vorfall],
 ['Rückgaberecht','10 Würfe kontern',10,s=>s.z.konter],['Annahme verweigert','300 Würfe kontern',300,s=>s.z.konter],['Auf den letzten Drücker','50 perfekte Konter',50,s=>s.z.perfekt],['Hutträger','3 verschiedene Hüte',3,s=>hutZahl(s)],['Behütet','Alle 12 Hüte',12,s=>hutZahl(s)],['Hat doch nur einen Kopf','40 Hutstufen',40,s=>hutStufen(s)],
 ['Haare schön','Einmal verwandeln',1,s=>s.z.ueber],['Schreihals','50-mal verwandeln',50,s=>s.z.ueber],['Das ist noch nicht alles','250-mal verwandeln',250,s=>s.z.ueber],['Handarbeit','10 verschiedene Fäuste',10,s=>s.z.faust],['Beide Hände voll','Alle 21 Fäuste',21,s=>s.z.faust]];
export const ordenHat=(S,o)=>(o[3](S)||0)>=o[2];
export const ordenZahl=S=>{let n=0;for(const o of ORDEN)if(ordenHat(S,o))n++;return n};
// Steckbriefe: drei Siegel je Nussart, jedes +2 %
export const SIEGEL=[10,100,1000];
export const siegel=(S,a)=>SIEGEL.filter(n=>(S.z[a]||0)>=n).length;
const ARTL=['hasel','walnuss','para','kokos','mutter','muskat','mandel','mond','erdnuss','pistazie'];
export const siegelZahl=S=>ARTL.reduce((a,x)=>a+siegel(S,x),0);
let bz=0,bw=1;export const bonusNeu=S=>{bw=(1+.03*ordenZahl(S))*(1+.02*siegelZahl(S))*(1+.02*hutStufen(S))*(1+.15*hutW(S,'disco'))*(1+.1*rang(S));return bw};export const bonus=()=>bw;
export const goldF=S=>kl((1+.1*S.gold)*bw);
export const takt=s=>1.1+4.9*s/(s+22);
export const kritC=s=>.05+.5*s/(s+30),kritX=s=>3*hoch(1.02,s);
export const schaden=S=>kl(kl(hoch(1.08,st(S,'zahn'))*hoch(1.045,st(S,'mucki')))*hoch(1.15,teile(S))*goldF(S)*2*hoch(1.25,tr(S,'wut')));
export const vollgasX=S=>5*hoch(1.05,st(S,'schweif'));
export const kinoX=S=>8*hoch(1.05,st(S,'lack'));
export const crewSek=S=>{const s=st(S,'crew');return s?kl(schaden(S)*.35*hoch(1.03,s)*hoch(1.5,tr(S,'horst'))*(1+.5*hutW(S,'helm'))):0};
export const geldF=S=>kl(hoch(1.25,tr(S,'gier'))*(1+.3*hutW(S,'zyl'))*hoch(1.04,st(S,'bunker'))*goldF(S));
export const NUESSE=8; // sieben normale, dann der Boss
export const hp=(e,i)=>kl(10*hoch(1.95,e-1)*hoch(1.004,(e-1)*(e-1))*(i>=NUESSE-1?6:1+.12*i));
export const lohn=(S,e,i)=>kl(6*hoch(1.72,e-1)*(i>=NUESSE-1?9:1+.12*i)*geldF(S));
export const bossZeit=S=>40+5*tr(S,'uhr');
export const kinoDauer=S=>9.5+1.5*tr(S,'kino');
export const goldChance=S=>.035+.015*tr(S,'glanz')+.025*hutW(S,'heil');
export const dps=S=>{const r=st(S,'riecher'),c=kritC(r);return kl(schaden(S)*takt(st(S,'faust'))*(1+c*(kritX(r)-1))+crewSek(S))};
// Winterschlaf: alles auf Anfang, goldene Eicheln bleiben
export const SCHLAF_AB=10;
export const goldBei=S=>S.etappe<SCHLAF_AB?0:Math.floor(kl(8*hoch(1.2,S.etappe-SCHLAF_AB)*(1+.2*tr(S,'schlaf'))));
export function schlafen(S){const g=goldBei(S);if(!g)return 0;S.gold=kl(S.gold+g);S.schlaf++;S.kerne=0;S.etappe=Math.min(S.etappeMax,1+2*tr(S,'vor'));S.nuss=0;S.k={};return g}
// Zu leichte Etappen überspringen
export const sprung=S=>{let n=1;while(n<8&&dps(S)*2>hp(S.etappe+n,NUESSE-1))n++;return n};
export function offline(S,jetzt){const sek=Math.min(8*3600,Math.max(0,(jetzt-(S.zuletzt||jetzt))/1000));if(sek<60||!st(S,'crew'))return 0;const e=Math.max(1,S.etappe-1),pro=Math.max(.8,hp(e,3)/crewSek(S));return Math.floor(kl(sek/pro*lohn(S,e,3)*.5*(1+hutW(S,'topf'))))}
export function lade(r){const S={...LEER,k:{},z:{},t:{},h:{}};if(r&&typeof r==='object')for(const k in LEER)if(k==='k'){for(const u of UP){const n=Math.floor(+r.k?.[u.id]);if(n>0&&n<1e6)S.k[u.id]=n}}else if(k==='z'){for(const[a,b]of Object.entries(r.z||{}))if(/^[a-z]{2,14}$/.test(a)&&isFinite(b)&&b>0)S.z[a]=Math.floor(b)}else if(k==='h'){for(const h of HUT){const n=Math.floor(+r.h?.[h.id]);if(n>0&&n<1e4)S.h[h.id]=n}}else if(k==='t'){for(const t of TRAUM){const n=Math.floor(+r.t?.[t.id]);if(n>0&&n<1e5)S.t[t.id]=Math.min(n,t.max||1e5)}}else if(typeof r[k]===typeof LEER[k]&&(typeof r[k]!=='number'||(isFinite(r[k])&&r[k]>=0)))S[k]=r[k];
  S.etappe=Math.max(1,Math.floor(S.etappe));S.etappeMax=Math.max(S.etappe,Math.floor(S.etappeMax));S.nuss=Math.min(NUESSE-1,Math.floor(S.nuss));bonusNeu(S);return S}
const EIN=['Mio','Mrd','Bio','Brd','Trio','Trd','Quad','Quadrd','Quint','Quintrd'];
export function zahl(n){n=Math.round(n);if(n<1e6)return n.toLocaleString('de-DE');const e=Math.floor(Math.log10(n)/3+1e-9)-2;if(e>=EIN.length){const x=Math.floor(Math.log10(n));return(n/10**x).toFixed(2).replace('.',',')+'e'+x}const v=n/10**(6+e*3);return v.toLocaleString('de-DE',{maximumFractionDigits:v<100?2:0})+' '+EIN[e]}
export const kurz=v=>v<1000?v.toLocaleString('de-DE',{maximumFractionDigits:v<10?2:v<100?1:0}):zahl(v);
export function roem(n){if(n>3999)return'Nr. '+n;let o='';for(const[v,s]of[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=s;n-=v}return o}
