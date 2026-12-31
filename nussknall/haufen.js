// Kernhaufen: alles, was Kalle je geknackt hat, liegt hinter ihm und wird nie weniger
import * as THREE from 'three';
import {glut} from './kalle.js?v=9';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),au=(e=.6)=>new THREE.MeshPhysicalMaterial({color:0xe0a23a,roughness:.24,metalness:.95,emissive:0x7a4206,emissiveIntensity:e});
const N=620,z=i=>{const s=Math.sin(i*127.1+3.3)*43758.5453;return s-Math.floor(s)};
export class Haufen{
  constructor(s){const g=this.g=new THREE.Group();g.position.set(-2.75,0,-2.5);s.add(g);this.l=-1;const k=new THREE.SphereGeometry(1,10,7),P=k.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setXYZ(i,P.getX(i)*.66*(1-.25*y),y,P.getZ(i)*.5*(1-.25*y))}k.computeVertexNormals();
    this.k=new THREE.InstancedMesh(k,au(),N);const c=new THREE.Color;for(let i=0;i<N;i++)this.k.setColorAt(i,c.setHSL(.085+.03*z(i),.75,.42+.25*z(i+900)));this.b=new THREE.Mesh(new THREE.SphereGeometry(1,40,16,0,6.3,0,1.571),new THREE.MeshStandardMaterial({color:0x4a2a0a,metalness:.7,roughness:.6}));
    const bg=new THREE.BoxGeometry(1,1,1),B=bg.attributes.position;for(let i=0;i<B.count;i++)if(B.getY(i)>0){B.setX(i,B.getX(i)*.82);B.setZ(i,B.getZ(i)*.72)}bg.computeVertexNormals();this.ba=new THREE.InstancedMesh(bg,au(1.1),60);
    for(const m of[this.k,this.b,this.ba]){m.frustumCulled=false;m.castShadow=m!==this.k;m.receiveShadow=true;g.add(m)}
    // Krönung: eine goldene Riesennuss, die auf dem Gipfel schwebt
    const r=this.r=new THREE.Group(),n=new THREE.Mesh(new THREE.SphereGeometry(.42,40,28),au(.9)),Q=n.geometry.attributes.position;for(let i=0;i<Q.count;i++){const y=Q.getY(i)/.42,a=Math.atan2(Q.getZ(i),Q.getX(i)),f=(1-.10*y)*(1-.035*Math.pow(Math.abs(Math.sin(a*6)),.5));Q.setXYZ(i,Q.getX(i)*f,Q.getY(i)*(1.12+.12*Math.max(0,y)),Q.getZ(i)*f)}n.geometry.computeVertexNormals();r.add(n);for(let i=0;i<2;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.66+.13*i,.012,8,64),glut(0xffc860,4));t.rotation.x=1.35+.3*i;r.add(t)}r.visible=false;g.add(r)}
  form(r,h,a,q){return V(Math.cos(a)*r*q,h*Math.pow(1-q*q,.72),Math.sin(a)*r*q)}
  setz(ges){const lg=Math.max(0,Math.log10(ges+1)-1.6),l=Math.floor(lg*8)/8;if(l===this.l)return;this.l=l;const k=1-Math.exp(-l/9),r=.35+2.0*k,h=.12+1.75*k,n=Math.min(N,Math.floor(14+l*46));this.g.visible=l>0;this.b.scale.set(r*.94,h*.88,r*.94);this.g.position.set(-2.55-r*.45,0,-1.9-r*.75);const M=new THREE.Matrix4,Q=new THREE.Quaternion,E=new THREE.Euler;this.k.count=n;
    for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n)*(1+.10*z(i+50)),p=this.form(r,h,i*2.39996,Math.min(1,q)),s=(.052+.030*z(i+7))*(1+.45*k);if(q>1)p.multiplyScalar(q);this.k.setMatrixAt(i,M.compose(p.setY(p.y+s*.35),Q.setFromEuler(E.set(z(i)*6,z(i+1)*6,z(i+2)*6)),V(s,s*1.25,s)))}this.k.instanceMatrix.needsUpdate=true;
    // Ab reich: Barren stecken im Haufen und stapeln sich davor
    const b=this.ba.count=Math.max(0,Math.min(60,Math.floor((l-6)*4)));for(let i=0;i<b;i++){let p,e;if(i<30){const e_=Math.floor(i/6),j=i%6;p=V(r*.55+(j%3)*.30-.30,.06+e_*.118,r*.78+(j>2?.19:0)+.05);if(e_%2)p.x+=.04;e=E.set(0,.04*(z(i)-.5),0)}else{p=this.form(r,h,z(i)*6.28,.25+.65*z(i+3)).add(V(0,.05,0));e=E.set(z(i)-.5,z(i+4)*6,z(i+5)-.5)}this.ba.setMatrixAt(i,M.compose(p,Q.setFromEuler(e),V(.25,.105,.145)))}this.ba.instanceMatrix.needsUpdate=true;
    this.r.visible=l>=15;this.r.position.y=h+.95;this.r.scale.setScalar(Math.min(1.7,1+(l-15)*.03))}
  tick(t){if(this.r.visible){this.r.rotation.y=t*.6;this.r.children[1].rotation.z=t;this.r.position.y+=Math.sin(t*1.4)*.0008}}
}
