// Bildaufbau: Szene mit Tiefe, Umgebungsschatten, Sonnenstrahlen, Tiefenunschärfe
import * as THREE from 'three';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class SzenePass extends Pass{
  constructor(szene,kam,o={}){super();this.szene=szene;this.kam=kam;this.ao=o.ao!==false;this.strahlen=true;this.unscharf=0;this.fokus=3;this.sonne=new THREE.Vector3(0,.3,-1);this.sonneF=new THREE.Color();this.kraft=1;
    this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:o.samples??4});this.rt.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
    this.art=new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedByteType,depthBuffer:false});
    const kopf=`varying vec2 v;uniform sampler2D tiefe;uniform mat4 pi;uniform vec2 gr;uniform float na,fe;
      float zt(vec2 u){float d=texture2D(tiefe,u).x;return na*fe/((fe-na)*d-fe);}
      vec3 ort(vec2 u){float d=texture2D(tiefe,u).x;vec4 p=pi*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}`;
    const u={tiefe:{value:this.rt.depthTexture},pi:{value:new THREE.Matrix4()},gr:{value:new THREE.Vector2()},na:{value:.1},fe:{value:900}};this.u=u;
    this.aoM=new THREE.ShaderMaterial({uniforms:{...u,brenn:{value:1}},depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:kopf+`uniform float brenn;
      void main(){vec3 p=ort(v);if(p.z<-75.){gl_FragColor=vec4(1.);return;}
       vec2 e=1./gr;vec3 r=ort(v+vec2(e.x,0.)),l=ort(v-vec2(e.x,0.)),o=ort(v+vec2(0.,e.y)),w=ort(v-vec2(0.,e.y));
       vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(o.z-p.z)<abs(w.z-p.z)?o-p:p-w;vec3 n=normalize(cross(dx,dy));
       float R=.32+.03*-p.z;float ps=min(R*brenn/-p.z,.16);vec2 c=mod(gl_FragCoord.xy,4.);float dr=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
       float s=0.;for(int i=0;i<12;i++){float a=float(i)*2.3999+dr,k=sqrt((float(i)+.6)/12.);vec2 q=v+vec2(cos(a)*gr.y/gr.x,sin(a))*ps*k;vec3 d=ort(q)-p;float l2=dot(d,d);s+=max(0.,dot(d,n)-.012*-p.z*.3-.01)/(l2+.02*R)*smoothstep(R*R*3.,R*R*.5,l2);}
       float ao=max(0.,1.-s*R*.34);gl_FragColor=vec4(vec3(mix(ao,1.,smoothstep(30.,75.,-p.z))),1.);}`});
    this.mix=new THREE.ShaderMaterial({uniforms:{...u,bild:{value:this.rt.texture},schatten:{value:this.art.texture},aoAn:{value:1},sp:{value:new THREE.Vector2()},sk:{value:0},sf:{value:this.sonneF},dof:{value:0},fok:{value:3}},depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:kopf+`uniform sampler2D bild,schatten;uniform float aoAn,sk,dof,fok;uniform vec2 sp;uniform vec3 sf;
      float coc(vec2 u){return smoothstep(fok+1.2,fok+16.,-zt(u))*dof;}
      void main(){vec3 c=texture2D(bild,v).rgb;
       if(dof>.01){float k=coc(v);vec3 s=c;float g=1.;for(int i=0;i<22;i++){float a=float(i)*2.3999,r=sqrt((float(i)+.5)/22.);vec2 q=v+vec2(cos(a)*gr.y/gr.x,sin(a))*r*k*.0085;float w=step(.02,coc(q))*(k>.02?1.:0.);s+=min(texture2D(bild,q).rgb,vec3(6.))*w;g+=w;}c=s/g;}
       if(aoAn>.5){vec2 e=2./gr;float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(schatten,v+(vec2(i,j)-1.5)*e).r;a/=16.;c*=mix(vec3(.30,.20,.27),vec3(1.),a);}
       if(sk>.01){vec2 d=(sp-v)/18.;vec2 q=v+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float s=0.,w=1.;for(int i=0;i<18;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=step(.99999,texture2D(tiefe,q).x)*w;w*=.94;q+=d;}
        float n=length((v-sp)*vec2(gr.x/gr.y,1.));c+=sf*s/18.*sk*exp(-n*1.9);}
       gl_FragColor=vec4(c,1.);}`});
    this.q=new FullScreenQuad(this.mix)}
  setSize(w,h){this.rt.setSize(w,h);this.art.setSize(Math.max(2,w>>1),Math.max(2,h>>1));this.u.gr.value.set(w,h)}
  render(r,ziel){const k=this.kam;r.setRenderTarget(this.rt);r.clear();r.render(this.szene,k);this.u.pi.value.copy(k.projectionMatrixInverse);this.u.na.value=k.near;this.u.fe.value=k.far;
    if(this.ao){this.aoM.uniforms.brenn.value=k.projectionMatrix.elements[5]*.5;this.q.material=this.aoM;r.setRenderTarget(this.art);this.q.render(r)}
    const m=this.mix.uniforms;m.aoAn.value=this.ao?1:0;m.dof.value=this.unscharf;m.fok.value=this.fokus;const p=this.sonne.clone().multiplyScalar(300).add(k.position).project(k),vor=this.sonne.dot(k.getWorldDirection(new THREE.Vector3()));m.sp.value.set(p.x*.5+.5,p.y*.5+.5);m.sk.value=this.strahlen&&vor>.1?this.kraft*Math.min(1,(vor-.1)*2.2):0;
    this.q.material=this.mix;r.setRenderTarget(this.renderToScreen?null:ziel);this.q.render(r)}
}
