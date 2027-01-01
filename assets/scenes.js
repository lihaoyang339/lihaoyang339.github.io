'use strict'
;(() => {
  const cinema = document.querySelector('.cinema')
  const sky = cinema.querySelector('.sky')
  const reel = cinema.querySelector('.reel')
  const canvas = document.getElementById('weather')
  const ctx = canvas.getContext('2d')
  const play = document.getElementById('autoplay')
  const place = document.getElementById('place')
  const link = document.getElementById('scene')
  const steps = [...reel.querySelectorAll('[data-shot]')]
  const routes = [
    ['天文台','Observatory',1],
    ['枫叶铁桥','Maple Bridge',0],
    ['白桦林','Birch Grove',2],
    ['灯笼夜','Lantern Night',3]
  ]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const duration = 8800
  let current = 0, requested = 0, loading = false, visible = false, paused = false
  let previousTime = 0, elapsed = 0, tick = 0, hovering = false, serial = 0
  let width, height, flecks = [], lastDraw = 0, sceneTime = 0
  try { paused = localStorage.getItem('jack-reel-paused') === 'yes' } catch {}

  function caption() {
    const en = document.documentElement.lang === 'en'
    const action = paused ? ['播放轮播','Play slideshow'] : ['暂停轮播','Pause slideshow']
    play.title = action[+en]
    play.setAttribute('aria-label',play.title)
    play.classList.toggle('paused',paused)
    play.hidden = motion.matches
    steps.forEach((item,i) => {
      item.setAttribute('aria-label',routes[i][+en])
      item.setAttribute('aria-pressed',String(current===i))
    })
    const name = routes[current][+en]
    if(place.textContent!==name) place.textContent=name
  }
  new MutationObserver(caption).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})

  const buffered=new Map()
  function picture(i) {
    if(buffered.has(i))return buffered.get(i)
    const image=new Image()
    image.alt=''
    image.decoding='async'
    image.src='assets/hero'+routes[i][2]+'.webp'
    buffered.set(i,image)
    return image
  }
  function change(index) {
    requested = (index+routes.length)%routes.length
    const signal = ++serial
    if(requested===current) {
      loading = false
      elapsed = 0
      sync()
      return
    }
    const next = picture(requested)
    buffered.delete(requested)
    loading = true
    next.decode().then(() => {
      if(signal!==serial) return
      const old = document.getElementById('art')
      const leaving = sky.querySelector('.leaving')
      if(leaving) leaving.remove()
      old.removeAttribute('id')
      old.className='leaving'
      next.id='art'
      old.before(next)
      if(motion.matches) old.remove()
      else old.animate([{opacity:1},{opacity:0}],{duration:950,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove()
      loading=false
      current=requested
      sceneTime=elapsed=0
      if(ctx)ctx.clearRect(0,0,width,height)
      caption()
      if(!motion.matches) place.animate([{opacity:.15,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:420})
      sync()
    }).catch(() => {
      if(signal!==serial) return
      loading=false
      requested=current
      elapsed=0
    })
  }

  function resize() {
    width=sky.clientWidth
    height=sky.clientHeight
    const density=Math.min(2,window.devicePixelRatio||1)
    canvas.width=Math.round(width*density)
    canvas.height=Math.round(height*density)
    if(ctx) ctx.setTransform(density,0,0,density,0,0)
    flecks=Array.from({length:Math.min(150,Math.max(58,Math.round(width/10)))},()=>
      ({x:Math.random(),y:Math.random(),s:.25+Math.random()*.75,p:Math.random()*Math.PI*2}))
  }
  const tau=Math.PI*2
  const wrap=(x,w)=>((x%w)+w)%w
  function dot(x,y,r,color,opacity) {
    ctx.fillStyle=color
    ctx.globalAlpha=opacity
    ctx.beginPath()
    ctx.arc(x,y,r,0,tau)
    ctx.fill()
  }
  function observatory(t) {
    for(const f of flecks) {
      const x=f.x*width, y=f.y*f.y*height*.53
      const a=(.5+.48*Math.cos(t*(1+f.s*2)+f.p))*f.s
      dot(x,y,1.25*f.s,'#fffeeb',a)
      if(a>.8) {
        ctx.fillRect(x-3,y-.35,6,.7)
        ctx.fillRect(x-.35,y-3,.7,6)
      }
    }
    for(const [start,origin,rise] of [[.45,.68,.12],[3.6,.85,.02],[6.5,.51,.09]]) {
      const u=(t%8.8-start)/1.16
      if(u<0||u>1)continue
      const travel=Math.min(340,width*.49)
      const x=width*origin-travel*u,y=height*rise+travel*u*.51
      const tail=travel*.43*Math.sin(u*Math.PI)
      const glow=ctx.createLinearGradient(x,y,x+tail,y-tail*.51)
      glow.addColorStop(0,'#fff8da')
      glow.addColorStop(.3,'#b0cdff99')
      glow.addColorStop(1,'#90abff00')
      ctx.globalAlpha=Math.sin(u*Math.PI)
      ctx.beginPath()
      ctx.moveTo(x,y-1)
      ctx.lineTo(x+tail,y-tail*.51)
      ctx.lineTo(x,y+1)
      ctx.fillStyle=glow
      ctx.fill()
      dot(x,y,1.4,'#fffcec',Math.sin(u*Math.PI))
    }
  }
  const leaf=new Path2D('M0 -7L1 -3L3 -4L2 -1L6 -3L5 0L7 0L3 3L4 4L.5 3L0 7L-.5 3L-4 4L-3 3L-7 0L-5 0L-6 -3L-2 -1L-3 -4L-1 -3Z')
  function autumn(t) {
    for(const f of flecks.slice(0,22)) {
      const x=wrap(f.x*width+t*(26+f.s*22)+Math.sin(t*1.2+f.p)*22,width+30)-15
      const y=wrap(f.y*height+t*(29+f.s*31),height+32)-16
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(f.p+Math.sin(f.p+t*1.6)*1.1+t*.56)
      ctx.scale(f.s*Math.cos(t*2+f.p),f.s)
      ctx.fillStyle=f.p<2?'#ffbc48':f.p<4?'#ef7a24':'#ef4221'
      ctx.globalAlpha=.52+f.s*.42
      ctx.fill(leaf)
      ctx.restore()
    }
  }
  function snowfall(t) {
    for(const f of flecks) {
      const x=wrap(width*f.x+t*9*f.s+Math.sin(t+f.p)*12,width)
      const y=wrap(height*f.y+t*(16+f.s*47),height)
      dot(x,y,2.15*f.s,'#eff8ff',f.s*.8)
    }
  }
  function lanterns(t) {
    for(const f of flecks.slice(0,38)) {
      const y=wrap(f.y*height-(12+f.s*28)*t,height)
      dot(f.x*width+Math.sin(t+f.p)*12,y,1.6*f.s,'#ffe296',.38+.34*Math.sin(f.p+t*2))
    }
    for(const [delay,ox,oy,color] of [[.24,.60,.27,'#ffbd77'],[2.45,.76,.22,'#ff9695'],[4.75,.43,.25,'#ffcf90'],[6.25,.69,.18,'#ff9677']]) {
      const age=t%8.8-delay
      if(age<0||age>=1.95)continue
      const size=Math.min(114,width*.19)
      for(let i=0;i<54;i++) {
        const angle=i*2.4
        const v=size*(.68+.32*Math.sin(i*93))
        const r=v*(1-Math.exp(-age*2.3))
        const x=ox*width+Math.sin(angle)*r, y=oy*height+Math.cos(angle)*r+age*age*21
        const brightness=(1-age/1.95)*(.8+.18*Math.cos(i*8+t*7))
        dot(x,y,1.4,color,brightness)
        ctx.lineWidth=1.3
        ctx.strokeStyle=color
        ctx.globalAlpha=brightness*.62
        ctx.beginPath()
        ctx.moveTo(x,y)
        ctx.lineTo(x-Math.sin(angle)*(v-r)*.22,y-Math.cos(angle)*(v-r)*.22-age*3)
        ctx.stroke()
      }
    }
  }
  const render=[observatory,autumn,snowfall,lanterns]
  function frame(time) {
    if(!tick)return
    tick=requestAnimationFrame(frame)
    const delta=previousTime?Math.min(100,time-previousTime):0
    previousTime=time
    sceneTime+=delta
    if(!hovering&&!loading){
      const before=elapsed
      elapsed+=delta
      if(before<duration-2000 && elapsed>=duration-2000 && !navigator.connection?.saveData){
        picture((current+1)%routes.length)
      }
    }
    if(elapsed>=duration&&!loading)change(current+1)
    if(time-lastDraw<32)return
    lastDraw=time
    steps[current].style.setProperty('--progress',Math.min(1,elapsed/duration))
    if(ctx) {
      ctx.clearRect(0,0,width,height)
      ctx.globalAlpha=1
      render[current](sceneTime*.001)
    }
  }
  function sync() {
    const running=visible&&!document.hidden&&!paused&&!motion.matches
    cinema.classList.toggle('running',running)
    if(!running) {
      cancelAnimationFrame(tick)
      tick=previousTime=0
      if(ctx&&motion.matches)ctx.clearRect(0,0,width,height)
    } else if(!tick) tick=requestAnimationFrame(frame)
  }
  function watch() {caption();sync()}
  play.onclick=()=>{
    paused=!paused
    try { localStorage.setItem('jack-reel-paused',paused?'yes':'no') }catch{}
    watch()
  }
  document.getElementById('back').onclick=()=>change(requested-1)
  document.getElementById('forward').onclick=()=>change(requested+1)
  steps.forEach((button,i)=>button.onclick=()=>change(i))
  link.onpointerenter=e=>{hovering=e.pointerType==='mouse'}
  link.onpointerleave=()=>{hovering=false}
  link.onfocus=()=>{hovering=true}
  link.onblur=()=>{hovering=false}
  let start
  cinema.addEventListener('touchstart',e=>{
    start=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null
  },{passive:true})
  cinema.addEventListener('touchend',e=>{
    if(!start)return
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
    start=null
    if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.6)change(requested+(dx<0?1:-1))
  },{passive:true})
  resize()
  watch()
  new ResizeObserver(resize).observe(sky)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(cinema)
  document.addEventListener('visibilitychange',sync)
  motion.addEventListener('change',watch)
})()
