// Bilddurchgang direkt nach dem Zeichnen: Schatten in Ecken, Kontaktschatten zur Sonne und Spiegelungen auf nassem Boden.
// Alles aus dem Tiefenbild gerechnet. Filtert nebenbei kaputte Bildpunkte heraus, sonst verteilt sie der Leuchteffekt
import * as T from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const TIEFE = `uniform sampler2D tTiefe;uniform vec4 uP;uniform vec2 uNF;varying vec2 v;
float roh(vec2 u){return textureLod(tTiefe,u,0.).r;}
float tiefe(vec2 u){float z=roh(u);return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
vec3 ort(vec2 u,float d){return vec3((u*2.-1.)*uP.xy*d,-d);}
vec3 ort(vec2 u){return ort(u,tiefe(u));}
vec2 bild(vec3 p){return p.xy/(-p.z*uP.xy)*.5+.5;}
float streu(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
export class Licht extends Pass {
  constructor(c, sonne) {
    super(); this.cam = c; this.sonne = sonne; this.stufe = 2; const u = { tTiefe: { value: null }, uP: { value: new T.Vector4() }, uNF: { value: new T.Vector2() }, uSo: { value: new T.Vector3() }, uN: { value: 12 } };
    this.ao = new T.WebGLRenderTarget(4, 4, { depthBuffer: false, type: T.UnsignedByteType });
    // Halbe Auflösung: R Ecken, G Sonne, BA Tiefe für das Glätten
    this.a = new FullScreenQuad(new T.ShaderMaterial({ uniforms: u, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: TIEFE + `uniform vec3 uSo;uniform float uN;
void main(){float d=tiefe(v);if(d>140.){gl_FragColor=vec4(1.);return;}vec3 p=ort(v,d);vec2 e=uP.zw*2.;
vec3 a=ort(v+vec2(e.x,0.))-p,b=p-ort(v-vec2(e.x,0.)),g=ort(v+vec2(0.,e.y))-p,h=p-ort(v-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(g.z)<abs(h.z)?g:h));
float s=streu(gl_FragCoord.xy),o=0.,w=0.,R=mix(1.1,2.6,smoothstep(10.,60.,d));for(float i=0.;i<uN;i++){float q=(i+s)/uN,t=(i+s)*2.399963+s*6.283,r=R*q*(.25+.75*q);vec2 k=vec2(cos(t),sin(t))*r/(d*uP.xy)*.5;k=sign(k)*max(abs(k),uP.zw*1.5);vec2 c=v+k;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)continue;vec3 l=ort(c)-p;float m=length(l);o+=max(0.,dot(l/m,n)-.12)*smoothstep(R*1.6,R*.35,m);w+=1.;}
float ao=clamp(1.-o/max(w,1.)*2.6,0.,1.);
float ks=0.;if(d<55.&&dot(n,uSo)>.02){float L=mix(.45,1.5,smoothstep(4.,40.,d));for(float i=0.;i<9.;i++){vec3 q=p+n*.02*d*.12+uSo*L*(i+.3+s)/9.;vec2 c=bild(q);if(c.x<0.||c.y<0.||c.x>1.||c.y>1.)break;float z=-q.z-tiefe(c);if(z>.025+d*.0016&&z<.55){ks=1.-i/11.;break;}}}
float f=min(d/140.,.999)*255.;gl_FragColor=vec4(ao,1.-ks,floor(f)/255.,fract(f));}` }));
    this.b = new FullScreenQuad(new T.ShaderMaterial({ uniforms: { ...u, tBild: { value: null }, tAo: { value: this.ao.texture }, uAn: { value: 1 }, uSp: { value: 1 }, uAh: { value: new T.Vector2() }, uOb: { value: new T.Vector3(0, 1, 0) }, uT: { value: 0 } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: TIEFE + `uniform sampler2D tBild,tAo;uniform float uAn,uSp,uT;uniform vec2 uAh;uniform vec3 uOb;
bool gut(vec3 c){return c.r>=0.&&c.g>=0.&&c.b>=0.&&c.r<6e4&&c.g<6e4&&c.b<6e4;}
vec3 hol(vec2 u){vec3 c=textureLod(tBild,u,0.).rgb;return gut(c)?min(c,vec3(60.)):vec3(0.);}
void main(){vec4 f=texture2D(tBild,v);vec3 c=f.rgb;if(!gut(c)){vec3 s=vec3(0.);float n=0.;for(int i=0;i<8;i++){float a=float(i)*.785;vec3 q=texture2D(tBild,v+vec2(cos(a),sin(a))*uP.zw*2.5).rgb;if(gut(q)){s+=q;n+=1.;}}c=n>0.?s/n:vec3(0.);}c=min(c,vec3(60.));
if(uAn>.5){float d=tiefe(v);
// Spiegelung: nur wo der Boden als nass markiert ist
float na=clamp(1.-f.a,0.,1.)*uSp;if(na>.03&&d<110.){vec3 p=ort(v,d),e=normalize(p);float s=streu(gl_FragCoord.xy);vec3 n=normalize(uOb+vec3(sin(v.y*900./d+uT*3.)*.006,0.,0.));vec3 r=reflect(e,n);float L=.25+d*.012,q=L*(.75+s*.5);vec3 t=vec3(0.);float ok=0.;for(int i=0;i<34;i++){vec3 z=p+r*q;if(z.z>-.3)break;vec2 u=bild(z);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float g=-z.z-tiefe(u);if(g>0.&&g<L*1.6+.35){float lo=q-L,hi=q;for(int j=0;j<6;j++){float m=(lo+hi)*.5;vec3 y=p+r*m;if(-y.z-tiefe(bild(y))>0.)hi=m;else lo=m;}u=bild(p+r*hi);t=min(hol(u),vec3(5.));vec2 k=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(1.),vec2(.9),u);ok=k.x*k.y;break;}q+=L;L*=1.13;}
float fr=.06+.94*pow(1.-max(dot(-e,n),0.),4.);c=mix(c,t*.92,ok*na*clamp(fr*1.5,0.,.85));}
if(d<139.){vec2 g=v/uAh-.5,i=floor(g);vec2 ss=vec2(0.);float w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec4 q=texture2D(tAo,(i+vec2(float(x),float(y))+.5)*uAh);float z=(q.b*255.+q.a)/255.*140.,k=1./(.02+abs(z-d)/(.25+d*.03));ss+=q.rg*k;w+=k;}ss/=w;float l=dot(c,vec3(.3,.6,.1)),hell=smoothstep(1.2,4.,l),fe=exp(-d*.011);float ao=mix(1.,pow(ss.x,1.35),fe*(1.-hell)),ks=mix(1.,ss.y,.5*fe*(1.-hell));c*=mix(vec3(ao),vec3(1.),.06+.1*vec3(.3,.2,.1)*(1.-ao))*ks;}}
gl_FragColor=vec4(c,1.);}` })); this.u = u; this.v3 = new T.Vector3();
  }
  setSize(w, h) { const n = this.stufe > 2 ? 2 : 2.5; this.ao.setSize(Math.max(2, w / n | 0), Math.max(2, h / n | 0)); this.b.material.uniforms.uAh.value.set(1 / this.ao.width, 1 / this.ao.height); this.u.uP.value.z = 1 / w; this.u.uP.value.w = 1 / h; }
  render(r, schreib, lies) {
    const c = this.cam, u = this.u, e = c.projectionMatrix.elements, an = this.stufe > 1 && lies.depthTexture; u.tTiefe.value = lies.depthTexture; u.uP.value.x = 1 / e[0]; u.uP.value.y = 1 / e[5]; u.uNF.value.set(c.near, c.far); u.uSo.value.copy(this.sonne).transformDirection(c.matrixWorldInverse); u.uN.value = this.stufe > 2 ? 14 : 9; const b = this.b.material.uniforms; b.tBild.value = lies.texture; b.uAn.value = an ? 1 : 0; b.uOb.value.set(0, 1, 0).transformDirection(c.matrixWorldInverse); b.uSp.value = this.spiegel ? 1 : 0;
    if (an) { r.setRenderTarget(this.ao); this.a.render(r); } r.setRenderTarget(this.renderToScreen ? null : schreib); this.b.render(r);
  }
}
