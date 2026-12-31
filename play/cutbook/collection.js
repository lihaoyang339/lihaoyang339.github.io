'use strict';
let collectionTab='all',visibleSounds=[],limit=36;
const trackIndex=new Map(sounds.map(t=>[t.k,t]));

const methodID=r=>'method-'+methodRows.indexOf(r);
function bookmark(id,name){
 const on=db.saved.includes(id),label=(on?'取消收藏':'收藏')+'「'+name+'」';
 return `<button class="heart" data-save="${id}" title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${on}">${icon('mark')}</button>`;
}
function toggleSave(id){
 const on=!db.saved.includes(id);
 if(!save({saved:on?[...db.saved,id]:db.saved.filter(k=>k!==id)}))return;
 const title=get(id)?.title||trackIndex.get(id)?.name||kitBy(id)?.name||methodRows[+id.split('-')[1]]?.[1];
 $$('[data-save]').filter(b=>b.dataset.save===id).forEach(b=>{
   b.setAttribute('aria-pressed',on);b.title=(on?'取消收藏':'收藏')+'「'+title+'」';b.setAttribute('aria-label',b.title)
 });
 if(page==='saved')render();
 if(panel.open&&$('.workgrid')&&sideFilter==='saved')inspectContent();
 notify(on?'已加入我的收藏':'已取消收藏');
}
function methodCard(r){
 return `<article><div class="between"><span class="label">${r[0]}</span><small>${r[2]} / 5 份涉及</small>${bookmark(methodID(r),r[1])}</div>
 ${r[6]?fxDemo(r[6],r[4]):''}<h2>${r[1]}</h2><p>${r[3]}</p><div class="btns"><button class="textbtn" data-open="${r[4]}">${icon('film')}${get(r[4]).title}</button>${r[6]?'<button class="smallbtn" data-replay>重播效果</button>':''}</div></article>`;
}
function fitsSearch(t,words){
 const terms=[t.name,t.file,t.artist,t.tag,t.kind,genreText[t.tag],...(t.styles||[]).flatMap(id=>[get(id).title,get(id).category,...get(id).tags]),t.kind?'音效 sfx':'音乐 配乐 music',t.bpm?t.bpm+' bpm':'','CC0'].join(' ').toLowerCase();
 return words.every(w=>terms.includes(w)||englishMatch(terms,w));
}
function audioList(items){
 visibleSounds=items;limit=36;
 return `<div class="soundList">${items.slice(0,limit).map(t=>audioItem(t)).join('')}</div><button class="moreResults outline" data-nextrows ${items.length<=limit?'hidden':''}>加载更多</button>`;
}
function renderSaved(words){
 const keys=db.saved.slice().reverse(),box=$('#results');
 const clips=keys.map(get).filter(Boolean),methods=keys.map(id=>id.startsWith('method-')?methodRows[+id.slice(7)]:null).filter(Boolean);
 const tracks=keys.map(k=>trackIndex.get(k)).filter(Boolean);
 const savedKits=keys.map(kitBy).filter(Boolean);
 const tabs=[['all','全部',keys.length],['style','模板',clips.length],['bgm','音乐',tracks.filter(t=>!t.kind).length],['fx','音效',tracks.filter(t=>t.kind).length],['kits','组合',savedKits.length],['learn','技法',methods.length]];
 const inside=k=>collectionTab==='all'||collectionTab===k;
 const packs=savedKits.filter(k=>inside('kits')&&kitMatches(k,words));
 const cards=clips.filter(e=>inside('style')&&matches(e,words));
 const rows=methods.filter(m=>inside('learn')&&words.every(q=>m.join(' ').toLowerCase().includes(q)));
 const audio=tracks.filter(t=>inside(t.kind?'fx':'bgm')&&fitsSearch(t,words));
 if(playingKey&&!audio.some(t=>t.k===playingKey))stopSound();
 const block=(name,html)=>`<h2 class="savedLabel">${name}</h2>${html}`;
 let html=`<div class="libraryTools"><div class="cats">${tabs.map(([key,label,n])=>`<button data-collection="${key}" aria-pressed="${collectionTab===key}">${label} · ${n}</button>`).join('')}</div><button class="textbtn" data-action="backup">${icon('download')}备份收藏</button></div>`;
 if(packs.length)html+=block('组合音效包',kitGrid(packs));
 if(audio.length)html+=block('音乐与音效',audioList(audio));
 if(cards.length)html+=block('剪辑模板','<div class="savedGrid">'+cards.map(card).join('')+'</div>');
 if(rows.length)html+=block('剪辑技法','<div class="methodGrid">'+rows.map(methodCard).join('')+'</div>');
 if(!audio.length&&!cards.length&&!rows.length&&!packs.length)html+=`<div class="blank">${icon('mark')}<h2>${words.length?'没有匹配的收藏':'这里还没有收藏'}</h2><p>点击书签，即可收好常用的模板、配乐、音效或技法。</p><button class="outline" data-page="${collectionTab==='kits'?'kits':collectionTab==='style'?'all':collectionTab==='learn'?'learn':'music'}">去浏览</button></div>`;
 box.innerHTML=html;soundState();
}
const originalFor=()=>'';
const fullLength=t=>originalFor(t)?t.full:t.secs;
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.collection){collectionTab=d.collection;render()}
 if('nextrows'in d){
   $('.soundList').insertAdjacentHTML('beforeend',visibleSounds.slice(limit,limit+36).map(t=>audioItem(t)).join(''));
   limit+=36;b.hidden=limit>=visibleSounds.length;soundState()
 }

});
