// Werkstatt: Formen aus weichen Körpern (SDF -> Netz), gemalte Texturen, Materialien
import * as THREE from 'three';

/* ---------- Zufall ---------- */
export function wuerfel(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const klemm=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const misch=(a,b,t)=>a+(b-a)*t;
export const sanft=t=>{t=klemm(t);return t*t*(3-2*t)};

/* ---------- Farbe ---------- */
const _c=new THREE.Color();
export function rgb(h){_c.set(h);return[_c.r,_c.g,_c.b]}

/* ---------- Formen ---------- */
function drehung(r){if(!r)return null;const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).invert().elements;return[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]]}
const farbe=c=>c==null?null:typeof c==='function'?c:rgb(c);
export const E=(p,r,c,k=.1,rot)=>({t:0,p,r:typeof r==='number'?[r,r,r]:r,c:farbe(c),k,m:drehung(rot)});
export const K=(a,b,ra,rb,c,k=.1)=>({t:1,p:a,b,ra,rb,c:farbe(c),k});
export const B=(p,h,rund,c,k=.05,rot)=>({t:2,p,h,rund,c:farbe(c),k,m:drehung(rot)});
export const T=(p,R,r,c,k=.05,rot)=>({t:3,p,R,rr:r,c:farbe(c),k,m:drehung(rot)});
export const weg=q=>({...q,s:1});

function ab(q,x,y,z){
  let px=x-q.p[0],py=y-q.p[1],pz=z-q.p[2];
  if(q.t===1){const bx=q.b[0]-q.p[0],by=q.b[1]-q.p[1],bz=q.b[2]-q.p[2];
    let t=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz);t=t<0?0:t>1?1:t;
    px-=bx*t;py-=by*t;pz-=bz*t;return Math.sqrt(px*px+py*py+pz*pz)-(q.ra+(q.rb-q.ra)*t)}
  if(q.m){const m=q.m,a=px*m[0]+py*m[1]+pz*m[2],b=px*m[3]+py*m[4]+pz*m[5];pz=px*m[6]+py*m[7]+pz*m[8];px=a;py=b}
  if(q.t===0){const r=q.r,a=px/r[0],b=py/r[1],c=pz/r[2],k0=Math.sqrt(a*a+b*b+c*c);
    if(k0<1e-5)return-Math.min(r[0],r[1],r[2]);
    const u=a/r[0],v=b/r[1],w=c/r[2];return k0*(k0-1)/Math.sqrt(u*u+v*v+w*w)}
  if(q.t===5)return q.f(x,y,z); // freie Form
  if(q.t===2){const ax=Math.abs(px)-q.h[0]+q.rund,ay=Math.abs(py)-q.h[1]+q.rund,az=Math.abs(pz)-q.h[2]+q.rund;
    const X=Math.max(ax,0),Y=Math.max(ay,0),Z=Math.max(az,0);return Math.sqrt(X*X+Y*Y+Z*Z)+Math.min(Math.max(ax,ay,az),0)-q.rund}
  const l=Math.sqrt(px*px+pz*pz)-q.R;return Math.sqrt(l*l+py*py)-q.rr;
}
export function form(teile,verz){
  const f=(x,y,z)=>{let d=1e9;
    for(const q of teile){let e=ab(q,x,y,z);
      if(q.s){e=-e;const h=Math.max(q.k-Math.abs(d-e),0)/q.k;d=Math.max(d,e)+h*h*q.k*.25}
      else if(d>1e8)d=e;else{const h=Math.max(q.k-Math.abs(d-e),0)/q.k;d=Math.min(d,e)-h*h*q.k*.25}}
    return verz?d+verz(x,y,z):d};
  f.farbe=(x,y,z,out)=>{let d=1e9,r=1,g=1,b=1;
    for(const q of teile){let e=ab(q,x,y,z);const c=q.c&&(typeof q.c==='function'?q.c(x,y,z):q.c);
      if(q.s){if(c){const w=klemm(1-Math.abs(e)/(q.k||.02));r+=(c[0]-r)*w;g+=(c[1]-g)*w;b+=(c[2]-b)*w}d=Math.max(d,-e);continue}
      if(!c){d=Math.min(d,e);continue}
      const w=d>1e8?1:sanft(.5+.5*(d-e)/(q.ck||Math.max(q.k*.9,.012)));
      r+=(c[0]-r)*w;g+=(c[1]-g)*w;b+=(c[2]-b)*w;d=Math.min(d,e)}
    out[0]=r;out[1]=g;out[2]=b};
  // Hüllkasten
  const mi=[1e9,1e9,1e9],ma=[-1e9,-1e9,-1e9];
  const pack=(p,r)=>{for(let i=0;i<3;i++){mi[i]=Math.min(mi[i],p[i]-r[i]);ma[i]=Math.max(ma[i],p[i]+r[i])}};
  for(const q of teile){if(q.s)continue;
    if(q.t===1){pack(q.p,[q.ra,q.ra,q.ra]);pack(q.b,[q.rb,q.rb,q.rb])}
    else{let r=q.t===0?q.r:q.t===2?q.h:[q.R+q.rr,q.rr,q.R+q.rr];if(q.m){const l=Math.hypot(...r);const M=Math.max(...r);r=[Math.min(l,M*1.25),Math.min(l,M*1.25),Math.min(l,M*1.25)]}pack(q.p,r)}}
  f.mi=mi;f.ma=ma;return f;
}
// Oberfläche von vorn (Richtung -z) finden
export function vorn(f,x,y,von=3){let z=von;for(let i=0;i<90;i++){const d=f(x,y,z);if(d<.0008)break;z-=d*.8;if(z<-3)return 0}return z}
export function richtung(f,x,y,z,o=[0,0,0]){const e=.004;o[0]=f(x+e,y,z)-f(x-e,y,z);o[1]=f(x,y+e,z)-f(x,y-e,z);o[2]=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(...o)||1;o[0]/=l;o[1]/=l;o[2]/=l;return o}

// Surface Nets mit Grobprüfung
export function netz(f,n=56,uvArt){
  const pad=.06*Math.max(f.ma[0]-f.mi[0],f.ma[1]-f.mi[1],f.ma[2]-f.mi[2])+.01;
  const sp=[0,1,2].map(i=>f.ma[i]-f.mi[i]+pad*2),h=Math.max(...sp)/n;
  const N=sp.map(s=>Math.ceil(s/h)+2),[X,Y,Z]=N,o=f.mi.map(v=>v-pad);
  const g=new Float32Array(X*Y*Z),S=4,lim=h*S*1.25;
  for(let k=0;k<Z;k+=S)for(let j=0;j<Y;j+=S)for(let i=0;i<X;i+=S){
    const m=f(o[0]+(i+1.5)*h,o[1]+(j+1.5)*h,o[2]+(k+1.5)*h),leer=Math.abs(m)>lim;
    for(let c=k;c<Math.min(k+S,Z);c++)for(let b=j;b<Math.min(j+S,Y);b++)for(let a=i;a<Math.min(i+S,X);a++)
      g[a+X*(b+Y*c)]=leer?m:f(o[0]+a*h,o[1]+b*h,o[2]+c*h)}
  const id=new Int32Array(X*Y*Z).fill(-1),P=[],I=[],e=[1,X,X*Y];
  const ecken=[0,1,X,X+1,X*Y,X*Y+1,X*Y+X,X*Y+X+1],kanten=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    const q=i+X*(j+Y*k);let m=0;for(let c=0;c<8;c++)if(g[q+ecken[c]]<0)m|=1<<c;
    if(m===0||m===255)continue;let x=0,y=0,z=0,c=0;
    for(const[a,b]of kanten){if((m>>a&1)===(m>>b&1))continue;const u=g[q+ecken[a]],v=g[q+ecken[b]],t=u/(u-v);
      x+=(a&1)+t*((b&1)-(a&1));y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));z+=(a>>2)+t*((b>>2)-(a>>2));c++}
    id[q]=P.length/3;P.push(o[0]+(i+x/c)*h,o[1]+(j+y/c)*h,o[2]+(k+z/c)*h)}
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){
    const q=i+X*(j+Y*k),s=g[q]<0;
    for(let a=0;a<3;a++){if((g[q+e[a]]<0)===s)continue;const u=e[(a+1)%3],v=e[(a+2)%3];
      const A=id[q],B=id[q-u],C=id[q-u-v],D=id[q-v];if(A<0||B<0||C<0||D<0)continue;
      s?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)}}
  const V=P.length/3,no=new Float32Array(P.length),co=new Float32Array(P.length),uv=new Float32Array(V*2),t=[0,0,0];
  const cx=(f.mi[0]+f.ma[0])/2,cy=(f.mi[1]+f.ma[1])/2,cz=(f.mi[2]+f.ma[2])/2;
  for(let i=0;i<V;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];
    richtung(f,x,y,z,t);no.set(t,i*3);f.farbe(x,y,z,t);co.set(t,i*3);
    if(uvArt){const w=uvArt(x,y,z,no[i*3],no[i*3+1],no[i*3+2]);uv[i*2]=w[0];uv[i*2+1]=w[1]}
    else{uv[i*2]=Math.atan2(x-cx,z-cz)/6.283+.5;uv[i*2+1]=(y-f.mi[1])/(f.ma[1]-f.mi[1])}}
  const G=new THREE.BufferGeometry();
  G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(no,3));
  G.setAttribute('color',new THREE.BufferAttribute(co,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setIndex(I);
  return G;
}

/* ---------- Material mit Lichtkante ---------- */
export const licht={rand:{value:new THREE.Color('#ffd9a8')},kraft:{value:.5},zeit:{value:0},nacht:{value:0},nass:{value:0},schnee:{value:0}};
export function mat(o={}){
  const {rand=.5,wind=0,tri=0,falte=0,wetter=0,haut=0,...r}=o;
  const m=new THREE.MeshStandardMaterial({roughness:.75,...r});
  m.onBeforeCompile=s=>{
    s.uniforms.uRand=licht.rand;s.uniforms.uKraft=licht.kraft;s.uniforms.uZeit=licht.zeit;
    s.fragmentShader='uniform vec3 uRand;uniform float uKraft;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
      `float rk=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
       outgoingLight+=uRand*rk*uKraft*${rand.toFixed(2)}*(diffuseColor.rgb*.7+.3);
       #include <opaque_fragment>`);
    if(tri){ // Muster ohne Naht über die ganze Form
      s.vertexShader='varying vec3 vOp;varying vec3 vOn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOp=position;vOn=normal;');
      s.fragmentShader='varying vec3 vOp;varying vec3 vOn;\n'+s.fragmentShader.replace('#include <map_fragment>',
       `vec3 tw=pow(abs(normalize(vOn)),vec3(12.));tw/=tw.x+tw.y+tw.z;vec3 tp=vOp*${tri.toFixed(3)};
        diffuseColor*=texture2D(map,tp.zy)*tw.x+texture2D(map,tp.xz)*tw.y+texture2D(map,tp.xy)*tw.z;`);
      if(falte)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       {vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp);float hh=(texture2D(map,tp.zy).g*tw.x+texture2D(map,tp.xz).g*tw.y+texture2D(map,tp.xy).g*tw.z)*${falte.toFixed(4)};
        vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gd=sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(de)*normal-gd*smoothstep(9.,2.,length(vp)));}`)}
    if(wetter){ // Regen macht glänzend und dunkel, Schnee legt sich auf alles, was nach oben zeigt
      s.uniforms.uNass=licht.nass;s.uniforms.uSchnee=licht.schnee;
      s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader='uniform float uNass,uSchnee;varying vec3 vWp;\nfloat hS(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nS(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hS(i),hS(i+vec2(1,0)),f.x),mix(hS(i+vec2(0,1)),hS(i+vec2(1,1)),f.x),f.y);}\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       {vec3 wn=inverseTransformDirection(normal,viewMatrix);float ob=clamp(wn.y,0.,1.);
        diffuseColor.rgb*=1.-uNass*.28;roughnessFactor=mix(roughnessFactor,roughnessFactor*.32+.04,uNass*(.45+.55*ob));
        float fl=nS(vWp.xz*2.3+vWp.y)*.6+nS(vWp.xz*7.)*.4;float sn=uSchnee*smoothstep(.34,.62,ob+(fl-.5)*.45)*${wetter.toFixed(2)};
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.94,1.),sn);roughnessFactor=mix(roughnessFactor,.82,sn);}`)}
    if(haut){ // feine Poren und rötlicher Übergang ins Dunkle
      s.vertexShader='varying vec3 vHp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHp=position;');
      s.fragmentShader='varying vec3 vHp;\nfloat h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       {vec3 q=vHp*${haut.toFixed(1)};float hh=n3(q)*.6+n3(q*2.3)*.4;vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gd=sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2)*.0006;normal=normalize(abs(de)*normal-gd*smoothstep(6.,1.5,length(vp)));
        float fl=n3(vHp*${(haut*.09).toFixed(2)});diffuseColor.rgb*=mix(vec3(1.02,.985,.98),vec3(.99,1.005,1.),fl);roughnessFactor*=.82+.3*hh;}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       {float lh=dot(reflectedLight.directDiffuse,vec3(.4));reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.12,.03,.022)*(1.-smoothstep(.0,.34,lh));}`)}
    if(wind)s.vertexShader='uniform float uZeit;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
      {float q=uv.y;q=(1.-q);vec4 wp=modelMatrix*vec4(position,1.);
       transformed.z+=(sin(uZeit*2.1+wp.x*1.7+q*2.)*.16+sin(uZeit*3.7+wp.x*3.1)*.05)*q*${wind.toFixed(2)};
       transformed.x+=sin(uZeit*1.6+wp.x)*.05*q*${wind.toFixed(2)};}`);
  };
  m.customProgramCacheKey=()=>'r'+rand+'w'+wind+'t'+tri+'f'+falte+'n'+wetter+'h'+haut;
  return m;
}

// Fenster mit Tiefe: hinter der Scheibe liegt ein gerechnetes Zimmer, je Fenster anders (Zufall steckt in der Eckenfarbe)
export function zimmer(o,hell){const m=new THREE.MeshStandardMaterial({vertexColors:true,...o});m.onBeforeCompile=s=>{s.uniforms.uNacht=licht.nacht;
  s.vertexShader='varying vec2 vUw;varying vec3 vRz;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvUw=uv;vRz=color;');
  s.fragmentShader=`varying vec2 vUw;varying vec3 vRz;uniform float uNacht;
   vec3 raum(vec3 V,vec3 N){vec3 a=dFdx(V),b=dFdy(V);vec2 u=dFdx(vUw),w=dFdy(vUw);vec3 p2=cross(b,N),p1=cross(N,a);vec3 T=normalize(p2*u.x+p1*w.x),B=normalize(p2*u.y+p1*w.y),d=normalize(V);vec3 r=vec3(dot(d,T),dot(d,B)*.62,max(.02,dot(d,-N)));
    vec3 o=vec3(vUw,0.),lo=vec3(-.7,-.22,-1.),hi=vec3(1.7,1.12,1.5+vRz.z);vec3 t3=(mix(lo,hi,step(0.,r))-o)/(r+vec3(1e-5));float t=min(t3.x,min(t3.y,t3.z));vec3 h=o+r*t;float id=fract(vRz.x*7.13+vRz.y*3.7);
    vec3 wa=mix(mix(vec3(.93,.72,.42),vec3(.55,.78,.74),step(.33,id)),vec3(.86,.52,.44),step(.66,id)),c=wa;
    if(t==t3.z){vec2 q=h.xy-vec2(.25+.5*vRz.y,.62);float bi=step(abs(q.x),.24)*step(abs(q.y),.15);c=mix(c,mix(vec3(.32,.16,.08),mix(vec3(.12,.42,.62),vec3(.95,.72,.25),step(0.,q.y+.04*sin(q.x*30.))),step(abs(q.x),.2)*step(abs(q.y),.115)),bi);
      vec2 s=h.xy-vec2(.9-.7*vRz.x,.02);c=mix(c,vec3(.62,.14,.16),step(abs(s.x),.46)*step(abs(s.y),.2));c=mix(c,vec3(.8,.24,.2),step(abs(s.x),.4)*step(abs(s.y-.13),.09));}
    else if(t==t3.y)c=h.y<.4?vec3(.42,.24,.13)*(.8+.2*step(.5,fract(h.z*6.))):vec3(.92,.88,.8);else c*=.78;
    vec2 l=vec2(length(h.xz-vec2(.5,.8)),1.12-h.y);c*=.45+.95*exp(-l.x*1.1-l.y*.7);return c;}
  `+s.fragmentShader.replace('#include <color_fragment>',`vec3 rau=raum(-vViewPosition,normalize(vNormal));diffuseColor.rgb=mix(rau*.34,rau*.12,uNacht)*${hell?'1.':'.55'};`).replace('#include <emissivemap_fragment>',hell?'totalEmissiveRadiance*=rau*1.55;':'totalEmissiveRadiance=rau*mix(.30,.07,uNacht);')};
  m.customProgramCacheKey=()=>'zi'+(hell?1:0);return m}
/* ---------- Gemalte Texturen ---------- */
export function leinwand(b,h,f){const c=document.createElement('canvas');c.width=b;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),b,h);return c}
export function tex(c,{farbe=true,rx=1,ry=1,an=4}={}){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=an;if(farbe)t.colorSpace=THREE.SRGBColorSpace;return t}
export function normalen(c,k=2){ // Höhenbild -> Normalenbild
  const b=c.width,h=c.height,s=c.getContext('2d').getImageData(0,0,b,h).data;
  return tex(leinwand(b,h,x=>{const o=x.createImageData(b,h),H=(i,j)=>s[(((j+h)%h)*b+(i+b)%b)*4]/255;
    for(let j=0;j<h;j++)for(let i=0;i<b;i++){const dx=(H(i-1,j)-H(i+1,j))*k,dy=(H(i,j+1)-H(i,j-1))*k,l=1/Math.hypot(dx,dy,1),p=(j*b+i)*4;
      o.data[p]=(dx*l*.5+.5)*255;o.data[p+1]=(dy*l*.5+.5)*255;o.data[p+2]=(l*.5+.5)*255;o.data[p+3]=255}
    x.putImageData(o,0,0)}),{farbe:false})}
// weiches, kachelbares Rauschen 0..1
export function rausch(b,h,okt=5,saat=1,grund=4){
  const o=new Float32Array(b*h);let a=.5,sum=0,f=grund;
  for(let k=0;k<okt;k++){const r=wuerfel(saat+k*77),n=f,G=Float32Array.from({length:n*n},r);
    for(let j=0;j<h;j++){const y=j/h*n,y0=y|0,fy=sanft(y-y0);for(let i=0;i<b;i++){const x=i/b*n,x0=x|0,fx=sanft(x-x0),x1=(x0+1)%n,y1=(y0+1)%n;
      o[j*b+i]+=a*misch(misch(G[y0*n+x0],G[y0*n+x1],fx),misch(G[y1*n+x0],G[y1*n+x1],fx),fy)}}
    sum+=a;a*=.5;f*=2}
  for(let i=0;i<o.length;i++)o[i]/=sum;return o}
export function koernen(x,b,h,staerke,saat=3,grund=4,okt=5){ // Rauschen auf die Farbe legen
  const R=rausch(b,h,okt,saat,grund),d=x.getImageData(0,0,b,h);
  for(let i=0;i<R.length;i++){const m=1+(R[i]-.5)*2*staerke;d.data[i*4]*=m;d.data[i*4+1]*=m;d.data[i*4+2]*=m}x.putImageData(d,0,0)}

export function tulpe(x,cx,cy,s,rot,c1='#c8202f',c2='#1d6fa5'){ // Tulpe im İznik-Stil
  x.save();x.translate(cx,cy);x.rotate(rot);x.scale(s,s);
  x.strokeStyle='#1f7a63';x.lineWidth=.09;x.lineCap='round';x.beginPath();x.moveTo(0,.2);x.quadraticCurveTo(.12,.9,-.1,1.5);x.stroke();
  x.fillStyle='#1f7a63';for(const d of[-1,1]){x.beginPath();x.moveTo(0,1.35);x.quadraticCurveTo(d*.75,.9,d*.6,.25);x.quadraticCurveTo(d*.25,.8,0,1.35);x.fill()}
  x.fillStyle=c1;for(const d of[-1,1]){x.beginPath();x.moveTo(0,.4);x.bezierCurveTo(d*.7,.35,d*.45,-.4,d*.62,-1);x.bezierCurveTo(d*.15,-.75,0,-.3,0,.4);x.fill()}
  x.beginPath();x.moveTo(0,.42);x.bezierCurveTo(-.45,.1,-.25,-.7,0,-1.15);x.bezierCurveTo(.25,-.7,.45,.1,0,.42);x.fill();
  x.fillStyle='#fff4e0';x.beginPath();x.moveTo(0,.2);x.quadraticCurveTo(-.12,-.3,0,-.75);x.quadraticCurveTo(.12,-.3,0,.2);x.fill();
  x.fillStyle=c2;x.beginPath();x.arc(0,-.15,.07,0,7);x.fill();x.restore()}
export function bluete(x,cx,cy,r,c,m='#ffcf4a',n=6){x.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*6.283;x.beginPath();x.ellipse(cx+Math.cos(a)*r*.62,cy+Math.sin(a)*r*.62,r*.5,r*.34,a,0,7);x.fill()}x.fillStyle=m;x.beginPath();x.arc(cx,cy,r*.3,0,7);x.fill()}
export function ueberall(b,h,x,y,r,f){for(const i of[-b,0,b])for(const j of[-h,0,h])if(x+i>-r&&x+i<b+r&&y+j>-r&&y+j<h+r)f(x+i,y+j)}

export const bilder={
  tuch(g1='#0f9aa3',g2='#0b7f8a',g3='#075e63'){return leinwand(512,512,(x,b,h)=>{ // Kopftuch
    x.fillStyle=g1;x.fillRect(0,0,b,h);const r=wuerfel(9);
    x.fillStyle=g2;for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*64+(j%2)*32,j*64,5,0,7);x.fill()}
    const F=['#fff1dc','#ff5d6c','#ffd166','#ff8fb1'];
    for(let k=0;k<26;k++){const px=(k%5)*102+(k/5|0)%2*51+r()*16,py=(k/5|0)*102+r()*16,s=24+r()*13,c=F[k%4];
      ueberall(b,h,px,py,60,(X,Y)=>{x.fillStyle=g3;for(let a=0;a<3;a++){x.beginPath();const w=a*2.1+k;x.ellipse(X+Math.cos(w)*s*1.15,Y+Math.sin(w)*s*1.15,s*.52,s*.2,w,0,7);x.fill()}
        bluete(x,X,Y,s,c,k%4===2?'#c8202f':'#ffcf4a',6+k%2)})}
    koernen(x,b,h,.08,5,32,3)})},
  strick(){return leinwand(128,128,(x,b,h)=>{x.fillStyle='#555';x.fillRect(0,0,b,h); // Strickmaschen (Höhe)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(const d of[-1,1]){const X=i*16+8,Y=j*16+8;const g=x.createLinearGradient(X,Y-8,X,Y+8);g.addColorStop(0,'#999');g.addColorStop(.5,'#fff');g.addColorStop(1,'#666');x.fillStyle=g;
      ueberall(b,h,X+d*3.6,Y,12,(a,c)=>{x.beginPath();x.ellipse(a,c,3.3,8.6,d*.5,0,7);x.fill()})}})},
  schuerze(){return leinwand(512,640,(x,b,h)=>{x.fillStyle='#fbf0db';x.fillRect(0,0,b,h);
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)tulpe(x,64+i*128+(j%2?64:0),60+j*128,34,(i+j)%2?.25:-.25,(i+j)%3?'#d2283a':'#1c79b4');
    x.fillStyle='#d2283a';x.fillRect(0,h-46,b,14);x.fillStyle='#0f9aa3';x.fillRect(0,h-26,b,26);
    x.fillStyle='#fbf0db';for(let i=0;i<16;i++){x.beginPath();x.arc(i*32+16,h-12,6,0,7);x.fill()}koernen(x,b,h,.06,7,40,3)})},
  rock(){return leinwand(512,512,(x,b,h)=>{x.fillStyle='#8c1f3b';x.fillRect(0,0,b,h);const r=wuerfel(4),F=['#ffd166','#ff8a5c','#fff1dc','#2fb5b0'];
    for(let k=0;k<70;k++){const X=r()*b,Y=r()*h,s=10+r()*14;ueberall(b,h,X,Y,40,(a,c)=>{x.fillStyle='#4d6b2c';x.beginPath();x.ellipse(a+s,c+s*.5,s*.6,s*.25,.6,0,7);x.fill();bluete(x,a,c,s,F[k%4])})}koernen(x,b,h,.1,8,32,3)})},
  kilim(){return leinwand(512,1024,(x,b,h)=>{x.fillStyle='#8e1c22';x.fillRect(0,0,b,h);
    const C=['#e8b04a','#12636b','#f2e2c4','#c8442c','#2b2440'];
    const raute=(X,Y,s,n)=>{for(let k=n;k>0;k--){const q=s*k/n;x.fillStyle=C[k%5];x.beginPath();const st=8;for(let i=0;i<=st;i++){x.lineTo(X-q+q*i/st,Y-q*Math.floor(i)/st);x.lineTo(X-q+q*i/st,Y-q*Math.min(st,i+1)/st)}for(let i=0;i<=st;i++){x.lineTo(X+q*i/st,Y-q+q*i/st);x.lineTo(X+q*Math.min(st,i+1)/st,Y-q+q*i/st)}for(let i=0;i<=st;i++){x.lineTo(X+q-q*i/st,Y+q*i/st);x.lineTo(X+q-q*i/st,Y+q*Math.min(st,i+1)/st)}for(let i=0;i<=st;i++){x.lineTo(X-q*i/st,Y+q-q*i/st);x.lineTo(X-q*Math.min(st,i+1)/st,Y+q-q*i/st)}x.fill()}};
    for(let j=0;j<4;j++){raute(b/2,128+j*256,122,6);raute(90,j*256,62,4);raute(b-90,j*256,62,4)}raute(90,h,62,4);raute(b-90,h,62,4);
    for(const X of[0,b-44]){x.fillStyle='#f2e2c4';x.fillRect(X,0,44,h);for(let j=0;j<32;j++){x.fillStyle=C[[0,1,3,4][j%4]];x.beginPath();x.moveTo(X,j*32);x.lineTo(X+44,j*32+16);x.lineTo(X,j*32+32);x.fill()}}
    const d=x.getImageData(0,0,b,h);for(let j=0;j<h;j++)for(let i=0;i<b;i++){const m=.86+.14*Math.abs(Math.sin(j*1.57))+(i%3?0:-.05),p=(j*b+i)*4;d.data[p]*=m;d.data[p+1]*=m;d.data[p+2]*=m}x.putImageData(d,0,0);koernen(x,b,h,.12,2,16,4)})},
  iznik(){return leinwand(512,512,(x,b,h)=>{x.fillStyle='#f6f1e4';x.fillRect(0,0,b,h);
    for(let q=0;q<4;q++){const X=(q%2)*256,Y=(q>>1)*256;x.save();x.beginPath();x.rect(X,Y,256,256);x.clip();
      for(let i=0;i<4;i++){x.save();x.translate(X+128,Y+128);x.rotate(i*Math.PI/2+.785);tulpe(x,0,-72,38,0,'#c8202f','#1d6fa5');x.restore()}
      x.fillStyle='#1b5fa8';for(let i=0;i<8;i++){const a=i*.785;x.beginPath();x.ellipse(X+128+Math.cos(a)*30,Y+128+Math.sin(a)*30,24,10,a,0,7);x.fill()}
      x.fillStyle='#14a0a8';x.beginPath();x.arc(X+128,Y+128,17,0,7);x.fill();x.fillStyle='#c8202f';x.beginPath();x.arc(X+128,Y+128,8,0,7);x.fill();
      for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){x.fillStyle='#1b5fa8';x.beginPath();x.arc(X+i*256,Y+j*256,56,0,7);x.fill();x.fillStyle='#14a0a8';x.beginPath();x.arc(X+i*256,Y+j*256,40,0,7);x.fill();x.fillStyle='#f6f1e4';x.beginPath();x.arc(X+i*256,Y+j*256,22,0,7);x.fill()}
      x.restore();x.strokeStyle='#b9ad93';x.lineWidth=5;x.strokeRect(X,Y,256,256)}
    koernen(x,b,h,.07,12,8,4)})},
  putz(){return leinwand(512,512,(x,b,h)=>{x.fillStyle='#e9e4da';x.fillRect(0,0,b,h);koernen(x,b,h,.17,21,4,7);const r=wuerfel(31);
    for(let i=0;i<30;i++){const X=r()*b,l=60+r()*200,w=8+r()*26,g=x.createLinearGradient(0,0,0,l);g.addColorStop(0,'rgba(90,70,50,.16)');g.addColorStop(1,'rgba(90,70,50,0)');x.fillStyle=g;x.fillRect(X,0,w,l)}
    x.strokeStyle='rgba(70,55,45,.4)';for(let i=0;i<9;i++){let X=r()*b,Y=r()*h;x.lineWidth=.8+r();x.beginPath();x.moveTo(X,Y);for(let k=0;k<9;k++){X+=(r()-.5)*34;Y+=r()*24;x.lineTo(X,Y)}x.stroke()}
    for(let i=0;i<4;i++){const X=60+r()*380,Y=260+r()*200;x.save();x.beginPath();for(let a=0;a<14;a++){const w=a/14*6.28,s=22+r()*26;x.lineTo(X+Math.cos(w)*s*1.5,Y+Math.sin(w)*s)}x.closePath();x.clip();x.fillStyle='#a8614a';x.fillRect(0,0,b,h);x.strokeStyle='#d2b59c';x.lineWidth=2.4;for(let j=0;j<44;j++){x.beginPath();x.moveTo(0,j*12);x.lineTo(b,j*12);x.stroke();for(let k=0;k<20;k++){x.beginPath();x.moveTo(k*28+(j%2)*14,j*12);x.lineTo(k*28+(j%2)*14,j*12+12);x.stroke()}}x.restore()}})},
  bretter(){return leinwand(512,512,(x,b,h)=>{const r=wuerfel(8);for(let j=0;j<16;j++){const v=205+r()*40;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(0,j*32,b,32);x.strokeStyle='rgba(60,50,40,.12)';for(let k=0;k<12;k++){x.lineWidth=.5+r();const y=j*32+r()*30;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(170,y+r()*6-3,340,y+r()*6-3,b,y);x.stroke()}
      const g=x.createLinearGradient(0,j*32,0,j*32+32);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.15,'rgba(255,255,255,0)');g.addColorStop(.82,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,12,8,.62)');x.fillStyle=g;x.fillRect(0,j*32,b,32)}koernen(x,b,h,.14,3,8,5)})},
  ziegel(hoehe){return leinwand(512,512,(x,b,h)=>{const r=wuerfel(6);x.fillStyle=hoehe?'#000':'#5a2417';x.fillRect(0,0,b,h); // Mönch-Nonne
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){const X=i*64,Y=j*64;const f=['#c2583a','#b34a31','#cf6b45','#a8452f','#d27a50','#b85a42'][r()*6|0];
      const g=x.createLinearGradient(X,0,X+64,0);if(hoehe){g.addColorStop(0,'#111');g.addColorStop(.22,'#888');g.addColorStop(.5,'#fff');g.addColorStop(.78,'#888');g.addColorStop(1,'#111')}else{g.addColorStop(0,'#4c1d12');g.addColorStop(.25,f);g.addColorStop(.55,f);g.addColorStop(1,'#54241a')}
      x.fillStyle=g;x.fillRect(X,Y,64,64);const s=x.createLinearGradient(0,Y,0,Y+64);s.addColorStop(0,'rgba(0,0,0,.65)');s.addColorStop(.25,'rgba(0,0,0,.12)');s.addColorStop(.9,'rgba(0,0,0,0)');x.fillStyle=s;x.fillRect(X,Y,64,64)}
    if(!hoehe){koernen(x,b,h,.28,14,6,6);for(let i=0;i<40;i++){x.fillStyle=`rgba(${120+r()*60},${130+r()*40},70,.16)`;x.beginPath();x.ellipse(r()*b,r()*h,8+r()*26,5+r()*12,0,0,7);x.fill()}}})},
  terrakotta(h2){return leinwand(1024,1024,(x,b,h)=>{const r=wuerfel(17);x.fillStyle=h2?'#333':'#8d6a52';x.fillRect(0,0,b,h);const n=6,g=b/n; // Achteckplatten mit Fliesenraute
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=i*g,Y=j*g,c=g*.21,F=['#c9724a','#bd6440','#d2805a','#b85c3a','#cc7850'][r()*5|0];x.fillStyle=h2?'#ddd':F;x.beginPath();x.moveTo(X+c,Y+4);x.lineTo(X+g-c,Y+4);x.lineTo(X+g-4,Y+c);x.lineTo(X+g-4,Y+g-c);x.lineTo(X+g-c,Y+g-4);x.lineTo(X+c,Y+g-4);x.lineTo(X+4,Y+g-c);x.lineTo(X+4,Y+c);x.fill();
      if(!h2){const q=x.createRadialGradient(X+g*.4,Y+g*.35,4,X+g/2,Y+g/2,g*.7);q.addColorStop(0,'rgba(255,225,190,.22)');q.addColorStop(1,'rgba(80,25,10,.25)');x.fillStyle=q;x.fill()}}
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){x.save();x.translate(i*g,j*g);x.rotate(.7854);const s=g*.255;x.fillStyle=h2?'#fff':'#f6f1e4';x.fillRect(-s/2,-s/2,s,s);if(!h2){x.strokeStyle='#1b5fa8';x.lineWidth=5;x.strokeRect(-s/2+5,-s/2+5,s-10,s-10);x.rotate(-.7854);bluete(x,0,0,s*.27,(i+j)%2?'#c8202f':'#14a0a8','#ffcf4a',8)}x.restore()}
    if(!h2)koernen(x,b,h,.14,5,8,5)})},
  mosaik(k){return leinwand(256,128,(x,b,h)=>{const r=wuerfel(k*13+5),F=[['#ff4a3a','#ffb52e','#ffe27a'],['#1ec4d8','#2f6bff','#c8f4ff'],['#ff4fa0','#a24bff','#ffd0ea'],['#39c96a','#ffe23a','#d8ffd0'],['#ff7a1f','#ffd23a','#ff3a4a']][k%5];x.fillStyle='#2a1a14';x.fillRect(0,0,b,h);for(let j=0;j<8;j++)for(let i=0;i<16;i++){x.fillStyle=j===3||j===4?((i>>1)%2?F[2]:F[0]):F[(i+j+(r()*1.4|0))%3];const X=i*16+(j%2)*8,Y=j*16;ueberall(b,h,X+8,Y+8,10,(a,c)=>{x.beginPath();x.moveTo(a,c-8.5);x.lineTo(a+7,c);x.lineTo(a,c+8.5);x.lineTo(a-7,c);x.fill()})}})},
  pflaster(){return leinwand(512,512,(x,b,h)=>{const r=wuerfel(3);x.fillStyle='#6a5f55';x.fillRect(0,0,b,h);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=140+r()*60;x.fillStyle=`rgb(${v},${v*.93},${v*.84})`;const X=i*32+(j%2)*16+r()*3,Y=j*32+r()*3;ueberall(b,h,X,Y,34,(a,c)=>{x.beginPath();x.roundRect(a+2,c+2,27,27,7);x.fill()})}koernen(x,b,h,.18,5,8,5)})},
};
