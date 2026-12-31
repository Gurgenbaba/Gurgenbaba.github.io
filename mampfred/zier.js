// Zierde: Zuckergras, Perlen, Kristalle, Zotten auf dem Boden und Teilchen in der Luft
import * as THREE from 'three';
import {uhr,rU,RAUSCH} from './bild.js';
import {NX,NY,NZ,S,ox,oy,oz} from './masse.js';
import {ID} from './welten.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),zu=(a,b)=>a+Math.random()*(b-a),HAND=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
// Formen stehen auf dem Nullpunkt. uv.y ist die Höhe, daran hängt das Wehen
function buendel(l){const P=[],N=[],U=[],I=[];let o=0;for(const g of l){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));U.push(0,Math.max(0,p.getY(i)))}const J=g.index?g.index.array:[...Array(p.count).keys()];for(const i of J)I.push(i+o);o+=p.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const halm=(x,z,h,b,k,w)=>{const P=[],I=[];for(let i=0;i<4;i++){const t=i/3,q=b*(1-t)**.7;P.push(-q,h*t,k*t*t,q,h*t,k*t*t);if(i<3)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.rotateY(w);g.translate(x,0,z);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++){const v=V(N.getX(i)*.5,1,N.getZ(i)*.5).normalize();N.setXYZ(i,v.x,v.y,v.z)}return g};
const FORM={gras:()=>buendel([...Array(11)].map((_,i)=>halm(Math.cos(i*2.4)*.03*Math.sqrt(i+1),Math.sin(i*2.4)*.03*Math.sqrt(i+1),.15+.11*((i*7)%5)/4,.016,.06+.05*(i%3),i*2.4))),
 perle:()=>buendel([[0,0,.045],[.11,.05,.033],[-.06,.10,.028],[-.10,-.07,.038]].map(([x,z,r])=>new THREE.SphereGeometry(r,8,5).translate(x,r*.8,z))),
 kristall:()=>buendel([[0,0,.24,.045,.1],[.07,.03,.16,.034,-.4],[-.06,.04,.18,.036,.5],[.01,-.07,.12,.03,.2]].map(([x,z,h,r,k])=>{const g=new THREE.CylinderGeometry(r*.25,r,h,6,1).toNonIndexed();g.translate(0,h/2,0);g.rotateZ(k);g.translate(x,0,z);g.computeVertexNormals();return g})),
 tupfen:()=>buendel([new THREE.LatheGeometry([...Array(10)].map((_,i)=>{const t=i/9;return new THREE.Vector2(Math.max(0,.085*(1-t)**.7*(1+.16*Math.sin(t*19))),t*.15)}),12)]),
 zotte:()=>buendel([[0,0,.20,.030],[.09,.04,.15,.026],[-.07,.07,.17,.027],[-.02,-.09,.13,.024],[.08,-.07,.18,.025]].map(([x,z,h,r])=>new THREE.CapsuleGeometry(r,h,2,6).translate(x,h/2,z)))};
// Je Welt: Form, Farben, worauf es wächst, Größe, Rauheit, Leuchten, Wehen
const ART=[
 [['gras',['#3fbf86','#7fe0b0','#c9f5dc','#ff9cc8'],['minz'],1.55,.35,0,1],['perle',['#ff5f9e','#ffd45a','#fff6ee','#6cc4ff'],['minz','rosa','weiss'],.8,.1,0,0]],
 [['tupfen',['#fff8ee','#ffe3ee'],['weiss'],1,.4,0,0],['perle',['#ff3a4a','#5fd06a','#ffb02a','#f3f0ee'],['weiss','leb'],1.3,.08,0,0]],
 [['kristall',['#bfeeff','#8fd8ff','#ffffff'],['sahne','evan','emin','eerd','eblau'],1.7,.05,.10,0],['tupfen',['#ffffff'],['sahne'],.9,.4,0,0]],
 [['perle',['#ffcf5a','#ff6cc0','#e8e4ff'],['lakritz','keks'],1.3,.08,.12,0],['kristall',['#ff5ad0','#8a6aff'],['lakritz'],.7,.06,.9,0]],
 [['perle',['#b8ff2a','#ff5ab8','#d8dce6'],['stahl','kau'],1.1,.08,.35,0],['zotte',['#ff7ac0'],['kau'],1,.25,0,.6]],
 [['zotte',['#ff7a8c','#e8455f','#ffa0a8'],['fleisch','zunge'],1.5,.16,0,.9],['perle',['#ffe0a0'],['fleisch'],.7,.1,0,0]],
 [['kristall',['#c8b0ff','#fff0b0'],['weisse','schoko','milch'],.7,.05,.5,0],['tupfen',['#fff2dc'],['weisse','schoko','milch'],.8,.35,0,0]],
 [['zotte',['#d83a48','#a81c30','#ff7a5a'],['magen','fleisch'],2.9,.12,.03,1.4],['perle',['#e8ff3a'],['magen'],1.1,.08,1,0]]];
// Luft: Farbe, Größe, Fallen, Leuchten, Anzahl
const LUFT=[['#fff2dc',.030,-.10,1.4],['#ffe2b0',.034,-.16,1.3],['#ffffff',.050,-.75,1.0],['#ffc8ff',.034,.12,2.6],['#c8ff4a',.040,.45,2.4],['#ffb0b8',.040,.10,1.0],['#cbbcff',.030,.02,3.0],['#eaff50',.050,.34,2.4]];
export const stoss={value:V()};
export class Zier{
  constructor(s,masse){this.s=s;this.m=masse;this.l=[];this.g=new THREE.Group();s.add(this.g);this.i=0;this.anteil=1;
    const n=HAND?350:1100,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(p,3));this.lu={zeit:uhr,c:{value:new THREE.Color},gr:{value:.03},f:{value:0},k:{value:1},px:{value:800}};
    this.luft=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:this.lu,vertexShader:'uniform float zeit,gr,f,px;varying float a;void main(){vec3 q=position*26.;q.y+=zeit*f*(.6+position.x*.8);q.x+=sin(zeit*.5+position.z*30.)*.7;q.z+=cos(zeit*.4+position.x*40.)*.7;q=mod(q-cameraPosition,26.)-13.+cameraPosition;vec4 m=viewMatrix*vec4(q,1.);float d=-m.z;a=smoothstep(13.,8.,length(q-cameraPosition))*smoothstep(.6,2.,d)*(.45+.55*sin(zeit*(1.+position.y*3.)+position.x*60.));gl_PointSize=gr*(.5+position.z)*px/max(d,.3);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform vec3 c;uniform float k;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*k*a*smoothstep(1.,.1,r)*.55,1.);}'}));this.luft.frustumCulled=false;s.add(this.luft)}
  lade(w){for(const z of this.l){this.g.remove(z.n);z.n.geometry.dispose();z.n.material.dispose();z.n.dispose()}this.l=[];const L=LUFT[w];this.lu.c.value.set(L[0]);this.lu.gr.value=L[1];this.lu.f.value=L[2];this.lu.k.value=L[3];const D=this.m.D,M=this.m.M,sy=NX,sz=NX*NY,n=V(),up=V(0,1,0),Q=new THREE.Quaternion,Q2=new THREE.Quaternion,A=new THREE.Matrix4,c=new THREE.Color;
    ART[w].forEach(([f,farben,auf,gr,ra,gl,we],nr)=>{const N=(HAND?.22:1)*{gras:9000,zotte:2800,kristall:4200,perle:2000,tupfen:2400}[f]|0,da=new Set(auf.map(x=>ID[x])),mt=this.stoff(ra,gl,we),q=new THREE.InstancedMesh(FORM[f](),mt,N),o=[];q.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);
      for(let v=0;v<N*9&&o.length<N*3;v++){const w1=Math.random()*6.283,d=Math.sqrt(Math.random())*(w===7?21:26.5),x=Math.cos(w1)*d,z=Math.sin(w1)*d;if(f!=='perle'&&f!=='tupfen'&&Math.sin(x*.62+Math.sin(z*.43)*2.2)*Math.cos(z*.57+Math.sin(x*.31)*1.7)+Math.random()*.35<.28)continue;const i=Math.round((x-ox)/S),k=Math.round((z-oz)/S);if(i<2||k<2||i>NX-3||k>NZ-3)continue;let j=NY-3;while(j>1&&D[i+j*sy+k*sz]>=0)j--;if(j<2||!da.has(M[i+j*sy+k*sz]))continue;
        const X=ox+i*S+zu(-.13,.13),Z=oz+k*S+zu(-.13,.13);let y=oy+j*S+S;for(let t=0;t<7;t++)y-=this.m.d(X,y,Z)*.85;if(Math.abs(this.m.d(X,y,Z))>.06||y<.25)continue;this.m.normal(X,y,Z,n);if(n.y<.55)continue;const s=gr*zu(.65,1.35);Q.setFromUnitVectors(up,n).multiply(Q2.setFromAxisAngle(up,Math.random()*6.28));q.setMatrixAt(o.length/3,A.compose(V(X,y-.012,Z),Q,V(s,s*zu(.8,1.25),s)));c.set(farben[Math.random()*farben.length|0]).multiplyScalar(zu(.8,1.1));q.setColorAt(o.length/3,c);o.push(X-n.x*.12,y-n.y*.12,Z-n.z*.12)}
      // Anzahl steckt in o: drei Zahlen je Stück
      q.count=o.length/3;q.frustumCulled=false;q.receiveShadow=true;this.g.add(q);this.l.push({n:q,p:new Float32Array(o),weg:new Uint8Array(o.length/3),voll:o.length/3})});this.setze(this.anteil)}
  setze(a){this.anteil=a;for(const z of this.l)z.n.count=z.voll*a|0}
  stoff(ra,gl,we){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:ra,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{...rU,zeit:uhr,stoss,we:{value:we},gl:{value:gl}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;uniform float zeit,we;uniform vec3 stoss;').replace('#include <project_vertex>',`vec4 wp=instanceMatrix*vec4(transformed,1.);vec3 ba=instanceMatrix[3].xyz;float hh=uv.y;vH=hh*5.;
     float fe=length(ba-cameraPosition);wp.xyz=mix(ba,wp.xyz,smoothstep(30.,20.,fe));wp.xz+=vec2(sin(zeit*1.7+ba.x*.9+ba.z*.4),cos(zeit*1.4+ba.z*.8))*hh*hh*we*1.5;vec2 e=ba.xz-stoss.xz;float dr=length(e);float dd=smoothstep(.75,.1,dr)*step(abs(ba.y-stoss.y),1.2);wp.xz+=e/(dr+.01)*dd*hh*1.1;wp.y-=dd*hh*.55;
     vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>','vec4 worldPosition=wp;');
     s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;uniform float gl;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.42,1.12,smoothstep(0.,.6,vH));').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal),nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(gl*1.6+.10*smoothstep(.2,1.,vH));')};m.customProgramCacheKey=()=>'zier';return m}
  loesche(z,i){z.weg[i]=1;z.n.instanceMatrix.array.fill(0,i*16,i*16+15);z.neu=true}
  // Biss: alles im Loch verschwindet mit
  biss(c,R){const r=(R*1.12+.1)**2;for(const z of this.l)for(let i=0,k=0;i<z.voll;i++,k+=3)if(!z.weg[i]&&(z.p[k]-c.x)**2+(z.p[k+1]-c.y)**2+(z.p[k+2]-c.z)**2<r)this.loesche(z,i)}
  tick(){for(const z of this.l){for(let n=0;n<160&&z.voll;n++){const i=z.lauf=((z.lauf||0)+1)%z.voll,k=i*3;if(!z.weg[i]&&this.m.d(z.p[k],z.p[k+1],z.p[k+2])>.10)this.loesche(z,i)}if(z.neu){z.neu=false;z.n.instanceMatrix.needsUpdate=true}}}
}
