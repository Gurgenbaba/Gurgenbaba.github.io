// Hasan Babas Gürtel: Riemen, Schnallen, die Schlaufe in der Hand und die Peitsche
import * as THREE from 'three';
import {mat,tex,leinwand,koernen,wuerfel,klemm,misch} from './stoffe.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cache={},einmal=(k,f)=>cache[k]??(cache[k]=f());
// Neue Gürtel nur hinten anfügen. schuss = Hiebe, bis die Hose rutscht
export const GURT=[
  {id:'klassik',name:'Der Klassiker',sub:'braunes Leder, trägt er seit 1978',ab:0,schuss:8,info:'8 Hiebe, dann rutscht die Hose'},
  {id:'basar',name:'Echtleder*',sub:'*echt aus Plastik, 5 Euro am Strand',ab:100000,schuss:12,info:'12 Hiebe, dann rutscht die Hose'},
  {id:'nieten',name:'Nietengürtel',sub:'aus seiner Rockerzeit, sprich ihn nicht drauf an',ab:350000,schuss:9,prall:1,info:'springt aufs nächste Ziel über'},
  {id:'traeger',name:'Turbo-Hosenträger',sub:'Gummi, zieht bis Ankara',ab:900000,schuss:14,flott:1,info:'14 Hiebe, Hose sofort wieder oben'},
  {id:'gold',name:'Hochzeitsgürtel',sub:'24 Karat, nur zum Halay',ab:2000000,schuss:12,kreis:5,geld:1.5,info:'trifft im Umkreis, Einnahmen ×1,5'},
  {id:'glut',name:'Mangal-Gürtel',sub:'lag zu nah am Grill',ab:25e6,schuss:14,kreis:7,geld:2,flott:1,info:'großer Umkreis, Einnahmen ×2'},
  {id:'disko',name:'Disko-Gürtel',sub:'Antalya, Sommer 1986',ab:2e9,schuss:16,prall:1,kreis:6,geld:3,flott:1,info:'Umkreis und Überspringer, Einnahmen ×3'},
  {id:'kosmos',name:'Orion-Gürtel',sub:'hing am Himmel, hing ihm im Weg',ab:1e12,schuss:20,prall:1,kreis:10,geld:5,flott:1,info:'20 Hiebe, riesiger Umkreis, Einnahmen ×5'},
  {id:'autogurt',name:'Anschnallgurt',sub:'aus dem Dreier, piept seitdem',ab:1e14,schuss:22,prall:1,kreis:10,geld:8,flott:1,info:'22 Hiebe, Umkreis und Überspringer, Einnahmen ×8'},
  {id:'schwarz',name:'Schwarzer Gürtel',sub:'10. Dan im Sofasitzen',ab:1e16,schuss:22,prall:1,kreis:11,geld:14,flott:1,krit:.12,info:'12 % mehr kritische Hiebe, Einnahmen ×14'},
  {id:'laser',name:'Laser-Gürtel',sub:'Onkel kennt einen bei der Raumfahrt',ab:1e19,schuss:24,prall:1,kreis:12,geld:25,flott:1,krit:.16,info:'16 % mehr kritische Hiebe, Einnahmen ×25'},
  {id:'sultan',name:'Schärpe des Sultans',sub:'liegt im Museum. Lag im Museum.',ab:1e23,schuss:26,prall:1,kreis:14,geld:50,flott:1,krit:.2,info:'20 % mehr kritische Hiebe, Einnahmen ×50'},
];
// Grund, dunkel, Naht, Schnalle
export const FARBE=[['#7a4320','#4a2410','#e8b870','#f3b52f'],['#1d1a22','#0a090d','#fff3dc','#e8b04a'],['#2a2228','#120d11','#d8dde2','#cfd6dc'],['#c9202f','#8a121e','#fff3dc','#dfe4e8'],['#e9b93c','#a8761a','#fff3c0','#ffd34a'],['#2a1512','#160a08','#ff7a1f','#ff8a2a'],['#c9d2ea','#6a5a9a','#ff4ab0','#f4f7ff'],['#1c1250','#0c0830','#7fe0ff','#b9a0ff'],['#4a4f58','#25282e','#9aa2ac','#e2321f'],['#15131a','#050407','#ffffff','#ffffff'],['#12202c','#04080c','#3affc8','#3affc8'],['#8a1238','#4a0820','#ffe08a','#ffd34a']];
export const SPUR=['#fff3dc','#ffd9a0','#dfe6ee','#ff8a7a','#ffd23a','#ff6a1a','#ff4ab0','#8f7bff','#ff7a5a','#ffffff','#3affc8','#ffd86a'];
function riemenMat(a){return einmal('r'+a,()=>{const[g,d,n]=FARBE[a],id=GURT[a].id;const c=leinwand(1024,128,(x,b,h)=>{const r=wuerfel(a+4),gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,d);gr.addColorStop(.18,g);gr.addColorStop(.82,g);gr.addColorStop(1,d);x.fillStyle=gr;x.fillRect(0,0,b,h);
    if(id==='basar'){x.fillStyle='#e8b04a';x.font='bold 46px Lalezar,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<4;i++)x.fillText('ORİJİNAL',128+i*256,68)}
    if(id==='traeger'){x.fillStyle='#fff3dc';x.fillRect(0,34,b,14);x.fillRect(0,80,b,14);x.fillStyle='#164f9c';x.fillRect(0,54,b,20)}
    if(id==='gold'){x.fillStyle='#fff6cf';for(let i=0;i<16;i++){x.beginPath();x.moveTo(i*64+32,30);x.lineTo(i*64+58,64);x.lineTo(i*64+32,98);x.lineTo(i*64+6,64);x.fill()}x.fillStyle='#c9202f';for(let i=0;i<16;i++){x.beginPath();x.arc(i*64,64,8,0,7);x.fill()}}
    if(id==='glut'){x.lineCap='round';for(const[w,f]of[[16,'#c92a0a'],[8,'#ff7a1f'],[3,'#ffe27a']]){const q=wuerfel(4);x.strokeStyle=f;x.lineWidth=w;for(let i=0;i<14;i++){let X=q()*b,Y=q()*h;x.beginPath();x.moveTo(X,Y);for(let k=0;k<5;k++){X+=(q()-.5)*150;Y+=(q()-.5)*70;x.lineTo(X,Y)}x.stroke()}}}
    if(id==='disko')for(let j=0;j<6;j++)for(let i=0;i<48;i++){x.fillStyle=['#ffffff','#c9d6ff','#ff7ac8','#7ae0ff','#fff09a','#b9a0ff'][r()*6|0];x.fillRect(i*21.4+1.5,j*21.4+1.5,18.6,18.6)}
    if(id==='kosmos'){for(let i=0;i<20;i++){const X=r()*b,Y=r()*h,q=x.createRadialGradient(X,Y,2,X,Y,90);q.addColorStop(0,['rgba(255,90,200,.55)','rgba(70,190,255,.5)','rgba(150,90,255,.55)'][i%3]);q.addColorStop(1,'rgba(20,10,60,0)');x.fillStyle=q;x.fillRect(0,0,b,h)}for(let i=0;i<150;i++){x.fillStyle='#fff';x.beginPath();x.arc(r()*b,r()*h,.6+r()*2.4,0,7);x.fill()}}
    if(id==='nieten')for(let i=0;i<20;i++)for(const y of[38,90]){const X=i*51.2+25,q=x.createRadialGradient(X-5,y-6,1,X,y,17);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#b9c2ca');q.addColorStop(1,'#4a5258');x.fillStyle=q;x.beginPath();x.arc(X,y,16,0,7);x.fill()}
    if(id==='autogurt'){x.strokeStyle='rgba(255,255,255,.16)';x.lineWidth=3;for(let i=-4;i<70;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16+64,64);x.lineTo(i*16,128);x.stroke()}x.fillStyle='#ffc83a';x.fillRect(0,22,b,6);x.fillRect(0,100,b,6)}
    if(id==='schwarz'){x.fillStyle='#ffc83a';for(let i=0;i<3;i++)x.fillRect(860+i*46,0,24,h);x.fillStyle='#fff';x.font='bold 54px Lalezar,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('HASAN BABA',300,70);x.fillText('10. DAN',650,70)}
    if(id==='laser'){for(const[w,f]of[[44,'rgba(30,255,190,.25)'],[22,'#3affc8'],[8,'#f0fffb']]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(0,64);x.lineTo(b,64);x.stroke()}x.fillStyle='#3affc8';for(let i=0;i<32;i++)x.fillRect(i*32+4,10,14,5),x.fillRect(i*32+18,112,14,5)}
    if(id==='sultan'){for(let i=0;i<8;i++){x.save();x.translate(i*128+64,64);x.fillStyle='#ffd34a';for(let k=0;k<8;k++){x.rotate(.7854);x.beginPath();x.ellipse(0,-24,8,20,0,0,7);x.fill()}x.fillStyle='#17a3aa';x.beginPath();x.arc(0,0,13,0,7);x.fill();x.restore();x.fillStyle='#fff3c0';x.beginPath();x.arc(i*128,64,9,0,7);x.fill()}}
    if(id!=='disko'&&id!=='traeger'&&id!=='laser'){x.strokeStyle=n;x.lineWidth=5;x.setLineDash([18,11]);for(const y of[13,115]){x.beginPath();x.moveTo(0,y);x.lineTo(b,y);x.stroke()}x.setLineDash([])}
    if(id==='klassik'){x.fillStyle='#2a1208';for(let i=0;i<7;i++){x.beginPath();x.arc(60+i*62,64,9,0,7);x.fill()}}koernen(x,b,h,.16,a+2,32,3)});
  const t=tex(c),hell=id==='glut'||id==='kosmos'||id==='disko'||id==='laser';return mat({map:t,roughness:id==='gold'?.28:.5,metalness:id==='gold'?.7:0,rand:hell?1.4:.8,side:THREE.DoubleSide,...(hell?{emissive:'#ffffff',emissiveMap:t,emissiveIntensity:id==='glut'?1.4:id==='laser'?1.7:id==='kosmos'?.9:.3}:{})})})}
// Schnalle: Rahmen mit Dorn, Breite 2 (x), Länge 2.2 (z)
export function schnalle(a){const m=einmal('sm'+a,()=>mat({color:FARBE[a][3],metalness:.9,roughness:.2,rand:.9})),g=new THREE.Group();const s=new THREE.Shape();s.moveTo(-1.2,-1);s.quadraticCurveTo(-1.2,-1.25,-.95,-1.25);s.lineTo(.95,-1.25);s.quadraticCurveTo(1.2,-1.25,1.2,-1);s.lineTo(1.2,1);s.quadraticCurveTo(1.2,1.25,.95,1.25);s.lineTo(-.95,1.25);s.quadraticCurveTo(-1.2,1.25,-1.2,1);const h=new THREE.Path();h.moveTo(-.78,-.85);h.lineTo(-.78,.85);h.lineTo(.78,.85);h.lineTo(.78,-.85);s.holes.push(h);
  const G=einmal('sg',()=>{const q=new THREE.ExtrudeGeometry(s,{depth:.22,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:2,curveSegments:5});q.translate(0,0,-.11);q.rotateX(Math.PI/2);return q});const D=einmal('sd',()=>{const q=new THREE.CapsuleGeometry(.13,2.1,4,8);q.rotateX(Math.PI/2);return q});
  const r=new THREE.Mesh(G,m),d=new THREE.Mesh(D,m);d.position.set(0,.2,0);r.castShadow=d.castShadow=true;g.add(r,d);if(a===4)for(const x of[-1,1]){const q=new THREE.Mesh(einmal('st',()=>new THREE.OctahedronGeometry(.28)),einmal('stm',()=>mat({color:'#e2203c',roughness:.05,rand:2})));q.position.set(x*.99,.2,0);g.add(q)}return g}
/* Band mit Dicke: Mittelpunkte, Breite und Querrichtung je Schritt */
function band(n,a){const P=new Float32Array((n+1)*8*3),U=new Float32Array((n+1)*8*2),I=[];for(let i=0;i<n;i++)for(let k=0;k<4;k++){const q=i*8+k*2,z=q+8;I.push(q,q+1,z,q+1,z+1,z)}for(let i=0;i<=n;i++)[1,0,0,0,0,1,1,1].forEach((v,k)=>U[(i*8+k)*2+1]=v);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);const m=new THREE.Mesh(g,riemenMat(a));m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;const nn=V();
  return{m,g,setz(C,S,w,u0,u1){for(let i=0;i<=n;i++){const c=C[i],s=S[i],b=typeof w==='function'?w(i/n):w,t=nn.copy(C[Math.min(n,i+1)]).sub(C[Math.max(0,i-1)]).normalize();const N=t.cross(s).normalize(),d=b*.16;
      const E=[[1,1],[-1,1],[-1,1],[-1,-1],[-1,-1],[1,-1],[1,-1],[1,1]];for(let k=0;k<8;k++){const[p,q]=E[k],o=(i*8+k)*3;P[o]=c.x+s.x*b*p+N.x*d*q;P[o+1]=c.y+s.y*b*p+N.y*d*q;P[o+2]=c.z+s.z*b*p+N.z*d*q;U[(i*8+k)*2]=misch(u0,u1,i/n)}}
      g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals()}}}
/* Der doppelt gelegte Gürtel in der Faust. Ursprung = Faustmitte, hängt nach unten */
export function schlaufe(a){const g=new THREE.Group(),n=30,b=band(n,a),C=[],S=[],L=.5,r=.045;for(let i=0;i<=n;i++){const t=i/n*(2*L+Math.PI*r);let y,z;if(t<L){y=-t;z=-r}else if(t<L+Math.PI*r){const q=(t-L)/r;y=-L-Math.sin(q)*r*1.5;z=-Math.cos(q)*r}else{y=-L+(t-L-Math.PI*r);z=r}z*=.35+.65*Math.min(1,-y/.22);C.push(V(0,y,z));S.push(V(1,0,0))}b.setz(C,S,.042,0,.6);g.add(b.m);
  const s=schnalle(a);s.scale.setScalar(.05);s.rotation.set(Math.PI/2-.35,0,0);s.position.set(0,-.12,.075);g.add(s);return g}
/* Großer gestreckter Gürtel, Länge 10, Schnalle vorn (+z) */
export function riese(a){const g=new THREE.Group(),n=40,b=band(n,a),C=[],S=[];for(let i=0;i<=n;i++){const t=i/n;C.push(V(0,Math.sin(t*9)*.22*(1-t),t*8.6));S.push(V(1,0,0))}b.setz(C,S,.95,0,2);const s=schnalle(a);s.scale.setScalar(1.25);s.position.z=9.6;g.add(b.m,s);return g}
/* Peitsche: Gürtel von der Hand zum Ziel. setze(von, spitze, a, k, ...) zeichnet das Stück a..1 */
const N=34,_s=V(),_t=V(),_q=V(),_m=new THREE.Matrix4();
export function peitsche(a){const g=new THREE.Group(),b=band(N,a),s=schnalle(a),C=[],S=[];for(let i=0;i<=N;i++){C.push(V());S.push(V())}g.add(b.m,s);g.traverse(o=>{o.frustumCulled=false;o.castShadow=false});
  return{g,art:a,setze(kam,von,spitze,ab,welle,bogen,phase,dick){const d=von.distanceTo(spitze);_q.copy(spitze).sub(von).normalize();
    // Welle steht quer zur Flugbahn
    const hx=-_q.z,hz=_q.x,hl=Math.hypot(hx,hz)||1;
    for(let i=0;i<=N;i++){const u=misch(ab,1,i/N),c=C[i].lerpVectors(von,spitze,u),h=Math.sin(u*Math.PI),e=Math.min(1,u*5)*Math.min(1,(1-u)*6),w=Math.sin(u*11-phase)*welle*e,w2=Math.cos(u*8-phase*.8)*welle*.6*e;c.y+=h*bogen+w;c.x+=hx/hl*w2;c.z+=hz/hl*w2}
    for(let i=0;i<=N;i++){_t.copy(C[Math.min(N,i+1)]).sub(C[Math.max(0,i-1)]).normalize();_s.copy(kam).sub(C[i]).normalize();S[i].crossVectors(_t,_s);if(S[i].lengthSq()<.02)S[i].set(1,0,0);S[i].normalize();const dr=Math.sin(i/N*7-phase*.5)*klemm(welle*1.6,0,.7);S[i].applyAxisAngle(_t,dr);if(i&&S[i].dot(S[i-1])<0)S[i].negate()}
    const br=i=>(.036+C[Math.round(i*N)].distanceTo(kam)*.0068)*dick;b.setz(C,S,br,ab*d*.35,d*.35);
    const w=br(1);s.scale.setScalar(w*1.25);_t.copy(C[N]).sub(C[N-2]).normalize();s.position.copy(C[N]).addScaledVector(_t,w*1.1);_s.crossVectors(_t,S[N]).normalize();_m.makeBasis(S[N],_s,_t);s.quaternion.setFromRotationMatrix(_m)}}}
export const icon=i=>{const[g,d,n,s]=FARBE[i];return`<svg viewBox="0 0 50 80" aria-hidden="true"><path d="M13 30V66Q13 77 25 77T37 66V6" fill="none" stroke="#2a0c10" stroke-width="17" stroke-linejoin="round"/><path d="M13 30V66Q13 77 25 77T37 66V6" fill="none" stroke="${g}" stroke-width="11"/><path d="M13 34V66Q13 77 25 77T37 66V8" fill="none" stroke="${n}" stroke-width="1.8" stroke-dasharray="4 3.500"/><rect x="3.500" y="8" width="19" height="23" rx="4" fill="none" stroke="#2a0c10" stroke-width="9"/><rect x="3.500" y="8" width="19" height="23" rx="4" fill="none" stroke="${s}" stroke-width="4.500"/><path d="M13 8V31" stroke="${s}" stroke-width="3.500"/></svg>`};
