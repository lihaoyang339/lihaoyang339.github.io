'use strict';
let ctx,master,channels=[],voices=[],engineOn=false,zero=0,initialPos=0,token=0;
const localMode=location.protocol==='file:'||!window.AudioContext;
const audioMemo=new Map();
const pathOf=c=>c.lane===0?bedPath(c.t):localAudio(c.t);
const clock=()=>localMode?performance.now()/1000:ctx.currentTime;
const enginePos=()=>engineOn?initialPos+Math.max(0,clock()-zero)*rate:playPos;
function prepareGraph(){
 if(localMode||ctx)return;
 ctx=new AudioContext({latencyHint:'interactive'});
 master=ctx.createDynamicsCompressor();
 master.threshold.value=-5;master.knee.value=5;master.ratio.value=15;
 master.attack.value=.002;master.release.value=.17;master.connect(ctx.destination);
 channels=lanes.map(()=>{const g=ctx.createGain();g.connect(master);return g});
}
function getBuffer(c){
 const path=pathOf(c);
 if(audioMemo.has(path))return audioMemo.get(path);
 const job=fetch(path).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
  .then(raw=>ctx.decodeAudioData(raw)).catch(()=>{audioMemo.delete(path);return null});
 audioMemo.set(path,job);
 if(audioMemo.size>58)audioMemo.delete(audioMemo.keys().next().value);
 return job
}
function primeMix(){
 if(localMode)return;
 prepareGraph();
 score.filter(c=>c.end>playPos&&c.start<playPos+12).forEach(getBuffer)
}
function updateBus(){
 if(localMode)return;
 channels.forEach((g,i)=>{
  const vol=laneOpen(i)?toAmp(mixPrefs.levels[i])*(i===0&&engineOn?duckAt(playPos):1):0;
  g.gain.setTargetAtTime(vol,ctx.currentTime,.017)
 })
}
function haltMix(){
 engineOn=false;token++;
 for(const v of voices){
  if(v.el){v.el.pause();continue}
  try{v.src.stop()}catch{}
  v.src.disconnect();v.g.disconnect();v.pan?.disconnect()
 }
 voices=[];
}
function envelope(c,t,head,tail){
 const fade=Math.min(1,(t-head)/.012,(tail-t)/.018);
 return c.gain*scoreEnvelope(c,t)*Math.max(0,fade)
}
// Overlap the tail and head of a repeating room tone, avoiding a hard loop boundary.
function roomBuffer(b){
 if(b.duration<.5)return b;
 const n=Math.min(Math.floor(b.length*.16),Math.round(b.sampleRate*.45)),length=b.length-n;
 const out=ctx.createBuffer(b.numberOfChannels,length,b.sampleRate);
 for(let ch=0;ch<b.numberOfChannels;ch++){
  const a=b.getChannelData(ch),v=out.getChannelData(ch);
  v.set(a.subarray(n));
  for(let j=0;j<n;j++){
   const u=(j+.5)/n*Math.PI*.5;
   v[length-n+j]=a[length+j]*Math.cos(u)+a[j]*Math.sin(u)
  }
 }
 return out
}
function queueVoice(c,buffer){
 if(!buffer||!engineOn)return;
 const now=enginePos(),start=Math.max(now,c.start),end=c.end;
 if(end-start<.016)return;
 const b=c.loop&&c.lane===2?roomBuffer(buffer):buffer;
 let offset=start-c.start+c.offset;
 if(c.loop)offset%=b.duration;
 if(offset>=b.duration)return;
 const at=Math.max(ctx.currentTime+.002,zero+(start-initialPos)/rate),dur=(end-start)/rate;
 const src=ctx.createBufferSource(),g=ctx.createGain();
 src.buffer=b;src.loop=!!c.loop;src.playbackRate.value=rate;
 const pan=c.pan&&ctx.createStereoPanner?ctx.createStereoPanner():null;
 src.connect(g);
 if(pan){g.connect(pan);pan.connect(channels[c.lane]);pan.pan.setValueAtTime(-c.pan,at);pan.pan.linearRampToValueAtTime(c.pan,at+dur)}
 else g.connect(channels[c.lane]);
 const points=Math.min(40000,Math.max(18,Math.ceil((end-start)*(c.lane===0?50:140))));
 const curve=Float32Array.from({length:points},(_,i)=>envelope(c,start+(end-start)*i/(points-1),start,end));
 g.gain.setValueCurveAtTime(curve,at,dur);
 src.start(at,offset);src.stop(at+dur);
 voices.push({src,g,pan,c});
}
function localTick(){
 for(const v of voices){
  const {c,el}=v,dt=playPos-c.start+c.offset;
  if(playPos<c.start||playPos>=c.end){if(!el.paused)el.pause();continue}
  el.volume=laneOpen(c.lane)?clamp(scoreEnvelope(c,playPos)*c.gain*toAmp(mixPrefs.levels[c.lane])*(c.lane?1:duckAt(playPos)),0,1):0;
  if(!v.fired){
    v.fired=true;el.loop=!!c.loop;el.playbackRate=rate;
    el.currentTime=dt%measure(c.t)[0];
    el.play().catch(e=>{if(e.name!=='AbortError'&&engineOn)notify('无法播放这段素材')})
  }
 }
}
async function startMix(){
 stopSound();haltMix();prepareGraph();
 const id=token;
 const pending=score.filter(c=>c.end>playPos).sort((a,b)=>a.start-b.start);
 if(localMode){
  voices=pending.map(c=>({c,el:new Audio(pathOf(c)),fired:false}));
  initialPos=playPos;zero=clock();engineOn=true;localTick();return
 }
 if(ctx.state!=='running')await ctx.resume();
 if(id!==token)return;
 const ready=pending.filter(c=>c.start<playPos+1.2);
 const label=$('#mixReadout');
 if(label)label.textContent='正在准备音轨';
 const first=await Promise.all(ready.map(getBuffer));
 if(id!==token||!playerRunning)return;
 if(first.some(t=>!t))notify('部分音频加载失败，已播放可用音轨');
 initialPos=playPos;zero=clock()+.055;engineOn=true;updateBus();
 ready.forEach((c,i)=>queueVoice(c,first[i]));
 let failed=false;
 for(const c of pending.slice(ready.length))getBuffer(c).then(buf=>{
  if(id!==token||!engineOn)return;
  if(!buf&&!failed){failed=true;notify('部分音频不可用，请稍后重试')}
  queueVoice(c,buf)
 });
}
let lastMixLabel='';
function mixTick(){
 if(engineOn){
  if(localMode)localTick();
  else channels[0].gain.setTargetAtTime(laneOpen(0)?toAmp(mixPrefs.levels[0])*duckAt(playPos):0,ctx.currentTime,.025);
 }
 const active=score.filter(c=>laneOpen(c.lane)&&c.start<=playPos&&playPos<c.end);
 const label=engineOn?'正在播放 · '+new Set(active.map(c=>c.lane)).size+' 轨':playerRunning?'正在准备音轨':'声画预览';
 const box=$('#mixReadout');
 if(box&&box.textContent!==label)box.textContent=label;
 const ids=engineOn?active.map(c=>c.id).join(','):'';
 if(ids!==lastMixLabel){
  lastMixLabel=ids;
  $$('[data-clip]').forEach(b=>b.classList.toggle('sounding',engineOn&&active.some(c=>c.id===b.dataset.clip)));
  $$('[data-track]').forEach(b=>b.classList.toggle('sounding',engineOn&&active.some(c=>c.lane===+b.dataset.track)));
 }
}
