// Musik im 9/8-Takt, Geräusche und Hasan Babas Stimme, alles live erzeugt
import {band,SONGS} from './musik.js';
// Musikregler 0..100, 50 ist deutlich leiser als die Geräusche
let mL=50;const MU=()=>.4*(mL/100)**2;export const musikLaut=v=>{mL=v;if(mus)mus.gain.setTargetAtTime(MU(),A.currentTime,.03)};
let A,aus,mus,fx,an=true,hall,noise;
export const ton={get an(){return an}};
const jetzt=()=>A.currentTime;
export function start(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  aus=A.createDynamicsCompressor();aus.threshold.value=-14;aus.ratio.value=5;const m=A.createGain();m.gain.value=an?.9:0;ton.m=m;aus.connect(m).connect(A.destination);
  mus=A.createGain();mus.gain.value=MU();mus.connect(aus);fx=A.createGain();fx.gain.value=.8;fx.connect(aus);
  noise=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=A.createBuffer(2,A.sampleRate*1.3,A.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}
  hall=A.createConvolver();hall.buffer=ir;const hg=A.createGain();hg.gain.value=.22;hall.connect(hg).connect(aus);mus.connect(hall)}
export function laut(b){an=b;if(ton.m)ton.m.gain.setTargetAtTime(b?.9:0,jetzt(),.02);if(!b)try{speechSynthesis.cancel()}catch(e){}}
export function pause(b){if(A)b?A.suspend():A.resume();if(b)try{speechSynthesis.cancel()}catch(e){}}

/* Bausteine */
function rausch(t,l,f,q,v,z=fx,typ='bandpass',f2){const s=A.createBufferSource();s.buffer=noise;s.loop=true;const b=A.createBiquadFilter();b.type=typ;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+l);b.Q.value=q;const g=A.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+l);s.connect(b).connect(g).connect(z);s.start(t,Math.random()*.6);s.stop(t+l+.02)}
function klang(t,l,f,f2,v,typ='sine',z=fx,an_=.004){const o=A.createOscillator();o.type=typ;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+l);const g=A.createGain();g.gain.setValueAtTime(.0008,t);g.gain.exponentialRampToValueAtTime(v,t+an_);g.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(g).connect(z);o.start(t);o.stop(t+l+.03);return o}

/* Saz: gezupfte Saite (Karplus-Strong), einmal je Ton berechnet */
const saiten={};function saite(f){const k=f.toFixed(1);if(saiten[k])return saiten[k];const sr=A.sampleRate,n=sr*1.1|0,b=A.createBuffer(1,n,sr),d=b.getChannelData(0);
  for(const[df,v]of[[1,1],[1.004,.7],[2.003,.35]]){const N=sr/(f*df)|0,r=new Float32Array(N);let l=0;for(let i=0;i<N;i++){l=l*.35+(Math.random()*2-1)*.65;r[i]=l}let p=0;for(let i=0;i<n;i++){const q=(p+1)%N,x=(r[p]+r[q])*.4978;d[i]+=r[p]*v*.5;r[p]=x;p=q}}
  let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.8/m*Math.min(1,(n-i)/2000);return saiten[k]=b}
function zupf(t,f,v,z=mus){const s=A.createBufferSource();s.buffer=saite(f);const g=A.createGain();g.gain.value=v;const b=A.createBiquadFilter();b.type='highshelf';b.frequency.value=2600;b.gain.value=5;s.connect(b).connect(g).connect(z);s.start(t)}
/* Klarinette mit Schleifer */
function klari(t,l,f,v,von){const o=A.createOscillator(),o2=A.createOscillator();o.type='square';o2.type='triangle';for(const q of[o,o2]){q.frequency.setValueAtTime(von||f*.94,t);q.frequency.exponentialRampToValueAtTime(f,t+.06)}
  const vi=A.createOscillator(),vg=A.createGain();vi.frequency.value=6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.014,t+Math.max(.1,l));vi.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
  const b=A.createBiquadFilter();b.type='lowpass';b.frequency.value=f*3.6;b.Q.value=1.2;const g=A.createGain();g.gain.setValueAtTime(.0005,t);g.gain.linearRampToValueAtTime(v,t+.035);g.gain.setValueAtTime(v,t+l*.75);g.gain.linearRampToValueAtTime(.0005,t+l);
  const g2=A.createGain();g2.gain.value=.5;o.connect(g2).connect(b);o2.connect(b);b.connect(g).connect(mus);for(const q of[o,o2,vi]){q.start(t);q.stop(t+l+.03)}}
const dum=(t,v)=>{klang(t,.26,150,62,v,'sine',mus);rausch(t,.03,500,1,v*.3,mus)},tek=(t,v)=>{rausch(t,.055,3400,2.2,v,mus);klang(t,.05,720,540,v*.3,'triangle',mus)},ka=(t,v)=>rausch(t,.04,2300,2,v*.6,mus);
/* Hicaz auf D: D Es Fis G A B C D */
const H=[0,1,4,5,7,8,10,12,13,16,17,19],ho=n=>146.83*2**(H[n]/12);
// eigene Melodie: je Takt [Achtel, Länge, Stufe]
const LIED=[[[0,2,4],[2,2,5],[4,2,4],[6,1,3],[7,1,2],[8,1,1]],[[0,2,2],[2,1,3],[3,1,2],[4,2,1],[6,3,0]],[[0,2,4],[2,2,5],[4,1,6],[5,1,5],[6,1,4],[7,1,5],[8,1,3]],[[0,1,2],[1,1,3],[2,2,4],[4,2,2],[6,3,1]],
 [[0,2,7],[2,2,8],[4,2,7],[6,1,6],[7,1,5],[8,1,4]],[[0,2,5],[2,1,6],[3,1,5],[4,2,4],[6,3,3]],[[0,1,4],[1,1,3],[2,1,2],[3,1,3],[4,2,4],[6,1,2],[7,1,1],[8,1,2]],[[0,2,1],[2,2,2],[4,1,1],[5,1,0],[6,3,0]]];
let takt=0,naechst=0,uhr,feuer=0,H4,kraft=0,wahl=0;
const TAGE=SONGS.filter(s=>!s.boss),BOSS=SONGS.filter(s=>s.boss);let soll=TAGE[0];
export const lied=(tag,boss)=>{const l=boss?BOSS:TAGE;soll=l[(tag-1+(boss?0:wahl))%l.length];return soll.n};
export const weiter=()=>{const l=soll.boss?BOSS:TAGE;soll=l[(l.indexOf(soll)+1)%l.length];if(!soll.boss)wahl++;return soll.n};export const titel=()=>soll.n;
export const energie=v=>kraft=v; // 0..1, steigt mit der Serie
export const jubelruf=()=>{if(H4&&an&&A.state==='running'){H4.hey(jetzt()+.02,.3);H4.zilgit(jetzt()+.12,1.5,.16)}};
export const stimmung=v=>feuer=v; // 0 Titel, 1 Spiel, 2 Endgegner/Regen
export function musik(){if(!A||uhr)return;naechst=jetzt()+.1;uhr=setInterval(()=>{if(A.state!=='running')return;if(naechst<jetzt()-.5)naechst=jetzt()+.05;while(naechst<jetzt()+.35){
    if(H4&&(!feuer||H4.song!==soll)){H4.ende(naechst);H4=null}if(feuer){H4=H4||band(A,mus,noise,soll);naechst+=H4.takt(naechst,H4.schritt(feuer>1),feuer,kraft);continue}
    const a=feuer>1?.112:feuer?.128:.155,t=naechst,L=LIED[takt%8],tr=(takt>>3)%2;
    for(const i of[0,4])dum(t+i*a,.8);if(feuer)dum(t+3.5*a,.35);for(const i of[2,6,7])tek(t+i*a,.34);if(feuer)for(const i of[1,3,5,8])ka(t+i*a,.2+Math.random()*.1);if(feuer>1)for(let i=0;i<18;i++)rausch(t+i*a/2,.025,7800,2,i%2?.05:.1,mus);if(takt%8===7&&feuer)for(let i=0;i<5;i++)tek(t+(6.5+i*.5)*a,.2+i*.04);
    for(const[s,l,n]of L){if(tr&&feuer)klari(t+s*a,l*a*.93,ho(n)*2,.075);else{zupf(t+s*a,ho(n)*2,.42);if(l>1)zupf(t+(s+1)*a,ho(n)*2,.2)}if(tr)zupf(t+s*a,ho(n),.25)}
    for(const i of[0,2,4,6])zupf(t+i*a,[73.4,73.4,takt%4===3?77.8:110,73.4][i/2]*(i===6?2:1),.4);
    naechst+=9*a;takt++}},90)}

/* Geräusche */
const wenn=f=>(...a)=>{if(A&&an&&A.state==='running')f(jetzt()+.001,...a)};
export const g={
  wurf:wenn(t=>rausch(t,.2,500,1.4,.3,fx,'bandpass',2600)),
  klatsch:wenn((t,h=1)=>{rausch(t,.045,2600*h,.7,1.1);rausch(t+.004,.13,950*h,.9,.8);klang(t,.13,230*h,85,.75);const q=A.createGain();q.gain.value=.5;q.connect(hall);rausch(t,.05,1800,.8,.8,q)}),
  knack:wenn(t=>{rausch(t,.022,5200,.6,1);rausch(t+.012,.06,2400,1,.6);klang(t,.04,1900,320,.3,'square')}),
  quietsch:wenn(t=>{const o=klang(t,.28,700,1500,.16,'sawtooth');o.frequency.linearRampToValueAtTime(1100,t+.12);rausch(t,.1,900,1.5,.4)}),
  maeh:wenn(t=>{for(let i=0;i<9;i++)klang(t+i*.055,.06,430-i*7+(i%2)*45,380,.17,'sawtooth')}),
  iah:wenn(t=>{for(let i=0;i<2;i++){klang(t+i*.5,.2,620,780,.16,'sawtooth',fx,.03);klang(t+.22+i*.5,.26,330,210,.22,'sawtooth',fx,.03)}}),
  trommel:wenn(t=>{for(const[d,f]of[[0,150],[.16,130]]){klang(t+d,.12,f,f*.5,.6);rausch(t+d,.05,1800,1,.4)}rausch(t+.36,.5,6200,.6,.5);klang(t+.36,.16,90,50,.7)}),
  daneben:wenn(t=>{rausch(t,.12,380,1,.28);klang(t,.1,140,80,.2)}),
  holz:wenn(t=>{klang(t,.09,820,610,.5,'triangle');rausch(t,.03,1500,2,.5)}),
  blech:wenn(t=>{for(const f of[523,787,1319,2011])klang(t,.7,f,f*.995,.13,'triangle')}),
  topf:wenn(t=>{for(let i=0;i<7;i++)klang(t+i*.028+Math.random()*.02,.09,1400+Math.random()*2600,900,.13,'triangle');rausch(t,.2,2600,.8,.5)}),
  platsch:wenn(t=>{rausch(t,.25,700,.8,.9,fx,'lowpass',180);klang(t,.16,300,70,.5)}),
  moewe:wenn(t=>{for(let i=0;i<3;i++){const o=klang(t+i*.16,.15,1150-i*60,780,.11,'sawtooth');o.frequency.linearRampToValueAtTime(1500-i*70,t+i*.16+.05)}}),
  gurr:wenn(t=>{for(let i=0;i<3;i++)klang(t+i*.11,.1,420,330,.13,'triangle')}),
  kraeh:wenn(t=>{for(let i=0;i<2;i++){klang(t+i*.2,.15,620,430,.1,'sawtooth');rausch(t+i*.2,.15,1300,1.5,.18)}}),
  miau:wenn(t=>{const o=klang(t,.5,520,430,.2,'sawtooth',fx,.06);o.frequency.setValueAtTime(520,t);o.frequency.linearRampToValueAtTime(880,t+.18);o.frequency.linearRampToValueAtTime(480,t+.5)}),
  horn:wenn(t=>{for(const f of[116,146,174])klang(t,1.5,f,f*.99,.12,'sawtooth',fx,.1)}),
  leer:wenn(t=>klang(t,.06,240,180,.3,'square')),
  laden:wenn((t,i=0)=>{rausch(t,.05,900+i*110,2,.45);klang(t,.05,300+i*45,280,.2,'triangle')}),
  gold:wenn(t=>[0,4,7,12].forEach((n,i)=>klang(t+i*.055,.35,880*2**(n/12),0,.16,'triangle'))),
  bonus:wenn(t=>[0,1,4,5,7,12].forEach((n,i)=>zupf(t+i*.06,293.66*2**(n/12),.6,fx))),
  bruch:wenn(t=>{rausch(t,.35,5200,.7,.7);for(let i=0;i<12;i++)klang(t+Math.random()*.35,.12,2400+Math.random()*3800,0,.09,'triangle')}),
  regen:wenn(t=>{rausch(t,1.2,300,1,.6,fx,'bandpass',4800);[0,1,4,5,7,8,10,12].forEach((n,i)=>zupf(t+i*.07,293.66*2**(n/12),.8,fx))}),
  knall:wenn(t=>{rausch(t,.9,240,.6,.9,fx,'lowpass',70);klang(t,.4,120,38,.7);for(let i=0;i<10;i++)rausch(t+.25+Math.random()*.6,.05,4200,1.5,.13)}),
  boss:wenn(t=>{for(const[f,d]of[[73.4,0],[77.8,.32],[73.4,.64]])for(const m of[1,2,3])klang(t+d,.45,f*m,0,.2/m,'sawtooth',fx,.02)}),
  pfft:wenn(t=>{rausch(t,.9,2600,1.2,.5,fx,'bandpass',500);klang(t,.8,900,180,.16,'sawtooth')}),
  rakete:wenn(t=>rausch(t,1,300,1,.55,fx,'bandpass',2400)),
  donner:wenn(t=>{rausch(t+.25,2.2,190,.5,1,fx,'lowpass',45);rausch(t+.2,.3,900,.6,.4)}),
  tick:wenn(t=>klang(t,.05,1100,0,.18,'square')),
  ende:wenn(t=>[12,8,7,4,1,0].forEach((n,i)=>zupf(t+i*.13,293.66*2**(n/12),.8,fx))),
  klick:wenn(t=>klang(t,.05,620,820,.18,'triangle')),
};
/* Stimme: türkische Gerätestimme, sonst gemurmelte Silben */
let stimme,letzte=0;const such=()=>{try{const v=speechSynthesis.getVoices().filter(v=>/^tr/i.test(v.lang));stimme=v.find(x=>/\bmale|tolga|cem|ahmet|erkek/i.test(x.name))||v[0]}catch(e){}};such();try{speechSynthesis.addEventListener('voiceschanged',such)}catch(e){}
const piep=t=>{klang(t,.36,1000,0,.2,'sine',fx,.008);klang(t,.36,1000,0,.05,'square',fx,.008)};let redeNr=0;
// PİİP wird zum Piepton. fern = der Partner ruft aus der Wohnung, andere Stimme
export function rede(txt,wut,fern){if(!an||!A)return Math.max(1,txt.length*.07);const nr=++redeNr,teile=txt.split('PİİP');
  if(stimme){try{speechSynthesis.cancel();const los=i=>{if(nr!==redeNr||!an)return;const q=teile[i].replace(/^[-\s!]+|[-\s]+$/g,''),rest=()=>{if(nr===redeNr&&an&&i<teile.length-1){piep(jetzt()+.01);setTimeout(()=>los(i+1),400)}};if(!/\p{L}/u.test(q))return rest();const u=new SpeechSynthesisUtterance(q);u.voice=stimme;u.lang='tr-TR';u.rate=fern?1.16:1.08;u.pitch=fern?1.3:wut?.62:.5;u.volume=fern?.75:1;u.onend=rest;speechSynthesis.speak(u)};los(0);return Math.max(.8,txt.length*.075+(teile.length-1)*.3)}catch(e){}}
  const VO={a:[800,1250],e:[500,1900],ı:[380,1450],i:[300,2300],o:[480,850],ö:[430,1550],u:[330,720],ü:[300,1750]},t0=jetzt()+.02;let t=t0;
  teile.forEach((tx,n)=>{const sil=[...tx.toLocaleLowerCase('tr')].filter(c=>VO[c]);sil.forEach((c,i)=>{const l=.105+(i===sil.length-1?.13:0),f=(fern?310:(wut?150:118))*(1+.22*Math.sin(i*1.9)+(i===sil.length-1&&wut?.28:0));const o=A.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*1.08,t);o.frequency.linearRampToValueAtTime(f*.93,t+l);const G=A.createGain();G.gain.setValueAtTime(.0005,t);G.gain.linearRampToValueAtTime(fern?.32:.5,t+.02);G.gain.linearRampToValueAtTime(.0005,t+l);
    VO[c].forEach((ff,k)=>{const b=A.createBiquadFilter();b.type='bandpass';b.frequency.value=ff*(fern?1.12:.9);b.Q.value=fern?9:7;const q=A.createGain();q.gain.value=k?.6:1;o.connect(b).connect(q).connect(G)});G.connect(fx);rausch(t,.025,3200,1.5,.1);o.start(t);o.stop(t+l+.02);t+=l+.018});if(n<teile.length-1){piep(t);t+=.42}});
  return t-t0+.2}
