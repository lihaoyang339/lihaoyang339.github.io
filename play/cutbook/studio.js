'use strict';
const techniques=[
 ['节奏','把音乐变化留给故事转折',4,'先把旁白铺好，在“但是”“直到那天”等转折处打标记。将配器突然变少、节拍重新进入或音乐换段的位置拖到标记上。再听一次，检查音乐有没有提前剧透。','campus','情绪递进 旋律 配乐 高潮 台词'],
 ['声音','在切点留出安静',4,'删掉转折前的半拍配乐，让一声呼吸、脚步或环境声露出来。下一拍再用宽景和音乐一起释放。要是想让一句话落地，可以多留一条空镜再接旁白。','sports','急停 留白 空镜 停顿'],
 ['选曲','场景、情绪和曲风组合搜索',2,'先写画面要表达的动词，再选曲风，最后补情绪与用途。街头竞技用 Hip Hop + action sports，通勤街拍换成 Hip Hop + lifestyle。都叫嘻哈，鼓点的攻击性可以很不一样。','car','配乐 音乐 标签 搜索'],
 ['选曲','先看结构，再听强弱变化',3,'先找波形密度有变化的位置，试听前后各一个乐句。把开头、铺垫、障碍、爆发、回落标在时间线上。密度始终相近的段落更适合短展示或解说底乐。','launch','配乐 波形 BPM 旋律'],
 ['选曲','按信息量给旋律让位',2,'解释概念时试短循环和低存在感的脉冲，给旁白留出频段。故事进入情绪高潮时，再换成旋律清晰的弦乐。关掉画面听一次，检查每个字是否仍能听清。','portrait','配乐 旋律 叙事 思考型 情绪型'],
 ['节奏','用 BPM 估算切点',2,'每拍秒数等于 60 除以 BPM。以 120 BPM 为例，每拍半秒。先用四拍的镜头交代空间，再切到两拍、单拍。优先把动作做完，不必每拍都切。','live','配乐 鼓点 节拍 卡点'],
 ['选曲','利用音乐尾音换场',1,'先找乐曲自带的收束点，剪到场景结尾。找不到合适的结束音时，可把最后一击复制到独立轨，加一段短混响，淡到下一场的环境声。','mystery','配乐 结尾 Reverb 混响'],
 ['声音','让动作成为下一段的第一拍',2,'找到落地、关门、开机这类动作的瞬间。把实录声的峰值对准下一段音乐的第一拍，稍微压低底鼓，避免两下撞击叠得太响。','factory','音效 卡点 音乐 机械 声画同步'],
 ['声音','画面进场前先让人听到空间',2,'先在黑场或上一个镜头尾部放入海浪、风或远处人声。等听众能判断地点，再给宽景。剪辑页里分开调整声音和画面的入点。','travel','声音先行 J-cut 音乐先行 氛围'],
 ['节奏','关掉音乐也能剪出快感',1,'挑一段有情绪的独白，把换气、重读和语速变化做成切点。依次插入视角切换、快速动作和短促实声。最后只在最需要释放的地方让音乐进入。','sports','音效 旁白 动静转换'],
 ['构图','用大空间衬小人物',2,'第一镜给一个稳定的大远景，让人物占很少的画面。第二镜沿街道或坡道的斜线跟拍。等观众读懂人物去向，再用近景切入表情。','travel','运镜 景别 固定镜头 斜线'],
 ['构图','固定、跟拍、主观视角交替',1,'先用固定镜头交代人物与空间，再跟随运动方向贴近，最后给一条脚下或手边的第一视角。把其中一次跟拍延长，给快速切换留一个缓冲。','road','运镜 跟随 POV 律动 动静'],
 ['节奏','把训练和比赛剪成 ABA',1,'A 保留赛前一个完整的注视，B 插入训练中的三四个短镜头，再回到 A 的眼神。回忆和实况用两种稳定的影调区分。','sports','交叉剪辑 闪回 非线性'],
 ['节奏','让动作方向接管转场',2,'取两个同方向的动作，先找到速度最接近的两帧，再在动作中段硬切。想连到另一种素材，可用圆形、色块或画面重心补一层匹配。','factory','匹配转场 动势匹配 颜色 相似性'],
 ['文字','字卡踩拍，画面讲清功能',1,'把一句长解说拆成几个意思完整的短句。只在需要强调的停顿打出字卡，让功能操作保留足够时间，最后才展示整机。','launch','节奏 字幕卡点']
];
const typeFX=[
 ['画面填字','matte','使用粗体 Text+。在 Fusion 里把文字 Alpha 接到 Merge 的蓝色蒙版口，背景接黑色 Background，前景接视频。给整组加 Transform，放大到字内画面铺满屏幕。','travel','Mask Alpha 遮罩'],
 ['故障闪字','glitch','在文字片段首尾加短的 Digital Glitch 转场。把干扰压到几帧，让观众有时间读完中间稳定的标题。搭配一声短电流，避免整段持续抖动。','car','Glitch 故障'],
 ['打字机','type','在 Text+ 里设置左对齐和等宽字体。给 Write On 的 End 打两个关键帧，从 0 到 1。换行处停一下，按字符出现位置摆放打字声。','night','Typewriter Write On'],
 ['霓虹发光','neon','选暗背景和较细的字。把 Text+ 通过 Merge 叠到画面，接 Soft Glow，调低阈值。用一层窄亮边和一层宽光晕，片头给亮度两次短变化。','live','Neon Glow 发光'],
 ['电影感虚实','focus','给 Text+ 后接 Blur。开头有轻微模糊，约半秒后归零，同时增大一点字距。停留一秒再反向收尾。','portrait','Cinematic Blur 虚化'],
 ['手写描边','hand','用手写字体做底稿，把 Mask Paint 连到文字蒙版。沿笔顺画 Stroke，调整笔刷覆盖笔画，再给 Write On 末端做动画。分笔画错开入点。','road','Mask Paint 手绘'],
 ['镜面倒影','mirror','复制标题，用 Transform 上下翻转副本，沿基线向下移。降低第二层 Merge 的 Blend，再用柔边渐变蒙版让倒影远端淡出。','mystery','Mirror 镜像']
];
const methodRows=[...techniques,...typeFX.map(([name,fx,text,id,keywords])=>['文字',name,1,text,id,keywords+' 达芬奇 Fusion 文字效果',fx])];
const genreText={
 '科技电子':'电子乐 科幻 未来 工业电子 techno cinematic edm futuristic industrial electronic',
 '史诗管弦':'史诗 气势 振奋 电影感 cinematic epic orchestral hybrid trailer music',
 '动作节奏':'热血 运动 动感 紧张 action fast',
 '律动放克':'时尚 嘻哈 节拍 groovy funky hip hop groove',
 '舒缓钢琴':'温柔 伤感 感动 回忆 piano intimate reflective',
 '轻快日常':'明快 乐观 青春 企业 happy uplifting corporate',
 '人文风光':'辽阔 旅行 放松 世界 ambient',
 '悬疑氛围':'悬疑 惊悚 恐怖 紧张 horror tension dark ambient suspense',
 '轻松爵士':'松弛 惬意 轻快 light jazz'
};
const fxMap={
 launch:['glitch','typing','ui-blip','click','impact','riser'],
 sports:['impact','whoosh','riser','tick'],factory:['impact','tick','click','transition'],
 travel:['ambience','transition','whoosh'],portrait:['ambience','typing','tick'],
 road:['whoosh','transition','click','ding'],live:['riser','glitch','impact','whoosh'],
 car:['riser','impact','transition','whoosh','glitch'],food:['ding','pop','ambience','click'],
 campus:['transition','ding','pop','typing'],mystery:['ambience','riser','tick','glitch','impact'],
 night:['ambience','transition','ui-blip','typing']
};
for(const [kind,ids] of Object.entries({kitchen:['food','road'],film:['portrait','road','campus','travel','night'],variety:['campus','food','road','live'],engine:['factory','car','road','night'],tvc:['car','factory','launch','mystery']}))ids.forEach(id=>fxMap[id].push(kind));
const styleKey=e=>e.cover||e.id;
const matchSound=(t,e)=>{
 const key=styleKey(e);
 if(fxMap[key])return t.kind?fxMap[key].includes(t.kind):t.styles.includes(key);
 if(t.kind)return true;
 return library.filter(l=>l.category===e.category).some(l=>t.styles.includes(l.id));
};
let audioPlayer=new Audio(),playingKey='',soundTag='',mode='all',tempo='',selectedStyle='',theme='',lastSpecial='';
const soundBy=k=>trackIndex.get(k)||cutStems.find(x=>x.k===k);
const localAudio=t=>t.stem?'kits/'+t.k+'.flac':t.layers?'kits/'+t.k.slice(4)+'.wav':'audio/'+t.k+'.mp3';
function downloadLink(t){
 const original=originalFor(t);
 const label=t.personal&&!original?'样音':'下载';
 const href=original||t.url||localAudio(t);
 const file=t.personal?(original?t.file:t.name+(t.secs<t.full?'-preview':'')+'.mp3'):(t.kind+'-'+t.k+'.mp3');
 return `<a class="dl" href="${esc(href)}" ${t.kind?'download="'+esc(file)+'"':'target="_blank" rel="noopener noreferrer"'} title="${t.personal&&!original?'保存试听片段':t.kind?'下载音效':'下载完整音乐'}" aria-label="${label} ${esc(t.name)}">${icon('download')}<span>${label}</span></a>`
}
function wave(t){
 return `<svg viewBox="0 0 264 44" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="1.9" stroke-linecap="round" d="${t.wave.map((v,i)=>'M'+(i*3+1)+' '+(22-v/2)+'v'+v).join('')}"/></svg>`;
}
function audioItem(t,mini=false){
 const on=playingKey===t.k&&!audioPlayer.paused;
 const name=esc(t.name);
 return `<div class="soundrow ${mini?'short':''}" data-key="${t.k}">
  <button class="listen" data-listen="${t.k}" aria-label="试听 ${name}" aria-pressed="${on}">${icon(on?'pause':'play')}</button>
  <div class="soundTitle"><strong title="${name}">${name}</strong><small>${mini?esc(t.tag)+' · '+(t.bpm?'约 '+t.bpm+' BPM':t.secs+'s'):esc(t.artist)+(t.personal&&t.full>t.secs?' · 原长 '+time(Math.round(t.full)):'')}</small></div>
  ${!mini?`<span class="genre">${esc(t.tag)}</span>
  <button data-seek="${t.k}" class="soundWave" aria-label="定位试听 ${name}">${wave(t)}<b>${wave(t)}</b></button>
  <span class="tempo">${t.bpm?'≈ '+t.bpm+' BPM':t.kind?fullLength(t)+' s':'—'}</span>
  ${t.personal?`<span class="attr ownLabel">${originalFor(t)?'原件':'个人'}</span>`:`<a class="attr" href="${esc(t.src)}" target="_blank" rel="noopener noreferrer" title="查看素材页面">CC0</a>`}`:''}
  ${bookmark(t.k,t.name)}
  ${mini?applyButton(t):downloadLink(t)}</div>`;
}
function soundState(){
  $$('[data-listen]').forEach(b=>{
    const on=b.dataset.listen===playingKey&&!audioPlayer.paused;
    if(b.getAttribute('aria-pressed')!==String(on)){b.setAttribute('aria-pressed',on);b.innerHTML=icon(on?'pause':'play')}
  });
  $$('[data-seek] b').forEach(el=>el.style.width=el.parentElement.dataset.seek===playingKey?100*(audioPlayer.currentTime/audioPlayer.duration||0)+'%':'0');
}
audioPlayer.addEventListener('pause',soundState);
audioPlayer.addEventListener('playing',soundState);
audioPlayer.addEventListener('ended',()=>{playingKey='';soundState()});
audioPlayer.addEventListener('timeupdate',()=>{$$('[data-seek="'+playingKey+'"] b').forEach(bar=>bar.style.width=100*(audioPlayer.currentTime/audioPlayer.duration||0)+'%')});
function stopSound(){playingKey='';audioPlayer.pause();soundState()}
function listen(key,ratio){
 const t=soundBy(key)||kitBy(key);if(!t)return;if(playerRunning)pauseStudio();
 if(playingKey===key&&ratio===undefined&&!audioPlayer.paused){audioPlayer.pause();return}
 if(playingKey!==key){
   playingKey=key;audioPlayer.src=panel.classList.contains('projectFlow')&&panel.open&&bedLengths[key]?bedPath(t):originalFor(t)||localAudio(t);audioPlayer.volume=.69;
   audioPlayer.onerror=()=>{if(playingKey===key&&originalFor(t)&&audioPlayer.getAttribute('src')!==localAudio(t)){
     audioPlayer.src=localAudio(t);audioPlayer.play().catch(()=>{});notify('原文件暂不可用，已切换到样音');
   }}
 }
 if(ratio!=null)audioPlayer.currentTime=Math.min(fullLength(t)-.002,fullLength(t)*ratio);
 audioPlayer.play().catch(e=>{if(e.name!=='AbortError')notify('试听加载失败，请试试下载链接')});
}
function licenses(){
 show(`<div class="inner standalone"><h2 id="panel-title">音乐与音效授权</h2>
 <p class="lead">内置素材包括 ${sounds.filter(t=>!t.kind).length} 首音乐和 ${sounds.filter(t=>t.kind&&!t.personal).length} 条音效。内置素材按存档的 CC0 标记收录。点击音频行的 CC0 可查看文件来源。</p>
 <p class="lead">商用包只使用核对过的 CC0 音效，附有 License.txt 与切点表。基础组合使用公开音效重新混合，见分轨包中的切点表。</p>
 <p class="lead"><a class="ref" href="https://github.com/0lhi/FreePD" target="_blank" rel="noopener">FreePD 音乐存档</a><br>站内提供短试听和对应的振幅波形，下载按钮指向完整 MP3。BPM 从片段估算，可能出现半速或倍速读数。风格和使用场景为选曲建议。</p>
 <p class="lead"><a class="ref" href="https://github.com/Barty-Bart/motion-graphics/blob/main/skills/sound-effects/LICENSES.md" target="_blank" rel="noopener">Kenney 与 Freesound 音效清单</a><br>收录文件由公开的 CC0 音效包转为 MP3，可直接试听和保存。</p>
 <p class="lead"><a class="ref" href="https://creativecommons.org/publicdomain/zero/1.0/deed.zh-hans" target="_blank" rel="noopener">查看 CC0 1.0 说明</a><br>CC0 允许复制、修改和商用，无需署名。交付客户前，建议保存所用素材的授权页面。</p></div>`,'compact')
}
const optionList=(arr,value,all)=>[`<option value="">${all}</option>`,...arr.map(v=>`<option value="${esc(v[0])}" ${v[0]===value?'selected':''}>${esc(v[1])}</option>`)].join('');
function renderSpecial(){
 const learn=page==='learn',queryText=search.value.trim().toLowerCase(),words=queryText.split(/\s+/).filter(Boolean);
 if(lastSpecial!==page){mode='all';soundTag='';tempo='';selectedStyle='';theme='';lastSpecial=page}
 $('.content').classList.remove('list','music');$('.content').classList.add('special');
 $('#summary').hidden=true;
 const box=$('#results');if(page==='kits'){renderKits(words);return}if(page==='saved'){renderSaved(words);return}
 if(learn){
   const lanes=['','选曲','节奏','声音','构图','文字'];
   const rows=methodRows.filter(r=>(!theme||r[0]===theme)&&words.every(w=>r.join(' ').toLowerCase().includes(w)||englishMatch(r.join(' '),w))).sort((a,b)=>b[2]-a[2]);
   box.innerHTML=`<div class="libraryTools"><div class="cats">${lanes.map(l=>`<button data-theme="${l}" aria-pressed="${theme===l}">${l||'全部技法'}</button>`).join('')}</div>
    <span class="small">共 ${rows.length} 项 · 按 5 份学习素材统计，每份最多计 1 次</span></div>
    <div class="methodGrid">${rows.map(methodCard).join('')}</div>`;
   if(!rows.length)box.innerHTML+=emptySpecial();return;
 }
 const list=sounds.filter(t=>mode==='cc0'?reviewed.includes(t.k):mode==='all'||(mode==='own'?t.personal:(mode==='fx')===!!t.kind));
 const styles=library.map(e=>[e.id,e.title]);
 const genres=Array.from(new Set(list.map(t=>t.tag)));
 const results=list.filter(t=>{
  if(selectedStyle&&!matchSound(t,get(selectedStyle))||soundTag&&t.tag!==soundTag)return false;
  if(tempo&&(!t.bpm||(tempo==='slow'?t.bpm>=90:tempo==='mid'?t.bpm<90||t.bpm>=125:t.bpm<125)))return false;
  return fitsSearch(t,words);
 });
 if(playingKey&&!results.some(t=>t.k===playingKey))stopSound();
 box.innerHTML=`<div class="libraryTools"><div class="cats">${[['all','全部素材'],['bgm','音乐'],['fx','音效'],['cc0','可商用']].map(([k,v])=>`<button data-mode="${k}" aria-pressed="${mode===k}">${v}</button>`).join('')}<button data-page="kits">组合音效包</button></div>
  <div class="selects"><select id="pickstyle" aria-label="适用风格">${optionList(styles,selectedStyle,'全部风格')}</select>
  <select id="picktag" aria-label="素材分类">${optionList(genres.map(g=>[g,g]),soundTag,'全部分类')}</select>
  ${mode==='fx'||mode==='own'||mode==='cc0'?'':`<select id="picktempo" aria-label="BPM 范围">${optionList([['slow','低于 90'],['mid','90–124'],['fast','125 以上']],tempo,'全部 BPM')}</select>`}</div></div>
  <div class="soundcount"><span>${results.length} 条素材 · ${mode==='cc0'?'已核对 CC0 授权，点击来源可查原始许可。':mode==='own'||mode==='fx'?'可试听或下载，点击 CC0 查看来源':'音乐试听 12 秒，下载为完整曲目'}</span>
  <div class="btns"><button data-action="license">授权说明</button></div></div>
  ${results.length?audioList(results):emptySpecial()}`;
 soundState();
}
function emptySpecial(){return `<div class="blank"><h2>没有匹配的内容</h2><button data-specialreset class="outline">清除条件</button></div>`}
function fxDemo(fx,id,title='Cutbook'){
 return `<div class="demo ${fx}" style="--still:url('assets/${id}.webp')"><b data-word="${esc(title)}">${esc(title)}</b></div>`;
}

let playerRunning=false,playPos=0,frameRequest=0,currentPart=-1,workRows=[],lastTick=0,zoom=1,sideTab='cut',rate=1;
let songChoice=null,textChoice=null;
function cleanupStudio(){
  if(typeof endProjectAudio==='function')endProjectAudio();
  cancelAnimationFrame(frameRequest);playerRunning=false;stopSound();haltMix();
}
function pauseStudio(){
  if(typeof endProjectAudio==="function")endProjectAudio();
  playerRunning=false;cancelAnimationFrame(frameRequest);haltMix();mixTick();
  if(sideTab==='kits'&&typeof refreshCut==='function')refreshCut();
  const btn=$('[data-do="run"]');if(btn){btn.innerHTML=icon('play');btn.setAttribute('aria-label','播放时间线')}
}
const tc=s=>pad(1+Math.floor(s/3600))+':'+time(Math.floor(s)%3600)+':'+pad(Math.floor((s%1)*25+0.00001));
const centerShot={launch:1,sports:3,factory:2,travel:1,portrait:1,road:2,live:3,car:2,campus:3,food:3,mystery:3,night:2};
function still(e,i){
 const key=styleKey(e),main=centerShot[key];
 if(main===undefined||e.image||i===main||i>4)return cover(e);
 return 'assets/'+key+(i>main?i-1:i)+'.webp';
}
const studioBtn=(cmd,ic,label,text='',extra='')=>`<button data-do="${cmd}" title="${label}" aria-label="${label}" ${extra}>${icon(ic)}${text?'<span>'+text+'</span>':''}</button>`;
function detail(id){
 const e=get(id);if(!e)return;
 seconds=opened===e?seconds:lengthOf(e);opened=e;currentPart=-1;playPos=0;zoom=1;sideTab='cut';rate=1;textChoice=null;
 pinnedKit='';kitLimit=5;chooseMix(e);
 const top=`<div class="st-head">
 <div>${studioBtn('leave','x','返回词典','返回词典')}${studioBtn('pool','panel','显示或隐藏媒体池','媒体池','aria-pressed="true"')}${studioBtn('notes','book','查看完整笔记','完整笔记')}</div>
 <h2 id="panel-title">${esc(e.title)}</h2>
 <div>${saveIcon(e)}${studioBtn('srt','download','导出 SRT 模板','导出 SRT') }${studioBtn('inspector','filter','显示或隐藏检查器','检查器','aria-pressed="true"')}</div></div>`;
 const pool=`<aside id="pool"><div class="st-row">${icon('grid')}<strong>风格媒体池</strong><small>${entries().length}</small></div>
 <div class="poolGrid">${entries().map(entry=>`<button data-open="${entry.id}" aria-pressed="${entry.id===id}">${imageTag(entry)}<span>${esc(entry.title)}</span></button>`).join('')}</div></aside>`;
 const screen=`<div class="screen"><div class="st-row"><span id="monitorTC"></span><span id="mixReadout">声画预览</span><span id="fullTC"></span></div>
 <div id="monitor"><div id="shot"></div><div id="super"></div></div>
 <div class="transport">${studioBtn('prev','prev','上一段') }${studioBtn('stop','stop','回到开头')}${studioBtn('run','play','播放时间线')}${studioBtn('next','next','下一段')}<button data-do="speed" title="切换预览倍速">1×</button></div></div>`;
 const inspect=`<aside id="inspector"><div class="st-row inspect-tabs">${[['cut','剪法'],['music','配乐'],['fx','音效'],['kits','组合'],['text','文字']].map(([k,n])=>`<button data-side="${k}">${n}</button>`).join('')}</div><div id="insBody"></div></aside>`;
 const desk=`<div class="desk"><div class="editbar">
 <div class="timings"><strong>模板时长</strong>${[30,60,90].map(v=>`<button data-duration="${v}">${v}s</button>`).join('')}
 <label><input id="seconds" type="number" min="10" max="3600" value="${seconds}" aria-label="成片秒数"> 秒</label></div>
 ${mixButtons()}<div class="desk-right"><button data-action="copyPlan" title="复制时间线">${icon('copy')}<span>复制时间线</span></button>
 <button data-action="edit" title="编辑模板">${icon('pen')}<span>${custom(e)?'编辑词条':'用此模板新建'}</span></button>
 <label class="magnify">${icon('search')}<input aria-label="时间线缩放" type="range" min="1" max="5" step=".25" value="1" id="zoom"></label></div></div>
 <div class="trackzone"><div class="tracknames"><time id="bigTC"></time>
 <button data-side="text"><b>V2</b><span>标题</span></button><button data-side="cut"><b>V1</b><span>画面</span></button>
 ${laneHeads()}</div>
 <div id="horizontal"><div id="stripzone"></div></div></div></div>`;
 show(`<div class="workgrid">${top}${pool}${screen}${inspect}${desk}
 <div class="statusbar"><strong>Cutbook</strong><span>空格键播放时间线　·　方向键逐帧　·　S 独听　·　M 静音</span><span>25 FPS</span></div></div>`,'studio');
 $('#pool .poolGrid button[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 if(matchMedia('(max-width:820px)').matches)transport('pool');updateDuration();
}
function updateDuration(){
 if(!panel.classList.contains('studio')){timeline();return}
 pauseStudio();stopSound();playPos=0;currentPart=-1;
 seconds=Math.max(opened.parts.length,seconds);
 workRows=scaled(opened,seconds);buildScore();
 $$('[data-duration]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.duration)===seconds));
 $('#seconds').value=seconds;$('#fullTC').textContent=time(seconds);
 drawTracks();showPos(0);primeMix();setSide('cut');
}
function drawTracks(){
 const rows=workRows,e=opened;
 const chips=(title=false)=>rows.map((r,i)=>`<button data-part="${i}" data-line="${title?'text':'cut'}" style="flex:${r.end-r.start}" title="${esc(r.name)}">
 ${title?'':`<img src="${esc(still(e,i))}" alt="">`}<span>${esc(r.name)}</span></button>`).join('');
 $('#stripzone').style.width=zoom*100+'%';
 const ticks=seconds>=6?6:seconds;
 $('#stripzone').innerHTML=`<div class="clockbar" title="拖动播放头">${Array.from({length:ticks},(_,i)=>`<span style="left:${100*i/ticks}%">${time(Math.round(seconds*i/ticks))}</span>`).join('')}</div>
 <div class="clips titles">${chips(true)}</div>
 <div class="clips shots">${chips()}</div>
 ${drawLanes()}
 ${mixPrefs.bundles.filter(b=>kitBy(b.k).cc0).map(b=>{const k=kitBy(b.k);return k.cuts.map(f=>bundlePoint(b)-k.mark+f/25).filter(t=>t>=0&&t<seconds).map(t=>`<i class="cutTick" style="left:${t/seconds*100}%"></i>`).join('')}).join('')}<div id="playhead"></div>`;
 showPos(playPos);paintMixer();
}
function showPos(p){
 playPos=Math.max(0,Math.min(p,seconds));
 const i=workRows.findIndex(r=>r.end>playPos);
 const idx=i<0?workRows.length-1:i;
 $('#monitorTC').textContent=$('#bigTC').textContent=tc(playPos);
 $('#playhead').style.left=100*playPos/seconds+'%';
 const scroll=$('#horizontal'),x=scroll.scrollWidth*playPos/seconds;
 if(x<scroll.scrollLeft||x>scroll.scrollLeft+scroll.clientWidth)scroll.scrollLeft=Math.max(0,x-60);
 $$('.shots [data-part]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.part)===idx));
 if(idx!==currentPart){
  currentPart=idx;
  $('#shot').innerHTML=`<img src="${esc(still(opened,idx))}" alt="${esc(workRows[idx].name)}">`;
  drawSuper();
  if(sideTab==='cut')inspectContent();
 }
 trackProgress();
 if(sideTab==='kits'&&!playerRunning&&typeof refreshCut==='function')refreshCut();
}
function drawSuper(){
 const box=$('#super'),text=workRows[currentPart].name;
 if(!textChoice){box.innerHTML=`<span>${esc(text)}</span><div class="titleIn"><small>${pad(currentPart+1)}　/　${pad(workRows.length)}</small><strong>${esc(currentPart?text:opened.title)}</strong><i></i></div>`;return}
 box.innerHTML=fxDemo(textChoice,styleKey(opened),text);
}
function playPause(){
 if(playerRunning){pauseStudio();return}
 if(playPos>=seconds)showPos(0);
 playerRunning=true;lastTick=performance.now();startMix().catch(()=>{pauseStudio();notify("音频暂时无法启动，请再点一次播放")});
 const btn=$('[data-do="run"]');btn.innerHTML=icon('pause');btn.setAttribute('aria-label','暂停时间线');
 const tick=now=>{
  if(!playerRunning)return;
  if(now-lastTick>=38){if(engineOn)showPos(enginePos());lastTick=now}
  if(playPos>=seconds){pauseStudio();stopSound();return}
  frameRequest=requestAnimationFrame(tick);
 };
 frameRequest=requestAnimationFrame(tick);
}
function setSide(k){
 if(sideTab!==k){sideFilter='match';sideQuery='';sideLimit=36}
 sideTab=k;$('.workgrid').classList.remove('hideInspect');
 $('[data-do="inspector"]').setAttribute('aria-pressed','true');
 $$('.inspect-tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.side===k));
 inspectContent();paintMixer();$('#insBody').scrollTop=0;
}
function inspectContent(){
 const e=opened,r=workRows[currentPart];if(!e||!r)return;
 const block=$('#insBody');
 if(sideTab==='cut'){
  block.innerHTML=`<div class="cutInfo"><div class="mini">${icon('film')}${time(r.start)} – ${time(r.end)}　/　${r.end-r.start}s</div>
  <h3>${esc(r.name)}</h3><p>${esc(r.body||'点击编辑词条，补充这段的画面和声音。')}</p></div>
  <div class="cutInfo"><strong>${esc(e.name)}</strong><p>${esc(e.note)}</p>${tags(e)}
  <button data-do="notes" class="textbtn">查看完整笔记</button></div>
  <div class="cutInfo mixNote"><strong>声音设计</strong><p>${esc(plan.note)}</p><button class="textbtn" data-lane="1">调整声音分层</button></div>
  <div class="cutInfo"><strong>实剪提示</strong><p>${esc(e.tip||'试听不同曲风，找出最适合动作的切点。')}</p></div>`;
 }else if(sideTab==='kits'){
  renderKitPanel();
 }else if(sideTab==='text'){
  block.innerHTML=`<div class="cutInfo"><strong>文字效果预览</strong><p>点击效果，在监视器查看标题示意。</p></div>
  <button data-fxstyle="" class="effect" aria-pressed="${!textChoice}">基础标题</button>
  ${typeFX.map(([n,f,t])=>`<button class="effect" data-fxstyle="${f}" aria-pressed="${textChoice===f}">${icon('text')}${n}</button>${textChoice===f?`<p class="recipe">${t}</p>`:''}`).join('')}`;
 }else{
  inspectorAudio()
 }
 soundState();
}
let dragStart=false;
function scrub(ev){
 const area=$('#stripzone');if(!area)return;
 const r=area.getBoundingClientRect();showPos((ev.clientX-r.left)/r.width*seconds);
}
panel.addEventListener('pointerdown',ev=>{
 const ruler=ev.target.closest('.clockbar,#playhead');if(!ruler)return;
 pauseStudio();dragStart=true;ruler.setPointerCapture(ev.pointerId);scrub(ev);
});
panel.addEventListener('pointermove',ev=>{if(dragStart)scrub(ev)});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>panel.addEventListener(n,()=>dragStart=false));
panel.addEventListener('input',e=>{if(e.target.id==='zoom'){zoom=+e.target.value;drawTracks()}});
function transport(cmd){
 const grid=$('.workgrid');
 if(cmd==='leave')dismiss();
 else if(cmd==='srt')actions.srt();
 else if(cmd==='pool'||cmd==='inspector'){
  const hidden=grid.classList.toggle(cmd==='pool'?'hidePool':'hideInspect');
  $('[data-do="'+cmd+'"]').setAttribute('aria-pressed',!hidden);
 }else if(cmd==='notes')notes(opened.id);
 else if(cmd==='run')playPause();
 else if(cmd==='speed'){const resume=playerRunning;pauseStudio();rate=rate===4?1:rate*2;if(resume)playPause();$('[data-do="speed"]').textContent=rate+'×'}
 else {pauseStudio();stopSound();showPos(cmd==='stop'?0:workRows[currentPart+(cmd==='prev'?-1:1)]?.start??(cmd==='prev'?0:seconds))}
}
document.addEventListener('keydown',ev=>{
 if(!panel.open||!panel.classList.contains('studio')||ev.target.closest('input,textarea,select'))return;
 if(ev.code==='Space'){ev.preventDefault();if(!ev.repeat)playPause()}
 if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();pauseStudio();showPos(playPos+(ev.key==='ArrowLeft'?-1:1)/25)}
});
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if('studio' in d)detail(opened.id);
 else if(d.do)transport(d.do);
 else if(d.side){stopSound();if(d.side==='kits'){pauseStudio();if(!playPos){const first=mixPrefs.bundles[0];if(first)showPos(bundlePoint(first));else if(workRows.length>1)showPos(workRows[1].start)}}if(d.side==='music'||d.side==='fx')pickLane(d.side==='music'?0:activeLane||1);else setSide(d.side)}
 else if('part'in d){pauseStudio();showPos(workRows[+d.part].start);setSide(d.line)}
 else if('fxstyle'in d){textChoice=d.fxstyle;drawSuper();trackProgress();const pos=$('#insBody').scrollTop;inspectContent();$('#insBody').scrollTop=pos}
 else if(d.listen||d.seek){
  const k=d.listen||d.seek;
  const r=btn.getBoundingClientRect();listen(k,d.seek?Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)):undefined)
 }else if('moreaudio'in d){
  const id=styleKey(opened);dismiss();gotoPage('music');selectedStyle=fxMap[id]?id:'';mode=sideTab==='fx'?'fx':'bgm';renderSpecial()
 }else if(d.mode){mode=d.mode;tempo='';soundTag='';renderSpecial()}
 else if('theme' in d){theme=d.theme;renderSpecial()}
 else if('specialreset' in d){lastSpecial='';search.value='';render()}
 else if('replay' in d){const demo=btn.closest('article').querySelector('.demo');demo.replaceWith(demo.cloneNode(true))}
});
document.addEventListener('change',ev=>{
 const v=ev.target.value;
 if(ev.target.id==='pickstyle')selectedStyle=v;
 else if(ev.target.id==='picktag')soundTag=v;
 else if(ev.target.id==='picktempo')tempo=v;
 else return;
 renderSpecial();
});
