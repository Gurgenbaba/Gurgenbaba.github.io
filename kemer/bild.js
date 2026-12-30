// Bildaufbau: Szene mit Tiefe, Umgebungsschatten, Sonnenstrahlen, Tiefenunschärfe
import * as THREE from 'three';
import {licht} from './stoffe.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class SzenePass extends Pass{
  constructor(szene,kam,o={}){super();this.szene=szene;this.kam=kam;this.ao=o.ao!==false;this.strahlen=true;this.spiegel=o.spiegel!==false;this.unscharf=0;this.fokus=3;this.sonne=new THREE.Vector3(0,.3,-1);this.sonneF=new THREE.Color();this.kraft=1;
    this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:o.samples??4});this.rt.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
    this.art=new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedByteType,depthBuffer:false});
    const kopf=`varying vec2 v;uniform sampler2D tiefe;uniform mat4 pi;uniform vec2 gr;uniform float na,fe;
      float zt(vec2 u){float d=texture2D(tiefe,u).x;return na*fe/((fe-na)*d-fe);}
      vec3 ort(vec2 u){float d=texture2D(tiefe,u).x;vec4 p=pi*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}`;
    const u={tiefe:{value:this.rt.depthTexture},pi:{value:new THREE.Matrix4()},gr:{value:new THREE.Vector2()},na:{value:.1},fe:{value:900}};this.u=u;
    this.aoM=new THREE.ShaderMaterial({uniforms:{...u,brenn:{value:1}},depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:kopf+`uniform float brenn;
      void main(){vec2 v=(floor(v*gr)+.5)/gr;vec3 p=ort(v);if(p.z<-75.){gl_FragColor=vec4(1.);return;}
       vec2 e=1./gr;vec3 r=ort(v+vec2(e.x,0.)),l=ort(v-vec2(e.x,0.)),o=ort(v+vec2(0.,e.y)),w=ort(v-vec2(0.,e.y));
       vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(o.z-p.z)<abs(w.z-p.z)?o-p:p-w;vec3 n=normalize(cross(dx,dy));
       float R=.32+.03*-p.z;float ps=min(R*brenn/-p.z,.16);vec2 c=mod(gl_FragCoord.xy,4.);float dr=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
       float s=0.;for(int i=0;i<12;i++){float a=float(i)*2.3999+dr,k=sqrt((float(i)+.6)/12.);vec2 q=(floor((v+vec2(cos(a)*gr.y/gr.x,sin(a))*ps*k)*gr)+.5)/gr;vec3 d=ort(q)-p;float l2=dot(d,d);s+=max(0.,dot(d,n)-.012*-p.z*.3-.01)/(l2+.02*R)*smoothstep(R*R*3.,R*R*.5,l2);}
       float ao=max(0.,1.-s*R*.34);gl_FragColor=vec4(vec3(mix(ao,1.,smoothstep(30.,75.,-p.z))),1.);}`});
    this.mix=new THREE.ShaderMaterial({uniforms:{...u,bild:{value:this.rt.texture},schatten:{value:this.art.texture},aoAn:{value:1},sp:{value:new THREE.Vector2()},sk:{value:0},sf:{value:this.sonneF},dof:{value:0},fok:{value:3},spi:{value:1},pj:{value:new THREE.Matrix4()},vi:{value:new THREE.Matrix4()},nass:licht.nass,zeit:licht.zeit},depthTest:false,depthWrite:false,vertexShader:VS,fragmentShader:kopf+`uniform sampler2D bild,schatten;uniform float aoAn,sk,dof,fok;uniform vec2 sp;uniform vec3 sf;uniform mat4 pj,vi;uniform float spi,nass,zeit;
      float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      // Spiegelung für die zwei ebenen Flächen, die wir kennen: Terrassenboden (y=0) und Meer (y=-10)
      vec3 spiegeln(vec3 c){float d0=texture2D(tiefe,v).x;if(d0>.99999)return c;vec3 p=ort(v);vec3 w=(vi*vec4(p,1.)).xyz;bool bo=abs(w.y)<.007&&dot(w.xz,w.xz)<17.8,wa=abs(w.y+10.)<.3&&w.z<-56.;if(!bo&&!wa)return c;
       vec3 n=vec3(0.,1.,0.);if(wa){vec2 q=w.xz*vec2(.55,1.5);n.xz+=vec2(vn(q+zeit*vec2(.5,.3))-.5,vn(q*1.3-zeit*.4)-.5)*.11;}else{n.xz+=(vec2(vn(w.xz*9.),vn(w.xz*9.+7.))-.5)*.012;if(nass>.02){for(int i=0;i<3;i++){vec2 g=w.xz*(1.6+float(i)*.7)+float(i)*3.7,ce=floor(g);float ph=fract(zeit*.9+hh(ce+float(i)));vec2 e=fract(g)-.5-(vec2(hh(ce+1.),hh(ce+2.))-.5)*.5;float l=length(e);n.xz+=normalize(e+1e-4)*sin((l-ph*.45)*60.)*smoothstep(.09,.0,abs(l-ph*.45))*(1.-ph)*.10*nass;}}}
       vec3 up=normalize((transpose(mat3(vi))*normalize(n))),e=normalize(p),r=reflect(e,up);float t=wa?1.5:.06,g=wa?1.24:1.27;float dr=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));t*=1.+(bo?.3:1.)*dr*(g-1.);vec3 s=c;float tr=0.;vec2 u=v;
       for(int i=0;i<30;i++){vec3 q=p+r*t;vec4 h=pj*vec4(q,1.);if(h.w<.05)break;vec2 a=h.xy/h.w*.5+.5;if(a.x<.0||a.x>1.||a.y<0.||a.y>1.)break;u=a;float z=zt(a),df=z-q.z;if(df>.0&&df<.12+t*(g-1.)*1.7){vec3 lo=p+r*(t/g),ho=q;for(int k=0;k<4;k++){vec3 m=(lo+ho)*.5;vec4 mh=pj*vec4(m,1.);vec2 ma=mh.xy/mh.w*.5+.5;if(zt(ma)>m.z){ho=m;u=ma;}else lo=m;}s=texture2D(bild,u).rgb;tr=1.;break;}t*=g;}
       if(tr<.5&&bo){if(texture2D(tiefe,u).x>.99999){s=texture2D(bild,u).rgb;tr=.8;}}
       float f=pow(1.-clamp(dot(-e,up),0.,1.),4.);vec2 ra=smoothstep(vec2(0.),vec2(.07),u)*smoothstep(vec2(1.),vec2(.93),u);float k=wa?.18+.6*f:mix(.10+.75*f,.34+.66*f,nass);return mix(c,min(s,vec3(5.)),clamp(k,0.,.9)*tr*ra.x*ra.y);}
      float coc(vec2 u){return smoothstep(fok+1.2,fok+16.,-zt(u))*dof;}
      void main(){vec3 c=texture2D(bild,v).rgb;
       if(dof>.01){float k=coc(v);vec3 s=c;float g=1.;for(int i=0;i<22;i++){float a=float(i)*2.3999,r=sqrt((float(i)+.5)/22.);vec2 q=v+vec2(cos(a)*gr.y/gr.x,sin(a))*r*k*.0085;float w=step(.02,coc(q))*(k>.02?1.:0.);s+=min(texture2D(bild,q).rgb,vec3(6.))*w;g+=w;}c=s/g;}
       if(spi>.5)c=spiegeln(c);
       if(aoAn>.5){vec2 e=2./gr;float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(schatten,v+(vec2(i,j)-1.5)*e).r;a/=16.;c*=mix(vec3(.30,.20,.27),vec3(1.),a);}
       if(sk>.01){vec2 d=(sp-v)/18.;vec2 q=v+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float s=0.,w=1.;for(int i=0;i<18;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)s+=step(.99999,texture2D(tiefe,q).x)*w;w*=.94;q+=d;}
        float n=length((v-sp)*vec2(gr.x/gr.y,1.));c+=sf*s/18.*sk*exp(-n*1.9);}
       gl_FragColor=vec4(c,1.);}`});
    this.q=new FullScreenQuad(this.mix)}
  setSize(w,h){this.rt.setSize(w,h);this.art.setSize(Math.max(2,w>>1),Math.max(2,h>>1));this.u.gr.value.set(w,h)}
  render(r,ziel){const k=this.kam;r.setRenderTarget(this.rt);r.clear();r.render(this.szene,k);this.u.pi.value.copy(k.projectionMatrixInverse);this.u.na.value=k.near;this.u.fe.value=k.far;
    if(this.ao){this.aoM.uniforms.brenn.value=k.projectionMatrix.elements[5]*.5;this.q.material=this.aoM;r.setRenderTarget(this.art);this.q.render(r)}
    const m=this.mix.uniforms;m.aoAn.value=this.ao?1:0;m.spi.value=this.spiegel?1:0;m.pj.value.copy(k.projectionMatrix);m.vi.value.copy(k.matrixWorld);m.dof.value=this.unscharf;m.fok.value=this.fokus;const p=this.sonne.clone().multiplyScalar(300).add(k.position).project(k),vor=this.sonne.dot(k.getWorldDirection(new THREE.Vector3()));m.sp.value.set(p.x*.5+.5,p.y*.5+.5);m.sk.value=this.strahlen&&vor>.1?this.kraft*Math.min(1,(vor-.1)*2.2):0;
    this.q.material=this.mix;r.setRenderTarget(this.renderToScreen?null:ziel);this.q.render(r)}
}
