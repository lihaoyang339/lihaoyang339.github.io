'use strict';
pairList('已恢复全部音效|只播放核对过的 CC0 音效|移除|已移除组合并恢复原有声音|已按片长裁切组合 · 点播放听效果|已分轨放入|点片段可单独调整|已开启商用音效筛选|请选择中间的切点，给声音留出前后空间|正在准备音轨|组合音效包|示例|混剪|保存|条|没有匹配的组合|换个关键词，或清除筛选条件再试。|没有找到匹配的词条|点击书签，即可收好常用的模板、配乐、音效或技法。|从|新项目|段剪法|第|个|没有匹配的素材|还原|起始方案用|给|配|先铺人声，配乐已降低 7 dB。|点击音频旁的书签收藏，再来这里选用。|片长请填写 10 至 3600 的整数秒','All effects restored|Playing verified CC0 effects only|Remove|Kit removed. Original clips restored.|Trimmed to fit. Play to preview.|Placed on tracks at|Click a clip to adjust|Only verified effects are enabled|Leave room on both sides of the cut|Loading tracks|Sound effect kits|Example|Montage|Save|items|No matching kits|Try another term or reset the filters.|No matching styles|Bookmark styles, audio or techniques to save them here.|From|New project|edit notes|Scene|items|No matching audio|Reset|Initial mix|for|with|Place the voice first. Music is down 7 dB.|Use the bookmark to save a sound here.|Enter a whole number from 10 to 3600.');
pairList('音乐与音效授权|内置素材包括|首音乐和|条音效。内置素材按存档的 CC0 标记收录。点击音频行的 CC0 可查看文件来源。|另有|FreePD 音乐存档|站内提供短试听和对应的振幅波形，下载按钮指向完整 MP3。BPM 从片段估算，可能出现半速或倍速读数。风格和使用场景为选曲建议。|Kenney 与 Freesound 音效清单|收录文件由公开的 CC0 音效包转为 MP3，可直接试听和保存。|查看 CC0 1.0 说明|CC0 允许复制、修改和商用，无需署名。交付客户前，建议保存所用素材的授权页面。|自建词条、封面、收藏和时间线选曲保存在当前浏览器。换浏览器或清理数据前，请导出 JSON 备份。导入时会合并收藏并保留已有的同 ID 词条。|将 SRT 放在独立字幕轨上作为剪辑提示，导出成片前关闭该轨道。|本机版 · 直接试听原文件，时间线使用短样音|此版本直接关联这台 Mac 上的原文件，移动音效后可重新连接文件夹。','Audio licensing|The library includes|tracks and|effects listed as CC0 by the archive. Click CC0 to see a source.|Plus|FreePD archive|Previews have amplitude waveforms. Download opens the full MP3. Estimated BPM can be half or double the actual tempo.|Kenney and Freesound credits|The included MP3 previews come from public CC0 sound packs.|Read about CC0 1.0|CC0 permits commercial use and editing without attribution. Keep a copy of the source license with your project.|Entries, cover art, bookmarks and mixes stay in this browser. Export JSON before changing browsers. Import merges bookmarks and keeps existing entries with the same ID.|Put the SRT on a separate subtitle track and disable it before final export.|Local version · Original files for solo listening, previews for the timeline|Linked to this Mac. Reconnect the folder if you move the originals.');
pairList('片段设置|已还原|已保存到我的词典|正在播放|删除|放弃未保存的编辑？|确定删除|？此操作无法撤销。|已删除词条|已连接|个原文件，本次打开期间有效|音频暂时无法启动，请再点一次播放|试听加载失败，请试试下载链接|无法播放这段素材|组合|音频|入点|编辑|轨道|取消|选用|自建词条|已导入|个词条并合并收藏|无法读取备份，请选择 Cutbook 导出的 JSON 文件','Clip settings|Restored|Saved to library|Playing|Delete|Discard unsaved edits?|Delete|? This cannot be undone.|Deleted|Connected|originals for this session|Playback unavailable. Please try again.|Preview failed. Try the download link.|Could not play this sound|Kits|Audio|In point|Edit|Track|Cancel|Use|Custom entries|Imported|entries and merged bookmarks|Choose a JSON backup exported by Cutbook.');
pairList('选择声音切点|成片秒数|在|加入|空轨道|轨道|模板名称|音效包|浏览风格词典|没有找到匹配的配乐|已分轨放入|导入|个词条并合并收藏|已导入|没有匹配的收藏|输入|命名|这段要剪哪些画面？声音怎么接？|打开音频库|取用|暂无|主体|收尾|暂未添加配乐|站内|剪辑模板|已保存到我的词典|无法读取备份，请选择 Cutbook 导出的 JSON 文件|搜索|导出|完整音乐|仅在本次使用，文件不会上传|请将播放头移到成片结束前|部分音频加载失败，已播放可用音轨|部分音频不可用，请稍后重试|已移除组合并恢复原有声音|剪辑时间线|文案|点击编辑词条，补充这段的画面和声音。|新建|预览','Choose a cut|Duration in seconds|At|Insert|Empty track|Track|Template name|Sound kit|Browse styles|No matching music|Placed at|Import|entries and merged bookmarks|Imported|No saved matches|Enter|Name|What should we see and hear?|Open audio library|Get|None|Main scene|Close|No music yet|Local|Editing template|Saved to my library|Choose a valid Cutbook JSON backup|Search|Export|Full track|Files stay on your device|Move the playhead before the end|Some sounds could not load. Playing available tracks.|Some sounds are unavailable. Please retry.|Kit removed. Covered clips restored.|Timeline|Copy|Edit this entry to add picture and sound notes.|New|Preview');
labelsEN.set('正在播放 · 1 轨','Playing · 1 track');
const foreignFiles=new Set();
pairList('基础组合|基础分轨|基础组合 · 公开版|可试听或下载，点击 CC0 查看来源|基础组合使用公开音效重新混合，见分轨包中的切点表。','Standard kits|Standard stems|Public edition|Play or download. Click CC0 for the source.|Standard kits are remixed from public sound effects. See the cue sheet in the stem pack.');
const languageTerms=[...labelsEN.keys()].filter(a=>a&&/[\u4e00-\u9fff]/.test(a)).sort((a,b)=>b.length-a.length);
const languageRE=new RegExp(languageTerms.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
function englishText(s){
 if(!s||!/[\u4e00-\u9fff]/.test(s))return s;
 const key=s.trim();
 if(labelsEN.has(key))return s.replace(key,()=>labelsEN.get(key));
 if(foreignFiles.has(key)||db.entries.some(e=>e.title===key&&!key.endsWith(' · 新项目')))return s;
 return s.replace(languageRE,m=>' '+labelsEN.get(m)+' ').replace(/[\s　]+/g,' ').replace(/([0-9]) s\b/g,'$1s').replace(/ +([.?,])/g,'$1').replaceAll('。','. ').replaceAll('，',', ').replaceAll('「','“').replaceAll('」','”').replace(/“ /g,'“').replace(/ ”/g,'”').trim()
}
function englishMatch(hay,w){return /^[a-z]/i.test(w)&&englishText(hay).toLowerCase().includes(w.toLowerCase())}
let english=false;
try{english=localStorage.getItem('cutbook-locale')==='en'}catch{}
const sourceText=new WeakMap(),sourceAttr=new WeakMap();
const attrs=['title','placeholder','aria-label','alt','data-word'];
function localizeNode(n){
 if(n.nodeType===3){
  const prev=sourceText.get(n),current=n.nodeValue;
  if(english&&prev?.en===current)return;
  const zh=prev?.en===current?prev.zh:current;
  if(!zh||!/[\u4e00-\u9fff]/.test(zh))return;
  const en=englishText(zh),value=english?en:zh;
  if(current!==value){sourceText.set(n,{zh,en});n.nodeValue=value}
  return
 }
 if(n.nodeType!==1||n.matches('script,style,svg,[data-language],code'))return;
 for(const a of attrs)if(n.hasAttribute(a)){
  const current=n.getAttribute(a),obj=sourceAttr.get(n)||{},prev=obj[a];
  const zh=prev?.en===current?prev.zh:current;
  if(!/[\u4e00-\u9fff]/.test(zh))continue;
  const en=englishText(zh),v=english?en:zh;
  if(v!==current){obj[a]={en,zh};sourceAttr.set(n,obj);n.setAttribute(a,v)}
 }
 for(let c=n.firstChild;c;c=c.nextSibling)localizeNode(c)
}
function langButtons(){
 if(panel.open&&!panel.querySelector('[data-language]')){
  const button=document.createElement('button');button.className='switchLang';button.dataset.language='';
  if($('.st-head>div:last-child'))$('.st-head>div:last-child').prepend(button);
  else panel.prepend(button)
 }
 $$('[data-language]').forEach(b=>{
  const val=english?'中文':'EN';
  if(b.textContent!==val)b.textContent=val;
  b.title=b.ariaLabel=english?'切换到中文':'Switch to English'
 })
}
function useLocale(){
 document.documentElement.lang=english?'en':'zh-CN';
 langButtons();localizeNode(document.body);localizeNode(document.querySelector('title'));
}
const watchLocale=new MutationObserver(records=>{
 if(panel.open&&!panel.querySelector('[data-language]'))langButtons();
 if(!english)return;
 for(const rec of records){
  if(rec.type==='childList'){for(const n of rec.addedNodes)if(n.isConnected)localizeNode(n)}
  else if(rec.target.isConnected)localizeNode(rec.target)
 }
});
useLocale();
watchLocale.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs.filter(a=>a!=='title').concat('title')});
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-language]'))return;
 english=!english;
 try{localStorage.setItem('cutbook-locale',english?'en':'zh')}catch{}
 useLocale()
});
