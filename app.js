  const LEAD_URL = "https://script.google.com/macros/s/AKfycby3_mdaCfx-Kv0MWD1RiwXnmTO47GtAS9zrH0WZsPcyeEGYHIRrXQjAU_EtMCfIypOW/exec";
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
let draftView
try{if(parent!==window&&location.search.includes("preview=1"))draftView=parent.greenPreview}catch{}
const D=draftView?.data||window.SITE_DATA,T=D.texts
const serviceLabels={serviceAdd:'Добавить в заявку',serviceRemove:'Убрать из заявки'}
for(const [k,v] of Object.entries(serviceLabels))T[k]??=v
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const src=p=>draftView?.images[p]||p
const productSrc=p=>p.startsWith('i/')?p+'?v=5':src(p)
document.title=T.title
$('meta[name=description]').content=T.description
for(const [k,v] of Object.entries(D.theme))document.documentElement.style.setProperty('--'+k,v)
all('[data-t]').forEach(x=>x.textContent=T[x.dataset.t])
all('[data-img]').forEach(x=>{x.src=src(D.media[x.dataset.img]);x.alt=T['alt'+x.dataset.img]})
all('[data-hint]').forEach(x=>x.placeholder=T[x.dataset.hint])
all('[data-url]').forEach(x=>x.href=D.contacts[x.dataset.url])
$('.tel').textContent=D.contacts.phone
$('.tel').href='tel:+7'+D.contacts.phone.replace(/\D/g,'').slice(-10)
$('.package ul').innerHTML=T.includes.split('\n').filter(Boolean).map(s=>'<li>'+esc(s)+'</li>').join('')
$('#questions').innerHTML=D.faq.map((x,i)=>`<details><summary><span data-edit="faq.${i}.name">${esc(x.name)}</span></summary><p data-edit="faq.${i}.text">${esc(x.text)}</p></details>`).join('')
$('#info').hidden=!D.faq.length
$('#reviews').hidden=$('nav a[href="#reviews"]').hidden=!D.reviews.length
$('#places').hidden=!D.venues.length
$('#places').append(' · '+D.venues.length)
const series=D.series.map(r=>[r.name,r.palette,r.mood,r.lead,r.desc,r.colors,r.photos,r.sample,r.mobile,r.credit])
const nSeries=series.length
const swatches=i=>'<div class="swatches" aria-hidden="true">'+series[i][5].map(c=>'<span style="background:'+c+'"></span>').join('')+'</div>'
$('#total').textContent=String(nSeries).padStart(2,'0')
$('.hero .pager').hidden=nSeries===1

const loop=(i,n)=>(i+n)%n
const sequence=series.map((_,i)=>i)
let current=0, choice=null,selected=new Set(),pkg=false
function hero(delta=0){
 current=loop(current+delta,nSeries)
 const s=series[sequence[current]]
 $('#scene source').srcset=src(s[8])
 $('#cover').src=src(s[6][0])
 $('#cover').alt=s[0]+' — '+s[3]
 $('#mood').textContent=s[2]
 $('#lead').textContent=s[3]
 $('#mood').dataset.edit='series.'+sequence[current]+'.mood'
 $('#lead').dataset.edit='series.'+sequence[current]+'.lead'
 if(delta&&nSeries>1){
  const i=sequence[current]
  if(choice===null)compare.splice(0,2,i,i===0?1:0)
  else if(i!==choice)compare[compare[0]===choice?1:0]=i
  palettes()
 }
 $('#counter').textContent=String(current+1).padStart(2,'0')
 $('.pager i').style.setProperty('--progress',100/nSeries*(current+1)+'%')
}
hero()
function arrows(q,fn){
 $(q+' .prev').onclick=()=>fn(-1)
 $(q+' .next').onclick=()=>fn(1)
}
arrows('.hero',hero)
function menu(open){
 $('#menu').classList.toggle('show',open)
 $('#burger').setAttribute('aria-expanded',open)
}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('show'))
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const compare=nSeries>1?[0,1]:[0]
function palettes(){
 $('#picked').textContent=choice===null?'':'В заявке сохранена палитра «'+series[choice][1]+'»'
 $('.duo').innerHTML=compare.map((i,k)=>`<div class="compare">
 <select aria-label="Палитра ${k+1}">${series.slice(0,nSeries).map((s,j)=>`<option value="${j}" ${i===j?'selected':''}>${esc(s[1])}</option>`).join('')}</select>
 <button class="zoom" aria-label="Увеличить фото, ${esc(series[i][1])}"><img loading="lazy" src="${src(series[i][7])}" alt="${esc(series[i][4])}"></button>
 ${swatches(i)}<p data-edit="series.${i}.desc">${esc(series[i][4])}</p><button class="btn choose" aria-pressed="${choice===i}">${choice===i?esc(T.chosen):esc(T.choose)}</button></div>`).join('')
 all('.compare').forEach((el,k)=>{
 const i=compare[k]
 el.querySelector('select').onchange=e=>{
  let j=Number(e.target.value)
  if(j!==i&&(j===compare[1-k]||choice===i))compare[1-k]=i
  compare[k]=j;palettes();summary();all('.compare select')[k].focus({preventScroll:true})
 }
 el.querySelector('.zoom').onclick=()=>show(i,series[i][6].indexOf(series[i][7]))
 el.querySelector('.choose').onclick=()=>choose(i)
 })
}
function choose(i){
 choice=i
 if(!compare.includes(i))compare[0]=i
 palettes();summary()
 if(location.hash!=='#contact') location.hash='contact';else $('#contact').scrollIntoView()
}
palettes()
$('#grid').innerHTML=series.map((s,i)=>`<button class="project"><div><img loading="lazy" src="${src(s[6][0])}" alt="${esc(s[3])}"><b aria-hidden="true">↗</b></div><span data-edit="series.${i}.name">${esc(s[0])}</span></button>`).join('')
let active=0,frame=0
const dialog=$('dialog')
function slide(delta){
 const s=series[active],images=s[6]
 frame=loop(frame+delta,images.length)
 $('#big').src=src(images[frame])
 savedButton()
 $('#big').alt=s[0]+', фотография '+(frame+1)
 $('#number').textContent='Фото '+(frame+1)+' из '+images.length
}
function show(i,j=0){
 active=i;frame=j;slide(0)
 const s=series[i]
 $('#title').textContent=s[0];$('#colors').innerHTML=i<nSeries?swatches(i):''
 $('#description').textContent=s[4];$('#credit').textContent=s[9]
 $('#pick').textContent=i<nSeries?T.pick:T.next
 all('.photo .round').forEach(button=>button.hidden=s[6].length===1)
 dialog.showModal();dialog.scrollTop=0
}
$('#pick').onclick=()=>{dialog.close();if(active<nSeries)choose(active);else if(location.hash!=='#contact')location.hash='contact';else $('#contact').scrollIntoView()}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onkeydown=e=>{if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)}
arrows('.photo',slide)
let touch
$('.photo').ontouchstart=e=>touch=e.touches[0].clientX
$('.photo').ontouchend=e=>{let dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>55)slide(dx>0?-1:1)}
all('.project').forEach((b,i)=>b.onclick=()=>show(i))
$('#album').onclick=()=>{
 const i=sequence[current],r=D.series[i]
 const mobile=matchMedia($('#scene source').media).matches
 show(i,mobile?r.photos.indexOf(r.mobile):0)
}
const saved=new Map()
function savedButton(){
 const id=series[active][6][frame]
 const added=saved.has(id)
 $('#save').setAttribute('aria-pressed',added)
 $('#save').textContent=added?T.saved:T.save
 $('#saveNote').textContent=added?'Нажмите ещё раз, чтобы убрать снимок.':saved.size===3?'Выбрано три фото. Уберите одно, чтобы добавить другое.':'Можно выбрать до трёх фотографий.'
 $('#save').disabled=!added&&saved.size===3
}
$('#save').onclick=()=>{
 const id=series[active][6][frame]
 if(saved.has(id))saved.delete(id)
 else if(saved.size<3){
  const photoID=sourceIds[id]
  saved.set(id,{title:series[active][0],link:photoID?'https://vk.ru/photo-185078979_'+photoID:new URL(id,location.href).href,active,frame})
 }
 savedButton();summary()
}
function renderSaved(){
 $('#favorites').textContent=T.favorites+' · '+saved.size
 $('#favorites').hidden=!saved.size
 $('#saved').replaceChildren()
 for(const [id,item] of saved){
  const row=document.createElement('div')
  row.innerHTML='<button type="button" class="inspect"><img src="'+src(id)+'" alt="">' +esc(item.title)+'</button><button type="button" class="remove" aria-label="Убрать фото из заявки">×</button>'
  row.querySelector('.inspect').onclick=()=>show(item.active,item.frame)
  row.querySelector('.remove').onclick=()=>{saved.delete(id);summary()}
  $('#saved').append(row)
 }
}
const venueSelect=$('#venueList')
const venues=D.venues
for(const r of venues){
 venueSelect.add(new Option(r.name,series.length))
 series.push([r.name,'','',r.desc,r.desc,'',r.photos,null,null,r.credit])
}
const storyIndex=series.length,story=D.story[0]
series.push([story.name,'','','',story.desc,'',story.photos,null,null,story.credit])
$('#storyName').textContent=story.name
$('#studioScene img').src=src(story.photos[0])
$('#studioScene img').alt=story.name
$('#studioScene').onclick=$('#story').onclick=()=>show(storyIndex)
const detailFrame=story.photos.indexOf(D.media.detail)
const detailIndex=detailFrame<0?series.push([story.name,'','','',story.desc,'',[D.media.detail],null,null,story.credit])-1:storyIndex
$('.studioDetail').onclick=()=>show(detailIndex,Math.max(0,detailFrame))
function venueButton(){
 if(!venues.length)return
 const name=series[Number(venueSelect.value)][0]
 const value=$('input[name=venue]').value.trim()
 const same=value===name
 $('#venueSummary').hidden=!value
 $('#venueSummary').textContent=value?'Площадка · '+value:''
 $('#useVenue').textContent=same?T.used:$('input[name=venue]').value?T.replace:T.use
}
const horizontal=new Set(["10-0", "10-22", "11-2", "11-4", "13-7", "14-11", "16-1", "17-12", "18-3", "2-14", "2-9", "20-12", "21-2", "23-13", "23-4", "24-8", "25-15", "4-13", "6-16", "7-5", "8-2"])
function venueShow(step=0){
 if(!venues.length)return
 venueSelect.selectedIndex=loop(venueSelect.selectedIndex+step,venues.length)
 const i=Number(venueSelect.value),s=series[i]
 $('#venueDesc').textContent=s[4]
 $('#venueDesc').dataset.edit='venues.'+venueSelect.selectedIndex+'.desc'
 $('#venuePhotos').innerHTML=s[6].map((id,j)=>'<button class="zoom '+(horizontal.has(id.slice(2,-5))?'wideShot':'')+'" aria-label="Открыть фото '+(j+1)+' · '+esc(s[0])+'"><img src="'+src(id)+'" loading="lazy" alt="'+esc(s[0])+', оформление Green Decor"></button>').join('')
 all('#venuePhotos button').forEach((b,j)=>b.onclick=()=>show(i,j))
 venueButton()
}
function mode(byVenue){
 $('#grid').hidden=byVenue
 $('#venues').hidden=!byVenue
 $('#styles').setAttribute('aria-pressed',!byVenue)
 $('#places').setAttribute('aria-pressed',byVenue)
 if(byVenue)venueShow()
}
$('#styles').onclick=()=>mode(false)
$('#places').onclick=()=>mode(true)
venueSelect.onchange=()=>venueShow()
arrows('.venuehead',venueShow)
$('#useVenue').onclick=()=>{
 const field=$('input[name=venue]'),name=series[Number(venueSelect.value)][0]
 if(field.value!==name){field.value=name;field.dispatchEvent(new Event('input',{bubbles:true}))}
 location.hash='contact'
}

const items=D.items.map(r=>[r.img,1+D.cats.findIndex(c=>c.id===r.cat),r.name,r.price,r.desc])
let filter=0
const groups=[T.all,...D.cats.map(c=>c.name)]
function catalog(){
 $('#filters').innerHTML=groups.map((g,i)=>`<button aria-pressed="${i===filter}"><span data-edit="${i?'cats.'+(i-1)+'.name':'texts.all'}">${esc(g)}</span></button>`).join('')
 all('#filters button').forEach((b,i)=>b.onclick=()=>{filter=i;catalog();all('#filters button')[i].focus({preventScroll:true})})
 $('#catalog').innerHTML=items.map(([id,g,n,p],i)=>filter&&filter!==g?'':`
  <article class="serviceCard">
   <button class="productPhoto" type="button" aria-label="Подробнее · ${esc(n)}" aria-haspopup="dialog">
    <img loading="lazy" src="${productSrc(id)}" alt="">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 10V5h5m4 0h5v5m0 4v5h-5m-4 0H5v-5"/></svg>
   </button>
   <button class="item" type="button" data-id="${i}" aria-pressed="${selected.has(i)}">
    <b data-edit="items.${i}.name">${esc(n)}</b>
    <span data-edit="items.${i}.price">${esc(p)}</span>
    <i aria-hidden="true">${selected.has(i)?'✓':'+'}</i>
   </button>
  </article>`).join('')
 all('.item').forEach(btn=>{
  const i=Number(btn.dataset.id)
  btn.onclick=()=>toggleService(i)
  btn.previousElementSibling.onclick=()=>{serviceIndex=i;renderService();service.showModal()}
 })
}
const service=$('#service')
let serviceIndex=0
function toggleService(i){
 if(selected.has(i))selected.delete(i);else selected.add(i)
 const btn=$('.item[data-id="'+i+'"]')
 btn.setAttribute('aria-pressed',selected.has(i))
 btn.querySelector('i').textContent=selected.has(i)?'✓':'+'
 summary()
 if(service.open)serviceState()
}
function serviceState(){
 const added=selected.has(serviceIndex)
 $('#serviceToggle').textContent=added?'✓ '+T.serviceRemove:T.serviceAdd
 $('#serviceToggle').setAttribute('aria-pressed',added)
 $('#service .under').hidden=!added
}
function renderService(step=0){
 const visible=all('.item').map(btn=>Number(btn.dataset.id))
 serviceIndex=visible[loop(visible.indexOf(serviceIndex)+step,visible.length)]
 const [path,g,name,price,desc]=items[serviceIndex]
 $('#serviceImage').src=productSrc(path)
 $('#serviceImage').alt=name
 $('#serviceGroup').textContent=groups[g]
 for(const [suffix,field,value] of [['Title','name',name],['Price','price',price],['Desc','desc',desc]]){
  const node=$('#service'+suffix)
  node.dataset.edit='items.'+serviceIndex+'.'+field
  node.textContent=value
 }
 all('#service .round').forEach(b=>b.hidden=visible.length===1)
 serviceState()
 service.scrollTop=0
}
arrows('#service',renderService)
$('#serviceToggle').onclick=()=>toggleService(serviceIndex)
$('#service .close').onclick=$('#service .under').onclick=()=>service.close()
service.onclick=e=>{if(e.target===service)service.close()}
service.onkeydown=e=>{if(e.key==='ArrowRight')renderService(1);if(e.key==='ArrowLeft')renderService(-1)}
let startPoint
$('#serviceImage').ontouchstart=e=>startPoint=e.touches[0]
$('#serviceImage').ontouchend=e=>{
 if(!startPoint)return
 const dx=e.changedTouches[0].clientX-startPoint.clientX,dy=e.changedTouches[0].clientY-startPoint.clientY
 if(Math.abs(dx)>Math.max(55,Math.abs(dy)))renderService(dx>0?-1:1)
 startPoint=null
}
const quick=$('#quickLead')
function updateQuick(count){
 const paths=[...saved.keys(),...Array.from(selected,i=>items[i][0]),pkg&&D.media.package,choice!==null&&series[choice][7]].filter(Boolean)
 $('#leadStack').replaceChildren(...Array.from(new Set(paths)).slice(0,3).map(path=>{
  const photo=new Image();photo.alt='';photo.src=productSrc(path);return photo
 }))
 $('#leadCount').hidden=!count
 $('#leadCount').textContent=String(count)
 $('#leadAction').textContent=count?T.t30:T.t13
}
function quickPosition(){
 quick.hidden=innerWidth>760||$('.hero').getBoundingClientRect().bottom>innerHeight*.45||$('#contact').getBoundingClientRect().top<innerHeight-35
}
let queued=false
function schedulePosition(){
 if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;quickPosition()})}
}
window.addEventListener('scroll',schedulePosition,{passive:true})
window.addEventListener('resize',schedulePosition)
new ResizeObserver(schedulePosition).observe(document.body)
quickPosition()
$('#pack').onclick=()=>{pkg=!pkg;summary()}
function choices(){
 const list=[]
 if(choice!==null)list.push(['Палитра «'+series[choice][1]+'»',()=>choice=null])
 if(pkg)list.push([T.t25+' · '+T.price,()=>pkg=false])
 for(const i of selected)list.push([items[i][2]+' · '+items[i][3],()=>selected.delete(i)])
 return list
}
function summary(){
 renderSaved()
 $('#pack').textContent=pkg?T.packed:T.pack
 $('#pack').setAttribute('aria-pressed',pkg)
 const list=choices()
 updateQuick(list.length+saved.size)
 $('#count').textContent=(list.length+saved.size)?'В заявке — '+(list.length+saved.size):T.summary
 $('#chosen').replaceChildren()
 $('.back a').textContent=choice===null?T.pick:T.change
 for(const [name,remove] of list){
  const b=document.createElement('button')
  b.type='button';b.textContent=name+' ×';b.setAttribute('aria-label','Убрать '+name)
  b.onclick=()=>{remove();summary();catalog();palettes()}
  $('#chosen').append(b)
 }
}
catalog();summary()
const reviewKeys=r=>['reviewA'+r.id,'reviewB'+r.id]
const reviewAlbums=D.reviews.map(r=>{
 const photos=reviewKeys(r).map(k=>D.media[k]).filter(Boolean)
 return series.push([r.name,'','','',r.text,'',photos,null,null,T.t37])-1
})
const quotes=D.reviews.map(r=>[esc(r.name),esc(r.text)])
let review=0
function quote(d){
 review=loop(review+d,quotes.length)
 const album=reviewAlbums[review],photos=series[album][6]
 const wall=$('#reviewPhotos')
 wall.hidden=!photos.length
 wall.replaceChildren()
 photos.forEach((path,j)=>{
  const button=document.createElement('button'),img=new Image()
  button.className='zoom'
  img.alt=D.reviews[review].name+', фото '+(j+1)
  img.loading='lazy';img.src=src(path)
  button.append(img)
  button.onclick=()=>show(album,j)
  wall.append(button)
 })
 $('.review .pager').hidden=quotes.length<2
 $('#reviewNum').textContent=String(review+1).padStart(2,'0')+' / '+String(quotes.length).padStart(2,'0')
 $('#quote').innerHTML=`<blockquote>«<span data-edit="reviews.${review}.text">${quotes[review][1]}</span>»</blockquote><span data-edit="reviews.${review}.name">${quotes[review][0]}</span>`
}
if(quotes.length)quote(0);arrows('.review',quote)
const form=$('form'),send=$('form .btn'),fields=form.elements
const clean=s=>s.trim().replace(/\s*[\r\n]+\s*/g,', ').replace(/\s+/g,' ')
const now=new Date()
fields.day.min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
form.onsubmit=async e=>{
 e.preventDefault()
 if(send.disabled||fields.website.value)return
 const name=clean(fields.name.value),phone=fields.phone.value.trim(),day=fields.day.value
 function error(message,input){$('#error').textContent=message;input.focus()}
 if(!/\p{L}.*\p{L}/u.test(name))return error('Введите имя',fields.name)
 if(!/^\+?[\d\s()\-]+$/.test(phone)||! /^[78]\d{10}$/.test(phone.replace(/\D/g,'')))return error('Укажите 11 цифр номера, начиная с +7 или 8',fields.phone)
 if(!fields.day.validity.valid)return error('Проверьте дату события',fields.day)
 if(!fields.guests.validity.valid)return error('Укажите число гостей от 1 до 9999',fields.guests)
 if(!fields.consent.checked)return error('Подтвердите согласие на обработку данных',fields.consent)
 if(draftView)return error('В предпросмотре отправка отключена',send)
 const details=['Макет greendecorperm',...choices().map(x=>x[0]),...Array.from(saved.values(),x=>x.title+' '+x.link),day&&'Дата '+day.split('-').reverse().join('.'),fields.guests.value&&'Гостей '+fields.guests.value,fields.venue.value&&'Площадка '+clean(fields.venue.value)].filter(Boolean).map(clean).join(', ')
 const body=JSON.stringify({name,phone,site:location.hostname,details,comment:clean(fields.comment.value),website:''})
 $('#error').textContent='';$('#success').textContent=''
 send.disabled=true;const label=send.innerHTML;send.textContent='Отправляем…'
 const pending=setTimeout(()=>{$('#success').textContent='Ждём подтверждения. Повторно отправлять заявку не нужно.'},9000)
 try{
  const res=await fetch(LEAD_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body,signal:AbortSignal.timeout(60000)})
  if(!res.ok||(await res.json()).ok!==true)throw Error()
  form.reset();saved.clear();venueButton();choice=null;pkg=false;selected.clear();palettes();catalog();summary()
  $('#success').textContent=T.thanks
  send.hidden=true
 }catch{
  $('#success').textContent=''
  $('#error').innerHTML='Нет подтверждения. Тест мог дойти до разработчика. Данные остались в форме. Для бронирования <a style="text-decoration:underline" href="'+$('.tel').href+'">позвоните в студию</a>.'
 }finally{clearTimeout(pending);send.disabled=false;send.innerHTML=label}
}
form.oninput=()=>{venueButton();if(!send.disabled){send.hidden=false;$('#success').textContent='';$('#error').textContent=''}}
