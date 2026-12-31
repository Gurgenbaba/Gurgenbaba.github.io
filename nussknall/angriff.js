// Boss wirft, Kalle kontert: Wurfgeschosse je Nussart, Zielring am Bildschirm, Rückflug
import * as THREE from 'three';
import {uhr} from './bild.js?v=8';
import {stoff,glut} from './kalle.js?v=8';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),M=(c,r=.6,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,side:2}),N=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;return o},Q=(x,y,z)=>new THREE.BoxGeometry(x,y,z),Z=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),K=(r,n=18)=>new THREE.SphereGeometry(r,n,n*.7|0);
const papier=(z)=>{const c=document.createElement('canvas');c.width=256;c.height=340;const x=c.getContext('2d');x.fillStyle='#efe8d8';x.fillRect(0,0,256,340);x.fillStyle='#8a1410';x.font='900 40px sans-serif';x.textAlign='center';x.fillText(z,128,60);x.fillStyle='#5a544a';for(let i=0;i<11;i++)x.fillRect(28,92+i*19,130+70*Math.abs(Math.sin(i*3)),6);x.strokeStyle='#8a1410';x.lineWidth=6;x.beginPath();x.arc(196,292,26,0,7);x.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
// Größe rund 0,5. Jede Nussart hat ihr eigenes Geschoss
const BAU={
 hasel:g=>{const m=M(0x8a4a12,.5);for(let i=0;i<4;i++){const n=N(K(.17),m,Math.cos(i*1.57)*.17,Math.sin(i*1.57)*.17,0);g.add(n)}g.add(N(K(.11),glut(0xff5a10,3)))},
 walnuss:g=>g.add(N(Q(.56,.40,.15),M(0x2a1008,.35)),N(new THREE.TorusGeometry(.09,.02,8,20,Math.PI),stoff.dunkel,0,.20,0),N(Q(.05,.07,.17),stoff.gold,-.16,.06,0),N(Q(.05,.07,.17),stoff.gold,.16,.06,0)),
 para:g=>{g.add(N(new THREE.SphereGeometry(.42,24,10,0,6.3,0,1.2),M(0x4a5a2a,.8),0,.20,0),N(Q(.24,.24,.24),M(0x7a5a2a,.8),0,-.24,0));for(let i=0;i<4;i++)g.add(N(Z(.006,.006,.52,5),stoff.dunkel,Math.cos(i*1.57)*.19,.08,Math.sin(i*1.57)*.19,Math.sin(i*1.57)*-.5,0,Math.cos(i*1.57)*.5))},
 kokos:g=>g.add(N(new THREE.PlaneGeometry(.52,.70,6,6),new THREE.MeshStandardMaterial({map:papier('KLAGE'),side:2,roughness:.8,emissive:0x3a3428})),N(new THREE.PlaneGeometry(.52,.70),new THREE.MeshStandardMaterial({map:papier('FRIST'),side:2,roughness:.8,emissive:0x3a3428}),.08,-.05,-.05,0,0,.25)),
 mutter:g=>{g.add(N(Z(.20,.20,.16,6),stoff.stahl,0,.28,0),N(Z(.09,.09,.62),stoff.stahl,0,-.08,0));for(let i=0;i<8;i++)g.add(N(new THREE.TorusGeometry(.092,.014,6,18),stoff.dunkel,0,-.34+i*.065,0,1.65))},
 muskat:g=>{g.add(N(K(.22),M(0x3a4020,.6)),N(Z(.08,.08,.10),stoff.stahl,0,.23,0),N(Q(.05,.26,.03),stoff.stahl,.10,.16,0,0,0,-.3),N(K(.05),glut(0xff2a08,6),0,0,.21));for(let i=0;i<3;i++)g.add(N(new THREE.TorusGeometry(.222,.012,6,28),stoff.dunkel,0,0,0,0,i*1.05,0))},
 mandel:g=>g.add(N(K(.20),glut(0xff5a0a,4)),N(new THREE.IcosahedronGeometry(.27,1),new THREE.MeshPhysicalMaterial({color:0x7a2408,roughness:.1,transparent:true,opacity:.62,clearcoat:1,flatShading:true}))),
 mond:g=>{const e=new THREE.IcosahedronGeometry(.30,3),P=e.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.16*Math.sin(x*13+1)*Math.sin(y*11)+.1*Math.sin(z*17);P.setXYZ(i,x*k,y*k,z*k)}e.computeVertexNormals();g.add(N(e,M(0x8a857c,.95)),N(K(.25),glut(0xff6a1a,1.4)))},
 erdnuss:g=>{g.add(N(Q(.22,.22,.30),stoff.gold),N(new THREE.SphereGeometry(.17,18,8,0,6.3,0,1.1),stoff.stahl,0,.02,.32,-1.57));for(const s of[-1,1])g.add(N(Q(.40,.20,.015),new THREE.MeshStandardMaterial({color:0x12246a,metalness:.7,roughness:.2,emissive:0x0a1440}),s*.35,0,0))},
 pistazie:g=>{g.add(N(Q(.30,.30,.78),M(0xb8b4a0,.5)),N(Q(.305,.11,.66),M(0x0c1012,.1),0,.05,0),N(Q(.24,.05,.01),glut(0xffb020,3),0,.12,.395));for(const s of[-1,1])for(const z of[-.24,.24])g.add(N(Z(.065,.065,.05),stoff.dunkel,s*.15,-.16,z,0,0,1.57))}};
export const RUF={hasel:'wirft mit der ganzen Familie',walnuss:'macht dir ein Angebot',para:'schickt Fallschirmjäger',kokos:'reicht Klage ein',mutter:'dreht am Rad',muskat:'eröffnet das Feuer',mandel:'wirft heißen Zucker',mond:'lässt Brocken regnen',erdnuss:'verliert Satelliten',pistazie:'schickt den Bus nach Bielefeld'};
export class Angriffe{
  constructor(s,dom){this.s=s;this.dom=dom;this.l=[];this.lager={}}
  hol(a){const f=this.lager[a]=this.lager[a]||[];let g=f.pop();if(!g){g=new THREE.Group();BAU[a](g)}this.s.add(g);g.visible=true;return g}
  wurf(a,von,zu,gr,warte,bogen=1){const e=document.createElement('div');e.className='ziel';e.innerHTML='<i></i>';this.dom.append(e);this.l.push({a,g:this.hol(a),von:von.clone(),zu:zu.clone().add(V((Math.random()-.5)*.5,(Math.random()-.3)*.5,(Math.random()-.5)*.7)),b:(.5+Math.random()*.6)*bogen,sz:(.25+Math.random()*.9)*bogen,t:-warte,d:1.9,gr,e,r:V(Math.random()*5,Math.random()*5,Math.random()*5),z:0,px:0,py:0})}
  weg(i){const x=this.l[i];x.g.removeFromParent();this.lager[x.a].push(x.g);x.e.remove();this.l.splice(i,1)}
  leeren(){while(this.l.length)this.weg(0)}
  // Tippt man auf ein Geschoss, fliegt es zurück. Kurz vor dem Einschlag zählt es als perfekt
  tipp(x,y,ziel){let b=null,bd=1e9;for(const o of this.l){if(o.z||o.t<.12)continue;const d=Math.hypot(o.px-x,o.py-y);if(d<Math.max(74,innerWidth*.055)&&d<bd){bd=d;b=o}}if(!b&&x<0)b=this.l.filter(o=>!o.z&&o.t>.12).sort((p,q)=>q.t/q.d-p.t/p.d)[0];if(!b)return 0;return this.kontern(b,ziel)}
  kontern(b,ziel){b.z=1;b.perfekt=b.t/b.d>.70;b.von.copy(b.g.position);b.zu.copy(ziel);b.t=0;b.d=.28;b.e.remove();return b.perfekt?2:1}
  // rück: Funktionen treffer(perfekt, Ort) und einschlag(Ort)
  tick(dt,cam,w,h,ruf,ziel){for(let i=this.l.length-1;i>=0;i--){const o=this.l[i];o.t+=dt;const k=Math.max(0,Math.min(1,o.t/o.d)),g=o.g;g.position.lerpVectors(o.von,o.zu,o.z?k:Math.pow(k,1.25));if(!o.z){g.position.y+=Math.sin(k*Math.PI)*o.b;g.position.z+=Math.sin(k*Math.PI)*o.sz}const q=o.z?1:.35+.65*Math.min(1,k*3);g.scale.setScalar(o.z?.8+(o.gr-.8)*k*.4:o.gr+(1.15-o.gr)*Math.min(1,k*1.15));g.scale.multiplyScalar(o.t<0?0:q);g.rotation.set(o.r.x+uhr.value*(o.z?16:3),o.r.y+uhr.value*(o.z?13:2.2),o.r.z);
      if(!o.z){const p=g.position.clone().project(cam);o.px=(p.x*.5+.5)*w;o.py=(-p.y*.5+.5)*h;const da=o.t>0&&p.z<1;o.e.style.opacity=da?1:0;o.e.style.transform=`translate(${o.px}px,${o.py}px)`;o.e.firstChild.style.transform=`scale(${1+(1-k)*1.6})`;o.e.classList.toggle('jetzt',k>.70)}
      if(o.t>=o.d){const p=g.position.clone(),z=o.z,pf=o.perfekt;if(!z&&Math.random()<ruf.selbst()){this.kontern(o,ziel);continue}this.weg(i);z?ruf.treffer(pf,p):ruf.einschlag(p)}}}
}
