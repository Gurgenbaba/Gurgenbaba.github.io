// Gemeinsame Grafik für alle Games: Leuchtschein, Kantenschatten, Filmfarben, Tiefenunschärfe, Umgebungslicht.
// Läuft mit jeder three-Version ab r152: THREE wird übergeben.
export function glanz(T, R, o = {}) {
  const P = Object.assign({ exposure: 1, bloom: .09, sat: 1.12, contrast: 1.06, vig: .32, ao: 1, aoR: .6, tilt: 0, focus: .5, warm: [1.02, 1, .97], grain: .018, tempo: 0, rausch: 0, wild: 0 }, o); // tempo: Sog nach außen, rausch: Farbrausch, wild: Farbsäume (alle 0 bis 1)
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), scn = new T.Scene(), tri = new T.BufferGeometry();
  tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const quad = new T.Mesh(tri); quad.frustumCulled = false; scn.add(quad);
  const V = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const mat = (f, un) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;' + f, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false });
  const hf = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
  const N = 5, main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: o.samples ?? 4 }); main.depthTexture = new T.DepthTexture(4, 4); main.depthTexture.type = T.UnsignedIntType;
  const dn = Array.from({ length: N }, () => new T.WebGLRenderTarget(2, 2, hf)), up = Array.from({ length: N - 1 }, () => new T.WebGLRenderTarget(2, 2, hf)), aoT = new T.WebGLRenderTarget(2, 2, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const down = mat('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u+p*vec2(-1,-1)).rgb+texture2D(t,u+p*vec2(1,-1)).rgb+texture2D(t,u+p*vec2(-1,1)).rgb+texture2D(t,u+p*vec2(1,1)).rgb;gl_FragColor=vec4(min(c*.25,vec3(14.)),1.);}', { t: null, p: new T.Vector2() });
  const upm = mat('uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*4.+(texture2D(t,u+p*vec2(1,0)).rgb+texture2D(t,u-p*vec2(1,0)).rgb+texture2D(t,u+p*vec2(0,1)).rgb+texture2D(t,u-p*vec2(0,1)).rgb)*2.+texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+p*vec2(1,-1)).rgb+texture2D(t,u+p*vec2(-1,1)).rgb;gl_FragColor=vec4(mix(texture2D(b,u).rgb,c/16.,.62),1.);}', { t: null, b: null, p: new T.Vector2() });
  const aom = mat(`uniform sampler2D d;uniform mat4 pi,pr;uniform vec2 px;uniform float rad;
vec3 pos(vec2 q){vec4 v=pi*vec4(q*2.-1.,texture2D(d,q).x*2.-1.,1.);return v.xyz/v.w;}
void main(){float z=texture2D(d,u).x;if(z>=.99999){gl_FragColor=vec4(1.);return;}vec3 c=pos(u),l=pos(u-vec2(px.x,0.)),r=pos(u+vec2(px.x,0.)),b=pos(u-vec2(0.,px.y)),t=pos(u+vec2(0.,px.y));
vec3 dx=abs(l.z-c.z)<abs(r.z-c.z)?c-l:r-c,dy=abs(b.z-c.z)<abs(t.z-c.z)?c-b:t-c,n=normalize(cross(dx,dy));
float a=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))*6.283,o=0.;vec2 s=vec2(pr[0][0],pr[1][1])*.5*rad/max(.05,-c.z);
for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;vec3 v=pos(u+vec2(cos(a),sin(a))*f*s)-c;float q=dot(v,v);o+=max(0.,dot(v,n)-.02*rad-.0012*-c.z)*max(0.,1.-q/(rad*rad))/(q+.02*rad*rad)*rad;a+=2.39996;}
gl_FragColor=vec4(vec3(clamp(1.-o*.17,0.,1.)),1.);}`, { d: null, pi: new T.Matrix4(), pr: new T.Matrix4(), px: new T.Vector2(), rad: 1 });
  const fin = mat(`uniform sampler2D c,b,h,ao,hd;uniform vec2 px;uniform float ex,bl,sat,con,vig,aoS,tilt,foc,gr,tm;uniform vec3 warm,tint;uniform float te,ra,wi,zt,asp;uniform vec4 st[4];
vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,q=x*(.983729*x+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/q),0.,1.);}
vec3 dreh(vec3 k,float a){const vec3 e=vec3(.57735);float co=cos(a);return k*co+cross(e,k)*sin(a)+e*dot(e,k)*(1.-co);}
void main(){vec2 v=u;for(int i=0;i<4;i++){if(st[i].w>0.){vec2 d=(u-st[i].xy)*vec2(asp,1.);float l=length(d),x=(l-st[i].z*.85)*11.;v-=d/max(l,.001)*exp(-x*x)*st[i].w*(1.-st[i].z)*.05*vec2(1./asp,1.);}}
if(ra>0.)v+=ra*.0065*vec2(sin(u.y*15.+zt*2.1)+sin(u.y*7.-zt*1.3),cos(u.x*13.+zt*1.8));
vec3 k=texture2D(c,v).rgb;float zi=te*.09+wi*.045;if(zi>.001){vec2 dz=(v-vec2(.5,.46));float am=dot(dz,dz)*zi*2.4;vec3 su=vec3(0.),ge=vec3(0.);float ja=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);for(int i=0;i<7;i++){float f=(float(i)+ja)/7.;vec3 ww=vec3(1.-f,1.-abs(f-.5)*2.,f)*wi+1.-wi*.6;su+=texture2D(c,v-dz*am*f*2.).rgb*ww;ge+=ww;}k=su/ge;}
if(aoS>0.){float a=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)a+=texture2D(ao,v+(vec2(float(i),float(j))-1.5)*px*2.).r;a/=16.;k*=mix(vec3(1.),mix(vec3(.30,.2,.26),vec3(1.),a),aoS);}
if(tilt>0.){float d=smoothstep(.16,.62,abs(u.y-foc))*tilt;k=mix(k,texture2D(h,v).rgb,d);}
k=mix(k,texture2D(b,v).rgb,bl);k*=warm*ex;k=aces(k*1.12);float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,sat);k=clamp((k-.5)*con+.5,0.,1.);k*=tint;
vec2 q=u-.5;if(ra>0.){float w=length(q*vec2(asp,1.));vec3 z=dreh(k,sin(w*7.-zt*1.6)*1.5+sin(atan(q.y,q.x)*2.+zt*.5)*.7);k=clamp(mix(k,z*1.06,ra*.62*smoothstep(.12,.5,w)),0.,1.);}k*=1.-vig*smoothstep(.12,.62,dot(q,q)*1.35);k+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*gr;
gl_FragColor=vec4(mix(k*12.92,1.055*pow(max(k,0.),vec3(1./2.4))-.055,step(.0031308,k)),1.);}`, { c: null, b: null, h: null, ao: null, hd: null, px: new T.Vector2(), ex: 1, bl: 0, sat: 1, con: 1, vig: 0, aoS: 0, tilt: 0, foc: .5, gr: 0, tm: 0, te: 0, ra: 0, wi: 0, zt: 0, asp: 1, st: [0, 1, 2, 3].map(() => new T.Vector4()), warm: new T.Vector3(), tint: new T.Color(1, 1, 1) });
  const draw = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(scn, cam); };
  const g = {
    P, main, plain: false, wellen: [0, 0, 0, 0].map(() => ({ x: .5, y: .5, k: 1, s: 0 })), wn: 0, wt: 0,
    // Druckwelle an einer Bildstelle (0 bis 1, y nach oben)
    welle(x, y, s = 1) { const w = this.wellen[this.wn = (this.wn + 1) % 4]; w.x = x; w.y = y; w.k = 0; w.s = s; }, w: 0, h: 0, tint: fin.uniforms.tint.value,
    size(w, h) { w = Math.max(2, w | 0); h = Math.max(2, h | 0); if (w === this.w && h === this.h) return; this.w = w; this.h = h; main.setSize(w, h); aoT.setSize(w >> 1, h >> 1); dn.forEach((r, i) => r.setSize(Math.max(1, w >> i + 1), Math.max(1, h >> i + 1))); up.forEach((r, i) => r.setSize(Math.max(1, w >> i + 1), Math.max(1, h >> i + 1))); },
    // Sparmodus: ohne Nachbearbeitung direkt auf den Schirm
    turbo(on) { this.plain = on; R.toneMapping = on ? T.ACESFilmicToneMapping : T.NoToneMapping; },
    render(scene, c, t = 0) {
      if (this.plain) { R.toneMappingExposure = P.exposure * .62; R.setRenderTarget(null); R.render(scene, c); return; }
      const ac = R.autoClear; R.autoClear = true; R.setRenderTarget(main); R.render(scene, c); const sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
      if (P.ao) { const U = aom.uniforms; U.d.value = main.depthTexture; U.pi.value.copy(c.projectionMatrixInverse); U.pr.value.copy(c.projectionMatrix); U.px.value.set(1 / this.w, 1 / this.h); U.rad.value = P.aoR; draw(aom, aoT); }
      let src = main; for (const d of dn) { down.uniforms.t.value = src.texture; down.uniforms.p.value.set(.5 / src.width, .5 / src.height); draw(down, d); src = d; }
      src = dn[N - 1]; for (let i = N - 2; i >= 0; i--) { upm.uniforms.t.value = src.texture; upm.uniforms.b.value = dn[i].texture; upm.uniforms.p.value.set(1 / src.width, 1 / src.height); draw(upm, up[i]); src = up[i]; }
      const U = fin.uniforms, zeit = Math.min(.05, Math.max(0, t - this.wt)); this.wt = t; this.wellen.forEach((w, i) => { w.k = Math.min(1, w.k + zeit * 1.7); U.st.value[i].set(w.x, w.y, w.k, w.k < 1 ? w.s : 0); }); U.te.value = P.tempo; U.ra.value = P.rausch; U.wi.value = P.wild; U.zt.value = t; U.asp.value = this.w / this.h; U.c.value = main.texture; U.b.value = up[0].texture; U.h.value = up[1].texture; U.ao.value = aoT.texture; U.px.value.set(1 / this.w, 1 / this.h); U.ex.value = P.exposure; U.bl.value = P.bloom; U.sat.value = P.sat; U.con.value = P.contrast; U.vig.value = P.vig; U.aoS.value = P.ao; U.tilt.value = P.tilt; U.foc.value = P.focus; U.gr.value = P.grain; U.tm.value = t % 10; U.warm.value.set(...P.warm);
      draw(fin, null); R.shadowMap.autoUpdate = sh; R.autoClear = ac;
    },
  };
  R.toneMapping = T.NoToneMapping; return g;
}
// Umgebungslicht aus Himmelsfarben und ein paar Lichtflächen
export function umgebung(T, R, { oben = '#9fc8ff', mitte = '#ffe9d0', unten = '#8a6a55', sonne = '#fff2d8', kraft = 9, richt = [-.5, .7, .5] } = {}) {
  const s = new T.Scene(), c = x => new T.Color(x), m = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: c(oben) }, b: { value: c(mitte) }, d: { value: c(unten) }, s: { value: c(sonne) }, k: { value: kraft }, r: { value: new T.Vector3(...richt).normalize() } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,d,s,r;uniform float k;void main(){vec3 q=normalize(p);vec3 c=q.y>0.?mix(b,a,pow(q.y,.55)):mix(b,d,pow(-q.y,.4));c+=s*k*smoothstep(.9,.985,dot(q,r));c+=s*k*.18*smoothstep(.55,.9,dot(q,normalize(vec3(-r.x,.5,r.z))));gl_FragColor=vec4(c,1.);}' })); s.add(m);
  const p = new T.PMREMGenerator(R), t = p.fromScene(s, .02).texture; p.dispose(); m.geometry.dispose(); m.material.dispose(); return t;
}
// Ein Material für alles: Rauheit, Metall, Struktur und Eigenlicht stecken pro Bauteil in „mr“
export const RAUSCH = 'float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
export function stoff(T, { mr = null, scale = 1, rim = .25, bump = .006, fleck = .16, ...o } = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, ...o }), fest = mr ? `vec4(${mr.map(x => (+x).toFixed(3)).join(',')})` : null;
  m.customProgramCacheKey = () => `glanz${fest}|${scale}|${rim}|${bump}|${fleck}`;
  m.onBeforeCompile = s => {
    s.vertexShader = (fest ? '' : 'attribute vec4 mr;') + 'varying vec4 vMr;varying vec3 vOb;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvMr=${fest || 'mr'};vOb=position;`);
    s.fragmentShader = 'varying vec4 vMr;varying vec3 vOb;\n' + RAUSCH + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 oq=vOb*${scale.toFixed(4)};float ny=n3(oq*3.)*.6+n3(oq*9.)*.4,nf=n3(oq*26.);diffuseColor.rgb*=1.+((ny-.5)*${fleck.toFixed(3)}*2.+(nf-.5)*${fleck.toFixed(3)})*vMr.z;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMr.x+(ny-.5)*.35*vMr.z,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMr.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float hh=(nf*.6+ny)*vMr.z*${bump.toFixed(5)};vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,normal),r2=cross(normal,a);float dt=dot(a,r1);vec3 gg=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gg);}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vMr.w;')
      .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*${rim.toFixed(3)};\n#include <opaque_fragment>`);
  };
  return m;
}
