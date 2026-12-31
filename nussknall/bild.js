// Bildkette: HDR, Leuchten mit Breitwand-Streifen, Farbstimmung, Korn. Dazu der Spiegel für nassen Boden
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
    const o={type:THREE.HalfFloatType};this.rt=new THREE.WebGLRenderTarget(4,4,{...o,samples:4});this.sp=new THREE.WebGLRenderTarget(4,4,o);
    this.ab=[0,1,2,3,4].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.auf=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.st=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));
    const M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
    this.mAb=M({t:{value:null},px:{value:new THREE.Vector2()},hell:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float hell;vec3 hol(vec2 u){vec3 c=texture2D(t,u).rgb;return any(isnan(c))||any(isinf(c))?vec3(0.):clamp(c,0.,14.);}void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=hol(v+(vec2(i%2,i/2)*2.-1.)*px);c*=.25;if(hell>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.6,l);}gl_FragColor=vec4(c,1.);}`);
    this.mAuf=M({t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,v+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)));gl_FragColor=vec4(c/16.*.85+texture2D(b,v).rgb,1.);}`);
    this.mSt=M({t:{value:null},s:{value:.01}},`uniform sampler2D t;uniform float s;void main(){vec3 c=vec3(0.);float g=0.;for(int i=-8;i<=8;i++){float w=exp(-abs(float(i))*.28);c+=texture2D(t,v+vec2(float(i)*s,0.)).rgb*w;g+=w;}gl_FragColor=vec4(c/g,1.);}`);
    const U=this.u={t:{value:null},bl:{value:null},st:{value:null},zeit:uhr,gr:{value:new THREE.Vector2()},hell:{value:1},blitz:{value:0},tief:{value:new THREE.Color(.5,.6,.7)},hoch:{value:new THREE.Color(1,.9,.8)},sog:{value:0},ww:{value:new THREE.Vector4(.5,.5,9,0)},rausch:{value:0},noir:{value:0},hart:{value:0},streif:{value:new THREE.Color(1,.5,.4)}};
    this.mE=M(U,`uniform sampler2D t,bl,st;uniform float zeit,hell,blitz,sog,rausch,noir,hart;uniform vec2 gr;uniform vec3 tief,hoch,streif;uniform vec4 ww;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 u=v,m=v-.5;float as=gr.x/gr.y;vec2 d=(v-ww.xy)*vec2(as,1.);float l=length(d);u-=d/max(l,.001)/vec2(as,1.)*ww.w*.05*smoothstep(.12,0.,abs(l-ww.z));
       if(rausch>.01)u+=vec2(sin(v.y*14.+zeit*3.),cos(v.x*11.+zeit*2.4))*.007*rausch;
       vec2 k=m*(.0016+.011*sog+.006*rausch)*dot(m,m)*6.;vec3 c;c.r=texture2D(t,u+k).r;c.g=texture2D(t,u).g;c.b=texture2D(t,u-k).b;if(any(isnan(c)))c=vec3(0.);c=clamp(c,0.,40.);{vec2 e=1./gr;vec3 a=(min(texture2D(t,u+vec2(e.x,0.)).rgb,40.)+min(texture2D(t,u-vec2(e.x,0.)).rgb,40.)+min(texture2D(t,u+vec2(0.,e.y)).rgb,40.)+min(texture2D(t,u-vec2(0.,e.y)).rgb,40.))*.25;c=max(c+(c-a)*.45/(1.+dot(a,vec3(.33))*2.),c*.4);}
       if(sog>.01){float g=1.;for(int i=1;i<9;i++){vec2 q=u-m*float(i)*.013*sog*smoothstep(.1,.6,length(m));c+=min(texture2D(t,q).rgb,vec3(40.));g++;}c/=g;}
       c+=texture2D(bl,u).rgb*.13+texture2D(st,u).rgb*streif*.10;c*=hell;c+=blitz;
       if(rausch>.01){float a=zeit*.9;vec3 r=c*mat3(.6+.4*cos(a),.3-.3*sin(a),.3+.2*sin(a),.3+.2*sin(a),.6+.4*cos(a),.3-.3*sin(a),.3-.3*sin(a),.3+.2*sin(a),.6+.4*cos(a));c=mix(c,max(r,0.),rausch);}
       float y=dot(c,vec3(.2126,.7152,.0722));if(noir>.01){float ro=smoothstep(.45,.75,(c.r-c.g)/(c.r+.02))*smoothstep(.02,.10,c.r);vec3 sw=vec3(pow(y*1.7,1.25));c=mix(c,mix(sw,vec3(c.r*1.5,c.g*.25,c.b*.15),ro),noir);y=dot(c,vec3(.2126,.7152,.0722));}c=mix(c,vec3(y),.16);c*=mix(tief,hoch,smoothstep(.0,.55,y/(y+.4)));
       c=aces(c*1.12);c=pow(c,vec3(1./2.2));c=mix(c,smoothstep(-.02,1.,c),.38);if(hart>.01){float k=smoothstep(.34,.40,dot(c,vec3(.33)));c=mix(c,mix(vec3(.93,.9,.84),vec3(.05,.01,.01),k),hart);}
       c*=1.-.62*pow(length(m*vec2(1.,.92))*1.32,2.6);c+=(h(v*gr+fract(zeit)*91.)-.5)*.045*clamp(1.1-y,.12,1.1);gl_FragColor=vec4(c,1.);}`);
    this.mc=new THREE.PerspectiveCamera();this.schnitt=new THREE.Plane(new THREE.Vector3(0,1,0),1e4);r.clippingPlanes=[this.schnitt];this.spiegel=true;this.blute=true}
  groesse(w,h){this.rt.setSize(w,h);this.u.gr.value.set(w,h);this.sp.setSize(Math.max(2,w*.42|0),Math.max(2,h*.42|0));let a=w,b=h;this.ab.forEach((t,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b);this.auf[i]?.setSize(a,b)});this.st.forEach(t=>t.setSize(Math.max(2,w>>3),Math.max(2,h>>2)));boden.gr.value.set(w,h)}
  // Was unter der Werkstatt liegt, wird nicht gerechnet
  rand(b,u){const t=this.rt,y=Math.max(0,(t.height*u|0)-4);t.scissor.set(0,y,Math.min(t.width,Math.ceil(t.width*b)+4),t.height-y);t.scissorTest=b<1||u>0}
  pass(m,z){this.q.material=m;this.r.setRenderTarget(z);this.r.render(this.szene,this.cam)}
  zeichne(s,c){const r=this.r;boden.an.value=this.spiegel?1:0;this.nr=(this.nr||0)+1;r.shadowMap.autoUpdate=false;const sp=this.spiegel&&(this.nr%2||this.nr<3);if(!sp||this.nr<3)r.shadowMap.needsUpdate=true;
    if(sp){this.vorSpiegel?.(true);const m=this.mc;c.updateMatrixWorld();const p=c.position,f=new THREE.Vector3(0,0,-1).applyQuaternion(c.quaternion);m.position.set(p.x,-p.y,p.z);m.up.set(0,1,0);m.lookAt(p.x+f.x,-p.y-f.y,p.z+f.z);m.projectionMatrix.copy(c.projectionMatrix);m.projectionMatrix.elements[9]*=-1;m.projectionMatrixInverse.copy(m.projectionMatrix).invert();m.updateMatrixWorld();
      this.schnitt.constant=0;boden.netz.forEach(b=>b.visible=false);boden.tex.value=null;r.setRenderTarget(this.sp);r.clear();r.render(s,m);this.vorSpiegel?.(false);boden.netz.forEach(b=>b.visible=true);this.schnitt.constant=1e4;boden.tex.value=this.sp.texture}
    r.setRenderTarget(this.rt);r.clear();r.render(s,c);
    let t=this.rt;this.ab.forEach((z,i)=>{this.mAb.uniforms.t.value=t.texture;this.mAb.uniforms.px.value.set(.5/z.width,.5/z.height);this.mAb.uniforms.hell.value=i?0:1;this.pass(this.mAb,z);t=z});
    for(let i=3;i>=0;i--){const m=this.mAuf.uniforms;m.t.value=t.texture;m.b.value=this.ab[i].texture;m.px.value.set(1/t.width,1/t.height);this.pass(this.mAuf,this.auf[i]);t=this.auf[i]}
    const m=this.mSt.uniforms;m.t.value=this.ab[2].texture;m.s.value=.009;this.pass(this.mSt,this.st[0]);m.t.value=this.st[0].texture;m.s.value=.031;this.pass(this.mSt,this.st[1]);
    this.u.t.value=this.rt.texture;this.u.bl.value=this.auf[0].texture;this.u.st.value=this.st[1].texture;this.pass(this.mE,null)}
}
// Nasser Boden: Pfützen aus Rauschen, darin das gespiegelte Bild
export const boden={lava:{value:0},tex:{value:null},gr:{value:new THREE.Vector2(1,1)},an:{value:1},nass:{value:.8},regen:{value:0},netz:[]};
export function bodenStoff(o){const m=new THREE.MeshStandardMaterial(o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...rU,lava:boden.lava,sT:boden.tex,sG:boden.gr,sA:boden.an,nass:boden.nass,regen:boden.regen,zeit:uhr});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D sT;uniform vec2 sG;uniform float sA,nass,regen,zeit,lava;float lvG;float pf;vec2 wl;'+RAUSCH)
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 bp=vec3(vW.xz,0.);float g1=fbm(bp*1.7),g2=n3(bp*26.),g3=fbm(bp*.33+9.);pf=smoothstep(.62-nass*.34,.70-nass*.30,g3+g1*.16)*step(.01,nass);
     diffuseColor.rgb*=(.45+.75*g1+.35*(g2-.5))*(1.-.6*pf);float ri=abs(fbm(bp*.8+3.)-.47);diffuseColor.rgb*=mix(.3,1.,smoothstep(.0,.012,ri));lvG=lava*(smoothstep(.022,.0,ri)*3.5+smoothstep(.12,0.,ri)*.35)*(.6+.8*n3(vec3(vW.xz,zeit*.6)));
     wl=(vec2(n3(vec3(vW.xz*5.,zeit*1.4)),n3(vec3(vW.zx*5.,zeit*1.4+4.)))-.5)*.02*pf+(vec2(g2,n3(bp*31.))-.5)*.05*(1.-pf);
     if(regen>.05)for(int i=0;i<2;i++){vec2 g=vW.xz*(1.7+float(i)),ce=floor(g);vec3 hh=h33(vec3(ce,float(i)));float ph=fract(zeit*1.1+hh.x);vec2 e=fract(g)-.5-(hh.yz-.5)*.5;float l=length(e);wl+=e/(l+.01)*sin((l-ph*.45)*55.)*smoothstep(.09,0.,abs(l-ph*.45))*(1.-ph)*.05*regen;}`)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(2.4,.42,.05)*lvG;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor*(.75+.4*g2),.07,pf);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(wl.x*3.+(g1-.5)*.35*(1.-pf),0.,wl.y*3.+(g2-.5)*.3*(1.-pf),0.)).xyz);')
   .replace('#include <opaque_fragment>',`if(sA>.5){vec2 q=gl_FragCoord.xy/sG;q.y=1.-q.y;q+=wl*1.4;float fr=pow(1.-clamp(dot(normalize(vViewPosition),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),0.,1.),3.);vec3 sc=min(texture2D(sT,q).rgb,vec3(8.));if(pf<.9)sc=(sc+texture2D(sT,q+vec2(0.,.012)).rgb+texture2D(sT,q-vec2(0.,.012)).rgb)/3.;outgoingLight=mix(outgoingLight,sc,clamp((.25+.7*fr)*mix(.22*nass,1.,pf),0.,.92));}
     #include <opaque_fragment>`)};return m}
