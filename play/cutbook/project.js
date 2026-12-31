'use strict';
const routes={
 launch:['冷峻',1,'把新品藏到第二段。先亮一条边，再让整机在重音上出现。','从结果倒推。先给出成片效果，再切回按下开关的手。'],
 sports:['燃',3,'先拍手指扣紧鞋带，再切到赛场大景。起跑前保留一次完整呼吸。','用终点的欢呼开场，画面却停在空跑道。等起跑才让观众看到人群。'],
 factory:['冷峻',2,'用机器的三次撞击串起三道工序，镜头一次比一次近。','先给成品上的一条细缝，再用同一条线匹配到车间传送带。'],
 travel:['舒缓',1,'先听风声再揭开宽景，从地平线切到路人的眼睛。','用一扇打开的门串联三个地点，每次开门都换一个时间。'],
 portrait:['温暖',3,'开场只留受访者的一句犹豫。等他开始做事，再告诉观众他的名字。','同一个手部动作拍两次。开头是失败的尝试，结尾是完成后的停顿。'],
 road:['轻快',3,'开头只给目的地一秒，回到车内。把真正的全景留到抵达。','用后视镜串联沿途变化，让车内机位不变，窗外从清晨走到黄昏。'],
 live:['燃',3,'开场从台下一个人的嘴型开始。副歌第一拍才切全场。','倒数最后两拍只留台下合唱。灯一亮，用舞台正面全景接回音乐。'],
 car:['燃',2,'先用车灯、轮毂、踏板三个特写藏住全车，在换挡一刻切第一次侧面追拍。','先拍车经过后还在晃动的树叶，再让观众看到车。最后回同一个空机位。'],
 campus:['温暖',1,'把毕业照定格，快门声一响，切回刚入学时站在同一个位置的人。','请三个人说同一句告别。开头只有声音，最后用三个正脸接出完整一句。'],
 food:['轻快',2,'先让人听出油温，再给摊主的脸。出锅时收掉配乐，留第一口酥脆声。','让第一位客人带路。跟着视线看菜单、锅铲和餐盘，最后回到客人的表情。'],
 mystery:['紧张',4,'先让一件事重复两次。第三次保留同样的声音，画面里的东西却不见了。','两次回到同一扇门，第二次少一件道具。让观众先发现，主角晚一拍再回头。'],
 night:['冷峻',2,'用一条霓虹反光匹配到车窗，再拉开到整座城市。','让路灯亮起的声音成为节拍。第三盏灯迟一拍亮，切进安静的空街。']
};
const moods={
 燃:[136,['动作节奏','史诗管弦','科技电子','律动放克'],'把最密的动作留给重拍，前一镜先停半拍。'],
 冷峻:[119,['科技电子','动作节奏','悬疑氛围'],'切点尽量干净，金属声之后别再叠第二次重击。'],
 轻快:[106,['轻快日常','律动放克','轻松爵士'],'挑一个能反复出现的小动作，每四拍换一个景别。'],
 温暖:[85,['舒缓钢琴','轻快日常','人文风光'],'镜头多留一秒，等表情变化后再切反应。'],
 舒缓:[74,['人文风光','舒缓钢琴','轻松爵士'],'用环境声连接两地，宽景停满一个乐句。'],
 紧张:[98,['悬疑氛围','动作节奏','史诗管弦'],'逐渐缩短镜头，把最安静的一刻放在揭晓前。']
};
let brief=null,stepIndex=0,projectListening=false,projectHandle=0;
const sourceStyle=()=>get(brief.key);
const draftTitle=()=>brief.name.trim()||sourceStyle().title+' · 新项目';
const cutTime=()=>brief.parts.slice(0,brief.cut).reduce((s,p)=>s+p[0],0);
const projectKit=()=>kitBy(brief.kit);
function rankSongs(){
 const [tempo,genres]=moods[brief.mood],key=brief.key;
 const target=brief.voice?Math.min(tempo,95):tempo;
 const rank=t=>{
  const i=genres.indexOf(t.tag),match=t.styles.includes(key);
  const quiet=['舒缓钢琴','人文风光','轻松爵士','悬疑氛围'].includes(t.tag);
  return (i<0?-15:48-i*10)+(match?12:0)+(bedLengths[t.k]?15:0)
   +(defaultBGM[key]===t.k&&brief.mood===routes[key][0]?24:0)
   +(db.saved.includes(t.k)?6:0)-Math.min(24,Math.abs((t.bpm||target+18)-target)*.66)
   +(brief.voice?(quiet?20:-4):0)
 };
 return sounds.filter(t=>!t.kind).sort((a,b)=>rank(b)-rank(a))
}
function plannedKits(){
 const sorted=orderKits(brief.key,brief.mood,brief.cut).filter(k=>!brief.commercial||k.cc0);
 const fit=k=>k.mark<=cutTime()+.001&&k.secs-k.mark<=brief.duration-cutTime()+.001;
 const high=sorted.filter(fit);
 if(brief.voice)high.sort((a,b)=>Number(['air','tide','drift','frame'].includes(b.k.slice(4)))-Number(['air','tide','drift','frame'].includes(a.k.slice(4))));
 if(brief.quick)high.sort((a,b)=>Number(b.cuts?.length>1)-Number(a.cuts?.length>1));
 return [...high,...sorted.filter(k=>!fit(k))]
}
function refreshSuggestions(force=false){
 if(force||!brief.song)brief.song=rankSongs()[0].k;
 if(!brief.fixed&&(force||!brief.kit))brief.kit=plannedKits()[0].k;
 brief.musicPage=0;brief.kitPage=0
}
function setupStory(){
 const e=sourceStyle(),route=routes[e.id];
 brief.parts=scaled(e,brief.duration).map(r=>[r.end-r.start,r.name,r.body]);
 brief.cut=route[1];brief.alt=false;
 refreshSuggestions(true)
}
function beginProject(k){
 const key=k?.styles[0]||'campus';
 brief={key,mood:routes[key][0],duration:lengthOf(get(key)),name:'',voice:['portrait','food'].includes(key),kit:k?.k,fixed:!!k,commercial:!!k?.cc0,quick:k?.cuts?.length>1};
 setupStory();opened=null;
 show(`<div class="flowHeader"><h2 id="panel-title">新建项目</h2><div id="flowSteps"></div></div>
 <div id="flowMain"></div><div id="flowFoot"></div>`,'projectFlow');
 showFlow(0)
}
const choices=(list,key,attr)=>list.map(x=>`<button data-${attr}="${x}" aria-pressed="${x===key}">${x}</button>`).join('');
function directionView(){
 const b=brief;
 return `<h3>这条片子想剪成什么样？</h3>
 <div class="nameLen"><label>项目名<input id="draftName" maxlength="40" value="${esc(b.name)}" placeholder="例如，SMS 社团招新片（可选）"></label>
 <label>目标时长（秒）<input id="draftSecs" type="number" min="10" max="3600" value="${b.duration}"></label></div>
 <div class="shotChoices">${library.map(e=>`<button data-direction="${e.id}" aria-pressed="${b.key===e.id}">${imageTag(e)}<span>${e.title}</span>${icon('check')}</button>`).join('')}</div>
 <div class="flowTuning"><div><strong>想让观众感到</strong><div class="flowChips">${choices(Object.keys(moods),b.mood,'mood')}</div></div>
 <div><strong>声音主角</strong><div class="flowChips">${choices(['音乐','旁白 / 采访'],b.voice?'旁白 / 采访':'音乐','voice')}</div></div></div>
 <div class="briefOptions"><button data-cleared aria-pressed="${b.commercial}">${b.commercial?icon('check'):icon('filter')}仅用商用音效</button><button data-quick aria-pressed="${b.quick}">${b.quick?icon('check'):icon('layers')}优先快切</button></div>
 ${b.fixed?`<p class="flowHint">已带入组合 · ${projectKit().title}</p>`:''}`
}
const promptIdea=()=>routes[brief.key][brief.alt?3:2];
function storyView(){
 const b=brief,e=sourceStyle();
 return `<div class="flowTitle"><h3>先排画面，再选一个声音切点</h3><span>${esc(draftTitle())}　·　${b.duration} 秒</span></div>
 <div class="idea"><div><strong>开场灵感</strong><p id="ideaLine">${promptIdea()}</p></div><button class="outline" data-idea>换个思路</button></div>
 <div class="storyParts">${scaled({parts:b.parts},b.duration).map((r,i)=>`<div class="ideaPart ${b.cut===i?'focus':''}">
 <img src="${esc(still(e,i))}" alt=""><div class="partTitle"><b>${time(r.start)}–${time(r.end)}</b><strong>${esc(r.name)}</strong></div>
 <textarea rows="2" aria-label="第 ${i+1} 段剪法" data-script="${i}" maxlength="300">${esc(r.body)}</textarea>
 ${i?`<button data-focuscut="${i}" aria-pressed="${i===b.cut}">${i===b.cut?icon('check')+'主切点':'选此切点'}</button>`:'<span>开场</span>'}</div>`).join('')}</div>
 <div class="flowHint">${esc(moods[b.mood][2])} 可直接改写每段剪法。组合音效会对准主切点。</div>`
}
function draftMix(){
 const m=defaultsMix();
 m.song=brief.song;m.cc0=brief.commercial;
 m.levels=brief.voice?[-7,-3,-1,-5,-6]:[0,0,0,0,0];
 if(brief.kit)m.bundles=[makeBundle(projectKit(),cutTime(),brief.duration,brief.cut)];
 return m
}
function projectEntry(){
 const e=sourceStyle(),song=soundBy(brief.song),k=projectKit();
 const focus=brief.parts[brief.cut][1];
 return {...e,id:'own-'+Date.now(),cover:e.id,title:draftTitle(),name:e.name,
  tags:[brief.mood,brief.voice?'旁白优先':'音乐优先',...e.tags.slice(0,2)],image:'',url:'',parts:brief.parts.map(p=>[...p]),
  tip:promptIdea()+' '+moods[brief.mood][2]+' '+e.tip,
  note:promptIdea()+' '+e.note+' '+(brief.voice?'先铺人声，配乐已降低 7 dB。':'')+'起始方案用 '+song.name+' 给「'+focus+'」配 '+k.title+'。',
  music:[[song.name,song.tag,focus,brief.mood],...e.music]}
}
function whySong(t){
 const [,genres]=moods[brief.mood],key=brief.key;
 const beat=t.bpm?Math.round(2400/t.bpm)/10:null;
 const reasons=[];
 if(t.styles.includes(key))reasons.push('适合'+get(key).title.replace('宣传片',''));
 if(brief.voice&&['舒缓钢琴','人文风光','轻松爵士','悬疑氛围'].includes(t.tag))reasons.push('适合给旁白垫底');
 if(genres.includes(t.tag))reasons.push(({燃:'鼓点带动动作快切',轻快:'按乐句切换景别',温暖:'适合接人物反应',紧张:'保留悬念',冷峻:'节拍衔接硬切',舒缓:'适合搭配长镜头'})[brief.mood]);
 if(beat)reasons.push('每四拍约 '+beat+' 秒');
 return reasons.join(' · ')||t.tag
}
function recommendations(){
 const b=brief,k=projectKit();
 const visible=(list,p,id)=>{const rest=list.filter(t=>t.k!==id);return [list.find(t=>t.k===id)||kitBy(id),rest[p*2],rest[(p*2+1)%rest.length]]};
 const songs=visible(rankSongs(),b.musicPage,b.song),fx=visible(plannedKits(),b.kitPage,b.kit);
 const song=songs[0],row=b.parts[b.cut][1];
 const early=cutTime()+.001<k.mark||b.duration-cutTime()<k.secs-k.mark-.001;
 return `<div class="flowTitle"><h3>试听「${esc(row)}」的声音</h3><span>${time(cutTime())}　·　${esc(b.mood)}　·　${b.voice?'配乐降低 7 dB':'音乐优先'}</span></div>
 <div class="soundDraft">
 <section><div class="draftTitle"><strong>A1　配乐</strong><button data-swap="music">换一批</button></div>
 ${songs.map(t=>`<div class="draftRow ${b.song===t.k?'chosen':''}">${playSample(t)}<button data-song="${t.k}" aria-pressed="${b.song===t.k}"><strong>${esc(t.name)}</strong><span>${t.tag}${t.bpm?' · 约 '+t.bpm+' BPM':''} · ${Math.round(bedLengths[t.k]||t.secs)} 秒试听</span></button>${bookmark(t.k,t.name)}</div>`).join('')}
 <p>${whySong(song)}。${(bedLengths[song.k]||song.secs)<b.duration?'时间线会循环试听片段。':''}</p>
 <a class="toSource" href="${esc(song.url)}" target="_blank" rel="noopener">${icon('download')}取用完整配乐</a>
 </section>
 <section><div class="draftTitle"><strong>组合音效</strong><button data-swap="kit">换一批</button></div>
 ${fx.map(t=>`<div class="draftRow ${b.kit===t.k?'chosen':''}">${playSample(t,t.title)}<button data-choice="${t.k}" aria-pressed="${b.kit===t.k}"><strong>${t.title}</strong><span>${t.cc0?'CC0 · ':''}${t.name} · ${t.cuts?.length>1?t.cuts.length+' 切':t.layers.length+' 层'} · ${t.mark.toFixed(2)} s</span></button>${bookmark(t.k,t.name)}</div>`).join('')}
 <p>${k.tip}${early?'片长不足的部分将自动裁切。':''}</p><div class="kitStatus">${licenceBadge(k)}${kitDL(k)}</div>
 </section></div>
 <div class="audition"><button data-demo="project">${icon('play')}合听切点</button><div class="demoProgress"><span id="demoPlay"></span><i></i></div><span id="demoClock">${time(cutTime())}</span></div>
 <div class="flowHint">点播放键单听，点名称选用。合听会加入动作与环境声。创建后可在五轨时间线继续调整。</div>`
}
function showFlow(n){
 pauseStudio();stopSound();const back=n!==stepIndex;stepIndex=n;
 $('#flowSteps').innerHTML=['定方向','搭结构','选声音'].map((s,i)=>`<button data-flow="${i}" ${i>n?'disabled':''} aria-current="${i===n?'step':'false'}">${i+1}　${s}</button>`).join('');
 const main=$('#flowMain'),scroll=main.scrollTop;
 main.innerHTML=[directionView,storyView,recommendations][n]();
 $('#flowFoot').innerHTML=`<button class="outline" ${n?`data-flow="${n-1}"`:'data-action="close"'}>${n?'上一步':'取消'}</button>
 <span>${n===0?'选择最接近的片型，下一步可改写分段。':n===1?'下一步会根据画面和情绪选曲。':'将保存在当前浏览器的「我的词条」中。'}</span>
 <button class="primary" data-flow="${n+1}">${['生成分段结构','匹配音乐与音效','创建五轨时间线'][n]}</button>`;
 main.scrollTop=back?0:scroll;
 if(n===2){
  const [from,to]=listenRange();$('.demoProgress i').style.left=100*(cutTime()-from)/(to-from)+'%';$('#demoClock').textContent=cueTime(from)
 }
}
const listenRange=()=>[Math.max(0,cutTime()-Math.max(3.5,projectKit().mark+.5)),Math.min(brief.duration,cutTime()+Math.max(4,projectKit().secs-projectKit().mark+.22))];
function endProjectAudio(){
 if(!projectListening)return;
 cancelAnimationFrame(projectHandle);projectListening=false;
 const btn=$('[data-demo="project"]');
 if(btn){btn.innerHTML=icon('play')+'合听切点';btn.setAttribute('aria-pressed','false')}
}
function audition(){
 if(playerRunning){pauseStudio();return}
 stopSound();opened=sourceStyle();seconds=brief.duration;rate=1;chooseMix(opened);
 mixPrefs=draftMix();workRows=scaled({parts:brief.parts},seconds);buildScore();
 const [from,to]=listenRange();playPos=from;$('#demoPlay').style.width='0';$('#demoClock').textContent=cueTime(from);
 projectListening=playerRunning=true;
 const btn=$('[data-demo="project"]');btn.innerHTML=icon('pause')+'停止合听';btn.setAttribute('aria-pressed','true');
 startMix().catch(()=>{if(projectListening){pauseStudio();notify('未能播放这段，请重试')}});
 const tick=()=>{
  if(!projectListening||!playerRunning)return;
  if(engineOn){
   playPos=Math.min(to,enginePos());mixTick();
   $('#demoPlay').style.width=100*(playPos-from)/(to-from)+'%';$('#demoClock').textContent=cueTime(playPos);
   if(playPos>=to){pauseStudio();return}
  }
  projectHandle=requestAnimationFrame(tick)
 };
 projectHandle=requestAnimationFrame(tick)
}
function saveProject(){
 const entry=projectEntry();
 if(!validEntry(entry))return notify('请检查项目名和时长');
 if(save({entries:[entry,...db.entries],mix:{...db.mix,[entry.id]:draftMix()}})){
  dismiss();gotoPage('all');detail(entry.id);notify('项目已保存 · 空格播放，点「组合」调整音效包')
 }
}
document.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.id==='draftName')brief.name=t.value;
 if(t.id==='draftSecs')brief.edited=true;
 if('script'in t.dataset)brief.parts[+t.dataset.script][2]=t.value
});
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if('begin'in d){beginProject(kitBy(d.begin));return}
 if(!panel.open||!panel.classList.contains('projectFlow'))return;
 const b=brief;
 if('flow'in d){
  if(stepIndex===0){
   const field=$('#draftSecs'),value=Number(field.value);
   if(!Number.isInteger(value)||value<10||value>3600){field.focus();return notify('片长请填写 10 至 3600 的整数秒')}
   if(value!==b.duration){
    b.duration=value;b.parts=scaled({parts:b.parts},value).map(r=>[r.end-r.start,r.name,r.body]);refreshSuggestions()
   }
  }
  if(+d.flow===3)saveProject();else showFlow(+d.flow);return
 }
 if(d.direction){
  const sec=Number($('#draftSecs').value);
  if(b.key===d.direction)return;
  if(b.key!==d.direction){
   b.key=d.direction;b.mood=routes[b.key][0];b.voice=['portrait','food'].includes(b.key);
   b.duration=b.edited&&Number.isInteger(sec)&&sec>=10&&sec<=3600?sec:lengthOf(sourceStyle());setupStory()
  }
  showFlow(0)
 }
 if('cleared'in d||'quick'in d){
  if('cleared'in d){b.commercial=!b.commercial;if(b.commercial&&!projectKit()?.cc0)b.fixed=false}
  else{b.quick=!b.quick;b.fixed=false}
  if(!b.fixed)b.kit=plannedKits()[0].k;b.kitPage=0;
  const dur=+$('#draftSecs').value;
  if(Number.isInteger(dur)&&dur>=10&&dur<=3600&&dur!==b.duration){
   b.duration=dur;b.parts=scaled({parts:b.parts},dur).map(r=>[r.end-r.start,r.name,r.body])
  }
  showFlow(0)
 }
 if(d.mood||d.voice){
  if(d.mood)b.mood=d.mood;else b.voice=d.voice!=='音乐';
  refreshSuggestions(true);
  btn.parentElement.querySelectorAll('button').forEach(n=>n.setAttribute('aria-pressed',n===btn));
 }
 if('idea'in d){b.alt=!b.alt;$('#ideaLine').textContent=promptIdea()}
 if(d.focuscut){b.cut=+d.focuscut;if(!b.fixed)b.kit=plannedKits()[0].k;b.kitPage=0;showFlow(1)}
 if(d.song||d.choice){
  if(d.song)b.song=d.song;else{b.kit=d.choice;b.fixed=true}
  showFlow(2)
 }
 if(d.swap){
  const page=d.swap+'Page',n=d.swap==='kit'?plannedKits().length:rankSongs().length;
  b[page]=(b[page]+1)%Math.max(1,Math.ceil((n-1)/2));showFlow(2)
 }
 if(d.demo)audition()
});
const linkParams=new URLSearchParams(location.search);
if(linkParams.has('quick')){gotoPage('kits');kitFilter='快切';render()}
else if(linkParams.has('kits'))gotoPage('kits');
else if(linkParams.has('new'))beginProject(kitBy(linkParams.get('new')));
else if(library.some(e=>e.id===linkParams.get('style')))detail(linkParams.get('style'));
