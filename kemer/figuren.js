// Werkzeug für Figuren, Mamas Schlappen (für den Palast und Babas Füße) und alles, was fliegt, hüpft und klaut
import * as THREE from 'three';
import {E,K,B,T,weg,form,netz,vorn,richtung,mat,rgb,klemm,misch,sanft,leinwand,tex,bilder,wuerfel,koernen} from './stoffe.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const mesh=(g,m,s=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=s;o.receiveShadow=true;return o};
export const gruppe=(...k)=>{const g=new THREE.Group();k.forEach(x=>x&&g.add(x));return g};
export const an=(o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
export const rohr=(p,r,m,seg=32,zu=false)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>V(...q)),zu),seg,r,8,zu),m);
export const kugel=(r,m,a=20,b=14)=>mesh(new THREE.SphereGeometry(r,a,b),m);
const cache={};export const einmal=(k,f)=>cache[k]??(cache[k]=f());
// mehrere Geometrien zu einer
export function bund(liste){
  let nv=0,ni=0;for(const[g]of liste){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3),I=new Uint32Array(ni);let v=0,i=0;const a=V(0,0,0),nm=new THREE.Matrix3();
  for(const[g,m,c]of liste){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,q=g.attributes.color,f=c?rgb(c):[1,1,1];nm.getNormalMatrix(m);const kipp=m.determinant()<0;
    for(let k=0;k<p.count;k++){a.fromBufferAttribute(p,k).applyMatrix4(m);P.set([a.x,a.y,a.z],(v+k)*3);a.fromBufferAttribute(n,k).applyMatrix3(nm).normalize();N.set([a.x,a.y,a.z],(v+k)*3);
      if(u)U.set([u.getX(k),u.getY(k)],(v+k)*2);C.set(q?[q.getX(k)*f[0],q.getY(k)*f[1],q.getZ(k)*f[2]]:f,(v+k)*3)}
    const L=g.index?g.index.count:p.count;for(let k=0;k<L;k+=3){const w=o=>v+(g.index?g.index.getX(k+o):k+o);I[i++]=w(0);I[i++]=w(kipp?2:1);I[i++]=w(kipp?1:2)}v+=p.count}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));G.setAttribute('uv',new THREE.BufferAttribute(U,2));G.setAttribute('color',new THREE.BufferAttribute(C,3));G.setIndex(new THREE.BufferAttribute(I,1));return G}
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(sx,sy,sz));

export const HAUT='#eab086';
export const stoff=()=>einmal('stoff',()=>({
  haut:mat({vertexColors:true,roughness:.52,rand:1.1,haut:70}),
  haut1:mat({color:HAUT,roughness:.55,rand:1.1}),
  lid:mat({color:'#3fa9ad',roughness:.5,rand:.6}),
  lid2:mat({color:'#f2b590',emissive:'#6a3420',roughness:.6,rand:.6}),
  matt:mat({vertexColors:true,roughness:.85,rand:.9}),
  glatt:mat({vertexColors:true,roughness:.35,rand:.6}),
  feder:mat({vertexColors:true,roughness:.8,rand:.8,side:THREE.DoubleSide}),
  gold:mat({color:'#f3b52f',metalness:.95,roughness:.22,rand:.6}),
  weiss:mat({color:'#fffaf2',roughness:.06,rand:.2}),
  schwarz:mat({color:'#17110f',roughness:.4,rand:.4}),
  braue:mat({color:'#2b1a14',roughness:.8,rand:.4}),
  spitze:mat({vertexColors:true,roughness:.6,rand:.5}),
  punkt:new THREE.MeshBasicMaterial({color:'#ffffff'}),
  tuch:mat({map:tex(bilder.tuch()),tri:.85,falte:.012,roughness:.62,rand:1}),
  strick:mat({map:tex(bilder.strick(),{farbe:false}),vertexColors:true,tri:7,falte:.016,roughness:.95,rand:1.1}),
  rock:mat({map:tex(bilder.rock()),tri:1.6,falte:.01,roughness:.8,rand:.8}),
  schuerze:mat({map:tex(bilder.schuerze()),roughness:.8,rand:.5,side:THREE.DoubleSide}),
}));

/* ================= Schlappen ================= */
export const TERLIK=[
  {id:'klassik',name:'Der Klassiker',sub:'Hausterlik in Weinrot',ab:0,schuss:8,info:'8 Schlappen im Regal'},
  {id:'plusch',name:'Puschel-Terlik',sub:'rosa Plüsch, null Gnade',ab:100000,schuss:12,info:'12 Schlappen im Regal'},
  {id:'takunya',name:'Takunya',sub:'der hölzerne Hamam-Klopfer',ab:350000,schuss:9,prall:1,info:'prallt aufs nächste Ziel ab'},
  {id:'bade',name:'Turbo-Badelatsche',sub:'fliegt, bevor du blinzelst',ab:900000,schuss:14,flott:1,info:'14 Schlappen, sofort nachgelegt'},
  {id:'gold',name:'Omas Goldener',sub:'nur zu Bayram',ab:2000000,schuss:12,kreis:5,geld:1.5,info:'trifft im Umkreis, Einnahmen ×1,5'},
  {id:'glut',name:'Glut-Terlik',sub:'frisch vom Mangal',ab:25e6,schuss:14,kreis:7,geld:2,flott:1,info:'großer Umkreis, Einnahmen ×2'},
  {id:'disko',name:'Disko-Terlik',sub:'Tanzfläche für einen Fuß',ab:2e9,schuss:16,prall:1,kreis:6,geld:3,flott:1,info:'Umkreis und Abpraller, Einnahmen ×3'},
  {id:'kosmos',name:'Kosmos-Terlik',sub:'aus der Sternwarte hinterm Basar',ab:1e12,schuss:20,prall:1,kreis:10,geld:5,flott:1,info:'20 Schlappen, riesiger Umkreis, Einnahmen ×5'},
];
// Umriss und Wölbung der Sohle, auch für die Greifhand (Einheiten: halbe Schlappenlänge)
function sohle(a){const w=t=>.36*Math.sqrt(klemm(1-Math.pow(Math.abs(t),3.2)))*(1+.17*sanft((t+.4)/1.1)-.1*Math.exp(-(((t+.15)/.3)**2))),hoch=t=>(a==='takunya'?.0:.05)*(t*t)+.03*sanft((t-.4)/.6),top=a==='takunya'?.16:.15;
  const f=(x,y,t)=>{const c=klemm(t,-.985,.985),h=hoch(klemm(t,-1,1)),st=(w(klemm(c+.01,-1,1))-w(klemm(c-.01,-1,1)))/.02,l=Math.max((Math.abs(x)-w(c))/Math.sqrt(1+st*st),Math.abs(t)-1),v=Math.max(h-y,y-top-h);return Math.hypot(Math.max(l,0),Math.max(v,0))+Math.min(Math.max(l,v),0)};return{w,hoch,top,f}}
export function terlik(art=0){return einmal('terlik'+art,()=>{
  const a=TERLIK[art].id,s=stoff();
  // Fußform: Breite entlang der Länge (z von Ferse -1 bis Spitze 1)
  const{w,hoch}=sohle(a);
  const platte=(y0,y1,ein,c,c2)=>{const n=26,m=9,P=[],C=[],I=[],f=rgb(c),f2=rgb(c2||c);
    const ring=(k,y,e)=>{};const R=[[y0,ein+.03],[y0+.012,ein],[y1-.012,ein],[y1,ein+.03]];
    for(const[y,e]of R)for(let i=0;i<n*2;i++){const s1=i<n?1:-1,k=i<n?i/n:(i-n)/n,t=s1*(1-2*k);const T=Math.sin(t*Math.PI/2);const x=s1*Math.max(w(T)-e,0),z=T*(1-e*.9);P.push(x,y+hoch(T),z);const q=y>y1-.02?f:f2;C.push(...q)}
    const L=n*2;for(let r=0;r<3;r++)for(let i=0;i<L;i++){const j=(i+1)%L,A=r*L+i,Bb=r*L+j,c1=A+L,d=Bb+L;I.push(A,c1,Bb,Bb,c1,d)}
    for(const[r,k]of[[0,1],[3,0]])for(let i=0;i<n;i++){const p=r*L+i,q=r*L+(i+1),u=r*L+(L-i)%L,v=r*L+(L-i-1)%L;k?I.push(p,q,u,q,v,u):I.push(p,u,q,q,u,v)}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(P.length/3*2,2));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();
    return g};
  const F={klassik:['#4a2418','#d8a066','#7c1428','#f0b64a'],plusch:['#ffffff','#ffd9e6','#ff7fae','#ffc4da'],takunya:['#6e4122','#a8703a','#5b2a1a','#e9c46a'],bade:['#0b2f7a','#1b57c4','#f7f7f2','#1b57c4'],gold:['#8a5a10','#e9b93c','#f7cf58','#fff1b0'],glut:['#1c1210','#3a1a12','#2a1512','#ff7a1f'],disko:['#1a1030','#c9d2ea','#e8eeff','#ff4ab0'],kosmos:['#0a0a2a','#2b1a6a','#140c3c','#7fe0ff']}[a];
  const me=a==='gold',G=gruppe(),mSohle=me?mat({vertexColors:true,metalness:.35,roughness:.5,rand:.6}):mat({vertexColors:true,roughness:.7,rand:.6,side:THREE.DoubleSide});
  G.add(mesh(platte(0,a==='takunya'?.13:.09,0,F[0]),mSohle));G.add(mesh(platte(a==='takunya'?.13:.085,a==='takunya'?.16:.15,.022,F[1]),mSohle));
  if(a==='takunya')for(const z of[-.05,.55])G.add(an(mesh(new THREE.BoxGeometry(.5,.3,.16),mat({color:'#7d4b27',map:tex(bilder.bretter()),rand:.5})),0,-.12,z));
  const top=a==='takunya'?.15:.14;
  // Riemen: Bogen über dem Spann
  const m2=leinwand(256,256,(x,b,h)=>{x.fillStyle=F[2];x.fillRect(0,0,b,h);
    if(a==='klassik'){x.strokeStyle='#5a0d1c';x.lineWidth=3;for(let i=-8;i<16;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+256,256);x.moveTo(i*32,256);x.lineTo(i*32+256,0);x.stroke()}x.strokeStyle=F[3];x.lineWidth=7;x.strokeRect(0,14,b,h-28);x.fillStyle=F[3];for(let i=0;i<8;i++)for(let j=0;j<7;j++){x.beginPath();x.arc(i*32+16+(j%2)*16,40+j*30,3.6,0,7);x.fill()}}
    if(a==='bade'){x.fillStyle=F[3];for(let i=0;i<4;i++)x.fillRect(0,20+i*58,b,30)}
    if(a==='takunya'){x.fillStyle=F[3];for(let i=0;i<8;i++){x.beginPath();x.arc(i*32+16,36,7,0,7);x.arc(i*32+16,220,7,0,7);x.fill()}}
    if(a==='gold'){x.fillStyle='#fff3c0';for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.moveTo(i*32+16,j*32);x.lineTo(i*32+32,j*32+16);x.lineTo(i*32+16,j*32+32);x.lineTo(i*32,j*32+16);x.fill()}}const rr=wuerfel(9);
    if(a==='glut'){x.lineCap='round';for(const[w,c]of[[15,'#c92a0a'],[8,'#ff7a1f'],[3,'#ffe27a']]){const q=wuerfel(4);x.strokeStyle=c;x.lineWidth=w;for(let i=0;i<9;i++){let X=q()*b,Y=q()*h;x.beginPath();x.moveTo(X,Y);for(let k=0;k<5;k++){X+=(q()-.5)*90;Y+=(q()-.3)*60;x.lineTo(X,Y)}x.stroke()}}}
    if(a==='disko')for(let j=0;j<12;j++)for(let i=0;i<12;i++){x.fillStyle=['#ffffff','#c9d6ff','#ff7ac8','#7ae0ff','#fff09a','#b9a0ff'][rr()*6|0];x.fillRect(i*21.4+1.5,j*21.4+1.5,18.6,18.6)}
    if(a==='kosmos'){for(let i=0;i<14;i++){const X=rr()*b,Y=rr()*h,g=x.createRadialGradient(X,Y,2,X,Y,70);g.addColorStop(0,['rgba(255,90,200,.55)','rgba(70,190,255,.5)','rgba(150,90,255,.55)'][i%3]);g.addColorStop(1,'rgba(20,10,60,0)');x.fillStyle=g;x.fillRect(0,0,b,h)}for(let i=0;i<90;i++){x.fillStyle='#fff';x.beginPath();x.arc(rr()*b,rr()*h,.6+rr()*2.2,0,7);x.fill()}}
    koernen(x,b,h,.08,3,16,3)});
  const leu=a==='glut'||a==='kosmos'||a==='disko',tR=tex(m2),mR=mat({map:tR,roughness:me?.25:a==='disko'?.12:.5,metalness:me?.85:a==='disko'?.6:0,rand:leu?1.6:.8,side:THREE.DoubleSide,...(leu?{emissive:'#ffffff',emissiveMap:tR,emissiveIntensity:a==='glut'?1.5:a==='kosmos'?1:.35}:{})});
  const z0=a==='takunya'?-.02:-.12,z1=a==='takunya'?.42:.78;
  const riemen=(dicke)=>{const nu=22,nv=12,P=[],U=[],I=[];for(let j=0;j<=nv;j++){const v=j/nv,z=misch(z0,z1,v);for(let i=0;i<=nu;i++){const u=i/nu,an_=u*Math.PI,b=w(z)+.012+dicke,h=(.36-.17*v+.05*Math.sin(v*3.1))+dicke;const bow=Math.sin(an_)*.06*(v<.5?-(1-v*2):0);
      P.push(-Math.cos(an_)*b*(1-.06*Math.sin(an_)),.05+hoch(z)+Math.pow(Math.sin(an_),.8)*h,z+bow);U.push(u*1.5,v)}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*(nu+1)+i;I.push(q,q+nu+1,q+1,q+1,q+nu+1,q+nu+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  G.add(mesh(riemen(.02),mR),mesh(riemen(-.012),mat({color:F[1],side:THREE.DoubleSide,rand:.3})));
  const saum=[];for(let i=0;i<=16;i++){const q=i/16*Math.PI,b=w(z0)+.03;saum.push([-Math.cos(q)*b*(1-.06*Math.sin(q)),.05+Math.pow(Math.sin(q),.8)*.37,z0-.06*Math.sin(q)])}
  G.add(rohr(saum,.024,me?s.gold:mat({color:F[3],roughness:.6}),30));
  if(a==='plusch'){const r=wuerfel(5),L=[],g=new THREE.ConeGeometry(.017,.17,4);g.translate(0,.06,0);const o=V(0,1,0),q=new THREE.Quaternion();
    const setz=(x,y,z,n,sk)=>{q.setFromUnitVectors(o,n.normalize());L.push([g,new THREE.Matrix4().compose(V(x,y,z),q,V(sk,sk,sk)),['#ff7fae','#ff9cc2','#ffb9d3'][r()*3|0]])};
    for(let i=0;i<900;i++){const u=r()*Math.PI,v=r(),z=misch(z0-.02,z1,v),b=w(z)+.03,h=.36-.17*v;setz(-Math.cos(u)*b,.05+Math.sin(u)**.8*h,z,V(-Math.cos(u)+r()*.5-.25,Math.sin(u)+.1+r()*.4-.2,r()*.7-.2),.8+r()*.5)}
    for(let i=0;i<170;i++){const n=V(r()-.5,r()-.2,r()-.5).normalize();setz(n.x*.05,.42+n.y*.05,.12+n.z*.05,n,1.3)}
    G.add(mesh(bund(L),mat({vertexColors:true,roughness:1,rand:1.4})))}
  if(a==='klassik'){G.add(an(mesh(new THREE.TorusGeometry(.055,.014,8,20),s.gold),0,.44,.06,-1.25));G.add(an(kugel(.03,mat({color:'#1aa7b0',roughness:.15})),0,.44,.06))}
  if(me){for(const x of[-.12,0,.12])G.add(an(mesh(new THREE.OctahedronGeometry(x?.05:.075),mat({color:x?'#18b4c4':'#e2203c',roughness:.05,metalness:.2,rand:2})),x,.42-Math.abs(x)*.25,.06,.4))}
  G.children.forEach(c=>c.castShadow=true);G.scale.setScalar(.19);return gruppe(G)}).clone(true)}

export function nazar(r){const g=gruppe();[['#1246b8',1,.3],['#f8fbff',.68,.34],['#49b7f2',.46,.38],['#0a0f22',.24,.42]].forEach(([c,k,d])=>{const m=mesh(new THREE.SphereGeometry(r*k,24,14),einmal('nz'+c,()=>mat({color:c,roughness:.08,rand:1.2})));m.scale.z=d/k*.5+.1;m.position.z=r*(d-.3)*.9;g.add(m)});return g}

/* ================= Tiere und Dinge ================= */
function feder(l,b,c1,c2,ab=.7){const n=6,P=[],C=[],I=[],f1=rgb(c1),f2=rgb(c2);for(let i=0;i<=n;i++){const t=i/n,w=b*Math.sqrt(klemm(1-Math.pow(Math.max(0,t-.55)/.46,2.2)))*(.6+.4*sanft(t*3)),y=-.12*l*t*t;const q=sanft((t-ab)/.08);for(const s of[-1,0,1]){P.push(s*w,y+(s?-.012:.012),-t*l);C.push(...f1.map((v,k)=>misch(v,f2[k],q)*(s?.93:1.05)))}}
  for(let i=0;i<n;i++)for(let s=0;s<2;s++){const q=i*3+s;I.push(q,q+1,q+3,q+1,q+4,q+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
function fluegel(k,o){ // o: grund, hand, spitze, laenge, tiefe
  const inG=einmal('fi'+k,()=>{const L=[[netz(form([K([0,0,0],[o.l*.45,.02,.02],.05*o.d,.03*o.d,o.g),E([o.l*.24,.0,-.07*o.d],[o.l*.28,.026,.12*o.d],o.g,.05)]),24),M()]];for(let i=0;i<8;i++)L.push([feder(.42*o.d*(1-.02*i),.055*o.d,o.g,o.g2||o.g,.62),M(.03+i/7*o.l*.45,.004*(i%2),-.04,0,-.06+i*.012,0)]);return bund(L)});
  const auG=einmal('fa'+k,()=>{const L=[[netz(form([K([0,0,0],[o.l*.26,0,-.02],.031*o.d,.014,o.g)]),18),M()]];for(let i=0;i<9;i++){const t=i/8;L.push([feder(misch(.42*o.d,o.l*.62,sanft(t)),.05*o.d*(1-.25*t),o.h,o.s,.66-.1*t),M(t*o.l*.25,.004*(i%2)-.002*i,-.02,0,-misch(.05,1.32,t),0)])}return bund(L)});
  const f=stoff().feder,innen=gruppe(mesh(inG,f)),aussen=an(gruppe(mesh(auG,f)),o.l*.44,.02,0);innen.add(aussen);return{innen,aussen}}
function vogel(k,teile,o,n=44){const s=stoff(),G=gruppe(),L=gruppe();L.add(mesh(einmal('vl'+k,()=>netz(form(teile),n)),s.matt));
  const wi=[1,-1].map(d=>{const w=fluegel(k,o),h=an(gruppe(w.innen),d*o.x,o.y,o.z);h.scale.x=d;L.add(h);return w});
  L.add(mesh(einmal('vs'+k,()=>bund([-3,-2,-1,0,1,2,3].map(i=>[feder(o.st||.36,.06,o.sf||o.g,o.ss||o.sf||o.g,.74),M(i*.016,o.sy-.004*Math.abs(i),o.sz,.1,-i*.13,0)]))),s.feder));
  for(const d of[-1,1]){const a=an(gruppe(kugel(o.a[3],mat({color:o.iris,roughness:.2})),an(kugel(o.a[3]*.62,s.schwarz),d*o.a[3]*.55,0,o.a[3]*.35),an(kugel(o.a[3]*.22,s.punkt,6,5),d*o.a[3]*.85,o.a[3]*.4,o.a[3]*.6)),d*o.a[0],o.a[1],o.a[2]);L.add(a)}
  if(o.braue)for(const d of[-1,1])L.add(an(mesh(new THREE.CapsuleGeometry(.014,.07,4,8),s.schwarz),d*(o.a[0]+.006),o.a[1]+o.a[3]*1.05,o.a[2]+.01,1.2,0,d*-.75));
  G.add(L);const sch=(t,v=9,am=.75)=>{const q=Math.sin(t*v),u=Math.sin(t*v-1.0);wi.forEach(w=>{w.innen.rotation.z=.18+q*am;w.aussen.rotation.z=-.12+u*am*.85});L.position.y=-q*.05};return{g:G,l:L,wi,sch}}

export const RD={
  taube(){const c='#8d97a8';const v=vogel('taube',[E([0,0,0],[.17,.16,.29],c),E([0,-.03,.12],[.16,.15,.17],'#a99bb0',.1),K([0,.08,.2],[0,.2,.27],.1,.075,(x,y,z)=>{const t=Math.sin(y*38+x*22)*.5+.5;return[misch(.05,.32,t),misch(.33,.06,t),misch(.27,.36,t)]},.08),E([0,.25,.3],[.088,.085,.1],'#7a8496',.05),K([0,.235,.38],[0,.21,.455],.026,.011,'#3b3534',.015),E([0,.252,.395],[.028,.02,.024],'#f5efe8',.01),
      K([.05,-.14,.0],[.06,-.24,-.05],.014,.012,'#e25c4b',.02),K([-.05,-.14,.0],[-.06,-.24,-.05],.014,.012,'#e25c4b',.02)],
      {g:'#a5afbe',g2:'#596172',h:'#8a93a4',s:'#454c5a',l:.86,d:.86,x:.1,y:.08,z:.1,sf:'#7f899b',ss:'#2f3440',sy:.02,sz:-.2,a:[.072,.265,.325,.026],iris:'#ff7a1a'});
    return{...v,r:.42,tick:t=>v.sch(t,13,.8)}},
  moewe(){const c='#fbfaf5';const v=vogel('moewe',[E([0,0,0],[.17,.155,.36],c),E([0,0,.17],[.155,.155,.2],c,.1),K([0,.06,.27],[0,.15,.38],.105,.095,c,.1),E([0,.18,.42],[.112,.108,.13],c,.06),K([0,.165,.52],[0,.15,.64],.043,.03,'#f7b01c',.02),K([0,.152,.63],[0,.112,.665],.03,.012,'#f08a12',.02),E([0,.118,.61],[.02,.014,.028],'#d8261c',.01),
      K([.05,-.12,-.08],[.05,-.16,-.33],.016,.014,'#f3a33a',.02),K([-.05,-.12,-.08],[-.05,-.16,-.33],.016,.014,'#f3a33a',.02),E([.05,-.165,-.37],[.035,.012,.05],'#f3a33a',.01),E([-.05,-.165,-.37],[.035,.012,.05],'#f3a33a',.01)],
      {g:'#aeb9c6',g2:'#eef1f3',h:'#9ca8b6',s:'#1f2126',l:1.32,d:.9,x:.1,y:.07,z:.13,sf:'#fbfaf5',sy:.02,sz:-.28,a:[.083,.205,.485,.03],iris:'#ffe14a',braue:1},50);
    const si=simit(.17);si.position.set(0,.08,.7);si.rotation.set(.3,0,0);v.l.add(si);return{...v,simit:si,r:.55,tick:t=>v.sch(t,7,.6)}},
  kraehe(){const c='#23242c';const v=vogel('kraehe',[E([0,0,0],[.17,.16,.31],c),K([0,.06,.2],[0,.16,.3],.11,.095,c,.1),E([0,.2,.34],[.105,.1,.12],'#2b2c36',.05),K([0,.19,.43],[0,.16,.58],.045,.014,'#15151a',.03)],
      {g:'#2d2e3a',g2:'#17181e',h:'#25262f',s:'#0e0e13',l:1.0,d:.95,x:.1,y:.07,z:.1,sy:.02,sz:-.22,st:.4,a:[.078,.225,.39,.028],iris:'#ffd23a',braue:1});
    const s=stoff(),k=gruppe();for(let i=0;i<3;i++)k.add(an(mesh(new THREE.TorusGeometry(.1,.017,8,24),s.gold),i*.03-.03,-.1,0,i*.35,1.2+i*.3));k.position.set(0,.14,.55);v.l.add(k);return{...v,r:.6,tick:t=>{v.sch(t,10,.8);k.rotation.z=Math.sin(t*9)*.3}}},
  pascha(){const v=RD.moewe(),s=stoff();v.simit.visible=false;
    const hut=gruppe(an(mesh(new THREE.CylinderGeometry(.13,.105,.05,28),mat({color:'#fbfaf5'})),0,.045,0),an(mesh(new THREE.CylinderGeometry(.108,.108,.05,28),mat({color:'#14213d'})),0,0,0),an(mesh(new THREE.TorusGeometry(.108,.006,6,30),s.gold),0,.022,0,1.57),an(mesh(new THREE.CylinderGeometry(.115,.115,.012,24,1,false,-.9,1.8),s.schwarz),0,-.02,.035,.25),an(kugel(.026,s.gold),0,.012,.112));hut.position.set(0,.29,.405);hut.rotation.x=-.12;
    const br=gruppe();for(const d of[-1,1]){const g=mesh(new THREE.SphereGeometry(.05,18,12),mat({color:'#120c18',roughness:.04,metalness:.5,rand:2}));g.scale.set(.55,.8,1);g.position.set(d*.095,.205,.485);br.add(g)}br.add(an(mesh(new THREE.CylinderGeometry(.008,.008,.2,8),s.gold),0,.222,.515,0,0,1.57));
    const kp=[];for(let i=0;i<18;i++){const a=i/18*6.283;kp.push([Math.cos(a)*.128,.035+Math.sin(a)*.075-.02,.31+Math.sin(a)*-.09])}
    const ke=rohr(kp,.013,s.gold,60,true),na=nazar(.055);na.position.set(0,-.06,.45);na.rotation.x=.3;v.l.add(hut,br,ke,na);v.g.scale.setScalar(4.6);return{...v,r:2.4,tick:t=>v.sch(t,4.2,.5)}},
  drohne(){const s=stoff(),G=gruppe(),R=[];
    G.add(mesh(einmal('dr',()=>netz(form([B([0,0,0],[.17,.065,.21],.05,'#e8ecef'),E([0,.05,0],[.13,.05,.16],'#ff5a3c',.03),...[[1,1],[1,-1],[-1,1],[-1,-1]].flatMap(([a,b])=>[K([a*.1,.01,b*.1],[a*.36,.05,b*.36],.03,.024,'#39414b',.03),K([a*.36,.02,b*.36],[a*.36,.1,b*.36],.042,.036,'#20262d',.01)]),K([-.13,-.06,-.15],[-.17,-.19,-.17],.014,.014,'#39414b',.02),K([.13,-.06,-.15],[.17,-.19,-.17],.014,.014,'#39414b',.02),K([-.13,-.06,.15],[-.17,-.19,.17],.014,.014,'#39414b',.02),K([.13,-.06,.15],[.17,-.19,.17],.014,.014,'#39414b',.02)]),60)),s.glatt));
    for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const r=an(gruppe(mesh(new THREE.BoxGeometry(.42,.006,.035),s.schwarz),an(new THREE.Mesh(new THREE.CircleGeometry(.22,24),einmal('dm',()=>new THREE.MeshBasicMaterial({color:'#cfe6ee',transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}))),0,0,0,1.57)),a*.36,.145,b*.36);G.add(r);R.push(r)}
    const auge=kugel(.055,einmal('da',()=>new THREE.MeshStandardMaterial({color:'#100',emissive:'#ff2a1a',emissiveIntensity:2.5,roughness:.1})));auge.position.set(0,-.01,.215);
    const pk=leinwand(128,128,x=>{x.fillStyle='#c6935a';x.fillRect(0,0,128,128);x.fillStyle='#e8cfa0';x.fillRect(50,0,28,128);x.fillStyle='#fff';x.fillRect(12,78,34,26);x.fillStyle='#222';for(let i=0;i<9;i++)x.fillRect(15+i*3.3,82,1+i%3,14);x.fillStyle='#b32';x.font='bold 15px sans-serif';x.fillText('KARGO',74,112);koernen(x,128,128,.12,3,16,3)});
    const p=an(mesh(new THREE.BoxGeometry(.34,.26,.32),einmal('dp',()=>mat({map:tex(pk),rand:.5}))),0,-.23,0);G.add(auge,p);return{g:G,r:.55,paket:p,tick:t=>{R.forEach((r,i)=>r.rotation.y=t*40*(i%2?1:-1));G.children[0].rotation.z=Math.sin(t*2)*.03}}},
  socke(){const s=stoff(),st=(x,y,z)=>{const q=(y>.12?y:y*.6+z*.55+.03);const k=Math.floor((q+1)*11)%3;return k===0?rgb('#ff5d4a'):k===1?rgb('#fff3e0'):rgb('#17a3aa')};
    const G=gruppe(),L=gruppe(mesh(einmal('so',()=>netz(form([K([0,.12,-.02],[0,.5,-.04],.115,.125,st),K([0,.1,0],[0,.075,.26],.115,.1,st,.08),E([0,.08,.3],[.105,.09,.1],'#ffc02e',.03),E([0,.07,-.06],[.11,.09,.1],'#ffc02e',.04),T([0,.55,-.04],.118,.035,'#ffc02e',.03),weg(K([0,.5,-.04],[0,.7,-.04],.085,.1,'#7a2a20',.02))]),56)),s.matt));
    for(const d of[-1,1]){L.add(an(gruppe(kugel(.062,s.weiss),an(kugel(.03,s.schwarz),0,0,.042)),d*.06,.4,.085));L.add(an(mesh(new THREE.CapsuleGeometry(.014,.07,4,8),s.schwarz),d*.065,.485,.12,0,0,1.57-d*.35))}
    L.add(an(mesh(new THREE.TorusGeometry(.04,.012,6,14,Math.PI),s.schwarz),0,.28,.11));G.add(L);return{g:G,l:L,r:.42,tick:t=>{const q=Math.abs(Math.sin(t*6));L.position.y=q*.34;L.scale.set(1+.12*(1-q),.86+.2*q,1+.12*(1-q));L.rotation.z=Math.sin(t*6)*.12}}},
  ball(){const b=einmal('ba',()=>{const p=(1+5**.5)/2,E12=[];for(const a of[-1,1])for(const c of[-p,p])E12.push(V(0,a,c),V(a,c,0),V(c,0,a));E12.forEach(v=>v.normalize());const F20=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(E12[i].distanceTo(E12[j])<1.1&&E12[j].distanceTo(E12[k])<1.1&&E12[i].distanceTo(E12[k])<1.1)F20.push(V(0,0,0).add(E12[i]).add(E12[j]).add(E12[k]).normalize());
      return mat({roughness:.4,rand:.8,map:tex(leinwand(512,256,(x,w,h)=>{const d=x.createImageData(w,h),q=V(0,0,0);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w*6.2832,v=j/h*Math.PI;q.set(-Math.cos(u)*Math.sin(v),Math.cos(v),Math.sin(u)*Math.sin(v));let a=-1,c=-1,s=0;E12.forEach(e=>{const k=e.dot(q)+.028;if(k>a){c=a;a=k;s=1}else if(k>c)c=k});F20.forEach(e=>{const k=e.dot(q);if(k>a){c=a;a=k;s=0}else if(k>c)c=k});const n=klemm((a-c)*55),z=(j*w+i)*4,g=s?[22,24,34]:[250,248,240];for(let m=0;m<3;m++)d.data[z+m]=misch(90,g[m],n);d.data[z+3]=255}x.putImageData(d,0,0)}))})});
    const m=kugel(.27,b,32,24);return{g:gruppe(m),r:.42,tick:t=>m.rotation.set(t*7,t*3,0)}},
  katze(){const s=stoff(),o='#e8893a',st=(x,y,z)=>{const k=Math.sin(z*34+Math.abs(x)*9)*.5+.5;return k>.62&&y>.27?rgb('#b85a1c'):rgb(o)};
    const G=gruppe(),L=gruppe();L.add(mesh(einmal('ka',()=>netz(form([E([0,.34,-.02],[.125,.125,.26],st),E([0,.35,.17],[.12,.13,.13],st,.08),E([0,.27,.0],[.1,.08,.2],'#fff0dc',.06),K([0,.4,.23],[0,.48,.3],.09,.1,st,.07),E([0,.53,.34],[.15,.13,.13],(x,y,z)=>Math.abs(x)<.018||Math.abs(Math.abs(x)-.055)<.013?(y>.57?rgb('#b85a1c'):rgb(o)):rgb(o),.05),E([.045,.495,.45],[.052,.042,.04],'#fff0dc',.03),E([-.045,.495,.45],[.052,.042,.04],'#fff0dc',.03),E([0,.52,.485],[.018,.013,.013],'#e8788a',.01),K([.085,.62,.33],[.115,.71,.32],.045,.008,o,.03),K([-.085,.62,.33],[-.115,.71,.32],.045,.008,o,.03)]),58)),s.matt));
    for(const d of[-1,1])L.add(an(gruppe(kugel(.036,mat({color:'#9adf3c',roughness:.1})),an(kugel(.02,s.schwarz),d*.004,0,.021),an(kugel(.008,s.punkt),-.01,.014,.034)),d*.066,.56,.433));
    const be=[[.07,.17],[-.07,.17],[.075,-.17],[-.075,-.17]].map(([x,z])=>{const b=an(gruppe(mesh(einmal('kb',()=>netz(form([K([0,0,0],[0,-.2,0],.05,.034,o),E([0,-.23,.015],[.04,.03,.052],'#fff0dc',.03)]),24)),s.matt)),x,.28,z);L.add(b);return b});
    const sw=[];let p=L;for(let i=0;i<7;i++){const q=an(gruppe(an(mesh(einmal('ks'+i,()=>{const g=new THREE.CapsuleGeometry(.032-.001*i,.06,4,10);return g}),mat({color:i>4?'#fff0dc':i%2?o:'#b85a1c',roughness:.85,rand:.9})),0,.035,0)),0,i?.072:.4,i?0:-.25);p.add(q);p=q;sw.push(q)}sw[0].rotation.x=-.6;
    G.add(L);return{g:G,l:L,r:.45,tick:(t,lauf=1)=>{be.forEach((b,i)=>b.rotation.x=Math.sin(t*7+(i%3?Math.PI:0))*.5*lauf);sw.forEach((q,i)=>{if(i){q.rotation.x=.14+Math.sin(t*2-i*.5)*.12;q.rotation.z=Math.sin(t*2.6-i*.6)*.16}});L.position.y=Math.abs(Math.sin(t*7))*.018*lauf}}},
  flamingo(){const s=stoff(),p='#ff6fa8',G=gruppe(),L=gruppe();L.add(mesh(einmal('flm',()=>netz(form([T([0,0,-.05],.33,.15,p),K([0,.08,.36],[0,.42,.46],.1,.08,p,.12),K([0,.42,.46],[0,.68,.36],.08,.075,p,.05),K([0,.68,.36],[0,.72,.5],.08,.1,p,.05),K([0,.7,.56],[0,.6,.7],.06,.045,'#fff3e6',.03),E([0,.565,.715],[.042,.06,.045],'#2a1a22',.02),E([0,.17,-.5],[.13,.17,.12],'#ff9cc8',.1),E([.42,.12,-.08],[.07,.13,.2],'#ff9cc8',.06),E([-.42,.12,-.08],[.07,.13,.2],'#ff9cc8',.06)]),62)),einmal('flM',()=>mat({vertexColors:true,roughness:.12,rand:1.5}))));
    for(const d of[-1,1]){const g=mesh(new THREE.SphereGeometry(.062,16,10),s.schwarz);g.scale.set(.5,.85,1);g.position.set(d*.095,.755,.53);L.add(g)}L.add(an(mesh(new THREE.BoxGeometry(.21,.02,.02),s.gold),0,.79,.585));G.add(L);return{g:G,l:L,r:.62,tick:t=>{L.rotation.z=Math.sin(t*2.3)*.16;L.position.y=Math.sin(t*3)*.05}}},
  liege(){const s=stoff(),G=gruppe(),we=mat({color:'#fbfaf5',roughness:.35,rand:.6}),prop=gruppe(mesh(new THREE.BoxGeometry(.7,.07,.025),s.schwarz),kugel(.05,s.gold));
    G.add(mesh(bund([[new THREE.BoxGeometry(.62,.07,.95),M(0,0,.2)],[new THREE.BoxGeometry(.62,.07,.62),M(0,.2,-.5,.75,0,0)],...[[.26,.55],[-.26,.55],[.26,-.2],[-.26,-.2]].map(([x,z])=>[new THREE.CylinderGeometry(.028,.028,.3,8),M(x,-.17,z)])]),mat({vertexColors:true,color:'#fbfaf5',roughness:.35,rand:.6})));
    const t=tex(leinwand(256,512,(x,w,h)=>{x.fillStyle='#d2283a';x.fillRect(0,0,w,h);x.fillStyle='#fff6e6';for(let i=0;i<8;i++)x.fillRect(0,i*70,w,26);x.fillStyle='#164f9c';x.fillRect(0,h*.4,w,h*.2);x.fillStyle='#fff';x.font='64px Lalezar,"Arial Black",sans-serif';x.textAlign='center';x.fillText('MEINS!',w/2,h*.545);koernen(x,w,h,.12,3,32,3)}));
    const tm=mat({map:t,side:THREE.DoubleSide,roughness:1,rand:.6});G.add(an(mesh(new THREE.PlaneGeometry(.52,.98),tm),0,.042,.2,-1.57),an(mesh(new THREE.PlaneGeometry(.52,.6),tm),0,.235,-.475,-.82));
    prop.position.set(0,.2,-.8);G.add(prop,an(mesh(new THREE.CylinderGeometry(.09,.09,.2,14),mat({color:'#e8b04a',metalness:.7,roughness:.3})),0,.2,-.7,1.57));return{g:G,r:.62,tick:t=>{prop.rotation.z=t*32;G.children[0].rotation.z=Math.sin(t*2)*.05}}},
  teppich(){const g=new THREE.PlaneGeometry(1.0,1.9,8,22);g.rotateX(-1.5708);const o=g.attributes.position.clone(),m=mesh(g,mat({map:tex(bilder.kilim()),side:THREE.DoubleSide,roughness:1,rand:.6}));const G=gruppe(m);
    const sc=leinwand(256,160,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);x.fillStyle='#c9202f';x.textAlign='center';x.font='66px Lalezar,"Arial Black",sans-serif';x.fillText('9999 €',w/2,70);x.font='52px Lalezar,"Arial Black",sans-serif';x.fillText('für dich 10',w/2,132)});const sm=mat({map:tex(sc),rand:0}),sg=new THREE.PlaneGeometry(.84,.52);for(const d of[-1,1])G.add(an(mesh(sg,sm),d*.006,-.4,.1,0,d*Math.PI/2));
    return{g:G,r:.8,tick:t=>{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(o.getZ(i)*4.2-t*7)*.13);p.needsUpdate=true;g.computeVertexNormals()}}},
  doener(){const s=stoff(),G=gruppe(),L=gruppe();const t=tex(leinwand(512,256,(x,w,h)=>{x.fillStyle='#9a4f22';x.fillRect(0,0,w,h);const r=wuerfel(7);for(let i=0;i<420;i++){x.fillStyle=['#b8682c','#7c3a16','#d38a42','#8a4218','#e0a058','#5a2810'][r()*6|0];const X=r()*w,Y=r()*h,b=20+r()*50;x.beginPath();x.ellipse(X,Y,b,3+r()*5,r()*.1,0,7);x.fill()}koernen(x,w,h,.2,3,16,4)}));
    const f=new THREE.LatheGeometry([[.03,-.62],[.16,-.6],[.2,-.5],[.24,-.3],[.3,-.1],[.36,.15],[.41,.4],[.4,.52],[.3,.58],[.03,.6]].map(p=>new THREE.Vector2(...p)),30);{const p=f.attributes.position,r=wuerfel(2);for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+Math.sin(a*7+p.getY(i)*21)*.035+Math.sin(p.getY(i)*48)*.03;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}f.computeVertexNormals()}
    L.add(mesh(f,mat({map:t,roughness:.45,rand:1.1})),mesh(new THREE.CylinderGeometry(.025,.025,1.7,8),mat({color:'#dfe4e6',metalness:.95,roughness:.2})),an(kugel(.13,mat({color:'#e2321f',roughness:.2})),0,.7,0));for(let i=0;i<4;i++){const q=mesh(new THREE.BoxGeometry(.02,.3,.3),mat({color:'#c9202f'}));const a=i*1.571;q.position.set(Math.cos(a)*.26,-.52,Math.sin(a)*.26);q.rotation.y=-a+1.571;L.add(q)}
    L.rotation.x=Math.PI/2;G.add(L);return{g:G,l:L,r:.7,tick:t=>{L.rotation.y=t*9}}},
  flug(){const s=stoff(),G=gruppe(),L=gruppe();L.add(mesh(einmal('fg',()=>netz(form([K([-.75,0,0],[.85,.1,0],.24,.08,'#ffc83a'),E([-.15,.2,0],[.3,.17,.16],'#2c4657',.03),B([-.2,.02,0],[.22,.03,1.15],.03,'#e9283d',.03),B([.85,.12,0],[.13,.025,.42],.02,'#e9283d',.03),B([.88,.3,0],[.14,.22,.025],.02,'#e9283d',.03),E([-.95,0,0],[.1,.12,.12],'#e9283d',.03)]),70)),s.glatt));const pr=an(gruppe(mesh(new THREE.BoxGeometry(.03,.95,.07),s.schwarz)),-1.08,0,0);L.add(pr);
    const TX=['LICHT AUS! STROM IST TEUER!','WECHSELGELD? HAB ICH NICHT','ÖLWECHSEL MACH ICH SELBER','ONKEL KENNT DA EINEN','HEIZUNG? ZIEH PULLI AN!','GARANTIE BIS ZUR ECKE','WER FURZT, LÜFTET SELBER!','KEINE HEIZUNG IST AUCH ÖKO','HOSE RUTSCHT? RUF HASAN!','TÜV? NIE GEHÖRT!','NACHBARN GUCKEN KOSTET 5 €','WER DAS LIEST, HAT PAUSE'];const c=leinwand(1400,150,()=>{}),t=tex(c,{an:8}),g=new THREE.PlaneGeometry(9.4,1,30,1);const b=mesh(g,new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.06,side:THREE.DoubleSide}));b.position.set(6.6,.1,0);let n=Math.random()*TX.length|0;
    const neu=()=>{const x=c.getContext('2d');x.fillStyle='#fff6e6';x.fillRect(0,0,1400,150);x.fillStyle='#c9202f';x.fillRect(0,0,1400,10);x.fillRect(0,140,1400,10);x.font='104px Lalezar,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(TX[n++%TX.length],700,84,1340);t.needsUpdate=true};neu();G.add(L,b,rohr([[.95,.1,0],[1.9,.1,0]],.015,s.schwarz,4));
    return{g:G,r:1.5,neu,tick:q=>{pr.rotation.x=q*40;const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*1.3-q*5)*.13);p.needsUpdate=true;L.rotation.x=Math.sin(q*1.4)*.12}}},
  ballon(){const s=stoff(),G=gruppe();const b=mesh(einmal('bl',()=>netz(form([E([0,.52,0],[.29,.34,.29],'#e9283d'),K([0,.24,0],[0,.16,0],.07,.03,'#e9283d',.08),T([0,.15,0],.035,.016,'#b81428',.01)]),36)),mat({vertexColors:true,roughness:.12,rand:1.6}));const n=nazar(.17);n.position.y=-.32;G.add(b,rohr([[0,.15,0],[.02,-.0,0],[0,-.16,0]],.006,s.schwarz,10),n);return{g:G,r:.62,tick:t=>{G.rotation.y=Math.sin(t*1.3)*.5;G.rotation.z=Math.sin(t*1.7)*.09}}},
};
export function simit(r){const o=einmal('si',()=>{const L=[],w=wuerfel(3);for(const q of[0,Math.PI]){const p=[];for(let i=0;i<48;i++){const a=i/48*6.283,t=a*7+q;p.push(V(Math.cos(a)*(1+Math.cos(t)*.13),Math.sin(a)*(1+Math.cos(t)*.13),Math.sin(t)*.13))}L.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),110,.165,8,true),M(),'#b5611f'])}
    const g=new THREE.SphereGeometry(.035,5,4);for(let i=0;i<230;i++){const a=w()*6.283,b=w()*6.283,R=1+Math.cos(b)*.26;L.push([g,M(Math.cos(a)*R,Math.sin(a)*R,Math.sin(b)*.26,0,0,a+w(),1.5,.8,.8),w()>.5?'#ffe6b0':'#f3cf8a'])}return bund(L)});const m=mesh(o,stoff().glatt);m.scale.setScalar(r/1.25);return gruppe(m)}
export const ding=art=>RD[art]();
export function krone(){const s=stoff(),g=gruppe(),n=8;const r=mesh(new THREE.CylinderGeometry(.15,.135,.075,28,1,true),mat({color:'#f3b52f',metalness:.95,roughness:.22,rand:.6,side:THREE.DoubleSide}));g.add(r);for(let i=0;i<n;i++){const a=i/n*6.283;g.add(an(mesh(new THREE.ConeGeometry(.038,.12,8),s.gold),Math.sin(a)*.145,.085,Math.cos(a)*.145),an(kugel(.02,mat({color:i%2?'#e2203c':'#18b4c4',roughness:.05,rand:2}),10,8),Math.sin(a)*.147,.152,Math.cos(a)*.147))}return g}
