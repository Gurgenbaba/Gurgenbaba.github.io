// Reine Rechnung: Preise, Biss, Hunger, Zahnwechsel, Orden
export const UP=[
 {id:'zahn',n:'Zähne',p:14,g:1.19,t:'Härtere Sachen, mehr kcal'},
 {id:'klappe',n:'Klappe',p:22,g:1.24,t:'Größere Bissen'},
 {id:'kiefer',n:'Kiefer',p:30,g:1.26,t:'Schneller kauen'},
 {id:'magen',n:'Magen',p:45,g:1.25,t:'Mehr Platz, größerer Knall'},
 {id:'beine',n:'Beine',p:40,g:1.26,t:'Schneller, höher, mehr Schub'},
 {id:'zunge',n:'Zunge',p:55,g:1.23,t:'Mehr Reichweite, längere Kräfte'},
 {id:'spucke',n:'Spucke',p:120,g:1.27,t:'Löcher fressen sich weiter'},
 {id:'ameisen',n:'Ameisen',p:160,g:1.21,t:'Naschen mit, auch wenn du weg bist'}];
// Wunderzähne: bleiben für immer
export const WUNDER=[
 {id:'nage',n:'Nagezahn',x:'Bissen 8 % größer'},{id:'reiss',n:'Reißzahn',x:'8 % schneller kauen'},{id:'stock',n:'Stockzahn',x:'Bauchexplosion 20 % größer'},{id:'krone',n:'Goldkrone',x:'50 % mehr kcal'},
 {id:'milch',n:'Milchzahn',x:'Jeder Skill startet 4 Stufen höher'},{id:'plombe',n:'Plombe',x:'Alles ist ein Drittel weicher'},{id:'fee',n:'Zahnfee',x:'Geschmackskräfte halten 25 % länger'},{id:'luecke',n:'Zahnlücke',x:'Rülpser kosten ein Viertel weniger Bauch'},{id:'ameise',n:'Ameisenzahn',x:'Ameisen naschen doppelt so viel'}];
export const HAPPEN=[420,850,1700,1800,2200,2700,600,3700],WZ=8;
export const leer=()=>({v:1,kcal:0,gesamt:0,lauf:0,etappe:1,etappeMax:1,happen:0,up:{},gold:0,wechsel:0,t:{},bisse:0,m3:0,rez:{},med:{},z:{},ton:true,stimme:true,musik:45,grafik:0,kauen:false,auto:true,fps:false,empf:1,zuletzt:0});
export const lade=o=>{const s=leer();if(o&&typeof o==='object'){for(const k in s)if(typeof o[k]===typeof s[k]&&!(typeof s[k]==='number'&&!isFinite(o[k])))s[k]=o[k];for(const k of['up','t','rez','med','z']){if(!s[k]||Array.isArray(s[k]))s[k]={};for(const q in s[k])if(typeof s[k][q]!=='number'||!isFinite(s[k][q]))delete s[k][q]}}s.etappe=Math.max(1,Math.floor(s.etappe));return s};
export const st=(S,i)=>S.up[i]||0,tr=(S,i)=>S.t[i]||0;
export const preis=(S,u,n=1)=>{const q=Math.max(0,st(S,u.id)-tr(S,'milch')*4);return Math.ceil(u.p*Math.pow(u.g,q)*(Math.pow(u.g,n)-1)/(u.g-1))};
export const wieviel=(S,u,geld=S.kcal)=>{const q=Math.max(0,st(S,u.id)-tr(S,'milch')*4),a=u.p*Math.pow(u.g,q);return Math.max(0,Math.floor(Math.log(geld*(u.g-1)/a+1)/Math.log(u.g)+1e-9))};
export const kraft=S=>Math.pow(1.05,st(S,'zahn'));
export const haerte=S=>Math.pow(2.05,S.etappe-1)*Math.pow(.67,tr(S,'plombe'));
// Wie weit kommt der Biss in dieses Material (0.3 bis 1)
export const tiefe=(S,h)=>Math.max(.3,Math.min(1,Math.pow(kraft(S)*1.5/(h*haerte(S)),.6)));
export const radius=S=>(.70+.45*(1-Math.exp(-st(S,'klappe')/45)))*Math.min(1.35,Math.pow(1.08,tr(S,'nage')));
export const takt=S=>(1.9+2.6*(1-Math.exp(-st(S,'kiefer')/45)))*Math.min(1.9,Math.pow(1.08,tr(S,'reiss')));
export const platz=S=>30*Math.pow(1.055,st(S,'magen'));
export const knall=S=>(2.7+1.6*(1-Math.exp(-st(S,'magen')/30)))*Math.min(2,Math.pow(1.2,tr(S,'stock')));
export const lauf=S=>1+1.1*(1-Math.exp(-st(S,'beine')/22));
export const reich=S=>1+.9*(1-Math.exp(-st(S,'zunge')/25));
export const dauer=S=>(9+9*(1-Math.exp(-st(S,'zunge')/25)))*Math.pow(1.25,Math.min(6,tr(S,'fee')));
export const spucke=S=>.28*(1-Math.exp(-st(S,'spucke')/22));
export const stufen=S=>UP.reduce((a,u)=>a+st(S,u.id),0);
export const wert=S=>Math.pow(1.05,st(S,'zahn'))*Math.pow(1.012,st(S,'klappe'))*(1+stufen(S)*.015)*(1+S.gold*.10)*Math.pow(1.5,tr(S,'krone'))*bonus();
export const dichte=e=>5*Math.pow(2.5,e-1);
export const ameisen=S=>st(S,'ameisen')?dichte(S.etappe)*wert(S)*.12*Math.pow(1.065,st(S,'ameisen'))*Math.pow(2,tr(S,'ameise')):0;
export const hunger=S=>HAPPEN[(S.etappe-1)%WZ]*(1+.5*Math.floor((S.etappe-1)/WZ));
export const zaehneWert=S=>S.etappe<5?0:Math.floor(Math.pow(S.etappe-3,1.5)+Math.max(0,Math.log10(S.lauf+1)-6)*.5);
export function wechsel(S,traum){S.gold+=zaehneWert(S);S.wechsel++;S.t[traum]=tr(S,traum)+1;S.kcal=0;S.lauf=0;S.happen=0;S.etappe=1;S.z.hgd=0;S.up={};const n=tr(S,'milch')*4;if(n)for(const u of UP)S.up[u.id]=n}
export const offline=(S,t)=>{if(!S.zuletzt)return 0;const s=Math.min(28800,Math.max(0,(t-S.zuletzt)/1000));return s<60?0:ameisen(S)*s};
const E=['','Tsd','Mio','Mrd','Bio','Brd','Trio','Trd','Quad','Qrd','Quin','Qnd','Sext','Sxd','Sept','Spd','Okt','Okd','Non','Nod','Dez','Ded'];
export const zahl=x=>{if(!isFinite(x))return'zu viel';if(x<1000)return String(Math.floor(x));const i=Math.floor(Math.log10(x)/3);if(i>=E.length)return x.toExponential(2).replace('.',',').replace('e+',' × 10^');const q=x/Math.pow(1000,i);return(q<10?q.toFixed(2):q<100?q.toFixed(1):q.toFixed(0)).replace('.',',')+' '+E[i]};
const an=o=>Object.values(o).filter(Boolean).length;
export const ORDEN=[
 ['Erster Milchzahn','Den ersten Bissen genommen',1,S=>S.bisse],['Vorkoster','500 Bissen',500,S=>S.bisse],['Kieferorthopäde','5.000 Bissen',5000,S=>S.bisse],['Heuschreckenplage','1.000 Kubikmeter verputzt',1000,S=>S.m3],['Tagebau','20.000 Kubikmeter verputzt',20000,S=>S.m3],
 ['Holzfäller','10 Sachen umgelegt',10,S=>S.z.um||0],['Abrissunternehmen','150 Sachen umgelegt',150,S=>S.z.um||0],['Bäuerchen','25 Rülpser',25,S=>S.z.ruelps||0],['Blähton','60 Sekunden furzgeflogen',60,S=>S.z.furz||0],['Urknall','Eine Bauchexplosion',1,S=>S.z.knall||0],['Sprengmeister','40 Bauchexplosionen',40,S=>S.z.knall||0],
 ['Blickkontakt','25 Augen verschluckt',25,S=>S.z.auge||0],['Feinschmecker','5 Rezepte entdeckt',5,S=>an(S.rez)],['Sternekoch','Alle 21 Rezepte entdeckt',21,S=>an(S.rez)],['Zuckerschock','10-mal im Zuckerschock',10,S=>S.z.schock||0],['Seepferdchen','200 Schluck aus dem Meer',200,S=>S.z.schluck||0],
 ['Selbsterfahrung','Den eigenen Magen erreicht',8,S=>S.etappeMax],['Wackelzahn','Ein Zahnwechsel',1,S=>S.wechsel],['Haifisch','10 Zahnwechsel',10,S=>S.wechsel],['Blitzblank','5 Welten zu 40 % leer gefressen',5,S=>an(S.med)],['Regelbrecher','10 Verbote gebrochen',10,S=>S.z.verbot||0],['Aktenkundig','100 Verbote gebrochen',100,S=>S.z.verbot||0],['Hausverbot','Einmal rausgeflogen und geblieben',1,S=>S.z.hausv||0],['Tischmanieren','Ein Hauptgericht verputzt',1,S=>S.z.haupt||0],['Achtgängemenü','Alle acht Hauptgerichte verputzt',8,S=>hgZahl(S)],['Stammgast','15-mal Hausverbot',15,S=>S.z.hausv||0]];
export const ordenHat=(S,o)=>(o[3](S)||0)>=o[2],ordenZahl=S=>ORDEN.filter(o=>ordenHat(S,o)).length;
export const hgZahl=S=>[0,1,2,3,4,5,6,7].filter(i=>S.z['hg'+i]).length;
let bo=1;export const bonusNeu=S=>bo=1+ordenZahl(S)*.05+an(S.rez)*.05+an(S.med)*.10+hgZahl(S)*.10;export const bonus=()=>bo;
