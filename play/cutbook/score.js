'use strict';
const kitBy=k=>kits.find(a=>a.k===k);
const lanes=[
 ['配乐','#57cba2','段落起伏和重音前的降音，让画面细节有位置。'],
 ['动作','#70bce9','先找动作发生的那一帧，再把实声的起音对齐。'],
 ['环境','#97b5a2','用较低的音量跨过切点，让空间自然衔接。'],
 ['转场','#bb9bed','声先画入。掠过声的峰值对齐画面切换，尾音收短。'],
 ['重音','#ffac69','把力度留给少数关键帧。独听起音，再开配乐判断是否太重。']
];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),toAmp=d=>10**(d/20);
const effectByName=name=>sounds.find(t=>t.k===name);
const typeScore=(t,i)=>i===0?!t.kind:[[],['engine','tvc','film','kitchen','click','typing','tick','variety'],['ambience'],['whoosh','transition','riser','glitch'],['impact','ding','pop']][i].includes(t.kind);
const bedPath=t=>bedLengths[t.k]?'beds/'+t.k+'.mp3':localAudio(t);
const measure=t=>measurements[t.k]||[t.secs,0,.08,.16,[]];
let score=[],plan,mixPrefs,activeLane=1,selectedCue='',muted=[],solos=[],simpleMix=false;
const currentCue=()=>score.find(c=>c.id===selectedCue);
const laneOpen=i=>!muted[i]&&(solos.some(Boolean)?solos[i]:!simpleMix||i<2);
const sceneTime=p=>{
 const v=clamp(p/5*workRows.length,0,workRows.length);
 const i=Math.min(workRows.length-1,Math.floor(v)),row=workRows[i];
 return row.start+(v-i)*(row.end-row.start);
};
const defaultsMix=()=>({song:null,fx:[],edits:{},levels:[0,0,0,0,0],extra:[],bundles:[],cc0:false});
function normalizeMix(m={}){
 const result=defaultsMix(),safeKey=k=>typeof k==='string'&&/^[pmf][a-z0-9]{1,20}$/.test(k);
 result.cc0=m.cc0===true;
 if(safeKey(m.song))result.song=m.song;
 if(Array.isArray(m.fx))result.fx=m.fx.slice(0,3600).map(k=>safeKey(k)?k:null);
 result.levels=lanes.map((l,i)=>clamp(Number(m.levels?.[i])||0,-36,6));
 for(const [id,d] of Object.entries(m.edits||{})){
  if(!/^[afwheb]\d{1,17}$/.test(id)||!d)continue;
  result.edits[id]={key:safeKey(d.key)?d.key:null,skip:!!d.skip,move:clamp(Number(d.move)||0,-20,20),vol:clamp(Number(d.vol)||0,-24,9)};
 }
 if(Array.isArray(m.extra))result.extra=m.extra.filter(x=>x&&/^e\d{10,17}$/.test(x.id)&&[1,2,3,4].includes(x.lane)&&Number.isFinite(x.pos)&&x.pos>=0&&x.pos<=1&&safeKey(x.key)).slice(0,150);
 if(Array.isArray(m.bundles))for(const b of m.bundles.slice(0,48)){
  if(!b||typeof b.uid!=='string'||!/^\d{10,16}$/.test(b.uid)||!kitBy(b.k)||!Number.isFinite(b.pos)||result.bundles.some(x=>x.uid===b.uid))continue;
  result.bundles.push({uid:b.uid,k:b.k,pos:clamp(b.pos,0,1),part:Number.isInteger(b.part)&&b.part>0?b.part:null})
 }
 return result;
}
function chooseMix(e){
 plan=arrangements[styleKey(e)]||arrangements[{宣传片:'launch',广告片:'car',纪录片:'portrait',Vlog:'road',活动混剪:'live',剧情短片:'mystery'}[e.category]||'portrait'];
 mixPrefs=normalizeMix(db.mix?.[e.id]);
 sideFilter='match';sideQuery='';sideLimit=30;activeLane=1;selectedCue='';simpleMix=false;
 muted=lanes.map(()=>false);solos=lanes.map(()=>false);
}
function buildScore(){
 const key=styleKey(opened),s=soundBy(mixPrefs.song);
 songChoice=s&&!s.kind?s:soundBy(defaultBGM[key])||sounds.find(t=>!t.kind&&matchSound(t,opened))||sounds[0];
 score=[{id:'song',lane:0,start:0,end:seconds,point:0,offset:0,t:songChoice,gain:Math.min(.87,.108/measure(songChoice)[3]),loop:true,pan:0}];
 const add=(id,lane,point,name,length=2.6,trim=0,pan=0)=>{
  const edit=mixPrefs.edits[id]||{};if(edit.skip)return;
  const replacement=soundBy(edit.key),fallback=typeof name==='string'?effectByName(name):name;
  const t=replacement?.kind?replacement:fallback;
  if(!t?.kind)return;
  const [dur,attack,peak,rms]=measure(t),ambient=lane===2;
  const len=Math.max(.05,ambient?length:Math.min(dur,length));
  const sync=clamp(point+(edit.move||0),0,seconds-.04);
  const pivot=ambient?0:lane===3?peak:attack;
  const advance=Math.min(sync,pivot,lane===3?len*(t.kind==='riser' ? .89 : .58):Math.min(.12,len*.22));
  const offset=ambient?0:clamp(pivot-advance,0,Math.max(0,dur-.075));
  const start=Math.max(0,sync-advance),end=Math.min(seconds,start+(ambient?len:Math.min(dur-offset,len)));
  const gain=Math.min(.81,[0,.112,.025,.069,.134][lane]/Math.max(.02,rms))*toAmp(trim+(edit.vol||0));
  score.push({id,lane,point:sync,start,end,offset,t,gain,pan,loop:ambient&&len>dur,auto:!edit.key});
 };
 workRows.forEach((r,i)=>{
  const t=soundBy(mixPrefs.fx[i]),name=t?.kind?t:plan.fx[i%5];
  const maxTime=styleKey(opened)==='car'&&i===3 ? .54 : Math.min(4.8,(r.end-r.start)*.9);
  add('a'+i,1,r.start,name,maxTime,0,0)
 });
 plan.detail.forEach(([pos,name,len,trim,pan],i)=>add('f'+i,1,sceneTime(pos),name,len,trim,pan));
 plan.air.forEach(([inP,out,name,trim],i)=>add('w'+i,2,sceneTime(inP),name,sceneTime(out)-sceneTime(inP),trim));
 plan.sweep.forEach(([pos,name,len,trim,pan],i)=>add('h'+i,3,sceneTime(pos),name,len,trim,pan));
 plan.hit.forEach(([pos,name,len,trim,pan],i)=>add('e'+i,4,sceneTime(pos),name,len,trim,pan));
 for(const x of mixPrefs.extra)add(x.id,x.lane,x.pos*seconds,soundBy(x.key),x.lane===2?Math.min(10,seconds):measure(soundBy(x.key)||{})[0]||3);
 score.sort((a,b)=>a.start-b.start||a.lane-b.lane);
 // Adjacent actions on the same lane yield to the next attack.
 for(const lane of [1,3,4]){
  const list=score.filter(c=>c.lane===lane);
  for(let i=0;i<list.length-1;i++){
   let c=list[i],next=list[i+1];
   if(next.start<c.end)c.end=Math.min(c.end,Math.max(c.start+.04,next.start));
  }
 }
 if(mixPrefs.cc0){
  score=score.filter(c=>!c.lane||reviewed.includes(c.t.k));
  const subtle=['travel','campus','portrait','road','food','night'].includes(key);
  const accents=subtle?['f4','f16','f4','f15','f35']:['f9','f1','f10','f43','f33'];
  workRows.forEach((r,i)=>{
   if(i>=5||score.some(c=>c.lane&&Math.abs(c.point-r.start)<.1))return;
   const lane=[1,3,1,3,4][i],id=['a','h','a','h','e'][i]+(8800+i);
   const t=soundBy(accents[i]);
   add(id,lane,r.start,t,Math.min(measure(t)[0],(r.end-r.start)*.84),subtle?-6:-2)
  });
 }

 applyBundles();
 score=score.filter(c=>c.end-c.start>.025).sort((a,b)=>a.start-b.start||a.lane-b.lane);
 if(!currentCue())selectedCue='';
}
function bedEnvelope(t){
 let g=plan.levels[0];
 for(let i=1;i<5;i++){
  const dt=t-sceneTime(i);
  g+=(plan.levels[i]-plan.levels[i-1])*clamp((dt+.38)/.75,0,1)
 }
 return toAmp(g)
}
function scoreEnvelope(c,t){
 const d=c.end-c.start,into=t-c.start,left=c.end-t;
 if(into<0||left<=0)return 0;
 if(c.mastered)return Math.min(1,into/.006,left/.025);
 if(c.bundle)return Math.min(1,into/Math.min(d*.24,[0,.009,.32,.068,.006][c.lane]),left/Math.min(d*.35,[0,.12,.62,.135,.4][c.lane]));
 const attack=Math.min(d*.24,[.4,.009,.68,.11,.008][c.lane]);
 const release=Math.min(d*.35,[1.25,.16,.74,.15,.42][c.lane]);
 let val=Math.min(1,into/attack,left/release);
 if(c.lane===0)val*=bedEnvelope(t);
 if(plan.dip&&(c.lane===0||c.lane===2)){
  const [p,pre,post]=plan.dip,dt=t-sceneTime(p);
  val*=1-.96*clamp(Math.min((dt+pre+.24)/.24,(post+.31-dt)/.31),0,1)
 }
 return val
}
function duckAt(t){
 let strength=0;
 for(const c of score)if((c.lane===1||c.lane===4)&&laneOpen(c.lane)){
   if(c.mastered&&c.lane===1)continue;
   const dt=t-c.point;
   if(dt>-.12&&dt<.65)strength=Math.max(strength,Math.min(1,(dt+.12)/.12,(.65-dt)/.56)*(c.lane===4?.43:.24)*Math.min(1,toAmp(mixPrefs.levels[c.lane])));
 }
 return 1-strength
}


const bundlePoint=b=>workRows[b.part]?.start??b.pos*seconds;
function applyBundles(){
 for(const bundle of mixPrefs.bundles||[]){
  const kit=kitBy(bundle.k),target=bundlePoint(bundle);
  if(mixPrefs.cc0&&!kit.cc0)continue;
  kit.layers.forEach((l,j)=>{
   const id='b'+bundle.uid+j,edit=mixPrefs.edits[id]||{};
   if(edit.skip)return;
   const replacement=soundBy(edit.key),alt=replacement?.kind&&(!mixPrefs.cc0||reviewed.includes(replacement.k));
   const t=alt?replacement:soundBy(l.key),[duration,attack,peak,rms]=measure(t);
   const point=clamp(target+(edit.move||0),0,seconds-.04);
   const align=l.lane===3?peak:attack;
   let offset=alt?Math.max(0,align+l.rel):l.offset;
   const head=point+(alt?Math.max(l.rel,-align):l.rel);
   offset+=Math.max(0,-head);
   const start=Math.max(0,head),end=Math.min(seconds,head+l.len,start+duration-offset);
   if(end-start<=.025)return;
   const gain=(alt?Math.min(.8,[0,.1,.03,.07,.115][l.lane]/Math.max(.02,rms)):l.gain)*toAmp(edit.vol||0);
   // A kit temporarily takes precedence on its own tracks. Rebuilding restores the covered cues.
   score=score.filter(c=>{
    if(c.lane!==l.lane||c.start>=end||c.end<=start)return true;
    if(c.start<start-.06&&(c.lane===2||c.point<start-.04)){c.end=start;return true}
    if(c.end>end+.06&&(c.lane===2||c.point>end+.04)){
     c.offset+=end-c.start;if(c.loop)c.offset%=measure(c.t)[0];
     c.start=end;return true
    }
    return false
   });
   score.push({id,lane:l.lane,point,start,end,offset,t,gain,pan:0,loop:false,mastered:t.stem,bundle:bundle.uid,pack:kit.k});
  })
 }
}
