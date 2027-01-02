// Bildkette: HDR mit Kantenglättung, Leuchten, Miniatur-Unschärfe oben und unten, Farbstimmung
import * as THREE from 'three';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Bild{
 constructor(r){this.r=r;this.sz=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
  this.q=new THREE.Mesh(g);this.q.frustumCulled=false;this.sz.add(this.q);
  const o={type:THREE.HalfFloatType};this.rt=new THREE.WebGLRenderTarget(4,4,{...o,samples:4});this.rt.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);this.ao=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}));this.mitAo=true;this.ab=[0,1,2,3].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.auf=[0,1,2].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));this.h=[0,1,2].map(()=>new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}));
  const M=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
  this.mAb=M({t:{value:null},px:{value:new THREE.Vector2()},hell:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float hell;vec3 h(vec2 u){vec3 c=texture2D(t,u).rgb;return any(isnan(c))||any(isinf(c))?vec3(0.):clamp(c,0.,12.);}void main(){vec3 c=h(v)*.2+(h(v+px*vec2(1.,1.))+h(v+px*vec2(-1.,1.))+h(v+px*vec2(1.,-1.))+h(v-px))*.2;if(hell>.5)c*=smoothstep(1.,2.2,max(c.r,max(c.g,c.b)));gl_FragColor=vec4(c,1.);}`);
  this.mAo=M({t:{value:null},pi:{value:new THREE.Matrix4()},pj:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},r:{value:.55}},`uniform highp sampler2D t;uniform mat4 pi,pj;uniform vec2 px;uniform float r;
   vec3 P(vec2 u){float d=texture2D(t,u).r;vec4 q=pi*vec4(vec3(u,d)*2.-1.,1.);return q.xyz/q.w;}
   void main(){float d0=texture2D(t,v).r;if(d0>.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(v);vec3 a=P(v+vec2(px.x,0.))-p,a2=p-P(v-vec2(px.x,0.)),b=P(v+vec2(0.,px.y))-p,b2=p-P(v-vec2(0.,px.y));vec3 n=cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2);n/=max(length(n),1e-9);
   vec2 g=mod(gl_FragCoord.xy,4.);float w0=fract((g.x+g.y*4.)*.38197)*6.2832,s=0.;vec2 rs=vec2(pj[0][0],pj[1][1])*r*.5/-p.z;for(int i=0;i<11;i++){float k=(float(i)+.5)/11.,w=w0+float(i)*2.39996;vec3 q=P(v+vec2(cos(w),sin(w))*rs*sqrt(k))-p;float l=length(q);s+=max(0.,dot(n,q)/max(l,.001)-.12)*smoothstep(r*1.25,r*.3,l);}
   gl_FragColor=vec4(vec3(clamp(1.-s*2.1/11.,0.,1.)),1.);}`);
  this.mAoW=M({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){float s=0.;for(int x=0;x<4;x++)for(int y=0;y<4;y++)s+=texture2D(t,v+(vec2(x,y)-1.5)*px).r;gl_FragColor=vec4(vec3(s/16.),1.);}`);
  this.mAuf=M({t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},m:{value:.6}},`uniform sampler2D t,b;uniform vec2 px;uniform float m;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=texture2D(t,v+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y)));gl_FragColor=vec4(mix(texture2D(b,v).rgb,c/16.,m),1.);}`);
  this.u={t:{value:null},ao:{value:null},aoK:{value:0},w1:{value:null},w2:{value:null},bl:{value:null},gr:{value:new THREE.Vector2()},zeit:{value:0},mitte:{value:new THREE.Vector2(.5,.5)},spanne:{value:.42},tilt:{value:1},hell:{value:1},blitz:{value:0},rausch:{value:0},tief:{value:new THREE.Color(1,1,1)},hoch:{value:new THREE.Color(1,1,1)},welle:{value:new THREE.Vector4(.5,.5,9,0)}};
  this.mE=M(this.u,`uniform sampler2D t,w1,w2,bl,ao;uniform float aoK;uniform vec2 gr,mitte;uniform float zeit,spanne,tilt,hell,blitz,rausch;uniform vec3 tief,hoch;uniform vec4 welle;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 u=v,d=(v-welle.xy)*vec2(gr.x/gr.y,1.);float l=length(d);u-=d/max(l,.001)*welle.w*.02*smoothstep(.09,0.,abs(l-welle.z));if(rausch>.01)u+=vec2(sin(v.y*13.+zeit*3.),cos(v.x*11.+zeit*2.6))*.0035*rausch;
    vec3 c=texture2D(t,u).rgb;if(any(isnan(c)))c=vec3(0.);c=clamp(c,0.,20.);vec2 e=1./gr;vec3 a=(min(texture2D(t,u+vec2(e.x,0.)).rgb,20.)+min(texture2D(t,u-vec2(e.x,0.)).rgb,20.)+min(texture2D(t,u+vec2(0.,e.y)).rgb,20.)+min(texture2D(t,u-vec2(0.,e.y)).rgb,20.))*.25;c=max(c+(c-a)*.4,c*.4);
    if(aoK>.01){float o=mix(1.,texture2D(ao,u).r,aoK*smoothstep(3.,1.,max(c.r,max(c.g,c.b))));c*=mix(vec3(o),pow(vec3(max(o,.001)),vec3(.82,1.,1.12)),.6);}
    float k=smoothstep(spanne,spanne+.34,abs(v.y-mitte.y))*tilt;c=mix(c,texture2D(w1,u).rgb,smoothstep(0.,.5,k));c=mix(c,texture2D(w2,u).rgb,smoothstep(.35,1.,k));
    c+=texture2D(bl,u).rgb*.5;c=c*hell+blitz;
    if(rausch>.01){float q=zeit*1.6+v.x*2.;vec3 r=c*(vec3(1.)+.45*vec3(sin(q),sin(q+2.1),sin(q+4.2)));c=mix(c,r,rausch);}
    float y=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(y),c,1.24);c*=mix(tief,hoch,smoothstep(0.,.6,y));c=aces(max(c,0.)*.86);c=pow(c,vec3(1./2.2));
    vec2 m=v-.5;c*=1.-.34*pow(length(m)*1.35,2.8);c+=(h(v*gr+fract(zeit)*71.)-.5)*.018;gl_FragColor=vec4(c,1.);}`);this.tief=true}
 groesse(w,h){w=Math.max(8,w|0);h=Math.max(8,h|0);this.w=w;this.hh=h;this.rt.setSize(w,h);this.u.gr.value.set(w,h);this.ao.forEach(t=>t.setSize(w>>1,h>>1));let a=w,b=h;this.ab.forEach((t,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b);this.auf[i]?.setSize(a,b);this.h[i]?.setSize(Math.max(2,a>>1),Math.max(2,b>>1))})}
 p(m,z){this.q.material=m;this.r.setRenderTarget(z);this.r.render(this.sz,this.cam)}
 mal(szene,cam){const r=this.r;r.setRenderTarget(this.rt);r.clear();r.render(szene,cam);const auto=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;
  let q=this.rt;const ab=(q,z,hell)=>{this.mAb.uniforms.t.value=q.texture;this.mAb.uniforms.px.value.set(.75/q.width,.75/q.height);this.mAb.uniforms.hell.value=hell;this.p(this.mAb,z)};
  for(const z of this.ab){ab(q,z,0);q=z}
  const auf=(t,b,z,m)=>{const u=this.mAuf.uniforms;u.t.value=t.texture;u.b.value=b.texture;u.px.value.set(1/t.width,1/t.height);u.m.value=m;this.p(this.mAuf,z)};
  auf(this.ab[2],this.ab[1],this.auf[1],.75);auf(this.auf[1],this.ab[0],this.auf[0],.55);
  ab(this.ab[0],this.h[0],1);ab(this.h[0],this.h[1],0);ab(this.h[1],this.h[2],0);auf(this.h[2],this.h[1],this.auf[2],.6);auf(this.auf[2],this.h[0],this.ab[1],.6);
  if(this.mitAo){const a=this.mAo.uniforms;a.t.value=this.rt.depthTexture;a.pi.value.copy(cam.projectionMatrixInverse);a.pj.value.copy(cam.projectionMatrix);a.px.value.set(1/this.rt.width,1/this.rt.height);this.p(this.mAo,this.ao[0]);this.mAoW.uniforms.t.value=this.ao[0].texture;this.mAoW.uniforms.px.value.set(1/this.ao[0].width,1/this.ao[0].height);this.p(this.mAoW,this.ao[1])}
  const u=this.u;u.ao.value=this.ao[1].texture;u.aoK.value=this.mitAo?1:0;u.t.value=this.rt.texture;u.w1.value=this.auf[0].texture;u.w2.value=this.auf[1].texture;u.bl.value=this.ab[1].texture;this.p(this.mE,null);r.shadowMap.autoUpdate=auto}
}
