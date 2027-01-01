const $=id=>document.getElementById(id)
const articles=[...document.querySelectorAll('article')], buttons=[...document.querySelectorAll('[data-filter]')]
let choice='all',lang='zh'
function language(next){
 lang=next
 document.documentElement.lang=lang
 document.documentElement.dataset.ui=lang
 $('platform').options[0].text=lang==='zh'?'所有平台':'All platforms'
}
function update(){
 let count=0
 for(const el of articles){
 const show=(choice==='all'||el.dataset.cat===choice)&&($('platform').value==='all'||el.dataset.platform.includes($('platform').value))&&(!$('downloads').checked||el.dataset.download==='1')
 el.hidden=!show
 if(show)count++
 }
 for(const b of buttons)b.setAttribute('aria-pressed',String(choice===b.dataset.filter))
 $('count').textContent=count
 $('nothing').hidden=count>0
}
$('lang').onclick=()=>{language(lang==='zh'?'en':'zh');try{localStorage.setItem('jack-lang',lang)}catch{}}
const legend=document.querySelector('.legend')
document.addEventListener('click',e=>{ if(!legend.contains(e.target)) legend.open=false })
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&legend.open){legend.open=false;legend.querySelector('summary').focus()} })
let preferred
try{preferred=localStorage.getItem('jack-lang')}catch{}
language(preferred==='en'||(!preferred&&!navigator.language.startsWith('zh'))?'en':'zh')
update()

function revealLinkedApp(){
 const target = articles.find(el => '#' + el.id === location.hash)
 if (!target || !target.hidden) return
 choice='all'
 $('platform').value='all'
 $('downloads').checked=false
 update()
 target.scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',revealLinkedApp)
revealLinkedApp()

const motion=matchMedia('(prefers-reduced-motion: reduce)')
const mouse=matchMedia('(hover: hover) and (pointer: fine)')
const ease='cubic-bezier(.2,.75,.22,1)'
const previews=new Map()
const entrances=new WeakMap()

function arrive(el,delay=0,dx=0,dy=17){
  if(motion.matches||!el.animate)return
  entrances.get(el)?.cancel()
  const animation=el.animate([
    {opacity:(dx||Math.abs(dy)>18) ? .62 : 0,transform:`translate(${dx}px,${dy}px)`},
    {opacity:1,transform:'none'}
  ],{duration:460,easing:ease,delay,fill:'backwards'})
  entrances.set(el,animation)
}

// Start with visible content, even if observers or animation APIs are unavailable.
const seen=new WeakSet()
if('IntersectionObserver' in window) {
  const enter=new IntersectionObserver(entries=>{
    let order=0
    for(const entry of entries){
      const el=entry.target
      if(!entry.isIntersecting||el.hidden)continue
      enter.unobserve(el)
      if(seen.has(el))continue
      seen.add(el)
      if(el.matches("article"))el.classList.add("entered")
      arrive(el,Math.min(order++,4)*52)
    }
  },{rootMargin:'0px 0px -4% 0px'})
  document.querySelectorAll('.grid article,.entry,.about>div,.guide-rail a').forEach(el=>enter.observe(el))
}

function filterApps(){
  const before=new Map()
  if(!motion.matches){
    for(const app of articles) if(!app.hidden) before.set(app,app.getBoundingClientRect())
  }
  previews.forEach(stop=>stop())
  update()
  let order=0
  for(const app of articles){
    if(app.hidden||motion.matches)continue
    const now=app.getBoundingClientRect()
    if(now.top>innerHeight||now.bottom<0)continue
    seen.add(app)
    const old=before.get(app)
    if(!old)arrive(app,Math.min(order++,4)*40)
    else {
      const dx=old.left-now.left,dy=old.top-now.top
      if(dx||dy)arrive(app,0,Math.sign(dx)*Math.min(80,Math.abs(dx)),Math.sign(dy)*Math.min(54,Math.abs(dy)))
    }
  }
  if(!motion.matches)$('count').animate?.([{transform:'translateY(5px)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:ease})
}
buttons.forEach(b=>b.onclick=()=>{
  if(choice===b.dataset.filter)return
  choice=b.dataset.filter
  filterApps()
})
$('clear').onclick=()=>{choice='all';$('platform').value='all';$('downloads').checked=false;filterApps();buttons[0].focus()}
$('platform').onchange=$('downloads').onchange=filterApps

function highlightHash(){
  const app=articles.find(a=>'#'+a.id===location.hash)
  for(const item of document.querySelectorAll('.located'))item.classList.remove('located')
  if(!app||motion.matches)return
  const cover=app.querySelector('.cover')
  requestAnimationFrame(()=>cover.classList.add('located'))
}
window.addEventListener('hashchange',highlightHash)
highlightHash()

function prepareCard(app){
  const link=app.querySelector('.jump')
  const cover=app.querySelector('.cover')
  const shots=app.dataset.preview.split(' ')
  let timer,version=0,position=-1,preview=null,touch=null
  function stop(){
    ++version
    clearTimeout(timer)
    position=-1
    cover.classList.remove('previewing','pointing')
    if(!preview)return
    const old=preview
    preview=null
    old.classList.remove('visible')
    setTimeout(()=>old.remove(),320)
  }
  function display(i,auto){
    clearTimeout(timer)
    if(i<0||i>=shots.length){stop();return}
    const id=++version
    position=i
    const photo=new Image()
    photo.alt=''
    photo.src='assets/screens/'+shots[i]
    photo.decode().then(()=>{
      if(id!==version||app.hidden)return
      if(!preview){
        preview=document.createElement('span')
        preview.className='preview'
        preview.setAttribute('aria-hidden','true')
        cover.append(preview)
      }
      const old=preview.lastElementChild
      preview.append(photo)
      cover.classList.add('previewing')
      preview.classList.add('visible')
      preview.style.setProperty('--position',((i+1)*100/shots.length)+'%')
      if(old){
        if(!motion.matches)photo.animate?.([{opacity:0},{opacity:1}],{duration:360})
        setTimeout(()=>old.remove(),380)
      }
      timer=setTimeout(()=>auto&&i+1<shots.length?display(i+1,true):stop(),auto?2400:5000)
    }).catch(()=>{if(id===version)stop()})
  }
  function enter(){
    if(motion.matches||app.hidden||navigator.connection?.saveData)return
    clearTimeout(timer)
    timer=setTimeout(()=>display(0,true),620)
  }
  cover.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&mouse.matches)enter()})
  cover.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!mouse.matches||motion.matches)return
    const rect=cover.getBoundingClientRect()
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
    cover.style.setProperty('--rx',(0.5-y)*7+'deg')
    cover.style.setProperty('--ry',(x-0.5)*9+'deg')
    cover.style.setProperty('--shine',`${x*100}% ${y*100}%`)
    cover.classList.add('pointing')
  })
  cover.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')stop()})
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))enter()})
  link.addEventListener('blur',stop)
  cover.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
  cover.addEventListener('touchcancel',()=>{touch=null})
  cover.addEventListener('touchend',e=>{
    if(!touch)return
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
    touch=null
    if(Math.abs(dx)<46||Math.abs(dx)<1.6*Math.abs(dy))return
    if(e.cancelable)e.preventDefault()
    const count=shots.length+1
    display(((position+1+(dx<0?1:-1)+count)%count)-1,false)
  },{passive:false})
  previews.set(app,stop)
}
articles.forEach(prepareCard)
function resetCards(){previews.forEach(stop=>stop())}
window.addEventListener('pagehide',resetCards)
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetCards()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')resetCards()})
motion.addEventListener('change',resetCards)
