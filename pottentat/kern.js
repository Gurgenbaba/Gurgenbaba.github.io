// Spielkern: Wirtschaft und Klobetrieb, ohne Grafik. Läuft auch in Node (Bot-Test).
export const FH=2.7,SOCKEL=1.25,ZS=-1.25,ZT=-.25,ZG=.55,RX=4.05,AX=-4.5,WX=-3.65,ZQ=2.6,KX=3.55;
export const kabX=i=>-2.3+(i%4)*1.6,kabY=i=>SOCKEL+(i>>2)*FH;
const R=Math.random,pick=a=>a[R()*a.length|0],min=Math.min,max=Math.max;
export const MEIL=[10,25,50,100,150,200,300,400,600,800];
const meil=l=>MEIL.filter(m=>l>=m).length;

/* Gäste. sitz = Dauer, dreck = Sauerei, wert = Zahlungsfreude, hock = Chance aufs Handy-Hocken */
export const ART={
 normal:{n:'Normalo',sitz:1,dreck:1,wert:1,hock:.05},oma:{n:'Oma',sitz:1.2,dreck:.5,wert:1.1,hock:0,lahm:.7},
 trucker:{n:'Trucker',sitz:1.3,dreck:1.9,wert:1.3,hock:.03},kind:{n:'Kind',sitz:.5,dreck:1.7,wert:.6,hock:.02,lahm:1.35},
 anzug:{n:'Schlipsträger',sitz:1.1,dreck:.6,wert:1.9,hock:.2},raver:{n:'Festivalgast',sitz:.9,dreck:2.4,wert:.9,hock:.05},
 touri:{n:'Tourist',sitz:1,dreck:1,wert:1.5,hock:.05},influ:{n:'Selfie-Star',sitz:1.5,dreck:.5,wert:1.6,hock:.45},
 bau:{n:'Bauarbeiter',sitz:1.2,dreck:1.6,wert:1.1,hock:.08},ritter:{n:'Ritter',sitz:1.7,dreck:1.2,wert:2,hock:0,lahm:.8},
 astro:{n:'Astronaut',sitz:1.2,dreck:.9,wert:2.2,hock:.05},teufel:{n:'Teufel',sitz:.8,dreck:2,wert:2.1,hock:.05},
 koch:{n:'Koch',sitz:.8,dreck:1.2,wert:1.2,hock:.02},
 vip:{n:'Stammgast',sitz:2,dreck:.6,wert:8,hock:0},koenig:{n:'König',sitz:1.6,dreck:.8,wert:1,hock:0,lahm:.7},
 boss:{n:'Endgegner',sitz:2.5,dreck:2,wert:5,hock:0}
};
/* Standorte: Name, Gästemischung, Eigenheit */
export const ORTE=[
 {id:'rast',n:'Rastplatz Drangwald-Süd',g:{normal:4,trucker:4,oma:1,kind:2},eig:'Trucker machen Dreck, zahlen aber gut.'},
 {id:'bahn',n:'Bad Harndrang Hauptbahnhof',g:{normal:4,anzug:3,oma:2,touri:2,bau:1},eig:'Alle haben es eilig. Der Zug hat es nicht.',eile:1.3},
 {id:'fest',n:'Festival „Matsch am Deich“',g:{raver:7,normal:2,influ:1},eig:'Viel Andrang, viel Sauerei.',andrang:1.3,dreck:1.25},
 {id:'flug',n:'Flughafen Darmstadt',g:{touri:4,anzug:4,influ:2,kind:1,oma:1},eig:'Schlipsträger hocken gern. Mit Handy.'},
 {id:'rummel',n:'Pupsburger Herbstrummel',g:{normal:3,kind:3,koch:2,raver:2,oma:1,bau:2},eig:'Karussell plus Fischbrötchen. Viel Glück.',dreck:1.5,andrang:1.15},
 {id:'schloss',n:'Schloss Neuschwanstuhl',g:{ritter:4,touri:4,influ:3,oma:1},eig:'Zahlen fürstlich. Brauchen ewig aus der Rüstung.'},
 {id:'mond',n:'Mondbasis Stuhlgang 7',g:{astro:7,touri:2,anzug:1},eig:'Wenig Schwerkraft. Alles schwebt. Alles.',schwer:.35},
 {id:'hoelle',n:'Hölle, Kreisliga B',g:{teufel:6,anzug:3,influ:1,koch:1},eig:'Rohre verstopfen doppelt so oft. Ist ja die Hölle.',stopf:2}
];
export const RANG=['Klomann','Bürstenschwinger','Brillenputzer','Spülmeister','Schüsselvogt','Abortfürst','Kanalgraf','Pottentat','Pottentat von Welt','Pottentat des Universums'];
/* Ausbau. b = Grundpreis, w = Preissteigerung */
export const UP=[
 {id:'kab',n:'Kabinen',b:30,w:2.55,max:16,t:'Noch eine Kabine. Nach jeder vierten wächst ein Stockwerk.'},
 {id:'schu',n:'Schüssel',b:6,w:1.24,t:'Mehr Glanz, höherer Eintritt.'},
 {id:'werb',n:'Werbung',b:15,w:1.36,max:60,t:'Mehr Leute, die müssen. Oder denken, sie müssen.'},
 {id:'pap',n:'Papier',b:30,w:1.32,t:'Hält länger und kratzt weniger.'},
 {id:'bril',n:'Brille',b:55,w:1.35,t:'Warm, weich, mehr Trinkgeld.'},
 {id:'spuel',n:'Spülung',b:80,w:1.45,max:50,t:'Gäste werden schneller fertig.'},
 {id:'auto',n:'Automat',b:400,w:1.33,t:'Kaugummi, Kamm, Reue. Jeder kauft was.'}
];
export const PERS=[
 {id:'putz',n:'Wischmopp-Willi',b:60,w:1.5,max:60,t:'Putzt Kabinen und füllt Papier nach.'},
 {id:'rohr',n:'Rohr-Rita',b:350,w:1.62,max:50,t:'Macht Rohre frei und Schüsseln heil.'},
 {id:'tuer',n:'Tür-Detlef',b:800,w:1.7,max:40,t:'Klopft Hocker raus und riecht Spione.'}
];
/* Imbiss: das Gericht bestimmt, was hinten rauskommt. s = Gewichte der Schissarten, c = Häufigkeit */
export const SCHARF={id:'scharf',n:'Schärfe',b:40,w:1.5,max:25,t:'Mehr Unfälle, und jeder zahlt besser. Dafür brauchst du mehr Putzkräfte.'};
export const GERICHT=[
 {id:'eintopf',n:'Eintopf von gestern',o:0,c:1,s:{strahl:3,sprueh:3,scharf:2,kanone:2,eis:1},t:'Von allem etwas. Man weiß nie.'},
 {id:'tee',n:'Kamillentee',o:0,c:0,s:{},t:'Ruhe im Haus. Ruf wächst 20 % schneller.'},
 {id:'bohnen',n:'Bohnen-Triathlon',o:0,c:1.15,s:{strahl:10,kanone:1},t:'Kackstrahl! Gäste heben ab und fliegen ums Haus.'},
 {id:'chili',n:'Chili „Notaufnahme“',o:0,c:1.15,s:{scharf:10,strahl:1},t:'Scharfer Schiss! Mit Feuer durchs Dach. Zahlt am besten.'},
 {id:'muschel',n:'Muschelbüfett, Dienstag',o:1,c:1.5,s:{sprueh:10,strahl:1},t:'Sprühschiss! Trifft auch die Nachbarn. Und die Kamera.'},
 {id:'kohl',n:'Kohl am Stück',o:1,c:1.15,s:{kanone:10,eis:1},t:'Kanonenschiss! Räumt die Schlange ab wie Kegel.'},
 {id:'softeis',n:'Softeis ohne Ende',o:2,c:1,s:{eis:10,sprueh:1},t:'Softeis-Turm! Muss weggepömpelt werden, zahlt dreifach.'},
 {id:'gold',n:'Steak mit Blattgold',o:4,c:.7,s:{gold:5,scharf:3},t:'Goldschiss! Selten, aber glänzt.'},
 {id:'alles',n:'All you can scheiß',o:3,c:2,s:{strahl:4,scharf:4,sprueh:4,kanone:4,eis:2,gold:1},t:'Doppelt so oft. Alles. Gleichzeitig. Viel Glück.'}
];
/* w = Wert in Eintritten */
export const SCHISS={strahl:{n:'KACKSTRAHL!',w:7},scharf:{n:'SCHARFER SCHISS!',w:10},sprueh:{n:'SPRÜHSCHISS!',w:5},kanone:{n:'KANONENSCHISS!',w:6},eis:{n:'SOFTEIS!',w:12},gold:{n:'GOLDSCHISS!',w:40}};
/* Führungsetage: einmal eingestellt, für immer da, auch nach dem Neustart. Jeder lässt sich abschalten */
export const AUTO=[
 {id:'einkauf',n:'Einkäufer Egon',o:0,k:50,t:'Kauft Ausbau von allein.'},{id:'kessel',n:'Kesselwart Kuno',o:0,k:90,t:'Zieht die Große Spülung von allein.'},
 {id:'personal',n:'Personalchefin Petra',o:0,k:130,t:'Stellt Leute ein und befördert sie.'},{id:'sitzung',n:'Sitzungsleiter Siggi',o:1,k:30,t:'Betreut Endgegner auf der Schüssel.'},
 {id:'labor',n:'Professor Pipette',o:1,k:45,t:'Forscht durch, ohne Mittagspause.'},{id:'fies',n:'Fiesling Fiete',o:1,k:70,t:'Fährt fiese Touren gegen Kloria.'},
 {id:'sammel',n:'Sammler Sammy',o:1,k:110,t:'Holt Päckchen, Koffer und Ballons. Haut auf Arschteroiden.'},{id:'witz',n:'Pointen-Paul',o:2,k:50,t:'Erzählt Mannis Witze. Noch schlechter.'},
 {id:'preis',n:'Preisschild-Nora',o:2,k:90,t:'Billig, bis der Ruf voll ist. Danach frech.'},{id:'filial',n:'Filialleiter Fritz',o:2,k:160,t:'Baut die Filialen aus.'},
 {id:'vip',n:'Concierge Jacques',o:3,k:70,t:'Erfüllt Stammgästen den Wunsch.'},{id:'duell',n:'Stellvertreter Steffen',o:3,k:250,t:'Kämpft gegen Kloria und zieht von allein um.'}
];
export const ALLE=[...UP,...PERS,SCHARF];
/* Labor. o = ab Standort, k = Preis in Grundpreisen des Standorts, d = Dauer */
export const LAB=[
 {id:'duft',n:'Duftspüler „Alpenfurz“',o:0,k:600,d:20,t:'Ruf wächst 15 % schneller.'},
 {id:'seife',n:'Seife, die schäumt',o:0,k:2500,d:30,t:'Trinkgeld ×1,5.'},
 {id:'schall',n:'Schallschutz',o:0,k:9e3,d:45,t:'Gäste zahlen 25 % mehr, wenn sie keiner hört.'},
 {id:'heiz',n:'Heizbrille',o:1,k:900,d:40,t:'Einnahmen ×1,4.'},
 {id:'orkan',n:'Händeföhn „Orkan 5000“',o:1,k:6e3,d:60,t:'Pustet Gäste zum Ausgang. Alle laufen 25 % schneller.'},
 {id:'roboter',n:'Selbstputzende Schüssel',o:1,k:2e4,d:80,t:'Jede fünfte Sitzung macht gar keinen Dreck.'},
 {id:'disco',n:'Klodisco',o:2,k:2e3,d:60,t:'Ab und zu Discozeit: alle zahlen doppelt.'},
 {id:'ventil',n:'Überdruckventil',o:2,k:1e4,d:90,t:'Der Kessel spült bei 100 % von allein, statt zu platzen.'},
 {id:'schleuder',n:'Schleudersitz',o:3,k:3e3,d:90,t:'Handy-Hocker fliegen nach zwölf Sekunden durchs Dach.'},
 {id:'brunnen',n:'Springbrunnen-Bidet',o:3,k:2e4,d:120,t:'Ruf wächst 30 % schneller.'},
 {id:'vakuum',n:'Vakuumspülung',o:4,k:4e3,d:120,t:'Verstopfungen halbiert. Haarteile bitte festhalten.'},
 {id:'nerz',n:'Goldblatt-Papier',o:4,k:3e4,d:150,t:'Einnahmen ×1,6.'},
 {id:'butler',n:'Klobutler',o:5,k:5e3,d:150,t:'Reicht Papier an. Papier geht nie mehr aus.'},
 {id:'teleport',n:'Darm-Teleporter',o:5,k:4e4,d:180,t:'Sitzungen 35 % kürzer. Frag nicht, wohin.'},
 {id:'loch',n:'Schwarzes Loch im Siphon',o:6,k:8e3,d:200,t:'Nichts verstopft mehr. Nichts kommt zurück.'},
 {id:'thron',n:'Der Ur-Thron',o:7,k:1e4,d:240,t:'Einnahmen ×3. Er war schon immer da.'}
];
/* Erleuchtungen beim Neustart, stapelbar */
export const TRAUM=[
 {id:'gold',n:'Goldene Hand',t:'Einnahmen +60 %.'},{id:'ruf',n:'Legendenstatus',t:'Ruf wächst 30 % schneller.'},{id:'andrang',n:'Schwache Blasen',t:'20 % mehr Gäste.'},
 {id:'start',n:'Erbtante Gisela',t:'An jedem Standort zehnmal so viel Startgeld.'},{id:'tempo',n:'Dünnpfiff-Dimension',t:'Sitzungen 15 % kürzer.'},{id:'kabi',n:'Baugenehmigung',t:'Jeder Standort startet mit zwei Kabinen mehr.'},
 {id:'kess',n:'Dicker Kessel',t:'Die Große Spülung bringt 75 % mehr.'},{id:'rabatt',n:'Vitamin B',t:'Alles 20 % billiger.'},{id:'team',n:'Stammbelegschaft',t:'Personal startet überall vier Stufen höher.'}
];
/* Fiese Touren gegen Kloria. ruf = Anteil am Rufziel */
export const FIES=[
 {id:'weg',n:'Wegweiser umdrehen',k:12,cd:70,t:'40 Sekunden lang rennen alle zu dir.',p:.95},
 {id:'juck',n:'Juckpulver ins Papier',k:25,cd:100,ruf:.06,t:'Klorias Kundschaft kratzt sich. Ruf +6 %.',p:.85},
 {id:'rohr',n:'Rohre vertauschen',k:45,cd:160,ruf:.1,t:'Bei ihr kommt es oben raus. Ruf +10 %.',p:.7},
 {id:'kegel',n:'Kegelclub buchen',k:80,cd:260,ruf:.16,t:'40 Mann, Bohnensuppe, ihre Adresse. Ruf +16 %.',p:.6}
];
/* Deko: kostet Goldrollen, bleibt für immer, auch nach dem Neustart */
export const DEKO=[
 {id:'palme',n:'Klopalmen',k:3,t:'Gäste halten ein Drittel länger durch.'},{id:'teppich',n:'Roter Teppich',k:5,t:'Stammgäste kommen doppelt so oft.'},
 {id:'musik',n:'Klopianist',k:6,t:'Ruf wächst 15 % schneller. Er spielt nur Abführmusik.'},{id:'neon',n:'Glühbirnen ums Schild',k:8,t:'Einnahmen +20 %.'},
 {id:'aqua',n:'Aquarien',k:10,t:'Trinkgeld +25 %. Die Fische gucken weg.'},{id:'kanone',n:'Pömpelkanone',k:12,t:'Kloria geht mit 30 % Schaden ins Duell.'},
 {id:'brunnen',n:'Springbrunnen',k:14,t:'Kessel füllt sich 25 % schneller. Allein vom Zuhören.'},{id:'statue',n:'Goldener Manni',k:17,t:'Doppelt so viele Fundsachen.'},
 {id:'kron',n:'Kronleuchter',k:20,t:'Einnahmen +25 %.'},{id:'laser',n:'Himmelslaser',k:24,t:'15 % mehr Gäste. Auch Motten.'},
 {id:'ente',n:'Dachente, riesig',k:28,t:'Große Spülung bringt 50 % mehr.'},{id:'zepp',n:'Werbezeppelin',k:35,t:'Offline verdienst du doppelt, dazu 10 % mehr Gäste.'}
];
export const WUNSCH=['sauber','papier','schnell','druck','spuel','klopf'];
export const PREIS=[['Billig',.6,1.5,1.2],['Normal',1,1,1],['Frech',1.6,.6,.85],['Wucher',2.6,.22,.62]];
export const BOSS=['chili','bohne','kohl','pflaume','kaese','gulasch'];

export const frisch=()=>({v:1,geld:0,lauf:0,all:0,ort:0,ruf:0,up:{},lab:{},labz:null,preis:1,pump:0,traum:{},fund:{},orden:{},z:{},kess:0,fil:0,eps:0,auf:[],cd:{},gaeste:0,spuel:0,putz:0,duelle:0,ortMax:0,bosse:0,spione:0,gross:0,neustart:0,rolle:0,deko:{},stamm:{},filn:[],witz:{},pup:.5,auto:{},aus:{},autoK:95,autoG:.5,gericht:'eintopf',stu:0,t:Date.now(),laut:.7,mus:.5,menge:1,g:0,start:0});

export class Kern{
 constructor(S){this.S=S;this.ev=[];this.neuerOrt(!S.start)}
 get ort(){return ORTE[this.S.ort%8]}
 get runde(){return this.S.ort>>3}
 sag(art,d={}){if(this.stumm&&(art==='kauf'||art==='filiale')&&d.id!=='kab')return;this.ev.push({art,...d});if(this.ev.length>300)this.ev.shift()}
 l(id){return this.S.up[id]||0}
 lab(id){return !!this.S.lab[id]}
 d(id){return !!this.S.deko[id]}
 rollen(n){this.S.rolle+=n;this.S.z.rollen=(this.S.z.rollen||0)+n;this.sag('rolle',{n})}
 schmuck(id){const x=DEKO.find(q=>q.id===id),S=this.S;if(!x||S.deko[id]||S.rolle<x.k)return 0;S.rolle-=x.k;S.deko[id]=1;this.sag('deko',{x});return 1}
 filPreis(f){return f.b*500*3**f.l}
 filAusbau(i){const S=this.S,f=S.filn[i],p=f&&this.filPreis(f);if(!f||f.l>=5||S.geld<p)return 0;S.geld-=p;f.l++;S.fil+=f.b;this.sag('filiale',{f});return 1}
 tr(id){return this.S.traum[id]||0}
 kost(o=this.S.ort){return 36**o}
 wert(o=this.S.ort){return 28**o}
 preisVon(u,n=1){const S=this.S,l=this.l(u.id);let s=0;const f=u.b*this.kost()*.8**min(6,this.tr('rabatt'))/(1);const a0=this.grund(u.id);for(let i=0;i<n;i++)s+=f*u.w**(max(0,l+i-a0));return Math.ceil(s)}
 grund(id){return id==='kab'?this.tr('kabi')*2:['putz','rohr','tuer'].includes(id)?this.tr('team')*4:0}
 maxKauf(u,geld=this.S.geld){let n=0;while(n<200&&(!u.max||this.l(u.id)+n<u.max)&&this.preisVon(u,n+1)<=geld)n++;return n}
 kauf(id,n=1){const u=ALLE.find(x=>x.id===id);if(u.max)n=min(n,u.max-this.l(id));if(n<1)return 0;const p=this.preisVon(u,n);if(this.S.geld<p)return 0;const vor=meil(this.l(id));this.S.geld-=p;this.S.up[id]=this.l(id)+n;this.S.z.kauf=(this.S.z.kauf||0)+n;if(id==='kab')this.kabinen();this.team();this.sag('kauf',{id,n});if(meil(this.l(id))>vor&&!u.max)this.sag('meil',{id,l:this.l(id)});return n}
 kabinen(){const n=min(20,4+this.l('kab'));while(this.kab.length<n)this.kab.push({dreck:0,papier:this.papMax,zu:0,kaputt:0,gast:null,res:null,tuer:0,fund:null,neu:0,i:this.kab.length,bombe:0})}
 get papMax(){return 8+Math.floor(this.l('pap')*.5)}
 get stock(){return Math.ceil(this.kab.length/4)}
 team(){const z=(id,s)=>{const l=this.l(id);return l?1+s.filter(x=>l>=x).length:0};const soll={putz:z('putz',[8,18,32,48]),rohr:z('rohr',[14,34]),tuer:z('tuer',[18])};for(const a in soll)while(this.pers.filter(p=>p.art===a).length<soll[a])this.pers.push({art:a,x:RX,y:SOCKEL,z:ZG,weg:[],st:'frei',t:0,kab:-1,ry:0,geh:0,id:this.nid++,rast:-3.3+R()*6})}
 neuerOrt(voll=true){const S=this.S;this.nid=this.nid||1;if(voll){S.up={};S.ruf=0;S.kess=0;if(this.tr('kabi'))S.up.kab=min(16,this.tr('kabi')*2);if(this.tr('team'))for(const p of PERS)S.up[p.id]=this.tr('team')*4;S.geld+=(S.ort?150:0)*this.kost()*10**min(4,this.tr('start'));S.start=1;S.g=0}
  this.kab=[];this.gaeste=[];this.pers=[];this.kabinen();this.team();this.tN=1;this.tK=0;this.tSpion=60;this.tKeim=130;this.krit=0;this.rausch=0;this.disco=0;this.tDisco=70;this.zulauf=0;this.bossN=26;this.boss=null;this.duell=false;this.zahl=[];this.zeit=0;this.wieder=0;this.tVip=45;this.vipG=null;this.tOrt=75;this.kugeln=[];this.kette=0;this.tKette=0;this.tAster=0;this.nach=[];this.tAuto=1;this.tStern=150;this.stern=0;for(const k of ['dopp','hetz','matsch','schwebe','koch'])this[k]=0;this.schub=0;this.tSchub=0}
 /* Wert eines Gastes */
 faktor(){const S=this.S,an=o=>Object.keys(o).length;return (1+.15*S.pump)*(1+.6*this.tr('gold'))*(1+.03*an(S.fund))*(1+.02*an(S.orden))*(1+.02*an(S.stamm))*(1+.005*an(S.witz||{}))*(this.d('neon')?1.2:1)*(this.d('kron')?1.25:1)*(this.bonus||1)*(this.lab('schall')?1.25:1)*(this.lab('heiz')?1.4:1)*(this.lab('nerz')?1.6:1)*(this.lab('thron')?3:1)}
 basis(){const l=i=>this.l(i);return this.wert()*(1+.25*l('schu'))*2**meil(l('schu'))*(1+.05*l('pap'))*1.15**meil(l('pap'))*(1+.07*l('bril'))*1.2**meil(l('bril'))*(1+.08*l('auto'))*1.25**meil(l('auto'))*this.faktor()}
 eintritt(){return this.basis()*PREIS[this.S.preis][1]*(this.rausch>0?2:1)*(this.disco>0?2:1)*(this.dopp>0?2:1)}
 /* Gäste pro Sekunde */
 andrang(){return min(3,.42*(1+.11*this.l('werb')))*PREIS[this.S.preis][3]*(this.ort.andrang||1)*(1+.2*this.tr('andrang'))*(this.zulauf>0?1.9:1)*(this.d('laser')?1.15:1)*(this.d('zepp')?1.1:1)}
 get rufZiel(){return Math.round(60+105*this.S.ort+20*this.S.ort**2)}
 rufPlus(n){if(this.duell)return;const S=this.S,v=S.ruf;S.ruf=max(0,min(this.rufZiel,S.ruf+n));if(v<this.rufZiel&&S.ruf>=this.rufZiel)this.sag('bereit')}
 rein(n,x,y,z,art='geld'){const S=this.S;S.geld+=n;S.lauf+=n;S.all+=n;if(art!=='gross')this.summe=(this.summe||0)+n;this.sag(art,{n,x,y,z})}
 sek(n){return max(S0(this)*n,this.basis()*n*.25)}
 frei(k){return !k.gast&&!k.res&&k.dreck<1&&k.papier>0&&!k.zu&&!k.kaputt}
 weg(g,x,y,z){const w=g.weg;let cx=g.x,cy=g.y;if(w.length){const e=w[w.length-1];cx=e.x;cy=e.y}if(Math.abs(cy-y)<=.05&&(w.length?w[w.length-1].z:g.z)<ZT+.1)w.push({x:cx,y:cy,z:ZG});if(Math.abs(cy-y)>.05){if(Math.abs(cx-RX)>.05){w.push({x:cx,y:cy,z:cy<1?ZQ-.6:ZG});w.push({x:RX,y:cy,z:ZG})}w.push({x:RX,y,z:ZG,rohr:1})}if(Math.abs(y)>.5||z<2){w.push({x,y,z:ZG})}w.push({x,y,z})}
 neuGast(art){const g={id:this.nid++,art,x:R()<.7?-15:15,y:0,z:3.5+R()*.5,weg:[],st:'an',t:0,druck:.1+R()*.4,laune:1,ry:0,geh:0,seed:R(),wart:0,kab:-1,tr:0};this.gaeste.push(g);return g}
 schlange(){return this.gaeste.filter(g=>g.st==='an'||g.st==='warte').sort((a,b)=>a.platz-b.platz)}
 step(dt){const S=this.S,o=this.ort;this.zeit+=dt;S.stu+=dt;for(const k of ['rausch','disco','zulauf','wieder','dopp','hetz','matsch','schwebe','koch'])this[k]=max(0,this[k]-dt);for(const k of ['geld','lauf','all'])if(!(S[k]<1e300))S[k]=1e300;for(const k in S.cd)S.cd[k]=max(0,S.cd[k]-dt);
  if(S.fil){const n=S.fil*dt;S.geld+=n;S.lauf+=n;S.all+=n}
  // Labor
  if(S.labz){S.labz.t-=dt;if(S.labz.t<=0){S.lab[S.labz.id]=1;const id=S.labz.id;S.labz=null;this.sag('labor',{id})}}
  if(this.lab('disco')){this.tDisco-=dt;if(this.tDisco<0){this.tDisco=100;this.disco=14;this.sag('disco')}}
  // Kessel
  if(S.kess>=100&&!this.duell){if(this.lab('ventil'))this.spuelen(true);else{this.krit+=dt;if(this.krit>9)this.platzt()}}else this.krit=0;
  const q=this.schlange();
  // Neue Gäste
  if(!this.duell){this.tN-=dt*this.andrang();if(this.tN<0){this.tN=.6+R()*.8;if(q.length<min(13,4+this.kab.length*1.5))this.ortsgast()}
   this.tSpion-=dt;if(this.tSpion<0){this.tSpion=75+R()*45;if(S.ort>0||S.ruf>this.rufZiel*.4)this.spion()}
   this.tVip-=dt;if(this.tVip<0){this.tVip=(85+R()*40)*(this.d('teppich')?.5:1);if(!this.vipG&&S.g>12)this.vip()}
   this.tOrt-=dt;if(this.tOrt<0){this.tOrt=120+R()*50;this.ortsding()}
   if(this.schub>0&&(this.tSchub-=dt)<0){this.tSchub=.4;this.schub--;this.ortsgast()}
   if(this.matsch>0)for(const k of this.kab)if(!k.gast)k.dreck=min(1,k.dreck+dt*.035);if(this.koch>0)S.kess=min(100,S.kess+dt*9);
   this.tStern-=dt;if(this.tStern<0){this.tStern=240+R()*90;if(S.g>30&&!this.stern){this.stern=1;this.sag('stern')}}
   this.tKeim-=dt;if(this.tKeim<0){this.tKeim=170+R()*60;this.keim()}
   if(S.g>=this.bossN&&!this.boss&&q.length){this.bossN=S.g+42+(R()*12|0);this.bossRein()}}
  // Kasse
  this.tK-=dt;q.forEach((g,i)=>{g.slot=i;if(g.st==='warte'||g.st==='an'){const x=KX-.55-i*.56;if(g.st==='warte'&&(Math.abs(g.zx-x)>.01)){g.zx=x;g.weg=[{x,y:0,z:ZQ}]}}});
  const v=q[0];if(v&&v.st==='warte'&&!v.weg.length&&this.tK<0&&!this.duell){const k=this.best();if(k){this.tK=.32;this.zahlt(v,k)}}
  // Geht gar keine Kabine mehr, packt Manni selbst an
  if(!this.duell&&!this.kab.some(k=>this.frei(k)||k.gast||k.res)){this.tNot=(this.tNot||0)+dt;if(this.tNot>6){this.tNot=2;const k=this.kab.find(k=>!k.zu&&!k.kaputt)||this.kab[0];k.zu=k.kaputt=0;k.dreck=0;k.papier=max(k.papier,4);this.sag('not',{k})}}else this.tNot=0;
  this.chaos(dt);this.tAuto-=dt;if(this.tAuto<0){this.tAuto=.6;if(!this.duell)this.chef()}
  for(const g of this.gaeste)this.gast(g,dt);this.gaeste=this.gaeste.filter(g=>g.st!=='weg');
  for(const p of this.pers)this.arbeit(p,dt);
  for(const k of this.kab){k.neu=min(1,k.neu+dt*1.6);const auf=k.gast&&(k.gast.st==='sitz'||k.gast.st==='bombe')?0:1;if(k.kokel>0||k.turm)k.tuer=1;k.tuer+=(auf-k.tuer)*min(1,dt*9);if(k.fund){k.fund.t-=dt;if(k.fund.t<0)k.fund=null}}
  // Einnahmen je Sekunde
  this.tS=(this.tS||0)+dt;if(this.duell)this.tS=this.summe=0;if(this.tS>1){const e=(this.summe||0)/this.tS;S.eps+=(e-S.eps)*(1-Math.exp(-this.tS/18));this.summe=0;this.tS=0}
 }
 ortsgast(){const a=Object.entries(this.ort.g),s=a.reduce((x,y)=>x+y[1],0);let r=R()*s,art='normal';for(const[k,w]of a){r-=w;if(r<0){art=k;break}}const g=this.neuGast(art);if(this.schub>0&&this.S.ort%8===0)g.x=-9;g.platz=this.zeit;this.stell(g);return g}
 vorn(g){const q=this.schlange().filter(x=>x!==g);g.platz=q.length?q[0].platz-.01:this.zeit;this.stell(g)}
 /* Stammgast mit Wunsch. Erfüllt = Goldrolle */
 vip(){const S=this.S,l=this.vips||[];if(!l.length)return;let f=l.map((_,i)=>i).filter(i=>l[i].w!=='spuel'||S.kess>50);const neu=f.filter(i=>!S.stamm[i]);if(neu.length&&R()<.75)f=neu;const i=f[R()*f.length|0],g=this.neuGast('vip');g.vip=l[i];g.vi=i;g.ok=0;g.druck=.2;this.vipG=g;this.vorn(g);this.sag('vip',{g})}
 vipSitzt(g){const k=this.kab[g.kab],w=g.vip.w;g.t=w==='spuel'||w==='klopf'?15:8;if(w==='sauber')g.ok=k.dreck<.2;else if(w==='papier')g.ok=k.papier>=this.papMax*.6;else if(w==='schnell')g.ok=g.wart<15;else if(w==='druck')g.ok=this.S.kess>=50;this.sag('vipsitzt',{g})}
 vipEnde(g){const S=this.S;this.vipG=null;const neu=g.ok&&!S.stamm[g.vi];if(g.ok){S.stamm[g.vi]=(S.stamm[g.vi]||0)+1;S.z.vip=(S.z.vip||0)+1;this.rollen(neu?2:1);this.rufPlus(this.rufZiel*.04);this.rein(this.sek(20),g.x,g.y+2,0,'gross')}this.sag('vipweg',{g,neu})}
 /* Jeder Standort hat sein eigenes Spektakel */
 ortsding(){const o=this.S.ort%8;if(o===0){this.schub=9;this.dopp=20}else if(o===1){this.schub=12;this.dopp=18;this.hetz=18}else if(o===2)this.matsch=18;else if(o===3)for(const k of this.kab)k.papier=Math.ceil(k.papier*.5);else if(o===5){const g=this.neuGast('koenig');g.druck=0;this.vorn(g)}else if(o===6)this.schwebe=17;else if(o===7)this.koch=14;this.S.z.spekt=(this.S.z.spekt||0)+1;this.sag('ortsding',{o})}
 fang(g){if(!(this.schwebe>0)||g.fang===this.S.z.spekt)return 0;g.fang=this.S.z.spekt;this.S.z.ding=(this.S.z.ding||0)+1;this.rein(this.basis()*3,g.x,g.y+2,g.z+.5,'lohn');return 1}
 beute(x,y,z,m=3){this.S.z.ding=(this.S.z.ding||0)+1;this.rein(this.sek(m),x,y,z,'gross')}
 stell(g){const i=this.schlange().length-1,x=KX-.55-i*.56;g.zx=x;g.weg=[{x:x-.8,y:0,z:g.z},{x,y:0,z:ZQ}];g.ziel='warte'}
 best(){const f=this.kab.filter(k=>this.frei(k));if(!f.length)return null;return f.sort((a,b)=>a.dreck-b.dreck+(a.i-b.i)*.02)[0]}
 zahlt(g,k){const S=this.S,a=ART[g.art];g.st='geh';g.kab=k.i;k.res=g;const n=g.art==='koenig'?this.sek(40):this.eintritt()*a.wert;g.bez=n;S.g++;S.gaeste++;this.rein(n,KX,1.5,ZQ,g.art==='koenig'?'gross':'kasse');g.weg=[];g.x<KX&&g.weg.push({x:KX+.1,y:0,z:2});g.weg.push({x:RX,y:0,z:ZG});const y=kabY(k.i);g.weg.push({x:RX,y,z:ZG,rohr:1},{x:kabX(k.i),y,z:ZG},{x:kabX(k.i),y,z:ZT-.1,f:'rein'},{x:kabX(k.i),y,z:ZS});g.ziel='sitz'}
 tempo(g){let v=2.1*(ART[g.art]?.lahm||1)*(this.ort.eile||1)*(this.lab('orkan')?1.25:1)*(1+.008*this.l('spuel'));if(g.st==='an')v*=1.5;if(this.hetz>0)v*=1.6;if(g.art==='boss')v=1.6;if(g.art==='spion')v=1.5;return v}
 lauf(g,dt,v){let r=v*dt;g.rohr=0;while(r>0&&g.weg.length){const w=g.weg[0],sp=w.rohr?5:1,dx=w.x-g.x,dy=w.y-g.y,dz=w.z-g.z,d=Math.hypot(dx,dy,dz);if(w.rohr)g.rohr=1;if(d<=r*sp){g.x=w.x;g.y=w.y;g.z=w.z;r-=d/sp;if(w.f)g.st=w.f;g.weg.shift()}else{g.x+=dx/d*r*sp;g.y+=dy/d*r*sp;g.z+=dz/d*r*sp;if(!w.rohr&&d>.02)g.zry=Math.atan2(dx,dz);r=0}}
  g.lauft=g.weg.length>0;if(g.lauft&&!g.rohr)g.geh+=dt*v*4.2;let a=(g.zry??0)-g.ry;a=Math.atan2(Math.sin(a),Math.cos(a));g.ry+=a*min(1,dt*12)}
 dauer(g){return g.art==='boss'?14:max(1.4,6.5*ART[g.art].sitz/(1+.05*this.l('spuel'))*(this.lab('teleport')?.65:1)*.85**min(8,this.tr('tempo')))}
 gast(g,dt){const S=this.S,o=this.ort;if(g.st==='flug'){g.vy-=9.8*dt*(o.schwer||1);g.y+=g.vy*dt;g.x+=g.vx*dt;g.z+=g.vz*dt;g.dreh=(g.dreh||0)+dt*7;if(g.y<0&&g.vy<0){g.feuer=0;if(g.retour){g.retour=0;g.y=0;g.dreh=0;g.st='an';g.platz=this.zeit;this.stell(g);this.sag('klatsch',{x:g.x,z:g.z,leise:1});return}g.y=0;g.st='ab';g.dreh=0;g.weg=[{x:g.x<0?-16:16,y:0,z:3.6}];g.ziel='weg';this.sag('klatsch',{x:g.x,z:g.z})}return}
  if(g.st==='rakete')return this.rakete(g,dt);
  const ging=g.weg.length>0;this.lauf(g,dt,this.tempo(g));
  if(!g.weg.length&&ging){const z=g.ziel;
   if(z==='warte'&&g.st==='an'){g.st='warte';g.zry=.5}
   else if(z==='sitz'&&g.st==='rein'){const k=this.kab[g.kab];g.st='sitz';g.zry=0;k.res=null;k.gast=g;g.t=this.dauer(g);g.pp=.5;if(g.vip)this.vipSitzt(g);if(g.art!=='boss'&&R()<ART[g.art].hock){g.hock=1;g.t+=24}this.sag('setz',{g,k});}
   else if(z==='wasch'){g.st='wasch';g.t=.9;g.zry=Math.PI}
   else if(z==='abfluss'){g.st='abfluss';g.t=0}
   else if(z==='weg')g.st='weg';
   else if(z==='spion'){g.st='bombe';g.t=5;g.zry=0;const k=this.kab[g.kab];k.res=null;k.gast=g}
   else if(z==='keim')this.pruef(g)}
  if(g.st==='warte'||g.st==='an'){g.wart+=dt;if(g.st==='warte'&&!this.duell&&!g.vip&&g.art!=='koenig')g.druck+=dt/55*(this.d('palme')?.75:1);if(g.druck>=1&&!g.boss){g.st='ab';g.ziel='weg';g.nass=1;g.weg=[{x:g.x,y:0,z:3.7},{x:-16,y:0,z:3.7}];this.rufPlus(-.3);S.z.pfuetze=(S.z.pfuetze||0)+1;this.sag('pfuetze',{x:g.x,z:g.z,g})}}
  else if(g.st==='sitz'){g.t-=dt;g.pp-=dt;if(g.pp<0){g.pp=(g.hock?4:1)+R()*1.6;if(!g.hock)this.sag('pups',{g})}
   if(g.hock&&this.lab('schleuder')&&g.t<14){this.schleuder(g);return}
   if(g.boss){if(g.t<0)this.bossEnde(R()<.5,true);return}
   if(g.t<0)this.fertig(g)}
  else if(g.st==='raus'){const k=this.kab[g.kab];if(k&&k.gast===g&&g.z>ZT+.35)k.gast=null}
  else if(g.st==='wasch'){g.t-=dt;if(g.t<0){const y=g.y;g.st='raus';g.weg=[{x:AX,y,z:ZG}];g.ziel='abfluss'}}
  else if(g.st==='abfluss'){g.t+=dt;g.dreh=(g.dreh||0)+dt*16;g.y-=dt*7;if(g.y<=0){g.y=0;g.dreh=0;g.st='ab';g.z=1.6;g.weg=[{x:AX,y:0,z:3.3},{x:-16,y:0,z:3.7}];g.ziel='weg';this.sag('plopp',{x:AX})}}
  else if(g.st==='bombe'){g.t-=dt;if(g.t<0){const k=this.kab[g.kab],f=g.kab>>2;k.gast=null;for(const q of this.kab)if(q.i>>2===f){q.dreck=max(q.dreck,1)}this.rufPlus(-this.rufZiel*.04);this.sag('bombe',{x:g.x,y:g.y});g.st='raus';g.weg=[];this.weg(g,RX,0,ZG);g.weg.push({x:16,y:0,z:3.6});g.ziel='weg'}}}
 fertig(g,ohne){const S=this.S,k=this.kab[g.kab],a=ART[g.art],o=this.ort;if(g.vip)this.vipEnde(g);g.st='raus';const sauber=1-k.dreck;let l=.55+.45*sauber-min(.35,g.wart/90)+(this.l('bril')>10?.06:0);l=max(.1,min(1,l));g.laune=l;
  if(!(this.lab('roboter')&&R()<.2))k.dreck=min(1,k.dreck+.17*a.dreck*(o.dreck||1)*(.7+R()*.6));if(!this.lab('butler'))k.papier--;
  S.spuel++;if(!this.lab('loch')&&R()<.032*a.dreck*(o.stopf||1)*(this.lab('vakuum')?.5:1)){k.zu=4;S.z.stopf=(S.z.stopf||0)+1;this.sag('stopf',{k})}
  S.kess=min(100,S.kess+100/(20+1.3*this.kab.length)*(this.d('brunnen')?1.25:1));
  const st=Math.round(1+l*4);this.rufPlus((st/5)*PREIS[S.preis][2]*this.rufMal());if(st===5)S.z.fuenf=(S.z.fuenf||0)+1;
  const tip=g.bez*.18*l*(1+.02*this.l('bril'))*(this.lab('seife')?1.5:1)*(this.d('aqua')?1.25:1);this.rein(tip,g.x,g.y+1.6,ZT,'tipp');this.sag('fertig',{g,k,st});
  if(!k.fund&&R()<(this.d('statue')?.052:.026))k.fund={t:22,n:this.fundN?this.fundN():0};
  if(!g.vip&&g.art!=='koenig'){const a=this.wasKommt();if(a&&this.schiss(g,k,a))return}
  const y=kabY(g.kab);g.weg=[{x:kabX(g.kab),y,z:ZG},{x:WX,y,z:ZG},{x:WX,y,z:-.35}];g.ziel='wasch'}
 rufMal(){return (this.S.gericht==='tee'?1.2:1)*(this.lab('duft')?1.15:1)*(this.lab('brunnen')?1.3:1)*(this.d('musik')?1.15:1)*(1+.3*this.tr('ruf'))*(this.rausch>0?1.5:1)}
 schleuder(g){const k=this.kab[g.kab];if(k){k.gast=null;k.dreck=min(1,k.dreck+.2)}g.st='flug';g.vy=13+R()*4;g.vx=(R()-.5)*7;g.vz=5+R()*2;g.hock=0;this.S.z.flug=(this.S.z.flug||0)+1;this.sag('flug',{g})}
 /* ---------- Schissarten ---------- */
 get gericht(){return GERICHT.find(x=>x.id===this.S.gericht)||GERICHT[0]}
 chance(){return min(.75,(.07+.016*this.l('scharf'))*this.gericht.c)}
 wurf(s){const a=Object.entries(s),m=a.reduce((x,y)=>x+y[1],0);let r=R()*m;for(const[k,w]of a){r-=w;if(r<0)return k}return a[0]?.[0]}
 wasKommt(){return R()<this.chance()?this.wurf(this.gericht.s):null}
 schiss(g,k,a){const S=this.S,x=g.x,y=g.y;if(!k)return 0;this.kette=this.tKette>0?this.kette+1:1;this.tKette=4;S.z['s_'+a]=(S.z['s_'+a]||0)+1;S.z.schiss=(S.z.schiss||0)+1;S.z.kette=max(S.z.kette||0,this.kette);
  const n=this.eintritt()*SCHISS[a].w*(1+.12*this.l('scharf'))*(1+.25*min(12,this.kette-1));this.rein(n,x,y+1.9,.4,'schissgeld');S.kess=min(100,S.kess+4);this.sag('schiss',{g,k,a,n,kette:this.kette});
  if(this.kette>=6&&this.tAster<=0)this.schissaster();
  if(a==='strahl'){k.gast=null;k.dreck=min(1,k.dreck+.25);g.st='rakete';g.t=0;g.x0=x;g.y0=y;g.w0=R()*6;g.zry=0;g.ry=0;g.wert=n*.5;return 1}
  if(a==='scharf'){k.gast=null;k.dreck=min(1,k.dreck+.3);g.st='flug';g.feuer=1;g.vy=19+R()*4;g.vx=(R()-.5)*6;g.vz=5;k.kokel=6;S.z.flug=(S.z.flug||0)+1;return 1}
  if(a==='sprueh'){k.dreck=1;for(const q of this.kab)if(q!==k&&q.i>>2===k.i>>2&&Math.abs(q.i-k.i)<=1)q.dreck=min(1,q.dreck+.4);return 0}
  if(a==='kanone'){k.dreck=min(1,k.dreck+.2);this.kugeln.push({x,y:y+.6,z:ZT+.4,vx:(R()-.5)*2.5,vy:2.5+R()*2,vz:5.2,t:0});return 0}
  if(a==='eis'){k.zu=6;k.turm=.01;return 0}return 0}
 /* Gast reitet auf dem eigenen Strahl ums Haus */
 rakete(g,dt){g.t+=dt;const t=g.t,T=3.8,top=this.stock*FH+3.2;if(t<.45){g.z+=dt*9;g.y+=dt*2.2;g.vx=0}else{const u=(t-.45)/(T-.45),zx=Math.sin(g.w0+t*2.9)*4.3,zy=g.y0+1+(top-g.y0)*u+Math.sin(t*4.1+g.w0)*.9,zz=3+Math.cos(t*2.9+g.w0)*.9,e=min(1,dt*3.4),ox=g.x;g.x+=(zx-g.x)*e;g.y+=(zy-g.y)*e;g.z+=(zz-g.z)*e;g.vx=(g.x-ox)/dt;if(R()<dt*1.6){const k=this.kab[R()*this.kab.length|0];if(!k.gast)k.dreck=min(1,k.dreck+.12)}}if(t>T){g.st='flug';g.vy=7;g.vx=(R()-.5)*8;g.vz=3}}
 abschuss(g){if(g.st!=='rakete')return 0;g.st='flug';g.vy=9;g.vx=(R()-.5)*10;g.vz=4;this.S.z.ding=(this.S.z.ding||0)+1;this.rein(g.wert,g.x,g.y+1,g.z,'schissgeld');return 1}
 schissaster(){this.tAster=45;this.kette=0;this.S.z.aster=(this.S.z.aster||0)+1;let i=0;for(const k of this.kab)if(k.gast&&k.gast.st==='sitz'&&!k.gast.boss&&!k.gast.vip)this.nach.push([.5+(i++)*.16,k.gast]);this.rein(this.sek(30),0,this.stock*FH+2,2,'gross');this.rausch=max(this.rausch,10);this.sag('schissaster',{n:i})}
 chaos(dt){this.tKette-=dt;this.tAster-=dt;for(const q of this.nach)q[0]-=dt;const da=this.nach.filter(q=>q[0]<=0);this.nach=this.nach.filter(q=>q[0]>0);for(const[,g]of da){const k=this.kab[g.kab];if(g.st==='sitz'&&k?.gast===g){g.hock=0;if(!this.schiss(g,k,this.wurf({strahl:4,scharf:3,sprueh:2,kanone:2})))g.t=.05}}
  for(const k of this.kab){if(k.turm)k.turm=k.zu?min(1,k.turm+dt*.8):0;if(k.kokel>0)k.kokel-=dt}
  for(const b of this.kugeln){b.t+=dt;b.vy-=9.8*dt*(this.ort.schwer||1);b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=min(b.z+b.vz*dt,ZQ+.2);if(b.y<.9){b.weg=1;let n=0;for(const g of this.gaeste)if(g.st==='warte'&&!g.vip&&g.art!=='koenig'&&Math.abs(g.x-b.x)<1.7){const s=Math.sign(g.x-b.x)||1;g.st='flug';g.retour=1;g.vy=5+R()*4;g.vx=s*(1+R()*3);g.vz=.3+R();n++}this.S.z.kegel=(this.S.z.kegel||0)+n;if(n)this.rein(this.eintritt()*2*n,b.x,1.6,ZQ,'schissgeld');this.sag('treffer',{x:b.x,z:b.z,n})}}this.kugeln=this.kugeln.filter(b=>!b.weg)}
 sternEnde(gut){if(!this.stern)return;this.stern=0;const S=this.S;if(gut){S.z.stern=(S.z.stern||0)+1;this.rollen(2);const n=this.sek(60);this.rein(n,0,this.stock*FH+4,2,'gross');this.rufPlus(this.rufZiel*.05);this.sag('sternweg',{n})}else{for(const k of this.kab)k.dreck=max(k.dreck,.7);for(const g of this.gaeste)if(g.st==='warte'&&!g.vip&&g.art!=='koenig'){g.st='flug';g.retour=1;g.vy=7+R()*5;g.vx=(R()-.5)*7;g.vz=.5+R()}for(const k of this.kab)if(k.gast&&k.gast.st==='sitz'&&!k.gast.boss&&!k.gast.vip)this.nach.push([R()*1.2,k.gast]);this.sag('sternrums')}}
 /* ---------- Führungsetage ---------- */
 autoPreis(a){return Math.ceil(a.k*this.kost(a.o))}
 einstellen(id){const a=AUTO.find(x=>x.id===id),S=this.S,p=this.autoPreis(a);if(S.auto[id]||S.ort<a.o&&S.ortMax<a.o||S.geld<p)return 0;S.geld-=p;S.auto[id]=1;S.aus[id]=0;this.sag('auto',{a});return 1}
 an(id){return !!this.S.auto[id]&&!this.S.aus[id]}
 tat(id,n=1){this.S.z['a_'+id]=(this.S.z['a_'+id]||0)+n}
 kaufAuto(li,w,id){const S=this.S;for(let i=0;i<8;i++){let b=null,bs=1e300,bp=0;for(const u of li){if(u.max&&this.l(u.id)>=u.max)continue;const p=this.preisVon(u);if(p/w[u.id]<bs){bs=p/w[u.id];b=u;bp=p}}if(!b||bp>S.geld*(id==='personal'&&!this.l(b.id)?1:S.autoG))return;this.stumm=1;const n=this.kauf(b.id,1);this.stumm=0;if(!n)return;this.tat(id)}}
 chef(){const S=this.S;
  if(this.an('personal'))this.kaufAuto(PERS,{putz:2,rohr:1,tuer:.6},'personal');
  if(this.an('einkauf'))this.kaufAuto(S.gericht==='tee'?UP:[...UP,SCHARF],{kab:3,werb:1.8,schu:1.3,pap:.9,bril:1,spuel:1.2,auto:1,scharf:.5},'einkauf');
  if(this.an('kessel')&&!(this.vipG?.vip.w==='spuel'&&this.vipG.st!=='raus')&&(S.autoK>=100?this.krit>2.5:S.kess>=S.autoK)){if(this.spuelen())this.tat('kessel')}
  if(this.an('labor')&&!S.labz){const l=LAB.find(l=>!S.lab[l.id]&&S.ort>=l.o&&S.geld>=this.labPreis(l));if(l&&this.labor(l.id))this.tat('labor')}
  if(this.an('fies')&&S.ruf<this.rufZiel){const f=FIES.find(f=>!(S.cd[f.id]>0)&&S.geld>this.sek(f.k)*3);if(f&&this.fies(f.id)!==null)this.tat('fies')}
  if(this.an('sammel'))for(const k of this.kab)if(k.fund&&!(k.gast&&k.gast.st==='bombe')){this.tipp(k.i);this.tat('sammel');break}
  if(this.an('witz')&&!(S.cd.witz>0)&&!this.boss)this.sag('awitz');
  if(this.an('preis')){const p=S.ruf<this.rufZiel?0:2;if(p!==S.preis){S.preis=p;this.tat('preis');this.sag('preis')}}
  if(this.an('filial'))for(let i=0;i<S.filn.length;i++)if(S.filn[i].l<5&&this.filPreis(S.filn[i])<S.geld*.4){this.stumm=1;this.filAusbau(i);this.stumm=0;this.tat('filial');break}
  const v=this.vipG;if(v&&this.an('vip')){if(v.st==='warte'||v.st==='an'){const k=this.kab.find(k=>!k.gast&&!k.res&&!k.zu&&!k.kaputt);if(k){if(v.vip.w==='sauber')for(const q of this.kab)if(!q.gast)q.dreck=min(q.dreck,.1);if(v.vip.w==='papier')for(const q of this.kab)q.papier=this.papMax;k.dreck=min(k.dreck,.15);k.papier=max(k.papier,3)}}else if(v.st==='sitz'&&!v.ok){if(v.vip.w==='klopf'){this.tipp(v.kab);this.tat('vip')}else if(v.vip.w==='spuel'&&this.spuelen())this.tat('vip')}}}
 /* Große Spülung: zu früh bringt wenig, kurz vor dem Platzen am meisten */
 spuelen(auto){const S=this.S;if(S.kess<40)return 0;const p=S.kess/100,krit=S.kess>=100&&!auto,n=Math.ceil(this.kab.length*(p>=.85?1:p*.7));[...this.kab].sort((a,b)=>b.dreck-a.dreck).slice(0,n).forEach(k=>{k.dreck=0;if(p>=.85)k.zu=0});const m=(krit?45:p>=.85?25:p*10)*(auto?.5:1)*(1+.75*this.tr('kess'))*(this.d('ente')?1.5:1)*(this.koch>0?2:1);if(this.vipG?.st==='sitz'&&this.vipG.vip.w==='spuel')this.vipG.ok=1;this.koch=0;const g=this.sek(m);this.rein(g,0,this.stock*FH+3,1,'gross');if(p>=.85)this.rausch=krit?16:10;S.gross++;if(krit)S.z.perfekt=(S.z.perfekt||0)+1;S.kess=0;this.krit=0;this.sag('spuelung',{p,krit,g});return p}
 platzt(){const S=this.S;S.kess=0;this.krit=0;for(const k of this.kab){k.dreck=1;if(k.gast&&k.gast.st==='sitz'&&!k.gast.boss&&!k.gast.vip)this.schleuder(k.gast)}this.rufPlus(-this.rufZiel*.05);S.z.knall=(S.z.knall||0)+1;this.sag('rohrknall')}
 /* Tippen auf eine Kabine. Gibt zurück, was passiert ist */
 tipp(i){const k=this.kab[i],S=this.S;if(!k)return null;const g=k.gast;
  if(g&&g.st==='bombe'){g.hp=(g.hp??3)-1;if(g.hp<=0){k.gast=null;g.st='flug';g.vy=12;g.vx=5;g.vz=6;S.spione++;const n=this.sek(14);this.rein(n,g.x,g.y+2,0,'gross');this.rufPlus(this.rufZiel*.03);this.sag('erwischt',{g,n})}return'spion'}
  if(k.fund){const n=k.fund.n;k.fund=null;const neu=!S.fund[n];S.fund[n]=(S.fund[n]||0)+1;if(!neu)this.rein(this.sek(8),kabX(i),kabY(i)+1.6,0,'gross');this.sag('fund',{n,neu,i});return'fund'}
  if(k.kaputt||k.zu){const w=k.kaputt?'kaputt':'zu';k[w]--;if(!k[w]){S.z.pumpen=(S.z.pumpen||0)+1;this.lohn(i,3);this.sag('freigepumpt',{i})}return'pump'}
  if(g&&g.hock&&g.st==='sitz'){g.klopf=(g.klopf||0)+1;if(g.klopf>=2){g.hock=0;g.t=min(g.t,.5);S.z.klopf=(S.z.klopf||0)+1;this.lohn(i,1)}return'klopf'}
  if(g&&g.vip&&g.st==='sitz'){g.kl=(g.kl||0)+1;if(g.vip.w==='klopf'&&g.kl>=2&&!g.ok){g.ok=1;g.t=min(g.t,2)}return'vip'}
  if(g&&g.st==='sitz'&&!g.boss){if(g.t>1&&!g.ruf){g.ruf=1;g.t*=.6;return'druck'}return null}
  if(k.papier<=2&&!this.lab('butler')){k.papier=this.papMax;this.lohn(i,1);S.z.papier=(S.z.papier||0)+1;return'papier'}
  if(k.dreck>.2){k.dreck=0;S.putz++;this.lohn(i,1);return'putz'}return null}
 lohn(i,m){this.combo=this.zeit-(this.tC??-9)<2.6?min(20,(this.combo||0)+1):1;this.tC=this.zeit;this.S.z.combo=max(this.S.z.combo||0,this.combo);this.rein(this.basis()*.7*m*(this.matsch>0?4:1)*(1+.15*(this.combo-1)),kabX(i),kabY(i)+1.5,0,'lohn')}
 vor(g){if(g.st!=='warte'||g.vor||g.boss)return false;g.vor=1;const q=this.schlange();if(q[0]===g)return false;g.platz=q[0].platz-.01;this.S.z.vor=(this.S.z.vor||0)+1;return true}
 arbeit(p,dt){const lv=this.l(p.art),v=(2.2+.05*lv)*(this.ort.eile||1);this.lauf(p,dt,v);if(p.weg.length)return;
  if(p.st==='hin'){const k=this.kab[p.kab];p.st='tut';p.t={putz:2,rohr:3.2,tuer:.8}[p.art]/(1+.06*lv);p.zry=Math.PI;if(p.art!=='tuer')k.putzt=1;if(p.art==='putz'&&k.gast){p.st='frei';k.putzt=0;k.jp=0}}
  else if(p.st==='tut'){p.t-=dt;if(p.t<0){const k=this.kab[p.kab];if(p.art==='putz'){if(!k.gast){k.dreck=0;k.papier=this.papMax}k.jp=0}else if(p.art==='rohr'){k.zu=0;k.kaputt=0;k.jr=0}else{k.jt=0;const g=k.gast;if(g&&g.hock){g.hock=0;g.t=.4}if(g&&g.st==='bombe'){g.hp=0;this.tipp(k.i)}}k.putzt=0;p.st='frei';p.t=0}}
  else if((p.t-=dt)<0){p.t=.35;let j=null;const nah=(a,f)=>{let b=1e9;for(const k of this.kab)if(f(k)){const d=Math.abs(kabY(k.i)-p.y)*1.4+Math.abs(kabX(k.i)-p.x);if(d<b){b=d;j=k}}if(j)j[a]=1};
   if(p.art==='putz')nah('jp',k=>!k.jp&&!k.gast&&!k.res&&!k.zu&&!k.kaputt&&(k.dreck>.45||k.papier<=1));else if(p.art==='rohr')nah('jr',k=>!k.jr&&(k.zu||k.kaputt));else nah('jt',k=>!k.jt&&k.gast&&((k.gast.hock&&k.gast.t<19)||k.gast.st==='bombe'));
   if(j){p.kab=j.i;p.st='hin';this.weg(p,kabX(j.i),kabY(j.i),p.art==='tuer'?.1:ZT-.35)}else if(R()<.12){p.rast=-3+R()*6;this.weg(p,p.rast,p.y<1?SOCKEL:p.y,1)}}}
 spion(){const k=this.best();if(!k)return;const g=this.neuGast('spion');g.x=15;g.kab=k.i;k.res=g;const y=kabY(k.i);g.st='geh';g.weg=[{x:5.6,y:0,z:3.5},{x:RX,y:0,z:ZG},{x:RX,y,z:ZG,rohr:1},{x:kabX(k.i),y,z:ZG},{x:kabX(k.i),y,z:ZT-.1,f:'rein'},{x:kabX(k.i),y,z:ZS}];g.ziel='spion';this.sag('spion',{g})}
 keim(){const g=this.neuGast('keim');g.x=15;g.st='geh';g.liste=[...this.kab].sort(()=>R()-.5).slice(0,min(4,this.kab.length)).map(k=>k.i).sort((a,b)=>a-b);g.sum=0;g.n=0;g.weg=[{x:5.6,y:0,z:3.5},{x:RX,y:0,z:ZG}];g.ziel='keim';this.sag('keim',{g})}
 pruef(g){const S=this.S;if(g.cur!=null){const k=this.kab[g.cur];g.sum+=max(k.dreck,k.zu?1:0);g.n++;this.sag('pruef',{g,k,d:k.dreck})}
  if(g.liste.length){g.cur=g.liste.shift();this.weg(g,kabX(g.cur),kabY(g.cur),.15);g.ziel='keim'}
  else{const d=g.sum/max(1,g.n),gut=g.best||d<.4;if(gut){this.rufPlus(this.rufZiel*.08);this.rollen(1);const n=this.sek(25);this.rein(n,g.x,g.y+2,1,'gross');S.z.siegel=(S.z.siegel||0)+1;this.sag('siegel',{gut,n})}else{const n=min(S.geld*.15,this.sek(20));S.geld-=n;this.sag('siegel',{gut,n})}g.cur=null;g.weg=[];this.weg(g,RX,0,ZG);g.weg.push({x:16,y:0,z:3.6});g.ziel='weg'}}
 bestech(){const g=this.gaeste.find(g=>g.art==='keim');if(!g||g.best!=null)return null;const n=this.sek(8);if(this.S.geld<n)return null;this.S.geld-=n;const ok=R()<.7;g.best=ok?1:0;if(!ok)g.sum+=2;this.sag('bestech',{ok});return ok}
 bossRein(){const k=this.best();if(!k){this.bossN=this.S.g+2;return}const g=this.neuGast('boss');g.boss=BOSS[this.S.bosse%BOSS.length];g.x=-15;g.kab=k.i;k.res=g;const y=kabY(k.i);g.st='geh';g.weg=[{x:KX,y:0,z:3.4},{x:RX,y:0,z:ZG},{x:RX,y,z:ZG,rohr:1},{x:kabX(k.i),y,z:ZG},{x:kabX(k.i),y,z:ZT-.1,f:'rein'},{x:kabX(k.i),y,z:ZS}];g.ziel='sitz';this.boss=g;this.sag('boss',{g})}
 bossEnde(gut,auto){const g=this.boss,S=this.S;if(!g)return;this.boss=null;const k=this.kab[g.kab];k.gast=null;S.z.sitzung=(S.z.sitzung||0)+1;if(gut){S.bosse++;const n=this.sek(auto?25:60);this.rein(n,g.x,g.y+2,0,'gross');this.rufPlus(this.rufZiel*(auto?.03:.07));g.st='raus';const y=kabY(g.kab);g.boss=null;g.art='boss';g.weg=[{x:kabX(g.kab),y,z:ZG},{x:AX,y,z:ZG}];g.ziel='abfluss';k.dreck=1;if(!auto)this.rollen(1);if(!auto)k.fund={t:30,n:this.fundN?this.fundN():0};this.sag('bossgut',{g,n,auto})}else{S.bosse++;g.st='flug';g.vy=17;g.vx=(R()-.5)*5;g.vz=6;k.kaputt=5;k.dreck=1;this.sag('bossflug',{g,k,auto})}}
 /* Manni erzählt einen Witz. Gut: Ruf und Druck. Schlecht: nur Buh */
 witz(n){const S=this.S;if(S.cd.witz>0||this.duell)return null;S.cd.witz=22;const neu=!S.witz[n];S.witz[n]=(S.witz[n]||0)+1;S.z.witz=(S.z.witz||0)+1;const gut=R()<.62;if(gut){this.rufPlus(this.rufZiel*.015+.5);S.kess=min(99,S.kess+6);for(const g of this.schlange())if(!g.vip)g.druck=min(.97,g.druck+.05)}return{gut,neu}}
 fies(id){const f=FIES.find(x=>x.id===id),S=this.S,n=this.sek(f.k);if(S.cd[id]>0||S.geld<n||this.duell)return null;S.geld-=n;S.cd[id]=f.cd;const ok=R()<f.p;S.z.fies=(S.z.fies||0)+1;if(ok){if(f.ruf)this.rufPlus(this.rufZiel*f.ruf);else this.zulauf=40}else this.rufPlus(-this.rufZiel*.03);this.sag('fies',{f,ok});return ok}
 labor(id){const l=LAB.find(x=>x.id===id),S=this.S,p=this.labPreis(l);if(S.labz||S.lab[id]||S.ort<l.o||S.geld<p)return 0;S.geld-=p;S.labz={id,t:l.d,d:l.d};return 1}
 labPreis(l){return Math.ceil(l.k*this.kost(l.o)*.8**min(6,this.tr('rabatt')))}
 /* Nach dem Duell weiter zum nächsten Standort, der alte läuft als Filiale */
 weiter(){const S=this.S;{const e=S.eps*.15;S.fil+=e;S.filn.push({o:S.ort,b:e,l:0})}this.rollen(2+min(4,S.ort>>1));S.duelle++;S.ort++;S.ortMax=max(S.ortMax,S.ort);this.neuerOrt(true);this.sag('ort')}
 get pumpNeu(){return this.S.ort<3?0:Math.floor(2*(this.S.ort-1)**1.45)}
 neustart(traum){const S=this.S,n=this.pumpNeu;if(!n)return 0;S.pump+=n;S.traum[traum]=(S.traum[traum]||0)+1;S.neustart++;S.ort=0;S.geld=0;S.lauf=0;S.fil=0;S.filn=[];S.eps=0;S.lab={};S.labz=null;S.cd={};this.neuerOrt(true);this.sag('neustart',{n});return n}
 offline(s){const S=this.S,n=min(8*3600,s)*(S.eps+S.fil)*(this.d('zepp')?1:.5);if(n>0){S.geld+=n;S.lauf+=n;S.all+=n}return n}
}
const S0=k=>k.S.eps;
