const $ = id => document.getElementById(id)
const gallery = $('gallery')
const thumbs = [...document.querySelectorAll('.thumb')]
const captions = [...$('captions').children]
const root = document.documentElement
const zoom = document.createElement('button')
zoom.type = 'button'
zoom.id = 'zoom'
zoom.className = 'viewer-button'
zoom.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M16 16l5 5M7 10h6"/><path id="plus" d="M10 7v6"/></svg>'
$('shot-count').after(zoom)
const pad = n => String(n).padStart(2,'0')
let position = 0, preferred
try { preferred = localStorage.getItem('jack-lang') } catch {}
let lang = preferred === 'en' || (!preferred && !navigator.language.startsWith('zh')) ? 'en' : 'zh'

function magnify(active) {
 const surface = $('shot-link')
 const img = $('shot-image')
 surface.classList.toggle('zoom', active)
 zoom.setAttribute('aria-pressed', String(active))
 zoom.setAttribute('aria-label', lang === 'zh' ? '放大截图' : 'Zoom screenshot')
 zoom.title = active ? (lang === 'zh' ? '完整画面' : 'Fit image') : zoom.getAttribute('aria-label')
 $('plus').style.display = active ? 'none' : ''
 if (active) {
  const ratio = img.naturalWidth / img.naturalHeight || 1
  const width = Math.max(surface.clientWidth * 1.8, Math.min(2100, ratio * 270))
  surface.style.setProperty('--zoom-width',width+'px')
  surface.scrollLeft = (surface.scrollWidth - surface.clientWidth) / 2
 } else {
  surface.scrollLeft = surface.scrollTop = 0
 }
}
zoom.onclick = () => magnify(zoom.getAttribute('aria-pressed') !== 'true')
gallery.addEventListener('close', () => magnify(false))
function fitWideImage() {
 const img = $('shot-image')
 if (gallery.open && img.naturalWidth > img.naturalHeight * 3 && window.innerWidth < 680) magnify(true)
}
$('shot-image').addEventListener('load', fitWideImage)

const still=matchMedia('(prefers-reduced-motion: reduce)')
let sequence=0
function show(index) {
 const transition=++sequence
 const direction=Math.sign(index-position)
 magnify(false)
 position = (index + thumbs.length) % thumbs.length
 thumbs.forEach((thumb,i) => {
  if (i === position) thumb.setAttribute('aria-current','true')
  else thumb.removeAttribute('aria-current')
  captions[i].hidden = i !== position
 })
 const current = thumbs[position].href
 const [zh,en] = [...captions[position].children].map(span => span.textContent)
 $('counter').textContent = `${pad(position+1)} / ${pad(thumbs.length)}`
 $('stage').href = current
 $('stage').title = lang === 'zh' ? '放大截图' : 'Enlarge screenshot'
 $('focus-shot').src = current
 $('focus-shot').alt = lang === 'zh' ? zh : en
 $('shot-name').textContent = document.querySelector('h1').innerText
 $('shot-image').src = current
 $('shot-image').alt = $('focus-shot').alt
 $('shot-link').href = current
 $('shot-link').title = lang === 'zh' ? '查看原图' : 'Open original'
 $('shot-count').textContent = $('counter').textContent
 $('shot-zh').textContent = zh
 $('shot-en').textContent = en
 gallery.scrollTop = 0
 if (!direction || still.matches) return
 const displayed=gallery.open ? $('shot-image') : $('focus-shot')
 displayed.decode().then(()=>{
  if(transition!==sequence || still.matches)return
  displayed.animate?.([
   {transform:'translateX('+(direction*15)+'px)',opacity:.46},
   {transform:'none',opacity:1}
  ],{duration:320,easing:'cubic-bezier(.18,.72,.25,1)'})
 }).catch(()=>{})
}

function language() {
 root.lang = root.dataset.ui = lang
 $('lang').setAttribute('aria-label',lang === 'zh' ? 'Switch to English' : '切换到中文')
 show(position)
}
$('lang').onclick = () => {
 lang = lang === 'zh' ? 'en' : 'zh'
 try { localStorage.setItem('jack-lang',lang) } catch {}
 language()
}
thumbs.forEach((t,i) => t.onclick = event => {
 if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
 event.preventDefault()
 show(i)
})
$('prev').onclick = $('shot-prev').onclick = () => show(position-1)
$('next').onclick = $('shot-next').onclick = () => show(position+1)
$('stage').onclick = e => {
 if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
 e.preventDefault()
 gallery.showModal()
 fitWideImage()
}
document.addEventListener('keydown',event => {
 if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
 if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
 event.preventDefault()
 show(position+(event.key === 'ArrowLeft' ? -1 : 1))
 if (thumbs.includes(document.activeElement)) thumbs[position].focus()
})
gallery.addEventListener('click', event => {
 if (event.target !== gallery) return
 const rect = gallery.getBoundingClientRect()
 if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) gallery.close()
})
for (const surface of [gallery,$('stage')]) {
 let finger
 surface.addEventListener('touchstart',e => {
  finger = e.touches.length === 1 && !e.target.closest('#shot-link.zoom') ? e.touches[0] : null
 },{passive:true})
 surface.addEventListener('touchend',e => {
  if (!finger) return
  const dx = finger.clientX - e.changedTouches[0].clientX
  const dy = finger.clientY - e.changedTouches[0].clientY
  finger = null
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.5) {
   if (e.cancelable) e.preventDefault()
   show(position+(dx > 0 ? 1 : -1))
  }
 },{passive:false})
}
language()

const guide = $('rating-guide')
function openGuide() {
 if (location.hash === '#rating-guide') guide.open = true
}
window.addEventListener('hashchange', openGuide)
document.querySelector('.project-line a').addEventListener('click', () => { guide.open = true })
openGuide()
