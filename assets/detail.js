const $ = id => document.getElementById(id)
const gallery = $('gallery')
const thumbs = [...document.querySelectorAll('.thumb')]
const captions = [...$('captions').children]
const root = document.documentElement
const pad = n => String(n).padStart(2,'0')
let position = 0, preferred
try { preferred = localStorage.getItem('jack-lang') } catch {}
let lang = preferred === 'en' || (!preferred && !navigator.language.startsWith('zh')) ? 'en' : 'zh'

function show(index) {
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
  finger = e.touches.length === 1 ? e.touches[0] : null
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
