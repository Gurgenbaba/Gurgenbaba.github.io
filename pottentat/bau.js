// Werkzeug: viele Kopien in einem Zeichenaufruf (Satz), Formen zusammenkleben (Kleber), Rechenmatrizen
import * as THREE from 'three';
const e=new THREE.Euler(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),L=new THREE.Matrix4(),pool=[];let n=0;
export const neu=()=>{n=0};
/* Matrix relativ zu einem Elternteil. Nur bis zum nächsten neu() gültig */
export const m=(el,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{const o=pool[n]||(pool[n]=new THREE.Matrix4());n++;L.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(sx,sy,sz));return el?o.multiplyMatrices(el,L):o.copy(L)};
const C=new THREE.Color();
export class Satz{
 constructor(sz,geo,mat,max,schatten=true,empf=true){this.max=max;if(!geo.attributes.color)geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));mat.vertexColors=true;const k=this.k=new THREE.InstancedMesh(geo,mat,max);k.instanceMatrix.setUsage(THREE.DynamicDrawUsage);k.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);k.frustumCulled=false;k.castShadow=schatten;k.receiveShadow=empf;k.count=0;this.i=0;sz.add(k)}
 auf(ma,f,h=1){if(this.i>=this.max)return;ma.toArray(this.k.instanceMatrix.array,this.i*16);C.set(f??0xffffff);const a=this.k.instanceColor.array,i=this.i*3;a[i]=C.r*h;a[i+1]=C.g*h;a[i+2]=C.b*h;this.i++}
 fertig(){const k=this.k;k.count=this.i;k.visible=this.i>0;if(this.i){k.instanceMatrix.clearUpdateRanges();k.instanceMatrix.addUpdateRange(0,this.i*16);k.instanceMatrix.needsUpdate=true;k.instanceColor.clearUpdateRanges();k.instanceColor.addUpdateRange(0,this.i*3);k.instanceColor.needsUpdate=true}this.i=0}
}
/* Formen mit Eckfarben zu einem Netz kleben */
export class Kleber{
 constructor(){this.t=[]}
 add(g,f=0xffffff,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){g=g.index?g.toNonIndexed():g.clone();L.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(sx,sy,sz));g.applyMatrix4(L);this.t.push([g,new THREE.Color(f)]);return this}
 k(w,h,d,f,x,y,z,rx,ry,rz){return this.add(new THREE.BoxGeometry(w,h,d),f,x,y,z,rx,ry,rz)}
 z(r1,r2,h,f,x,y,z,rx,ry,rz,n=18){return this.add(new THREE.CylinderGeometry(r1,r2,h,n),f,x,y,z,rx,ry,rz)}
 b(r,f,x,y,z,sx=1,sy=sx,sz=sx,n=14){return this.add(new THREE.SphereGeometry(r,n,Math.ceil(n*.7)),f,x,y,z,0,0,0,sx,sy,sz)}
 geo(){let n=0;for(const[g]of this.t)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),F=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;for(const[g,c]of this.t){const k=g.attributes.position.count;P.set(g.attributes.position.array,i*3);N.set(g.attributes.normal.array,i*3);if(g.attributes.uv)U.set(g.attributes.uv.array,i*2);for(let j=0;j<k;j++){F[(i+j)*3]=c.r;F[(i+j)*3+1]=c.g;F[(i+j)*3+2]=c.b}i+=k;g.dispose()}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,3));o.setAttribute('color',new THREE.BufferAttribute(F,3));o.setAttribute('uv',new THREE.BufferAttribute(U,2));o.computeBoundingSphere();return o}
 netz(opt={}){const k=new THREE.Mesh(this.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,...opt}));k.castShadow=k.receiveShadow=true;return k}
}
/* Kiste mit runden Kanten */
export const rund=(w,h,d,r=.05,n=3)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const f=Math.min(r*.6,d*.3),g=new THREE.ExtrudeGeometry(s,{depth:d-2*f,bevelSize:f,bevelThickness:f,bevelOffset:-f,bevelSegments:n,curveSegments:5});g.translate(0,0,-(d-2*f)/2);return g};
export const bildTex=(w,h,f,wh)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(wh)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
