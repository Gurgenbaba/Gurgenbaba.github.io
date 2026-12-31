// Die essbare Masse: ein Raster aus Abständen zur Oberfläche. Beißen heißt Kugeln abziehen, danach wird das Netz an der Stelle neu gestrickt
import * as THREE from 'three';
// Am Rechner feiner, am Handy gröber
const GROB=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;export const S=GROB?.36:.28,NX=GROB?168:208,NY=GROB?72:96,NZ=GROB?168:208,CX=GROB?24:26,CY=24,CZ=CX;
const SY=NX,SZ=NX*NY,GX=NX/2,GY=NY/2,GZ=NZ/2,KL=1.2;
export const ox=-NX/2*S,oy=-S,oz=-NZ/2*S;
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
// Abstand an beliebiger Stelle, weich gemittelt
export function probe(D,x,y,z,nx=NX,ny=NY,nz=NZ,ax=ox,ay=oy,az=oz){const fx=(x-ax)/S,fy=(y-ay)/S,fz=(z-az)/S;if(fx<0||fz<0||fx>=nx-1||fz>=nz-1||fy>=ny-1)return KL;const i=fx|0,k=fz|0,j=fy<0?0:fy|0,u=fx-i,v=fy<0?0:fy-j,w=fz-k,a=i+j*nx+k*nx*ny,q=nx*ny;
  const c0=(D[a]*(1-u)+D[a+1]*u)*(1-v)+(D[a+nx]*(1-u)+D[a+nx+1]*u)*v,c1=(D[a+q]*(1-u)+D[a+q+1]*u)*(1-v)+(D[a+q+nx]*(1-u)+D[a+q+nx+1]*u)*v;return c0*(1-w)+c1*w}
/* Netz stricken (surface nets). Speicher wird wiederverwendet */
const MV=36000;const vp=new Float32Array(MV*3),vn=new Int8Array(MV*3),va=new Uint8Array(MV*4),vb=new Uint8Array(MV*4),vc=new Uint8Array(MV*4);let vi=new Int32Array(1),ix=new Uint32Array(MV*6);
const EK=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
function stricke(D,M,nx,ny,nz,ax,ay,az,x0,y0,z0,cx,cy,cz,T){let n=0,m=0;const sy=nx,sz=nx*ny,lx=cx+1,ly=cy+1,lz=cz+1;if(vi.length<lx*ly*lz)vi=new Int32Array(lx*ly*lz);vi.fill(-1,0,lx*ly*lz);const d=new Float32Array(8),of=[0,1,sy,sy+1,sz,sz+1,sz+sy,sz+sy+1];
  const x1=Math.min(x0+cx,nx-1),y1=Math.min(y0+cy,ny-1),z1=Math.min(z0+cz,nz-1);
  for(let k=Math.max(0,z0-1);k<z1;k++)for(let j=Math.max(0,y0-1);j<y1;j++){let a=Math.max(0,x0-1)+j*sy+k*sz;for(let i=Math.max(0,x0-1);i<x1;i++,a++){let s=0;for(let q=0;q<8;q++)if(D[a+of[q]]<0)s++;if(s===0||s===8||n>=MV)continue;
    for(let q=0;q<8;q++)d[q]=D[a+of[q]];let px=0,py=0,pz=0,c=0;for(let e=0;e<12;e++){const A=EK[e][0],B=EK[e][1],p=d[A],r=d[B];if((p<0)===(r<0))continue;const t=p/(p-r);px+=(A&1)*(1-t)+(B&1)*t;py+=(A>>1&1)*(1-t)+(B>>1&1)*t;pz+=(A>>2&1)*(1-t)+(B>>2&1)*t;c++}px/=c;py/=c;pz/=c;
    const X=ax+(i+px)*S,Y=ay+(j+py)*S,Z=az+(k+pz)*S,e=S*.75;let gx=probe(D,X+e,Y,Z,nx,ny,nz,ax,ay,az)-probe(D,X-e,Y,Z,nx,ny,nz,ax,ay,az),gy=probe(D,X,Y+e,Z,nx,ny,nz,ax,ay,az)-probe(D,X,Y-e,Z,nx,ny,nz,ax,ay,az),gz=probe(D,X,Y,Z+e,nx,ny,nz,ax,ay,az)-probe(D,X,Y,Z-e,nx,ny,nz,ax,ay,az);const l=Math.hypot(gx,gy,gz)||1;gx/=l;gy/=l;gz/=l;
    // Verschattung: wie frei ist es einen Schritt vor der Oberfläche
    const ao=clamp((probe(D,X+gx*.95,Y+gy*.95,Z+gz*.95,nx,ny,nz,ax,ay,az)/.8)*.65+(probe(D,X+gx*2.1,Y+gy*2.1+.3,Z+gz*2.1,nx,ny,nz,ax,ay,az)/1.2)*.4,0,1);
    let w=0;const f=[0,0,0,0,0,0,0,0,0];for(let q=0;q<8;q++)if(d[q]<0){const g=T[M[a+of[q]]];for(let h=0;h<9;h++)f[h]+=g[h];w++}for(let h=0;h<9;h++)f[h]/=w;
    vp[n*3]=X;vp[n*3+1]=Y;vp[n*3+2]=Z;vn[n*3]=gx*127;vn[n*3+1]=gy*127;vn[n*3+2]=gz*127;va[n*4]=f[0]*255;va[n*4+1]=f[1]*255;va[n*4+2]=f[2]*255;va[n*4+3]=ao*255;vb[n*4]=f[3]*255;vb[n*4+1]=f[4]*255;vb[n*4+2]=f[5]*255;vb[n*4+3]=f[6]*255;vc[n*4]=f[7]*255;vc[n*4+1]=f[8]*255;
    vi[(i-x0+1)+(j-y0+1)*lx+(k-z0+1)*lx*ly]=n++}}
  const Q=(a,b,c,e,f)=>{if(a<0||b<0||c<0||e<0)return;if(m+6>ix.length){const z=new Uint32Array(ix.length*2);z.set(ix);ix=z}if(f){ix[m++]=a;ix[m++]=b;ix[m++]=c;ix[m++]=a;ix[m++]=c;ix[m++]=e}else{ix[m++]=a;ix[m++]=c;ix[m++]=b;ix[m++]=a;ix[m++]=e;ix[m++]=c}};const L=lx,LL=lx*ly;
  for(let k=z0;k<z1;k++)for(let j=y0;j<y1;j++){let a=x0+j*sy+k*sz;for(let i=x0;i<x1;i++,a++){const s=D[a]<0,v=(i-x0+1)+(j-y0+1)*L+(k-z0+1)*LL;
    if(s!==(D[a+1]<0)&&j>0&&k>0)Q(vi[v],vi[v-L],vi[v-L-LL],vi[v-LL],s);if(s!==(D[a+sy]<0)&&i>0&&k>0)Q(vi[v],vi[v-LL],vi[v-LL-1],vi[v-1],s);if(s!==(D[a+sz]<0)&&i>0&&j>0)Q(vi[v],vi[v-1],vi[v-1-L],vi[v-L],s)}}
  return[n,m]}
function fuelle(g,n,m){const neu=(k,q,s,no)=>{let a=g.attributes[k];if(!a||a.array.length<n*s){a=new THREE.BufferAttribute(new q.constructor(Math.ceil(n*1.35+30)*s),s,no);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}a.array.set(q.subarray(0,n*s));a.clearUpdateRanges();a.addUpdateRange(0,n*s);a.needsUpdate=true};
  if(!g.attributes.position||g.attributes.position.array.length<n*3){if(g.attributes.position)g.dispose();for(const k of['position','normal','aF','aA','aB'])g.deleteAttribute(k)}
  neu('position',vp,3,false);neu('normal',vn,3,true);neu('aF',va,4,true);neu('aA',vb,4,true);neu('aB',vc,4,true);
  let I=g.index;if(!I||I.array.length<m){I=new THREE.BufferAttribute(new Uint16Array(Math.ceil(m*1.35+60)),1);I.setUsage(THREE.DynamicDrawUsage);g.setIndex(I)}I.array.set(ix.subarray(0,m));I.clearUpdateRanges();I.addUpdateRange(0,m);I.needsUpdate=true;g.setDrawRange(0,m)}
export class Masse{
  constructor(szene,mat,tief){this.mat=mat;this.tiefe=tief;this.D=new Float32Array(NX*NY*NZ);this.M=new Uint8Array(NX*NY*NZ);this.G=new Uint8Array(GX*GY*GZ);this.F=new Uint8Array(GX*GY*GZ);this.st=new Int32Array(GX*GY*GZ);this.anker=[];this.netze=[];this.dreck=new Set();this.wackel=0;this.T=[];
    this.g=new THREE.Group();szene.add(this.g);for(let c=0;c<NZ/CZ;c++)for(let b=0;b<NY/CY;b++)for(let a=0;a<NX/CX;a++){const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.customDepthMaterial=undefined;m.castShadow=m.receiveShadow=true;m.visible=false;m.matrixAutoUpdate=false;m.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(ox+(a+.5)*CX*S,oy+(b+.5)*CY*S,oz+(c+.5)*CZ*S),Math.hypot(CX,CY,CZ)*S*.52);this.g.add(m);this.netze.push(m)}}
  leer(){this.D.fill(KL);this.M.fill(0);this.anker=[]}
  d(x,y,z){return probe(this.D,x,y,z)}
  normal(x,y,z,o){const e=.3;o.set(this.d(x+e,y,z)-this.d(x-e,y,z),this.d(x,y+e,z)-this.d(x,y-e,z),this.d(x,y,z+e)-this.d(x,y,z-e));return o.lengthSq()>1e-8?o.normalize():o.set(0,1,0)}
  mass(x,y,z){let nah=9;const i=Math.round((x-ox)/S),j=Math.round((y-oy)/S),k=Math.round((z-oz)/S);let best=0,bd=9;for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const I=i+a,J=j+b,K=k+c;if(I<0||J<0||K<0||I>=NX||J>=NY||K>=NZ)continue;const q=I+J*SY+K*SZ,e=Math.hypot(ox+I*S-x,oy+J*S-y,oz+K*S-z);if(this.D[q]<0&&e<nah){nah=e;best=this.M[q]}}return best}
  // Form hineinbacken: f gibt den Abstand, m die Zutat
  form(x0,x1,y0,y1,z0,z1,f,m,k=0,weg=false){const D=this.D,M=this.M,i0=Math.max(1,Math.floor((x0-ox)/S)-2),i1=Math.min(NX-2,Math.ceil((x1-ox)/S)+2),j0=Math.max(0,Math.floor((y0-oy)/S)-2),j1=Math.min(NY-2,Math.ceil((y1-oy)/S)+2),k0=Math.max(1,Math.floor((z0-oz)/S)-2),k1=Math.min(NZ-2,Math.ceil((z1-oz)/S)+2);const fest=typeof m==='number';
    for(let c=k0;c<=k1;c++)for(let b=j0;b<=j1;b++){let a=i0+b*SY+c*SZ;const y=oy+b*S,z=oz+c*S;for(let i=i0;i<=i1;i++,a++){const x=ox+i*S;let d=f(x,y,z);if(weg){if(-d>D[a])D[a]=Math.min(KL,-d);continue}if(d>KL)continue;const o=D[a];if(d<o||(d<0&&o<0&&d<o+.2)){if(d<.05)M[a]=fest?m:m(x,y,z,d);if(k&&o<KL){const h=Math.max(k-Math.abs(d-o),0)/k;d=Math.min(d,o)-h*h*k*.25}D[a]=Math.max(-KL,Math.min(d,o))}}}}
  fertig(T){this.T=T;this.glaette(1,NX-2,1,NY-2,1,NZ-2);const D=this.D,G=this.G;G.fill(0);let v=0;for(let c=0,a=0;c<NZ;c++)for(let b=0;b<NY;b++)for(let i=0;i<NX;i++,a++)if(D[a]<0){v+=Math.min(1,.5-D[a]/S);G[(i>>1)+(b>>1)*GX+(c>>1)*GX*GY]=1}this.voll=v*S*S*S;
    // Was von Anfang an schwebt, bekommt einen Anker
    for(const k of this.lose())this.anker.push(k.length>40?k.slice(k.length>>1,(k.length>>1)+12):k.slice(0,3));for(let i=0;i<this.netze.length;i++)this.dreck.add(i)}
  neu(max=999){let n=0;for(const i of this.dreck){this.dreck.delete(i);const a=i%(NX/CX),b=(i/(NX/CX)|0)%(NY/CY),c=i/(NX/CX*NY/CY)|0,[v,m]=stricke(this.D,this.M,NX,NY,NZ,ox,oy,oz,a*CX,b*CY,c*CZ,CX,CY,CZ,this.T),q=this.netze[i];q.visible=m>0;if(m)fuelle(q.geometry,v,m);if(++n>=max)break}return n}
  // Kugel herausbeißen. rF: wie weit der Biss je Zutat kommt. Gibt Kubikmeter je Zutat
  biss(cx,cy,cz,R,rF,zaehne=0,ax=0,ay=0,az=1){const D=this.D,M=this.M,Rm=R*1.12+S,i0=Math.max(1,Math.floor((cx-Rm-ox)/S)),i1=Math.min(NX-2,Math.ceil((cx+Rm-ox)/S)),j0=Math.max(0,Math.floor((cy-Rm-oy)/S)),j1=Math.min(NY-2,Math.ceil((cy+Rm-oy)/S)),k0=Math.max(1,Math.floor((cz-Rm-oz)/S)),k1=Math.min(NZ-2,Math.ceil((cz+Rm-oz)/S));const je=this.je||(this.je=new Float32Array(64));je.fill(0);let V=0;if(i1<i0||k1<k0||j1<j0)return 0;
    // Zwei Achsen quer zur Bissrichtung für den Zahnabdruck
    let ux=az,uy=0,uz=-ax;let l=Math.hypot(ux,uz);if(l<.01){ux=1;uz=0;l=1}ux/=l;uz/=l;const wx=ay*uz,wy=az*ux-ax*uz,wz=-ay*ux;
    for(let c=k0;c<=k1;c++)for(let b=j0;b<=j1;b++){let a=i0+b*SY+c*SZ;const y=oy+b*S-cy,z=oz+c*S-cz;for(let i=i0;i<=i1;i++,a++){const x=ox+i*S-cx,o=D[a];const e=Math.sqrt(x*x+y*y+z*z);if(e>Rm)continue;let r=R;if(o<0&&rF)r*=rF[M[a]];if(zaehne){const t=Math.atan2(x*wx+y*wy+z*wz,x*ux+z*uz);r*=1+.085*Math.abs(Math.sin(t*zaehne*.5))-.03}const n=r-e;if(n>o){const alt=o<0?Math.min(1,.5-o/S):Math.max(0,.5-o/S),ne=n<0?Math.min(1,.5-n/S):Math.max(0,.5-n/S);if(alt>ne){V+=alt-ne;je[M[a]]+=alt-ne}D[a]=Math.min(KL,n)}}}
    if(j0<3)this.ufer=true;if(V>0)this.glaette(i0,i1,j0,j1,k0,k1);this.schmutz(i0,i1,j0,j1,k0,k1);const v=S*S*S;for(let i=0;i<64;i++)je[i]*=v;V*=v;if(V>.001)this.wackel=.12;return V}
  // Abstände rund um eine Änderung neu ausrechnen. Sonst bleiben unsichtbare Reste stehen, an denen man hängen bleibt
  glaette(i0,i1,j0,j1,k0,k1){const D=this.D,m=Math.ceil(KL/S)+1;i0=Math.max(1,i0-m);i1=Math.min(NX-2,i1+m);j0=Math.max(1,j0-m);j1=Math.min(NY-2,j1+m);k0=Math.max(1,k0-m);k1=Math.min(NZ-2,k1+m);const a1=S,a2=S*1.414,a3=S*1.732;
    for(let c=k0;c<=k1;c++)for(let b=j0;b<=j1;b++){let q=i0+b*SY+c*SZ;for(let i=i0;i<=i1;i++,q++){if(D[q]<0)continue;if(D[q+1]<0||D[q-1]<0||D[q+SY]<0||D[q-SY]<0||D[q+SZ]<0||D[q-SZ]<0){if(D[q]>S)D[q]=S}else D[q]=KL}}
    const N=[[1,a1],[SY,a1],[SZ,a1],[1+SY,a2],[SY-1,a2],[1+SZ,a2],[SZ-1,a2],[SY+SZ,a2],[SZ-SY,a2],[1+SY+SZ,a3],[SY+SZ-1,a3],[SZ-SY+1,a3],[SZ-SY-1,a3]],o=N.map(n=>n[0]),w=N.map(n=>n[1]);
    for(let c=k0;c<=k1;c++)for(let b=j0;b<=j1;b++){let q=i0+b*SY+c*SZ;for(let i=i0;i<=i1;i++,q++){let d=D[q];if(d<=S)continue;for(let n=0;n<13;n++){const e=D[q-o[n]];if(e<d){const v=(e>0?e:0)+w[n];if(v<d)d=v}}D[q]=d}}
    for(let c=k1;c>=k0;c--)for(let b=j1;b>=j0;b--){let q=i1+b*SY+c*SZ;for(let i=i1;i>=i0;i--,q--){let d=D[q];if(d<=S)continue;for(let n=0;n<13;n++){const e=D[q+o[n]];if(e<d){const v=(e>0?e:0)+w[n];if(v<d)d=v}}D[q]=d}}}
  schmutz(i0,i1,j0,j1,k0,k1){const D=this.D;for(let c=Math.max(0,(k0-2)/CZ|0);c<=Math.min(NZ/CZ-1,(k1+2)/CZ|0);c++)for(let b=Math.max(0,(j0-2)/CY|0);b<=Math.min(NY/CY-1,(j1+2)/CY|0);b++)for(let a=Math.max(0,(i0-2)/CX|0);a<=Math.min(NX/CX-1,(i1+2)/CX|0);a++)this.dreck.add(a+b*NX/CX+c*NX/CX*NY/CY);
    for(let c=k0>>1;c<=k1>>1;c++)for(let b=j0>>1;b<=j1>>1;b++)for(let a=i0>>1;a<=i1>>1;a++){const q=a*2+b*2*SY+c*2*SZ;this.G[a+b*GX+c*GX*GY]=D[q]<0||D[q+1]<0||D[q+SY]<0||D[q+SY+1]<0||D[q+SZ]<0||D[q+SZ+1]<0||D[q+SZ+SY]<0||D[q+SZ+SY+1]<0?1:0}}
  // Zutaten für die Grafikkarte: 0 ist Luft, sonst Zutat + 1. Bleibt beim Beißen gleich
  zutatBild(t){const q=t.image.data;for(let i=0;i<q.length;i++)q[i]=this.D[i]<.02?this.M[i]+1:0;t.needsUpdate=true}
  // Schnitt auf Meereshöhe für den Schaum
  uferBild(t){const q=t.image.data;for(let k=0,o=0;k<NZ;k++)for(let i=0;i<NX;i++,o++)q[o]=clamp((this.D[i+SY+k*SZ]/KL*.5+.5)*255,0,255);t.needsUpdate=true;this.ufer=false}
  // Etwas landet und gehört ab jetzt zur Welt. f, m wie bei form
  lege(x,y,z,r,f,m,t){const D=this.D,vor=(a,b,c)=>a+b*SY+c*SZ,i0=Math.max(1,Math.floor((x-r-ox)/S)-3),i1=Math.min(NX-2,Math.ceil((x+r-ox)/S)+3),j0=Math.max(0,Math.floor((y-r-oy)/S)-3),j1=Math.min(NY-2,Math.ceil((y+r-oy)/S)+3),k0=Math.max(1,Math.floor((z-r-oz)/S)-3),k1=Math.min(NZ-2,Math.ceil((z+r-oz)/S)+3);if(i1<=i0||j1<=j0||k1<=k0)return;this.form(x-r,x+r,y-r,y+r,z-r,z+r,f,m);const q=t?.image.data;if(q){for(let c=k0;c<=k1;c++)for(let b=j0;b<=j1;b++)for(let a=i0;a<=i1;a++){const o=vor(a,b,c);if(D[o]<.02)q[o]=this.M[o]+1}t.needsUpdate=true}this.schmutz(i0,i1,j0,j1,k0,k1);this.wackel=.3}
  // Welche Zutaten liegen offen herum?
  offen(){const n=new Uint32Array(64);for(let c=2;c<NZ-2;c+=2)for(let a=2;a<NX-2;a+=2)for(let b=3;b<NY-2;b++){const q=a+b*SY+c*SZ;if(this.D[q]<0&&(this.D[q+SY]>0||this.D[q+1]>0||this.D[q+SZ]>0))n[this.M[q]]++}return n}
  // Wie viel steht noch in diesem Umkreis?
  rest(x,z,r,y0,y1){const D=this.D,i0=Math.max(1,Math.floor((x-r-ox)/S)),i1=Math.min(NX-2,Math.ceil((x+r-ox)/S)),k0=Math.max(1,Math.floor((z-r-oz)/S)),k1=Math.min(NZ-2,Math.ceil((z+r-oz)/S)),j0=Math.max(1,Math.floor((y0-oy)/S)),j1=Math.min(NY-2,Math.ceil((y1-oy)/S));let n=0;for(let c=k0;c<=k1;c+=2)for(let a=i0;a<=i1;a+=2){const u=ox+a*S-x,w=oz+c*S-z;if(u*u+w*w>r*r)continue;for(let b=j0;b<=j1;b+=2)if(D[a+b*SY+c*SZ]<0)n++}return n}
  // Alles suchen, was nicht mehr am Boden hängt
  lose(){const G=this.G,F=this.F,st=this.st;F.fill(0);let n=0;const p=GX*GY;for(let c=0;c<GZ;c++)for(let a=0;a<GX;a++){const q=a+c*p;if(G[q]){F[q]=1;st[n++]=q}}for(const k of this.anker)for(const q of k)if(G[q]&&!F[q]){F[q]=1;st[n++]=q}
    const flut=(liste)=>{while(n){const q=st[--n];if(liste)liste.push(q);const a=q%GX,b=(q/GX|0)%GY,c=q/p|0;let r;if(a>0&&G[r=q-1]&&!F[r]){F[r]=1;st[n++]=r}if(a<GX-1&&G[r=q+1]&&!F[r]){F[r]=1;st[n++]=r}if(b>0&&G[r=q-GX]&&!F[r]){F[r]=1;st[n++]=r}if(b<GY-1&&G[r=q+GX]&&!F[r]){F[r]=1;st[n++]=r}if(c>0&&G[r=q-p]&&!F[r]){F[r]=1;st[n++]=r}if(c<GZ-1&&G[r=q+p]&&!F[r]){F[r]=1;st[n++]=r}}};flut(null);
    const erg=[];for(let q=0;q<G.length;q++)if(G[q]&&!F[q]){const l=[];F[q]=1;st[n++]=q;flut(l);erg.push(l)}return erg}
  // Loses Stück heraustrennen und als eigenes Netz zurückgeben
  trenne(l){const D=this.D,M=this.M,p=GX*GY;let i0=1e9,i1=0,j0=1e9,j1=0,k0=1e9,k1=0;const da=new Set(l);for(const q of l){const a=q%GX,b=(q/GX|0)%GY,c=q/p|0;i0=Math.min(i0,a);i1=Math.max(i1,a);j0=Math.min(j0,b);j1=Math.max(j1,b);k0=Math.min(k0,c);k1=Math.max(k1,c)}
    i0=i0*2-2;j0=j0*2-2;k0=k0*2-2;const nx=i1*2+4-i0,ny=j1*2+4-j0,nz=k1*2+4-k0,d=new Float32Array(nx*ny*nz),m=new Uint8Array(nx*ny*nz);let V=0,sx=0,sy=0,sz=0;const je=new Float32Array(64);
    for(let c=0,a=0;c<nz;c++)for(let b=0;b<ny;b++)for(let i=0;i<nx;i++,a++){const I=i+i0,J=b+j0,K=c+k0;if(I<0||J<0||K<0||I>=NX||J>=NY||K>=NZ){d[a]=KL;continue}const q=I+J*SY+K*SZ,o=D[q],mein=da.has((I>>1)+(J>>1)*GX+(K>>1)*p);m[a]=M[q];if(o<0&&mein){d[a]=o;const v=Math.min(1,.5-o/S);V+=v;je[M[q]]+=v;sx+=I*v;sy+=J*v;sz+=K*v;D[q]=.45}else d[a]=o<0?.2:o}
    for(const q of l)this.G[q]=0;this.glaette(Math.max(1,i0),Math.min(NX-2,i0+nx),Math.max(0,j0),Math.min(NY-2,j0+ny),Math.max(1,k0),Math.min(NZ-2,k0+nz));this.schmutz(Math.max(1,i0),Math.min(NX-2,i0+nx),Math.max(0,j0),Math.min(NY-2,j0+ny),Math.max(1,k0),Math.min(NZ-2,k0+nz));const v=S*S*S;for(let i=0;i<64;i++)je[i]*=v;const o={v:V*v,je,c:new THREE.Vector3(ox+sx/V*S,oy+sy/V*S,oz+sz/V*S),b:[nx*S,ny*S,nz*S],netz:null};if(o.v<.25||nx*ny*nz>9e5)return o;
    // Große Brocken in Scheiben stricken, damit der Zwischenspeicher reicht
    const g=new THREE.Group();for(let z=0;z<nz;z+=48)for(let y=0;y<ny;y+=48)for(let x=0;x<nx;x+=48){const[a,b]=stricke(d,m,nx,ny,nz,ox+i0*S,oy+j0*S,oz+k0*S,x,y,z,Math.min(48,nx-x),Math.min(48,ny-y),Math.min(48,nz-z),this.T);if(!b)continue;const q=new THREE.BufferGeometry();fuelle(q,a,b);const t=new THREE.Mesh(q,this.mat);t.position.copy(o.c).negate();t.castShadow=true;t.receiveShadow=true;t.frustumCulled=false;g.add(t);o.pr=o.pr||[];for(let r=0;r<14;r++){const e=(Math.random()*a|0)*3;o.pr.push(new THREE.Vector3(vp[e],vp[e+1],vp[e+2]).sub(o.c))}}
    if(!o.pr)return o;g.position.copy(o.c);o.netz=g;return o}
}
