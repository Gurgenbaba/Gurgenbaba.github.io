// Hasan Baba: Schiebermütze, Schnauzer, Pullunder und eine Hose, die ohne Gürtel nicht hält
import * as THREE from 'three';
import {E,K,B,T,weg,form,netz,vorn,richtung,mat,rgb,klemm,misch,sanft,leinwand,tex,bilder,wuerfel,koernen,ueberall} from './stoffe.js';
import {mesh,gruppe,an,rohr,kugel,einmal,stoff,HAUT,terlik} from './figuren.js';
import {schlaufe} from './guertel.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),HA=rgb(HAUT),GR=rgb('#6e6461');
/* Stoffe */
const karo=()=>leinwand(256,256,(x,b,h)=>{x.fillStyle='#eef3f8';x.fillRect(0,0,b,h);for(let i=0;i<4;i++){x.fillStyle='rgba(60,110,175,.5)';x.fillRect(i*64+6,0,16,h);x.fillRect(0,i*64+6,b,16);x.fillStyle='rgba(200,40,60,.5)';x.fillRect(i*64+42,0,5,h);x.fillRect(0,i*64+42,b,5)}koernen(x,b,h,.07,4,32,3)});
const rauten=(g='#d8962a',r1='#8a1f33',r2='#1f6f73',li='#fff0d0')=>leinwand(512,512,(x,b,h)=>{x.fillStyle=g;x.fillRect(0,0,b,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const X=i*128+64,Y=j*128+64;x.fillStyle=(i+j)%2?r1:r2;x.beginPath();x.moveTo(X,Y-62);x.lineTo(X+42,Y);x.lineTo(X,Y+62);x.lineTo(X-42,Y);x.fill()}x.strokeStyle=li;x.lineWidth=4;x.setLineDash([9,7]);for(let i=-1;i<5;i++)for(let j=-1;j<5;j++){const X=i*128+128,Y=j*128+64;x.beginPath();x.moveTo(X-64,Y-85);x.lineTo(X+64,Y+85);x.moveTo(X+64,Y-85);x.lineTo(X-64,Y+85);x.stroke()}x.setLineDash([]);
  // Maschen
  for(let j=0;j<43;j++)for(let i=0;i<43;i++)for(const d of[-1,1]){x.fillStyle=d>0?'rgba(255,255,255,.13)':'rgba(40,10,0,.17)';x.beginPath();x.ellipse(i*12+6+d*2.7,j*12+6,2.6,6.4,d*.5,0,7);x.fill()}koernen(x,b,h,.1,6,32,3)});
const tweed=(a,b2,c)=>leinwand(256,256,(x,b,h)=>{x.fillStyle=a;x.fillRect(0,0,b,h);for(let j=0;j<32;j++)for(let i=0;i<32;i++){const z=(i+((j>>2)%2?j:-j)+64)%4;if(z<2){x.fillStyle=z?b2:c;x.globalAlpha=.55;x.fillRect(i*8,j*8,8,8)}}x.globalAlpha=1;koernen(x,b,h,.22,9,32,3)});
const cord=c=>leinwand(256,256,(x,b,h)=>{for(let i=0;i<32;i++){const g=x.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,'#2a1a10');g.addColorStop(.3,c);g.addColorStop(.7,c);g.addColorStop(1,'#2a1a10');x.fillStyle=g;x.fillRect(i*8,0,8,h)}koernen(x,b,h,.14,5,32,3)});
const herzen=()=>leinwand(256,256,(x,b,h)=>{x.fillStyle='#fff6ee';x.fillRect(0,0,b,h);const f=(X,Y,s)=>{x.fillStyle='#e2203c';x.beginPath();x.moveTo(X,Y+s);x.bezierCurveTo(X-s*1.7,Y-s*.1,X-s*.8,Y-s*1.2,X,Y-s*.4);x.bezierCurveTo(X+s*.8,Y-s*1.2,X+s*1.7,Y-s*.1,X,Y+s);x.fill()};for(let i=0;i<3;i++)for(let j=0;j<4;j++)ueberall(b,h,i*85+(j%2)*42+22,j*64+32,30,(a,c)=>f(a,c,15));koernen(x,b,h,.05,3,32,3)});
export function baba(fein=1,fa={}){
  const s={...stoff(),lid:einmal('blid',()=>mat({color:'#cf946c',roughness:.6,rand:.6}))},hemdM=einmal('bhemd',()=>mat({map:tex(karo()),tri:2.6,roughness:.8,rand:.8})),westeM=mat({map:tex(rauten(...(fa.weste||[]))),tri:1.55,falte:.014,roughness:.95,rand:1.1}),G=gruppe(),W={};
  /* --- Kopf --- */
  const r1='#e39a78',bart=(x,y,z)=>{const t=sanft((-.2-y)*4)*sanft((z+.75)*3)*.42;return HA.map((v,i)=>misch(v,GR[i],t))};
  const kopfF=form([
    E([0,.1,0],[.84,.76,.84],HAUT),E([0,-.36,.14],[.8,.58,.68],bart,.35),
    E([-.42,-.2,.5],[.31,.29,.28],r1,.3),E([.42,-.2,.5],[.31,.29,.28],r1,.3),
    E([0,-.74,.52],[.3,.2,.22],bart,.22),E([0,-.88,.16],[.6,.26,.48],bart,.25),E([.86,.02,.06],[.09,.21,.15],r1,.07),E([-.86,.02,.06],[.09,.21,.15],r1,.07),
    weg({...E([-.34,.14,.95],[.25,.2,.2],'#c98263',.16)}),weg({...E([.34,.14,.95],[.25,.2,.2],'#c98263',.16)}),
    K([0,.28,.82],[0,-.04,1.06],.09,.135,HAUT,.16),E([0,-.07,1.1],[.19,.17,.18],'#e08a68',.1),
    E([-.17,-.12,.98],[.1,.085,.1],'#e39a78',.06),E([.17,-.12,.98],[.1,.085,.1],'#e39a78',.06),
    K([-.5,.36,.68],[-.12,.36,.8],.07,.06,HAUT,.16),K([.5,.36,.68],[.12,.36,.8],.07,.06,HAUT,.16),
  ]);
  const kopf=gruppe(mesh(netz(kopfF,64*fein|0),s.haut));
  // Haarkranz: grau an den Schläfen
  const haarF=form([E([0,.06,-.12],[.9,.86,.84],(x,y,z)=>y<.12+z*.3?rgb('#8d8580'):rgb('#2b211e')),weg(E([0,-.1,.95],[1.1,1.4,.92],null,.05)),weg(E([0,-1.05,.05],[1.2,.62,1.2],null,.08)),weg(E([.95,.0,.12],[.16,.26,.2],null,.04)),weg(E([-.95,.0,.12],[.16,.26,.2],null,.04))],(x,y,z)=>Math.sin(x*42+y*14)*.009+Math.sin(z*36+y*8)*.008);
  kopf.add(mesh(netz(haarF,50*fein|0),mat({vertexColors:true,roughness:.75,rand:1})));
  for(const d of[-1,1])kopf.add(mesh(netz(form([K([d*.8,.42,.3],[d*.79,.02,.36],.07,.055,'#8d8580')],(x,y,z)=>Math.sin(y*50)*.006),20),s.matt)); // Koteletten
  /* Schiebermütze */
  const KP=fa.kappe||['#6d665c','#4a443c','#a59a87'];
  const tuchF=form([E([0,.66,-.06],[1.0,.3,1.0],'#fff',.1,[.1,0,0]),E([0,.5,-.04],[.9,.24,.9],'#fff',.12),E([0,.6,.42],[.8,.23,.56],'#fff',.2),weg(E([0,.1,-.02],[.84,.5,.84],null,.03))],(x,y,z)=>Math.sin(Math.atan2(x,z+.06)*8)*.012*klemm((y-.55)*4));
  const schirmF=form([E([0,.47,.86],[.64,.07,.4],'#fff',.05,[.26,0,0])]),kapM=mat({map:tex(tweed(...KP)),tri:.95,falte:.006,roughness:.95,rand:.9});
  kopf.add(mesh(netz(tuchF,64*fein|0),kapM),mesh(netz(schirmF,46*fein|0),kapM),an(kugel(.06,kapM),0,.95,-.06));
  /* Augen */
  const iris=leinwand(128,128,(x)=>{const g=x.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'#1a0d08');g.addColorStop(.42,'#1a0d08');g.addColorStop(.47,'#8a4a1f');g.addColorStop(.75,'#5a2c12');g.addColorStop(.92,'#2a140a');g.addColorStop(1,'#1a0d08');x.fillStyle=g;x.fillRect(0,0,128,128);x.strokeStyle='rgba(230,150,70,.4)';for(let i=0;i<40;i++){const a=i/40*6.28;x.beginPath();x.moveTo(64+Math.cos(a)*29,64+Math.sin(a)*29);x.lineTo(64+Math.cos(a)*50,64+Math.sin(a)*50);x.stroke()}});
  const irisM=new THREE.MeshStandardMaterial({map:tex(iris),roughness:.08});
  W.augen=[-1,1].map(d=>{const sitz=an(gruppe(),d*.335,.12,.68),ball=gruppe(kugel(.225,s.weiss,28,20));
    const ig=new THREE.SphereGeometry(.2305,28,10,0,6.2832,0,.56);{const p=ig.attributes.position,u=ig.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/.245,.5+p.getZ(i)/.245)}ig.rotateX(Math.PI/2);
    ball.add(mesh(ig,irisM,false),an(kugel(.034,s.punkt,10,8),-.06,.075,.2),an(kugel(.016,s.punkt,8,6),.06,-.045,.215));
    const ober=gruppe(mesh(new THREE.SphereGeometry(.246,30,12,0,6.2832,0,1.57),s.lid,false));
    const wim=new THREE.TorusGeometry(.249,.017,6,30,Math.PI);wim.rotateX(Math.PI/2);ober.add(mesh(wim,s.schwarz,false));
    const unter=gruppe(mesh(new THREE.SphereGeometry(.241,30,12,0,6.2832,1.57,1.57),s.lid2,false));
    sitz.add(ball,ober,unter);sitz.rotation.y=d*.13;kopf.add(sitz);return{ball,ober,unter}});
  /* Brauen */
  W.brauen=[-1,1].map(d=>{const p=[[-.24,-.05],[-.1,.045],[.08,.06],[.25,-.03]].map(([x,y])=>{const X=d*(.35+x),Y=.44+y;return[X-d*.35,Y-.44,vorn(kopfF,X,Y)+.0]});
    const kurve=new THREE.CatmullRomCurve3(p.map(q=>V(...q))),g=new THREE.TubeGeometry(kurve,18,.078,8);const P=g.attributes.position,c=V(0,0,0);for(let i=0;i<P.count;i++){const t=(i/9|0)/18;kurve.getPoint(t,c);const w=.35+.8*Math.sin(Math.PI*klemm(.12+t*.86))**.7*(1.15-t*.45);P.setXYZ(i,c.x+(P.getX(i)-c.x)*w,c.y+(P.getY(i)-c.y)*w,c.z+(P.getZ(i)-c.z)*w*.8)}g.computeVertexNormals();
    const o=gruppe(mesh(g,s.braue),(()=>{const a=kugel(.001,s.braue,6,4);return a})());o.position.set(d*.35,.44,.01);kopf.add(o);return o});
  /* Der Schnauzer */
  {const st=(x,y,z)=>{const q=Math.sin(x*70+y*30)*.5+.5;return rgb(q>.8?(fa.bart2||'#33251f'):(fa.bart||'#1f1512'))},L=[];for(const d of[-1,1])L.push(K([d*.05,-.235,1.02],[d*.27,-.29,.97],.105,.098,st,.05),K([d*.27,-.29,.97],[d*.5,-.42,.79],.098,.045,st,.04),K([d*.5,-.42,.79],[d*.6,-.35,.72],.045,.018,st,.03));
   W.schnauz=mesh(netz(form(L,(x,y,z)=>Math.sin(x*60+y*26)*.007),58*fein|0),mat({vertexColors:true,roughness:.55,rand:1}));kopf.add(W.schnauz)}
  /* Mund */
  const nx=20,ny=16,ZT=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)ZT[j*nx+i]=vorn(kopfF,-.42+.84*i/(nx-1),-.95+.8*j/(ny-1));
  const mz=(x,y)=>{const a=klemm((x+.42)/.84)*(nx-1.001),b=klemm((y+.95)/.8)*(ny-1.001),i=a|0,j=b|0,u=a-i,v=b-j;return misch(misch(ZT[j*nx+i],ZT[j*nx+i+1],u),misch(ZT[j*nx+nx+i],ZT[j*nx+nx+i+1],u),v)};
  const NL=44,lipG=new THREE.BufferGeometry(),lipP=new Float32Array(NL*7*3),lipI=[];for(let i=0;i<NL;i++)for(let k=0;k<7;k++){const a=i*7+k,b=i*7+(k+1)%7,c=((i+1)%NL)*7+k,d=((i+1)%NL)*7+(k+1)%7;lipI.push(a,b,c,b,d,c)}
  lipG.setAttribute('position',new THREE.BufferAttribute(lipP,3));lipG.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(NL*14),2));lipG.setIndex(lipI);
  const lip=mesh(lipG,mat({color:'#a9594e',roughness:.55,rand:.4,side:THREE.DoubleSide}),false);
  const RI=13,inG=new THREE.BufferGeometry(),inP=new Float32Array((RI*NL+1)*3),inC=new Float32Array((RI*NL+1)*3),inI=[];
  for(let i=0;i<NL;i++){inI.push(0,1+i,1+(i+1)%NL);for(let r=0;r<RI-1;r++){const a=1+r*NL+i,b=1+r*NL+(i+1)%NL;inI.push(a,a+NL,b,b,a+NL,b+NL)}}
  inG.setAttribute('position',new THREE.BufferAttribute(inP,3));inG.setAttribute('color',new THREE.BufferAttribute(inC,3));inG.setIndex(inI);
  const innen=new THREE.Mesh(inG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  lip.frustumCulled=innen.frustumCulled=false;kopf.add(lip,innen);
  W.mund=(auf,breit,laune)=>{ // auf 0..1, laune -1..1
    const w=.2+.1*breit,o=.022+.2*auf,cy=-.5-.07*auf;
    const pt=(a,f)=>{const c=Math.cos(a),x=w*c*f,ob=Math.sin(a);const y=cy+(ob>0?ob*o*.72:ob*o*1.12)*f+laune*.075*(c*c)*f*f+(ob>0&&auf<.5?.018*Math.cos(c*7)*f:0);return[x,y]};
    const p=lipG.attributes.position;for(let i=0;i<NL;i++){const a=i/NL*6.2832,[x,y]=pt(a,1),z=mz(x,y),ob=Math.sin(a),d=(ob>0?.034:.047)*(.35+.65*Math.abs(ob)**.6);
      for(let k=0;k<7;k++){const q=k/7*6.2832,rad=Math.cos(q)*d;p.setXYZ(i*7+k,x+Math.cos(a)*rad*.8,y+(ob>=0?1:-1)*rad*Math.max(Math.abs(ob),.35),z+.012+Math.sin(q)*d*.95)}}
    p.needsUpdate=true;lipG.computeVertexNormals();
    const q=inG.attributes.position,c=inG.attributes.color,set=(k,x,y,f)=>{q.setXYZ(k,x,y,mz(x,y)+.014);const rel=(y-cy)/o;let col=[.13,.015,.02];if(auf>.12){if(rel>.72-.4*klemm(auf*1.2))col=[.93,.9,.84];else if(rel<-.45&&f<.9)col=[.62,.12,.13]}c.setXYZ(k,...col)};
    set(0,0,cy+laune*0,0);for(let r=0;r<RI;r++)for(let i=0;i<NL;i++){const[x,y]=pt(i/NL*6.2832,(r+1)/RI);set(1+r*NL+i,x,y,(r+1)/RI)}q.needsUpdate=c.needsUpdate=true};
  W.mund(0,.4,.4);
  kopf.scale.setScalar(.335);const hals=an(gruppe(kopf),0,1.5,.02);kopf.position.set(0,.27,.02);
  /* --- Körper --- */
  const TK='#fff',TD=fa.td||'#5a1626',HE='#e9eef4';
  const leibF=form([E([0,1.02,.03],[.4,.34,.35],TK),E([0,1.2,.04],[.33,.17,.24],TK,.14),K([-.23,1.32,-.01],[.23,1.32,-.01],.125,.125,TK,.16),weg(B([0,.62,0],[1,.36,1],.01,TK,.03))]),halsF=form([K([0,1.34,0],[0,1.55,.03],.125,.115,HAUT,.05)]);
  const leib=mesh(netz(leibF,56*fein|0),westeM);G.add(mesh(netz(halsF,18),s.haut));
  // Halsausschnitt mit Bluse
  const auflage=(f,pt,nu,nv,ab,hinten)=>{const P=[],N=[],U=[],I=[],n=[0,0,0];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,[x,y]=pt(u,v);const z=hinten?-vorn((a,b,c)=>f(a,b,-c),x,y):vorn(f,x,y);richtung(f,x,y,z,n);P.push(x+n[0]*ab,y+n[1]*ab,z+n[2]*ab);N.push(...n);U.push(u,1-v)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=j*(nu+1)+i;I.push(q,q+nu+1,q+1,q+1,q+nu+1,q+nu+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
  G.add(leib,mesh(auflage(leibF,(u,v)=>{const w=.012+.125*(1-v);return[(u*2-1)*w,misch(1.4,1.1,v)]},12,16,.008),mat({map:tex(karo(),{rx:.55,ry:1.1}),rand:.5}),false));
  for(const d of[-1,1]){const p=[];for(let i=0;i<=12;i++){const v=i/12,x=d*(.012+.125*(1-v)),y=misch(1.42,1.1,v);p.push([x,y,vorn(leibF,x,y)+.008])}for(let i=1;i<6;i++){const y=1.1-i*.05;p.push([d*.012,y,vorn(leibF,d*.012,y)+.006])}G.add(rohr(p,.017,mat({color:TD,roughness:.95}),30))}
  for(let i=0;i<3;i++){const y=1.36-i*.09;G.add(an(kugel(.013,s.weiss,10,8),0,y,vorn(leibF,0,y)+.014))}
  for(const d of[-1,1])G.add(mesh(netz(form([K([d*.02,1.43,.12],[d*.12,1.47,.03],.03,.035,HE,.02),K([d*.02,1.43,.12],[d*.1,1.375,.17],.028,.018,HE,.02)]),22),s.matt)); // Hemdkragen
  // Bleistift hinterm Ohr, Kugelschreiber in der Westentasche
  kopf.add(an(mesh(new THREE.CylinderGeometry(.028,.028,.62,8),mat({color:'#ffc83a',roughness:.4})),.93,.16,.12,1.35,0,.1),an(mesh(new THREE.ConeGeometry(.028,.09,8),s.schwarz),.945,.09,.46,1.6,0,.0));
  {const y=1.2,x=.2,z=vorn(leibF,x,y),n=[0,0,0];richtung(leibF,x,y,z,n);const g=gruppe(mesh(new THREE.BoxGeometry(.12,.11,.014),mat({color:TD,roughness:.95})));['#164f9c','#c9202f'].forEach((c,i)=>g.add(an(mesh(new THREE.CylinderGeometry(.009,.009,.09,8),mat({color:c,roughness:.25})),-.02+i*.035,.07,0)));g.position.set(x+n[0]*.012,y+n[1]*.012,z+n[2]*.012);g.quaternion.setFromUnitVectors(V(0,0,1),V(...n));G.add(g)}
  /* Bündchen der Weste */
  const bund_=mat({color:TD,map:tex(bilder.strick(),{rx:26,ry:2}),roughness:.95,rand:.9,side:THREE.DoubleSide});
  {const P=[],I=[],U=[],n=64,ho=[.965,.975,1.0,1.03,1.045],ab=[.0,.022,.026,.022,.0];for(let i=0;i<=n;i++){const a=i/n*6.283,dx=Math.sin(a),dz=Math.cos(a);ho.forEach((y,j)=>{let r=.7;for(let k=0;k<44;k++)r-=leibF(dx*r,Math.max(y,1.0),dz*r)*.8;P.push(dx*(r+ab[j]),y,dz*(r+ab[j]));U.push(i/n,j/4)})}
   for(let i=0;i<n;i++)for(let j=0;j<4;j++){const q=i*5+j;I.push(q,q+5,q+1,q+1,q+5,q+6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();G.add(mesh(g,bund_))}
  /* Unterhose mit Herzchen, darüber die Hose. Ohne Gürtel rutscht sie bei jedem Hieb */
  const boxF=form([K([0,.62,0],[0,1.0,.02],.325,.36,'#fff'),K([-.16,.56,.0],[-.165,.42,.01],.165,.165,'#fff',.05),K([.16,.56,.0],[.165,.42,.01],.165,.165,'#fff',.05),weg(B([0,.24,0],[1,.17,1],.01,'#fff',.02)),weg(B([0,1.3,0],[1,.3,1],.01,'#fff',.02))]);
  G.add(mesh(netz(boxF,44*fein|0),einmal('bbox',()=>mat({map:tex(herzen()),tri:2.1,roughness:.85,rand:.8}))));
  for(const d of[-1,1])G.add(mesh(netz(form([K([d*.165,.46,.01],[d*.155,.12,.01],.115,.075,HAUT)]),20),s.haut));
  const hoseF=form([K([0,.64,0],[0,.94,.02],.375,.405,'#fff'),K([-.17,.6,.0],[-.175,.16,.02],.2,.165,'#fff',.07),K([.17,.6,.0],[.175,.16,.02],.2,.165,'#fff',.07),weg(B([0,1.33,0],[1,.36,1],.01,'#fff',.02)),weg(B([0,-.1,0],[1,.17,1],.01,'#fff',.02))],(x,y,z)=>Math.sin(y*46+Math.sin(x*9)*2)*.007*klemm((.42-y)*5)+Math.sin(Math.atan2(x,z)*9+y*3)*.005);
  const hose=gruppe(mesh(netz(hoseF,52*fein|0),mat({map:tex(cord(fa.hose||'#6b4a34')),tri:1.7,falte:.006,roughness:.9,rand:.9})));
  {const lm=mat({color:fa.hose||'#5a3d2a',roughness:.9,rand:.7});for(const a of[.55,-.55,2.3,-2.3,3.14]){const dx=Math.sin(a),dz=Math.cos(a);let r=.7;for(let k=0;k<40;k++)r-=hoseF(dx*r,.92,dz*r)*.8;hose.add(an(mesh(new THREE.BoxGeometry(.035,.1,.022),lm),dx*(r+.006),.915,dz*(r+.006),0,a,0))}}
  G.add(hose);W.hose=hose;const alleF=hoseF;
  // Füße
  for(const d of[-1,1]){const f=mesh(netz(form([E([0,.07,.04],[.075,.065,.15],'#d8d4cc'),K([0,.08,-.05],[0,.3,-.05],.06,.07,'#d8d4cc',.05)]),20),s.matt);const t=terlik(0);t.scale.setScalar(1.05);const fg=an(gruppe(f,an(t,0,0,.02)),d*.15,0,.12,0,d*.18);G.add(fg)}
  /* --- Arme --- */
  const oberG=netz(form([K([0,.0,0],[0,-.27,0],.118,.1,HE)]),26),unterG=netz(form([K([0,0,0],[0,-.04,0],.1,.094,HE),T([0,-.07,0],.07,.03,HE,.03),K([0,-.06,0],[0,-.27,0],.07,.052,HAUT,.004)]),44);
  /* Offene Hand und Greifhand. Die Greifhand entsteht um die Sohle herum: Finger flach darunter, Daumen obendrauf,
     und was die Sohle berührt, wird mit etwas Luft aus der Hand herausgeformt. So kann nichts durchstechen. */
  const GK=.2023,GY=-.237,GZ=.0265,handflaeche=()=>[E([0,-.05,0],[.05,.06,.032],HAUT),K([0,.02,0],[0,-.02,0],.04,.042,HAUT,.03)];
  const offen=()=>{const L=handflaeche();for(let i=0;i<4;i++){const x=-.036+i*.024,l=[.05,.06,.057,.045][i],k=.25,a=[x,-.095,.004],b=[x*1.1,-.095-l*Math.cos(k),l*Math.sin(k)],c=[x*1.1,b[1]-l*.8*Math.cos(k*2.3),b[2]+l*.8*Math.sin(k*2.3)];L.push(K(a,b,.0148,.0138,HAUT,.012),K(b,c,.0138,.0122,HAUT,.004),{...E([c[0],c[1]+.002,c[2]-.01],[.0085,.011,.0085],'#f2c9a6',.004),ck:.0025})}
    L.push(K([-.04,-.035,.012],[-.068,-.075,.035],.0175,.0155,HAUT,.02),K([-.068,-.075,.035],[-.05,-.108,.056],.0155,.013,HAUT,.005));return form(L)};
  const faustF=form([E([0,-.05,0],[.055,.058,.036],HAUT),K([0,.02,0],[0,-.02,0],.044,.044,HAUT,.03),...[0,1,2,3].flatMap(i=>{const x=-.042+i*.028;return[K([x,-.078,-.012],[x,-.108,.02],.0185,.018,HAUT,.009),K([x,-.108,.02],[x,-.086,.052],.018,.0165,HAUT,.004),K([x,-.086,.052],[x,-.055,.045],.0165,.015,HAUT,.004)]}),K([-.045,-.03,.02],[-.066,-.06,.052],.022,.02,HAUT,.02),K([-.066,-.06,.052],[-.012,-.083,.072],.019,.016,HAUT,.006),{...E([-.006,-.084,.085],[.012,.009,.005],'#f2c9a6',.004),ck:.0025}]);
  const handO=netz(offen(),50*fein|0),faustG=netz(faustF,56*fein|0);
  W.arme=[-1,1].map(d=>{const sch=an(gruppe(mesh(oberG,hemdM)),d*.31,1.32,-.01),ell=an(gruppe(mesh(unterG,s.matt)),0,-.27,0),ha=an(gruppe(mesh(handO,s.haut)),0,-.27,0);if(d>0)ha.scale.x=-1;
    if(d>0){ell.add(an(mesh(new THREE.TorusGeometry(.058,.012,8,26),s.gold),0,-.225,0,1.57),an(mesh(new THREE.CylinderGeometry(.036,.036,.018,20),s.gold),-.03,-.225,.052,1.57,0,.5),an(mesh(new THREE.CylinderGeometry(.028,.028,.02,20),s.weiss),-.031,-.225,.054,1.57,0,.5))}
    ell.add(ha);sch.add(ell);G.add(sch);return{sch,ell,ha}});
  const HS=W.arme[0].ha.scale;HS.setScalar(1.35);W.arme[1].ha.scale.set(-1.25,1.25,1.25);
  G.add(hals);W.g=G;W.kopf=kopf;W.hals=hals;W.leib=leib;
  /* Gürtel in der Faust: hängt immer senkrecht und pendelt nach */
  W.griff=an(gruppe(),0,-.082,.022);W.arme[0].ha.add(W.griff);const handAuf=W.arme[0].ha.children[0],handZu=mesh(faustG,s.haut);W.arme[0].ha.add(handZu);
  W.guertel=i=>{W.griff.clear();const t=schlaufe(i);t.scale.setScalar(1/1.35);W.griff.add(t)};
  
  /* Gefühle und Bewegung */
  const z={auf:0,breit:.4,laune:.4,wut:0,blinz:0,wurf:9,rede:0,jubel:0,bereit:0,greif:0,leer:false,peit:false,rutsch:0,bx:0,by:0,ziel:{laune:.4,wut:0}};W.z=z;
  const m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),m3=new THREE.Matrix4(),pv=V(0,0,0),PA=[[0,-.11,0,.1],[0,-.2,0,.075]],PH=[[0,-.05,.01,.062],[0,-.13,.02,.05]],PS=[];let pw=0,pv_=0,ha0=0,rutsch=0;const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),eu=new THREE.Euler();
  const luft=(x,y,z)=>Math.min(leibF(x,y,z),alleF(x,y,z)-(z>0?.028:.006),Math.min(Math.min(tuchF(x/.335,(y-1.77)/.335,(z-.04)/.335),schirmF(x/.335,(y-1.77)/.335,(z-.04)/.335)),kopfF(x/.335,(y-1.77)/.335,(z-.04)/.335))*.335-.02);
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
    W.griff.visible=!z.peit&&!(w>=W.HOLT&&w<.2);handZu.visible=true;handAuf.visible=false;
    if(z.jubel>0){const h=Math.sin(t*15);sx=-2.9+h*.2;ex=-.35;sz=-.42;L.sch.rotation.set(-2.9-h*.2,0,.45);L.ell.rotation.set(-.35,0,0);L.ha.rotation.set(.12,Math.PI,0)}
    else if(z.greif>0){const h=Math.sin(Math.min(1,z.greif*2)*3.14);L.sch.rotation.set(-.25,.2,.42);L.ell.rotation.set(-.9+h*.3,0,-.5);L.ha.rotation.set(.004,.4,.059)}
    else{L.sch.rotation.set(.248,.587,.95);L.ell.rotation.set(1.309,0,-2.312);L.ha.rotation.set(.004,2.458,.059)}
    // Abstandswächter: kommt Arm, Hand oder Schlappen zu nah an Körper oder Kopf, spreizt sich der Arm, bis Luft ist
    A.ell.rotation.set(ex,0,0);A.ha.rotation.set(z.jubel>0?.12:-.15,z.jubel>0?Math.PI:0,0);let sp=Math.max(0,spreiz-dt*2.2);for(let i=0;i<16;i++){A.sch.rotation.set(sx+at*.03,0,sz-sp);if(frei(A,false))break;sp+=.05}spreiz=sp;
    G.rotation.y=(G.userData.dreh||0)+dr*.55;G.position.y=(G.userData.y||0)+(z.greif>0?Math.abs(Math.sin(t*22))*.05:z.jubel>0?Math.abs(Math.sin(t*9))*.07:0);
    leib.scale.set(1+at*.006,1,1+at*.012);hals.rotation.set(.05*z.auf+(w<.24?.12:0)+at*.012,-dr*.45+z.bx*.18,Math.sin(t*1.3)*.025-dr*.06);
    // Hose: Ziel kommt vom Spiel (0 = sitzt, 1 = Knie)
    rutsch+=((z.greif>0?0:z.rutsch)-rutsch)*Math.min(1,dt*(z.greif>0?20:9));hose.scale.y=1-.5*rutsch;hose.rotation.z=Math.sin(t*3)*.012*rutsch;
    W.schnauz.rotation.z=Math.sin(t*19)*.03*z.auf;W.schnauz.position.y=.03*z.auf+.012*Math.sin(t*5)*z.wut;
    kopf.position.y=.27+Math.sin(t*2.1+.6)*.004+(z.rede>0?Math.sin(t*17)*.006:0);
    // Pendel des Gürtels in Weltrichtung nach unten
    G.updateWorldMatrix(true,true);const hx=sx*1.6+dr*2,be=(hx-ha0)/Math.max(.001,dt);ha0=hx;pv_+=(-pw*60-pv_*5-klemm(be,-9,9)*3)*dt;pw=klemm(pw+pv_*dt,-1.1,1.1);A.ha.getWorldQuaternion(q1).invert();eu.set(pw+Math.sin(t*2.3)*.05,G.rotation.y+.5,Math.sin(t*1.7)*.05,'YXZ');W.griff.quaternion.copy(q1).multiply(q2.setFromEuler(eu))};
  G.traverse(o=>{o.frustumCulled=false});return W}


export const dayi=i=>baba(.5,[{weste:['#3f7f4a','#f0c040','#7a1f33'],td:'#24502c',kappe:['#4a5a78','#33405a','#8a9ab8'],hose:'#4a4f58',bart:'#6e645e',bart2:'#8a7f78'},{weste:['#7a4fae','#ff9a3a','#2fa3a0'],td:'#4c2c74',kappe:['#8a6a4a','#5f452c','#c9a87c'],bart2:'#c4b8ac',hose:'#3d4a38',bart:'#a89c92'}][i]);
