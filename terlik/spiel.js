// Terlik! – Ablauf, Werfen, Gegner, Anzeige
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {SzenePass} from './bild.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {klemm,misch,sanft} from './stoffe.js';
import {mama,ding,terlik,TERLIK,krone,teyze} from './figuren.js';
import {welt} from './welt.js';
import * as ton from './ton.js';
import * as F from './fortschritt.js';
import {FERN,FLUCH,MEHR,ZANK,SIEG,PLEITE,WETTER,WITZ,LADEN} from './maul.js';
const {g:laut}=ton,$=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),zuf=(a,b)=>a+Math.random()*(b-a),wahl=a=>a[Math.random()*a.length|0],zahl=F.zahl;
const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches,handy=matchMedia('(pointer:coarse)').matches;

/* ---------- Spielstand ---------- */
const STAND='terlik-mama';let S=F.lade((()=>{try{return JSON.parse(localStorage.getItem(STAND)||'null')}catch(e){return null}})());
const sichern=()=>{S.zuletzt=Date.now();try{localStorage.setItem(STAND,JSON.stringify(S))}catch(e){}};
let weg=F.offline(S,Date.now());S.lira+=weg;S.gesamt+=weg;

/* ---------- Bild ---------- */
const R=new THREE.WebGLRenderer({canvas:$('b'),antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.info.autoReset=false;
const szene=new THREE.Scene(),kam=new THREE.PerspectiveCamera(50,1,.1,900),kam2=new THREE.PerspectiveCamera(27,1,.1,20);kam2.layers.set(1);
const stufe=handy?1:2;let W,A;
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:0}),C=new EffectComposer(R,rt);
const glueh=new UnrealBloomPass(new THREE.Vector2(256,256),.34,.55,.92);
const film=new ShaderPass({uniforms:{tDiffuse:{value:null},wucht:{value:0},mitte:{value:new THREE.Vector2(.5,.5)},warm:{value:0},zeit:{value:0},px:{value:new THREE.Vector2(1,1)}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform float wucht,warm,zeit;uniform vec2 mitte,px;
 void main(){vec2 d=v-mitte;vec3 c;if(wucht>.004){c=vec3(0.);for(int i=0;i<7;i++){float k=float(i)/6.*wucht*.085;c+=vec3(texture2D(tDiffuse,v-d*k*1.25).r,texture2D(tDiffuse,v-d*k).g,texture2D(tDiffuse,v-d*k*.75).b);}c/=7.;}else{c=texture2D(tDiffuse,v).rgb;vec3 a=texture2D(tDiffuse,v+vec2(px.x,0.)).rgb,b=texture2D(tDiffuse,v-vec2(px.x,0.)).rgb,e=texture2D(tDiffuse,v+vec2(0.,px.y)).rgb,f=texture2D(tDiffuse,v-vec2(0.,px.y)).rgb;vec3 lo=min(c,min(min(a,b),min(e,f))),ho=max(c,max(max(a,b),max(e,f)));c=clamp(c+(c*4.-a-b-e-f)*.17,lo*.92,ho*1.08);}
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.1);c*=1.+warm*vec3(.22,.05,-.12);
  vec2 q=v-.5;c*=1.-dot(q,q)*.62;gl_FragColor=vec4(max(c,0.),1.);}`});
const sp=new SzenePass(szene,kam,{ao:stufe>1,spiegel:stufe>1,samples:handy?2:4});C.addPass(sp);C.addPass(glueh);C.addPass(film);C.addPass(new OutputPass());
let guete=handy?Math.min(devicePixelRatio,1.6):Math.min(devicePixelRatio,1.75),B=1,H=1,hoch=false,camG=128;
function masse(){B=innerWidth;H=innerHeight;hoch=B<H;camG=hoch?96:H<480?92:138;document.documentElement.style.setProperty('--cam',camG+'px');R.setPixelRatio(guete);R.setSize(B,H,false);C.setPixelRatio(guete);C.setSize(B,H);film.uniforms.px.value.set(1/(B*guete),1/(H*guete));kam.aspect=B/H;kam.updateProjectionMatrix()}
addEventListener('resize',masse);

/* ---------- Teilchen ---------- */
const TN=900,tp=[],tG=new THREE.BufferGeometry(),tP=new Float32Array(TN*3),tC=new Float32Array(TN*4),tS=new Float32Array(TN);
tG.setAttribute('position',new THREE.BufferAttribute(tP,3));tG.setAttribute('farbe',new THREE.BufferAttribute(tC,4));tG.setAttribute('gr',new THREE.BufferAttribute(tS,1));
const tM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800}},vertexShader:'attribute vec4 farbe;attribute float gr;varying vec4 c;uniform float h;void main(){c=farbe;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=gr*h/-p.z;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.18,d));if(gl_FragColor.a<.01)discard;}'});
const tO=new THREE.Points(tG,tM);tO.frustumCulled=false;tO.renderOrder=4;szene.add(tO);
const _f=new THREE.Color();function funke(p,v,c,gr,l,o={}){if(tp.length>=TN)tp.shift();_f.set(c);tp.push({p:p.clone(),v,r:_f.r*(o.hell||1),g:_f.g*(o.hell||1),b:_f.b*(o.hell||1),gr,l,m:l,fall:o.fall??0,wachs:o.wachs??0,a:o.a??1,br:o.br??1.5})}
// Federn, Splitter, Blüten als Körper
const KN=170,kG=(()=>{const g=new THREE.PlaneGeometry(.16,.42,2,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/.42+.5;p.setX(i,p.getX(i)*Math.sin(Math.PI*klemm(t*.86+.1))**.7);p.setZ(i,Math.sin(t*3)*.05-Math.abs(p.getX(i))*.3)}g.computeVertexNormals();return g})();
const kM=new THREE.InstancedMesh(kG,new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.8}),KN),kp=[];kM.frustumCulled=false;kM.castShadow=true;szene.add(kM);for(let i=0;i<KN;i++){kM.setMatrixAt(i,new THREE.Matrix4().makeScale(0,0,0));kM.setColorAt(i,_f.set('#fff'));kp.push({l:0})}let kI=0;
function fetzen(p,n,farben,s=1,hub=3,fall=3.2){for(let i=0;i<n;i++){const k=kp[kI];Object.assign(k,{p:p.clone(),v:V(zuf(-3,3),zuf(0,hub),zuf(-3,3)),r:V(zuf(0,6),zuf(0,6),zuf(0,6)),w:V(zuf(-7,7),zuf(-7,7),zuf(-7,7)),l:zuf(1,2.1),s:s*zuf(.6,1.2),fall});kM.setColorAt(kI,_f.set(wahl(farben)));kI=(kI+1)%KN}kM.instanceColor.needsUpdate=true}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
function teilchenTick(dt){for(let i=tp.length-1;i>=0;i--){const t=tp[i];t.l-=dt;if(t.l<=0){tp.splice(i,1);continue}t.v.y-=t.fall*dt;t.v.multiplyScalar(1-t.br*dt);t.p.addScaledVector(t.v,dt);t.gr+=t.wachs*dt}
  for(let i=0;i<TN;i++){const t=tp[i];if(!t){tS[i]=0;continue}tP[i*3]=t.p.x;tP[i*3+1]=t.p.y;tP[i*3+2]=t.p.z;tC[i*4]=t.r;tC[i*4+1]=t.g;tC[i*4+2]=t.b;tC[i*4+3]=t.a*Math.min(1,t.l/t.m*1.6);tS[i]=t.gr}
  tG.attributes.position.needsUpdate=tG.attributes.farbe.needsUpdate=tG.attributes.gr.needsUpdate=true;
  for(let i=0;i<KN;i++){const k=kp[i];if(k.l<=0)continue;k.l-=dt;k.v.y-=k.fall*dt;k.v.multiplyScalar(1-1.3*dt);k.p.addScaledVector(k.v,dt);k.r.addScaledVector(k.w,dt*.8);_e.set(k.r.x,k.r.y,k.r.z);const s=k.s*klemm(k.l*3);kM.setMatrixAt(i,_m.compose(k.p,_q.setFromEuler(_e),V(s,s,s)))}kM.instanceMatrix.needsUpdate=true}
const staub=(p,c='#fff3dc',n=9,s=1)=>{for(let i=0;i<n;i++)funke(p,V(zuf(-2,2),zuf(-1,2.4),zuf(-2,2)).multiplyScalar(s),c,.3*s,zuf(.25,.55),{wachs:1.2*s,a:.65,br:3})};
const stern=(p,s=1)=>{for(let i=0;i<14;i++){const a=i/14*6.283;funke(p,V(Math.cos(a)*7,Math.sin(a)*7,0).applyQuaternion(kam.quaternion).multiplyScalar(s),i%2?'#ffd23a':'#fff6dc',.17*s,.3,{br:5,hell:1.7})}};

const cT=[['#ffd23a','#ff5a1f'],['#ff3a8a','#fff6e6']].map(([a,b])=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const z=(R,f,o)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<26;i++){const w=i/26*6.283,q=i%2?R*.62:R*(.86+((i*7)%5)*.035);x.lineTo(128+Math.cos(w)*q,128+Math.sin(w)*q)}x.fill()};z(126,'#2a0c10');z(114,b);z(84,a);z(48,'#fffdf2');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:false})});
const cp=[];for(let i=0;i<14;i++){const s=new THREE.Sprite(cT[0].clone());s.visible=false;s.renderOrder=6;szene.add(s);cp.push({s,t:9,g:1})}let cI=0;
function comic(p,g,krit){const c=cp[cI=(cI+1)%14];c.s.material.map=cT[krit?1:0].map;c.s.position.copy(p).addScaledVector(_v.copy(kam.position).sub(p).normalize(),.9);c.s.material.rotation=zuf(0,6);c.g=g*(krit?2.6:1.7);c.t=0;c.s.visible=true}
function comicTick(dt){for(const c of cp)if(c.s.visible){c.t+=dt;const k=c.t/.2;if(k>=1){c.s.visible=false;continue}c.s.scale.setScalar(c.g*(k<.35?.4+k*2.2:1.17));c.s.material.opacity=k<.5?1:2-k*2}}
/* Druckring und Lichtblitz beim Einschlag */
const rT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,70,128,128,127);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.72,'rgba(255,240,205,.25)');g.addColorStop(.88,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
const rP=[];for(let i=0;i<8;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:rT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;s.renderOrder=5;szene.add(s);rP.push({s,t:9,g:1})}let rI=0;
const blitzL=new THREE.PointLight('#ffb45a',0,15,1.5);szene.add(blitzL);
function einschlag(p,g,f='#fff0c8'){const c=rP[rI=(rI+1)%8];c.s.position.copy(p);c.s.material.color.set(f);c.g=g;c.t=0;c.s.visible=true;blitzL.position.copy(p).addScaledVector(_v.copy(kam.position).sub(p).normalize(),.8);blitzL.color.set(f);blitzL.intensity=Math.max(blitzL.intensity,26*g)}
/* Leuchtspur: Band hinter jedem fliegenden Schlappen */
const BN=30,BL=11,bP=new Float32Array(BN*BL*6),bC=new Float32Array(BN*BL*8),bG=new THREE.BufferGeometry(),bI=[];for(let n=0;n<BN;n++)for(let i=0;i<BL-1;i++){const a=(n*BL+i)*2;bI.push(a,a+1,a+2,a+1,a+3,a+2)}bG.setAttribute('position',new THREE.BufferAttribute(bP,3));bG.setAttribute('color',new THREE.BufferAttribute(bC,4));bG.setIndex(bI);
const band3=new THREE.Mesh(bG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));band3.frustumCulled=false;band3.renderOrder=4;szene.add(band3);
const BF=['#ff9a5a','#ff8fc0','#ffc27a','#7ac0ff','#ffd23a','#ff5a1a','#ff6ae0','#9a7aff'];const _a1=V0(),_a2=V0(),_a3=V0();function V0(){return new THREE.Vector3()}
function bandTick(){bP.fill(0);bC.fill(0);let n=0;for(const w of wuerfe){if(w.los||n>=BN)continue;(w.spur||(w.spur=[])).unshift(w.o.position.clone());if(w.spur.length>BL)w.spur.pop();const l=w.spur.length;if(l<3)continue;_f.set(BF[w.art]);const br=(.055+w.d*.0036)*(1+.2*(P.kombo-1));for(let i=0;i<BL;i++){const j=Math.min(i,l-1),p=w.spur[j];_a1.copy(w.spur[Math.max(0,j-1)]).sub(w.spur[Math.min(l-1,j+1)]);_a2.copy(kam.position).sub(p);_a3.crossVectors(_a1,_a2).normalize().multiplyScalar(br*(1-i/BL));const o=(n*BL+i)*6,q=(n*BL+i)*8,k=(1-i/(BL-1))**1.9;for(const s of[0,1]){const v=s?-1:1;bP[o+s*3]=p.x+_a3.x*v;bP[o+s*3+1]=p.y+_a3.y*v;bP[o+s*3+2]=p.z+_a3.z*v;bC[q+s*4]=_f.r*3;bC[q+s*4+1]=_f.g*3;bC[q+s*4+2]=_f.b*3;bC[q+s*4+3]=j===i?k:0}}n++}bG.attributes.position.needsUpdate=bG.attributes.color.needsUpdate=true;
  }
function ringTick(dt){blitzL.intensity=blitzL.intensity<.5?0:blitzL.intensity*Math.exp(-dt*13);for(const c of rP)if(c.s.visible){c.t+=dt;const k=c.t/.34;if(k>=1){c.s.visible=false;continue}c.s.scale.setScalar(c.g*(.5+4.2*(1-(1-k)**3)));c.s.material.opacity=(1-k)**1.5*.85}}
/* ---------- Sprüche ---------- */
const SPRUCH={start:[['Terlik geliyor!','Der Schlappen kommt!'],['Gel buraya!','Komm her!'],['Yeter artık!','Jetzt reicht’s!']],
 treffer:[['Her şey dahil, terlik de!','Alles inklusive, auch der Schlappen!'],['Açık büfe kapandı!','Das Buffet ist zu!'],['Oh olsun!','Geschieht dir recht!'],['Aferin bana!','Gut gemacht, ich!'],['Ben sana ne dedim?','Was hab ich dir gesagt?'],['Bir tane daha ister misin?','Willst du noch einen?'],['Kaçma, yakalarım!','Lauf nicht weg, ich krieg dich!'],['Nereye kaçıyorsun?','Wo rennst du hin?']],
 liege:[['Havlunu al, git!','Nimm dein Handtuch und geh!'],['Şezlong dolu!','Liege besetzt!']],flamingo:[['Patladı gitti!','Geplatzt und weg!']],doener:[['Acılı mı olsun?','Mit scharf?']],teppich:[['Sana özel fiyat!','Nur für dich Spezialpreis!']],flug:[['Reklam bitti!','Werbung vorbei!']],
 simit:[['Simidimi geri ver!','Gib mir meinen Simit zurück!']],gold:[['Bileziklerim!','Meine Armreifen!']],drohne:[['Kargo geldi!','Paket ist da!']],
 daneben:[['Rüzgâr vardı!','Das war der Wind!'],['Gözlüğüm nerede?','Wo ist meine Brille?'],['Hadi oradan!','Ach, hör doch auf!']],
 katze:[['Kediye dokunma!','Finger weg von der Katze!'],['Eyvah, kedi!','Oje, die Katze!']],waesche:[['Çamaşırlarım!','Meine Wäsche!']],ball:[['Eyvah, bardaklar!','Oje, die Gläser!']],
 regen:[['Terlik yağmuru!','Schlappenregen!']],boss:[['Sen kimsin be?','Wer bist du denn?']],bossweg:[['Selam söyle!','Schönen Gruß!']],flucht:[['Yarın yine gel!','Komm morgen wieder!']],cay:[['Önce bir çay!','Erst mal ein Tee!']],kombo:[['Maşallah bana!','Maşallah, bin ich gut!']]};
for(const k in MEHR)SPRUCH[k]=(SPRUCH[k]||[]).concat(MEHR[k]);SPRUCH.fluch=FLUCH;
let spruchZeit=0,spruchLetzt={},zankQ=[];
const zensur=t=>t.replaceAll('PİİP','#@%&'),sauber=l=>{const q=l.filter(s=>!s[2]);return S.fluch||!q.length?l:q};
const brav=l=>S.fluch?l:l.filter(t=>!/schei|arsch|piss/i.test([t].flat().join()));
// wer = Name, wenn jemand aus dem Off ruft
function blase(s,wer,wut){const b=$('blase');b.children[0].textContent=zensur(s[0]);b.children[1].textContent=zensur(s[1]);b.classList.toggle('fern',!!wer);b.dataset.wer=wer||'';b.classList.remove('zu');const d=ton.rede(s[0],wut,!!wer)||1;if(!wer)A.sag(d);spruchZeit=Math.max(1.8,d+.6,s[1].length*.055)}
function sag(art,wichtig,laune){if(!wichtig&&(spruchZeit>0||zankQ.length))return;zankQ=[];if((art==='treffer'&&Math.random()<.45||art==='daneben'&&Math.random()<.35||ART[art]&&!wichtig&&art!=='katze'&&Math.random()<.3||art==='platsch'&&Math.random()<.5)&&S.fluch){art='fluch';laune='wut'}let l=sauber(SPRUCH[art]),s=wahl(l);if(l.length>1)while(s===spruchLetzt[art])s=wahl(l);spruchLetzt[art]=s;blase(s,'',laune==='wut');
  A.z.ziel=laune==='wut'?{laune:-.7,wut:1}:laune==='schreck'?{laune:-.3,wut:.1}:{laune:1,wut:.15};launeZeit=1.8}
let launeZeit=0;

/* ---------- Spielzustand ---------- */
const stempel=()=>{try{return 1+(window.GBAlbum?.tag().bonus||0)/100}catch(e){return 1}}; // Stempelkarte der Daddelbude
let modus='titel',P,ziele=[],wuerfe=[],fallend=[],yaw=0,yawZ=0,pit=0,pitZ=0,wackel=0,wucht=0,halt=0,kamK=0,kamS=0,T=0,bildZ=0,paschaDa=null,tanten=[];
const ZP=V(),_v=V();
function neu(){P={zeit:75,geld:F.geldF(S)*stempel(),dmg:F.schaden(S),krit:F.kritChance(F.stufe(S,'nazar')),kritX:F.kritMal(F.stufe(S,'nazar')),takt:F.teyzeTakt(F.stufe(S,'teyze')),tDmg:F.teyzeSchaden(S),tZeit:1,sieg:0,punkte:0,folge:0,kombo:1,max:0,wuerfe:0,treffer:0,wut:0,schuss:0,laden:0,regen:0,cay:0,doppel:0,boss:0,naechst:.4,katze:9,ballon:13,gold:22,doener:11,flug:5,ball:17,stat:{},letzt:0,paschaK:0,fertig:false}}
neu();

/* ---------- Gegner ---------- */
const ART={taube:{p:100,laut:'gurr',f:['#a5afbe','#7f899b','#cfd6e0']},moewe:{p:250,laut:'moewe',f:['#ffffff','#e3e9ee','#aeb9c6']},kraehe:{p:900,laut:'kraeh',f:['#23242c','#3a3b48','#11121a']},drohne:{p:350,hp:2,laut:'blech',f:['#e8ecef','#ff5a3c','#39414b']},socke:{p:200,laut:'platsch',f:['#ff5d4a','#fff3e0','#17a3aa']},liege:{p:300,laut:'holz',f:['#d2283a','#fff6e6','#fbfaf5']},flamingo:{p:250,laut:'pfft',f:['#ff6fa8','#ff9cc8']},teppich:{p:350,laut:'platsch',f:['#8e1c22','#e8b04a','#12636b']},doener:{p:900,laut:'knall',f:['#b8682c','#7c3a16','#e0a058','#6fb04a','#e2321f']},flug:{p:700,laut:'knall',f:['#ffc83a','#e9283d','#fff6e6']},ball:{p:450,laut:'platsch',f:['#fff','#222']},katze:{p:-500},ballon:{p:150,laut:'bonus',f:['#e9283d','#ff7a88','#1246b8']},pascha:{p:5000,hp:16,laut:'moewe',f:['#ffffff','#e3e9ee','#ffd23a']},klecks:{p:120,laut:'platsch',f:['#fff']}};
const lager={};const hol=a=>{const o=(lager[a]||(lager[a]=[])).pop()||ding(a);if(!o.basis)o.basis=o.g.scale.x;o.g.scale.setScalar(o.basis);o.g.visible=true;o.g.rotation.set(0,0,0);szene.add(o.g);return o};
const bring=(a,o)=>{szene.remove(o.g);(lager[a]||(lager[a]=[])).push(o)};
const sichtWinkel=d=>Math.atan(Math.tan(kam.fov*Math.PI/360)*kam.aspect);
const ort=(w,d,y,o=V())=>o.set(Math.sin(w)*d,y,-Math.cos(w)*d);
function flieger(art,o={}){const d=o.d??wahl([9,12,16,22,30]),s=art==='flug'?-1:Math.random()<.5?-1:1,wb=sichtWinkel()+.16,m=klemm(yaw,-.4,.4),f=o.f??1,y0=o.y??zuf(1.2,2.6)+d*zuf(.05,.26);
  const z={art,o:hol(art),d,hp:ART[art].hp||1,t:0,ph:zuf(0,9),leben:true,w:m-s*wb,s,y0,v:(o.v??zuf(.17,.27))*f*(1+P.schwer*.45+Math.min(.5,S.tag*.012))*(12/(d*.5+6))};z.tick=dt=>{z.w+=z.s*z.v*dt*(art==='drohne'?.8:1);const y=z.y0+Math.sin(z.t*(art==='taube'?2.4:1.3)+z.ph)*(.35+d*.02)+(o.stoss?Math.sin(z.t*2.1)*1.1:0);const p=z.o.g.position,vor=_v.copy(p);ort(z.w,z.d+Math.sin(z.t*.8+z.ph)*1.5,y,p);z.o.g.rotation.set(0,-z.w+z.s*Math.PI/2+Math.sin(z.t+z.ph)*.2,0,'YXZ');z.o.g.rotation.x=-(p.y-vor.y)/Math.max(.001,dt)*.05;z.o.g.rotation.z=z.s*Math.sin(z.t*1.3+z.ph)*.12;if(art==='doener')for(let i=0;i<2;i++)funke(_w.copy(p).addScaledVector(V(-Math.cos(z.w)*z.s,0,-Math.sin(z.w)*z.s),.7*z.gr),V(-z.s*zuf(1,3),zuf(-.5,.5),0),i?'#ffd23a':'#ff5a1f',.45*z.gr,.35,{hell:2.6,wachs:.6});if(art==='flug'){z.o.g.rotation.set(0,-z.w,Math.sin(z.t)*.03)}if(z.s*(z.w-m)>wb+(art==='flug'?.5:.12))z.weg=true};
  z.gr=art==='ballon'?1:1+d*.028;z.o.g.scale.setScalar(z.o.basis*z.gr);ziele.push(z);z.tick(.001);return z}
function laeufer(art){const l=W.daecher.map((q,i)=>i).filter(i=>{const q=W.daecher[i];if(q.z<-30)return false;const w=Math.atan2(q.x,-q.z);return Math.abs(w-yaw)<sichtWinkel()+.05&&!ziele.some(z=>z.dach===i)});if(!l.length)return;const i=wahl(l),q=W.daecher[i],s=Math.random()<.5?-1:1;
  const z={art,o:hol(art),hp:1,t:0,leben:true,dach:i,u:-s*.92,s,v:(art==='katze'?.21:.34)*(1+P.schwer*.3),gr:art==='katze'?1.7:1.75,off:zuf(.18,.42)};z.tick=dt=>{z.u+=z.s*z.v*dt;const p=W.dachPunkt(q,klemm(z.u,-.97,.97),z.off),a=W.dachPunkt(q,klemm(z.u+z.s*.04,-.97,.97),z.off);z.o.g.position.copy(p);z.o.g.rotation.set(0,Math.atan2(a.x-p.x,a.z-p.z)-z.s*(art==='socke'?.75:.3),0);const e=Math.min(1,z.t*5,(1.0-Math.abs(z.u)*1)*12+.02);z.o.g.scale.setScalar(z.o.basis*z.gr*Math.max(.01,z.s*z.u>0?e:Math.min(1,z.t*5)));if(z.s*z.u>.98)z.weg=true};
  z.tick(.001);staub(z.o.g.position,'#f3e0c4',5,.7);ziele.push(z)}
function fussball(){const w=yaw+zuf(-.3,.3)*Math.min(1,sichtWinkel()*2),a=ort(w,34,-4),b=V(1.6*Math.cos(-yaw)+.2,1.3,-2.7);const z={art:'ball',o:hol('ball'),hp:1,t:0,leben:true,gr:1.6,d:20};z.tick=dt=>{const k=z.t/2.5,p=z.o.g.position;p.lerpVectors(a,b,k);p.y+=Math.sin(k*Math.PI)*8.5;z.o.g.scale.setScalar(misch(2.6,1,k));if(k>=1){z.weg=true;if(modus!=='spiel')return;laut.bruch();wackel=.5;P.punkte=Math.max(0,P.punkte-300*P.geld);folgeAus();pop(p,'Şangır!','−'+zahl(300*P.geld),'x');staub(p,'#ffd8b0',14,.5);for(let i=0;i<20;i++)funke(p,V(zuf(-3,3),zuf(1,4),zuf(-3,3)),wahl(['#fff','#c2410c','#ffd9a0']),.07,.8,{fall:9});sag('ball',true,'schreck')}};z.tick(.001);ziele.push(z)}
const KR={flamingo:[0,.9,.5],doener:[0,.42,.1],drohne:[0,.2,.02],kraehe:[0,.36,.34],socke:[0,.66,-.04]};
function holBoss(b){const l='B'+b.a;let o=(lager[l]||(lager[l]=[])).pop();if(!o){o=ding(b.a);if(b.a!=='pascha'){const k=krone();k.position.set(...KR[b.a]);if(b.a==='flamingo')k.scale.setScalar(.8);(o.l||o.g).add(k);if(b.a==='doener'){k.position.set(0,.1,-.46);k.rotation.x=-Math.PI/2;k.scale.setScalar(1.3)}}o.basis=o.g.scale.x*(b.g||1)}o.g.scale.setScalar(o.basis);o.g.visible=true;o.g.rotation.set(0,0,0);szene.add(o.g);return o}
function pascha(){const b=F.bossVon(S.tag),hp=F.bossHP(S.tag),gross=S.tag%5===0,z={art:'pascha',bart:b,lag:'B'+b.a,o:holBoss(b),hp,hpM:hp,t:0,leben:true,gr:1,br:b.g||1,d:19,wurf:2.6,zuck:0};if(gross){z.o.g.scale.multiplyScalar(1.22);z.br*=1.22}const an=yaw;
  z.tick=dt=>{z.zuck=Math.max(0,z.zuck-dt*3);const k=sanft(Math.min(1,z.t/2)),bw=Math.min(.36,sichtWinkel()*.62),w=klemm(an,-.25,.25)+Math.sin(z.t*.75)*bw,fl=P.paschaFlucht?(z.t-P.paschaFlucht)*9:0,p=z.o.g.position,x0=p.x;ort(w,misch(60,18,k),misch(16,b.a==='flamingo'||b.a==='socke'?3.6:5.2,k)+Math.sin(z.t*1.5)*1.3+fl,p);const vx=(p.x-x0)/Math.max(.001,dt);z.o.g.rotation.set(.12-z.zuck*.5,(b.dreh||0)+klemm(vx*.09,-.85,.85)*(b.dreh?.4:1),klemm(-vx*.05,-.4,.4)+Math.sin(z.zuck*20)*z.zuck*.3,'YXZ');
    if(z.hp<z.hpM*.35&&Math.random()<dt*22)funke(_w.copy(p).add(V(zuf(-1.5,1.5),zuf(-1,1.5),0)),V(zuf(-1,1),zuf(2,5),0),wahl(['#ff7a2a','#ffd23a','#4a3a40']),zuf(.4,1),.8,{hell:1.8,a:.7,wachs:.6});
    if(fl>14)z.weg=true;z.wurf-=dt;if(z.wurf<0&&z.t>2.2&&!P.paschaFlucht&&modus==='spiel'){z.wurf=zuf(1.9,3)*(gross?.7:1);klecksWurf(p)}};z.tick(.001);ziele.push(z);paschaDa=z;$('boss').hidden=false;bossBalken(z);laut.boss();if(b.a==='pascha')setTimeout(()=>laut.moewe(),900);ansage(b.name,b.u);setTimeout(()=>modus==='spiel'&&sag('boss',true,'wut'),700);ton.lied(S.tag,true);ton.stimmung(2)}
function bossBalken(z){$('bossN').textContent=z.bart.name;$('bossH').textContent=zahl(Math.max(0,Math.ceil(z.hp)));$('boss').querySelector('b').style.width=Math.max(0,z.hp/z.hpM*100)+'%'}
const kleckG=new THREE.SphereGeometry(.22,14,10),kleckM=new THREE.MeshStandardMaterial({color:'#fffdf2',roughness:.2});
function klecksWurf(von){const a=von.clone().add(V(0,-.6,1)),z={art:'klecks',o:{g:new THREE.Mesh(kleckG,kleckM),tick(){}},hp:1,t:0,leben:true,gr:1.6,d:10,lose:true};szene.add(z.o.g);laut.moewe();z.tick=dt=>{const k=z.t/1.5;kam.getWorldPosition(_v);const zi=_v.add(V(0,-.1,-1).applyQuaternion(kam.quaternion));z.o.g.position.lerpVectors(a,zi,k*k*.4+k*.6);z.o.g.position.y+=Math.sin(k*3.14)*1.6;z.o.g.scale.set(1.2,1.2+Math.sin(z.t*20)*.2,1.2);if(Math.random()<.5)funke(z.o.g.position,V(),'#fffdf2',.16,.3);if(k>=1){z.weg=true;if(modus==='spiel')platsch()}};z.tick(.001);ziele.push(z)}
function platsch(){laut.platsch();sag('platsch',true,'schreck');wackel=.35;folgeAus();const d=document.createElement('div');d.className='klecks';d.style.cssText=`left:${zuf(30,70)}%;top:${zuf(35,62)}%;--a:${zuf(0,360)}deg`;const pt=[];for(let i=0;i<11;i++){const a=i/11*6.283,l=zuf(92,136),w=zuf(.09,.15);pt.push([a-.285,66],[a-w,l*.82],[a,l],[a+w,l*.82])}const q=pt.map(([a,l])=>[150+Math.cos(a)*l,150+Math.sin(a)*l]);let w='';q.forEach((k,i)=>{const n=q[(i+1)%q.length],m=[(k[0]+n[0])/2,(k[1]+n[1])/2].map(v=>v.toFixed(1)).join(' ');w+=i?`Q${k.map(v=>v.toFixed(1)).join(' ')} ${m}`:`M${m}`});const k0=q[0],n0=q[1];w+=`Q${k0.map(v=>v.toFixed(1)).join(' ')} ${((k0[0]+n0[0])/2).toFixed(1)} ${((k0[1]+n0[1])/2).toFixed(1)}Z`;d.innerHTML=`<svg viewBox="0 0 300 300"><g transform="translate(4 7)" fill="#b9b8a2"><path d="${w}"/></g><g fill="#fffdf2"><path d="${w}"/><circle cx="34" cy="62" r="11"/><circle cx="268" cy="246" r="8"/><circle cx="256" cy="52" r="6"/></g><path d="M112 142C116 108 170 104 184 136C196 166 160 190 136 180C120 174 108 164 112 142Z" fill="#8d9a86"/><path d="M126 138C132 122 154 118 166 130" stroke="#c9d2bd" stroke-width="7" stroke-linecap="round" fill="none"/></svg>`;document.body.append(d);setTimeout(()=>d.remove(),4000)}

/* ---------- Werfen ---------- */
const hand=()=>{A.arme[0].ha.updateWorldMatrix(true,false);return V(0,-.1,.05).applyMatrix4(A.arme[0].ha.matrixWorld)};
const schirm=(p,o={})=>{_v.copy(p).project(kam);o.x=(_v.x*.5+.5)*B;o.y=(-_v.y*.5+.5)*H;o.vor=_v.z<1;return o};
const radius=z=>(z.o.r||.3)*(z.art==='pascha'?z.br:z.gr||1);
const mitte=(z,o=V())=>{o.copy(z.o.g.position);if(z.art==='socke'||z.art==='katze')o.y+=.35*z.gr;if(z.art==='ballon')o.y+=.25;if(z.bart?.a==='socke')o.y+=.3*z.br;return o};
function suche(x,y){const foc=H/2/Math.tan(kam.fov*Math.PI/360);let best=null,bd=1;const s={};for(const z of ziele){if(!z.leben)continue;const m=mitte(z),d=m.distanceTo(kam.position);schirm(m,s);if(!s.vor)continue;const r=radius(z)*foc/d+(z.art==='katze'?3:handy?24:13),q=Math.hypot(s.x-x,s.y-y)/r;if(q<bd-(z.art==='klecks'?0:0)){bd=q;best=z}}return best}
function sucheDing(x,y){const foc=H/2/Math.tan(kam.fov*Math.PI/360);let best=null,bd=1;const s={};for(const a of W.anstoss){if(a.hin)continue;const p=a.art==='faehre'?_w.copy(a.o.position).add(V(0,2,0)):a.art==='waesche'?a.o.position:a.p,d=p.distanceTo(kam.position);if(d<4.6)continue;schirm(p,s);if(!s.vor)continue;const q=Math.hypot(s.x-x,s.y-y)/(a.r*foc/d+5);if(q<bd){bd=q;best=a}}return best}
const _w=V();
const pool={};const holS=a=>(pool[a]||(pool[a]=[])).pop()||terlik(a);
function wurf(x,y){const t=TERLIK[S.wahl];if(P.laden>0)return;if(P.schuss<=0){nachlegen();laut.leer();return}
  P.schuss--;P.wuerfe++;schrank();A.wirf();laut.wurf();const z=suche(x,y),a=z?null:sucheDing(x,y);let zi;
  if(z)zi=mitte(z);else if(a)zi=(a.art==='faehre'?a.o.position.clone().add(V(0,2,0)):a.art==='waesche'?a.o.position.clone():a.p.clone());else{_v.set(x/B*2-1,1-y/H*2,.5).unproject(kam).sub(kam.position).normalize();let k=26;if(_v.y<-.05)k=Math.min(k,(kam.position.y+3)/-_v.y);zi=kam.position.clone().addScaledVector(_v,k)}
  {const w=werfen(hand(),zi,z,a,t.flott?.6:1);w.t=-A.HOLT;w.los=hand;w.o.visible=false;w.ich=1}Vi.stoss=1;if(P.schuss===0)setTimeout(()=>modus==='spiel'&&P.schuss===0&&P.laden<=0&&nachlegen(),140)}
function werfen(von,zi,z,ding,f=1,frei){const o=holS(S.wahl);o.visible=true;szene.add(o);const d=von.distanceTo(zi);o.scale.setScalar((1.35+d*.032)*(1+.24*(P.kombo-1)));const W0={o,von,zi,z,ding,t:0,T:klemm(.13+d*.0085,.17,.5)*f,frei,art:S.wahl,dreh:V(zuf(-3,3),zuf(-3,3),zuf(-3,3)),d,bogen:Math.min(2.4,d*.07)};wuerfe.push(W0);return W0}
function wurfTick(dt){for(let i=wuerfe.length-1;i>=0;i--){const w=wuerfe[i];w.t+=dt;if(w.los){if(w.t<0)continue;w.von=w.los();w.los=null;w.o.visible=true}const k=Math.min(1,w.t/w.T);if(w.z&&w.z.leben&&!w.z.weg)mitte(w.z,w.zi);w.o.position.lerpVectors(w.von,w.zi,k);w.o.position.y+=Math.sin(k*Math.PI)*w.bogen;w.o.rotation.set(-w.t*22+w.dreh.x,w.dreh.y*.3,w.dreh.z*.25+w.t*4);
    if(Math.random()<.9)funke(w.o.position,V(zuf(-.2,.2),zuf(-.2,.2),0),w.art===4?'#ffd23a':w.art===1?'#ffb9d3':w.art===5?'#ff6a1a':w.art===6?wahl(['#ff4ab0','#3ad0ff','#ffe23a']):w.art===7?'#8f7bff':'#fff3dc',.13+w.d*.006,.22,{a:.55,hell:w.art>3?2:1});
    if(k>=1){wuerfe.splice(i,1);const p=w.zi.clone();if(w.z&&w.z.leben&&!w.z.weg)getroffen(w.z,p,w);else if(w.ding)angestossen(w.ding,p,w);else if(!w.frei)daneben(p);else staub(p,'#fff3dc',4,.6);
      fallend.push({o:w.o,art:w.art,v:V(zuf(-2,2),zuf(3,5),zuf(1,4)),w:V(zuf(-9,9),zuf(-9,9),zuf(-9,9)),t:1.1})}}
  for(let i=fallend.length-1;i>=0;i--){const f=fallend[i];f.t-=dt;f.v.y-=15*dt;f.o.position.addScaledVector(f.v,dt);f.o.rotation.x+=f.w.x*dt;f.o.rotation.y+=f.w.y*dt;if(f.t<=0){fallend.splice(i,1);szene.remove(f.o);if(f.z)bring(f.z,f.ob);else(pool[f.art]||(pool[f.art]=[])).push(f.o)}}}
const KNALL=['Şak!','Pat!','Küt!','Çat!','Güm!','Al sana!','Nah!','Hoppala!','Oha!','Zonk!'];
function folgeAus(){ton.energie(0);P.folge=0;P.kombo=1;$('kombo').textContent=''}
function daneben(p){Vi.fehl=1;laut.daneben();staub(p,'#fff3dc',5,.7);if(P.folge>5)pop(p,'Daneben','','x');folgeAus();P.fehl=(P.fehl||0)+1;if(P.fehl>=3){P.fehl=0;sag('daneben',false,'schreck')}}
function geben(n,p,wort,gross){const k=P.geld*P.kombo*(P.doppel>0?2:1)*(TERLIK[S.wahl].geld||1),s=Math.round(n*k/10)*10;P.punkte+=s;pop(p,wort,(s>0?'+':'')+zahl(s),gross?'g':'');return s}
function getroffen(z,p,w={}){const a=ART[z.art],kopf=z.art;
  if(z.art==='katze'){z.leben=false;laut.miau();P.punkte=Math.max(0,P.punkte-500*P.geld);folgeAus();pop(p,'Miau?!','−'+zahl(500*P.geld),'x');sag('katze',true,'wut');staub(p,'#ffd9a0',8,.7);const t0=z.tick;z.leben=true;z.schutz=1;z.v*=3.2;const o=z.o;setTimeout(()=>z.schutz=0,2500);return}
  P.treffer+=w.frei?0:1;P.fehl=0;if(!w.auto){P.folge++;P.letzt=T}P.max=Math.max(P.max,P.folge);const kv=P.kombo;P.kombo=Math.min(5,1+(P.folge/4|0));if(P.regen<=0&&!w.auto)P.wut=Math.min(100,P.wut+(z.art==='pascha'?3:4));ton.energie((P.kombo-1)/4);$('kombo').textContent=P.kombo>1?`${P.folge}er-Serie ×${P.kombo}`:'';if(P.kombo>kv&&P.kombo===5)sag('kombo',true);
  let krit=false;if(w.ich)Vi.treff=1;if(z.art==='pascha'){let d=w.dmg||P.dmg;if(!w.mega&&Math.random()<P.krit){d*=P.kritX;krit=true;if(w.ich)Vi.krit=1}z.hp-=d}else z.hp-=w.mega?9:1;laut.klatsch(z.art==='pascha'?.6:zuf(.9,1.15));if(S.wahl===2)laut.holz();stern(p,z.art==='pascha'?1.7:.55+radius(z)*.6);wackel=Math.max(wackel,z.art==='pascha'?.35:.16);wucht=Math.max(wucht,.35);film.uniforms.mitte.value.set(schirm(p,ZS).x/B,1-ZS.y/H);
  if(!ruhig)halt=z.art==='pascha'?.045:.03;fetzen(p,z.art==='pascha'?7:8,a.f,.7+radius(z)*.35);P.stat[z.art]=(P.stat[z.art]||0)+(z.hp<=0?1:0);comic(p,z.art==='pascha'?1.6:.6+radius(z)*.5,krit);einschlag(p,z.art==='pascha'?1.7:.55+radius(z)*.5,krit?'#ff8ad0':'#fff0c8');
  if(z.hp>0){if(z.art==='pascha'){z.zuck=w.auto?.35:1;bossBalken(z);geben(krit?450:150,p,krit?'KRİTİK!':wahl(KNALL),krit)}else{pop(p,'Çat!','noch einer!');z.v*=1.5;laut.blech()}abprall(z,p,w);return}
  z.leben=false;z.aus=0;laut[a.laut]();const nah=z.d||Math.hypot(z.o.g.position.x,z.o.g.position.z),pt=a.p*(1+(z.art==='pascha'?0:nah/28));
  z.fv=V((z.s||0)*zuf(1,3),zuf(3,6),-zuf(2,5));z.fw=V(zuf(-9,9),zuf(-6,6),zuf(-9,9));if(z.art==='flamingo')z.luft=1;
  if(z.art==='pascha'){geben(20000*(S.tag%5?1:3),p,z.bart.a==='pascha'?'Paşa ade!':'Tamam, tschüss!',true);S.paschas++;paschaDa=null;P.paschaK=1;$('boss').hidden=true;sag('bossweg',true);ton.stimmung(1);wackel=1;wucht=1;laut.knall();fetzen(p,60,a.f,2,7,2.4);A.z.jubel=2.4;feuerwerk(9);P.sieg=2.8;const rest=Math.max(0,Math.floor(P.zeit));P.bonus=rest*1500*P.geld;P.punkte+=P.bonus;setTimeout(()=>modus==='spiel'&&ansage(`Tag ${S.tag} geschafft!`,rest?`${rest} Sekunden übrig: +${zahl(P.bonus)} ₺`:''),250)}
  else{geben(pt,p,z.art==='moewe'?'Simit!':({kraehe:'Altın!',liege:'Meins!',flamingo:'Pfffft!',doener:'Mit scharf!',teppich:'Sonderpreis!',flug:'Werbepause!'})[z.art]||wahl(KNALL),z.art==='kraehe'||pt>700);
    if(z.art==='kraehe'){laut.gold();sag('gold',true);for(let i=0;i<26;i++)funke(p,V(zuf(-4,4),zuf(0,6),zuf(-3,3)),'#ffc83a',.15,1,{fall:9,hell:2})}
    else if(z.art==='ballon')bonus(p);else if(z.art==='doener'||z.art==='flug'){sag(z.art,false);wackel=.5;for(let i=0;i<40;i++)funke(p,V(zuf(-7,7),zuf(-4,7),zuf(-3,3)),wahl(['#ffd23a','#ff7a2a','#ff3a1a']),zuf(.2,.6),.6,{fall:5,hell:2.4});fetzen(p,24,a.f,1.3,6,6)}else if(SPRUCH[z.art]&&z.art!=='ball'&&Math.random()<.5)sag(z.art,false);else if(z.art==='moewe')sag('simit',false,'wut');else if(z.art==='drohne'){sag('drohne',false);for(let i=0;i<24;i++)funke(p,V(zuf(-5,5),zuf(-2,5),zuf(-3,3)),wahl(['#ffd23a','#ff7a2a']),.1,.6,{fall:6,hell:2.4});for(let i=0;i<8;i++)funke(p,V(zuf(-1,1),zuf(1,3),0),'#40363a',.5,.9,{wachs:1.4,a:.55})}
    else if(Math.random()<.3)sag('treffer',false)}
  if(TERLIK[S.wahl].kreis&&!w.kette&&!w.auto){for(const q of[...ziele])if(q!==z&&q.leben&&q.art!=='katze'&&q.o.g.position.distanceTo(p)<TERLIK[S.wahl].kreis)getroffen(q,mitte(q),{frei:1,kette:1})}
  abprall(z,p,w)}
const ZS={};
function abprall(z,p,w){if(!TERLIK[S.wahl].prall||w.kette||w.frei)return;let b=null,bd=16;for(const q of ziele)if(q!==z&&q.leben&&q.art!=='katze'){const d=q.o.g.position.distanceTo(p);if(d<bd){bd=d;b=q}}if(b){werfen(p.clone(),mitte(b),b,null,.8,true);laut.holz()}}
function angestossen(a,p,w){if(!w.frei){P.letzt=T}const o=a.o;let pt=0,wort='Pat!';
  if(a.art==='waesche'){a.hh.w-=5.5;laut.platsch();staub(p,'#fff',5,.6);folgeAus();pop(p,'Eyvah!','','x');sag('waesche',true,'schreck');return}
  if(a.art==='schuessel'){laut.blech();a.dreh=(a.dreh||0)+22;pt=80;wort='Yayın yok!'}
  if(a.art==='topf'){laut.topf();a.hin=1;pt=120;wort='Şangır!';fetzen(p,14,['#c4613c','#4d8a3d','#ff5d7a','#7a4a2a'],.7);staub(p,'#8a5a3a',8,.6);o.visible=false}
  if(a.art==='melone'){laut.platsch();a.hin=1;pt=150;wort='Karpuz!';o.visible=false;fetzen(p,14,['#e9283d','#ff5a5a','#2f7a35','#e9283d'],.75,5,9);for(let i=0;i<24;i++)funke(p,V(zuf(-4,4),zuf(1,5),zuf(-2,4)),i%5?'#ff3a4a':'#2a1410',.13,.8,{fall:11})}
  if(a.art==='schild'){laut.blech();a.schw=1;pt=100;wort='Garantie weg!'}
  if(a.art==='disko'){laut.bonus();a.dreh=30;pt=600;wort='Disko Disko!';for(let i=0;i<50;i++)funke(p,V(zuf(-8,8),zuf(-6,8),zuf(-3,6)),wahl(['#ff4ab0','#3ad0ff','#ffe23a','#8aff6a']),.7,1.1,{hell:2.6})}
  if(a.art==='flamingo'){laut.pfft();a.dreh=18;pt=400;wort='Quiiietsch!'}
  if(a.art==='faehre'){laut.horn();pt=500;wort='Arrr, Abi!';for(let i=0;i<14;i++)funke(o.position.clone().add(V(-.6,9,0)),V(zuf(-1,1),zuf(2,5),0),'#fff',2,1.6,{wachs:2.4,a:.6})}
  stern(p,.6);wackel=Math.max(wackel,.1);P.wut=Math.min(100,P.wut+2.5);geben(pt,p,wort)}
function bonus(p){laut.bonus();const k=P.bonusN=((P.bonusN??Math.random()*3|0)+1)%3;if(k===0){P.cay=6;ansage('Çay!','Alles läuft langsamer');sag('cay',true)}else if(k===1){P.doppel=9;ansage('Baklava!','Doppelte Punkte')}else{P.zeit+=8;ansage('+8 Sekunden','Nazar beschützt dich')}}
function nachlegen(){if(P.laden>0||P.schuss>=TERLIK[S.wahl].schuss)return;P.laden=TERLIK[S.wahl].flott?.16:.62;P.ladeN=-1;$('schrank').classList.add('auf');$('nach').hidden=true}
function regen(){if(modus!=='spiel'||P.wut<100)return;P.wut=0;P.regen=5;P.regenT=0;laut.regen();ton.jubelruf();ansage('Terlik yağmuru!','Es regnet Schlappen');sag('regen',true,'wut');ton.stimmung(2);wucht=.8;A.z.jubel=1.2}
let riese=null;function mega(){S.z.mega=(S.z.mega||0)+1;const o=terlik(S.wahl);o.scale.setScalar(44*F.megaGroesse(S));o.rotation.set(.5,.5,.2);szene.add(o);const w=yaw;riese={o,t:0,a:ort(w,30,46),b:ort(w,26,3)};laut.rakete();ansage('MEGA-TERLİK!','Extra groß, ohne Aufpreis')}
function megaTick(dt){if(!riese)return;const r=riese;r.t+=dt;const k=Math.min(1,r.t/.75);r.o.position.lerpVectors(r.a,r.b,k*k);r.o.rotation.x=.5+k*.75;if(r.t>.75&&!r.bumm){r.bumm=1;laut.knall();laut.klatsch(.4);einschlag(r.b,7,'#ffd89a');for(const z of[...ziele])if(z.leben&&z.art!=='katze'){getroffen(z,mitte(z),{frei:1,kette:1,mega:1,dmg:F.megaSchaden(S)})}wackel=1;wucht=1;film.uniforms.mitte.value.set(.5,.45);for(const h of W.waesche)h.w-=9;for(let i=0;i<70;i++){const a=i/70*6.283;funke(r.b.clone().add(V(0,-3,0)),V(Math.cos(a)*zuf(12,24),zuf(1,7),Math.sin(a)*zuf(8,16)),i%3?'#f3dcb8':'#fff',2.2,1.1,{wachs:3,a:.6,br:2.4})}}
  if(r.t>1.15){r.o.position.y+=dt*48*(r.t-1);r.o.rotation.z+=dt*2}if(r.t>2.1){szene.remove(r.o);riese=null}}
let raketen=[];function feuerwerk(n){for(let i=0;i<n;i++)raketen.push({t:.2+i*.32})}
function feuerTick(dt){for(let i=raketen.length-1;i>=0;i--){const r=raketen[i];r.t-=dt;if(r.t<0){raketen.splice(i,1);const p=ort(yaw+zuf(-.5,.5)*Math.min(1,sichtWinkel()*1.7),zuf(38,55),zuf(14,24)),c=wahl(['#ff4a5a','#ffd23a','#3ad0d8','#ff8fd0','#fff']);if(Math.random()<(r.leise?.12:.6))laut.knall();for(let k=0;k<70;k++){const v=V(zuf(-1,1),zuf(-1,1),zuf(-1,1)).normalize().multiplyScalar(zuf(11,14));funke(p,v,k%4?c:'#fff',.62,zuf(1,1.7),{fall:4,hell:3,br:1.4})}}}}

/* ---------- Anzeige ---------- */
function pop(p,a,b='',k=''){schirm(p,ZS);const d=document.createElement('div');d.className='pop '+k;d.style.cssText=`--x:${klemm(ZS.x,70,B-70)}px;--y:${klemm(ZS.y-20,90,H-90)}px;--a:${zuf(-12,12)}deg`;d.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;d.append(s)}document.body.append(d);setTimeout(()=>d.remove(),860)}
function ansage(a,b){const d=document.createElement('div');d.className='an';const s=document.createElement('span');s.textContent=a;d.append(s);if(b){const q=document.createElement('small');q.textContent=b;d.append(q)}$('ansage').replaceChildren(d);setTimeout(()=>d.remove(),1500)}
const BILD=[['#4a2418','#7c1428','#f0b64a'],['#ffd9e6','#ff7fae','#ffc4da'],['#a8703a','#5b2a1a','#e9c46a'],['#1b57c4','#f7f7f2','#1b57c4'],['#e9b93c','#f7cf58','#c9202f'],['#3a1a12','#ff6a1a','#ffe27a'],['#c9d2ea','#ff7ac8','#7ae0ff'],['#2b1a6a','#5a3ad0','#7fe0ff']];
const icon=i=>{const[a,b,c]=BILD[i];return`<svg viewBox="0 0 50 80" aria-hidden="true"><path d="M25 2C42 2 47 21 43 40C40 53 43 78 25 78S10 53 7 40C3 21 8 2 25 2Z" fill="${a}" stroke="#2a0c10" stroke-width="3"/><path d="${i===1?'M4 30Q0 22 8 20Q10 10 19 14Q25 6 32 13Q42 10 42 20Q50 23 46 31Q50 40 42 42Q36 48 28 43Q20 49 13 42Q3 42 4 30Z':'M5 22C10 8 40 8 45 22L43 42C34 34 16 34 7 42Z'}" fill="${b}" stroke="#2a0c10" stroke-width="3" stroke-linejoin="round"/>${i===3?'<path d="M7 25Q25 13 43 25M8 34Q25 22 42 34" stroke="#1b57c4" stroke-width="4" fill="none"/>':`<circle cx="25" cy="24" r="4.5" fill="${c}" stroke="#2a0c10" stroke-width="2"/>`}</svg>`};
function schrank(){const n=TERLIK[S.wahl].schuss,r=$('reihe');if(r.childElementCount!==n||r.dataset.a!=S.wahl){r.innerHTML=icon(S.wahl).repeat(n);r.dataset.a=S.wahl}[...r.children].forEach((e,i)=>e.classList.toggle('leer',i>=P.schuss));$('nach').hidden=!(P.schuss===0&&P.laden<=0)}
function regal(){const o=S.gesamt;$('regal').innerHTML=TERLIK.map((t,i)=>`<button data-i="${i}" aria-pressed="${i===S.wahl}" class="${o<t.ab?'zu':''}" aria-label="${t.name}${o<t.ab?', gesperrt':''}">${icon(i)}</button>`).join('');info(S.wahl);$('best').textContent=S.runden?`${zahl(S.lira)} ₺ auf Tasche`:'Tippen wirft. Die Katze ist tabu.';$('los').textContent=S.tag>1||S.runden?`Tag ${zahl(S.tag)} starten`:'Los, wirf!'}
/* ---------- Teyzen auf den Nachbardächern ---------- */
function teyzenHolen(){const s=F.stufe(S,'teyze'),n=s>=10?2:s?1:0;while(tanten.length<n){const i=tanten.length,m=teyze(i);m.schlappen(i?1:2);m.g.scale.setScalar(1.4);const d=W.daecher[i],p=W.dachPunkt(d,i?-.34:.34,.34);p.y-=.12;m.g.position.copy(p);m.g.userData.y=p.y;m.g.userData.dreh=Math.PI+(i?.35:-.35);m.z.ziel={laune:.6,wut:.5};m.g.rotation.y=m.g.userData.dreh;szene.add(m.g);const k=new THREE.Mesh(kiG,kiM);k.position.set(p.x,p.y-.35,p.z);k.castShadow=k.receiveShadow=true;szene.add(k);tanten.push({m,ph:i*2})}tanten.forEach((t,i)=>t.m.g.visible=i<n)}
const kiG=new THREE.CylinderGeometry(.72,.8,.8,24),kiM=new THREE.MeshStandardMaterial({color:'#e9c9a0',roughness:.9});
function tantenTick(dt){for(const t of tanten)if(t.m.g.visible)t.m.tick(T+t.ph,dt)}
/* ---------- Ausbau ---------- */
let wie=1;
function ausbau(){$('geld').textContent=zahl(S.lira)+' ₺';$('wie').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w==wie));
  $('up').replaceChildren(...F.UP.map(u=>{const s=F.stufe(S,u.id),m=F.menge(S,u,wie),b=document.createElement('button'),ok=m.sum<=S.lira;b.dataset.u=u.id;b.className=ok?'':'arm';b.setAttribute('aria-disabled',!ok);const z=(t,k)=>{const e=document.createElement('span');e.textContent=t;if(k)e.className=k;return e};b.append(z(u.n,'n'),z('Stufe '+zahl(s),'s'),z(u.w(s,S),'w'),z((m.n>1?`+${zahl(m.n)} für `:'')+zahl(m.sum)+' ₺','p'));return b}));
  const p=F.perlenBei(S),b=$('bayram');b.hidden=S.tagMax<F.BAYRAM_AB&&!S.perlen;b.classList.remove('sicher');b.disabled=!p;b.textContent=p?`Bayram feiern: +${zahl(p)} Nazar-Perlen`:`${zahl(S.perlen)} Nazar-Perlen (ab Tag ${F.BAYRAM_AB} gibt es neue)`;$('perlen').textContent=S.perlen?`${zahl(S.perlen)} Nazar-Perlen: Schaden und Einnahmen ×${F.kurz(F.perlenF(S))}`:''}
function info(i){const t=TERLIK[i],o=S.gesamt>=t.ab;$('info').replaceChildren(Object.assign(document.createElement('b'),{textContent:t.name}),document.createTextNode(o?` – ${t.sub}. ${t.info[0].toUpperCase()+t.info.slice(1)}.`:` – noch ${zahl(t.ab-S.gesamt)} ₺ verdienen. ${t.info[0].toUpperCase()+t.info.slice(1)}.`))}
const TON=()=>`<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z" fill="#c9202f"/><path d="${S.ton?'M16 8q4 4 0 8M18.500 5q7 7 0 14':'M16 9l6 6M22 9l-6 6'}" stroke="#c9202f" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
function tonBild(){document.querySelectorAll('.ton').forEach(b=>{b.innerHTML=TON();b.setAttribute('aria-pressed',S.ton)})}

/* ---------- Ablauf ---------- */
const zeig=(i,a)=>$(i).classList.toggle('weg',!a);
function aufraeumen(){zankQ=[];for(const z of ziele)z.lose?szene.remove(z.o.g):bring(z.lag||z.art,z.o);ziele=[];for(const w of wuerfe)szene.remove(w.o);wuerfe=[];paschaDa=null;if(riese){szene.remove(riese.o);riese=null}$('boss').hidden=true;raketen=[];for(const a of W.anstoss)if(a.hin){a.hin=0;a.o.visible=true}}
function starten(){ton.start();ton.laut(S.ton);ton.musik();ton.stimmung(1);ton.lied(S.tag);aufraeumen();neu();P.schwer=0;P.schuss=TERLIK[S.wahl].schuss;A.schlappen(S.wahl);modus='spiel';yaw=yawZ=0;kamS=1;zeig('titel',false);zeig('ende',false);zeig('hud',true);schrank();$('kombo').textContent='';$('bonus').textContent='';const ta=F.tagArt(S.tag);W.wetterlage(ta.s);teyzenHolen();$('tag').textContent='Tag '+zahl(S.tag);ansage('Tag '+zahl(S.tag),S.runden?wahl(WETTER[ta.s]||[ta.t]):'Triff alles außer der Katze. Dann kommt der Boss.');setTimeout(()=>sag('start',true,'wut'),350);window.dispatchEvent(new CustomEvent('terlik-start'))}
function titel(){modus='titel';aufraeumen();W.wetterlage('normal');teyzenHolen();W.stufe(S.tagMax);kamS=0;ton.stimmung(0);A.schlappen(S.wahl);zeig('ende',false);zeig('pause',false);zeig('hud',false);zeig('titel',true);regal();A.z.ziel={laune:.85,wut:.1};$('blase').classList.add('zu')}
function verbuchen(){for(const k in P.stat)if(P.stat[k])S.z[k]=(S.z[k]||0)+P.stat[k];P.stat={};const n=Math.round(P.punkte);S.lira=Math.min(1e300,S.lira+n);S.gesamt=Math.min(1e300,S.gesamt+n);S.runden++;S.treffer+=P.treffer;S.best=Math.max(S.best,n);P.punkte=0;return n}
function schluss(sieg){if(P.fertig)return;P.fertig=true;modus='ende';laut.ende();ton.stimmung(0);kamS=0;const vor=S.gesamt,re=P.punkte>S.best&&S.runden>0,quote=P.wuerfe?Math.round(Math.min(1,P.treffer/P.wuerfe)*100):0,tag=S.tag,boss=F.bossVon(tag),n=verbuchen();let sp=0;if(sieg){sp=F.sprung(S);S.tag+=sp;S.tagMax=Math.max(S.tagMax,S.tag)}sichern();W.stufe(S.tagMax);zeig('hud',false);$('blase').classList.add('zu');
  $('eT').textContent=sieg?`Tag ${zahl(tag)} geschafft!`:`${boss.name} ist entwischt`;
  $('eU').textContent=sieg?(sp>1?`Boss weggepustet. Du überspringst ${sp-1} ${sp===2?'Tag':'Tage'}.`:tag%5===0?'Großer Boss besiegt, dreifache Beute.':wahl(brav(SIEG))):`Noch ${zahl(Math.max(1,Math.ceil(P.rest||F.bossHP(tag))))} Trefferpunkte. ${wahl(brav(PLEITE))}`;
  $('eR').textContent=`${quote} % getroffen, längste Serie ${P.max}${re?', neuer Rekord!':''}`;
  const fr=TERLIK.findIndex(t=>t.ab>vor&&t.ab<=S.gesamt);$('neu').hidden=fr<0;if(fr>=0)$('neu').innerHTML=icon(fr)+`<span>Neu im Regal: ${TERLIK[fr].name}</span>`;$('ernte').hidden=false;$('nochmal').textContent=`Tag ${zahl(S.tag)} starten`;ausbau();
  A.z.ziel=sieg?{laune:1,wut:0}:{laune:-.4,wut:.7};launeZeit=99;A.z.jubel=sieg?2.2:0;if(sieg){feuerwerk(6);ton.jubelruf()}let t0=performance.now();const zl=()=>{const k=Math.min(1,(performance.now()-t0)/900);$('eP').textContent='+'+zahl(n*(1-(1-k)**3))+' ₺';if(k<1)requestAnimationFrame(zl)};setTimeout(()=>{if(modus!=='ende')return;zeig('ende',true);t0=performance.now();zl()},sieg?600:300)}
function ladenAuf(){modus='laden';zeig('titel',false);$('eT').textContent='Ayşe baut aus';$('eU').textContent=S.k.basar?`Basarstand: ${zahl(F.basarSek(S)*3600)} ₺ pro Stunde, bis zu 8 Stunden ohne dich.`:'Alles ohne Obergrenze. Wie das Buffet.';$('eR').textContent='';$('neu').hidden=true;$('ernte').hidden=true;$('nochmal').textContent=`Tag ${zahl(S.tag)} starten`;ausbau();zeig('ende',true)}
const stoppRede=()=>{try{speechSynthesis.cancel()}catch(e){}};
function songName(){$('song').textContent='♪ '+ton.titel()}
function anhalten(b){if(b){songName();witz();fluchBild();stoppRede()}if(b&&modus==='spiel'){modus='pause';zeig('pause',true);ton.pause(true)}else if(!b&&modus==='pause'){modus='spiel';zeig('pause',false);ton.pause(false)}}

let zankI=Math.random()*ZANK.length|0;
function maulTick(dt){if(zankQ.length&&spruchZeit<=0){const[w,a,b]=zankQ.shift();blase([a,b],w?FERN:'',!w);if(!w){A.z.ziel={laune:-.5,wut:.9};launeZeit=1.8}}
  if((P.zankT=(P.zankT??zuf(12,17))-dt)<0&&spruchZeit<=0&&!P.sieg&&P.zeit>6){P.zankT=zuf(17,25);let n=0;do zankI=(zankI+1)%ZANK.length;while(!S.fluch&&ZANK[zankI].some(z=>/PİİP/.test(z[1]))&&n++<20);zankQ=[...ZANK[zankI]]}
  if(!P.wetterS&&P.zeit<66&&spruchZeit<=0&&SPRUCH[W.stimmung]){P.wetterS=1;sag(W.stimmung,false)}
  if(P.treffer!==P.tAlt){P.tAlt=P.treffer;P.ruhe=0}else if((P.ruhe=(P.ruhe||0)+dt)>7&&P.regen<=0&&!P.sieg){P.ruhe=0;sag('pennen',false,'wut')}
  if(!P.eile&&P.zeit<11&&!P.sieg){P.eile=1;sag('eile',false,'wut')}}
function stups(){if(modus!=='spiel'||Date.now()-stups.t<650)return;stups.t=Date.now();stups.n=(stups.n||0)+1;sag(stups.n%3?'stups':'fluch',true,'wut');wackel=Math.max(wackel,.12)}stups.t=0;
function witz(){const l=brav(WITZ),w=l[witz.i=((witz.i??Math.random()*l.length|0)+1)%l.length],e=$('witz');e.replaceChildren(Object.assign(document.createElement('b'),{textContent:w[0]}),Object.assign(document.createElement('span'),{textContent:'Tippen für die Pointe'}));e.className='';e.onclick=()=>{if(e.className==='auf'){laut.klick();witz();return}e.className='auf';e.children[1].textContent=w[1];laut.trommel()}}
function fluchBild(){$('fluchen').textContent='Fluchen: '+(S.fluch?'an':'aus');$('fluchen').setAttribute('aria-pressed',S.fluch)}
function spielTick(dt){maulTick(dt);const lang=P.cay>0?.42:1,dz=dt*lang;P.zeit-=dt;P.schwer=klemm(1-P.zeit/75);if(P.sieg>0&&(P.sieg-=dt)<=0){schluss(true);return}P.punkte+=F.basarSek(S)*dt;const ze=Math.max(0,Math.ceil(P.zeit));if(ze!==P.ze){P.ze=ze;$('zeit').textContent=Math.max(0,ze);$('zeit').classList.toggle('knapp',ze<=10);if(ze<=5&&ze>0&&!P.sieg)laut.tick()}
  if(P.punkte!==P.pz){P.pz=P.punkte;$('punkte').textContent=zahl(P.punkte)}$('regen').style.setProperty('--w',P.regen>0?P.regen*20:P.wut);$('regen').classList.toggle('voll',P.wut>=100);
  P.cay=Math.max(0,P.cay-dt);P.doppel=Math.max(0,P.doppel-dt);const bn=(P.cay>0?`<span>Çay ${Math.ceil(P.cay)}</span>`:'')+(P.doppel>0?`<span>Baklava ×2 ${Math.ceil(P.doppel)}</span>`:'');if(bn!==P.bn)$('bonus').innerHTML=P.bn=bn;
  if(P.laden>0){P.laden-=dt;const n=TERLIK[S.wahl].schuss,k=Math.floor((1-P.laden/(TERLIK[S.wahl].flott?.16:.62))*4);if(k!==P.ladeN&&k<4){P.ladeN=k;laut.laden(k)}if(P.laden<=0){P.schuss=n;$('schrank').classList.remove('auf');schrank()}}
  // Nachschub
  P.naechst-=dz;const voll=ziele.filter(z=>z.leben).length;if(P.naechst<=0&&voll<(P.regen>0?14:hoch?6:8)){P.naechst=(P.regen>0?.18:misch(.95,.5,P.schwer))*zuf(.7,1.3);const q=Math.random();if(q<.2)flieger('taube');else if(q<.4)flieger('moewe',{d:wahl([10,14,20,27])});else if(q<.53)laeufer('socke');else if(q<.62)flieger('drohne',{d:wahl([11,15,20]),v:.17});else if(q<.76)flieger('liege',{d:wahl([9,12,17,23]),v:.19});else if(q<.89)flieger('flamingo',{d:wahl([9,12,17]),v:.13});else flieger('teppich',{d:wahl([10,14,19]),v:.2,stoss:1})}
  if((P.katze-=dz)<0){P.katze=zuf(9,14);laeufer('katze')}if((P.ballon-=dz)<0){P.ballon=zuf(17,23);flieger('ballon',{d:10,v:.13,y:zuf(2.4,3.6)})}if((P.gold-=dz)<0){P.gold=zuf(19,27);flieger('kraehe',{d:wahl([14,18]),v:.42,stoss:1});laut.kraeh()}if((P.doener-=dz)<0){P.doener=zuf(13,19);flieger('doener',{d:wahl([12,16]),v:.5});laut.rakete()}if((P.flug-=dz)<0){P.flug=zuf(24,30);const f=flieger('flug',{d:26,v:.13,y:hoch?10.5:8.8});f.o.neu()}if((P.ball-=dz)<0){P.ball=zuf(12,18);if(!paschaDa)fussball()}
  if(!P.boss&&P.zeit<38){P.boss=1;pascha()}
  if(P.takt&&(P.tZeit-=dt)<0){P.tZeit=1/P.takt*zuf(.75,1.25);const l=ziele.filter(z=>z.leben&&z.art!=='katze'&&!z.lose),q=tanten.filter(t=>t.m.g.visible);if(l.length&&q.length){const te=wahl(q),z=paschaDa&&Math.random()<.65?paschaDa:wahl(l);te.m.wirf();te.m.arme[0].ha.updateWorldMatrix(true,false);const w=werfen(V(0,-.1,.05).applyMatrix4(te.m.arme[0].ha.matrixWorld),mitte(z),z,null,1.15,true);w.auto=1;w.dmg=P.tDmg;w.t=-te.m.HOLT;w.o.visible=false;w.los=()=>{te.m.arme[0].ha.updateWorldMatrix(true,false);return V(0,-.1,.05).applyMatrix4(te.m.arme[0].ha.matrixWorld)};if(Math.random()<.25)laut.wurf()}}
  if(W.stimmung==='bayram'&&Math.random()<dt*.35)raketen.push({t:0,leise:1});
  if(paschaDa&&P.zeit<2.2&&!P.sieg&&!P.paschaFlucht){P.paschaFlucht=paschaDa.t;sag('flucht',true,'wut');P.rest=paschaDa.hp}
  if(P.regen>0){P.regen-=dt;P.regenT-=dt;if(P.regenT<0){P.regenT=.055;const l=ziele.filter(z=>z.leben&&z.art!=='katze'&&!z.anv);const z=Math.random()<.55?wahl(l):null;const zi=z?mitte(z):ort(yaw+zuf(-1,1)*(sichtWinkel()+.05),zuf(8,26),zuf(-3,0));if(z&&z.art!=='pascha')z.anv=1;werfen(zi.clone().add(V(zuf(-2,2),zuf(12,16),zuf(0,4))),zi,z,null,1.3,true).dmg=P.dmg*.5}if(P.regen<=0){ton.stimmung(paschaDa?2:1);mega()}}
  if(P.folge&&T-P.letzt>4&&P.regen<=0)folgeAus();
  gegnerTick(dt,dz);W.setz(sanft((75-Math.min(75,P.zeit))/60));if(P.zeit<=0&&!P.sieg)schluss(false)}
function gegnerTick(dt,dz){for(let i=ziele.length-1;i>=0;i--){const z=ziele[i];z.t+=dz;if(z.leben){z.tick(dz);z.o.tick(z.t+(z.ph||0));if(z.weg){ziele.splice(i,1);z.lose?szene.remove(z.o.g):bring(z.lag||z.art,z.o);if(z===paschaDa){paschaDa=null;$('boss').hidden=true}}}
    else{z.aus+=dt;if(z.luft){z.fv.set(Math.sin(z.aus*17)*13,Math.cos(z.aus*13)*9+3,Math.sin(z.aus*9)*6);z.o.g.scale.multiplyScalar(1-dt*1.5);z.o.g.rotation.y+=dt*20;funke(z.o.g.position,V(zuf(-1,1),zuf(-1,1),0),'#ffd0e4',.3,.4,{a:.6})}else z.fv.y-=13*dt;z.o.g.position.addScaledVector(z.fv,dt);z.o.g.rotation.x+=z.fw.x*dt;z.o.g.rotation.z+=z.fw.z*dt;if(z.aus>1.5||z.lose){ziele.splice(i,1);z.lose?szene.remove(z.o.g):bring(z.lag||z.art,z.o)}}}}

/* ---------- Visier ----------
   Der Punkt sitzt immer genau am Zeiger. Der Ring rastet auf das Ziel ein, das der Wurf wirklich trifft (gleiche Suche wie wurf). */
const Vi={x:0,y:0,rx:0,ry:0,r:30,an:false,maus:false,finger:0,z:null,rast:0,stoss:0,treff:0,krit:0,fehl:0,dreh:0};
const vR=$('ring'),vP=$('punkt'),vG=240,vx=vR.getContext('2d');let vD=0;
function visierOrt(){vP.style.transform=`translate(${Vi.x}px,${Vi.y}px)`}
function visierTick(dt){const an=modus==='spiel'&&(Vi.maus?Vi.an:Vi.finger>0);document.body.classList.toggle('zielt',modus==='spiel'&&Vi.maus);vP.hidden=!an||!Vi.maus;vR.hidden=!an;Vi.finger=Math.max(0,Vi.finger-dt);for(const k of['stoss','treff','krit','fehl'])Vi[k]=Math.max(0,Vi[k]-dt*(k==='stoss'?5:3));if(!an){Vi.z=null;return}
  const z=Vi.maus?suche(Vi.x,Vi.y):(Vi.z&&Vi.z.leben&&!Vi.z.weg?Vi.z:null),neu=z&&z!==Vi.z;Vi.z=z;if(neu)Vi.dreh=.8;if(z&&z.art!=='katze'&&P.schuss>0&&P.laden<=0)A.z.bereit=Math.max(A.z.bereit,.35);
  let tx=Vi.x,ty=Vi.y,tr=27;if(z){const m=mitte(z);schirm(m,ZS);tx=ZS.x;ty=ZS.y;tr=klemm(radius(z)*H/2/Math.tan(kam.fov*Math.PI/360)/m.distanceTo(kam.position)*1.08,25,100)}
  Vi.rast+=((z?1:0)-Vi.rast)*Math.min(1,dt*18);const f=Math.min(1,dt*(z?26:40));Vi.rx+=(tx-Vi.rx)*f;Vi.ry+=(ty-Vi.ry)*f;Vi.r+=(tr-Vi.r)*Math.min(1,dt*20);Vi.dreh*=Math.exp(-dt*11);
  vR.style.transform=`translate(${Vi.rx-vG/2}px,${Vi.ry-vG/2}px)`;visierBild(z)}
function visierBild(z){const dp=Math.min(2,devicePixelRatio||1);if(vD!==dp){vD=dp;vR.width=vR.height=vG*dp}const c=vx,n=TERLIK[S.wahl].schuss,boese=z&&z.art==='katze',gold=z&&(z.art==='ballon'||z.art==='kraehe'),R=Vi.r+Vi.stoss*9+Vi.fehl*3,farbe=boese?'#ff4d3d':gold?'#ffc83a':z?'#ff5a1f':'#fff3dc';
  c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,vG,vG);c.translate(vG/2,vG/2);c.globalAlpha=Vi.maus?1:Math.min(1,Vi.finger*3);c.lineCap='round';c.lineJoin='round';
  const strich=(pfad,b,f)=>{c.beginPath();pfad();c.strokeStyle='#3b0f16';c.lineWidth=b+4;c.stroke();c.strokeStyle=f;c.lineWidth=b;c.stroke()};
  if(boese){strich(()=>{c.arc(0,0,R,0,7)},5,farbe);strich(()=>{c.moveTo(-R*.707,-R*.707);c.lineTo(R*.707,R*.707)},5,farbe)}
  else if(P.laden>0){const k=1-P.laden/(TERLIK[S.wahl].flott?.16:.62);strich(()=>{c.arc(0,0,R,0,7)},4,'#8d6a52');strich(()=>{c.arc(0,0,R,-1.571,-1.571+6.283*klemm(k,.02,1))},4,'#ffc83a')}
  else{c.save();c.rotate(Vi.dreh);const w=misch(.52,.4,Vi.rast);for(let i=0;i<4;i++){const a=i*1.5708+.7854;strich(()=>{c.arc(0,0,R,a-w,a+w)},misch(3.5,5,Vi.rast),farbe)}
    // Pfeilspitzen schnappen beim Einrasten nach innen
    for(let i=0;i<4;i++){c.save();c.rotate(i*1.5708);const q=R+misch(7,1,Vi.rast);c.beginPath();c.moveTo(q-8,0);c.lineTo(q+5,-6);c.lineTo(q+5,6);c.closePath();c.strokeStyle='#3b0f16';c.lineWidth=4;c.stroke();c.fillStyle=farbe;c.fill();c.restore()}c.restore()
    // Vorrat als Perlen unter dem Ring
    if(Vi.maus){const s=Math.min(.2,2/n),o=R+15;for(let i=0;i<n;i++){const a=1.5708+(i-(n-1)/2)*-s;c.beginPath();c.arc(Math.cos(a)*o,Math.sin(a)*o,i<P.schuss?2.9:1.8,0,7);c.fillStyle='#3b0f16';c.strokeStyle='#3b0f16';c.lineWidth=3;c.stroke();c.fillStyle=i<P.schuss?'#ffc83a':'#a5937c';c.fill()}}}
  if(Vi.treff>0){const q=1-Vi.treff,a=R*.55+q*16,b=a+13,k=Vi.krit>0;c.globalAlpha*=Math.min(1,Vi.treff*2);for(const[x,y]of[[1,1],[1,-1],[-1,1],[-1,-1]])strich(()=>{c.moveTo(x*a*.707,y*a*.707);c.lineTo(x*b*.707,y*b*.707)},k?7:5,k?'#ff4fa0':'#ffffff')}
  c.globalAlpha=1}
/* ---------- Kamera ---------- */
const pT=V(),pS=V(),bT=V(),bS=V();
function kamera(dt){kamK+=((kamS?1:0)-kamK)*Math.min(1,dt*3.4);const k=sanft(kamK),h=hoch;yawZ=klemm(yawZ,-.62,.62);yaw+=(yawZ-yaw)*Math.min(1,dt*(handy?5:4));pit+=(pitZ-pit)*Math.min(1,dt*4);if(modus!=='spiel'&&modus!=='pause')yawZ=0;
  const en=modus==='ende'||modus==='laden';h?(pT.set(.1,1.75,4.3),bT.set(.0,en?.42:1.38,0)):(pT.set(.78,1.72,3.1),bT.set(.78,1.46,0));pT.x+=Math.sin(T*.35)*.05;pT.y+=Math.sin(T*.5)*.02;
  const ox=h?.42:.95,oy=h?2.75:2.45,oz=h?3.7:3.15;pS.set(ox,oy,oz).applyAxisAngle(V(0,1,0),-yaw);const bl=V(ox*(h?.5:1),oy-(h?.55:1.0)+pit*6,-12).applyAxisAngle(V(0,1,0),-yaw);
  kam.position.lerpVectors(pT,pS,k);bS.lerpVectors(bT,bl,k);kam.fov=misch(h?44:40,h?66:50,k)+wucht*2.5;kam.updateProjectionMatrix();
  if(wackel>0&&!ruhig){const s=wackel*wackel*.22;kam.position.x+=zuf(-s,s);kam.position.y+=zuf(-s,s)}kam.lookAt(bS);kam.updateMatrixWorld();
  // Mama dreht sich mit
  A.g.userData.dreh=misch(h?.05:.18,Math.PI-yaw,k);A.g.position.x=misch(0,h?-.25:-.2,k);A.g.position.z=misch(0,-.1,k)}

/* ---------- Schleife ---------- */
let alt=0,messZ=0,mess=[],stufeQ=0;
function bild(ms){requestAnimationFrame(bild);const echt=(ms-alt)/1000,roh=Math.min(.1,echt);alt=ms;if(modus==='pause'){return}let dt=Math.min(.05,roh);if(halt>0){halt-=dt;dt*=.08}T+=dt;
  if(document.visibilityState==='visible'&&echt<1.5&&T>1){mess.push(echt);messZ+=echt;if(mess.length>70||messZ>2.5){const m=mess.sort((a,b)=>a-b)[mess.length>>1];mess=[];messZ=0;if(m>.0235&&stufeQ<5&&!window.testlauf){stufeQ++;if(stufeQ===3){W.sonne.shadow.mapSize.set(512,512);W.sonne.shadow.map?.dispose();W.sonne.shadow.map=null}else if(stufeQ===4)glueh.enabled=false;else if(stufeQ===1&&sp.ao){sp.ao=false;sp.spiegel=false}else guete=Math.max(.75,guete*.8);masse()}}}
  schritt(dt);malen()}
function schritt(dt){if(modus==='spiel')spielTick(dt);else if(modus==='ende')gegnerTick(dt,dt);wurfTick(dt);megaTick(dt);comicTick(dt);ringTick(dt);bandTick();tantenTick(dt);feuerTick(dt);teilchenTick(dt);W.tick(T,dt);wackel=Math.max(0,wackel-dt*1.8);wucht=Math.max(0,wucht-dt*2.6);
  for(const a of W.anstoss)if(a.dreh){a.o.rotation.y+=a.dreh*dt;a.dreh*=1-dt*1.1;if(a.dreh<.1)a.dreh=0}else if(a.schw>0){a.schw=Math.max(0,a.schw-dt*.7);a.o.rotation.z=a.rz+Math.sin(T*16)*a.schw*.28}
  if(spruchZeit>0&&(spruchZeit-=dt)<=0)$('blase').classList.add('zu');if(launeZeit>0&&(launeZeit-=dt)<=0)A.z.ziel=modus==='spiel'?{laune:-.15,wut:paschaDa?.85:.5}:{laune:.85,wut:.1};
  if(modus==='ende')W.setz(Math.min(1,W.tag+dt*.3));else if(modus==='titel'||modus==='laden')W.setz(W.tag+(.05-W.tag)*Math.min(1,dt*2));
  kamera(dt);visierTick(dt);A.z.greif=modus==='spiel'?P.laden:0;A.z.leer=modus==='spiel'&&P.schuss<=0&&(P.laden<=0||P.laden>.25);A.z.bx=klemm(mausX*.8,-1,1);A.z.by=klemm(mausY*.5,-1,1);if(modus!=='spiel'){}else{A.z.by=0}A.tick(T,dt);
  if(Math.random()<dt*9)funke(W.dampf,V(zuf(-.05,.05),.35,0),'#ffffff',.08,1.5,{wachs:.13,a:.2,br:.3});W.himmel.position.copy(kam.position);W.himmel.position.y=0}
function malen(){film.uniforms.wucht.value=ruhig?0:Math.min(.55,wucht);film.uniforms.warm.value=P.regen>0?.6:P.doppel>0?.3:0;film.uniforms.zeit.value=T%10;tM.uniforms.h.value=H*guete/2/Math.tan(kam.fov*Math.PI/360);R.info.reset();sp.sonne.copy(W.sonnenRichtung);sp.sonneF.copy(W.sonnenFarbe);const tz=W.tag;sp.kraft=W.stimmung==='gewitter'||W.stimmung==='schnee'?.03:tz>.72?.05:misch(.2,.5,sanft(tz/.45))*(tz>.6?1-sanft((tz-.6)/.12):1)+.02;sp.unscharf=ruhig?0:1-sanft(kamK);sp.fokus=hoch?4.6:3.4;W.wetter.uniforms.h.value=H*guete/2/Math.tan(kam.fov*Math.PI/360);W.himmelLicht.intensity+=0;R.toneMappingExposure=1+W.blitz*1.3;
  gesicht.intensity=(1-kamK)*7*W.tag;if(kamK<1)gesicht.position.set(1.2,2.4,3);R.shadowMap.autoUpdate=!handy||(bildN++&1)===0;C.render();
  if((modus==='spiel'||modus==='pause')&&kamK>.5){ // Mama-Kamera
    const r=camR||(camR=$('cam').getBoundingClientRect());const x=r.left+5,y=r.top+5,b=r.width-10;gesicht.intensity=misch(5.5,7,W.tag);const k=V(.12,1.76,2.35).applyAxisAngle(V(0,1,0),A.g.rotation.y*.0+(Math.PI-yaw)).add(A.g.position);kam2.position.copy(k);kam2.lookAt(A.g.position.x,1.75,A.g.position.z);gesicht.position.copy(k).add(V(0,1.1,0));
    R.setRenderTarget(null);R.shadowMap.autoUpdate=false;R.setScissorTest(true);R.setScissor(x,H-y-b,b,b);R.setViewport(x,H-y-b,b,b);R.setClearColor(spruchZeit>0&&A.z.wut>.6?'#d9402f':'#f2a53a',1);const fo=szene.fog;szene.fog=null;R.clear();R.render(szene,kam2);szene.fog=fo;R.setScissorTest(false);R.setViewport(0,0,B,H)}}
let camR=null,bildN=0;addEventListener('resize',()=>camR=null);
const gesicht=new THREE.PointLight('#fff0da',0,0,1.2);gesicht.layers.enable(1);

/* ---------- Eingabe ---------- */
let mausX=0,mausY=0,zieh=null;const cv=$('b');
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(modus!=='spiel')return;if(e.button===2){nachlegen();return}zieh={x:e.clientX,y:yawZ};Vi.x=e.clientX;Vi.y=e.clientY;Vi.maus=e.pointerType==='mouse';if(!Vi.maus){Vi.finger=.7;Vi.z=suche(Vi.x,Vi.y);Vi.rx=Vi.x;Vi.ry=Vi.y;Vi.r=46;Vi.rast=0;Vi.treff=0}visierOrt();wurf(e.clientX,e.clientY);if(e.pointerType!=='mouse'){yawZ+=(e.clientX/B-.5)*(hoch?.34:.3)}});
addEventListener('pointermove',e=>{mausX=e.clientX/B*2-1;mausY=1-e.clientY/H*2;if(e.pointerType==='mouse'){Vi.maus=true;Vi.x=e.clientX;Vi.y=e.clientY;Vi.an=e.target===cv;visierOrt()}if(modus!=='spiel')return;if(e.pointerType==='mouse'){yawZ=Math.sign(mausX)*Math.max(0,Math.abs(mausX)-.12)*.62;pitZ=mausY*.05}else if(zieh&&Math.abs(e.clientX-zieh.x)>26)yawZ=zieh.y-(e.clientX-zieh.x)/B*1.1});
document.addEventListener('pointerleave',()=>Vi.an=false);addEventListener('pointerup',()=>zieh=null);addEventListener('pointercancel',()=>zieh=null);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.repeat&&!/Arrow/.test(e.key))return;const k=e.key.toLowerCase();if(k==='r')modus==='spiel'&&nachlegen();else if(k==='f')regen();else if(k==='n'&&modus==='spiel')ansage('','♪ '+ton.weiter());else if(k==='t')stups();else if(k==='m')$('titel').querySelector('.ton').click();else if(k==='escape'||k==='p')anhalten(modus==='spiel');else if(k==='arrowleft')yawZ-=.09;else if(k==='arrowright')yawZ+=.09});
const klick=(i,f)=>$(i).addEventListener('click',e=>{laut.klick();f(e)});
klick('los',starten);klick('nochmal',starten);klick('heim',titel);klick('nach',()=>nachlegen());klick('regen',regen);klick('halt',()=>anhalten(true));klick('weiter',()=>anhalten(false));klick('abbruch',()=>{anhalten(false);verbuchen();sichern();titel()});klick('ausbauen',ladenAuf);klick('fluchen',()=>{S.fluch=!S.fluch;fluchBild();witz();sichern()});$('cam').addEventListener('pointerdown',e=>{e.stopPropagation();stups()});klick('naechster',()=>{ton.weiter();songName()});
document.querySelectorAll('.mregler').forEach(e=>e.addEventListener('input',()=>{S.musik=+e.value;ton.musikLaut(S.musik);regler();sichern()}));
function regler(){document.querySelectorAll('.mregler').forEach(e=>{e.value=S.musik;e.style.setProperty('--v',S.musik+'%')})}

$('wie').addEventListener('click',e=>{const b=e.target.closest('button');if(b){wie=b.dataset.w==='max'?'max':+b.dataset.w;laut.klick();ausbau()}});
$('up').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const u=F.UP.find(u=>u.id===b.dataset.u);if(F.kaufen(S,u,wie)){laut.gold();A.z.jubel=.6;sichern();teyzenHolen();ausbau();$('up').querySelector(`[data-u=${u.id}]`).focus({preventScroll:true})}else laut.leer()});
klick('bayram',()=>{const b=$('bayram');if(!b.classList.contains('sicher')){b.classList.add('sicher');b.textContent='Tag, ₺ und Ausbau zurück auf Anfang. Wirklich?';return}const p=F.bayram(S);if(p){sichern();laut.bonus();laut.knall();feuerwerk(12);A.z.jubel=3;teyzenHolen();ansage('İyi bayramlar!',`+${zahl(p)} Nazar-Perlen, für immer`);$('eT').textContent='İyi bayramlar!';$('eU').textContent='Schönes Fest! Alles auf Anfang, nur stärker. Deine Schlappen bleiben.';$('ernte').hidden=true;$('eR').textContent='';$('nochmal').textContent='Tag 1 starten';ausbau()}});
klick('codeAuf',()=>{const c=$('code');c.hidden=!c.hidden;if(!c.hidden){sichern();$('codeT').value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));$('codeM').textContent='Kopieren zum Sichern. Oder einen Code einfügen und laden.'}});
klick('codeK',async()=>{const t=$('codeT');t.select();try{await navigator.clipboard.writeText(t.value);$('codeM').textContent='Kopiert.'}catch(e){$('codeM').textContent='Bitte markieren und von Hand kopieren.'}});
klick('codeL',()=>{try{const d=JSON.parse(decodeURIComponent(escape(atob($('codeT').value.trim()))));if(!d||typeof d!=='object'||!('gesamt'in d))throw 0;S=F.lade(d);S.wahl=TERLIK[S.wahl]&&S.gesamt>=TERLIK[S.wahl].ab?S.wahl:0;sichern();ton.laut(S.ton);ton.musikLaut(S.musik);regler();tonBild();$('code').hidden=true;titel()}catch(e){$('codeM').textContent='Dieser Code passt nicht. Es wurde nichts geändert.'}});
$('schrank').addEventListener('pointerdown',e=>{if(e.target.id!=='nach')nachlegen()});
$('regal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;ton.start();ton.laut(S.ton);ton.musik();laut.klick();if(S.gesamt>=TERLIK[i].ab){S.wahl=i;sichern();A.schlappen(i);setzLage();regal();A.z.jubel=.7}else info(i)});
document.querySelectorAll('.ton').forEach(b=>b.addEventListener('click',()=>{S.ton=!S.ton;sichern();ton.start();ton.laut(S.ton);if(S.ton&&modus!=='pause')ton.musik();tonBild()}));
document.addEventListener('visibilitychange',()=>{if(document.hidden){sichern();if(modus==='spiel')anhalten(true);else ton.pause(true)}else if(modus!=='pause')ton.pause(false)});

/* ---------- Aufbau ---------- */
const setzLage=()=>A.g.traverse(o=>o.layers.enable(1));
const warte=()=>new Promise(r=>setTimeout(r,30));
(async()=>{const l=$('ladetext');await warte();try{await Promise.race([Promise.all([document.fonts.load('40px Lalezar','ŞİığA'),document.fonts.load('700 16px Asap','A')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}W=welt(szene,stufe);W.lichtquellen.forEach(x=>x.layers.enable(1));szene.add(gesicht);l.textContent=wahl(LADEN[0]);await warte();
  A=mama(handy?.82:1);const os=A.schlappen;A.schlappen=i=>{os(i);setzLage()};szene.add(A.g);A.schlappen(S.wahl);l.textContent=wahl(LADEN[1]);await warte();
  for(const a of['taube','moewe','socke','drohne','kraehe','liege','flamingo','teppich','doener','flug','ball','katze','ballon','pascha']){bring(a,ding(a));lager[a].forEach(o=>o.basis=o.g.scale.x)}
  W.donner=()=>{if(modus==='spiel')laut.donner()};S.wahl=TERLIK[S.wahl]&&S.gesamt>=TERLIK[S.wahl].ab?S.wahl:0;
  // Spiegelung aus dem eigenen Himmel
  const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();W.setz(.12);const hk=W.himmel.clone();hk.scale.setScalar(.2);es.add(hk);const bo=new THREE.Mesh(new THREE.CircleGeometry(80,24),new THREE.MeshBasicMaterial({color:'#8a5a40'}));bo.rotation.x=-1.57;bo.position.y=-6;es.add(bo);R.toneMapping=THREE.NoToneMapping;szene.environment=pm.fromScene(es,.02,.1,200).texture;R.toneMapping=THREE.NeutralToneMapping;
  masse();ton.musikLaut(S.musik);regler();tonBild();titel();if(weg>0)setTimeout(()=>ansage('+'+zahl(weg)+' ₺','Der Basarstand hat ohne dich verkauft'),900);sichern();W.setz(.05);kamera(1);
  // alles einmal zeichnen, damit im Spiel nichts ruckelt
  const pr=Object.values(lager).flat().map(o=>o.g);pr.forEach((o,i)=>{o.position.set(i-4,1,-9);szene.add(o)});const pt=TERLIK.map((_,i)=>terlik(i));pt.forEach((o,i)=>{o.position.set(i-2,3,-8);szene.add(o);(pool[i]||(pool[i]=[])).push(o)});schritt(.01);malen();pr.forEach(o=>szene.remove(o));pt.forEach(o=>szene.remove(o));
  window.bereit=1;zeig('laden',false);requestAnimationFrame(t=>{alt=t;bild(t)});
  if(location.hash==='#test')window.T_={sag,blase,stups,witz,SPRUCH,ZANK,zankLos(i){zankQ=[...ZANK[i]];spruchZeit=0},A:()=>A,ton,neuDing:ding,schlappe:terlik,Vi,get S(){return S},set S(v){S=v},F,ausbau,ladenAuf,get P(){return P},get ziele(){return ziele},schritt,malen,starten,wurf,regen,schluss,titel,schirm,mitte,pascha,flieger,laeufer,fussball,mega,getroffen,ding,kam,get modus(){return modus},get guete(){return[guete,stufeQ]},set yawZ(v){yawZ=v},get yaw(){return yaw},R,platsch,W};
})();
