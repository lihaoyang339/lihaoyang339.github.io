'use strict';
let sideFilter='match',sideQuery='',sideLimit=30,insertMode=false;
const mixButtons=()=>`<div class="compare" role="group" aria-label="混音对比">
 <button data-mixmode="simple" aria-pressed="false" title="只听配乐和动作">双轨</button>
 <button data-mixmode="full" aria-pressed="true" title="聆听完整声音设计">五轨</button></div>`;
function laneHeads(){
 return lanes.map(([name,color],i)=>`<div class="trackAudio" style="--tone:${color}" data-track="${i}">
  <button data-lane="${i}" aria-label="A${i+1} ${name}" title="编辑${name}轨"><b>A${i+1}</b><span>${name}</span></button>
  <button class="mute solo" data-solo="${i}" aria-label="${name}独听" title="独听${name}" aria-pressed="false">S</button>
  <button class="mute" data-mute="${i}" aria-label="${name}静音" title="${name}静音" aria-pressed="false">M</button></div>`).join('')
}
function cueShape(c){
 const [duration,,,level,samples]=measure(c.t);
 const values=samples.length?samples:c.t.wave;
 const count=clamp(Math.ceil(zoom*(c.end-c.start)/seconds*330),12,840),bars=[];
 for(let i=0;i<count;i++){
  const pos=(i+.5)/count*(c.end-c.start),k=Math.floor((pos+c.offset)%duration/duration*values.length);
  const y=Math.max(1.5,Math.min(37,(values[k]||2)*scoreEnvelope(c,c.start+pos)*.94));
  bars.push('M'+(i*3+1)+' '+(21-y/2).toFixed(1)+'v'+y.toFixed(1))
 }
 return `<svg viewBox="0 0 ${count*3} 42" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.95" stroke-linecap="round" d="${bars.join('')}"/></svg>`
}
function drawLanes(){
 return lanes.map(([name,color],lane)=>{
  const items=score.filter(c=>c.lane===lane);
  return `<div class="soundLane" data-lane-strip="${lane}" style="--tone:${color}">${items.map(c=>{
   const title=esc(c.t.name),width=(c.end-c.start)/seconds*100;
   return `<button data-clip="${c.id}" style="left:${100*c.start/seconds}%;width:${width}%" aria-label="A${lane+1} ${name} · ${title} · ${cueTime(c.point)}" title="${title} · ${cueTime(c.point)}" aria-pressed="${c.id===selectedCue}">
    ${cueShape(c)}${width*zoom>5.2?`<span>${title}</span>`:''}</button>`
  }).join('')}</div>`;
 }).join('')
}
function paintMixer(){
 lanes.forEach((_,i)=>{
  const head=$('[data-track="'+i+'"]'),strip=$('[data-lane-strip="'+i+'"]');if(!head||!strip)return;
  head.querySelector('[data-solo]').setAttribute('aria-pressed',solos[i]);
  head.querySelector('[data-mute]').setAttribute('aria-pressed',muted[i]);
  head.classList.toggle('off',!laneOpen(i));strip.classList.toggle('off',!laneOpen(i));
  head.classList.toggle('selected',activeLane===i&&['music','fx'].includes(sideTab));
 });
 $$('[data-clip]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.clip===selectedCue&&['music','fx'].includes(sideTab)));
 $$('[data-mixmode]').forEach(b=>b.setAttribute('aria-pressed',simpleMix===(b.dataset.mixmode==='simple')));
 updateBus();mixTick()
}
const cueTime=s=>time(Math.floor(Math.round(s*100)/100))+'.'+pad(Math.round(s*100)%100);
const dbText=v=>(v>0?'+':'')+v+' dB';
function closestCue(lane,p=playPos){
 const list=score.filter(c=>c.lane===lane);
 return list.find(c=>c.start<=p&&p<c.end)||list.find(c=>c.start>p)||list.at(-1)
}
function pickLane(lane,id){
 activeLane=lane;insertMode=false;
 const cue=score.find(c=>c.id===id)||closestCue(lane);
 selectedCue=cue?.id||'';sideFilter='match';sideQuery='';sideLimit=30;
 setSide(lane===0?'music':'fx')
}
function storeMix(){
 return save({mix:{...db.mix,[opened.id]:mixPrefs}})
}
function revise(action,tip){
 const resume=playerRunning;pauseStudio();stopSound();
 action();buildScore();const ok=storeMix();
 drawTracks();primeMix();inspectContent();paintMixer();
 if(tip&&ok)notify(tip);
 if(resume)playPause()
}
function trackMenu(){
 const i=activeLane,c=currentCue(),v=mixPrefs.levels[i];
 const edit=c?mixPrefs.edits[c.id]||{}:{};
 const dbSetting=(k,label,min,max,val)=>`<label class="trimControl">${label}<input type="range" data-trim="${k}" min="${min}" max="${max}" value="${val}" aria-label="${lanes[i][0]}${label}"><output>${dbText(val)}</output></label>`;
 return `<div class="mixDetail">
  <div class="mixSelect">${lanes.map(([name,col],j)=>`<button data-lane="${j}" style="--tone:${col}" aria-pressed="${i===j}" title="A${j+1} ${name}">${name}</button>`).join('')}</div>
  <div class="cueName"><strong>A${i+1}　${insertMode?'在 '+cueTime(playPos)+' 加入':esc(c?.t.name||'空轨道')}</strong>
  ${c&&!insertMode?`<button data-hear title="从落点前开始播放">听切点</button>`:''}</div>
  ${dbSetting('level','轨道音量',-36,6,v)}
  ${i&&c&&!insertMode?`<details class="cueEdit" ${editOpen?'open':''}><summary>片段设置 · ${cueTime(c.point)}</summary>
    ${dbSetting('vol','片段音量',-24,9,edit.vol||0)}
    <div class="nudge"><span>落点</span><button data-shift="-0.04">−1 帧</button><button data-shift="0.04">+1 帧</button><button data-align>对齐播放头</button></div>
    <button class="deleteCue" data-skipcue>移除此音效</button></details>`:''}
  ${c?.bundle?`<button class="packLink" data-side="kits">${icon('layers')}${kitBy(c.pack).title} · 管理整组</button>`:''}
  <p>${i?lanes[i][2]:esc(plan.note)}</p>
  <div class="mixOps">${i?`<button data-insert aria-pressed="${insertMode}">${insertMode?'取消添加':'+ 在播放头添加'}</button>`:''}
   <button data-resetlane>还原本轨</button></div>
 </div>`;
}
let editOpen=false;
function applyButton(t){
 const on=!insertMode&&currentCue()?.t.k===t.k;
 const label=(on?'当前':'应用至')+' A'+(activeLane+1)+' '+lanes[activeLane][0]+' · '+t.name;
 return `<button class="applySound" data-use="${t.k}" title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${on}">${icon(on?'check':'plus')}</button>`
}
function applySound(t){
 const cue=currentCue();
 if(activeLane&&mixPrefs.cc0&&!reviewed.includes(t?.k))return notify('已开启商用音效筛选');
 if(!t||!!t.kind!==!!activeLane)return;
 if(activeLane&&(!cue||insertMode)&&mixPrefs.extra.length>=150)return notify('已达到此模板的新增片段上限');
 if(insertMode&&playPos>seconds-.05)return notify('请将播放头移到成片结束前');
 if(activeLane&&insertMode&&score.some(c=>c.lane===activeLane&&Math.abs(c.point-playPos)<.08))return notify('此处已有音效，请移动播放头或取消添加后替换');
 revise(()=>{
  if(!activeLane)mixPrefs.song=t.k;
  else if(insertMode||!cue){
   const id='e'+Date.now();mixPrefs.extra.push({id,lane:activeLane,pos:Math.min(.995,playPos/seconds),key:t.k});selectedCue=id;insertMode=false
  }else mixPrefs.edits[cue.id]={...mixPrefs.edits[cue.id],key:t.k};
  if(simpleMix&&activeLane>1)simpleMix=false;
 },'A'+(activeLane+1)+' 已应用 · '+t.name)
}
function inspectorTracks(){
 const music=activeLane===0,e=opened;
 const mid=e.bpm?e.bpm.split(/[–-]/).map(Number).reduce((x,y)=>(x+y)/2):100;
 const terms=sideQuery.trim().toLowerCase().split(/\s+/).filter(Boolean),active=currentCue()?.t;
 const tracks=sounds.filter(t=>(music||!mixPrefs.cc0||reviewed.includes(t.k))&&music===!t.kind&&(sideFilter==='all'||(sideFilter==='saved'?db.saved.includes(t.k):sideFilter==='own'?t.personal:t===active||terms.length||matchSound(t,e)||typeScore(t,activeLane)))&&fitsSearch(t,terms));
 const used=new Set(score.filter(c=>c.lane===activeLane).map(c=>c.t));
 const rank=t=>t===active?-10000:used.has(t)?-2000:db.saved.includes(t.k)?-1000:music?Math.abs((t.bpm||600)-mid):(typeScore(t,activeLane)?-20:0)+(t.personal?-1:0)+(t.kind===active?.kind?-3:0);
 tracks.sort((a,b)=>rank(a)-rank(b));return tracks
}

function fillInspector(){
 const tracks=inspectorTracks();
 $('#sideCount').textContent=tracks.length+' 条';
 $('#sideRows').innerHTML=tracks.slice(0,sideLimit).map(t=>audioItem(t,true)).join('')||(sideFilter==='saved'?'<p class="sideEmpty">点击音频旁的书签收藏，再来这里选用。</p>':'<p class="sideEmpty">没有匹配的素材</p>');
 $('[data-side-more]').hidden=tracks.length<=sideLimit;
 soundState()
}
function inspectorAudio(){
 const music=sideTab==='music',e=opened;
 const filters=[['match','推荐'],['saved','收藏'],['all','全部']];
 $('#insBody').innerHTML=`${trackMenu()}<div class="cutInfo selectCue">
 <div class="between"><strong>${music?'选配乐':mixPrefs.cc0?'CC0 可商用':'选音效'}</strong><small id="sideCount"></small></div>
 <p>${music&&e.bpm?'建议 '+esc(e.bpm)+' BPM。':''}点播放试听，点 + ${insertMode||!currentCue()?'添加':'替换'}。</p>
 ${music?`<div class="keys">${e.music.map(m=>copyBtn(query(m),m[0],'smallbtn')).join('')}</div>`:''}
  <div class="sideModes">${filters.map(([k,name])=>`<button data-side-mode="${k}" aria-pressed="${sideFilter===k}">${name}</button>`).join('')}</div>
 <input id="sideSearch" type="search" value="${esc(sideQuery)}" aria-label="搜索音轨素材" placeholder="搜索${music?'曲名或曲风':'音效名或分类'}…"></div>
 <div id="sideRows"></div><button class="sideMore" data-side-more>加载更多</button><button class="sideMore" data-moreaudio>打开音频库</button>`;
 fillInspector();
}
function trackProgress(){
 const row=workRows[currentPart];if(!row)return;
 const dt=playPos-row.start;
 const superEl=$('#super');
 superEl.style.setProperty('--elapsed',(100*dt/(row.end-row.start))+'%');
 const intro=$('.titleIn');
 if(intro){
  const end=Math.min(3,(row.end-row.start)*.78),stage=Math.max(0,Math.min(1,dt/.35+.8,(end-dt)/.34));
  intro.style.opacity=stage;
  intro.style.transform='translateY('+(1-stage)*12+'px)';
  superEl.classList.toggle('introActive',stage>.05)
 }
 if(playerRunning)mixTick()
}
function editCurrent(change){
 const c=currentCue();if(!c||!c.lane)return;
 revise(()=>{mixPrefs.edits[c.id]={...mixPrefs.edits[c.id],...change}})
}
function resetLane(){
 const i=activeLane;
 revise(()=>{
  if(!i)mixPrefs.song=null;
  if(i===1)mixPrefs.fx=[];
  mixPrefs.levels[i]=0;muted[i]=solos[i]=false;
  for(const b of mixPrefs.bundles)kitBy(b.k).layers.forEach((l,j)=>{if(l.lane===i)delete mixPrefs.edits['b'+b.uid+j]});
  const dropped=mixPrefs.extra.filter(x=>x.lane===i).map(x=>x.id);
  mixPrefs.extra=mixPrefs.extra.filter(x=>x.lane!==i);
  for(const id of Object.keys(mixPrefs.edits)){
   if(dropped.includes(id)||([null,/^[af]/,/^w/,/^h/,/^e\d{1,8}$/][i]?.test(id)))delete mixPrefs.edits[id]
  }
  buildScore();selectedCue=closestCue(i)?.id||'';insertMode=false;
 },'已还原 A'+(i+1))
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.use){applySound(soundBy(d.use));return}
 if('mixmode'in d){
  simpleMix=d.mixmode==='simple';solos.fill(false);muted.fill(false);paintMixer()
 }
 if('mute'in d){
  const i=+d.mute;if(simpleMix&&i>1){simpleMix=false;muted[i]=false}else muted[i]=!muted[i];if(muted[i])solos[i]=false;paintMixer()
 }
 if('solo'in d){
  const i=+d.solo;solos[i]=!solos[i];muted[i]=false;paintMixer()
 }
 if('lane'in d){stopSound();pickLane(+d.lane)}
 if(d.sideMode){sideFilter=d.sideMode;sideLimit=30;sideQuery='';inspectorAudio()}
 if('sideMore'in d){sideLimit+=30;fillInspector()}
 if(d.clip){
  const cue=score.find(c=>c.id===d.clip);if(!cue)return;
  pauseStudio();stopSound();if(cue.lane)showPos(cue.point);pickLane(cue.lane,cue.id)
 }
 if('hear'in d){const c=currentCue();if(!c)return;pauseStudio();showPos(Math.max(0,c.point-(c.bundle?kitBy(c.pack).mark+.28:1.5)));playPause()}
 if('insert'in d){pauseStudio();insertMode=!insertMode;inspectorAudio()}
 if('resetlane'in d)resetLane();
 if('skipcue'in d){editCurrent({skip:true});pickLane(activeLane)}
 if('align'in d||'shift'in d){
  const c=currentCue();if(!c)return;
  const old=mixPrefs.edits[c.id]?.move||0,delta='align'in d?playPos-c.point:+d.shift;
  const move=clamp(+(old+clamp(c.point+delta,0,seconds-.04)-c.point).toFixed(3),-20,20);
  editCurrent({move});
  if(Math.abs(move-old-delta)>.04)notify('落点已移到调整范围边界');
 }
});
document.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.id==='sideSearch'){sideQuery=t.value;sideLimit=30;fillInspector()}
 if(t.dataset.trim){
  const v=Number(t.value);t.nextElementSibling.textContent=dbText(v);
  if(t.dataset.trim==='level'){mixPrefs.levels[activeLane]=v;updateBus()}
 }
});
document.addEventListener('change',ev=>{
 const t=ev.target;
 if(t.dataset.trim==='level')storeMix();
 if(t.dataset.trim==='vol')editCurrent({vol:Number(t.value)})
});
document.addEventListener('toggle',e=>{if(e.target.matches?.('.cueEdit'))editOpen=e.target.open},true);
window.addEventListener('pagehide',()=>{pauseStudio();stopSound()});
