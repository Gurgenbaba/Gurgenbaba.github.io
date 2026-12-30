// Endloser Fortschritt: Preise, Wirkungen, Bosse. Reine Rechnung, ohne Bild und Ton
const MAX=1e300,hoch=(b,n)=>Math.min(MAX,Math.pow(b,n));
export const LEER={best:0,gesamt:0,wahl:0,runden:0,paschas:0,treffer:0,ton:true,fluch:true,musik:50,lira:0,tag:1,tagMax:1,k:{},perlen:0,bayram:0,zuletzt:0,zettel:0,serie:0,z:{},v:2};
// Neue Ausbauten nur hinten anfügen, die id bleibt im Spielstand
export const UP=[
 {id:'wumms',n:'Harter Hieb',k:35e3,f:1.22,w:s=>`Schaden ×${kurz(hoch(1.12,s))}`},
 {id:'bak',n:'Bakschisch',k:30e3,f:1.25,w:s=>`Einnahmen ×${kurz(hoch(1.1,s))}`},
 {id:'mega',n:'Mega-Kemer',k:60e3,f:1.24,w:s=>`Einschlag ×${kurz(hoch(1.11,s))}`},
 {id:'teyze',n:'Dayı-Truppe',k:90e3,f:1.25,w:s=>s?`${kurz(teyzeTakt(s))} Hiebe/s, Wucht ×${kurz(hoch(1.1,s))}`:'Onkel hauen mit drauf'},
 {id:'basar',n:'Gemüsestand',k:75e3,f:1.27,w:(s,S)=>s?`${zahl(basarSek({...S,k:{...S.k,basar:s}})*3600)} ₺/Std, auch offline`:'verdient auch offline'},
 {id:'nazar',n:'Nazar-Glück',k:50e3,f:1.24,w:s=>`${Math.round(kritChance(s)*100)} % kritisch, ×${kurz(kritMal(s))}`},
 {id:'hose',n:'Hosenbund',k:45e3,f:1.24,w:s=>`+${extraHiebe(s)} Hiebe, erster Hieb ×${kurz(ersterHieb(s))}`},
 {id:'dank',n:'Ayşes Dank',k:40e3,f:1.23,w:s=>`Zettel-Lohn ×${kurz(hoch(1.12,s))}`},
 {id:'wachs',n:'Bartwachs',k:55e3,f:1.25,w:s=>`Serien zahlen ×${kurz(hoch(1.07,s))}`}];
export const extraHiebe=s=>Math.round(10*s/(s+14)),ersterHieb=s=>2*hoch(1.09,s);
/* Klischee-Lexikon: je Eintrag drei Orden (Bronze, Silber, Gold), jeder Orden bringt 2 % mehr Einnahmen */
export const ordenZiel=k=>/^boss[a-j]$/.test(k)?[1,5,25]:[10,100,1000];
export const orden=(S,k)=>{const n=S.z[k]||0;return ordenZiel(k).filter(z=>n>=z).length};
export let LEX=[];export const setzLex=l=>LEX=l;
export const ordenSumme=S=>LEX.reduce((a,k)=>a+orden(S,k),0),ordenF=S=>1+.02*ordenSumme(S);
export const stufe=(S,id)=>S.k[id]||0;
export const preis=(u,s)=>Math.min(MAX,Math.round(u.k*hoch(u.f,s)));
export function menge(S,u,wie){let s=stufe(S,u.id),n=0,sum=0;const ziel=wie==='max'?1e4:wie;while(n<ziel){const p=preis(u,s+n);if(wie==='max'&&sum+p>S.lira)break;sum+=p;n++;if(sum>=MAX)break}if(!n){n=1;sum=preis(u,s)}return{n,sum}}
export const perlenF=S=>1+.1*S.perlen;
export const geldF=S=>Math.min(MAX,hoch(1.15,S.tag-1)*hoch(1.1,stufe(S,'bak'))*perlenF(S)*ordenF(S));
export const schaden=S=>Math.min(MAX,hoch(1.12,stufe(S,'wumms'))*perlenF(S));
export const kritChance=s=>.04+.41*s/(s+18),kritMal=s=>3*hoch(1.05,s);
export const teyzeTakt=s=>s?.3+1.5*s/(s+14):0;
export const teyzeSchaden=S=>.6*hoch(1.1,stufe(S,'teyze'))*schaden(S);
export const megaSchaden=S=>7*hoch(1.11,stufe(S,'mega'))*schaden(S);
export const megaGroesse=S=>{const s=stufe(S,'mega');return 1+.8*s/(s+18)};
export const basarSek=S=>{const s=stufe(S,'basar');return s?9*s*(1+s/25)*geldF(S):0};
export const bossHP=t=>Math.min(MAX,26*hoch(1.45,t-1)*(t%5?1:1.5));
export const BOSSE=[
 {a:'flugschabe',g:5.6,n:'Hamam Paşa',u:'Wohnt seit 1994 hinterm Kühlschrank'},
 {a:'knoblauch',g:5.4,n:'Sarımsak Sultan',u:'Man riecht ihn bis Izmir'},
 {a:'eselboss',g:2.05,n:'Eşek Ekspres',u:'Umzug Köln–Ankara, eine Fahrt'},
 {a:'zaehler',g:4.6,n:'Elektrik Efe',u:'Hat gesehen, dass das Licht an war',w:'dunkel'},
 {a:'auto',g:3.5,n:'Tieflader Tarkan',u:'Tiefergelegt. Steckt an jeder Schwelle.',dreh:.9},
 {a:'stiefel',g:5,n:'Çizme Bey',u:'Größe 58, innen nass'},
 {a:'shisha',g:4.6,n:'Nargile Nuri',u:'Doppelapfel, doppelt Ärger',w:'rauch'},
 {a:'dose',g:5,n:'Kurabiye Kralı',u:'Verspricht Kekse. Lügt.'},
 {a:'fernseher',g:4.6,n:'Kumanda Kâzım',u:'Keiner schaltet um, solange er läuft',w:'rauschen'},
 {a:'stuhl',g:4.8,n:'Monoblok Murat',u:'Trägt jeden. Verzeiht keinem.'}];
export const TAGE=[
 {s:'normal',t:'Strahlend schön. Licht trotzdem aus.'},
 {s:'hitze',t:'48 Grad. Klima bleibt aus, kostet Strom.'},
 {s:'gewitter',t:'Gewitter. Er repariert das Dach selber.'},
 {s:'bayram',t:'Bayram-Nacht! Opa hat Böller gekauft.'},
 {s:'schnee',t:'Schnee. Heizung? Zieh Pulli an!'},
 {s:'hochzeit',t:'Hochzeit! 900 Gäste. Er kennt keinen.'},
 {s:'stromaus',t:'Stromausfall. Endlich spart er richtig.'}];
export const tagArt=t=>TAGE[(t-1)%TAGE.length];
export function bossVon(t){const i=(t-1)%BOSSE.length,r=Math.floor((t-1)/BOSSE.length)+1;return{...BOSSE[i],i,name:BOSSE[i].n+(r>1?' '+roem(r):'')}}
// Wer den Boss praktisch umpustet, überspringt Tage (hilft nach dem Bayram-Neustart)
export function sprung(S){let n=1;while(n<10&&schaden(S)*12+megaSchaden(S)*.5>=bossHP(S.tag+n))n++;return n}
export const BAYRAM_AB=10;
export const perlenBei=S=>S.tag<BAYRAM_AB?0:Math.floor(Math.min(MAX,6*hoch(1.06,S.tag-BAYRAM_AB)));
export function bayram(S){const p=perlenBei(S);if(!p)return 0;S.perlen=Math.min(MAX,S.perlen+p);S.bayram++;S.lira=0;S.tag=1;S.k={};return p}
export function kaufen(S,u,wie){const m=menge(S,u,wie);if(m.sum>S.lira)return 0;S.lira-=m.sum;S.k[u.id]=stufe(S,u.id)+m.n;return m.n}
export function offline(S,jetzt){const sek=Math.min(8*3600,Math.max(0,(jetzt-(S.zuletzt||jetzt))/1000));return sek<60?0:Math.floor(basarSek(S)*sek)}
// alte Stände (Fassung 1) übernehmen und Kaputtes abfangen
export function lade(roh){const S={...LEER,k:{},z:{}};if(roh&&typeof roh==='object'){for(const k in LEER)if(k==='z'){for(const[a,b]of Object.entries(roh.z||{}))if(/^[a-z]{2,12}$/.test(a)&&isFinite(b)&&b>0)S.z[a]=Math.floor(b)}else if(k==='k'){for(const u of UP){const n=Math.floor(+roh.k?.[u.id]);if(n>0&&n<1e6)S.k[u.id]=n}}else if(typeof roh[k]===typeof LEER[k]&&(typeof roh[k]!=='number'||(isFinite(roh[k])&&roh[k]>=0)))S[k]=roh[k];if(roh.v!==2)S.lira=S.gesamt}
  S.v=2;S.tag=Math.max(1,Math.floor(S.tag));S.tagMax=Math.max(S.tag,Math.floor(S.tagMax));S.wahl=Math.floor(S.wahl);return S}
const EIN=['Mio','Mrd','Bio','Brd','Trio','Trd','Quad','Quadrd','Quint','Quintrd'];
export function zahl(n){n=Math.round(n);if(Math.abs(n)<1e6)return n.toLocaleString('de-DE');let e=Math.floor(Math.log10(Math.abs(n))/3+1e-9)-2;if(e>=EIN.length){const x=Math.floor(Math.log10(n));return(n/10**x).toFixed(2).replace('.',',')+'e'+x}let v=n/10**(6+e*3);return v.toLocaleString('de-DE',{maximumFractionDigits:v<100?2:0,minimumFractionDigits:v<10?2:0})+' '+EIN[e]}
export const kurz=v=>v<1000?v.toLocaleString('de-DE',{maximumFractionDigits:v<10?2:v<100?1:0}):zahl(v);
export function roem(n){if(n>3999)return'№ '+n;let o='';for(const[v,s]of[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=s;n-=v}return o}
