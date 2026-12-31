// Bildkette aus Nussknall: HDR, Leuchten, Farbstimmung, Korn. Neu: essbarer Stoff und das Meer mit Spiegelung
import * as THREE from 'three';
export const uhr={value:0};
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Trick 1: Zufall liegt fertig gebacken in einer kleinen 3D-Textur, statt ihn je Bildpunkt auszurechnen
const NT=(()=>{const n=32,d=new Uint16Array(n*n*n*4);for(let i=0;i<d.length;i++)d[i]=THREE.DataUtils.toHalfFloat(Math.random());const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return t})();
export const rU={tN:{value:NT}};
export const RAUSCH=`uniform highp sampler3D tN;float n3(vec3 x){vec3 i=floor(x),f=x-i;return texture(tN,(i+f*f*(3.-2.*f)+.5)/32.).r;}
vec3 h33(vec3 p){return texelFetch(tN,ivec3(floor(p))&31,0).gba;}float h1(vec3 p){return h33(p).x;}
float fbm(vec3 p){return n3(p)*.5+n3(p*2.03)*.25+n3(p*4.1)*.125+n3(p*8.2)*.0625;}
`;
export class Bild{
  constructor(r){this.r=r;this.szene=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
    this.q=new THREE.Mesh(g);this.q.frustumCulled=false;this.szene.add(this.q);
    const o={type:THREE.HalfFloatType};this.rt=new THREE.WebGLRenderTarget(4,4,{...o,samples:4});this.rt.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);this.ao=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});this.kontakt=true;this.sp=new THREE.WebGLRenderTarget(4,4,o);
    this.ab=[0,1,2,3,4].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.auf=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.st=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));
    const M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
    this.mAb=M({t:{value:null},px:{value:new THREE.Vector2()},hell:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float hell;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,v+(vec2(i%2,i/2)*2.-1.)*px).rgb,vec3(14.));c*=.25;if(hell>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.6,l);}gl_FragColor=vec4(c,1.);}`);
    this.mAuf=M({t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,v+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)));gl_FragColor=vec4(c/16.*.85+texture2D(b,v).rgb,1.);}`);
    this.mSt=M({t:{value:null},s:{value:.01}},`uniform sampler2D t;uniform float s;void main(){vec3 c=vec3(0.);float g=0.;for(int i=-8;i<=8;i++){float w=exp(-abs(float(i))*.28);c+=texture2D(t,v+vec2(float(i)*s,0.)).rgb*w;g+=w;}gl_FragColor=vec4(c/g,1.);}`);
    this.mAo=M({d:{value:null},px:{value:new THREE.Vector2()},pr:{value:new THREE.Vector4()},nf:{value:new THREE.Vector2()},R:{value:.7}},`uniform highp sampler2D d;uniform vec2 px,nf;uniform vec4 pr;uniform float R;
      float z(vec2 u){float t=texture2D(d,u).r;return nf.x*nf.y/(nf.y-t*(nf.y-nf.x));}vec3 P(vec2 u){float q=z(u);return vec3((u*2.-1.+pr.zw)/pr.xy*q,-q);}
      void main(){float q=z(v);if(q>90.){gl_FragColor=vec4(1.);return;}vec3 p=P(v);vec3 a=P(v+vec2(px.x,0.))-p,a2=p-P(v-vec2(px.x,0.)),b=P(v+vec2(0.,px.y))-p,b2=p-P(v-vec2(0.,px.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));
       float w=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,k=w+float(i)*2.4;float r=R*(i%3==0?2.6:1.);vec2 u=v+vec2(cos(k),sin(k))*f*r/q*pr.xy*.5;vec3 e=P(u)-p;float l=length(e);o+=max(0.,dot(e,n)/(l+.001)-.09)*smoothstep(r*1.6,r*.2,l);}
       gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.5,0.,1.)),1.);}`);
    const U=this.u={aoT:{value:null},aoK:{value:1},t:{value:null},bl:{value:null},st:{value:null},zeit:uhr,hellig:{value:.67},entf:{value:-.14},vig:{value:.35},gr:{value:new THREE.Vector2()},hell:{value:1},blitz:{value:0},tief:{value:new THREE.Color(.5,.6,.7)},hoch:{value:new THREE.Color(1,.9,.8)},sog:{value:0},ww:{value:new THREE.Vector4(.5,.5,9,0)},rausch:{value:0},noir:{value:0},hart:{value:0},streif:{value:new THREE.Color(1,.5,.4)}};
    this.mE=M(U,`uniform sampler2D t,bl,st,aoT;uniform float aoK;uniform float hellig,entf,vig,zeit,hell,blitz,sog,rausch,noir,hart;uniform vec2 gr;uniform vec3 tief,hoch,streif;uniform vec4 ww;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 u=v,m=v-.5;float as=gr.x/gr.y;vec2 d=(v-ww.xy)*vec2(as,1.);float l=length(d);u-=d/max(l,.001)/vec2(as,1.)*ww.w*.05*smoothstep(.12,0.,abs(l-ww.z));
       if(rausch>.01)u+=vec2(sin(v.y*14.+zeit*3.),cos(v.x*11.+zeit*2.4))*.007*rausch;
       vec2 k=m*(.0016+.011*sog+.006*rausch)*dot(m,m)*6.;vec3 c;c.r=texture2D(t,u+k).r;c.g=texture2D(t,u).g;c.b=texture2D(t,u-k).b;c=min(c,vec3(40.));{vec2 e=1./gr;vec3 a=(min(texture2D(t,u+vec2(e.x,0.)).rgb,40.)+min(texture2D(t,u-vec2(e.x,0.)).rgb,40.)+min(texture2D(t,u+vec2(0.,e.y)).rgb,40.)+min(texture2D(t,u-vec2(0.,e.y)).rgb,40.))*.25;c=max(c+(c-a)*.45/(1.+dot(a,vec3(.33))*2.),c*.4);}
       if(aoK>.01){vec2 e=1.5/gr;float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(aoT,u+(vec2(i,j)-1.5)*e*1.4).r;a/=16.;c*=mix(vec3(1.),mix(vec3(.10,.03,.07),vec3(1.),a),aoK);}
       if(sog>.01){float g=1.;for(int i=1;i<9;i++){vec2 q=u-m*float(i)*.013*sog*smoothstep(.1,.6,length(m));c+=min(texture2D(t,q).rgb,vec3(40.));g++;}c/=g;}
       c+=texture2D(bl,u).rgb*.13+texture2D(st,u).rgb*streif*.10;c*=hell;c+=blitz;
       if(rausch>.01){float a=zeit*.9;vec3 r=c*mat3(.6+.4*cos(a),.3-.3*sin(a),.3+.2*sin(a),.3+.2*sin(a),.6+.4*cos(a),.3-.3*sin(a),.3-.3*sin(a),.3+.2*sin(a),.6+.4*cos(a));c=mix(c,max(r,0.),rausch);}
       float y=dot(c,vec3(.2126,.7152,.0722));if(noir>.01){float ro=smoothstep(.45,.75,(c.r-c.g)/(c.r+.02))*smoothstep(.02,.10,c.r);vec3 sw=vec3(pow(y*1.7,1.25));c=mix(c,mix(sw,vec3(c.r*1.5,c.g*.25,c.b*.15),ro),noir);y=dot(c,vec3(.2126,.7152,.0722));}c=mix(c,vec3(y),entf);c*=mix(tief,hoch,smoothstep(.0,.55,y/(y+.4)));
       c=aces(c*hellig);c=pow(c,vec3(1./2.2));c=mix(c,smoothstep(-.02,1.,c),.38);if(hart>.01){float k=smoothstep(.34,.40,dot(c,vec3(.33)));c=mix(c,mix(vec3(.93,.9,.84),vec3(.05,.01,.01),k),hart);}
       c*=1.-vig*pow(length(m*vec2(1.,.92))*1.32,2.6);c+=(h(v*gr+fract(zeit)*91.)-.5)*.025*clamp(1.1-y,.12,1.1);gl_FragColor=vec4(c,1.);}`);
    this.mc=new THREE.PerspectiveCamera();this.schnitt=new THREE.Plane(new THREE.Vector3(0,1,0),1e4);r.clippingPlanes=[this.schnitt];this.spiegel=true;this.blute=true}
  groesse(w,h){this.rt.setSize(w,h);this.ao.setSize(Math.max(2,w>>1),Math.max(2,h>>1));this.u.gr.value.set(w,h);this.sp.setSize(Math.max(2,w*.42|0),Math.max(2,h*.42|0));let a=w,b=h;this.ab.forEach((t,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b);this.auf[i]?.setSize(a,b)});this.st.forEach(t=>t.setSize(Math.max(2,w>>3),Math.max(2,h>>2)));boden.gr.value.set(w,h)}
  pass(m,z){this.q.material=m;this.r.setRenderTarget(z);this.r.render(this.szene,this.cam)}
  zeichne(s,c){const r=this.r;boden.an.value=this.spiegel?1:0;this.nr=(this.nr||0)+1;r.shadowMap.autoUpdate=false;const sp=this.spiegel&&(this.nr%2||this.nr<3);if(!sp||this.nr<3)r.shadowMap.needsUpdate=true;
    if(sp){this.vorSpiegel?.(true);const m=this.mc;c.updateMatrixWorld();const p=c.position,f=new THREE.Vector3(0,0,-1).applyQuaternion(c.quaternion);m.position.set(p.x,-p.y,p.z);m.up.set(0,1,0);m.lookAt(p.x+f.x,-p.y-f.y,p.z+f.z);m.projectionMatrix.copy(c.projectionMatrix);m.projectionMatrix.elements[9]*=-1;m.projectionMatrixInverse.copy(m.projectionMatrix).invert();m.updateMatrixWorld();
      this.schnitt.constant=0;boden.netz.forEach(b=>b.visible=false);boden.tex.value=null;r.setRenderTarget(this.sp);r.clear();r.render(s,m);this.vorSpiegel?.(false);boden.netz.forEach(b=>b.visible=true);this.schnitt.constant=1e4;boden.tex.value=this.sp.texture}
    r.setRenderTarget(this.rt);r.clear();r.render(s,c);
    this.u.aoK.value=this.kontakt?1:0;if(this.kontakt){const m=this.mAo.uniforms,e=c.projectionMatrix.elements;m.d.value=this.rt.depthTexture;m.px.value.set(1/this.rt.width,1/this.rt.height);m.pr.value.set(e[0],e[5],e[8],e[9]);m.nf.value.set(c.near,c.far);this.pass(this.mAo,this.ao);this.u.aoT.value=this.ao.texture}
    let t=this.rt;this.ab.forEach((z,i)=>{this.mAb.uniforms.t.value=t.texture;this.mAb.uniforms.px.value.set(.5/z.width,.5/z.height);this.mAb.uniforms.hell.value=i?0:1;this.pass(this.mAb,z);t=z});
    for(let i=3;i>=0;i--){const m=this.mAuf.uniforms;m.t.value=t.texture;m.b.value=this.ab[i].texture;m.px.value.set(1/t.width,1/t.height);this.pass(this.mAuf,this.auf[i]);t=this.auf[i]}
    const m=this.mSt.uniforms;m.t.value=this.ab[2].texture;m.s.value=.009;this.pass(this.mSt,this.st[0]);m.t.value=this.st[0].texture;m.s.value=.031;this.pass(this.mSt,this.st[1]);
    this.u.t.value=this.rt.texture;this.u.bl.value=this.auf[0].texture;this.u.st.value=this.st[1].texture;this.pass(this.mE,null)}
}

export const boden={tex:{value:null},gr:{value:new THREE.Vector2(1,1)},an:{value:1},netz:[]};
// Schnitt: alles zwischen Kamera und Mampfred wird löchrig, damit man ihn immer sieht
export const sicht={wo:{value:new THREE.Vector3()},r:{value:0}};
const SCHNITT='uniform vec3 siW;uniform float siR;void schnitt(vec3 v){if(siR<.01)return;vec3 p=-v;float t=dot(p,siW)/dot(siW,siW);if(t>.93)return;float d=length(p-siW*t)/siR;float a=max(smoothstep(1.,.55,d),smoothstep(1.3,.5,length(v)/siR));if(a<=0.)return;if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<a)discard;}';
// Der Stoff, aus dem die Welt gebacken ist
export function teigStoff(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,side:THREE.DoubleSide,shadowSide:THREE.FrontSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...rU,zeit:uhr,siW:sicht.wo,siR:sicht.r,sonne:teig.sonne,puls:teig.puls,bs:teig.bs,bt:teig.bt,wahn:teig.wahn});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aF,aA,aB;varying vec4 vF,vA;varying vec2 vB;varying vec3 vO;uniform vec4 bs[8];uniform float bt[8],zeit,wahn;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float w=0.;for(int i=0;i<8;i++){float a=zeit-bt[i];if(a<1.6){float d=max(0.,length(position-bs[i].xyz)-bs[i].w);w+=sin(a*21.-d*2.6)*exp(-a*3.4)*exp(-d*1.15/bs[i].w)*bs[i].w;}}transformed+=objectNormal*(w*(.055+.16*aB.x)+wahn*.085*sin(position.y*1.7+position.x*.9+zeit*9.));}\nvF=vec4(aF.rgb*aF.rgb,aF.a);vA=aA;vB=aB.xy;vO=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vF,vA;varying vec2 vB;varying vec3 vO;uniform float zeit,puls,bt[8];uniform vec4 bs[8];float na_;uniform vec3 sonne;float hoe;float nk;vec3 nG;'+RAUSCH+SCHNITT+`
    float KO(vec3 q){return n3(q*7.3)*.05+n3(q*19.)*.018;}
    vec3 bunt(float h){return h<.2?vec3(1.,.10,.28):h<.4?vec3(1.,.72,.06):h<.6?vec3(.12,.62,1.):h<.8?vec3(.35,.9,.25):vec3(1.,.95,.9);}
    vec3 beule(vec3 sp,vec3 n,float h){vec3 a=dFdx(sp),b=dFdy(sp),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}`)
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nschnitt(vViewPosition);')
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p=vO,c=vF.rgb;float weit=length(vViewPosition);float pg=length(fwidth(vO));nk=exp(-pg*22.);float g1=fbm(p*1.1),g2=n3(p*7.3),g3=n3(p*19.);
     float st=smoothstep(.44,.56,.5+.5*sin(p.y*4.6+(p.x+p.z)*3.4+g1*.8));c=mix(c,vec3(.95,.93,.9),st*vA.w);
     float po=smoothstep(.60,.80,g2*.6+g3*.4);c*=mix(.86+.28*g1,(.72+.6*g1)*(1.-.45*po*nk)*(.85+.3*g3),vA.y);
     {vec2 e=vec2(.022,0.);float g0=g2*.05+g3*.018;nG=vA.y*nk*(vec3(KO(p+e.xyy),KO(p+e.yxy),KO(p+e.yyx))-g0)/e.x;}hoe=vA.y*(g1*.10-po*.02*nk)+(1.-vA.y)*g1*.014;
     float poro=smoothstep(.55,.85,vA.y);if(poro>.01&&weit<30.){for(int i=0;i<2;i++){vec3 q=p*(5.5+float(i)*7.)+float(i)*3.7,ce=floor(q),h=h33(ce);float d=length(fract(q)-.5-(h-.5)*.45),ra=.16+.26*h.x;float lo=smoothstep(ra,ra*.45,d)*poro*exp(-pg*16.);c*=1.-.55*lo;hoe-=lo*(.035-float(i)*.016);}}
     hoe+=(n3(p*47.)-.5)*.006*mix(.35,1.,vA.y)*exp(-pg*70.);{float ti=n3(p*.55+4.);c*=mix(vec3(1.),mix(vec3(.80,.74,.70),vec3(1.12,1.10,1.06),ti),.55);}
     na_=0.;for(int i=0;i<8;i++){float a=zeit-bt[i];if(a<9.){float d=length(p-bs[i].xyz)/bs[i].w;na_=max(na_,smoothstep(1.32,1.02,d+(n3(vec3(p.xz*3.2,p.y*.7))-.5)*.35)*exp(-a*.32));}}c=mix(c,c*c*.55+c*.42,na_*.75);hoe+=na_*n3(vec3(p.xz*4.6,p.y*1.1+zeit*.25))*.035;
     float gl=0.;if(vA.z>.05&&weit<46.)for(int i=0;i<2;i++){vec3 q=p*2.7+float(i)*7.31,ce=floor(q),h=h33(ce+float(i)*11.);if(h.x>vA.z*.85)continue;vec3 a=normalize(h33(ce+5.)-.5),r=fract(q)-.5-(h.yzx-.5)*.4;float t=clamp(dot(r,a),-.22,.22),d=length(r-a*t);float k=smoothstep(.115,.085,d);c=mix(c,bunt(h.z),k);hoe+=k*.05*smoothstep(.115,.0,d);gl=max(gl,k);}
     diffuseColor.rgb*=c;`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(vA.x*(.8+.4*g2),.07,1.),.25,gl);roughnessFactor=mix(roughnessFactor,.07,na_*.92);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=beule(-vViewPosition,normal,hoe*2.2);{vec3 a=(viewMatrix*vec4(nG,0.)).xyz*2.4;normal=normalize(normal-(a-normal*dot(a,normal)));}')
   .replace('#include <emissivemap_fragment>',`float nv=max(dot(normalize(vViewPosition),normal),0.);float ges=max(0.,dot(normalize(vViewPosition),-sonne));
     totalEmissiveRadiance+=diffuseColor.rgb*vB.x*(.12+.55*pow(1.-nv,2.)+.7*pow(ges,3.))*(.8+.5*n3(p*2.2+zeit*.15));{vec3 q=p*24.,h=h33(floor(q));float fu=step(.955,h.x)*smoothstep(.42,.1,length(fract(q)-.5))*pow(.5+.5*sin(dot(normalize(vViewPosition),h-.5)*95.+h.y*40.),26.);totalEmissiveRadiance+=vec3(1.,.96,.9)*fu*2.6*exp(-weit*.075)*step(vA.x,.62)*step(.005,vB.x);}totalEmissiveRadiance+=c*c*vB.y*(3.2+puls*4.)*(.75+.5*n3(p*1.7+zeit*.6));`)
   .replace('#include <opaque_fragment>','outgoingLight*=mix(.26,1.06,vF.a);if(!gl_FrontFacing)outgoingLight=vF.rgb*vec3(.10,.07,.08)+.004;\n#include <opaque_fragment>')};return m}
export const teig={bs:{value:Array.from({length:8},()=>new THREE.Vector4(0,-99,0,1))},bt:{value:new Float32Array(8).fill(-99)},wahn:{value:0},sonne:{value:new THREE.Vector3(0,1,0)},puls:{value:0}};
// Das Meer: Schokolade, Milch, Säure. Spiegelt die Welt
export const meer={farbe:{value:new THREE.Color()},glow:{value:0},zaeh:{value:1},pu:{value:Array.from({length:6},()=>new THREE.Vector4(0,0,-1,0))}};
export function meerStoff(){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.16});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...rU,sT:boden.tex,sG:boden.gr,sA:boden.an,zeit:uhr,mF:meer.farbe,mG:meer.glow,mZ:meer.zaeh,pu:meer.pu});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D sT;uniform vec2 sG;uniform vec3 mF;uniform float sA,zeit,mG,mZ;uniform vec4 pu[6];vec2 wl;float wh;'+RAUSCH)
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 w=vW.xz;float t=zeit*mZ;vec2 wa=vec2(n3(vec3(w*.16,t*.22)),n3(vec3(w*.16+9.,t*.22)))*5.;float a=n3(vec3(w*.42+wa,t*.3)),b=n3(vec3(w*.42+wa+vec2(.35,0.),t*.3)),c=n3(vec3(w*.42+wa+vec2(0.,.35),t*.3));wl=vec2(b-a,c-a);wh=a;
     for(int i=0;i<6;i++){float al=zeit-pu[i].z;if(al<3.&&pu[i].w>0.){vec2 e=w-pu[i].xy;float l=length(e);wl+=e/(l+.01)*sin((l-al*3.)*5.)*exp(-abs(l-al*3.)*1.4)*(1.-al/3.)*.5*pu[i].w;}}
     diffuseColor.rgb=mF*(.7+.7*a);`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=mF*mG*(.4+2.2*smoothstep(.45,.8,wh));')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(-wl.x*.8,0.,-wl.y*.8,0.)).xyz);')
   .replace('#include <opaque_fragment>',`if(sA>.5){vec2 q=gl_FragCoord.xy/sG;q.y=1.-q.y;q+=wl*.09;float fr=pow(1.-clamp(dot(normalize(vViewPosition),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),0.,1.),4.);outgoingLight=mix(outgoingLight,min(texture2D(sT,q).rgb,vec3(6.)),clamp(.07+.62*fr,0.,.8));}
     #include <opaque_fragment>`)};return m}
