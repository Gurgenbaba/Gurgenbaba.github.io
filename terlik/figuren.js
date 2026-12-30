// Ayşe Mama, ihre Schlappen und alles, was fliegt, hüpft und klaut
import * as THREE from 'three';
import {E,K,B,T,weg,form,netz,vorn,richtung,mat,rgb,klemm,misch,sanft,leinwand,tex,bilder,wuerfel,koernen} from './stoffe.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const mesh=(g,m,s=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=s;o.receiveShadow=true;return o};
const gruppe=(...k)=>{const g=new THREE.Group();k.forEach(x=>x&&g.add(x));return g};
const an=(o,x,y,z,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
const rohr=(p,r,m,seg=32,zu=false)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>V(...q)),zu),seg,r,8,zu),m);
const kugel=(r,m,a=20,b=14)=>mesh(new THREE.SphereGeometry(r,a,b),m);
const cache={};const einmal=(k,f)=>cache[k]??(cache[k]=f());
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

const HAUT='#eab086';
const stoff=()=>einmal('stoff',()=>({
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

/* ================= Ayşe Mama ================= */
export function mama(fein=1,fa={}){
  const s=fa.tuch?{...stoff(),tuch:mat({map:tex(bilder.tuch(...fa.tuch)),tri:.85,falte:.012,roughness:.62,rand:1})}:stoff(),G=gruppe(),W={};
  /* --- Kopf --- */
  const r1='#ee8f78';
  const kopfF=form([
    E([0,.16,0],[.84,.9,.84],HAUT),E([0,-.34,.16],[.76,.56,.66],HAUT,.35),
    E([-.42,-.2,.5],[.31,.29,.28],r1,.3),E([.42,-.2,.5],[.31,.29,.28],r1,.3),
    E([0,-.74,.5],[.24,.18,.2],HAUT,.22),E([0,-.88,.18],[.56,.24,.46],HAUT,.25),
    weg({...E([-.34,.14,.95],[.25,.2,.2],'#c98263',.16)}),weg({...E([.34,.14,.95],[.25,.2,.2],'#c98263',.16)}),
    K([0,.26,.82],[0,-.06,1.03],.075,.1,HAUT,.16),E([0,-.09,1.03],[.14,.125,.135],'#e89a78',.09),
    E([-.12,-.13,.95],[.08,.07,.085],'#e39a78',.06),E([.12,-.13,.95],[.08,.07,.085],'#e39a78',.06),
    K([-.5,.36,.68],[-.12,.36,.8],.07,.06,HAUT,.16),K([.5,.36,.68],[.12,.36,.8],.07,.06,HAUT,.16),
  ]);
  const kopf=gruppe(mesh(netz(kopfF,64*fein|0),s.haut));
  // Haaransatz
  const haarF=form([E([0,.33,.1],[.79,.735,.77],'#2c1712'),weg(E([-.42,-.3,.95],[.62,1.02,.8],null,.1)),weg(E([.42,-.3,.95],[.62,1.02,.8],null,.1))],(x,y,z)=>Math.sin(x*42+y*9)*.008);
  kopf.add(mesh(netz(haarF,46*fein|0),mat({vertexColors:true,roughness:.4,rand:1})));
  /* Kopftuch */
  const huelle=E([0,.17,-.07],[1.0,1.05,.99],'#fff');
  const schnitt=E([0,-.16,1.02],[.74,.95,.86],null,.05);
  const falten=(x,y,z)=>{const a=Math.atan2(x,-y-.75),l=Math.hypot(x,y+.9,z*.6);return Math.sin(a*15+z*3)*.017*klemm(l*.9)*(z>.2?.55:1)};
  const tuchF=form([huelle,E([0,-.62,-.1],[.8,.5,.72],'#fff',.3),K([0,-.35,-.68],[0,-1.2,-.78],.5,.12,'#fff',.3),E([0,-1.0,-.86],[.62,.62,.1],'#fff',.12,[.12,0,.785]),E([0,-1.12,-.9],[.4,.5,.09],'#fff',.1),weg(schnitt),
    E([0,-1.03,.62],[.17,.14,.14],'#fff',.05),K([-.05,-1.08,.66],[-.3,-1.5,.72],.07,.13,'#fff',.05),K([.05,-1.08,.66],[.27,-1.55,.7],.07,.13,'#fff',.05)],falten);
  const tuchG=netz(tuchF,80*fein|0);kopf.add(mesh(tuchG,s.tuch));
  // Oya: gehäkelte Blütchen am Tuchrand
  {const L=[],kf=form([schnitt].map(q=>({...q}))),bl=bund([0,1,2,3,4].map(i=>[new THREE.SphereGeometry(.034,7,5),M(Math.cos(i*1.257)*.04,Math.sin(i*1.257)*.04,0,0,0,0,1,1,.6),null]).concat([[new THREE.SphereGeometry(.026,7,5),M(0,0,.02),'#ffcf4a']]));
   const hF=form([huelle],falten),fa=['#ff5d6c','#fff4e0','#ffd166','#ff8fb1','#fff4e0'];let n=0;
   for(let i=0;i<54;i++){const a=i/54*6.283;let best=null;for(let k=0;k<200;k++){const t=k/200*1.5;const x=Math.cos(a)*.74*Math.sin(t),y=-.16+Math.sin(a)*.95*Math.sin(t),z=1.02-.86*Math.cos(t);const d=Math.abs(hF(x,y,z));if(!best||d<best[0])best=[d,x,y,z]}
     if(best[0]>.03||best[2]<-.72)continue;const o=V(best[1],best[2]*.6,best[3]).normalize();L.push([bl,new THREE.Matrix4().compose(V(best[1],best[2],best[3]).addScaledVector(o,.025),new THREE.Quaternion().setFromUnitVectors(V(0,0,1),V(o.x,o.y,o.z+.8).normalize()),V(1.05,1.05,1.05)),fa[n++%5]])}
   kopf.add(mesh(bund(L),s.spitze,false))}
  /* Augen */
  const iris=leinwand(128,128,(x)=>{const g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'#1a0d08');g.addColorStop(.42,'#1a0d08');g.addColorStop(.47,'#8a4a1f');g.addColorStop(.75,'#5a2c12');g.addColorStop(.92,'#2a140a');g.addColorStop(1,'#1a0d08');x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='rgba(230,150,70,.4)';for(let i=0;i<40;i++){const a=i/40*6.28;x.beginPath();x.moveTo(64+Math.cos(a)*29,64+Math.sin(a)*29);x.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50);x.stroke()}});
  const irisM=new THREE.MeshStandardMaterial({map:tex(iris),roughness:.08});
  W.augen=[-1,1].map(d=>{const sitz=an(gruppe(),d*.335,.12,.68),ball=gruppe(kugel(.225,s.weiss,28,20));
    const ig=new THREE.SphereGeometry(.2305,28,10,0,6.2832,0,.56);{const p=ig.attributes.position,u=ig.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.245,.5+p.getZ(i)/.245)}ig.rotateX(Math.PI/2);
    ball.add(mesh(ig,irisM,false),an(kugel(.034,s.punkt,10,8),-.06,.075,.2),an(kugel(.016,s.punkt,8,6),.06,-.045,.215));
    const ober=gruppe(mesh(new THREE.SphereGeometry(.246,30,12,0,6.2832,0,1.57),s.lid,false));
    const wim=new THREE.TorusGeometry(.249,.017,6,30,Math.PI);wim.rotateX(Math.PI/2);ober.add(mesh(wim,s.schwarz,false));
    for(let i=0;i<5;i++){const a=.45+i*.16;const wi=mesh(new THREE.ConeGeometry(.014,.1,5),s.schwarz,false);const x=d*Math.cos(a)*.27,z=Math.sin(a)*.27;wi.position.set(x,.03,z);wi.quaternion.setFromUnitVectors(V(0,1,0),V(x,.17,z).normalize());ober.add(wi)}
    const unter=gruppe(mesh(new THREE.SphereGeometry(.241,30,12,0,6.2832,1.57,1.57),s.lid2,false));
    sitz.add(ball,ober,unter);sitz.rotation.y=d*.13;kopf.add(sitz);return{ball,ober,unter}});
  /* Brauen */
  W.brauen=[-1,1].map(d=>{const p=[[-.24,-.05],[-.1,.045],[.08,.06],[.25,-.03]].map(([x,y])=>{const X=d*(.35+x),Y=.44+y;return[X-d*.35,Y-.44,vorn(kopfF,X,Y)+.0]});
    const kurve=new THREE.CatmullRomCurve3(p.map(q=>V(...q))),g=new THREE.TubeGeometry(kurve,18,.056,8);const P=g.attributes.position,c=V(0,0,0);for(let i=0;i<P.count;i++){const t=(i/9|0)/18;kurve.getPoint(t,c);const w=.35+.8*Math.sin(Math.PI*klemm(.12+t*.86))**.7*(1.15-t*.45);P.setXYZ(i,c.x+(P.getX(i)-c.x)*w,c.y+(P.getY(i)-c.y)*w,c.z+(P.getZ(i)-c.z)*w*.8)}g.computeVertexNormals();
    const o=gruppe(mesh(g,s.braue),(()=>{const a=kugel(.001,s.braue,6,4);return a})());o.position.set(d*.35,.44,.01);kopf.add(o);return o});
  kopf.add(an(kugel(.024,s.braue,8,6),.36,-.4,vorn(kopfF,.36,-.4)));
  /* Mund */
  const nx=20,ny=16,ZT=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)ZT[j*nx+i]=vorn(kopfF,-.42+.84*i/(nx-1),-.95+.8*j/(ny-1));
  const mz=(x,y)=>{const a=klemm((x+.42)/.84)*(nx-1.001),b=klemm((y+.95)/.8)*(ny-1.001),i=a|0,j=b|0,u=a-i,v=b-j;return misch(misch(ZT[j*nx+i],ZT[j*nx+i+1],u),misch(ZT[j*nx+nx+i],ZT[j*nx+nx+i+1],u),v)};
  const NL=44,lipG=new THREE.BufferGeometry(),lipP=new Float32Array(NL*7*3),lipI=[];for(let i=0;i<NL;i++)for(let k=0;k<7;k++){const a=i*7+k,b=i*7+(k+1)%7,c=((i+1)%NL)*7+k,d=((i+1)%NL)*7+(k+1)%7;lipI.push(a,b,c,b,d,c)}
  lipG.setAttribute('position',new THREE.BufferAttribute(lipP,3));lipG.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(NL*14),2));lipG.setIndex(lipI);
  const lip=mesh(lipG,mat({color:'#c4283f',roughness:.16,rand:.5,side:THREE.DoubleSide}),false);
  const RI=13,inG=new THREE.BufferGeometry(),inP=new Float32Array((RI*NL+1)*3),inC=new Float32Array((RI*NL+1)*3),inI=[];
  for(let i=0;i<NL;i++){inI.push(0,1+i,1+(i+1)%NL);for(let r=0;r<RI-1;r++){const a=1+r*NL+i,b=1+r*NL+(i+1)%NL;inI.push(a,a+NL,b,b,a+NL,b+NL)}}
  inG.setAttribute('position',new THREE.BufferAttribute(inP,3));inG.setAttribute('color',new THREE.BufferAttribute(inC,3));inG.setIndex(inI);
  const innen=new THREE.Mesh(inG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  lip.frustumCulled=innen.frustumCulled=false;kopf.add(lip,innen);
  W.mund=(auf,breit,laune)=>{ // auf 0..1, laune -1..1
    const w=.2+.1*breit,o=.022+.2*auf,cy=-.45-.07*auf;
    const pt=(a,f)=>{const c=Math.cos(a),x=w*c*f,ob=Math.sin(a);const y=cy+(ob>0?ob*o*.72:ob*o*1.12)*f+laune*.075*(c*c)*f*f+(ob>0&&auf<.5?.018*Math.cos(c*7)*f:0);return[x,y]};
    const p=lipG.attributes.position;for(let i=0;i<NL;i++){const a=i/NL*6.2832,[x,y]=pt(a,1),z=mz(x,y),ob=Math.sin(a),d=(ob>0?.034:.047)*(.35+.65*Math.abs(ob)**.6);
      for(let k=0;k<7;k++){const q=k/7*6.2832,rad=Math.cos(q)*d;p.setXYZ(i*7+k,x+Math.cos(a)*rad*.8,y+(ob>=0?1:-1)*rad*Math.max(Math.abs(ob),.35),z+.012+Math.sin(q)*d*.95)}}
    p.needsUpdate=true;lipG.computeVertexNormals();
    const q=inG.attributes.position,c=inG.attributes.color,set=(k,x,y,f)=>{q.setXYZ(k,x,y,mz(x,y)+.014);const rel=(y-cy)/o;let col=[.13,.015,.02];if(auf>.12){if(rel>.72-.4*klemm(auf*1.2))col=[.93,.9,.84];else if(rel<-.45&&f<.9)col=[.62,.12,.13]}c.setXYZ(k,...col)};
    set(0,0,cy+laune*0,0);for(let r=0;r<RI;r++)for(let i=0;i<NL;i++){const[x,y]=pt(i/NL*6.2832,(r+1)/RI);set(1+r*NL+i,x,y,(r+1)/RI)}q.needsUpdate=c.needsUpdate=true};
  W.mund(0,.4,.4);
  // Ohrringe
  for(const d of[-1,1])kopf.add(an(mesh(new THREE.TorusGeometry(.085,.018,8,22),s.gold),d*.72,-.5,.5,0,d*.6));
  kopf.scale.setScalar(.335);const hals=an(gruppe(kopf),0,1.5,.02);kopf.position.set(0,.27,.02);
  /* --- Körper --- */
  const TK=fa.tk||'#1fb0b4',TD=fa.td||'#12868c';
  const leibF=form([E([0,1.0,0],[.365,.34,.29],TK),E([0,1.17,.12],[.3,.17,.21],TK,.14),K([-.23,1.32,-.01],[.23,1.32,-.01],.125,.125,TK,.16),E([0,.8,-.03],[.385,.17,.32],TK,.12),K([0,1.36,0],[0,1.55,.03],.115,.1,HAUT,.05)]);
  const leib=mesh(netz(leibF,56*fein|0),s.strick);
  // Halsausschnitt mit Bluse
  const auflage=(f,pt,nu,nv,ab,hinten)=>{const P=[],N=[],U=[],I=[],n=[0,0,0];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,[x,y]=pt(u,v);const z=hinten?-vorn((a,b,c)=>f(a,b,-c),x,y):vorn(f,x,y);richtung(f,x,y,z,n);P.push(x+n[0]*ab,y+n[1]*ab,z+n[2]*ab);N.push(...n);U.push(u,1-v)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*(nu+1)+i;I.push(q,q+nu+1,q+1,q+1,q+nu+1,q+nu+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
  const bluse=leinwand(128,128,(x)=>{x.fillStyle='#fff3e2';x.fillRect(0,0,128,128);x.fillStyle='#ff6f7f';for(let i=0;i<5;i++)for(let j=0;j<5;j++){x.beginPath();x.arc(i*26+13*(j%2)+8,j*26+12,4.5,0,7);x.fill()}});
  G.add(leib,mesh(auflage(leibF,(u,v)=>{const w=.012+.125*(1-v);return[(u*2-1)*w,misch(1.4,1.1,v)]},12,16,.008),mat({map:tex(bluse),rand:.5}),false));
  for(const d of[-1,1]){const p=[];for(let i=0;i<=12;i++){const v=i/12,x=d*(.012+.125*(1-v)),y=misch(1.42,1.1,v);p.push([x,y,vorn(leibF,x,y)+.008])}for(let i=1;i<6;i++){const y=1.1-i*.05;p.push([d*.012,y,vorn(leibF,d*.012,y)+.006])}G.add(rohr(p,.017,mat({color:TD,roughness:.95}),30))}
  // Nazar-Kette
  {const p=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI,x=-Math.cos(a)*.1,y=1.4-Math.sin(a)*.13;p.push([x,y,vorn(leibF,x,y)+.02])}G.add(rohr(p,.0055,s.gold,30));const na=nazar(.04);na.position.set(0,1.255,vorn(leibF,0,1.255)+.03);na.rotation.x=-.15;G.add(na)}
  /* Rock */
  const rockF=form([K([0,.2,0],[0,.74,-.01],.385,.35,'#fff'),E([0,.68,-.05],[.385,.2,.35],'#fff',.12),weg(B([0,-.3,0],[1,.42,1],.01,'#fff',.03))],(x,y,z)=>Math.sin(Math.atan2(x,z)*13+y*2)*.018*klemm((.86-y)*1.8));
  G.add(mesh(netz(rockF,50*fein|0),s.rock));
  /* Schürze */
  const alleF=form([E([0,1.0,0],[.365,.34,.29],TK),E([0,1.17,.12],[.3,.17,.21],TK,.14),K([0,.2,0],[0,.74,0],.4,.362,'#fff',.05),E([0,.8,-.03],[.385,.17,.32],TK,.12)]);
  G.add(mesh(auflage(alleF,(u,v)=>{const w=v<.235?misch(.15,.2,v/.235):.3+.03*v;return[(u*2-1)*w*(1),misch(1.13,.17,v)]},26,34,.022),s.schuerze));
  const bm=mat({color:'#fbf0db',roughness:.85,rand:.7,side:THREE.DoubleSide});
  {const P=[],I=[],U=[],n=64,ho=[.868,.876,.9,.924,.932],ab=[.004,.026,.03,.026,.004];for(let i=0;i<=n;i++){const a=i/n*6.283,dx=Math.sin(a),dz=Math.cos(a);ho.forEach((y,j)=>{let r=.7;for(let k=0;k<44;k++)r-=Math.min(alleF(dx*r,y,dz*r),leibF(dx*r,y,dz*r))*.8;P.push(dx*(r+ab[j]),y,dz*(r+ab[j]));U.push(i/4,j/4)})}
   for(let i=0;i<n;i++)for(let j=0;j<4;j++){const q=i*5+j;I.push(q,q+5,q+1,q+1,q+5,q+6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();G.add(mesh(g,bm));
   // Nudelholz im Schürzenband
   const oh=mat({color:'#d9a05c',map:tex(bilder.bretter(),{rx:.3,ry:.3}),roughness:.6,rand:.7}),o=gruppe(mesh(new THREE.CylinderGeometry(.034,.034,.3,16),oh),an(mesh(new THREE.CapsuleGeometry(.014,.07,4,10),oh),0,.2,0),an(mesh(new THREE.CapsuleGeometry(.014,.07,4,10),oh),0,-.2,0));o.position.set(.17,.9,vorn(alleF,.17,.9)+.07);o.rotation.set(.05,.3,-.2);W.holz=o;G.add(o)}
  {const z=-.4,sch=form([E([-.09,0,0],[.095,.06,.035],'#fbf0db',.01,[0,0,-.35]),E([.09,0,0],[.095,.06,.035],'#fbf0db',.01,[0,0,.35]),weg(E([-.1,0,0],[.055,.028,.09],'#cfc0a0',.02,[0,0,-.35])),weg(E([.1,0,0],[.055,.028,.09],'#cfc0a0',.02,[0,0,.35])),E([0,0,-.01],[.032,.036,.04],'#fbf0db',.01),K([-.01,-.02,0],[-.08,-.27,.02],.016,.03,'#fbf0db',.02),K([.01,-.02,0],[.09,-.25,.02],.016,.03,'#fbf0db',.02)]);G.add(an(mesh(netz(sch,40),s.matt),0,.9,z))}
  // Füße
  for(const d of[-1,1]){const f=mesh(netz(form([E([0,.07,.04],[.075,.065,.15],'#f3e3c8'),K([0,.08,-.05],[0,.3,-.05],.06,.07,'#f3e3c8',.05)]),20),s.matt);const t=terlik(0);t.scale.setScalar(1.05);const fg=an(gruppe(f,an(t,0,0,.02)),d*.15,0,.12,0,d*.18);G.add(fg)}
  /* --- Arme --- */
  const oberG=netz(form([K([0,.0,0],[0,-.27,0],.112,.092,TK)]),26),unterG=netz(form([K([0,0,0],[0,-.09,0],.094,.088,TK),T([0,-.125,0],.068,.024,TD,.03),K([0,-.1,0],[0,-.27,0],.063,.045,HAUT,.004)]),36);
  /* Offene Hand und Greifhand. Die Greifhand entsteht um die Sohle herum: Finger flach darunter, Daumen obendrauf,
     und was die Sohle berührt, wird mit etwas Luft aus der Hand herausgeformt. So kann nichts durchstechen. */
  const GK=.2023,GY=-.237,GZ=.0265,handflaeche=()=>[E([0,-.05,0],[.05,.06,.032],HAUT),K([0,.02,0],[0,-.02,0],.04,.042,HAUT,.03)];
  const offen=()=>{const L=handflaeche();for(let i=0;i<4;i++){const x=-.036+i*.024,l=[.05,.06,.057,.045][i],k=.25,a=[x,-.095,.004],b=[x*1.1,-.095-l*Math.cos(k),l*Math.sin(k)],c=[x*1.1,b[1]-l*.8*Math.cos(k*2.3),b[2]+l*.8*Math.sin(k*2.3)];L.push(K(a,b,.0148,.0138,HAUT,.012),K(b,c,.0138,.0122,HAUT,.004),{...E([c[0],c[1]+.002,c[2]-.01],[.0085,.011,.0085],'#c4283f',.004),ck:.0025})}
    L.push(K([-.04,-.035,.012],[-.068,-.075,.035],.0175,.0155,HAUT,.02),K([-.068,-.075,.035],[-.05,-.108,.056],.0155,.013,HAUT,.005));return form(L)};
  const greifF=a=>{const so=sohle(a),L=handflaeche();
    for(let i=0;i<4;i++){const x=-.037+i*.0247,l=[.078,.092,.088,.07][i],p=[x,-.085,.003],q=[x*1.04,-.09-l*.52,.0095],e=[x*1.02,-.09-l,.0125];L.push(K(p,q,.0155,.0142,HAUT,.012),K(q,e,.0142,.0125,HAUT,.004),{...E([e[0],e[1]+.001,e[2]-.0085],[.0085,.012,.007],'#c4283f',.004),ck:.0025})}
    const o=GZ+(so.top+.012)*GK;L.push(K([-.03,-.02,.008],[-.066,-.05,.04],.024,.0185,HAUT,.03),K([-.066,-.05,.04],[-.05,-.084,o+.012],.0185,.0165,HAUT,.012),K([-.05,-.084,o+.012],[-.018,-.123,o+.0125],.0165,.0145,HAUT,.006),{...E([-.0125,-.128,o+.0215],[.009,.0115,.006],'#c4283f',.004,[0,0,.7]),ck:.0025});
    L.push({t:5,s:1,p:[0,0,0],k:.004,f:(x,y,z)=>so.f(x/GK,(z-GZ)/GK,-(y-GY)/GK)*GK-.0012});return form(L)};
  const handO=netz(offen(),50*fein|0),greifG={};
  W.arme=[-1,1].map(d=>{const sch=an(gruppe(mesh(oberG,s.strick)),d*.31,1.32,-.01),ell=an(gruppe(mesh(unterG,s.strick)),0,-.27,0),ha=an(gruppe(mesh(handO,s.haut)),0,-.27,0);if(d>0)ha.scale.x=-1;
    if(d<0)for(let i=0;i<4;i++)ell.add(an(mesh(new THREE.TorusGeometry(.062-i*.002,.0078,8,26),s.gold),0,-.2-i*.017,0,1.57+(i%2?.12:-.1),0));
    ell.add(ha);sch.add(ell);G.add(sch);return{sch,ell,ha}});
  const HS=W.arme[0].ha.scale;HS.setScalar(1.35);W.arme[1].ha.scale.set(-1.25,1.25,1.25);
  G.add(hals);W.g=G;W.kopf=kopf;W.hals=hals;W.leib=leib;
  /* Schlappen in der Hand */
  W.griff=an(gruppe(),0,GY,GZ,Math.PI/2,0,0);W.arme[0].ha.add(W.griff);const handAuf=W.arme[0].ha.children[0],handZu=mesh(handO,s.haut);handZu.frustumCulled=false;W.arme[0].ha.add(handZu);
  W.schlappen=i=>{W.griff.clear();const t=terlik(i);t.scale.setScalar(GK/.19);W.griff.add(t);const a=TERLIK[i].id==='takunya'?'takunya':'rest';handZu.geometry=greifG[a]||(greifG[a]=netz(greifF(a),64*fein|0))};
  W.formen={leibF,alleF,rockF,kopfF,tuchF,greifF,offen,handZu,handAuf,oberG,unterG};
  /* Gefühle und Bewegung */
  const z={auf:0,breit:.4,laune:.4,wut:0,blinz:0,wurf:9,rede:0,jubel:0,bereit:0,greif:0,leer:false,bx:0,by:0,ziel:{laune:.4,wut:0}};W.z=z;
  const m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),m3=new THREE.Matrix4(),pv=V(0,0,0),PA=[[0,-.11,0,.1],[0,-.2,0,.075]],PH=[[0,-.05,.01,.062],[0,-.13,.02,.05]],PS=[];for(const y of[-.12,-.24,-.35,-.44])for(const x of[-.08,.08])for(const q of[.02,.105])PS.push([x,y,q,.022]);
  const luft=(x,y,z)=>Math.min(leibF(x,y,z),alleF(x,y,z)-(z>0?.028:.006),Math.min(tuchF(x/.335,(y-1.77)/.335,(z-.04)/.335),kopfF(x/.335,(y-1.77)/.335,(z-.04)/.335))*.335-.02);
  const frei=(a,sl)=>{for(const o of[a.sch,a.ell,a.ha])o.updateMatrix();m1.copy(a.sch.matrix);m2.multiplyMatrices(m1,a.ell.matrix);m3.multiplyMatrices(m2,a.ha.matrix);const t=(l,m)=>{for(const p of l){pv.set(p[0],p[1],p[2]).applyMatrix4(m);if(luft(pv.x,pv.y,pv.z)<p[3])return false}return true};return t(PA,m2)&&t(PH,m3)&&(!sl||t(PS,m3))};let spreiz=0;
  W.HOLT=.075;const pose=[-.5,-.62,-.95,0];W.wirf=()=>{z.wurf=0;z.bereit=1.1};W.sag=d=>{z.rede=d};
  let nb=2;
  W.tick=(t,dt)=>{
    z.wurf+=dt;z.rede=Math.max(0,z.rede-dt);z.jubel=Math.max(0,z.jubel-dt);
    z.laune+=(z.ziel.laune-z.laune)*Math.min(1,dt*8);z.wut+=(z.ziel.wut-z.wut)*Math.min(1,dt*8);
    nb-=dt;if(nb<0){nb=1.5+Math.random()*3;z.blinz=1}z.blinz=Math.max(0,z.blinz-dt*7);
    const red=z.rede>0?(.35+.4*Math.abs(Math.sin(t*13))+.25*Math.abs(Math.sin(t*21+1))):0;z.auf+=(Math.max(red,z.jubel>0?.7:0)-z.auf)*Math.min(1,dt*22);
    W.mund(klemm(z.auf),.45+z.wut*.35+(z.laune>0?.3*z.laune:0),z.laune*(1-z.auf*.6));
    const lid=-.62+.36*z.wut+(z.laune>.6?.12:0)+Math.sin(Math.min(1,z.blinz)*3.14)*1.05;
    for(const a of W.augen){a.ober.rotation.x=lid;a.unter.rotation.x=.42-(z.laune>.6?.24:0)-.1*z.wut;a.ball.rotation.set(-z.by*.4,z.bx*.45,0)}
    W.brauen.forEach((b,i)=>{const d=i?1:-1;b.rotation.z=d*(.36*z.wut-.08);b.position.y=.44-.075*z.wut+.07*z.auf*(1-z.wut)+(z.laune>.7?.03:0);b.position.x=d*(.35-.025*z.wut);b.position.z=.015+.085*z.wut});
    const at=Math.sin(t*2.1),w=z.wurf,A=W.arme[0],L=W.arme[1];
    // Arm: locker an der Hüfte, bereit bei Ziel im Visier, Ausholen und Peitsche nur beim Wurf
    z.bereit=Math.max(0,z.bereit-dt);
    let zi,ra;if(w<W.HOLT){zi=[-3.2,-.5,-1.75,-.42];ra=52}else if(w<.2){zi=[-.85,-.34,-.04,.46];ra=40}else if(w<.32){zi=[-.5,-.4,-.2,.3];ra=13}
    else if(z.greif>0){zi=[-.12,-.42,-.5,.06];ra=13}else if(z.bereit>0){zi=[-1.75,-.85,-1.45,-.2];ra=9}
    else{const tp=t%4.6,kl=tp<.9?Math.abs(Math.sin(tp*6.98)):0;zi=[-.5+kl*.1,-.62,-.95-kl*.42,-.04];ra=kl?16:6} // klopft ab und zu ungeduldig
    const an_=1-Math.exp(-ra*dt);for(let i=0;i<4;i++)pose[i]+=(zi[i]-pose[i])*an_;
    let[sx,sz,ex,dr]=pose;
    W.griff.visible=!z.leer&&(w>.34||w<W.HOLT+.02);handZu.visible=W.griff.visible;handAuf.visible=!handZu.visible;
    if(z.jubel>0){const h=Math.sin(t*15);sx=-2.9+h*.2;ex=-.35;sz=-.42;L.sch.rotation.set(-2.9-h*.2,0,.45);L.ell.rotation.set(-.35,0,0);L.ha.rotation.set(.12,Math.PI,0)}
    else{L.sch.rotation.set(.248,.587,.95);L.ell.rotation.set(1.309,0,-2.312);L.ha.rotation.set(.004,2.458,.059)}
    // Abstandswächter: kommt Arm, Hand oder Schlappen zu nah an Körper oder Kopf, spreizt sich der Arm, bis Luft ist
    A.ell.rotation.set(ex,0,0);A.ha.rotation.set(z.jubel>0?.12:-.15,z.jubel>0?Math.PI:0,0);let sp=Math.max(0,spreiz-dt*2.2);for(let i=0;i<16;i++){A.sch.rotation.set(sx+at*.03,0,sz-sp);if(frei(A,W.griff.visible))break;sp+=.05}spreiz=sp;
    G.rotation.y=(G.userData.dreh||0)+dr*.55;G.position.y=(G.userData.y||0)+(z.jubel>0?Math.abs(Math.sin(t*9))*.07:0);
    leib.scale.set(1+at*.006,1,1+at*.012);hals.rotation.set(.05*z.auf+(w<.24?.12:0)+at*.012,-dr*.45+z.bx*.18,Math.sin(t*1.3)*.025-dr*.06);
    kopf.position.y=.27+Math.sin(t*2.1+.6)*.004+(z.rede>0?Math.sin(t*17)*.006:0)};
  G.traverse(o=>{o.frustumCulled=false});return W}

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

const RD={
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
    const TX=['BUFFET AB 6. SCHLACHT AB 5:30.','ECHTE FAKES! KEINE FALSCHEN!','POOLBAR: 9 UHR IST AUCH ABEND','SCHWIEGERMUTTER ALL INCLUSIVE','LIEGE WEG? PECH GEHABT, ABI!','HAARE HEUTE 2 FÜR 1','MAMA HAT GESAGT: NEIN!','SONNENBRAND 2 ZUM PREIS VON 1','WLAN? FRAG DEINEN VATER!','KLO KAPUTT, MEER GEHT NOCH','HANDTUCH WEG? HEUL DOCH!','WER DAS LIEST, HAT PAUSE'];const c=leinwand(1400,150,()=>{}),t=tex(c,{an:8}),g=new THREE.PlaneGeometry(9.4,1,30,1);const b=mesh(g,new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.06,side:THREE.DoubleSide}));b.position.set(6.6,.1,0);let n=Math.random()*TX.length|0;
    const neu=()=>{const x=c.getContext('2d');x.fillStyle='#fff6e6';x.fillRect(0,0,1400,150);x.fillStyle='#c9202f';x.fillRect(0,0,1400,10);x.fillRect(0,140,1400,10);x.font='104px Lalezar,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(TX[n++%TX.length],700,84,1340);t.needsUpdate=true};neu();G.add(L,b,rohr([[.95,.1,0],[1.9,.1,0]],.015,s.schwarz,4));
    return{g:G,r:1.5,neu,tick:q=>{pr.rotation.x=q*40;const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*1.3-q*5)*.13);p.needsUpdate=true;L.rotation.x=Math.sin(q*1.4)*.12}}},
  ballon(){const s=stoff(),G=gruppe();const b=mesh(einmal('bl',()=>netz(form([E([0,.52,0],[.29,.34,.29],'#e9283d'),K([0,.24,0],[0,.16,0],.07,.03,'#e9283d',.08),T([0,.15,0],.035,.016,'#b81428',.01)]),36)),mat({vertexColors:true,roughness:.12,rand:1.6}));const n=nazar(.17);n.position.y=-.32;G.add(b,rohr([[0,.15,0],[.02,-.0,0],[0,-.16,0]],.006,s.schwarz,10),n);return{g:G,r:.62,tick:t=>{G.rotation.y=Math.sin(t*1.3)*.5;G.rotation.z=Math.sin(t*1.7)*.09}}},
};
export function simit(r){const o=einmal('si',()=>{const L=[],w=wuerfel(3);for(const q of[0,Math.PI]){const p=[];for(let i=0;i<48;i++){const a=i/48*6.283,t=a*7+q;p.push(V(Math.cos(a)*(1+Math.cos(t)*.13),Math.sin(a)*(1+Math.cos(t)*.13),Math.sin(t)*.13))}L.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,true),110,.165,8,true),M(),'#b5611f'])}
    const g=new THREE.SphereGeometry(.035,5,4);for(let i=0;i<230;i++){const a=w()*6.283,b=w()*6.283,R=1+Math.cos(b)*.26;L.push([g,M(Math.cos(a)*R,Math.sin(a)*R,Math.sin(b)*.26,0,0,a+w(),1.5,.8,.8),w()>.5?'#ffe6b0':'#f3cf8a'])}return bund(L)});const m=mesh(o,stoff().glatt);m.scale.setScalar(r/1.25);return gruppe(m)}
export const ding=art=>RD[art]();
export function krone(){const s=stoff(),g=gruppe(),n=8;const r=mesh(new THREE.CylinderGeometry(.15,.135,.075,28,1,true),mat({color:'#f3b52f',metalness:.95,roughness:.22,rand:.6,side:THREE.DoubleSide}));g.add(r);for(let i=0;i<n;i++){const a=i/n*6.283;g.add(an(mesh(new THREE.ConeGeometry(.038,.12,8),s.gold),Math.sin(a)*.145,.085,Math.cos(a)*.145),an(kugel(.02,mat({color:i%2?'#e2203c':'#18b4c4',roughness:.05,rand:2}),10,8),Math.sin(a)*.147,.152,Math.cos(a)*.147))}return g}
export const teyze=i=>mama(.5,[{tk:'#8a4fc0',td:'#6a3498',tuch:['#e8467c','#c22f63','#8e1c44']},{tk:'#e8702a',td:'#b9501a',tuch:['#f2b52c','#d9962a','#a8641a']}][i]);
