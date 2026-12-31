// Hauptgericht: das große Ding in jeder Welt bekommt ein Gesicht, meckert, zappelt und bricht am Ende zusammen
import * as THREE from 'three';
import {uhr,teig} from './bild.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{clamp,lerp}=THREE.MathUtils;
// c Mitte, r Umkreis, u Unterkante über Boden, h Höhe, a Augen (Abstand, Höhe, Größe), m Mund (Höhe, Größe)
export const HG=[
 {n:'Tante Torte',c:[0,-10],r:6.4,h:9,a:[1.35,4.3,.72],m:[1.75,1.5],t:1,s:['Finger weg, ich bin für die Hochzeit!','Das war mein Zuckerguss! Das war mein GUTER Zuckerguss!','Ich wurde neun Stunden dekoriert, du Rotzlöffel!','Mir wird ganz schwammig.','Sag dem Bräutigam, ich habe gewartet.']},
 {n:'Bürgermeister Honigkuchen',c:[0,-15],r:6.6,h:15,a:[1.5,4.7,.66],m:[1.9,1.3],t:5,s:['Bürgersprechstunde ist dienstags!','Das ist Sachbeschädigung an einer Amtsperson!','Ich erhöhe die Hundesteuer! Ich erhöhe alles!','Mein Dachstuhl. Meine Rente.','Hiermit trete ich zurück. In mehreren Teilen.']},
 {n:'Opa Softeis',c:[0,-14],r:8.4,h:15,a:[1.8,5.6,1.0],m:[2.6,2.0],t:7,s:['Zu meiner Zeit hat man geleckt, nicht gebissen!','Junge, mach die Tür zu, ich tropfe!','Ich habe zwei Eiszeiten überlebt und jetzt kommst DU.','Mir ist so warm ums Herz. Das ist schlecht.','Kein Pfand auf Opa.']},
 {n:'Frau Hochhaus',c:[2.8,-8.2],r:3.6,h:15,a:[.72,3.5,.46],m:[1.6,.95],t:2,s:['Wer kaut da an meinem Erdgeschoss?','Im dritten Stock wohnen Leute! Wohnten!','Ich rufe die Hausverwaltung! Die Hausverwaltung bin ich!','Mein Aufzug steckt in deinem Hals.','Kaution gibt es keine zurück.']},
 {n:'Kollege Kühlturm',c:[8,-13],r:6.2,h:17,a:[1.35,7.9,.85],m:[2.7,1.6],t:8,s:['Ohne Helm darfst du hier nicht beißen!','Ich hab noch elf Jahre bis zur Rente!','Das war eine tragende Wand! Ich bin nur tragende Wand!','Schichtende. Endgültig.','Sag dem Betriebsrat, ich war lecker.']},
 {n:'Die Zunge',c:[0,-5],r:7,h:8,a:[1.5,4.2,.72],m:[2.2,1.7],t:6,s:['Hah hu mich gehihhen?','Hör auf, ich schmecke mich selber!','Du schmeckst nach ungewaschen.','Mir liegt was auf mir.','Jetzt fehlen mir die Worte.']},
 {n:'Graf Nougat',c:[0,8],r:3.4,h:6.4,u:-1,y:3,a:[.95,4.0,.55],m:[2.0,1.05],t:4,s:['Ich bin limitiert, du Barbar!','Man isst mich mit Gabel! Mit KLEINER Gabel!','Mein Kern geht dich nichts an!','Unter Adeligen beißt man nur ins Buffet.','Vererbt mich an niemanden.']},
 {n:'Du selbst',c:[0,-5],r:4.9,h:13,a:[1.0,8.5,.62],m:[7.0,1.25],t:3,s:['Manfred. Ich bin es. Manfred.','Das kitzelt. Bei dir auch?','Wenn du mich isst, wer isst dann dich?','Wir hätten frühstücken sollen.','Bis gleich. Ich komme unten wieder raus.']}];
export class Haupt{
  constructor(s,masse){this.m=masse;const g=this.g=new THREE.Group();s.add(g);g.visible=false;const L=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),add=(q,m,p=g)=>{const o=new THREE.Mesh(q,m);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
    // Mund: Lippen, Schlund, Zähne, Zunge. Einheit: halbe Breite = 1
    this.lip=add(new THREE.TorusGeometry(1,.17,16,60),L('#e02848',.13));this.sch=add(new THREE.SphereGeometry(.98,36,20),L('#2a040c',.4));this.sch.scale.set(1,1,.22);this.zu=add(new THREE.SphereGeometry(.5,28,18),L('#ff5a78',.2));this.zo=[];const zg=new THREE.BoxGeometry(.24,.30,.14,2,2,2);for(let i=-3;i<=3;i++){const o=add(zg,L('#fff4dc',.15));o.ux=i*.235;this.zo.push(o)}this.off=V();this.red=0;this.auf=0;this.tot=true}
  lade(w,welt,aus){const d=HG[w],m=this.m;this.d=d;this.tot=!!aus;this.g.visible=!aus;teig.hA.value=0;this.da=!aus;if(aus)return;const[cx,cz]=d.c,b=d.y??Math.max(1,welt.hoehe(cx,cz));this.b=b;this.R=d.r;const hin=(x,y)=>{let z=cz+d.r*(d.y!==undefined?1.06:1);while(z>cz-1&&m.d(x,y,z)>0)z-=.08;return z>cz-1?z:null};
    welt.augen=welt.augen.filter(a=>Math.hypot(a.p.x-cx,a.p.z-cz)>d.r*1.05||(d.y!==undefined&&Math.abs(a.p.y-b-3)>4));for(const s of[1,-1]){const x=cx+s*d.a[0],y=b+d.a[1],z=hin(x,y)??cz+1;welt.augen.unshift({p:V(x,y,z+d.a[2]*.18),n:V(s*.12,.05,1).normalize(),r:d.a[2],z:1,b:0,da:true,hg:true})}welt.augen.length=Math.min(welt.augen.length,welt.AN);welt.augenFarbe();
    const y=b+d.m[0],z=hin(cx,y)??cz+1;this.p=V(cx,y,z+.12);this.g.position.copy(this.p);this.g.scale.setScalar(d.m[1]);this.n0=Math.max(1,m.rest(cx,cz,d.r,b,b+d.h));this.leben=1;this.mt=0;this.stufe=0;this.wut=0;this.red=0;teig.hW.value.set(cx,b,cz,d.r)}
  // Dieselbe Bewegung wie im Shader, damit Augen und Mund am Teig kleben
  wackel(y,o){const k=clamp((y-this.b)/4,0,1),t=uhr.value,a=teig.hA.value*k*k*(3-2*k);return o.set(Math.sin(t*6.5+y*.45)*a,0,Math.cos(t*5.1+y*.6)*a*.6)}
  sprich(s){this.red=s;}
  tick(dt,nah){if(!this.da)return;this.mt-=dt;if(this.mt<0&&!this.tot){this.mt=.35;const m=this.m,d=this.d,n=m.rest(d.c[0],d.c[1],d.r,this.b,this.b+d.h)/this.n0;if(n<this.leben-.004)this.wut=Math.min(1,this.wut+.35);this.leben=n}
    this.wut=Math.max(0,this.wut-dt*.35);this.red=Math.max(0,this.red-dt);const sch=1-clamp((this.leben-.62)/.38,0,1),z=this.tot?.42:nah?(.02+.05*sch+.20*this.wut):0;teig.hA.value+=(z-teig.hA.value)*Math.min(1,dt*4);
    const t=uhr.value,ziel=this.red>0?.30+.38*Math.abs(Math.sin(t*13)*Math.sin(t*5.3+1)):this.wut>.3?.5:.10+.03*Math.sin(t*2);this.auf+=(ziel-this.auf)*Math.min(1,dt*16);const a=this.auf;this.lip.scale.set(1.05-a*.18,Math.max(.10,a),1);this.sch.scale.set(.98-a*.15,Math.max(.07,a*.95),.2);this.zu.position.set(Math.sin(t*9)*.08*a,-a*.62,.10);this.zu.scale.set(1,.12+a*.42,.5);this.zo.forEach(o=>{const q=Math.sqrt(Math.max(0,1-(o.ux/.98)**2));o.position.set(o.ux*(1-a*.12),a*q*.94-.12,.16);o.scale.y=.45+a*.75;o.visible=a>.13});
    this.wackel(this.p.y,this.off);this.g.position.copy(this.p).add(this.off);if(this.g.visible&&this.m.d(this.p.x,this.p.y,this.p.z-.55)>.3){this.g.visible=false;this.weg=true;return true}return false}
}
