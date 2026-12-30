// Eigene Songs für Terlik!, alle live erzeugt, keine Samples, keine fremden Melodien.
// Noten: Stufe[Verzierung]_Länge in Schritten, r = Pause, | trennt Takte.  t=Triller v=Vorschlag z=Zieher s=Stottern
// Trommeln: ein Zeichen je Schritt, x laut, o mittel, . nichts. Neue Songs hinten anfügen, prüfen mit pruefe().
const US=[0,1.5,3,5,7,8,10],HI=[0,1,4,5,7,8,10],KU=[0,1,3,5,7,8,10],MO=[0,2,3,5,7,8,10],HU=[0,1.5,3,5,7,9,10],DU=[0,1,3,5,6,8,10];
const KLANG={
  zurna:{v:1,o:[['sawtooth',1,.42],['sawtooth',1.007,.34],['square',.5,.2],['sawtooth',2.003,.12]],k:4.5,hp:330,p:[[1250,2.2,10],[2900,1.8,15]],lp:3600,vib:38},
  klarinette:{v:1.9,o:[['square',1,.5],['triangle',1,.5],['square',1.004,.15]],k:1.6,hp:180,p:[[900,1.6,7],[2100,2,8]],lp:2900,vib:30},
  saz:{v:3,o:[['sawtooth',1,.5],['sawtooth',2.004,.28],['square',1.003,.2],['sawtooth',3.01,.1]],k:2.4,hp:200,p:[[1700,1.5,9],[3600,2,10]],lp:4200,vib:14,zupf:1},
  pfeife:{v:2.6,o:[['square',1,.4],['sawtooth',1.01,.4],['sawtooth',.993,.4]],k:1.3,hp:260,p:[[2200,1,6],[4200,1.5,8]],lp:4600,vib:16},
  kemence:{v:1.7,o:[['sawtooth',1,.5],['sawtooth',1.5,.26],['sawtooth',1.005,.3]],k:3,hp:300,p:[[1050,2.5,9],[2500,2,12]],lp:4000,vib:20},
  fuzz:{v:0.9,o:[['square',1,.5],['sawtooth',1.012,.5],['square',.5,.35]],k:9,hp:160,p:[[800,1.4,8],[2400,2,11]],lp:3200,vib:26}};
export const SONGS=[
 {n:'Kemer Halayı',bpm:138,st:16,sk:US,g:146.83,kl:'zurna',okt:2,vol:0.88,
  kick:'x...x...x...x...',dum:'o.......o..o....',tek:'...o..o.....o...',ka:'.o.o.o.oo.o..o.o',cl:'....x.......x...',hat:'..x...x...x...x.',bass:[[2,2,0],[6,2,0],[8,1,0],[10,2,0],[13,1,1],[14,2,0]],bt:[0,0,6,0,0,5,6,0],hey:1,
  ph:{A:'4t_3 3_1 4v_2 3 2v 3 2 1|2t_4 1 2 0z_5 r_1 1|4 5_1 4_1 5v 6 5t_3 4_1 3 4|3_1 2_1 3 2v 1 0z_6 r',B:'7z_3 8_1 7v 6 7t_3 6_1 5 4|5v 6 5t_4 4 3_1 4_1 4z_4|7_1 6_1 7_1 8_1 9v 8 7 6v 5 6|5 4_1 3_1 4v 2 3t_4 2_1 1_1 0',C:'4s_3 5_1 4 r_1 3_1 4s_3 5_1 6v 5|3s_3 4_1 3 r_1 2_1 3s_3 4_1 5v 4|2s_3 3_1 2 r_1 1_1 2s_3 3_1 4v 3|2_1 3_1 4_1 5_1 6_1 7_1 8v 7t_7 r_1',D:'4z_14 r|5t_8 4_3 r_1 3_3 r_1|2t_14 r|1 2 3 4 5_1 6_1 7_1 8_1 9t_4'},form:'A B C A C B D! C'},
 {n:'Roman Havası 3000',bpm:146,st:18,sk:HI,g:164.81,kl:'klarinette',okt:2,vol:0.68,
  kick:'x...x...x...x.....',dum:'x.......o...o.....',tek:'....o.......o..o.o',ka:'..o...o.o.o...o...',cl:'....x.......x...x.',hat:'..x...x...x...x.x.',bass:[[0,3,0],[4,3,0],[8,3,0],[12,2,0],[14,2,1],[16,2,0]],bt:[0,0,0,1,0,3,1,0],hey:1,
  ph:{A:'4t_4 5 4 3 2 3v 2_4|2 3 4v_4 2 1 0_6|4 5 6v 7 6 5 4t_6|3 2 1v 2 1 0 0z_6',B:'7z_6 8 7 6v 5 6_4|5 6 5 4 4t_6 r_4|4s_4 5 4s_4 3 2 3 2|3s_4 4 2 1 0z_6 r',C:'r 4_1 4_1 5 4 r 4_1 4_1 3 2_4|r 3_1 3_1 4 3 r 3_1 3_1 2 1_4|7 6 5 4 5 4 3 2_4|1 2 3 2v_4 1 0z_6'},form:'A A B C A B C B!'},
 {n:'Anadolu Surf',bpm:126,st:16,sk:KU,g:164.81,kl:'saz',okt:1,vol:1,
  kick:'x..x..x...x.x...',dum:'................',tek:'..o....o..o....o',ka:'o.o.o.o.o.o.o.o.',cl:'....x.......x...',hat:'x.x.x.x.x.x.x.xx',bass:[[0,2,0],[3,1,1],[4,2,0],[6,2,1],[8,2,0],[10,2,0],[12,2,1],[14,2,0]],bt:[0,0,5,1,0,3,5,1],
  ph:{A:'0 0_1 0_1 4v 3_1 4_1 2 1 0 -1|0 2_1 3_1 4_4 r 5_1 4_1 3 2|4_1 4_1 5_1 4_1 7v_4 6 5 4 3|2 3_1 2_1 1 0 0z_6 r',B:'7_1 7_1 7_1 8_1 7 6 5_1 5_1 5_1 6_1 5 4|4_1 4_1 4_1 5_1 4 3 2_4 1_4|0_1 2_1 4_1 2_1 1_1 3_1 5_1 3_1 2_1 4_1 6_1 4_1 3_1 5_1 7_1 5_1|7z_6 6_1 5_1 4 2 1 0'},form:'A A B A B B! A B'},
 {n:'All Inclusive Ultra Mega',bpm:132,st:16,sk:MO,g:130.81,kl:'pfeife',okt:2,vol:0.88,
  kick:'x...x...x...x...',dum:'................',tek:'...o......o..o..',ka:'................',cl:'....x.......x...',hat:'..x...x...x...x.',bass:[[2,2,0],[6,2,0],[10,2,0],[14,2,1]],bt:[0,5,2,6],ak:[0,5,2,6],stich:'x..x..x...x..x..',hey:1,
  ph:{A:'4_3 4_3 5 4 2 4_4|5_3 5_3 4 2 0 2_4|4_3 4_3 6 4 2 4_4|3_3 3_3 1 3 1 1_4',B:'7 r_1 7_1 7 6 4 r 2 4|5 r_1 5_1 5 4 2 r 0 2|4 r_1 4_1 4 6 7 r 8 9|8 r_1 8_1 8 6 5 r 3 1'},form:'A A B B A! B A B'},
 {n:'Karadeniz Turbo',bpm:150,st:14,sk:HU,g:196,kl:'kemence',okt:2,vol:0.73,
  kick:'x...x..x...x..',dum:'..............',tek:'..o.o.o..o.o.o',ka:'.o.o.o.o.o.o.o',cl:'....x......x..',hat:'x.x.x..x.x.x..',bass:[[0,2,0],[2,2,0],[4,3,0],[7,2,0],[9,2,1],[11,3,0]],bt:[0,0,6,0,0,3,6,0],hey:1,
  ph:{A:'4t 3_1 4_1 5_1 4_1 3_1 2 3_1 2_1 1_1 2_1 1_1|0 1 2_3 3_1 2_1 1_1 0_1 1_3|4_1 4_1 5_1 5_1 6_3 5_1 5_1 4_1 4_1 3_3|2_1 3_1 2_1 1_1 0_3 0 0 0_3',B:'7 6_1 7_1 8t_3 7_1 6_1 5_1 6_1 5_3|5 4_1 5_1 6t_3 5_1 4_1 3_1 4_1 3_3|3_1 4_1 3_1 2_1 3t_3 2_1 3_1 2_1 1_1 2t_3|4_1 3_1 2_1 1_1 2_1 1_1 0_1 0 4 0_3'},form:'A A B B A B! A B'},
 {n:'Schaben-Alarm',boss:1,bpm:152,st:16,sk:HI,g:146.83,kl:'fuzz',okt:2,vol:0.68,
  kick:'x...x...x...x.x.',dum:'x..o..x...o.....',tek:'...o..o..o..o.oo',ka:'.o.o.o.o.o.o.o.o',cl:'....x.......x...',hat:'x.xxx.xxx.xxx.xx',bass:[[0,1,0],[1,1,0],[2,1,1],[3,1,0],[5,1,0],[6,1,1],[7,1,0],[8,1,0],[10,1,1],[11,1,0],[13,1,0],[14,1,1],[15,1,0]],bt:[0,0,1,0,0,0,5,1],hey:1,
  ph:{A:'0s_4 1 0 4s_4 3 1|0s_4 1 0 -1 0 1v 2|4s_4 5 4 7s_4 5 4|5_1 4_1 3_1 2_1 3_1 2_1 1_1 0_1 1t_4 0z_4',B:'7z_6 5 4z_6 2|1 2 3 4 5t_8|8z_6 7 5z_6 4|4_1 5_1 4_1 3_1 2_1 3_1 2_1 1_1 0z_8'},form:'A A B A B B'},
 {n:'Mangal Inferno',boss:1,bpm:170,st:16,sk:DU,g:146.83,kl:'zurna',okt:2,vol:0.86,
  kick:'x.........x.....',dum:'......o.......o.',tek:'..o...oo.o....oo',ka:'o.o.o.o.o.o.o.o.',cl:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',bass:[[0,4,0],[6,2,1],[8,2,0],[10,4,0],[14,2,1]],bt:[0,0,1,0,0,3,1,6],
  ph:{A:'r_4 0 1 0z_8|r_4 3 1 0t_4 -1_4|r_4 0 1 4z_8|5 4 3 1 0z_8',B:'7_1 r_1 7_1 r_1 8 7 5t_8|4_1 r_1 4_1 r_1 5 4 3t_8|7s_8 8s_4 5s_4|4 3 1 0 1t_4 0z_4'},form:'A B A B B A'},
 {n:'Pullunder Oyun Havası',bpm:142,st:16,sk:HI,g:146.83,kl:'klarinette',okt:2,vol:0.7,
  kick:'x...x...x...x...',dum:'x..o....x.o.....',tek:'....o..o....o.oo',ka:'..o..o.o..o..o.o',cl:'....x.......x...',hat:'..x...x...x...x.',bass:[[0,2,0],[3,2,0],[6,2,1],[8,2,0],[11,2,0],[14,2,1]],bt:[0,0,3,0,0,1,6,0],hey:1,
  ph:{A:'0 2 4t_4 3_1 4_1 5 4 3|2_1 3_1 4 3 2 1v_4 2 1|0 2 4t_4 5_1 6_1 7 6 5|4_1 3_1 2 3v 1 0z_6 r',B:'7s_4 6 5 4v_4 5 6|5s_4 4 3 2v_4 3 4|3_1 4_1 5_1 6_1 7 5 4 3 2 1|2 1 0_4 r 4_1 4_1 0z_4',C:'r 7_1 7_1 6 7 r 5_1 5_1 4 5|r 4_1 4_1 3 4 r 2_1 2_1 1 2|7 5 6 4 5 3 4 2|1_1 2_1 3_1 1_1 2 1 0t_8'},form:'A A B C A B! C B'},
 {n:'Kemer Çak Çak',boss:1,bpm:160,st:16,sk:US,g:155.56,kl:'zurna',okt:2,vol:0.84,
  kick:'x...x...x...x.x.',dum:'..x...o...x..o..',tek:'...oo..o...oo.oo',ka:'o.o..o.oo.o..o.o',cl:'....x..x....x..x',hat:'x.x.x.x.x.x.x.xx',bass:[[0,1,0],[2,1,0],[3,2,1],[6,1,0],[8,1,0],[10,1,0],[11,2,1],[14,2,0]],bt:[0,0,5,0,3,0,6,0],hey:1,
  ph:{A:'4s_4 4 5 4 3 2_4|3s_4 3 4 3 2 1_4|2s_4 2 3 4 5 6_4|7_1 6_1 5_1 4_1 3_1 2_1 1_1 0_1 0t_8',B:'9z_4 8 7 8t_8|8z_4 7 6 7t_8|7_1 r_1 7_1 r_1 6 5 4_1 r_1 4_1 r_1 3 2|1 2 3 1 0z_8'},form:'A B A A B B!'}];
const lies=t=>t.split('|').map(b=>{let k=0;return b.trim().split(/\s+/).map(x=>{const m=/^(r|-?\d+)([tvzs]?)(?:_(\d+))?$/.exec(x);if(!m)throw Error('Note '+x);const q=[k,+(m[3]||2),m[1]==='r'?null:+m[1],m[2]];k+=q[1];return q})});
export function pruefe(){const f=[];for(const s of SONGS){for(const p in s.ph)lies(s.ph[p]).forEach((b,i)=>{const n=b.reduce((a,q)=>a+q[1],0);if(n!==s.st)f.push(`${s.n} ${p}${i+1}: ${n} statt ${s.st}`)});for(const k of['kick','dum','tek','ka','cl','hat'])if(s[k].length!==s.st)f.push(`${s.n} ${k}: ${s[k].length}`);for(const x of s.form.split(' '))if(!s.ph[x[0]])f.push(s.n+' Form '+x)}return f}

export function band(A,ziel,rausch,so){
  const ton=n=>{const o=Math.floor(n/7);return so.g*2**((so.sk[n-o*7]+12*o)/12)},ph={},form=so.form.split(' ').map(x=>[x[0],x[1]==='!']),K=KLANG[so.kl];for(const p in so.ph)ph[p]=lies(so.ph[p]);
  const zerr=k=>{const w=A.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(x*k)/Math.tanh(k)}w.curve=c;return w},gain=(v,z)=>{const g=A.createGain();g.gain.value=v;z&&g.connect(z);return g},filt=(t,f,q,z,db=0)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=db;z&&b.connect(z);return b};
  const aus=gain(.4*so.vol,ziel),pump=gain(1,aus),trocken=gain(1,aus),dauer=[];
  const echo=A.createDelay(1),eR=gain(so.kl==='saz'?.42:.3),eF=filt('bandpass',1800,.7);echo.connect(eF).connect(eR).connect(echo);eR.connect(pump);
  const lA=gain(.0001),lF=filt('lowpass',K.lp,.8,gain(K.v,pump)),hp=(()=>{let z=lF;for(const[f,q,db]of K.p)z=filt('peaking',f,q,z,db);return filt('highpass',K.hp,.7,z)})(),lZ=zerr(K.k);lZ.connect(hp);lA.connect(lZ);lF.connect(gain(.5,echo));
  const osz=K.o.map(([t,m,v])=>{const o=A.createOscillator();o.type=t;o.connect(gain(v,lA));o.start();dauer.push(o);return[o,m]});
  const vib=A.createOscillator(),vibG=gain(0);vib.frequency.value=6.4;vib.connect(vibG);for(const[o]of osz)vibG.connect(o.detune);vib.start();dauer.push(vib);
  const hoehe=(t,f,wie)=>{for(const[o,m]of osz){const p=o.frequency;wie?p.exponentialRampToValueAtTime(f*m,t):p.setValueAtTime(f*m,t)}};
  const bG=gain(.0001),bF=filt('lowpass',420,5,pump),bZ=zerr(2.6);bG.connect(bZ).connect(bF);const bO=[['sawtooth',.4],['square',.25],['sine',.7]].map(([t,v])=>{const o=A.createOscillator();o.type=t;o.connect(gain(v,bG));o.start();dauer.push(o);return o});
  const huell=(g,t,an,v,l,aus_)=>{const p=g.gain;p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(v,t+an);p.setValueAtTime(v,t+Math.max(an,l-aus_));p.linearRampToValueAtTime(.0001,t+l)};
  const zisch=(t,l,f,q,v,z=trocken,typ='bandpass',f2)=>{const s=A.createBufferSource();s.buffer=rausch;s.loop=true;const b=filt(typ,f,q),g=A.createGain();if(f2){b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+l)}g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+l);s.connect(b).connect(g).connect(z);s.start(t,Math.random()*.7);s.stop(t+l+.02)};
  const tonK=(t,l,f,f2,v,typ='sine',z=trocken)=>{const o=A.createOscillator(),g=A.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+Math.min(l,.09));g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+l);o.connect(g).connect(z);o.start(t);o.stop(t+l+.02)};
  const kZ=zerr(2.2);kZ.connect(trocken);const aF=filt('lowpass',2600,1,pump);
  const kick=(t,v)=>{tonK(t,.3,190,46,v,'sine',kZ);zisch(t,.012,3200,.6,v*.35);const p=pump.gain;p.setValueAtTime(.34,t);p.linearRampToValueAtTime(1,t+.15)};
  const dum=(t,v)=>{tonK(t,.17,210,88,v,'sine',kZ);zisch(t,.02,700,1,v*.4)},tek=(t,v)=>{zisch(t,.07,3900,1.4,v*1.7);tonK(t,.05,880,620,v*.5,'triangle')},ka=(t,v)=>zisch(t,.04,3000,1.6,v*1.9);
  const klatsch=(t,v)=>{for(const d of[0,.011,.021,.03])zisch(t+d,d===.03?.13:.02,1500,1.1,v)};
  const hey=(t,v)=>{for(const f of[205,248,310,392]){const o=A.createOscillator(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.93,t);o.frequency.linearRampToValueAtTime(f*1.05,t+.05);o.frequency.linearRampToValueAtTime(f*.8,t+.2);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0006,t+.21);for(const[ff,q]of[[620,5],[1850,7],[2600,8]])o.connect(filt('bandpass',ff,q,g));g.connect(trocken);o.start(t);o.stop(t+.24)}zisch(t,.06,2600,1,v*.6)};
  const zilgit=(t,l,v)=>{for(const m of[1,1.035]){const o=A.createOscillator(),g=A.createGain(),h=gain(.0001),lf=A.createOscillator(),lg=gain(.5);o.type='sawtooth';o.frequency.setValueAtTime(760*m,t);o.frequency.linearRampToValueAtTime(1020*m,t+l*.35);o.frequency.linearRampToValueAtTime(880*m,t+l);lf.type='square';lf.frequency.setValueAtTime(10,t);lf.frequency.linearRampToValueAtTime(13.5,t+l*.6);g.gain.value=.5;lf.connect(lg).connect(g.gain);h.gain.setValueAtTime(.0001,t);h.gain.linearRampToValueAtTime(v,t+.1);h.gain.setValueAtTime(v,t+l*.8);h.gain.linearRampToValueAtTime(.0001,t+l);o.connect(filt('bandpass',1500,2.2,g));o.connect(filt('bandpass',3100,4,g));g.connect(h).connect(trocken);h.connect(echo);for(const q of[o,lf]){q.start(t);q.stop(t+l+.02)}}};
  const akkord=(t,l,n,v)=>{for(const d of[0,2,4])for(const m of[1,1.006]){const o=A.createOscillator(),g=A.createGain();o.type='sawtooth';o.frequency.value=ton(n+d)*(n>4?1:2)*m;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+l);o.connect(g).connect(aF);o.start(t);o.stop(t+l+.02)}};
  const spiel=(t,s,l,n,v,okt,laut)=>{const f=ton(n)*okt,d=l*s;
    if(v==='v'){hoehe(t,ton(n+1)*okt);hoehe(t+.028,f,1)}else if(v==='z'){hoehe(t,f*.89);hoehe(t+.09,f,1);hoehe(t+d*.8,f);hoehe(t+d,f*.955,1)}else hoehe(t,f);
    if(v==='t'){const h=ton(n+1)*okt;for(let i=0;i*s*.5<d-.01;i++)hoehe(t+i*s*.5,i%2?h:f)}
    if(v==='s'){for(let i=0;i<l;i++)huell(lA,t+i*s,.004,laut,s*.62,.02)}
    else if(K.zupf){const p=lA.gain,e=Math.min(d*.98,.55);p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(laut*1.5,t+.004);p.exponentialRampToValueAtTime(.012,t+e);p.linearRampToValueAtTime(.0001,t+e+.004)}
    else huell(lA,t,.007,laut,d*(l>2?.93:.84),.025);
    vibG.gain.setValueAtTime(0,t);if(l>3)vibG.gain.linearRampToValueAtTime(K.vib,t+d*.6)};
  let n=0;const lauf=(m,f)=>{for(let k=0;k<so.st;k++)if(m[k]!=='.')f(k,m[k]==='x'?1:.55)};
  return{song:so,hey,zilgit,schritt:wild=>60/(so.bpm*(wild&&!so.boss?1.07:1))/4,
    // ein Takt ab t, s = Schritt in Sekunden, stufe 1 Spiel / 2 Boss und Regen, e = Energie 0..1 (Serie)
    takt(t,s,stufe,e=0){const teil=Math.floor(n/4)%form.length,i=n%4,[name,pause]=form[teil],wild=stufe>1,at=k=>t+k*s,N=so.st;echo.delayTime.setValueAtTime(s*3,t);
      lF.frequency.setTargetAtTime(pause?1200+i*800:K.lp*(1+e*.85+(wild?.25:0)),t,.15);
      if(!pause||i===3)lauf(so.kick,(k,v)=>kick(at(k),.95*v));lauf(so.dum,(k,v)=>dum(at(k),.55*v));lauf(so.tek,(k,v)=>tek(at(k),.6*v));lauf(so.ka,(k,v)=>ka(at(k+(k%2?.12:0)),(k%2?.2:.28)*v+e*.05));
      if(!pause){lauf(so.cl,k=>klatsch(at(k),.62));lauf(so.hat,(k,v)=>zisch(at(k),.06,7600,.8,(.4+e*.15)*v,trocken,'highpass'));if(wild)for(let k=0;k<N;k++)zisch(at(k),.03,8600,.8,.16,trocken,'highpass')}
      if(i===3){const w=wild||pause?8:4;for(let k=0;k<w*2;k++)tek(at(N-w+k*.5),.13+k*.018)}
      if(pause&&i===3)zisch(at(0),s*N,500,1.2,.2,trocken,'bandpass',7000);if(!pause&&i===0&&n)zisch(t,1.1,5600,.5,.5,trocken,'highpass');
      const g=so.bt[n%so.bt.length]-7;for(const[k,l,o]of pause?[[0,N-2,0]]:so.bass){const f=ton(g)*(o?2:1)*(so.g>150&&g>-4?.5:1);for(const q of bO)q.frequency.setValueAtTime(f,at(k));huell(bG,at(k),.006,.62,l*s*.9,.02);bF.frequency.setValueAtTime(260,at(k));bF.frequency.linearRampToValueAtTime(wild?1300:760,at(k)+.025);bF.frequency.exponentialRampToValueAtTime(240,at(k)+l*s*.9)}
      if(so.stich)lauf(so.stich,k=>akkord(at(k),s*2.2,so.ak[n%so.ak.length],pause?.07:.11));
      for(const[k,l,m,v]of ph[name][i])if(m!==null)spiel(at(k),s,l,m,v,so.okt*(wild&&teil%2&&so.okt<2?2:1),.4);
      if(so.hey&&(i===1||i===3))hey(at(N-(i===3?4:2)),.2);if(pause&&i===2&&so.hey)zilgit(at(0),s*(N-2),.12);
      n++;return s*N},
    ende(t){aus.gain.setTargetAtTime(.0001,t,.04);for(const o of dauer)o.stop(t+.5);setTimeout(()=>{try{aus.disconnect();echo.disconnect();eR.disconnect()}catch(e){}},Math.max(0,(t-A.currentTime+1)*1000))}}}
