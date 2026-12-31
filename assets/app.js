const $=id=>document.getElementById(id)
const articles=[...document.querySelectorAll('article')], buttons=[...document.querySelectorAll('[data-filter]')]
const shots=[['天文台','Observatory',1],['枫叶铁桥','Maple Bridge',0],['白桦林','Birch Grove',2],['灯笼夜','Lantern Night',3]]
const steps=[...document.querySelectorAll('[data-shot]')]
let choice='all',shot=0, lang='zh'
function scenery(step){
 shot=(shot+step+shots.length)%shots.length
 const next='assets/hero'+shots[shot][2]+'.webp'
 if ($('art').getAttribute('src')!==next) $('art').src=next
 steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===shot)))
 $('place').textContent=shots[shot][+(lang==='en')]
}
function language(next){
 lang=next
 document.documentElement.lang=lang
 document.documentElement.dataset.ui=lang
 $('platform').options[0].text=lang==='zh'?'所有平台':'All platforms'
 scenery(0)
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
buttons.forEach(b=>b.onclick=()=>{choice=b.dataset.filter;update()})
$('clear').onclick=()=>{choice='all';$('platform').value='all';$('downloads').checked=false;update();buttons[0].focus()}
$('platform').onchange=$('downloads').onchange=update
$('lang').onclick=()=>{language(lang==='zh'?'en':'zh');try{localStorage.setItem('jack-lang',lang)}catch{}}
$('forward').onclick=()=>scenery(1)
$('back').onclick=()=>scenery(-1)
steps.forEach((el,i)=>el.onclick=()=>scenery(i-shot))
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
