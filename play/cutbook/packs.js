'use strict';
let kitFilter='',kitLimit=5;
const kitURL=k=>'kits/'+k.k.slice(4)+'.wav';
const kitMatches=(k,words)=>{
 const hay=[k.name,k.title,k.tag,k.tip,k.en,k.cc0?'cc0 可商用 commercial':'',k.cuts?.length>1?'快切 fast cuts rapid montage':'',...k.moods,...k.styles.map(id=>get(id).title),...k.layers.map(l=>soundBy(l.key).name)].join(' ').toLowerCase();
 return words.flatMap(w=>w.split(/[+＋]/)).every(w=>hay.includes(w)||englishMatch(hay,w))
};
const playSample=(t,name=t.name)=>`<button class="listen" data-listen="${t.k}" aria-label="试听 ${esc(name)}" aria-pressed="false" title="试听 ${esc(name)}">${icon('play')}</button>`;
function kitWave(k){
 const mark=100*k.mark/k.secs;
 return `<button class="kitWave" data-seek="${k.k}" aria-label="定位试听 ${k.name}" style="--mark:${mark}%">
  ${k.layers.map(l=>{
   const d=l.wave.map((v,i)=>'M'+(i*3+1)+' '+(20-v/2)+'v'+v).join('');
   return `<span style="--ink:${lanes[l.lane][1]}"><i style="left:${100*(k.mark+l.rel)/k.secs}%;width:${100*l.len/k.secs}%"><svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2.15" d="${d}"/></svg></i></span>`
  }).join('')}${(k.cuts||[]).slice(0,-1).map(f=>`<u style="left:${100*f/25/k.secs}%"></u>`).join('')}<b></b><em></em>
 </button>`
}
const kitDL=k=>`<a class="kitDownload" href="${kitURL(k)}" download="Cutbook-${k.k.slice(4)}-${Math.round(k.mark*25)}f.wav" title="下载合成 WAV · 48 kHz / 24 bit" aria-label="下载 ${k.name} WAV">${icon('download')}WAV</a>`;
function kitBreakdown(k){
 return `<details class="layerNotes"><summary>${k.layers.length} 层音效</summary>${k.layers.map(l=>{
  const t=soundBy(l.key);
  return `<div>${playSample(t)}<div><span style="color:${lanes[l.lane][1]}">A${l.lane+1}</span> ${esc(t.name)}<small>${l.rel>0?'+':''}${t.stem?"分轨试听":l.rel.toFixed(2)+" 秒起 · 试听源素材"}</small></div>${t.stem?`<a class="kitDownload" href="${localAudio(t)}" download>FLAC</a>`:bookmark(t.k,t.name)}</div>`}).join('')}</details>`;
}
function kitGrid(list){
 return '<div class="kitGrid">'+list.map(k=>`<article class="kitCard">
  <div class="kitTop">${playSample(k,k.title)}<div><h2>${k.title}</h2><span>${k.name}　/　${k.tag}</span></div>${bookmark(k.k,k.name)}</div>
  ${kitWave(k)}<div class="kitClock"><span>${cutMap(k)}</span><span>${k.secs.toFixed(2)} s</span></div>
  <p>${k.tip}</p><div class="kitStatus">${licenceBadge(k)}${k.cc0?sourcePanel(k):""}</div>
  <div class="kitFooter">${kitDL(k)}<button class="useKit" data-targetkit="${k.k}">${icon('plus')}用于项目</button></div>
  ${kitBreakdown(k)}
 </article>`).join('')+'</div>'
}
function renderKits(words){
 const result=kits.filter(k=>(!kitFilter||(kitFilter==='可商用'?k.cc0:kitFilter==='基础组合'?!k.cc0:k.tag===kitFilter))&&kitMatches(k,words));
 if(playingKey&&!result.some(k=>k.k===playingKey))stopSound();
 $('#results').innerHTML=`<div class="libraryTools"><div class="cats">${['','可商用','快切',...new Set(kits.filter(k=>k.tag!=='快切').map(k=>k.tag)),'基础组合'].map(tag=>`<button data-kitfilter="${tag}" aria-pressed="${tag===kitFilter}">${tag||'全部组合'}</button>`).join('')}</div>
 </div><div class="kitMeta"><span>${result.length} 组　·　48 kHz / 24 bit　·　25 fps</span><div>${!['快切','可商用'].includes(kitFilter)?`<a href="kits/Cutbook-SFX-Kits.zip" download class="kitZip privateZip">${icon('download')}基础分轨</a>`:''}<a href="kits/Cutbook-Commercial-Fast-Cuts.zip" download class="kitZip">${icon('download')}商用分轨包</a></div></div>
 ${result.length?kitGrid(result):'<div class="blank"><h2>没有匹配的组合</h2><button class="outline" data-page="kits">清除条件</button></div>'}`;
 soundState();
}
function targetKit(k){
 show(`<div class="inner standalone"><h2 id="panel-title">${k.title}</h2><div class="kitTop">${playSample(k)}<span>${k.name} · ${k.mark.toFixed(2)} 秒处切画面</span></div>${kitWave(k)}
 <p class="lead">${k.tip}</p>${licenceBadge(k)}<p class="flowHint">${cutMap(k)}</p><div class="kitDest"><button class="primary" data-begin="${k.k}">用此组合新建项目</button>
 <label>或选一个已有项目或模板<select id="kitDest">${entries().slice().sort((a,b)=>Number(custom(b))-Number(custom(a))||Number(k.styles.includes(b.id))-Number(k.styles.includes(a.id))).map(e=>`<option value="${e.id}">${esc(e.title)}</option>`).join('')}</select></label>
 <label>对齐画面<select id="kitPlace"></select></label>
 <button class="outline" data-openkit="${k.k}">在时间线中查看</button></div></div>`,'compact');
 destCuts()
}
function destCuts(){
 const e=get($('#kitDest').value),r=scaled(e,lengthOf(e));
 $('#kitPlace').innerHTML=r.length===1?`<option value="${lengthOf(e)/2}">片段中间</option>`:r.slice(1).map(x=>`<option value="${x.start}">${time(x.start)} · ${esc(x.name)}</option>`).join('')
}
function orderKits(key,mood='',cut=0){
 const bias={
  car:['gear','rise','rush','glitch'],launch:['glitch','pop','rise','rush'],sports:['rush','gear','rise','frame'],
  factory:['gear','rush','glitch','rise'],travel:['tide','air','frame','drift'],live:['glitch','rush','rise','frame'],
  campus:['frame','type','drift','air'],road:['frame','rush','tide','drift'],mystery:['void','glitch','drift','void'],
  portrait:['air','type','drift','frame'],food:['air','pan','pop','frame'],night:['type','glitch','tide','air']
 }[key]?.[cut-1];
 const rank=k=>Number(k.styles.includes(key))*11+Number(k.moods.includes(mood))*7+Number(db.saved.includes(k.k))*2+Number(k.k==='kit-'+bias)*6;
 return [...kits].sort((a,b)=>rank(b)-rank(a))
}
function makeBundle(k,pos,total,part){
 return {k:k.k,uid:String(Date.now()),pos:pos/total,part:part>0?part:null}
}
let pinnedKit='';
function activeBundle(){
 const bundle=currentCue()?.bundle;
 return mixPrefs.bundles.find(b=>b.uid===bundle&&Math.abs(currentCue().point-playPos)<.05)||mixPrefs.bundles.find(b=>Math.abs(bundlePoint(b)-playPos)<.045)
}
function kitOrderForCut(){
 const idx=workRows.findIndex(r=>Math.abs(r.start-playPos)<.045);
 const list=orderKits(styleKey(opened),'',Math.max(1,idx)).filter(k=>!mixPrefs.cc0||k.cc0);
 const pin=pinnedKit||activeBundle()?.k;
 return pin&&list.includes(kitBy(pin))?[kitBy(pin),...list.filter(k=>k.k!==pin)]:list
}
function kitPanelList(){
 return kitOrderForCut().slice(0,kitLimit).map(k=>{
  const on=activeBundle()?.k===k.k;
  return `<div class="kitMini ${on?'isOn':''}">
  <div class="kitTop">${playSample(k,k.title)}<div><strong>${k.title}</strong><span>${k.name} · ${k.layers.length} 层</span></div>${bookmark(k.k,k.name)}</div>
  ${kitWave(k)}<div class="kitClock"><span>${cutMap(k)}</span>${kitDL(k)}</div>
  ${licenceBadge(k)}<p>${k.tip}</p>
  <button class="applyPack" data-insertkit="${k.k}" ${on?'disabled':''}>${on?'已应用':activeBundle()?'替换此处组合':'放到播放头'}</button></div>`
 }).join('')
}
function refreshCut(){
 if(!$('#kitCut')||!opened||!workRows.length)return;
 const b=activeBundle(),row=workRows.findIndex((r,i)=>i&&Math.abs(r.start-playPos)<.045);
 $('#kitCut').innerHTML=`<option value="head">播放头 · ${cueTime(playPos)}</option>`+workRows.slice(1).map((r,i)=>`<option value="${i+1}" ${row===i+1?'selected':''}>${time(r.start)} · ${esc(r.name)}</option>`).join('');
 $('#placed').innerHTML=mixPrefs.bundles.filter(b=>!mixPrefs.cc0||kitBy(b.k).cc0).sort((a,b)=>bundlePoint(a)-bundlePoint(b)).map(z=>`<div class="placedRow" data-on="${b===z}"><button data-atkit="${z.uid}">${cueTime(bundlePoint(z))}　${kitBy(z.k).name}</button><button data-hearkit="${z.uid}" title="试听整段" aria-label="试听整段 ${kitBy(z.k).name}">${icon('play')}</button><button data-dropkit="${z.uid}" aria-label="移除组合 ${kitBy(z.k).name}" title="移除整组，恢复被覆盖的片段">${icon('x')}</button></div>`).join('');
 const focus=String(row)+'-'+(b?.uid||'')+pinnedKit+'-'+kitLimit;
 if($('#kitMiniList').dataset.focus!==focus){
  $('#kitMiniList').dataset.focus=focus;$('#kitMiniList').innerHTML=kitPanelList();soundState()
 }
}
function renderKitPanel(){
 $('#insBody').innerHTML=`<div class="kitFocus"><button class="safeMode" data-safe aria-pressed="${mixPrefs.cc0}">${mixPrefs.cc0?icon("check"):icon("filter")}仅用商用音效</button><label>对齐到<select id="kitCut" aria-label="选择声音切点"></select></label><div id="placed"></div>
 <p>${mixPrefs.cc0?"已隐藏未核对的音效。此筛选仅作用于音效轨。":"选切点或拖动播放头。同轨重叠声会让位，移除组合即可恢复。"}</p></div><div id="kitMiniList"></div>
 ${kitLimit<kits.length?'<button class="sideMore" data-allkits>查看全部组合</button>':''}`;
 refreshCut()
}
function removePack(b){
 mixPrefs.bundles=mixPrefs.bundles.filter(x=>x!==b);
 kitBy(b.k).layers.forEach((l,j)=>delete mixPrefs.edits['b'+b.uid+j])
}
function insertPack(k){
 pauseStudio();stopSound();
 const row=workRows.findIndex((r,i)=>i&&Math.abs(r.start-playPos)<.045),p=row>0?workRows[row].start:playPos;
 if(p<.08||p>=seconds-.1)return notify('请选择中间的切点，给声音留出前后空间');
 const old=activeBundle();
 if(!old&&mixPrefs.bundles.length>=48)return notify('请先移除不再使用的组合');
 const bundle=makeBundle(k,p,seconds,row),trimmed=p+.001<k.mark||seconds-p<k.secs-k.mark;
 revise(()=>{
  if(old)removePack(old);
  mixPrefs.bundles.push(bundle);simpleMix=false;solos.fill(false);muted.fill(false);selectedCue='';pinnedKit=k.k;
 },trimmed?'已按片长裁切组合 · 点播放听效果':'已分轨放入 '+cueTime(p)+' · 点片段可单独调整');
 $('#insBody').scrollTop=0;
}
document.addEventListener('change',e=>{
 if(e.target.id==='kitDest')destCuts();
 if(e.target.id==='kitCut'&&e.target.value!=='head'){
  const index=+e.target.value;pauseStudio();stopSound();selectedCue='';showPos(workRows[index].start);$('#insBody').scrollTop=0;
 }
});
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return;
 const d=button.dataset;
 if('kitfilter'in d){kitFilter=d.kitfilter;render()}
 if(d.targetkit)targetKit(kitBy(d.targetkit));
 if(d.openkit){
  const id=$('#kitDest').value,p=Number($('#kitPlace').value);detail(id);pinnedKit=d.openkit;showPos(p);setSide('kits')
 }
 if('safe'in d){
  pauseStudio();pinnedKit='';selectedCue='';
  revise(()=>{mixPrefs.cc0=!mixPrefs.cc0;simpleMix=false;muted.fill(false);solos.fill(false)},mixPrefs.cc0?'已恢复全部音效':'只播放核对过的 CC0 音效')
 }
 if(d.insertkit)insertPack(kitBy(d.insertkit));
 if('allkits'in d){kitLimit=kits.length;renderKitPanel()}
 if(d.atkit||d.hearkit||d.dropkit){
  const b=mixPrefs.bundles.find(x=>x.uid===(d.atkit||d.hearkit||d.dropkit));if(!b)return;
  pauseStudio();stopSound();pinnedKit='';selectedCue='';
  if(d.dropkit){revise(()=>removePack(b),'已移除组合并恢复原有声音');return}
  if(d.atkit){showPos(bundlePoint(b));$('#insBody').scrollTop=0}
  else{showPos(Math.max(0,bundlePoint(b)-kitBy(b.k).mark-.35));playPause()}
 }
});


function cutMap(k){return k.cuts?.length>1?'F '+k.cuts.join(' / '):'切点 +'+k.mark.toFixed(2)+' s · '+Math.round(k.mark*25)+' 帧'}
function licenceBadge(k){return k.cc0?'<span class="lic clear">CC0 可商用</span>':'<span class="lic">基础组合 · 公开版</span>'}
function sourcePanel(k){
 return `<details><summary>素材来源</summary><div class="credits">${k.refs.map(id=>{const t=soundBy(id);return `<a href="${esc(t.src)}" target="_blank" rel="noopener">${esc(t.artist)} · ${esc(t.name)}</a>`}).join('')}<a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0</a></div></details>`
}
