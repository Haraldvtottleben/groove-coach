// Prüft Anschlag-Erkennung und Zuordnung mit erfundenen Signalen. Aufruf: node test/pruefen.js http://localhost:8000/index.html
const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(process.argv[2]);
// 1. Erkennung: erfundene Anschläge (Rauschstoß mit Abklingen + Ton) auf leisem Rauschen
const det=await p.evaluate(async()=>{
  const ctx=new AudioContext();await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([window.__gc.WSRC],{type:'text/javascript'})));
  const sr=ctx.sampleRate,dur=8,buf=ctx.createBuffer(1,sr*dur,sr),d=buf.getChannelData(0);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647*2-1;
  for(let i=0;i<d.length;i++)d[i]=rnd()*0.0005;
  const times=[];for(let k=0;k<12;k++)times.push(0.7+k*0.6154);// Tempo 97, Abstand ungleich zum Blockraster
  for(const t of times){const i0=Math.round(t*sr);for(let i=0;i<sr*.35;i++){const e=Math.exp(-i/sr*9);d[i0+i]+=e*(0.25*rnd()+0.2*Math.sin(2*Math.PI*196*i/sr)+0.1*Math.sin(2*Math.PI*392*i/sr))}}
  const node=new AudioWorkletNode(ctx,'onset',{numberOfOutputs:1,outputChannelCount:[1]});
  const got=[];node.port.onmessage=e=>{if(e.data.t!==undefined)got.push(e.data.t)};
  node.port.postMessage({thr:3});
  const src=ctx.createBufferSource();src.buffer=buf;const g=ctx.createGain();g.gain.value=0;src.connect(node);node.connect(g);g.connect(ctx.destination);
  await ctx.resume();const t0=ctx.currentTime+0.2;src.start(t0);
  await new Promise(r=>setTimeout(r,dur*1000+600));
  return{times,got:got.map(x=>x-t0)};
});
const errsMs=det.times.map(t=>{let m=1e9;for(const x of det.got){if(Math.abs(x-t)<Math.abs(m))m=x-t}return m*1000});
console.log('Anschläge',det.times.length,'erkannt',det.got.length,'Fehler ms (min/max)',Math.min(...errsMs).toFixed(1),Math.max(...errsMs).toFixed(1));
// 2. Zuordnung: Lauf starten, Anschläge mit bekanntem Versatz einspeisen
await p.evaluate(()=>{document.getElementById('dr').value='off';document.getElementById('vm').value='off'});
await p.selectOption('#fe','3');
const mt=await p.evaluate(async()=>{
  const {fbOnset,MIC}=window.__gc;MIC.on=true;
  document.getElementById('tap').click();
  while(!window.__gc.getRun())await new Promise(r=>setTimeout(r,5));
  return true});
const res=await p.evaluate(async()=>{
  const {fbOnset,MIC,getRun,getCtx}=window.__gc,r=getRun(),ctx=getCtx();
  const inL=(ctx.baseLatency||0)+MIC.lat,per=r.period,deltas=[0.01,-0.07,0.09,null,0.14,0.0,null,-0.03];
  const wait=ms=>new Promise(x=>setTimeout(x,ms));
  for(let gi=0;gi<deltas.length;gi++){
    const t=r.t0+gi*per,d=deltas[gi];if(d===null)continue;
    const wt=(t+d+inL+0.02-ctx.currentTime)*1000;if(wt>0)await wait(wt);
    fbOnset(t+d+inL);
  }
  await wait(1500);
  return{hist:MIC.hist,line:document.getElementById('fbLine').textContent}
});
console.log('Takt-Zusammenfassungen:',JSON.stringify(res.hist));console.log('Letzte Zeile:',res.line);
console.log('Konsolenfehler',errs);
await b.close()})();
