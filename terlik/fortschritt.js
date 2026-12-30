// Endloser Fortschritt: Preise, Wirkungen, Bosse. Reine Rechnung, ohne Bild und Ton
const MAX=1e300,hoch=(b,n)=>Math.min(MAX,Math.pow(b,n));
export const LEER={best:0,gesamt:0,wahl:0,runden:0,paschas:0,treffer:0,ton:true,fluch:true,musik:50,lira:0,tag:1,tagMax:1,k:{},z:{},perlen:0,bayram:0,zuletzt:0,v:2};
// Neue Ausbauten nur hinten anfügen, die id bleibt im Spielstand
export const UP=[
 {id:'wumms',n:'Harter Wurf',k:35e3,f:1.22,w:s=>`Schaden ×${kurz(hoch(1.12,s))}`},
 {id:'bak',n:'Bakschisch',k:30e3,f:1.25,w:s=>`Einnahmen ×${kurz(hoch(1.1,s))}`},
 {id:'mega',n:'Mega-Terlik',k:60e3,f:1.24,w:s=>`Einschlag ×${kurz(hoch(1.11,s))}`},
 {id:'teyze',n:'Teyzen-Truppe',k:90e3,f:1.25,w:s=>s?`${kurz(teyzeTakt(s))} Würfe/s, Wucht ×${kurz(hoch(1.1,s))}`:'Tanten werfen mit'},
 {id:'basar',n:'Basarstand',k:75e3,f:1.27,w:(s,S)=>s?`${zahl(basarSek({...S,k:{...S.k,basar:s}})*3600)} ₺/Std, auch offline`:'verdient auch offline'},
 {id:'nazar',n:'Nazar-Glück',k:50e3,f:1.24,w:s=>`${Math.round(kritChance(s)*100)} % kritisch, ×${kurz(kritMal(s))}`}];
export const stufe=(S,id)=>S.k[id]||0;
export const preis=(u,s)=>Math.min(MAX,Math.round(u.k*hoch(u.f,s)));
export function menge(S,u,wie){let s=stufe(S,u.id),n=0,sum=0;const ziel=wie==='max'?1e4:wie;while(n<ziel){const p=preis(u,s+n);if(wie==='max'&&sum+p>S.lira)break;sum+=p;n++;if(sum>=MAX)break}if(!n){n=1;sum=preis(u,s)}return{n,sum}}
export const perlenF=S=>1+.1*S.perlen;
export const geldF=S=>Math.min(MAX,hoch(1.15,S.tag-1)*hoch(1.1,stufe(S,'bak'))*perlenF(S));
export const schaden=S=>Math.min(MAX,hoch(1.12,stufe(S,'wumms'))*perlenF(S));
export const kritChance=s=>.04+.41*s/(s+18),kritMal=s=>3*hoch(1.05,s);
export const teyzeTakt=s=>s?.3+1.5*s/(s+14):0;
export const teyzeSchaden=S=>.6*hoch(1.1,stufe(S,'teyze'))*schaden(S);
export const megaSchaden=S=>7*hoch(1.11,stufe(S,'mega'))*schaden(S);
export const megaGroesse=S=>{const s=stufe(S,'mega');return 1+.8*s/(s+18)};
export const basarSek=S=>{const s=stufe(S,'basar');return s?9*s*(1+s/25)*geldF(S):0};
export const bossHP=t=>Math.min(MAX,26*hoch(1.45,t-1)*(t%5?1:1.5));
export const BOSSE=[
 {a:'pascha',n:'Martı Paşa',u:'Steht seit 5:59 Uhr am Buffet'},
 {a:'flamingo',g:4.4,n:'Flamingo Sultan',u:'Hat den ganzen Pool reserviert'},
 {a:'doener',g:3.7,n:'Döner-Titan',u:'Mit alles. Auch mit Wut.',dreh:1.35},
 {a:'drohne',g:5,n:'Kargo-Kral',u:'Klingelt nie. Liefert beim Nachbarn.'},
 {a:'kraehe',g:4.6,n:'Altın Karga',u:'Deine Armreifen sind jetzt ihre'},
 {a:'socke',g:5.4,n:'Çorap Baba',u:'Seit Juli nicht gewaschen'}];
export const TAGE=[
 {s:'normal',t:'Strahlend schön. Alle Liegen weg.'},
 {s:'hitze',t:'48 Grad. Der Asphalt ist all inclusive.'},
 {s:'gewitter',t:'Gewitter. Das Buffet bleibt offen.'},
 {s:'bayram',t:'Bayram-Nacht! Opa hat Böller gekauft.'},
 {s:'schnee',t:'Schnee. Einer hat die Klima auf 16 gestellt.'}];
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
export function lade(roh){const S={...LEER,k:{},z:{}};if(roh&&typeof roh==='object'){for(const k in LEER)if(k==='k'){for(const u of UP){const n=Math.floor(+roh.k?.[u.id]);if(n>0&&n<1e6)S.k[u.id]=n}}else if(k==='z'){for(const[a,b]of Object.entries(roh.z||{}))if(/^[a-z]{2,12}$/.test(a)&&isFinite(b)&&b>0)S.z[a]=Math.floor(b)}else if(typeof roh[k]===typeof LEER[k]&&(typeof roh[k]!=='number'||(isFinite(roh[k])&&roh[k]>=0)))S[k]=roh[k];if(roh.v!==2)S.lira=S.gesamt}
  S.v=2;S.tag=Math.max(1,Math.floor(S.tag));S.tagMax=Math.max(S.tag,Math.floor(S.tagMax));S.wahl=Math.floor(S.wahl);return S}
const EIN=['Mio','Mrd','Bio','Brd','Trio','Trd','Quad','Quadrd','Quint','Quintrd'];
export function zahl(n){n=Math.round(n);if(Math.abs(n)<1e6)return n.toLocaleString('de-DE');let e=Math.floor(Math.log10(Math.abs(n))/3+1e-9)-2;if(e>=EIN.length){const x=Math.floor(Math.log10(n));return(n/10**x).toFixed(2).replace('.',',')+'e'+x}let v=n/10**(6+e*3);return v.toLocaleString('de-DE',{maximumFractionDigits:v<100?2:0,minimumFractionDigits:v<10?2:0})+' '+EIN[e]}
export const kurz=v=>v<1000?v.toLocaleString('de-DE',{maximumFractionDigits:v<10?2:v<100?1:0}):zahl(v);
export function roem(n){if(n>3999)return'№ '+n;let o='';for(const[v,s]of[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=s;n-=v}return o}
