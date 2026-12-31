const root = document.documentElement
const one = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
let language
try { language = localStorage.getItem('jack-lang') } catch {}
function setLanguage(lang) {
  root.lang = root.dataset.ui = lang
  if (one('#status')) one('#status').textContent = ''
}
setLanguage(language === 'en' || (!language && !navigator.language.startsWith('zh')) ? 'en' : 'zh')
one('#lang').onclick = () => {
  setLanguage(root.lang === 'zh' ? 'en' : 'zh')
  try { localStorage.setItem('jack-lang', root.lang) } catch {}
}
const steps = all('.guide-step')
const links = all('.toc a')
function focusStep() {
  const target = steps.filter(step => step.getBoundingClientRect().top < Math.min(280, innerHeight * .4)).pop() || steps[0]
  for (const a of links) {
    if (a.hash === `#${target.id}`) a.setAttribute('aria-current','step')
    else a.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll',focusStep,{passive:true})
window.addEventListener('resize',focusStep)
focusStep()
function selectPlatform(selected) {
  for (const btn of all('[data-pick]')) btn.setAttribute('aria-pressed',String(btn.dataset.pick === selected))
  for (const block of all('[data-show]')) block.hidden = block.dataset.show !== selected
}
for (const button of all('[data-pick]')) button.onclick = () => selectPlatform(button.dataset.pick)
if (one('[data-pick=win]') && /Windows/i.test(navigator.userAgent)) selectPlatform('win')
if (one('#copy')) one('#copy').onclick = async () => {
  const sample = one('.snippet code')
  const zh = root.lang === 'zh'
  try {
    await navigator.clipboard.writeText(sample.textContent)
    one('#status').textContent = zh ? '已复制示例，记得替换密钥。' : 'Sample copied. Replace the key placeholder.'
  } catch {
    const r = document.createRange()
    r.selectNodeContents(sample)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(r)
    one('#status').textContent = zh ? '已选中，请手动复制。' : 'Sample selected. Copy it manually.'
  }
}
const dialog = one('dialog')
const tray = one('.scroll-pic')
const zoom = one('#magnify')
for (const el of all('.capture,.view')) el.onclick = () => {
  const figure = el.closest('figure')
  const frame = figure.querySelector('.frame').cloneNode(true)
  const photo = figure.querySelector('img')
  one('#zoomtitle').textContent = figure.querySelector(`figcaption span[lang=${root.lang}]`).textContent
  tray.replaceChildren(frame)
  tray.style.setProperty('--fit', `${Math.min(1120,(innerHeight*.96-106)*photo.naturalWidth/photo.naturalHeight,Math.max(580,photo.naturalWidth))}px`)
  tray.classList.remove('large')
  zoom.textContent = '2×'
  dialog.showModal()
  tray.scrollTo(0,0)
}
zoom.onclick = () => {
  const large = tray.classList.toggle('large')
  zoom.textContent = large ? '1×' : '2×'
  if (!large) tray.scrollTo(0,0)
}
one('#close').onclick = () => dialog.close()
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect()
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close()
})
dialog.addEventListener('close',()=>tray.replaceChildren())
