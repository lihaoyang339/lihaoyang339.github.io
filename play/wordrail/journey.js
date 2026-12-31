'use strict';
const titles=['初雪慢车','落日归途','花间来信','霓虹末班','月下潮汐','夏日灯影'];
const ambience=['山间微风','树叶沙沙','林间溪流','檐下细雨','海岸潮声','夏夜虫鸣','','隧道车轮','檐下风铃','暖炉柴火'];
const beds=[[6,6,6,6,10,15,6,8,6],[7,7,7,7,10,7,7,13,10],[8,8,7,8,10,14,14,13,8],
  [9,13,9,9,10,9,9,9,10],[10,10,6,6,10,10,10,13,10],[11,14,10,11,10,11,11,14,8]];
const vibrations=[[],[12],[17],[22],[29],[34,150,22,162,28,156,51]];
const station=()=>Math.floor(pos*names.length/words.length);
const pack=()=>Math.floor(station()/9);
const start=n=>Math.ceil(n*words.length/names.length);
const shuffle=arr=>{
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
};
function read(key){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
function write(key,data){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
}
const prior=read('wr.public');
const valid=i=>Number.isInteger(i)&&i>=0&&i<words.length;
const ids=list=>new Set(Array.isArray(list)?list.filter(valid):[]);
let pos=valid(prior.pos)?prior.pos:0,known=ids(prior.known),redo=ids(prior.redo);
let quiz=prior.quiz!==false,streak=0,best=Number(prior.best)||0,fives=Number(prior.fives)||0;
let session=null,returnTo=pos,idx=0,pending=false,answered=false,moveTimer,awardTimer,noticeTimer;
const prefs=Object.assign({music:26,last:26,ambient:0,sfx:true,haptic:true},read('wr.audio.v1'));
const canBuzz=!!(window.RailSave?.hit||navigator.vibrate);
function save(){write('wr.public',{pos:session?returnTo:pos,known:[...known],redo:[...redo],quiz,best,fives})}
function notice(text){
  clearTimeout(noticeTimer);$('notice').textContent=text;$('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,2600);
}
function cancelBuzz(){
  try{if(window.RailSave?.stopTouch)window.RailSave.stopTouch();else navigator.vibrate?.(0)}catch{}
}
function buzz(p,n){
  if(document.hidden||!prefs.haptic)return;
  try{
    if(window.RailSave?.hit)window.RailSave.hit(p,n);
    else navigator.vibrate?.(vibrations[n]);
  }catch{}
}

const audio=(()=>{
  let ctx,mix,fx,duck,unmuteTimer,paused=false,previewTimer,recovery=false;
  const loading=new Map(),tracks=[{},{}],finals=titles.map(()=>[]),voices=new Set();
  let soundId=0;
  const cue=(p,n)=>'score/'+p+'-'+n+'.mp3';
  // Warm the first notes before the first answer. Playback still needs a gesture.
  const warm=new Map();
  if(prefs.sfx)for(let i=1;i<=4;i++){
    const path=cue(pack(),i);
    warm.set(path,fetch(path).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null));
  }
  function load(path){
    if(!loading.has(path)){
      const early=warm.get(path);
      warm.delete(path);
      const data=Promise.resolve(early).then(bytes=>bytes||fetch(path).then(r=>{
        if(!r.ok)throw Error('Audio '+r.status);
        return r.arrayBuffer();
      })).then(b=>ctx.decodeAudioData(b)).catch(()=>{
        loading.delete(path);
        if(!paused){notice('有声音未加载成功，轻点播放重试');recovery=true}
        return null;
      });
      loading.set(path,data);
    }
    return loading.get(path);
  }
  const gain=parent=>{
    const g=ctx.createGain();g.connect(parent);return g;
  };
  function volume(g,v,seconds=.08){
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(v,ctx.currentTime,seconds);
  }
  function blend(layer,id,value){
    const state=tracks[layer];
    if(id===state.id&&value>0&&(state.pending||state.source)){
      if(state.out)volume(state.out,value);return;
    }
    if(state.source){
      volume(state.out,0,.14);
      state.source.stop(ctx.currentTime+.9);
    }
    const next=tracks[layer]={id,pending:value>0};
    if(!value)return;
    const path='bed'+id+'.mp3';
    load(path).then(buffer=>{
      loading.delete(path);
      if(tracks[layer]!==next)return;
      next.pending=false;
      if(!buffer)return;
      const node=next.source=ctx.createBufferSource();
      next.out=gain(duck);next.out.gain.value=0;
      node.buffer=buffer;node.loop=true;node.connect(next.out);
      node.start();volume(next.out,(layer?prefs.ambient:prefs.music)/100,.32);
    });
  }
  function update(){
    const p=pack(),env=beds[p][station()%9];
    $('track').textContent=$('musicName').textContent=titles[p];
    $('ambientName').textContent=ambience[env-6];
    const playing=!!(ctx&&!paused&&prefs.music&&!recovery&&ctx.state==='running');
    $('playIcon').textContent=playing?'Ⅱ':'▶';
    $('play').setAttribute('aria-label',playing?'暂停背景音乐':'播放背景音乐');
    $('play').setAttribute('aria-pressed',String(playing));
    if(!ctx||paused)return;
    volume(fx,prefs.sfx ? .93 : 0,.012);
    blend(0,p,prefs.music/100);blend(1,env,prefs.ambient/100);
    if(prefs.sfx){
      for(const path of loading.keys())if(path.startsWith('score/')&&!path.startsWith('score/'+p+'-'))loading.delete(path);
      for(let i=1;i<=8;i++)load(cue(p,i));
    }
  }
  function unlock(){
    if(paused||document.hidden)return;
    if(!ctx){
      try{ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})}
      catch{notice('当前浏览器不支持网页音频');return}
      mix=gain(ctx.destination);mix.gain.value=.94;
      duck=gain(mix);fx=gain(mix);
      ctx.onstatechange=()=>{if(ctx.state==='running')update()};
      update();
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>notice('轻点播放按钮启用声音'));
    if(recovery){recovery=false;update()}
  }
  function soften(ms){
    clearTimeout(unmuteTimer);volume(duck,.36,.025);
    unmuteTimer=setTimeout(()=>volume(duck,1,.26),ms);
  }
  function cancel(){
    ++soundId;
    clearTimeout(previewTimer);clearTimeout(unmuteTimer);cancelBuzz();
    if(!ctx)return;
    for(const src of voices){try{src.stop()}catch{}}
    voices.clear();volume(duck,1);
  }
  async function note(p,n){
    const id=++soundId;
    if(!ctx||!prefs.sfx){buzz(p,n);return}
    let pick=n;
    if(n===5){
      if(!finals[p].length)finals[p]=shuffle([5,6,7,8]);
      pick=finals[p].pop();
    }
    const b=await load(cue(p,pick));
    if(paused||document.hidden||id!==soundId)return;
    if(b&&prefs.sfx){
      const src=ctx.createBufferSource();
      src.buffer=b;src.connect(fx);src.onended=()=>voices.delete(src);voices.add(src);
      soften(n===5?Math.min(2650,b.duration*1000):490);
      src.start();
    }
    buzz(p,n);
  }
  async function tap(index){
    if(!ctx||!prefs.sfx||paused)return;
    const when=performance.now(),b=await load('ui'+index+'.wav');
    if(!b||paused||!prefs.sfx||performance.now()-when>450)return;
    const src=ctx.createBufferSource(),g=gain(fx);
    src.buffer=b;g.gain.value=.28;src.connect(g);src.start();
  }
  async function demo(){
    cancel();unlock();
    if(!prefs.sfx){prefs.sfx=true;$('sfx').checked=true;apply()}
    const id=soundId;
    if(ctx){
      $('listen').textContent='正在准备声音…';
      await Promise.all(Array.from({length:8},(_,i)=>load(cue(pack(),i+1))));
      if(id!==soundId)return;
    }
    let level=1;
    const run=()=>{
      if(paused||!$('drawer').open||!prefs.sfx)return;
      note(pack(),level);
      $('listen').textContent=level===5?'♫  五连达成':'试听中  '+level+' / 5';
      if(level++<5)previewTimer=setTimeout(run,830);
      else previewTimer=setTimeout(()=>$('listen').textContent='试听五连',2700);
    };
    run();
  }
  function apply(){
    write('wr.audio.v1',prefs);$('music').value=prefs.music;$('ambient').value=prefs.ambient;
    if(!prefs.haptic)cancelBuzz();
    update();
  }
  function pause(flag){
    paused=flag||document.hidden;
    if(paused){cancel();ctx?.suspend().catch(()=>{});$('listen').textContent='试听五连'}
    else if(ctx)unlock();
    update();
  }
  return {unlock,note,tap,apply,pause,cancel,demo,update};
})();

window.railEdges=(l,t,r,b)=>[l,t,r,b].forEach((px,i)=>{
  document.documentElement.style.setProperty('--'+'ltrb'[i],(px/devicePixelRatio+6)+'px');
});
let nativePaused=false;
window.railPause=on=>{nativePaused=on;audio.pause(on)};
document.addEventListener('visibilitychange',()=>audio.pause(nativePaused));
window.addEventListener('pagehide',()=>audio.pause(true));
window.addEventListener('pageshow',()=>audio.pause(nativePaused));
for(const type of ['click','keydown','pointerup'])document.addEventListener(type,e=>{
  if(e.target.closest?.('#play,#mix,#drawer'))return;
  audio.unlock();
},true);
$('play').onclick=()=>{
  const playing=$('play').getAttribute('aria-pressed')==='true';
  prefs.music=playing?0:prefs.last||26;
  audio.unlock();audio.apply();
};
function closeMix(){
  audio.cancel();$('drawer').close();$('mix').setAttribute('aria-expanded','false');
  $('listen').textContent='试听五连';
}
$('mix').onclick=()=>{
  $('mix').setAttribute('aria-expanded','true');$('drawer').showModal();
};
$('drawer').oncancel=e=>{e.preventDefault();closeMix()};
$('drawer').onclick=e=>{if(e.target!==$('drawer'))return;
  const area=$('drawer').getBoundingClientRect();
  if(e.clientX<area.left||e.clientX>area.right||e.clientY<area.top||e.clientY>area.bottom)closeMix()};
$('close').onclick=closeMix;
$('listen').onclick=audio.demo;
$('sfx').checked=!!prefs.sfx;$('haptic').checked=!!prefs.haptic&&canBuzz;
$('haptic').disabled=!canBuzz;
$('support').textContent=window.RailSave?.hit?'震动跟随手机系统的触感反馈设置。':canBuzz?'震动效果取决于设备、浏览器与系统设置。':'当前浏览器不支持震动。可在 Android 版体验原生震动。';
for(const key of ['music','ambient','sfx','haptic'])$(key).oninput=()=>{
  prefs[key]=$(key).type==='checkbox'?$(key).checked:Number($(key).value);
  if(key==='music'&&prefs.music)prefs.last=prefs.music;
  if(key==='sfx'&&!prefs.sfx){audio.cancel();$('listen').textContent='试听五连'}
  audio.unlock();audio.apply();
};
window.wordRailBack=()=>{
  if($('map').open){$('map').close();return true}
  if($('drawer').open){closeMix();return true}
  if(session){$('review').click();return true}
  return false;
};

function lights(){
  const lit=streak?(streak-1)%5+1:0;
  $('counter').textContent=streak+' 连对';
  $('combo').classList.toggle('five',lit===5);
  document.querySelectorAll('.lamps i').forEach((lamp,i)=>lamp.classList.toggle('lit',i<lit));
  $('best').textContent='最高 '+best+' 连对';
  $('total').textContent='五连 × '+fives;
  $('result').textContent=lit===5?'五连达成！':lit===4?'再对一个就有奖励曲':'再对 '+(5-lit)+' 个，解锁奖励曲';
  if(!streak)$('result').textContent='连对 5 个，听一段奖励曲';
  $('review').textContent=session?'返回词表':'复习 '+redo.size;
  $('bar').value=known.size;$('status').textContent='已掌握 '+known.size+' / '+words.length;
}
function reset(){
  streak=0;clearTimeout(awardTimer);$('award').hidden=true;audio.cancel();
}
function mark(right){
  if(answered)return;
  answered=true;
  if(right){
    known.add(pos);redo.delete(pos);
    const level=streak++%5+1;
    best=Math.max(best,streak);
    audio.note(pack(),level);
    if(level===5){
      $('notice').hidden=true;
      ++fives;
      $('award').textContent='♫　'+streak+' 连对　·　五连奖励 +1';
      $('award').hidden=false;
      clearTimeout(awardTimer);awardTimer=setTimeout(()=>$('award').hidden=true,1950);
    }
  }else{
    known.delete(pos);redo.add(pos);reset();audio.tap(6);
  }
  lights();save();
}
function buildChoices(){
  const current=words[pos][1];
  const seen=new Set(current.split(/[，、；]/)),answers=[current];
  for(const i of shuffle(words.map((_,i)=>i))){
    const m=words[i][1],parts=m.split(/[，、；]/);
    if(!parts.some(x=>seen.has(x))){answers.push(m);parts.forEach(x=>seen.add(x))}
    if(answers.length===4)break;
  }
  $('options').replaceChildren();
  for(const text of shuffle(answers)){
    const button=document.createElement('button');
    button.textContent=text;
    button.onclick=()=>{
      if(answered)return;
      const right=text===current;
      for(const b of $('options').children){
        b.disabled=true;
        if(b.textContent===current)b.classList.add('right');
        else if(b===button)b.classList.add('wrong');
      }
      mark(right);
      $('hint').className=right?'good':'miss';
      $('hint').textContent=right?'✓  答对了 · '+current:'已加入复习 · '+current;
      $('next').textContent='下一个 →';
      if(right)moveTimer=setTimeout(advance,streak%5===0?1550:740);
    };
    $('options').append(button);
  }
}
function draw(){
  clearTimeout(moveTimer);answered=false;pending=false;
  const n=station();
  $('stations').value=n;
  $('stopName').textContent=String(n+1).padStart(2,'0')+'　'+names[n];
  $('route').setAttribute('aria-label','切换车站，当前为'+names[n]);
  document.documentElement.style.setProperty('--scene','url("scene'+pack()+'-'+n%9+'.webp")');
  $('count').textContent=session?'复习  '+(idx+1)+' / '+session.length:'车站 '+String(n+1).padStart(2,'0')+'  ·  '+(pos-start(n)+1)+' / '+(start(n+1)-start(n));
  $('term').textContent=words[pos][0];
  $('term').classList.toggle('long',words[pos][0].length>12);
  $('card').classList.toggle('reveal',!quiz);
  $('hint').className='';$('hint').textContent=quiz?'选出正确的中文释义':'先想一想，再翻开词卡';
  $('mode').textContent=quiz?'切到词卡':'切到测验';
  $('options').hidden=!quiz;$('flash').hidden=quiz;
  $('meaning').textContent=!quiz&&matchMedia('(pointer:coarse)').matches?'轻点翻卡，左右滑动切词':'';$('show').hidden=false;$('again').hidden=$('ok').hidden=true;
  $('next').textContent='跳过 →';
  if(quiz)buildChoices();
  lights();save();audio.update();
}
function move(d){
  if(!answered)reset();
  if(session){
    if(!redo.has(pos)){
      session.splice(idx,1);
      if(!session.length){
        session=null;
        pos=returnTo===pos?(pos+1)%words.length:returnTo;
        draw();notice('复习完成，已回到词表');return;
      }
      else idx=(idx+(d<0?-1:0)+session.length)%session.length;
    }else idx=(idx+d+session.length)%session.length;
  }
  pos=session?session[idx]:(pos+d+words.length)%words.length;
  draw();
}
$('show').onclick=()=>{
  $('card').classList.remove('reveal');$('hint').textContent='还记得这个意思吗？';
  audio.tap(0);$('meaning').textContent=words[pos][1];$('show').hidden=true;
  $('again').hidden=$('ok').hidden=false;
};
$('again').onclick=()=>{mark(false);move(1)};
$('ok').onclick=()=>{mark(true);move(1)};
$('prev').onclick=()=>{reset();move(-1)};
$('next').onclick=()=>move(1);
$('review').onclick=()=>{
  if(!session&&!redo.size){notice('答错或点「再练一次」的词会出现在这里');return}
  reset();
  if(session){session=null;pos=returnTo}
  else{returnTo=pos;session=[...redo];idx=0;pos=session[0]}
  draw();
};
$('mode').onclick=()=>{reset();quiz=!quiz;draw()};
names.forEach((name,n)=>$('stations').add(new Option(String(n+1).padStart(2,'0')+'　'+name,n)));
function changeStation(n){
  reset();session=null;pos=start(n);draw();
}
$('stations').onchange=e=>changeStation(+e.target.value);

function showLine(line){
  Array.from($('routes').children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===line)));
  $('stops').replaceChildren();
  for(let n=line*9;n<line*9+9;n++){
    const stop=document.createElement('button');
    const number=document.createElement('small'),label=document.createElement('span'),stats=document.createElement('small');
    number.className='number';
    number.textContent=String(n+1).padStart(2,'0');
    label.textContent=names[n];
    let done=0;
    for(let i=start(n);i<start(n+1);i++)if(known.has(i))done++;
    stats.textContent=done+' / '+(start(n+1)-start(n));
    stop.style.setProperty('--stop','url("scene'+line+'-'+n%9+'.webp")');
    stop.setAttribute('aria-label',names[n]+'，已掌握 '+stats.textContent);
    if(n===station())stop.setAttribute('aria-current','true');
    stop.append(number,label,stats);
    stop.onclick=()=>{
      $('map').close();
      if(n!==station()||session)changeStation(n);
    };
    $('stops').append(stop);
  }
}
titles.forEach((title,line)=>{
  const button=document.createElement('button');
  button.textContent=title;
  button.onclick=()=>showLine(line);
  $('routes').append(button);
});
$('route').onclick=()=>{showLine(pack());$('map').showModal()};
$('closeMap').onclick=()=>$('map').close();
$('map').onclick=e=>{
  if(e.target!==$('map'))return;
  const rect=e.target.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)e.target.close();
};
function advance(){
  if($('map').open||$('drawer').open){pending=true;return}
  move(1);
}
for(const id of ['map','drawer'])$(id).addEventListener('close',()=>{
  if(pending)moveTimer=setTimeout(advance,450);
});

const card=$('card');
card.addEventListener('click',e=>{
  if(!quiz&&!$('show').hidden&&!e.target.closest('button'))$('show').click();
});
let finger;
card.addEventListener('touchstart',e=>{
  finger=e.touches.length===1?{at:pos,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
card.addEventListener('touchcancel',()=>{finger=null});
card.addEventListener('touchend',e=>{
  const from=finger;
  finger=null;
  if(!from||from.at!==pos||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-from.x,dy=e.changedTouches[0].clientY-from.y;
  if(Math.abs(dx)<Math.max(48,card.clientWidth*.16)||Math.abs(dx)<1.6*Math.abs(dy))return;
  // Consume the browser's synthetic click so a swipe never answers a question.
  if(e.cancelable)e.preventDefault();
  $(dx<0?'next':'prev').click();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    card.animate?.([{transform:'translateX('+(dx<0?10:-10)+'px)',opacity:.88},{transform:'none',opacity:1}],{duration:160,easing:'ease-out'});
  }
},{passive:false});

document.addEventListener('keydown',e=>{
  if(e.repeat||$('drawer').open||$('map').open||e.target.matches('select,input')||e.altKey||e.metaKey||e.ctrlKey)return;
  if(quiz&&/^[1-4]$/.test(e.key))$('options').children[+e.key-1].click();
  if(e.key==='ArrowRight')$('next').click();
  if(e.key==='ArrowLeft')$('prev').click();
});
audio.apply();draw();
