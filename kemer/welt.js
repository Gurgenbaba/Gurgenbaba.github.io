// Antalya von der Dachterrasse: Altstadt, Meer, Hotelbunker, Himmel, Licht von Nachmittag bis Nacht
import * as THREE from 'three';
import {mat,zimmer,ueberall,tex,normalen,bilder,licht,wuerfel,klemm,misch,sanft,leinwand,koernen,rausch,form,E,K,netz,tulpe} from './stoffe.js';
import {bund,M,nazar,simit,ding} from './figuren.js';
import {hof} from './hof.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);

/* Tageszeiten: Zenit, Horizont, Sonne, Umgebung oben/unten, Nebel, Sonnenhöhe */
const ZEIT=[
 {t:0,  z:'#0f78e0',h:'#a9e2f7',s:'#ffe9c2',sk:4.3,o:'#a9d8ff',u:'#d9a06c',hk:1.05,n:'#b9e0ee',hoehe:.52,env:.75,rand:'#ffe6bd',rk:.55},
 {t:.42,z:'#5a6fc0',h:'#ffa968',s:'#ffa860',sk:4.2,o:'#c9b3ea',u:'#c9745a',hk:1.15,n:'#f7a983',hoehe:.2,env:.6,rand:'#ffb27a',rk:.9},
 {t:.68,z:'#33327e',h:'#ff6a7c',s:'#ff6f5a',sk:2.0,o:'#8f86e0',u:'#8a4a6e',hk:1.15,n:'#a75f8e',hoehe:.03,env:.42,rand:'#ff93a8',rk:1},
 {t:1,  z:'#0a1240',h:'#33539c',s:'#a9c4ff',sk:1.5,o:'#6a86dc',u:'#3a3566',hk:1.2,n:'#2b4180',hoehe:.6,env:.3,rand:'#8fb4ff',rk:.9}];
ZEIT.forEach(z=>['z','h','s','o','u','n','rand'].forEach(k=>z[k]=C(z[k])));

const RAUSCH=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

export function welt(scene,stufe){
  const W={anstoss:[],lichter:[],tag:0},uni={zeit:licht.zeit,zenit:{value:C('#fff')},hor:{value:C('#fff')},sonne:{value:V(0,1,0)},sonneF:{value:C('#fff')},nacht:licht.nacht,nebel:{value:C('#fff')}};
  scene.fog=new THREE.Fog('#fff',90,760);
  /* ---- Licht ---- */
  const son=new THREE.DirectionalLight('#fff',3);son.castShadow=true;const sz=stufe>1?4096:1024;son.shadow.mapSize.set(sz,sz);
  Object.assign(son.shadow.camera,{left:-26,right:26,top:22,bottom:-16,near:1,far:130});son.shadow.normalBias=.05;son.shadow.bias=-.0004;scene.add(son,son.target);son.target.position.set(0,0,-16);
  const him=new THREE.HemisphereLight('#fff','#fff',1);scene.add(him);
  const lampe=new THREE.PointLight('#ffb566',0,9,1.6);lampe.position.set(.6,3.0,-.6);scene.add(lampe);
  /* ---- Himmel ---- */
  const himmel=new THREE.Mesh(new THREE.SphereGeometry(420,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:uni,defines:stufe>1?{FEIN:1}:{},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:`varying vec3 d;uniform float zeit,nacht;uniform vec3 zenit,hor,sonne,sonneF;${RAUSCH}
     void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(hor,zenit,pow(smoothstep(0.,.55,y),.5));float s=max(dot(r,sonne),0.);
      c+=sonneF*(pow(s,9.)*.24+pow(s,70.)*.5)*(1.-nacht*.75);
      vec2 p=r.xz/(r.y+.16);vec2 w=vec2(zeit*.006,0.);vec2 q=p*.8+w;
      #ifdef FEIN
      q+=.42*(vec2(fb(q*1.6+3.1),fb(q*1.6+9.7))-.5);float n=fb(q);float rn=fb(q*4.2+w*3.);n+=(rn-.5)*.16;vec2 ld=normalize(sonne.xz+1e-4)*.075;float sch0=0.;for(int i=1;i<5;i++)sch0+=max(0.,fb(q+ld*float(i))-.44);
      float hell=exp(-sch0*2.5)*1.18+.12*(rn-.5);
      #else
      float n=fb(q),n2=fb(q+sonne.xz*.13);float hell=clamp((n-n2)*3.2+.62,0.,1.3);
      #endif
      float wo=smoothstep(.47,.66,n)*smoothstep(.015,.14,r.y);
      vec3 wc=mix(mix(zenit,hor,.5)*.62+sonneF*.05,mix(vec3(1.),sonneF,.5)*1.32,clamp(hell,0.,1.25))*(1.-nacht*.72);
      wc+=sonneF*pow(s,6.)*(.35+1.1*(1.-smoothstep(.47,.6,n)))*(1.-nacht);c=mix(c,wc,wo*.94);
      float ci=fb(vec2(p.x*.5,p.y*2.6)+w*2.);c=mix(c,mix(hor,vec3(1.),.4),smoothstep(.55,.85,ci)*.3*smoothstep(.1,.3,r.y)*(1.-nacht*.8));
      float sch=smoothstep(.9993,.9996,s);c=mix(c,mix(mix(sonneF,vec3(1.),.45)*4.,vec3(1.,.97,.86)*1.5*(.82+.18*vn(r.xy*160.)),nacht),sch*(1.-wo*.6));
      if(nacht>.01){vec2 g=vec2(atan(r.x,-r.z)*70.,r.y*90.);vec2 i=floor(g);float k=h2(i);vec2 f=fract(g)-.5-(vec2(h2(i+3.),h2(i+7.))-.5)*.6;
       c+=vec3(.9,.95,1.)*smoothstep(.1,.0,length(f))*step(.86,k)*(.6+.4*sin(zeit*3.+k*90.))*nacht*smoothstep(.05,.3,r.y)*(1.-wo)*1.4;}
      gl_FragColor=vec4(c,1.);}`}));himmel.frustumCulled=false;himmel.renderOrder=-5;scene.add(himmel);
  /* ---- Wasser ---- */
  const wasser=new THREE.Mesh(new THREE.PlaneGeometry(760,300,1,1),new THREE.ShaderMaterial({fog:false,uniforms:uni,
    vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`varying vec3 w;uniform float zeit,nacht;uniform vec3 zenit,hor,sonne,sonneF,nebel;${RAUSCH}
     void main(){vec3 v=normalize(w-cameraPosition);float e=length(w-cameraPosition);float g=1./(1.+e*.012);
      vec2 p=w.xz*.32;float a=fb(p+vec2(zeit*.16,zeit*.1)),b=fb(p*vec2(1.7,2.6)-vec2(zeit*.2,-zeit*.07));
      vec3 n=normalize(vec3((a-.5)*.75*g+(vn(p*5.+zeit*.8)-.5)*.35*g,1.,(b-.5)*.95*g+(vn(p*6.-zeit*.7)-.5)*.35*g));
      vec3 r=reflect(v,n);r.y=abs(r.y);float f=.08+.92*pow(1.-max(dot(-v,n),0.),4.);
      vec3 sp=mix(hor,zenit,pow(smoothstep(0.,.62,r.y),.62));vec3 tief=mix(vec3(.0,.44,.52),vec3(.012,.04,.12),nacht);
      vec3 c=mix(tief+zenit*.1,sp,clamp(f*1.05,0.,1.));
      float s=max(dot(r,normalize(vec3(sonne.x,max(sonne.y,.05),sonne.z))),0.);c+=sonneF*(pow(s,380.)*7.+pow(s,40.)*.4)*(1.-nacht*.55);
      // Lichter der Ufer spiegeln sich
      float str=pow(vn(vec2(w.x*.34,3.)),5.)*smoothstep(-95.,-215.,w.z)*(.4+.6*vn(vec2(w.x*2.,w.z*.7+zeit*2.)));c+=vec3(1.,.62,.28)*str*nacht*1.5;
      float sch=smoothstep(.66,.74,b)*smoothstep(.5,.62,a)*g;c+=sch*.2*(1.-nacht*.7);float gl=pow(vn(w.xz*vec2(2.6,5.)+zeit*vec2(.9,-.6)),14.)*g;c+=sonneF*gl*5.*(1.-nacht*.8);c=mix(c,vec3(.25,.86,.84),smoothstep(-178.,-203.,w.z)*.55*(1.-nacht*.85));
      c=mix(c,nebel,smoothstep(90.,430.,e)*.4);gl_FragColor=vec4(c,1.);}`}));wasser.rotation.x=-Math.PI/2;wasser.position.set(0,-10,-206);scene.add(wasser);

  /* ---- Materialsammler: alles Unbewegliche wird zusammengefasst ---- */
  const zN=normalen(leinwand(512,512,(x,b,h)=>x.drawImage(bilder.ziegel(true),0,0)),3.2);
  const tk=bilder.terrakotta();const pb=bilder.putz(),hb=bilder.bretter(),pf=bilder.pflaster();
  const MAT={putz:mat({wetter:1,map:tex(pb),normalMap:normalen(pb,1.5),vertexColors:true,roughness:.95,rand:.35}),
    holz:mat({wetter:1,map:tex(hb),normalMap:normalen(hb,1.6),vertexColors:true,roughness:.8,rand:.35}),
    ziegel:mat({wetter:1,map:tex(bilder.ziegel()),normalMap:zN,vertexColors:true,roughness:.85,rand:.4}),
    glatt:mat({wetter:1,vertexColors:true,roughness:.6,rand:.45}),metall:mat({vertexColors:true,roughness:.35,metalness:.7,rand:.4}),
    stein:mat({wetter:1,map:tex(pf),normalMap:normalen(pf,2),vertexColors:true,roughness:.9,rand:.3}),
    platte:mat({wetter:1,map:tex(tk,{an:8}),normalMap:normalen(bilder.terrakotta(true),2.2),vertexColors:true,roughness:.5,rand:.2}),
    laub:mat({wetter:1,vertexColors:true,roughness:.9,rand:0,side:THREE.DoubleSide}),
    iznik:mat({wetter:1,map:tex(bilder.iznik()),roughness:.18,vertexColors:true,rand:.4}),
    fenster:zimmer({roughness:.06,metalness:.25},false),
    leucht:zimmer({color:'#20160e',emissive:'#ffb055',emissiveIntensity:0,roughness:.4},true),fern:new THREE.MeshBasicMaterial({color:'#ffc37a',fog:false,transparent:true,opacity:0})};
  const S={};for(const k in MAT)S[k]=[];
  const rein=(m,g,x,c)=>S[m].push([g,x,c]);
  // Quader mit Texturmaß in Metern
  const kiste=(b,h,t,mass=3)=>{const g=new THREE.BoxGeometry(b,h,t),u=g.attributes.uv,s=[[t,h],[t,h],[b,t],[b,t],[b,h],[b,h]];for(let i=0;i<24;i++){const q=s[i>>2];u.setXY(i,u.getX(i)*q[0]/mass,u.getY(i)*q[1]/mass)}return g};
  const zyl=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n);
  const r=wuerfel(42);
  /* Walmdach mit Ziegeln */
  const dachG=(b,t,h,u=.45)=>{const B=b/2+u,D=t/2+u,f=Math.max(0,B-D*.95)*(b>t?1:0),f2=b>t?0:Math.max(0,D-B*.95),P=[],U=[];
    const a=[-B,0,D],e=[B,0,D],c=[B,0,-D],d=[-B,0,-D],g1=[-f,h,f2],g2=[f,h,f2],g3=[f,h,-f2],g4=[-f,h,-f2];
    const fl=(...q)=>{const p=q.map(v=>V(...v)),x=p[1].clone().sub(p[0]).normalize(),nn=x.clone().cross(p[2].clone().sub(p[0])).normalize(),y=nn.clone().cross(x);for(const[i,j,k]of q.length>3?[[0,1,2],[0,2,3]]:[[0,1,2]])for(const m of[i,j,k]){P.push(...q[m]);const v=p[m].clone().sub(p[0]);U.push(v.dot(x)/2.1,v.dot(y)/2.1)}};
    if(b>t){fl(a,e,g2,g1);fl(c,d,g4,g3);fl(e,c,g2);fl(d,a,g1)}else{fl(e,c,g3,g2);fl(d,a,g1,g4);fl(a,e,g1);fl(c,d,g3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();g.ecken={a,e,c,d,g1,g2,g3,g4};return g};
  const first=(m,p,q)=>{const a=V(...p),b=V(...q),l=a.distanceTo(b);if(l<.2)return;const n=Math.ceil(l/.34),d=b.clone().sub(a).normalize(),qu=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d),g=new THREE.CylinderGeometry(.09,.115,.38,6,1,true);for(let i=0;i<n;i++)rein('glatt',g,m.clone().multiply(new THREE.Matrix4().compose(a.clone().lerp(b,(i+.5)/n),qu,V(1,1,1))),['#b9543a','#c9684a','#a5472f'][i%3])};
  const fensterHell=[];
  /* Fenster samt Rahmen, Läden, Sims */
  const fenster=(m,b,h,rahmen,laden,nah)=>{const L=(x,g,q,c)=>rein(x,g,m.clone().multiply(q),c);
    const an=r();const g=new THREE.PlaneGeometry(b,h);{const zf='#'+[0,1,2].map(()=>(40+r()*215|0).toString(16).padStart(2,'0')).join('');L(an<.62?'leucht':'fenster',g,M(0,0,.03),zf)}
    if(an<.62&&nah&&r()<.7){L('glatt',new THREE.PlaneGeometry(b*.3,h*.95),M(-b*.34,0,.045),'#f4e6cf');L('glatt',new THREE.PlaneGeometry(b*.3,h*.95),M(b*.34,0,.045),'#f4e6cf')}
    const R=(x,y,w,q)=>L('glatt',new THREE.BoxGeometry(w,q,.1),M(x,y,.05),rahmen);R(0,h/2+.04,b+.2,.1);R(0,-h/2-.05,b+.3,.11);R(-b/2-.04,0,.09,h);R(b/2+.04,0,.09,h);R(0,0,.055,h);R(0,h*.12,b,.05);
    L('glatt',new THREE.BoxGeometry(b+.36,.07,.24),M(0,-h/2-.1,.1),rahmen);
    if(laden)for(const d of[-1,1]){L('holz',kiste(b*.5,h,.05,1.2),M(d*(b*.77+.1),0,.08,0,d*-.28,0),laden);for(let i=0;i<5;i++)L('glatt',new THREE.BoxGeometry(b*.38,.03,.03),M(d*(b*.77+.1),-h*.36+i*h*.18,.12,0,d*-.28,0),laden)}};
  const wolke=(pts,gr,F)=>{ // pts: [x,y,z,nx,ny,nz]
    const n=pts.length,P=new Float32Array(n*12),N=new Float32Array(n*12),Q=new Float32Array(n*12),I=new Uint32Array(n*6),f=F.map(c=>C(c)),a=V(0,0,0),b=V(0,0,0),q=V(0,0,0);
    pts.forEach((p,i)=>{a.set(r()-.5,r()-.5,r()-.5).normalize();b.set(p[3],p[4],p[5]).cross(a).normalize();a.multiplyScalar(gr*(.8+r()*.6));b.multiplyScalar(gr*.42*(.8+r()*.5));const c=f[r()*f.length|0],m=.72+r()*.5;
      [[-1,0],[0,1],[1,0],[0,-1]].forEach(([u,v],k)=>{const o=i*12+k*3;P[o]=p[0]+a.x*u+b.x*v;P[o+1]=p[1]+a.y*u+b.y*v;P[o+2]=p[2]+a.z*u+b.z*v;q.set(p[3]+a.x*u*.8,p[4]+a.y*u*.8,p[5]+a.z*u*.8).normalize();N[o]=q.x;N[o+1]=q.y;N[o+2]=q.z;Q[o]=c.r*m;Q[o+1]=c.g*m;Q[o+2]=c.b*m});
      const o=i*4;I.set([o,o+1,o+2,o,o+2,o+3],i*6)});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(Q,3));g.setIndex(new THREE.BufferAttribute(I,1));return g};
  const blattG=new THREE.SphereGeometry(.09,5,4);blattG.scale(1,.45,1.6);
  const topf=(x,y,z,s=1,art=0,fein=true)=>{const beweg=true;const L=[];const pr=[[.0,0],[.11,0],[.15,.2],[.175,.2],[.175,.26],[.145,.26],[.13,.22]].map(p=>new THREE.Vector2(...p));L.push([new THREE.LatheGeometry(pr,16),M(),['#c4613c','#1b8f96','#d9a441','#b04a34'][art%4]]);
    const F=['#ef3b4f','#ff7fae','#ffd23f','#ffffff'][art%4];{const p=[];for(let i=0;i<(fein?210:90);i++){const d=V(r()-.5,r()*.8-.18,r()-.5).normalize(),R=.2+r()*.1;p.push([d.x*R*1.15,.4+d.y*R,d.z*R*1.15,d.x,d.y,d.z])}L.push([wolke(p,fein?.075:.1,['#3f7d3a','#5fa548','#2f6a35','#7dbb55']),M(),null])}
    for(let i=0;i<20;i++){const d=V(r()-.5,r()*.7-.05,r()-.5).normalize().multiplyScalar(.31);for(let k=0;k<(fein?5:1);k++){const w=k*1.257;L.push([new THREE.SphereGeometry(fein?.027:.055,6,4),M(d.x*1.1+Math.cos(w)*.032,.42+d.y+Math.sin(w)*.032,d.z*1.1+.01),F])}if(fein)L.push([new THREE.SphereGeometry(.017,5,4),M(d.x*1.13,.42+d.y,d.z*1.1+.035),'#ffcf4a'])}
    const o=new THREE.Mesh(bund(L),MAT.laub);o.castShadow=o.receiveShadow=true;o.scale.setScalar(s);o.position.set(x,y,z);scene.add(o);if(beweg)W.anstoss.push({art:'topf',o,r:.42*s,p:V(x,y+.3*s,z)});return o};
  const PF=['#e8b04a','#d9705a','#5fa9a5','#e8dcc2','#c65a4a','#7fa6c9','#e59a7a','#9fb77a','#d8c08a','#b9708f'];
  const HF=['#7a3b2a','#2f6f6a','#8a5a2c','#a33c3c','#3f5f86','#5a3a26'];
  const schuessel=(x,y,z,s=1)=>{const g=new THREE.SphereGeometry(.62,24,10,0,6.2832,0,.95);g.translate(0,-.62,0);g.rotateX(-Math.PI/2);const o=new THREE.Group(),k=new THREE.Group();const sm=mat({color:'#e6e7e4',roughness:.5,side:THREE.DoubleSide,rand:.6});
    const a=new THREE.Mesh(g,sm);a.rotation.y=Math.PI;const b=new THREE.Mesh(zyl(.02,.02,.62,6),MAT.metall);b.rotation.x=1.35;b.position.set(0,-.1,.3);const c=new THREE.Mesh(zyl(.05,.05,.14,10),sm);c.rotation.x=1.57;c.position.set(0,-.02,.6);k.add(a,b,c);k.rotation.x=-.5;k.position.y=.7;
    const st=new THREE.Mesh(zyl(.035,.045,.8,8),MAT.metall);st.position.y=.35;o.add(st,k);o.position.set(x,y,z);o.scale.setScalar(s);o.traverse(q=>q.castShadow=true);scene.add(o);W.anstoss.push({art:'schuessel',o:k,r:.8*s,p:V(x,y+.7*s,z)})};
  /* Ein Haus. y = Straßenniveau unten, h = Höhe bis Traufe */
  const daecher=[];
  const haus=(x,z,b,t,top,o={})=>{const ry=o.ry||0,u=-13.5,h=top-u,m=M(x,0,z,0,ry,0),nah=z>-34,c=o.c||PF[r()*PF.length|0],rahmen=o.rahmen||(r()<.7?'#f6efe0':'#5a3a26'),laden=r()<.6?HF[r()*6|0]:null,A=(k,g,q,f)=>rein(k,g,m.clone().multiply(q),f);
    A(o.holz?'holz':'putz',kiste(b,h,t,o.holz?3.4:5),M(0,u+h/2,0),c);A('glatt',new THREE.BoxGeometry(b+.24,.16,t+.24),M(0,top-.12,0),rahmen);A('glatt',new THREE.BoxGeometry(b+.44,.1,t+.44),M(0,top,0),rahmen);
    const dh=o.dh??misch(1.1,1.9,r()),dg=dachG(b,t,dh);A('ziegel',dg,M(0,top+.05,0),['#ffffff','#f2d9cc','#ffe9d8'][r()*3|0]);A('glatt',kiste(b+.86,.07,t+.86),M(0,top+.04,0),'#6b3a28');
    if(nah||z>-50){const e=dg.ecken,mm=m.clone().multiply(M(0,top+.09,0));first(mm,e.a,e.g1);first(mm,e.e,e.g2);first(mm,e.g1,e.g2);first(mm,e.g2,e.g3);if(nah){first(mm,e.c,e.g3);first(mm,e.d,e.g4)}}
    daecher.push({x,z,b,t,top:top+.08,dh,ry});
    // Vorderseite schaut zur Terrasse (+z)
    const n=Math.max(1,Math.floor(b/1.75)),et=Math.min(o.etagen||3,Math.floor(h/2.7));
    for(let e=0;e<et;e++)for(let i=0;i<n;i++){const X=(i-(n-1)/2)*(b/n),Y=top-1.5-e*2.75;if(o.cumba&&Math.abs(X)<o.cumba/2+.3&&e<2)continue;fenster(m.clone().multiply(M(X,Y,t/2)),.82,1.35,rahmen,laden,nah);if(nah&&r()<.4)topf0(m,X,Y-.72,t/2+.24)}
    if(Math.abs(x)>4)for(let e=0;e<et;e++)for(let i=0;i<Math.floor(t/2.2);i++)fenster(m.clone().multiply(M(-Math.sign(x)*b/2,top-1.5-e*2.75,(i-(Math.floor(t/2.2)-1)/2)*2,0,-Math.sign(x)*Math.PI/2,0)),.8,1.3,rahmen,null,false);
    if(o.cumba){const w=o.cumba,hh=5.1,Y=top-.75-hh/2,f=o.cf||HF[r()*6|0];A('holz',kiste(w,hh,1.1,3),M(0,Y,t/2+.5),f);for(const d of[-1,1])for(const yy of[Y+hh/2,Y-hh/2,Y])A('glatt',new THREE.BoxGeometry(w+.25,.14,1.3),M(0,yy,t/2+.5),rahmen);
      for(let e=0;e<2;e++)for(let i=0;i<3;i++)fenster(m.clone().multiply(M((i-1)*(w/3),Y+1.25-e*2.5,t/2+1.05)),w/3-.38,1.45,rahmen,null,nah);
      for(const d of[-1,1])A('glatt',new THREE.BoxGeometry(.14,1.0,.16),M(d*w*.38,Y-hh/2-.35,t/2+.35,.75,0,0),rahmen);A('ziegel',dachG(w,1.2,.5,.2),M(0,Y+hh/2+.07,t/2+.5),'#fff')}
    if(o.kamin!==0){const kx=(r()-.5)*b*.5,kz=-t*.12;A('putz',kiste(.5,1.7,.5,2),M(kx,top+dh*.75,kz),'#c98a6a');A('glatt',new THREE.BoxGeometry(.66,.1,.66),M(kx,top+dh*.75+.85,kz),'#8a4a34');for(const d of[-.12,.12])A('glatt',zyl(.08,.1,.3,8),M(kx+d,top+dh*.75+1.02,kz),'#b9543a')}
  };
  const topf0=(m,x,y,z)=>{const p=V(x,y,z).applyMatrix4(m);topf(p.x,p.y,p.z,.75,r()*4|0,false)};

  /* ---- Dachterrasse ---- */
  {const T=(k,g,q,f)=>rein(k,g,q,f);
    T('platte',(()=>{const g=new THREE.CylinderGeometry(4.3,4.3,.3,48,1),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/2.9,p.getZ(i)/2.9);return g})(),M(0,-.15,0),'#ffffff');
    // Brüstung mit İznik-Fliesen
    const n=34;for(let i=0;i<n;i++){const a=i/n*6.2832,x=Math.sin(a)*4.1,z=-Math.cos(a)*4.1;if(z>2.2)continue;T('putz',kiste(.78,.62,.22,2),M(x,.31,z,0,-a,0),'#fff1dc');T('iznik',(()=>{const g=new THREE.PlaneGeometry(.76,.4),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,u.getX(k),u.getY(k)*.5);return g})(),M(Math.sin(a)*3.985,.33,-Math.cos(a)*3.985,0,-a,0),'#ffffff');
      T('glatt',new THREE.BoxGeometry(.8,.09,.38),M(x,.66,z,0,-a,0),'#e9c9a0')}
    const ki=new THREE.Mesh(new THREE.PlaneGeometry(2.5,4.2),mat({map:tex(bilder.kilim()),roughness:1,rand:.2}));ki.rotation.set(-Math.PI/2,0,.12);ki.position.set(.1,.012,-.5);ki.receiveShadow=true;scene.add(ki);
    // Teetisch
    const tx=1.75,tz=-2.55,tb=new THREE.Group();const holz=c=>mat({map:tex(hb,{rx:.4,ry:.4}),color:c,rand:.4,roughness:.6});
    const pl=new THREE.Mesh(zyl(.55,.53,.06,32),mat({color:'#d99a3d',metalness:.85,roughness:.32,map:tex(leinwand(256,256,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,256,256);}))}));pl.position.y=.72;tb.add(pl);for(let i=0;i<6;i++){const q=new THREE.Mesh(new THREE.BoxGeometry(.3,.68,.05),holz('#8a4a26'));const a=i*1.047;q.position.set(Math.sin(a)*.3,.35,Math.cos(a)*.3);q.rotation.y=a;tb.add(q)}
    const glas=()=>{const g=new THREE.Group(),pr=[[0,0],[.045,0],[.05,.02],[.036,.075],[.05,.13]].map(p=>new THREE.Vector2(...p));const tee=new THREE.Mesh(new THREE.LatheGeometry([[0,.004],[.042,.006],[.046,.02],[.033,.075],[.044,.112],[0,.112]].map(p=>new THREE.Vector2(...p)),20),new THREE.MeshStandardMaterial({color:'#7d1503',emissive:'#a02a04',emissiveIntensity:.35,roughness:.05}));
      const gl=new THREE.Mesh(new THREE.LatheGeometry(pr,20),new THREE.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.16,roughness:.02,depthWrite:false,side:THREE.DoubleSide}));const ut=new THREE.Mesh(zyl(.095,.06,.014,24),mat({color:'#fff6e6',roughness:.2}));const rd=new THREE.Mesh(new THREE.TorusGeometry(.088,.007,6,30),mat({color:'#d2283a'}));rd.rotation.x=1.57;rd.position.y=.008;ut.position.y=-.004;g.add(ut,rd,tee,gl);g.scale.setScalar(1.25);return g};
    const g1=glas();g1.position.set(-.22,.765,.2);const g2=glas();g2.position.set(.27,.765,.16);
    // Çaydanlık (Doppelkanne)
    const me=mat({color:'#dfe4e6',metalness:.95,roughness:.16,rand:.6}),kn=new THREE.Group();const la=(p,m)=>new THREE.Mesh(new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),28),m);
    kn.add(la([[0,0],[.15,0],[.185,.05],[.18,.13],[.12,.19],[.1,.2],[0,.2]],me));const ob=la([[0,0],[.1,0],[.13,.04],[.125,.1],[.08,.15],[.0,.16]],me);ob.position.y=.205;const kp=new THREE.Mesh(new THREE.SphereGeometry(.024,12,8),mat({color:'#3a1a10',roughness:.3}));kp.position.y=.385;
    for(const[y,s]of[[.1,1.1],[.27,.8]]){const c=new THREE.CatmullRomCurve3([V(-.15*s,y-.03,0),V(-.25*s,y,0),V(-.3*s,y+.09,0)]);kn.add(new THREE.Mesh(new THREE.TubeGeometry(c,12,.02,8),me));const e=new THREE.Mesh(new THREE.TorusGeometry(.075*s,.014,8,18,3.3),mat({color:'#3a1a10',roughness:.4}));e.position.set(.17*s,y+.02,0);e.rotation.z=-1.65;kn.add(e)}
    kn.add(ob,kp);kn.position.set(.06,.75,-.18);kn.rotation.y=.5;kn.scale.setScalar(1.2);
    const te=new THREE.Mesh(zyl(.17,.12,.03,28),mat({color:'#f6f1e4',roughness:.2}));te.position.set(-.25,.77,-.2);const s1=simit(.105),s2=simit(.1);s1.position.set(-.25,.81,-.2);s1.rotation.x=1.45;s2.position.set(-.22,.85,-.19);s2.rotation.set(1.35,0,.5);
    tb.add(g1,g2,kn,te,s1,s2);tb.position.set(tx,0,tz);tb.traverse(q=>{q.castShadow=q.receiveShadow=true});scene.add(tb);W.dampf=V(tx+.06,1.25,tz-.18);W.tisch=tb;
    topf(-2.9,.7,-2.95,1.05,0);topf(-2.2,.7,-3.5,.9,1);topf(3.05,.7,-2.8,1.05,2);topf(.0,.7,-4.12,.85,3);
    // Lichterkette + Nazar über der Terrasse
    for(const x of[-3.3,3.3]){T('holz',kiste(.12,3.7,.12,1),M(x,1.85,-2.6),'#8a5a34')}
    const bl=[];const kette=(a,b,durch,nn)=>{const p=[];for(let i=0;i<=20;i++){const t=i/20;p.push(a.clone().lerp(b,t).add(V(0,-Math.sin(t*Math.PI)*durch,0)))}const c=new THREE.CatmullRomCurve3(p);scene.add(new THREE.Mesh(new THREE.TubeGeometry(c,40,.012,5),mat({color:'#2a2420'})));for(let i=1;i<nn;i++)bl.push(c.getPoint(i/nn))};
    kette(V(-3.3,3.65,-2.6),V(3.3,3.65,-2.6),.5,13);
    kette(V(3.3,3.65,-2.6),V(9,4.2,-13),1.1,14);kette(V(-3.3,3.65,-2.6),V(-9,4.4,-14),1.1,14);kette(V(-8.5,2.8,-17),V(8.5,2.9,-18),1.7,24);
    const bm=new THREE.MeshStandardMaterial({color:'#ffe2b0',emissive:'#ffb347',emissiveIntensity:.3});W.birnen=bm;const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.06,10,8),bm,bl.length);bl.forEach((p,i)=>im.setMatrixAt(i,M(p.x,p.y-.07,p.z)));scene.add(im);
    // Bougainvillea an den Pfosten und über der Brüstung
    const bg=(pts,gr)=>{const m=new THREE.Mesh(wolke(pts,gr,['#ff2f92','#ff5aa8','#e0187c','#ff7fc0','#d61a8c']),MAT.laub);m.castShadow=m.receiveShadow=true;scene.add(m)},gr=(pts,gr2)=>{const m=new THREE.Mesh(wolke(pts,gr2,['#3f7d3a','#5fa548','#2f6a35']),MAT.laub);m.castShadow=m.receiveShadow=true;scene.add(m)};
    const ranke=(weg,n,rad,bl,gb)=>{const c=new THREE.CatmullRomCurve3(weg.map(p=>V(...p))),A=[],G2=[];for(let i=0;i<n;i++){const t=r(),p=c.getPoint(t),d=V(r()-.5,r()-.5,r()-.5).normalize(),q=rad*(.55+.45*Math.sin(t*9+1))*(.7+r()*.5);(r()<.72?A:G2).push([p.x+d.x*q,p.y+d.y*q*.8-(q*q*.3),p.z+d.z*q,d.x,d.y+.3,d.z])}bg(A,bl);gr(G2,gb)};
    ranke([[3.35,.7,-2.55],[3.42,1.7,-2.68],[3.2,2.7,-2.5],[3.3,3.6,-2.6],[3.0,3.75,-2.62]],1150,.3,.05,.075);ranke([[3.3,3.7,-2.6],[2.7,3.72,-2.62],[2.2,3.5,-2.62]],480,.2,.048,.07);
    ranke([[-3.35,.7,-2.55],[-3.42,1.6,-2.68],[-3.25,2.4,-2.5]],620,.26,.05,.075);
    ranke([[-11.6,1.7,-9.9],[-9.8,1.2,-10.2],[-8.2,1.5,-10.6],[-7.0,1.1,-11.2]],900,.5,.13,.15);ranke([[-7.2,1.2,-10.9],[-7.0,-.4,-10.9],[-7.3,-1.8,-10.8]],480,.42,.13,.15);
    ranke([[11.9,1.4,-9.6],[10,1.0,-9.9],[8.2,1.1,-10.5]],620,.42,.13,.15);ranke([[7.9,1.0,-10.6],[7.6,-.6,-10.6],[7.9,-1.6,-10.5]],420,.4,.13,.15);
    // Mosaiklampen, werden mit jedem geschafften Abschnitt mehr
    W.lampen=[];const mes=mat({color:'#c08a35',metalness:.9,roughness:.3,rand:.4});[[-1.05,.0],[1.45,.1],[-2.15,.25],[2.15,-.05],[-.35,.3],[.7,.35],[-1.6,-.1],[2.7,.2]].forEach(([x,dy],i)=>{const g=new THREE.Group(),t=tex(bilder.mosaik(i)),m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.35,roughness:.25});const k=new THREE.Mesh(new THREE.SphereGeometry(.15,24,16),m);k.scale.y=1.12;const l=.34+dy*.6+(i%3)*.12;const y0=3.65-Math.sin((x+3.3)/6.6*Math.PI)*.5;
      const st=new THREE.Mesh(zyl(.007,.007,l,5),mes);st.position.y=l/2+.16;const ka=new THREE.Mesh(new THREE.ConeGeometry(.09,.09,16),mes);ka.position.y=.19;const un=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),mes);un.position.y=-.2;g.add(k,st,ka,un);g.position.set(x,y0-l-.16,-2.6);g.visible=i<2;scene.add(g);W.lampen.push({g,m,ph:i})});
    const fleck=tex(leinwand(256,256,(x,b,h)=>{x.fillStyle='#000';x.fillRect(0,0,b,h);for(let j=1;j<9;j++){const n=6+j*3;for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*6.283,R=j*13.5,g=R*.2+3;x.save();x.translate(128+Math.cos(a)*R,128+Math.sin(a)*R);x.rotate(a);x.globalAlpha=Math.max(0,1-j/9.5);x.fillStyle='#fff';x.beginPath();x.moveTo(-6,0);x.lineTo(0,-g*.5);x.lineTo(6,0);x.lineTo(0,g*.5);x.fill();x.restore()}}x.globalAlpha=1}));
    const LF=['#ff8a3a','#4ab8ff','#ff5ac0','#7ae05a','#ff9a2a'];W.lampen.forEach((l,i)=>{const m=new THREE.MeshBasicMaterial({map:fleck,color:LF[i%5],transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),o=new THREE.Mesh(new THREE.PlaneGeometry(2.3,2.3),m);o.rotation.x=-Math.PI/2;o.position.set(l.g.position.x*.95,.024+i*.0012,-2.15);o.renderOrder=2;scene.add(o);l.f=o});
    W.stufe=n=>W.lampen.forEach((l,i)=>{l.g.visible=l.f.visible=i<2+Math.floor(n/3)});
    // Wimpelkette quer über die Gasse
    {const L=[],c=['#e9283d','#ffc83a','#17a3aa','#fff6e6','#ff7fae'],a=V(-8.4,3.9,-15.5),b=V(8.4,3.7,-16.5);const p=[];for(let i=0;i<=24;i++){const t=i/24;p.push(a.clone().lerp(b,t).add(V(0,-Math.sin(t*3.1416)*1.15,0)))}const k=new THREE.CatmullRomCurve3(p);scene.add(new THREE.Mesh(new THREE.TubeGeometry(k,40,.012,4),mat({color:'#ece4d4'})));for(let i=1;i<30;i++){const q=k.getPoint(i/30),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.2,0,0,.2,0,0,0,-.5,.0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,.5,0],2));g.setIndex([0,2,1]);L.push([g,M(q.x,q.y,q.z,0,r()*.5-.25,0),c[i%5]])}const o=new THREE.Mesh(bund(L),mat({vertexColors:true,side:THREE.DoubleSide,wind:.55,rand:.4}));o.castShadow=true;scene.add(o)}
    // Sitzkissen am Teetisch
    const kt=['#c9202f','#0f8f98','#ffc83a'].map((c,i)=>mat({map:tex(leinwand(256,256,(x,b,h)=>{x.fillStyle=c;x.fillRect(0,0,b,h);for(let k=5;k>0;k--){x.fillStyle=['#fff1dc','#3b0f16','#ffcf4a','#0f8f98','#c9202f'][(k+i)%5];x.beginPath();x.moveTo(128,128-k*22);x.lineTo(128+k*22,128);x.lineTo(128,128+k*22);x.lineTo(128-k*22,128);x.fill()}koernen(x,b,h,.12,4,32,3)})),roughness:1,rand:.9}));
    [[2.75,.13,-1.7,.3,0],[2.95,.13,-2.45,-.5,1],[1.05,.13,-3.15,.9,2],[2.85,.36,-1.72,.7,2]].forEach(([x,y,z,ry,k])=>{const g=new THREE.SphereGeometry(1,28,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),q=(v,e)=>Math.sign(v)*Math.abs(v)**e;p.setXYZ(i,q(a,.42)*.34,q(b,.9)*.13,q(c,.42)*.34)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.7+.5,p.getZ(i)/.7+.5);const m=new THREE.Mesh(g,kt[k]);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;scene.add(m)});
    const na=nazar(.2);na.position.set(-3.1,2.9,-2.5);na.rotation.y=.4;scene.add(na);W.nazar=na}

  /* ---- Stadt ---- */
  haus(-9.6,-13.5,6.4,6,1.5,{c:'#e59a7a',cumba:3.1,cf:'#2f6f6a',ry:.24,rahmen:'#f6efe0'});
  haus(9.7,-13.2,6.2,6,1.2,{c:'#5fa9a5',cumba:3,cf:'#a33c3c',ry:-.24,rahmen:'#f6efe0'});
  haus(-17.5,-15,7,7,3.6,{c:'#e8b04a',holz:1,ry:.35});haus(17.6,-15,7,7,3.2,{c:'#d9705a',holz:1,ry:-.35});
  haus(-3.6,-23.5,6.4,5.5,-2.6,{c:'#e8dcc2',holz:1,cumba:2.8,cf:'#3f5f86',ry:.06});haus(4.2,-25,6.2,6,-2.1,{c:'#c65a4a',ry:-.05});
  haus(-12.6,-25,7,6,.6,{c:'#7fa6c9',ry:.15,cumba:3});haus(13,-26,7,6,1.1,{c:'#d8c08a',ry:-.15,cumba:3,cf:'#2f6f6a'});
  haus(-22.5,-27,8,7,2.6,{ry:.3});haus(23,-27,8,7,3,{ry:-.3});
  for(const[z,n,b,to]of[[-37,9,7,-6.2],[-48,11,7.4,-8.6]])for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(b+.9)+r()*1.6;haus(x,z+r()*3,b*(.8+r()*.25),6,to+r()*1.3+Math.max(0,Math.abs(x)-12)*.12,{ry:-x*.006,holz:r()<.4,etagen:2,cumba:r()<.3?2.6:0})}
  for(let i=0;i<2;i++)for(const d of[-1,1])haus(d*(33+i*9),-20-i*7,8,8,4+i,{ry:-d*.5,etagen:2});
  schuessel(-7.6,2.9,-13,1);schuessel(8.1,2.6,-12.4,1.05);schuessel(-3.3,-1.0,-22.5,1);schuessel(12,2.6,-25,1.1);schuessel(5.2,-.6,-24,1);
  topf(-10.9,1.65,-10.2,1);topf(11.2,1.35,-10,1,2);topf(6,-2.0,-21.6,1.1,1);
  for(const[x,y,z,ry]of[[-6.4,.2,-11.2,1.8],[6.45,-.3,-11.0,-1.8],[-14.9,.6,-11.4,.35],[14.7,.2,-11.4,-.35],[-5.7,-3.9,-20.6,.06],[6.4,-3.4,-21.9,-.05]]){const m=M(x,y,z,0,ry,0),A=(g,q,c,k='glatt')=>rein(k,g,m.clone().multiply(q),c);A(new THREE.BoxGeometry(1,.68,.4),M(),'#e9ecec');A(new THREE.CylinderGeometry(.27,.27,.03,22),M(-.14,0,.205,1.57,0,0),'#4a5258');for(let i=0;i<5;i++)A(new THREE.TorusGeometry(.05+i*.05,.006,4,22),M(-.14,0,.23),'#cfd6d8');A(new THREE.BoxGeometry(.05,.05,.5),M(.35,-.38,0),'#6a7076')}
  // Zypressen und Bäume
  const palme=(x,y,z,h,nei=.12)=>{const P=[];for(let i=0;i<=8;i++){const t=i/8;P.push(V(x+Math.sin(t*1.5)*nei*h,y+t*h,z))}rein('glatt',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),14,.16+h*.008,7),M(),'#8a6444');for(let i=0;i<h*1.6;i++){const t=(i+.5)/(h*1.6),q=Math.sin(t*1.5)*nei*h;rein('glatt',new THREE.CylinderGeometry(.27+h*.008,.2+h*.008,.16,7,1,true),M(x+q,y+t*h,z,0,i,0),i%2?'#9a7350':'#755338')}
    const o=P[8],p=[],n=[],c=[],ix=[],F=['#4f8f3a','#6fb04a','#3d7a34'].map(q=>C(q)),l=2+h*.13;for(let f=0;f<15;f++){const a=f/15*6.283+r()*.3,st=f%3?.35:1.0+r()*.4,dx=Math.cos(a),dz=Math.sin(a);const pk=t=>[o.x+dx*l*t,o.y+st*l*t*.8-l*t*t*(.85+st*.35),o.z+dz*l*t];for(let i=1;i<20;i++){const t=i/20,q=pk(t),w=l*.3*Math.sin(Math.min(1,t*1.1+.12)*3.0)+.05;for(const d of[-1,1]){const b=p.length/3,e=l*.035;p.push(q[0]-dx*e,q[1],q[2]-dz*e,q[0]+dx*e,q[1]+.01,q[2]+dz*e,q[0]-dz*d*w+dx*w*.5,q[1]-w*.45,q[2]+dx*d*w+dz*w*.5);const co=F[(f+i)%3],m=.75+t*.45;for(let k=0;k<3;k++){n.push(-dz*d*.3,1,dx*d*.3);c.push(co.r*m,co.g*m,co.b*m)}ix.push(b,b+1,b+2)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);rein('laub',g,M(),null);for(let i=0;i<5;i++)rein('glatt',new THREE.SphereGeometry(.2,8,6),M(o.x+Math.cos(i*1.3)*.3,o.y-.25,o.z+Math.sin(i*1.3)*.3),'#c77a2a')};
  const baum=(x,y,z,h,art)=>{if(art)return palme(x,y,z,h*1.15,(r()-.5)*.4);const F=art?['#2f5a3a','#23482f','#3d6b41']:['#5c8f3f','#6fa348','#487a35'];const p=[],n=(art?90:75)*h|0;const bu=art?null:Array.from({length:7},()=>[V(r()-.5,r()*.7-.25,r()-.5).multiplyScalar(h*.5),h*(.17+r()*.09)]);
    for(let i=0;i<n;i++){if(art){const t=r(),a=r()*6.283,R=Math.sin(Math.min(1,t*.93+.07)**.8*3.14)*.115*h*(.85+r()*.25);p.push([x+Math.cos(a)*R,y+t*h,z+Math.sin(a)*R,Math.cos(a),.25,Math.sin(a)])}else{const[k,R]=bu[i%7],d=V(r()-.5,r()-.42,r()-.5).normalize(),q=R*(.85+r()*.25);p.push([x+k.x+d.x*q,y+h*.72+k.y+d.y*q,z+k.z+d.z*q,d.x,d.y,d.z])}}
    rein('laub',wolke(p,art?.2:.24,F),M(),null);
    if(art)rein('glatt',new THREE.SphereGeometry(1,10,8),M(x,y+h*.45,z,0,0,0,h*.085,h*.42,h*.085),'#1c3a28');else bu.forEach(([k,R])=>rein('glatt',new THREE.SphereGeometry(R*.86,10,8),M(x+k.x,y+h*.72+k.y,z+k.z),'#365c2a'));rein('glatt',zyl(.12,.2,h*.6,7),M(x,y+h*.3,z),'#5a3a26')};
  baum(-6.2,-9,-19,9,1);baum(7.7,-9,-19.5,9.5,1);baum(-7.4,-9,-20.5,7.5,1);baum(.4,-10,-31,6.4,0);baum(-18,-9,-33,10,1);baum(19,-9,-33,11,1);baum(8,-12,-42,7,0);baum(-9.5,-12,-42,7.4,0);
  for(let i=0;i<14;i++)baum((r()-.5)*110,-11.5,-60-r()*4,3+r()*3,i%2);
  rein('putz',kiste(260,2.2,3,5),M(0,-10.9,-66),'#cbb89a');rein('stein',kiste(120,.3,66,2),M(0,-13.4,-40),'#d8c7ac');
  // Melonenstand auf dem Dach rechts
  {const x=2.4,z=-18.2,y=-1.6,L=[];rein('holz',kiste(1.9,.5,1.1,1.5),M(x,y,z),'#a8683a');rein('holz',kiste(.12,2.1,.12,1),M(x-.85,y+.8,z-.4),'#7a4a2a');rein('holz',kiste(.12,2.1,.12,1),M(x+.85,y+.8,z-.4),'#7a4a2a');
    for(let i=0;i<8;i++)rein('glatt',new THREE.BoxGeometry(.262,.05,1.6),M(x-.92+i*.262,y+1.85,z+.1,.28,0,0),i%2?'#d2283a':'#fff6e6');rein('holz',kiste(2.3,9,1.4,3),M(x,y-4.8,z),'#8a6a4a');
    const mt=leinwand(256,64,(q)=>{q.fillStyle='#2f7a35';q.fillRect(0,0,256,64);q.strokeStyle='#143f1c';q.lineWidth=7;for(let i=0;i<10;i++){q.beginPath();for(let j=0;j<=8;j++)q.lineTo(i*25.6+8+(j%2)*7,j*8);q.stroke()}});const mm=mat({map:tex(mt),roughness:.3,rand:.6}),g=new THREE.SphereGeometry(.24,20,14);
    W.melonen=[];[[-.6,0],[-.12,.05],[.36,0],[.72,.05],[-.36,.1,1],[.1,.1,1],[.55,.1,1]].forEach(([a,b,o])=>{const q=new THREE.Mesh(g,mm);q.position.set(x+a,y+.47+(o?.38:0),z+b+.1);q.rotation.set(r()*3,r()*3,1.2);q.castShadow=true;scene.add(q);W.melonen.push(q);W.anstoss.push({art:'melone',o:q,r:.36,p:q.position.clone()})})}
  /* ---- Wäscheleinen ---- */
  W.waesche=[];const stoffe=(b,h,f)=>tex(leinwand(256,256*h/b|0,(x,w,q)=>{f(x,w,q);koernen(x,w,q,.09,4,12,4)}));
  const hemd=(c,m2)=>[1.05,1.05,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=c;x.beginPath();x.moveTo(w*.3,h*.03);x.quadraticCurveTo(w*.5,h*.16,w*.7,h*.03);x.lineTo(w*.99,h*.2);x.lineTo(w*.9,h*.42);x.lineTo(w*.77,h*.35);x.lineTo(w*.78,h*.98);x.lineTo(w*.22,h*.98);x.lineTo(w*.23,h*.35);x.lineTo(w*.1,h*.42);x.lineTo(w*.01,h*.2);x.fill();x.globalCompositeOperation='source-atop';m2&&m2(x,w,h);x.globalCompositeOperation='source-over'}];
  const str=(a)=>(x,w,h)=>{x.fillStyle=a;for(let i=0;i<6;i++)x.fillRect(0,h*(.1+i*.16),w,h*.07)};
  const TEILE=[hemd('#fff6e6',str('#c8283a')),[1.5,1.2,(x,w,h)=>{x.fillStyle='#f7f2e6';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++)tulpe(x,w*(.13+i*.25),h*(.12+j*.25),w*.05,0,i%2?'#d2283a':'#1c79b4')}],hemd('#17a3aa'),[.75,1.1,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#ff7fae';x.fillRect(w*.08,0,w*.84,h*.2);x.beginPath();x.moveTo(w*.08,h*.1);x.lineTo(w*.92,h*.1);x.lineTo(w*.96,h*.98);x.lineTo(w*.56,h*.98);x.lineTo(w*.5,h*.4);x.lineTo(w*.44,h*.98);x.lineTo(w*.04,h*.98);x.fill();x.fillStyle='#fff';for(let i=0;i<20;i++){x.globalCompositeOperation='source-atop';x.beginPath();x.arc((i*61)%w,(i*97)%h,9,0,7);x.fill()}x.globalCompositeOperation='source-over'}],hemd('#ffd23f',(x,w,h)=>{x.fillStyle='#14213d';x.font=`bold ${w*.34}px sans-serif`;x.textAlign='center';x.fillText('07',w/2,h*.68)}),[1.3,.85,(x,w,h)=>{x.fillStyle='#d2283a';x.fillRect(0,0,w,h);x.fillStyle='#fff';for(let i=0;i<8;i++)for(let j=0;j<6;j++)if((i+j)%2)x.fillRect(i*w/8,j*h/6,w/8,h/6)}],[.62,.9,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#f3f0ff';x.fillRect(w*.05,0,w*.9,h*.3);x.beginPath();x.moveTo(w*.05,h*.25);x.lineTo(w*.95,h*.25);x.lineTo(w*.93,h*.62);x.quadraticCurveTo(w*.62,h*.66,w*.5,h*.92);x.quadraticCurveTo(w*.38,h*.66,w*.07,h*.62);x.fill();x.globalCompositeOperation='source-atop';x.fillStyle='#e9283d';for(let i=0;i<24;i++){const a=(i*53)%w,b=(i*37)%h;x.beginPath();x.arc(a-5,b,6,0,7);x.arc(a+5,b,6,0,7);x.fill();x.beginPath();x.moveTo(a-11,b+2);x.lineTo(a,b+16);x.lineTo(a+11,b+2);x.fill()}x.globalCompositeOperation='source-over'}]];
  const TM=TEILE.map(([b,h,f])=>mat({map:stoffe(b,h,f),alphaTest:.5,side:THREE.DoubleSide,wind:1,roughness:.9,rand:.5}));
  const leine=(a,b,ds,ord)=>{const p=t=>a.clone().lerp(b,t).add(V(0,-Math.sin(t*Math.PI)*ds,0));const pts=[];for(let i=0;i<=16;i++)pts.push(p(i/16));scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.014,5),mat({color:'#ece4d4'})));
    const L=a.distanceTo(b);let s=.09*L;for(const i of ord){const[w,h]=TEILE[i];if(s+w>L*.93)break;const t=(s+w/2)/L,q=p(t),o=new THREE.Mesh(new THREE.PlaneGeometry(w,h,10,10),TM[i]);const d=b.clone().sub(a);o.rotation.y=-Math.atan2(d.z,d.x);o.position.copy(q).add(V(0,-h/2-.01,0));o.castShadow=o.receiveShadow=true;scene.add(o);for(const e of[-1,1]){const k=p(t+e*w*.42/L);rein('glatt',new THREE.BoxGeometry(.035,.13,.05),M(k.x,k.y-.01,k.z+.02),['#e8b04a','#d2283a','#17a3aa'][i%3])}
      const hh={o,h,v:0,w:0,y0:o.position.y};W.waesche.push(hh);W.anstoss.push({art:'waesche',o,hh,r:Math.min(w,h)*.55,p:o.position.clone()});s+=w+.16+r()*.2}};
  leine(V(-6.6,1.5,-11.2),V(6.8,1.35,-11),.75,[0,1,3,2,6,4,5,0]);leine(V(-10,.6,-21),V(-.9,-.4,-20.5),.5,[5,2,0,1,3]);leine(V(1.4,.7,-28),V(9.6,1.4,-22.5),.6,[4,1,6,0,2,5]);
  /* ---- Galata-artiger Turm ---- */
  {const x=-23,z=-50,y=-9;rein('stein',(()=>{const g=zyl(3.1,3.5,17,28);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*8,u.getY(i)*6);return g})(),M(x,y+8.5,z),'#d9c3a0');rein('glatt',zyl(3.5,3.2,.5,28),M(x,y+17,z),'#e6d3b0');rein('stein',zyl(2.8,2.8,2.6,28),M(x,y+18.4,z),'#d9c3a0');rein('glatt',zyl(3.7,3.4,.35,28),M(x,y+19.8,z),'#e6d3b0');rein('stein',zyl(2.5,2.6,1.9,28),M(x,y+20.8,z),'#d9c3a0');
    for(let i=0;i<12;i++){const a=i/12*6.283;rein('stein',new THREE.BoxGeometry(.95,1.3,.6),M(x+Math.sin(a)*3.1,y+20.6,z+Math.cos(a)*3.1,0,a,0),'#e6d3b0')}rein('metall',zyl(.12,.16,4,8),M(x,y+23.4,z),'#8a97a8');
    const dk=new THREE.Mesh(new THREE.IcosahedronGeometry(1.9,3),new THREE.MeshStandardMaterial({color:'#f4f7ff',metalness:1,roughness:.12,flatShading:true}));dk.position.set(x,y+26.6,z);scene.add(dk);W.disko=dk;W.anstoss.push({art:'disko',o:dk,r:2.2,p:dk.position.clone()});for(let i=0;i<14;i++){const a=i/14*6.283;rein('leucht',new THREE.PlaneGeometry(.6,1.3),M(x+Math.sin(a)*2.84,y+18.3,z+Math.cos(a)*2.84,0,a,0));if(i%2)rein('leucht',new THREE.PlaneGeometry(.4,.9),M(x+Math.sin(a)*3.28,y+11,z+Math.cos(a)*3.28,-.02,a,0))}}
  /* ---- Drüben: Hügel, Häuschen, Silhouette ---- */
  {const nx=220,nz=34,RA=rausch(256,256,6,91,5),ra=(u,v)=>{const a=((u%1)+1)%1*255.99,b=((v%1)+1)%1*255.99,i=a|0,j=b|0,f=a-i,g=b-j,q=(x,y)=>RA[(y&255)*256+(x&255)];return misch(misch(q(i,j),q(i+1,j),f),misch(q(i,j+1),q(i+1,j+1),f),g)};
    const kamm=(u,v)=>{let s=0,a=1,w=1;for(let k=0;k<4;k++){const q=1-Math.abs(ra(u,v)*2-1);s+=a*q*q*w;w=q;a*=.5;u=u*2.03+.17;v=v*2.03+.31}return s/1.75};
    const P=[],Co=[],I=[],fw=C('#3f7a4c'),fh=C('#7da35c'),fe=C('#a3a1a6'),fd=C('#6d6f80'),sn=C('#ffffff'),sa=C('#f2dca8'),c=C('#fff');
    const hoeh=(x,t)=>{const u=x/520+.5,k=kamm(u*1.25+.13,t*.42+.2),ber=sanft((t-.16)/.5);return -11+sanft(t/.12)*5+ber*(10+k*66)*(.72+.28*Math.sin(x*.012+1.3))-sanft((t-.8)/.2)*12};
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i/nx-.5)*900,t=j/nz,y=hoeh(x,t),z=-214-t*150;P.push(x+(ra(i*.13,j*.17)-.5)*3,y,z);const st=Math.abs(hoeh(x+4,t)-y)/4,n=ra(i*.031,j*.09);
      if(t<.04)c.copy(sa);else c.copy(fw).lerp(fh,n);c.lerp(fe,sanft((y-13-n*12)/10));c.lerp(fd,klemm(st*.7)*sanft((y-10)/12));c.lerp(sn,sanft((y-35-n*9)/6)*klemm(1.25-st*.55));Co.push(c.r,c.g,c.b)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Co,3));g.setIndex(I);g.computeVertexNormals();const be=new THREE.Mesh(g,mat({vertexColors:true,side:THREE.DoubleSide,rand:0,roughness:1}));scene.add(be);
    // Strand mit Schirmen
    const sm=new THREE.InstancedMesh(new THREE.ConeGeometry(1.5,.8,9),mat({color:'#fff',rand:0}),150);for(let i=0;i<150;i++){sm.setMatrixAt(i,M(-230+i*3.1+r()*1.4,-7.4,-205-r()*5));sm.setColorAt(i,C(['#e9283d','#ffc83a','#17a3aa','#fff6e6','#ff7fae'][r()*5|0]))}scene.add(sm);rein('glatt',new THREE.BoxGeometry(520,1.2,14),M(0,-9.6,-207),'#f4dfae');
    const ht=tex(leinwand(256,256,(x)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=0;i<6;i++){x.fillStyle='#5f9fb8';x.fillRect(i*42.6+6,j*32+5,31,17);x.fillStyle='#d9ecef';x.fillRect(i*42.6+4,j*32+19,35,7);x.fillStyle=['#e9283d','#ffc83a','#17a3aa'][(i*5+j*3)%3];if((i*7+j*5)%4===0)x.fillRect(i*42.6+12,j*32+16,12,9)}}));
    const N=stufe>1?120:80,im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat({map:ht,rand:0}),N),li=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),MAT.fern,N*9),F=['#fff4e2','#ffd9c4','#ffe7a8','#d8f0f2','#ffffff'];
    for(let i=0;i<N;i++){const x=(i/N-.5)*560+(r()-.5)*4,b=5+r()*6,h=9+r()*r()*20,y0=-9,z=-214-r()*18;im.setMatrixAt(i,M(x,y0+h/2,z,0,0,0,b,h,6));im.setColorAt(i,C(F[r()*5|0]));for(let q=0;q<9;q++)li.setMatrixAt(i*9+q,M(x+(((r()*6|0)+.5)/6-.5)*b,y0+(((r()*8|0)+.6)/8)*h,z+3.05,0,0,0,b*.11,h*.06,1))}scene.add(im,li);
    // Die Prachtbauten: Teeglas-Tower, Schlappen-Palast
    const tg=(k,m)=>{const q=new THREE.Mesh(new THREE.LatheGeometry(k.map(p=>new THREE.Vector2(...p)),40),m);q.position.set(62,-10,-205);scene.add(q)};
    tg([[0,1],[8,1],[9,4],[6.4,16],[8.8,26],[0,26]],new THREE.MeshStandardMaterial({color:'#a51f08',emissive:'#d23a08',emissiveIntensity:.45,roughness:.1}));tg([[0,0],[9,0],[10,4],[7.2,16],[10.4,32]],new THREE.MeshStandardMaterial({color:'#fff',transparent:true,opacity:.3,roughness:.03,side:THREE.DoubleSide,depthWrite:false}));tg([[0,-.6],[19,-.6],[20,.4],[12,.2]],mat({color:'#fff6e6'}));tg([[10.3,31.2],[10.7,31.6],[10.3,32.1]],mat({color:'#f3b52f',metalness:.8,roughness:.3}));
    
    W.schilder=[];const schild=(txt,x,y,z,b,h,o={})=>{const c=leinwand(1024,1024*h/b|0,(q,w,k)=>{q.fillStyle=o.g||'#c9202f';q.fillRect(0,0,w,k);q.strokeStyle=o.f||'#ffd23a';q.lineWidth=w*.018;q.strokeRect(w*.02,w*.02,w*.96,k-w*.04);q.textAlign='center';q.textBaseline='middle';let Y=0;const ge=txt.reduce((s,t)=>s+t[1],0);for(const[t,g,f]of txt){let gr=(k-w*.08)*g/ge*.86;q.font=`${gr}px Lalezar,"Arial Black",Impact,sans-serif`;const br=q.measureText(t).width;if(br>w*.9)q.font=`${gr*=w*.9/br}px Lalezar,"Arial Black",Impact,sans-serif`;q.fillStyle=f||'#fff6e6';q.fillText(t,w/2,w*.04+(Y+g/2)/ge*(k-w*.08)+gr*.07);Y+=g}});
      const t=tex(c,{an:8}),m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.2,roughness:.5,fog:!o.fern}),q=new THREE.Mesh(new THREE.BoxGeometry(b,h,.14),[MAT.metall,MAT.metall,MAT.metall,MAT.metall,m,MAT.metall].map((v,i)=>i===4?m:einS));q.position.set(x,y,z);q.rotation.set(o.rx||0,o.ry||0,o.rz||0);q.castShadow=!o.fern;scene.add(q);W.schilder.push({m,k:o.k||1});if(!o.fern){W.anstoss.push({art:'schild',o:q,r:Math.min(b,h)*.6,p:q.position.clone(),rz:o.rz||0});for(const d of[-1,1])rein('metall',zyl(.04,.04,1.3,6),M(x+d*b*.34*Math.cos(o.ry||0),y-h/2-.55,z-d*b*.34*Math.sin(o.ry||0)),'#5a5a60')}return q};
    const einS=mat({color:'#3a2a30',roughness:.6});
    schild([['KEMER PALACE',2],['★★★★★★★★★',1,'#ffd23a']],-62,-5,-191,40,9,{fern:1,g:'#7c1428'});schild([['ÇAY TOWER',2],['ULTRA MEGA ALL INCLUSIVE',1,'#ffd23a']],62,-5.5,-184,36,8,{fern:1,g:'#0f6f78'});schild([['LICHT AUS!',2],['Strom ist teuer',1,'#ffd23a']],6,13,-222,28,9,{fern:1,g:'#164f9c'});
    schild([['ONKEL KENNT EINEN',2],['Der macht dir guten Preis',1.2,'#ffd23a']],-9.1,4.6,-13.4,4.3,1.45,{ry:.24});
    schild([['BARBER ABİ',2],['Haare 0 €  Emotionen 50 €',1.1,'#ffd23a']],9.5,4.4,-12.9,4.3,1.45,{ry:-.24,g:'#164f9c'});
    schild([['KNOBLAUCH-PARFÜM',2],['hält bis Mittwoch',1.1,'#3b0f16']],-3.4,2.0,-23,4.3,1.4,{g:'#ff8a1f',f:'#fff6e6'});
    schild([['TÜV BEIM COUSIN',2],['gucken wir nicht so genau',1.1,'#3b0f16']],5.4,2.3,-24.4,3.7,1.4,{g:'#ffc83a',f:'#c9202f',rz:.05});
    schild([['LEDER LEDER LEDER',1.4],['Gürtel! Gucken kost nix',1,'#ffd23a']],-15.6,7.6,-24,5.4,1.6,{ry:.2,g:'#5b2a1a'});
    schild([['HANDY-REPARATUR',2],['und Hochzeitssaal',1.1,'#ffd23a']],15.8,7.9,-25,4.8,1.7,{ry:-.2,g:'#0f8f98'});
    // Riesenflamingo auf der Badeinsel
    rein('glatt',zyl(11,12,1.6,28),M(24,-9.4,-122),'#f0d9a4');const fl=ding('flamingo');fl.g.scale.setScalar(11);fl.g.position.set(24,-6.6,-122);fl.g.rotation.y=-.6;scene.add(fl.g);for(const[a,b]of[[15,-118],[33,-119]]){rein('glatt',zyl(.1,.1,4.4,6),M(a,-6.6,b),'#8a6444');rein('glatt',new THREE.ConeGeometry(2.6,1.1,10),M(a,-4.2,b),a<20?'#e9283d':'#17a3aa')}W.anstoss.push({art:'flamingo',o:fl.g,r:7,p:V(24,-3,-122)})}
  /* ---- Piraten-Partyboot ---- */
  {const L=[],K1=(g,m,c)=>L.push([g,m,c]);const ru=new THREE.BoxGeometry(20,3.4,5.4,20,3,4),p=ru.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/10,t=p.getY(i)/1.7;p.setZ(i,p.getZ(i)*(1-Math.max(0,x-.35)**2*2.1)*(.78+.22*t));p.setY(i,p.getY(i)+x*x*1.7)}ru.computeVertexNormals();K1(ru,M(0,.4,0),'#7a4322');for(const y of[.2,1.1])K1(new THREE.BoxGeometry(15,.22,5.2),M(-.8,y+.2,0),'#ffc83a');K1(new THREE.BoxGeometry(5,2.2,4.2),M(-7,4,0),'#8f5530');K1(new THREE.BoxGeometry(5.5,.25,4.7),M(-7,5.2,0),'#ffc83a');
    for(const[x,h]of[[-4,12],[1.6,14],[6.4,10]]){K1(zyl(.13,.2,h,8),M(x,1.5+h/2,0),'#5a3318')}K1(zyl(.09,.14,6,8),M(11.6,4.2,0,0,0,-1.05),'#5a3318');
    const segel=(b,h,x,y,c1,c2)=>{const g=new THREE.PlaneGeometry(b,h,10,8),q=g.attributes.position,f=[],A=C(c1),B2=C(c2);for(let i=0;i<q.count;i++){const u=q.getX(i)/b*2,v=q.getY(i)/h*2;q.setZ(i,(1-u*u)*(1-v*v)*1.0);const k=Math.floor((q.getX(i)/b+.5)*4.99)%2?A:B2;f.push(k.r,k.g,k.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(f,3));g.computeVertexNormals();K1(g,M(x,y,.4),null)};
    segel(4.4,4,-4,9.6,'#c9202f','#fff6e6');segel(5,5,1.6,9.6,'#c9202f','#fff6e6');segel(3.6,2.6,1.6,13.6,'#c9202f','#fff6e6');segel(3.8,4,6.4,8,'#c9202f','#fff6e6');
    const f=new THREE.Group(),a=new THREE.Mesh(bund(L),MAT.laub);f.add(a);const fl=[];for(let i=0;i<14;i++)fl.push([new THREE.SphereGeometry(.2,6,5),M(-9+i*1.4,2.7+((i-7)/7)**2*1.4,2.75),null]);for(let i=0;i<3;i++)fl.push([new THREE.PlaneGeometry(.9,1),M(-8.4+i*1.4,4.1,2.13),null]);f.add(new THREE.Mesh(bund(fl),MAT.leucht));
    const ps=leinwand(512,128,(x,w,h)=>{x.fillStyle='#14181f';x.fillRect(0,0,w,h);x.fillStyle='#ffd23a';x.font='92px Lalezar,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('PIRAT ALİ TOURS',w/2,h/2+7,w*.92)});const pt=tex(ps),pm=new THREE.MeshStandardMaterial({map:pt,emissiveMap:pt,emissive:'#fff',emissiveIntensity:.3});W.schilder.push({m:pm,k:1.3});const pp=new THREE.Mesh(new THREE.PlaneGeometry(9,2),pm);pp.position.set(1.2,1.4,2.86);f.add(pp);
    f.position.set(-22,-9.4,-92);f.scale.setScalar(1.15);scene.add(f);W.faehre=f;W.anstoss.push({art:'faehre',o:f,r:8,p:f.position})}
  {W.segel=[];for(let i=0;i<5;i++){const L=[];L.push([(()=>{const g=new THREE.SphereGeometry(1,14,8,0,6.283,1.57,1.57);g.scale(2.6,.7,.8);return g})(),M(),'#8a3b2a']);const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute([.1,.3,0,.1,5.5,0,2.3,.4,.25,-.1,.3,0,-.1,4.6,0,-1.7,.4,.2],3));s.computeVertexNormals();L.push([s,M(),['#fff6e6','#ffd9b0','#e9283d','#fff6e6','#17a3aa'][i]],[zyl(.05,.05,5.6,6),M(0,2.8,0),'#6a4a30']);const o=new THREE.Mesh(bund(L),MAT.laub);o.position.set(-60+i*31+r()*9,-9.8,-82-r()*70);o.scale.setScalar(1.3);scene.add(o);W.segel.push(o)}}
  // zusammenfassen
  for(const k in S)if(S[k].length){const o=new THREE.Mesh(bund(S[k]),MAT[k]);o.castShadow=k!=='leucht'&&k!=='fenster'&&k!=='fern';o.receiveShadow=true;scene.add(o)}

  hof(scene,W,stufe);
  /* ---- Tageszeit ---- */
  /* Wetter: Regen und Schnee als Punktwolke um die Kamera */
  const wn=stufe>1?1500:800,wp=new Float32Array(wn*3);for(let i=0;i<wn*3;i++)wp[i]=r();const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(wp,3));
  const wm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{zeit:licht.zeit,art:{value:0},h:{value:800}},vertexShader:`uniform float zeit,art,h;varying float a;void main(){vec3 b=vec3(26.,15.,26.);vec3 v=art>1.5?vec3(.5,-1.1,.2):vec3(-1.6,-17.,0.);vec3 p=mod(position*b+v*zeit+(art>1.5?vec3(sin(zeit+position.y*40.)*.6,0.,cos(zeit*.8+position.x*40.)*.5):vec3(0.)),b);p+=vec3(-13.,-2.5,-24.);p.xz+=cameraPosition.xz;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=(art>1.5?.11:.62)*h/-m.z;a=smoothstep(.5,3.,-m.z);}`,
    fragmentShader:`uniform float art;varying float a;void main(){vec2 q=gl_PointCoord-.5;float k=art>1.5?smoothstep(.5,.15,length(q)):smoothstep(.022,.0,abs(q.x+q.y*.09))*smoothstep(.5,.1,abs(q.y))*.42;gl_FragColor=vec4(vec3(.86,.93,1.)*(art>1.5?1.15:1.),k*a);if(gl_FragColor.a<.01)discard;}`});
  const wo=new THREE.Points(wg,wm);wo.frustumCulled=false;wo.visible=false;scene.add(wo);W.wetter=wm;W.stimmung='normal';W.blitz=0;
  // Blütenstaub im Gegenlicht
  const pn=stufe>1?170:70,pp=new Float32Array(pn*3);for(let i=0;i<pn*3;i++)pp[i]=r();const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{zeit:licht.zeit,h:wm.uniforms.h,f:uni.sonneF,k:{value:1}},vertexShader:`uniform float zeit,h;varying float a;void main(){vec3 b=vec3(13.,6.,11.);vec3 p=mod(position*b+vec3(zeit*.16+sin(zeit*.4+position.y*30.)*.5,sin(zeit*.3+position.x*40.)*.5+zeit*.05,cos(zeit*.35+position.z*30.)*.5),b)+vec3(-6.5,.1,-10.);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=(.018+.03*position.x)*h/-m.z;a=(.35+.65*pow(.5+.5*sin(zeit*(1.+position.z*2.)+position.x*50.),3.))*smoothstep(.6,1.8,-m.z);}`,fragmentShader:'uniform vec3 f;uniform float k;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(f*(smoothstep(.5,.0,d)*a*k),1.);}'});
  const po=new THREE.Points(pg,pm);po.frustumCulled=false;po.renderOrder=3;scene.add(po);
  W.wetterlage=n=>{W.stimmung=n;wo.visible=n==='gewitter'||n==='schnee';wm.uniforms.art.value=n==='schnee'?2:1};
  const LAGE={gewitter:{z:'#3d4d68',h:'#8d9db0',n:'#8798a8',s:'#c9d6ea',m:.72,sk:.42,hk:1.15},schnee:{z:'#8fb4d6',h:'#e4eef6',n:'#dce9f2',s:'#fff2e0',m:.6,sk:.75,hk:1.15},hitze:{z:'#1c8fd6',h:'#ffd79a',n:'#ffd2a0',s:'#ffd08a',m:.55,sk:1.15,hk:1}};for(const k in LAGE)for(const q of'zhns')LAGE[k][q]=C(LAGE[k][q]);
  W.setz=t=>{if(W.stimmung==='bayram')t=Math.max(t,.86);if(W.stimmung==='stromaus')t=Math.max(t,.84);if(W.stimmung==='hochzeit')t=misch(.3,.56,t);t=klemm(t);W.tag=t;let i=0;while(i<ZEIT.length-2&&t>ZEIT[i+1].t)i++;const a=ZEIT[i],b=ZEIT[i+1],q=sanft((t-a.t)/(b.t-a.t)),F=(k,o)=>o.copy(a[k]).lerp(b[k],q),Z=k=>misch(a[k],b[k],q);
    F('z',uni.zenit.value);F('h',uni.hor.value);F('s',uni.sonneF.value);F('n',uni.nebel.value);const lg=LAGE[W.stimmung],lm=lg?lg.m*(1-.45*sanft((t-.55)/.4)):0;if(lg){uni.zenit.value.lerp(lg.z,lm);uni.hor.value.lerp(lg.h,lm);uni.sonneF.value.lerp(lg.s,lm);uni.nebel.value.lerp(lg.n,lm)}scene.fog.color.copy(uni.nebel.value);F('rand',licht.rand.value);licht.kraft.value=Z('rk');
    const nacht=sanft((t-.62)/.3);licht.nacht.value=nacht;
    let az=misch(.62,.2,sanft(t/.7)),ho=Z('hoehe');if(t>.72){az=-.42;ho=misch(.02,.36,sanft((t-.72)/.28))}
    uni.sonne.value.set(Math.sin(az)*Math.cos(ho),Math.sin(ho),-Math.cos(az)*Math.cos(ho));
    // Schein-Sonne für das Licht: immer schräg von der Seite, damit alles Form behält
    const lx=t>.72?-.62:.78;son.position.set(lx*50,Math.max(.3,Math.sin(ho)+.28)*52,-16+30*(1-.5*t));F('s',son.color);son.intensity=Z('sk');
    F('o',him.color);F('u',him.groundColor);if(lg){son.color.lerp(lg.s,lm);son.intensity*=misch(1,lg.sk,Math.min(1,lm*1.4))}him.intensity=Z('hk')*(lg?lg.hk:1);scene.environmentIntensity=Z('env');
    MAT.leucht.emissiveIntensity=misch(.05,1.9,sanft((t-.4)/.4));MAT.leucht.color.set(t<.5?'#3a4a52':'#20160e');W.birnen.emissiveIntensity=misch(.5,5,sanft((t-.35)/.4));lampe.intensity=misch(0,16,sanft((t-.5)/.4));MAT.fern.opacity=nacht;for(const l of W.lampen){l.m.emissiveIntensity=misch(.35,2.1,sanft((t-.35)/.4));l.f.material.opacity=sanft((t-.4)/.4)*.5}pm.uniforms.k.value=lg&&W.stimmung!=='hitze'?0:misch(.8,.28,nacht);for(const q of W.schilder)q.m.emissiveIntensity=misch(.16,.95,nacht)*q.k;if(W.stimmung==='stromaus'){MAT.leucht.emissiveIntensity=.02;W.birnen.emissiveIntensity=.05;lampe.intensity=2;MAT.fern.opacity=.05;for(const l of W.lampen)l.m.emissiveIntensity=.12;for(const q of W.schilder)q.m.emissiveIntensity=.1;him.intensity*=1.5;son.intensity*=1.35}};
  W.setz(0);
  W.tick=(t,dt)=>{licht.zeit.value=t;W.hofTick(t,dt);const f=W.faehre;f.position.x+=dt*2.1;if(f.position.x>120)f.position.x=-120;f.rotation.z=Math.sin(t*.7)*.012;W.segel.forEach((s,i)=>{s.position.x+=dt*(.5+i*.12)*(i%2?1:-1);if(Math.abs(s.position.x)>130)s.position.x*=-.98;s.rotation.z=Math.sin(t+i)*.05});
    for(const h of W.waesche){h.w+=(-h.v*16-h.w*1.9)*dt;h.v+=h.w*dt;h.o.rotation.x=h.v;h.o.position.y=h.y0+(1-Math.cos(h.v))*h.h/2;h.o.position.z=W.waesche.z?.0:(h.z0??(h.z0=h.o.position.z))+Math.sin(-h.v)*h.h/2}
    W.nazar.rotation.z=Math.sin(t*1.2)*.12;W.disko.rotation.y+=dt*.8;for(const l of W.lampen)l.g.rotation.z=Math.sin(t*1.1+l.ph*1.7)*.05;W.blitz=Math.max(0,W.blitz-dt*3.2);{const g=(u,z)=>u.value+=(z-u.value)*Math.min(1,dt*1.6);g(licht.nass,W.stimmung==='gewitter'?1:0);g(licht.schnee,W.stimmung==='schnee'?1:0)}if(W.stimmung==='gewitter'&&Math.random()<dt*.16){W.blitz=1;W.donner?.()}};
  W.sonnenRichtung=uni.sonne.value;W.sonnenFarbe=uni.sonneF.value;W.himmelLicht=him;W.himmel=himmel;W.lichtquellen=[son,him,lampe];W.sonne=son;W.material=MAT;
  W.dachPunkt=(d,u,v)=>{const B=d.b/2+.45,D=d.t/2+.45,x=u*B,z=v*D,y=d.dh*Math.min(1,Math.min(B-Math.abs(x),D-Math.abs(z))/(Math.min(B,D)*.95));return V(x,y,z).applyAxisAngle(V(0,1,0),d.ry).add(V(d.x,d.top+.06,d.z))};
  W.daecher=daecher;return W}
