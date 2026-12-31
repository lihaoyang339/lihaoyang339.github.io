'use strict';
const $ = sel=>document.querySelector(sel);
const $$ = sel=>[...document.querySelectorAll(sel)];
const el = (n,root=document)=>root.querySelector(n);
const shapes = {
 layers:'<path d="M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 skill:'<path d="M3 6h18v14H3zM3 10h18M6 6l3 4m3-4 3 4m3-4 3 4M11 13l4 2.5-4 2.5z"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 3v18l15-9Z"/>',
 pause:'<path stroke-width="4.5" d="M8 4v16m8-16v16"/>',
 prev:'<path d="M4 4v16"/><path d="m19 5-11 7 11 7z" fill="currentColor"/>',
 next:'<path d="M20 4v16"/><path d="m5 5 11 7-11 7z" fill="currentColor"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="1" fill="currentColor"/>',
 panel:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M15 4v16"/>',
 text:'<path d="M4 8V4h16v4M12 4v16m-4 0h8"/>',
 book:'<path d="M12 6c-3-2-6-2.5-10-1.5V20c4-1.1 7-.5 10 1 3-1.5 6-2.1 10-1V4.5C18 3.5 15 4 12 6v15"/>',
 wave:'<path d="M2 10v4m4-9v14m4-17v20m4-15v10m4-12v14m4-9v4"/>',
 mark:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1Z"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',
 x:'<path d="M6 6l12 12M6 18 18 6"/>',
 search:'<circle cx="10.7" cy="10.7" r="7.7"/><path d="m16.5 16.5 5 5"/>',
 grid:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="1.6"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.6"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.6"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.6"/></g>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.7M3 12h.7M3 19h.7" stroke-width="2.5"/>',
 filter:'<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.2"/><circle cx="16" cy="17" r="2.2"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2.4"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
 film:'<rect x="2" y="4" width="20" height="16" rx="2"/><path fill="currentColor" d="m10 9 5 3-5 3z"/>',
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 pen:'<path d="m15 5 4 4M4 20l4-1L21 6l-4-4L4 15z"/>',
 bin:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
 check:'<path d="m4 12 5 5L20 6"/>'
};
const icon=n=>`<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[n]}</svg>`;
$$('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const pad=x=>String(x).padStart(2,'0');
const time=s=>`${pad(Math.floor(s/60))}:${pad(s%60)}`;
const lengthOf=e=>e.parts.reduce((a,b)=>a+b[0],0);
const cover=e=>e.image||`assets/${e.cover||e.id}.webp`;
const imageTag=e=>`<img src="${esc(cover(e))}" alt="">`;
const songLabel=e=>e.music[0]?.[0]||'暂未添加配乐';
const tags=e=>`<div class="tags">${e.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`;
const catalog = {
 all:['剪辑风格词典','EDITING DICTIONARY',['卡点','电影感','情绪递进','匹配转场','Vlog']],
 kits:['组合音效包','SOUND DESIGN KITS',['Riser','Hit','快门','转场','文字']],
 music:['音乐与音效','SOUND LIBRARY',['钢琴','热血','氛围','转场','打字']],
 learn:['剪辑技法库','EDITING TECHNIQUES',['节奏','配乐','文字','构图','声音']],
 saved:['我的收藏','SAVED ENTRIES',[]]
};
const groups=[['pace','节奏',['慢节奏','中节奏','快节奏','渐进式']],['duration','片长',['30 秒内','31–60 秒','60 秒以上']],['origin','词条',['内置词条','我的词条']]];
const storeKey='cutbook-v1';
const search=$('#search'),panel=$('#panel');
let page='all',cat='',layout='grid', filters={}, opened=null, seconds=0,toastTimer,defaultData={entries:[],saved:[],mix:{}},db=defaultData;
const entries=()=>[...db.entries,...library];
const get=id=>entries().find(e=>e.id===id);
const custom=e=>e.id.startsWith('own-');
const origin=e=>custom(e)?'我的词条':'内置词条';
function notify(t){
  const bar=$('#toast');
  (panel.open?panel:document.body).append(bar);
  bar.textContent=t;bar.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>bar.hidden=true,2350);
}
function save(updates){
  const next={...db,...updates};
  try{localStorage.setItem(storeKey,JSON.stringify(next));db=next;return true}
  catch{notify('浏览器存储不可用或空间不足。请先备份数据或缩小封面。');return false}
}
function saveIcon(e){
  const saved=db.saved.includes(e.id);
  const label=(saved?'取消收藏':'收藏')+'「'+e.title+'」';
  return `<button class="save" data-save="${e.id}" aria-label="${esc(label)}" title="${esc(label)}" aria-pressed="${saved}">${icon('mark')}</button>`;
}
function gotoPage(p){
  if(typeof stopSound==='function')stopSound();page=p;if(p==='saved')collectionTab='all';if(p==='kits')kitFilter='';cat='';filters={};search.value='';
  const [cn,en,terms]=catalog[p];
  $('#heading').textContent=cn;$('#eyebrow').textContent=en;
  document.title='Cutbook · '+cn;
  search.placeholder=p==='kits'?'搜索组合、场景或声音，例如 Riser + Hit…':p==='music'?'搜索曲名、情绪、音效或 BPM…':p==='learn'?'搜索剪辑技巧、文字效果、运镜…':p==='saved'?'搜索已收藏的模板、音乐、音效和技法…':'搜索剪辑风格、手法、配乐关键词…';
  $('#quick').innerHTML=terms.length?'热门搜索'+terms.map(t=>`<button data-term="${t}">${t}</button>`).join(''):'';
  $('#quick').hidden=!terms.length;
  $$('nav button').forEach(b=>b.dataset.page===p?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  setFilters(false);render();window.scrollTo(0,0);
}
function setFilters(on){
  $('#filters').hidden=!on;$('#filter').setAttribute('aria-expanded',on);
}
function categoryMatch(e){
  const len=lengthOf(e),dur=groups[1][2][len<=30?0:len<=60?1:2];
  return (!cat||cat===e.category)&&(!filters.pace||e.pace===filters.pace)&&(!filters.duration||dur===filters.duration)&&(!filters.origin||origin(e)===filters.origin);
}
function matches(e,q,music=e.music){
  const hay=[e.title,e.category,e.bpm,e.pace,e.name,...e.tags,...music.flat(),...e.parts.flat(),e.note,e.tip,e.aliases,origin(e)].join(' ').toLowerCase();
  return q.every(part=>{
    const range=e.bpm.split(/[-–]/).map(Number);
    if(/^\d{2,3}(bpm)?$/.test(part)&&range[0])return parseInt(part)>=range[0]&&parseInt(part)<=(range[1]||range[0]);
    return part==='bpm'?!!e.bpm:hay.includes(part)||englishMatch(hay,part);
  });
}
function card(e){
  return `<article class="card"><div class="art">${imageTag(e)}<span class="duration" title="模板时长">${icon('clock')}${time(lengthOf(e))}</span></div>
    ${saveIcon(e)}<div class="body"><h2><button data-open="${e.id}">${esc(e.title)}</button></h2>
    ${tags(e)}<div class="song">${icon('wave')}<span>${esc(songLabel(e))}</span></div></div></article>`;
}
const query=m=>[m[0],m[3]].filter(Boolean).join(' ');
function copyBtn(s,t='复制',cls='outline'){
  return `<button class="${cls}" data-copy="${esc(s)}" title="复制 ${esc(s)}" aria-label="复制 ${esc(s)}">${icon('copy')}${esc(t)}</button>`;
}
function render(){
  let q=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  $('kbd').hidden=!!search.value;$('[data-action="clear"]').hidden=!search.value;
  $$('#quick button').forEach(b=>b.classList.toggle('active',search.value===b.dataset.term));
  const special=page==='kits'||page==='music'||page==='learn'||page==='saved';
  $('.toolbar').hidden=special;
  if(special){renderSpecial();return}
  $('.content').classList.remove('special');
  const cats=['',...categories];
  if(!$('.cats').childElementCount)$('.cats').innerHTML=cats.map(c=>`<button data-cat="${c}">${c||'全部风格'}</button>`).join('');
  $$('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
  const n=Object.values(filters).filter(Boolean).length;
  $('#filter').classList.toggle('on',n>0);$('#nfilter').textContent=n||'';
  $('#filters').innerHTML=groups.map(([k,t,v])=>`<div class="row"><span>${t}</span>${['',...v].map(item=>`<button data-filter="${k}" data-value="${item}" aria-pressed="${(filters[k]||'')===item}">${item||'不限'}</button>`).join('')}</div>`).join('');
  const els=(page==='saved'?db.saved.slice().reverse().map(get).filter(Boolean):entries()).filter(categoryMatch);
  let html=els.filter(e=>matches(e,q)).map(card);
  const music=false,empty=page==='saved'&&!db.saved.length,filtering=n||cat||q.length;
  $('.content').classList.toggle('list',layout==='list'&&!music);
  $('.content').classList.toggle('music',music);
  $('#layouts').hidden=music;
  $$('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',layout===b.dataset.layout));
  $('#summary').hidden=!filtering&&page==='all'||!html.length;
  $('#summary').innerHTML=`<span>${html.length} ${music?'组配乐搜索词 · BPM 为选曲建议':page==='saved'?'条收藏':'个风格词条'}</span>${filtering?'<button data-action="reset">清除条件</button>':''}`;
  $('#results').innerHTML=html.join('')||`<div class="blank">${icon(empty?'mark':'search')}
  <h2>${empty?'还没有收藏':'没有找到匹配的'+(music?'配乐':'词条')}</h2>
  <p>${empty?'点按风格封面上的书签，就能把常用模板收在这里。':'换个关键词，或清除筛选条件再试。'}</p>
  <button class="outline" ${empty?'data-page="all"':'data-action="reset"'}>${empty?'浏览风格词典':'清除条件'}</button></div>`;
}
async function copyText(s){
  try{await navigator.clipboard.writeText(s)}
  catch{
    const area=document.createElement('textarea');area.value=s;
    (panel.open?panel:document.body).append(area);area.focus();area.select();
    const ok=document.execCommand('copy');area.remove();
    if(!ok){notify('复制失败，请选中文字手动复制');return}
  }
  notify('已复制到剪贴板');
}
function download(data,filename,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=filename;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function dismiss(){
  if(typeof cleanupStudio==='function')cleanupStudio();
  clearTimeout(toastTimer);$('#toast').hidden=true;
  document.body.append($('#toast'));panel.close();panel.innerHTML='';opened=null;
}
function show(content,cls=''){
  if(typeof cleanupStudio==='function')cleanupStudio();
  document.body.append($('#toast'));$('#toast').hidden=true;
  panel.className=cls;panel.innerHTML=`<button class="circle" data-action="close" aria-label="关闭">${icon('x')}</button>`+content;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
const cutColors=['#ff7441','#83b4ea','#b69cea','#67c9b8','#e8b574','#ee9189'];
function scaled(e,duration){
  const total=lengthOf(e);let sum=0,start=0;
  return e.parts.map(([s,name,body],i)=>{
    sum+=s;
    const end=Math.max(start+1,Math.min(duration-e.parts.length+i+1,Math.round(duration*sum/total)));
    const data={start,end,name,body};start=end;return data;
  });
}
function timeline(){
  const rows=scaled(opened,seconds);
  $('#plan').innerHTML=`<div class="strip" aria-hidden="true">${rows.map(({start,end},i)=>`<span style="flex:${end-start};background:${cutColors[i%6]}"></span>`).join('')}</div>
    <div class="steps">${rows.map(({start,end,name,body},i)=>`<div class="step"><div class="step-head"><b style="background:${cutColors[i%6]}"></b><strong>${esc(name)}</strong><time>${time(start)} – ${time(end)}</time></div><p>${esc(body)}</p></div>`).join('')}</div>`;
  $$('[data-duration]').forEach(btn=>btn.setAttribute('aria-pressed',seconds===+btn.dataset.duration));
  $('#seconds').value=seconds;
}
function notes(id){
  const e=get(id);if(!e)return;
  if(opened!==e)seconds=lengthOf(e);opened=e;
  show(`<div class="cover">${imageTag(e)}${saveIcon(e)}<div><span>${origin(e)}　/　${esc(e.category)}</span>
    <h2 id="panel-title">${esc(e.title)}</h2>${tags(e)}</div></div>
    <div class="inner"><div class="row between"><h3>${icon('book')}${esc(e.name)}</h3><button class="outline" data-studio>${icon('film')}剪辑工作区</button></div>
    <p class="lead">${esc(e.note)}</p>
    <div class="section-title"><h3>剪辑模板</h3><div class="timings">${[30,60,90].map(s=>`<button data-duration="${s}">${s}s</button>`).join('')}<label><input id="seconds" type="number" min="${Math.max(10,e.parts.length)}" max="3600" step="1" aria-label="成片秒数" value="${seconds}"> 秒</label></div></div>
    <div id="plan"></div>
    <div class="btns"><button class="primary" data-action="srt">${icon('download')}导出 SRT 模板</button><button class="outline" data-action="copyPlan">${icon('copy')}复制时间线</button></div>
    <p class="small">将 SRT 放在独立字幕轨上作为剪辑提示，导出成片前关闭该轨道。</p>
    ${e.music.length?`<div class="music-section"><div class="section-title"><h3>${icon('wave')}配乐搜索</h3><span class="small">${e.bpm?'建议 '+esc(e.bpm)+' BPM':esc(e.pace)}</span></div>
    ${e.music.map(m=>`<div class="keyword"><div><strong>${esc(m[0])}</strong><p>${esc([m[1],m[2]].filter(Boolean).join(' · '))}</p>${m[3]?`<small>搭配搜索　${esc(m[3])}</small>`:''}</div>
    <div class="btns">${copyBtn(m[0],'曲风','smallbtn') }${m[3]?copyBtn(query(m),'组合词','smallbtn'):''}</div></div>`).join('')}</div>`:''}
    ${e.tip?`<div class="tip"><strong>实剪提示</strong><p>${esc(e.tip)}</p></div>`:''}
    <div class="footline">${custom(e)?`<button data-action="delete" class="danger">${icon('bin')}删除词条</button>`:''}
    <button class="outline" data-action="edit">${icon('pen')}${custom(e)?'编辑词条':'用此模板新建'}</button></div></div>`,'detail');
  timeline();
}
const exportText=s=>english?englishText(s):s;
function toSRT(e,duration){
  const stamp=s=>pad(Math.floor(s/3600))+':'+time(s%3600)+',000';
  return scaled(e,duration).map(({start,end,name,body},i)=>`${i+1}\n${stamp(start)} --> ${stamp(end)}\n【${exportText(name)}】${exportText(body)}\n`).join('\n');
}
function copyPlan(){
  const plan=scaled(opened,seconds).map(r=>time(r.start)+'–'+time(r.end)+'  '+exportText(r.name)+'  '+exportText(r.body)).join('\n');
  copyText([exportText(opened.title)+' · '+exportText(opened.name)+' · '+seconds+'s',plan,...opened.music.map(query)].join('\n'));
}

const actions={
  clear(){search.value='';render();search.focus()},
  reset(){cat='';filters={};search.value='';$('.cats').scrollLeft=0;render()},
  filter(){setFilters($('#filters').hidden)},
  license:()=>licenses(),manage:()=>manage(), close:()=>tryClose(),
  copyPlan,srt(){download('\ufeff'+toSRT(opened,seconds),'Cutbook-'+opened.id+'-'+seconds+'s.srt','application/x-subrip;charset=utf-8')},
  add(){editor()},edit(){editor(opened)},delete(){removeEntry()},
  backup(){download(JSON.stringify(db,null,2),'Cutbook-'+new Date().toISOString().slice(0,10)+'.json','application/json')},
  restore(){$('#restore').click()},
  addRow(){addRow()},addMusic(){addMusic()}
};
document.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if(!target)return;
  const d=target.dataset;
  if(d.page){if(panel.open)dismiss();gotoPage(d.page)}
  else if(d.action)actions[d.action]();
  else if(d.term){const w=english?englishText(d.term):d.term;search.value=search.value===w?'':w;render()}
  else if('cat' in d){cat=d.cat;render()}
  else if(d.filter){filters[d.filter]=d.value;render()}
  else if(d.layout){layout=d.layout;render()}
  else if(d.open)detail(d.open);
  else if(d.save)toggleSave(d.save);
  else if(d.copy)copyText(d.copy);
  else if(d.duration){seconds=Math.max(+d.duration,opened.parts.length);updateDuration()}
  else if(d.remove){target.closest('.fields').remove();dirty=true}
});
panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)tryClose();
});
panel.addEventListener('cancel',e=>{e.preventDefault();tryClose()});
panel.addEventListener('change',e=>{
  if(e.target.id!=='seconds')return;
  seconds=Math.min(3600,Math.max(10,opened.parts.length,Math.round(+e.target.value)||seconds));updateDuration();
});
panel.addEventListener('keydown',e=>{if(e.target.id==='seconds'&&e.key==='Enter')e.target.blur()});
document.addEventListener('keydown',e=>{
  if(panel.open)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&document.activeElement!==search){e.preventDefault();search.focus();search.select()}
});
search.addEventListener('input',render);
search.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){search.blur();$('.toolbar').scrollIntoView({block:'nearest'})}});
if(!/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='Ctrl K';
let dirty=false;
function tryClose(){
  if(panel.classList.contains('editing')&&dirty&&!confirm(exportText('放弃未保存的编辑？')))return;
  dirty=false;dismiss();
}
let photo='',editingId='';
function addRow(part=['','','']){
  const [s,name,body]=part;
  $('#segments').insertAdjacentHTML('beforeend',`<div class="fields">
    <input type="number" required min="1" max="3600" aria-label="段长（秒）" placeholder="秒数" value="${esc(s)}">
    <input type="text" required maxlength="32" aria-label="段落名" placeholder="段落名" value="${esc(name)}">
    <button type="button" data-remove="segment" aria-label="删除段落">${icon('x')}</button>
    <textarea rows="2" maxlength="300" aria-label="画面与声音" placeholder="这段要剪哪些画面？声音怎么接？">${esc(body)}</textarea></div>`);
  dirty=true;
}
function addMusic(track=['','','','']){
  const [genre,cn,scene,mood]=track;
  $('#tracks').insertAdjacentHTML('beforeend',`<div class="fields">
    <input type="text" required maxlength="100" placeholder="曲风或搜索词" aria-label="曲风或搜索词" value="${esc(genre)}">
    <input type="text" maxlength="100" placeholder="中文别名" aria-label="中文别名" value="${esc(cn)}">
    <button type="button" data-remove="track" aria-label="删除配乐">${icon('x')}</button>
    <input type="text" maxlength="100" placeholder="适用场景" aria-label="适用场景" value="${esc(scene)}">
    <input type="text" maxlength="100" placeholder="补充情绪词" aria-label="补充情绪词" value="${esc(mood)}"></div>`);
  dirty=true;
}
function editor(from){
  editingId=from&&custom(from)?from.id:'';
  const e=from||{title:'',pace:'中节奏',category:cat||'宣传片',tags:[],parts:[[5,'开场',''],[20,'主体',''],[5,'收尾','']],music:[]};
  photo=e.image||'';
  const opt=(v,d)=>`<option value="${esc(v)}" ${d===v?'selected':''}>${v}</option>`;
  show(`<div class="inner standalone"><h2 id="panel-title">${editingId?'编辑词条':'新增词条'}</h2>
  <form id="editor">
    <div class="formtop">
    <label>风格名称<input name="title" required maxlength="40" placeholder="例如，校园社团招新片" value="${esc(e.title)}"></label>
    <label>视频类型<select name="category">${categories.map(c=>opt(c,e.category)).join('')}</select></label></div>
    <label>剪辑笔记<textarea name="note" rows="3" maxlength="800" placeholder="记下核心剪法、镜头顺序或节奏变化…">${esc(e.note)}</textarea></label>
    <label>风格标签<input name="tags" placeholder="用逗号分隔，例如，青春、快切、交叉剪辑" maxlength="90" value="${esc(e.tags.join('，'))}"></label>
    <div class="formtop"><label>模板名称<input name="name" placeholder="例如，动作匹配式" maxlength="45" value="${esc(e.name)}"></label>
    <label>剪辑节奏<select name="pace">${groups[0][2].map(c=>opt(c,e.pace)).join('')}</select></label></div>
    <div class="row between"><h3>剪辑时间线</h3><button type="button" class="textbtn" data-action="addRow">${icon('plus')}加一段</button></div>
    <div class="small">按顺序填写各段秒数和名称，保存后可按总片长缩放。</div>
    <div id="segments"></div>
    <div class="row between"><h3>配乐搜索</h3><button type="button" class="textbtn" data-action="addMusic">${icon('plus')}添加曲风</button></div>
    <div id="tracks"></div>
    <label>建议 BPM<input name="bpm" maxlength="9" placeholder="例如 90–115" value="${esc(e.bpm)}"></label>
    <label>实剪提示<textarea name="tip" rows="2" maxlength="360" placeholder="适用的素材、常见问题…">${esc(e.tip)}</textarea></label>
    <div class="coverfield"><label>词条封面<input id="photo" type="file" accept="image/png,image/jpeg,image/webp"></label><img id="pic" src="${esc(from?cover(from):'assets/hero.webp')}" alt="封面预览"></div>
    <p class="small">词条和收藏保存在当前浏览器，点头像可导出备份。</p>
    <div class="footline"><button type="button" class="outline" data-action="close">取消</button><button type="submit" class="primary">保存词条</button></div>
  </form></div>`,'editing');
  (from&&!editingId&&seconds>=e.parts.length?scaled(e,seconds).map(r=>[r.end-r.start,r.name,r.body]):e.parts).forEach(addRow);e.music.forEach(addMusic);dirty=false;
  const form=$('#editor');
  form.addEventListener('input',()=>dirty=true);
  $('#photo').onchange=async ev=>{
    const file=ev.target.files[0];if(!file)return;
    const saveBtn=el('[type=submit]',form);saveBtn.disabled=true;
    try{
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      canvas.width=720;canvas.height=405;
      const r=Math.max(720/bitmap.width,405/bitmap.height);
      const w=bitmap.width*r,h=bitmap.height*r;
      canvas.getContext('2d').drawImage(bitmap,(720-w)/2,(405-h)/2,w,h);
      bitmap.close();
      if(form.isConnected){photo=canvas.toDataURL('image/jpeg',.81);$('#pic').src=photo}
    }catch{notify('图片读取失败，请换一张 JPG、PNG 或 WebP')}
    finally{saveBtn.disabled=false}
  };
  form.onsubmit=ev=>{
    ev.preventDefault();
    const fd=new FormData(form);
    const data=Object.fromEntries([...fd].map(([k,v])=>[k,String(v).trim()]));
    const collect=selector=>$$(selector+' .fields').map(row=>[...row.querySelectorAll('input,textarea')].map(i=>i.value.trim()));
    const parts=collect('#segments').map(([s,n,b])=>[Number(s),n,b]);
    const music=collect('#tracks');
    const entry={...data,url:"",id:editingId||'own-'+Date.now(),parts,music,image:photo,cover:from?.cover||from?.id||'hero',
      name:data.name||'分段剪辑',tags:data.tags.split(/[,，、\n]/).map(t=>t.trim()).filter(Boolean).slice(0,6)};
    if(!entry.tags.length)entry.tags=[entry.category,entry.pace];
    if(!parts.length||lengthOf(entry)>3600)return notify('至少保留一段，模板总时长需在 1 至 3600 秒之间');
    if(!bpmOK(entry.bpm))return notify('BPM 请填写数字或范围，例如 90–115');
    if(!validEntry(entry))return notify('请检查名称、段落、曲风和链接，链接需以 http 或 https 开头');
    if(save({entries:[entry,...db.entries.filter(x=>x.id!==entry.id)]})){
      dirty=false;dismiss();gotoPage('all');detail(entry.id);notify('已保存到我的词典');
    }
  };
}
function removeEntry(){
  if(!opened||!custom(opened))return;
  const id=opened.id;
  if(confirm(exportText('确定删除「'+opened.title+'」？此操作无法撤销。'))&&save({entries:db.entries.filter(e=>e.id!==id),mix:Object.fromEntries(Object.entries(db.mix||{}).filter(([k])=>k!==id)),saved:db.saved.filter(x=>x!==id)})){
    dismiss();render();notify('已删除词条')
  }
}
function manage(){
  show(`<div class="inner standalone"><h2 id="panel-title">我的词典</h2>
    <p class="lead">${db.entries.length} 个自建词条 · ${db.saved.length} 条收藏</p>
    <div class="btns"><button data-action="backup" class="primary">${icon('download')}导出数据</button><button data-action="restore" class="outline">导入备份</button></div>
    <p class="lead">自建词条、封面、收藏和时间线选曲保存在当前浏览器。换浏览器或清理数据前，请导出 JSON 备份。导入时会合并收藏并保留已有的同 ID 词条。</p>
    <div class="btns"><button data-page="saved" class="outline">${icon('mark')}我的收藏</button><button class="outline" data-action="add">${icon('plus')}新增词条</button></div>
    ${db.entries.map(e=>`<div class="chapter"><button data-open="${e.id}">${imageTag(e)}${esc(e.title)}</button><span class="small">${time(lengthOf(e))}</span></div>`).join('')}
  </div>`,'compact');
}
const bpmOK=s=>!s||/^\d{1,3}([–-]\d{1,3})?$/.test(s)&&Number(s.split(/[–-]/)[0])>0&&Number(s.split(/[–-]/).at(-1))>=Number(s.split(/[–-]/)[0]);
const safeUrl=s=>{try{return ['https:','http:'].includes(new URL(s).protocol)}catch{return false}};
function validEntry(e){
  const str=s=>typeof s==='string';
  return e&&str(e.id)&&/^own-\d{10,17}$/.test(e.id)&&[e.title,e.name,e.note,e.tip,e.url,e.bpm,e.image,e.cover].every(str)
    &&e.title.trim()&&e.name.trim()&&bpmOK(e.bpm)&&(!e.url||safeUrl(e.url))&&!e.source&&categories.includes(e.category)&&groups[0][2].includes(e.pace)
    &&(!e.image||/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(e.image))&&['hero',...library.map(x=>x.id)].includes(e.cover)
    &&Array.isArray(e.parts)&&e.parts.length&&e.parts.every(p=>Array.isArray(p)&&p.length===3&&Number.isInteger(p[0])&&p[0]>0&&str(p[1])&&p[1].trim()&&str(p[2]))&&lengthOf(e)<=3600
    &&Array.isArray(e.tags)&&e.tags.every(str)&&Array.isArray(e.music)&&e.music.every(m=>Array.isArray(m)&&m.length===4&&m.every(str)&&m[0].trim());
}
function validateDB(obj){
  if(!Array.isArray(obj?.entries)||!obj.entries.every(validEntry)||!Array.isArray(obj.saved))throw Error('format');
  const ids=new Set([...library,...obj.entries].map(x=>x.id));
  const audioIds=new Set([...sounds,...kits].map(t=>t.k));
  const mix={};
  for(const [id,m] of Object.entries(obj.mix||{})){
    if(!ids.has(id)||!m||typeof m!=='object')continue;
    mix[id]=normalizeMix(m);
  }
  return {entries:obj.entries,mix,saved:[...new Set(obj.saved.filter(id=>ids.has(id)||audioIds.has(id)||typeof id==="string"&&/^method-\d{1,2}$/.test(id)))]};
}
$('#restore').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  try{
    if(file.size>10e6)throw Error('size');
    const data=validateDB(JSON.parse(await file.text())),seen=new Set(db.entries.map(x=>x.id));
    const added=data.entries.filter(e=>!seen.has(e.id)&&seen.add(e.id));
    if(save({entries:[...added,...db.entries],mix:{...data.mix,...db.mix},saved:[...new Set([...db.saved,...data.saved])]})){
      render();manage();notify('已导入 '+added.length+' 个词条并合并收藏')
    }
  }catch{notify('无法读取备份，请选择 Cutbook 导出的 JSON 文件')}
};
try{const raw=localStorage.getItem(storeKey);if(raw)db=validateDB(JSON.parse(raw))}
catch{notify('本地记录读取失败，已显示内置词条')}
gotoPage('all');
