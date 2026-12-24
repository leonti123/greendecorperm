;(()=>{
if(draftView){
 $('.masterLink').hidden=true
 if(draftView.editing)enableInline()
 return
}
function enableInline(){
 document.body.classList.add('editing')
 const ui=draftView
 let activeField=null
 const pathOf=node=>node.dataset.t?'texts.'+node.dataset.t:node.dataset.edit
 const targets='[data-t],[data-edit]'
 const packageLines=()=>T.includes.split('\n').filter(Boolean)
 all('.package li').forEach((li,i)=>li.dataset.edit='lines.'+i)
 $('.tel').dataset.edit='contacts.phone'
 $('#pack').dataset.t='pack'
 function sync(path,value){
  const [group,index,key]=path.split('.')
  if(group==='lines'){
   const lines=packageLines()
   lines[index]=value
   T.includes=lines.join('\n')
  }else if(key)D[group][index][key]=value
  else D[group][index]=value
  if(group==='series'){
   const slot={name:0,mood:2,lead:3,desc:4}[key]
   series[index][slot]=value
  }
  if(group==='reviews'){
   quotes[index][key==='name'?0:1]=esc(value)
   series[reviewAlbums[index]][key==='name'?0:4]=value
  }
  if(group==='story'&&key==='name'){
   series[storyIndex][0]=series[detailIndex][0]=value
   $('#studioScene img').alt=value
  }
  if(group==='items')items[index][{name:2,price:3,desc:4}[key]]=value
  if(group==='venues')series[nSeries+Number(index)][4]=value
  if(group==='cats')groups[Number(index)+1]=value
  if(path==='texts.all')groups[0]=value
  if(path==='contacts.phone')$('.tel').href='tel:+7'+value.replace(/\D/g,'').slice(-10)
  all(targets).filter(node=>pathOf(node)===path).forEach(node=>node.textContent=value)
 }
 function finish(cancel=false){
  if(!activeField)return
  const {node,old,path}=activeField
  activeField=null
  const value=node.innerText.trim().replace(/[\r\n]+/g,' ')
  node.removeAttribute('contenteditable')
  const invalid=!value||value.length>4000||path==='contacts.phone'&&!/^[78]\d{10}$/.test(value.replace(/\D/g,''))
  if(cancel||invalid||value===old){
   node.textContent=old
   if(invalid&&!cancel)ui.help('Вернули исходный текст. Проверьте '+(path==='contacts.phone'?'номер телефона.':'длину от 1 до 4000 символов.'),true)
   else ui.help('Нажмите на текст в пунктирной рамке.')
   return
  }
  sync(path,value)
  ui.changed()
 }
 ui.finish=finish
 document.addEventListener('click',e=>{
  const node=e.target.closest(targets)
  if(!node){
   if(e.target.closest('a,button[type=submit]'))e.preventDefault()
   return
  }
  e.stopImmediatePropagation()
  if(node===activeField?.node){if(node.closest('a'))e.preventDefault();return}
  e.preventDefault()
  finish()
  activeField={node,path:pathOf(node),old:node.textContent}
  node.setAttribute('contenteditable','plaintext-only')
  node.focus({preventScroll:true})
  const range=new Range();range.selectNodeContents(node)
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range)
  ui.help('Введите текст. Нажмите в другом месте для сохранения.')
 },true)
 document.addEventListener('focusout',e=>{if(e.target===activeField?.node)finish()},true)
 document.addEventListener('keydown',e=>{
  if(!activeField)return
  e.stopImmediatePropagation()
  if(!e.isComposing&&['Enter','Escape'].includes(e.key)){
   e.preventDefault();finish(e.key==='Escape')
  }
 },true)
 document.addEventListener('drop',e=>{if(activeField)e.preventDefault()})
}

const endpoint='https://script.google.com/macros/s/AKfycbz8HRlmioTLIMU8mvkgNwXOUnZxrzekSzDmYagfc39jxu5og30WD2E3jA7f4ye_laBx/exec'
const sections={items:'Товары и услуги',cats:'Категории',package:'Свадебный пакет',series:'Серии и палитры',venues:'Площадки',studio:'О студии',story:'Проект студии',reviews:'Отзывы',faq:'Вопросы и ответы',contacts:'Контакты и форма',home:'Обложка и меню',portfolio:'Тексты портфолио',buttons:'Кнопки и подписи',theme:'Цвета сайта',more:'Настройки'}
const names={items:'товар',cats:'категорию',series:'серию',venues:'площадку',reviews:'отзыв',faq:'вопрос'}
const labels={serviceAdd:'Кнопка добавления услуги',serviceRemove:'Кнопка удаления услуги',name:'Название *',price:'Цена с валютой и единицей *',desc:'Описание',palette:'Название палитры *',mood:'Вторая строка заголовка *',lead:'Текст на обложке *',credit:'Подпись и автор фото',vk:'Ссылка на группу ВК',albums:'Альбомы ВК',reviews:'Обсуждение с отзывами ВК',phone:'Телефон',ink:'Текст, кнопки и тёмные разделы',cream:'Основной фон',sand:'Фон портфолио и пакета',gold:'Акцент на тёмном фоне',paper:'Фон обложки',accent:'Подписи на обложке',title:'Название вкладки',description:'Описание для поиска',includes:'Состав пакета, каждый пункт с новой строки',t25:'Название пакета и условия',t26:'Заголовок',t27:'Примечание',t33:'О студии',t34:'История проекта',t19:'Как сравнить палитры',t20:'Вступление к портфолио',t29:'Текст над каталогом',t6:'Название студии',t14:'Город и регион',t15:'Первая строка заголовка',t40:'Заголовок формы',t41:'Студия и город',t49:'Согласие',thanks:'После отправки',t23:'Площадка в форме и портфолио'}
const groups={home:['t6','t14','t15','t16','t17','t7','t8','t9','t10','t11','t12','t13'],portfolio:['t18','t19','t20','t21','t22','t23','t24'],package:['t25','t26','price','includes','t27','pack','packed','t28','t29','t30'],studio:['t31','t32','t33','t34','t35','t36'],reviews:['t37','t38'],faq:['t39'],contacts:['t40','t41','t42','t43','t44','hint0','t45','hint1','t46','t47','hint2','t48','hint3','hint4','t49','t50','thanks'],more:['title','description']}
const media={package:'Свадебный пакет',portrait:'Портрет',detail:'Деталь проекта',faq:'Перед встречей',contact:'Фотография рядом с формой'}
groups.buttons=Object.keys(T).filter(k=>!k.startsWith('alt')&&!Object.values(groups).flat().includes(k))
const root=document.createElement('dialog')
root.id='masterUI';root.setAttribute('aria-label','Режим мастера');document.body.append(root)
const el=(tag,parent,cls='',str='')=>{let x=document.createElement(tag);x.className=cls;x.textContent=str;parent.append(x);return x}
const btn=(parent,str,fn,cls='')=>{let x=el('button',parent,cls,str);x.type='button';x.onclick=fn;return x}
const hint=(parent,str)=>el('p',parent,'hint',str)
const id=()=>crypto.randomUUID().replaceAll('-','')
let section='items',idx=-1,db,token='',data,images,busy=false,dirty=false,notice,scroll=0
const msg=(s,bad=false)=>{notice.textContent=s;notice.className=bad?'warn':''}
const errors={locked:'Слишком много попыток. Попробуйте через 15 минут.',bad_password:'Неверный пароль',auth:'Войдите снова. Черновик сохранён.',no_gh_token:'Публикация ещё не подключена.',conflict:'На сайте есть более свежие правки. Черновик сохранён. Обновите страницу и сверьте изменения.',bad_file:'Проверьте загруженные фото.',too_big:'Слишком много данных для одной страницы.',bad_data:'Проверьте поля и обновите страницу.',too_many_files:'За один раз можно опубликовать до 25 новых фото.'}
async function request(payload){
 if(!endpoint)throw Error('Подключение редактора ещё не завершено.')
 let r
 try{r=await (await fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),signal:AbortSignal.timeout(150000)})).json()}
 catch{throw Error('Нет ответа сервера. Проверьте соединение и обновите страницу перед повтором.')}
 if(!r.ok)throw Error(errors[r.err]||'Сервер не подтвердил операцию. Попробуйте позже.')
 return r
}
function storage(){
 return new Promise((ok,no)=>{
 const req=indexedDB.open('greenDecorPerm-editor',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('editor')
 req.onsuccess=()=>{db=req.result;ok()}
 req.onerror=()=>no(Error('Разрешите хранение данных в браузере'))
 })
}
function storeDraft(mode){
 return new Promise((ok,no)=>{
 const tx=db.transaction('editor','readwrite'),o=tx.objectStore('editor')
 const req=mode==='get'?o.get('draft'):mode==='clear'?o.delete('draft'):o.put({data,images},'draft')
 tx.oncomplete=()=>ok(req.result)
 tx.onabort=()=>no(Error('Не удалось записать черновик. Проверьте свободное место.'))
 })
}
function change(){
 dirty=true
 msg('Сохраняю черновик…')
 storeDraft().then(()=>{if(!busy&&dirty)msg('Черновик сохранён на этом устройстве')}).catch(e=>msg(e.message,true))
}
function login(){
 root.replaceChildren()
 const box=el('form',root,'login')
 box.innerHTML='<svg><use href="#flower"/></svg><h2>Режим мастера</h2>'
 hint(box,T.t6+' · Пермь')
 let pw=el('input',el('label',box,'','Пароль'))
 pw.type='password';pw.autocomplete='current-password';pw.required=true
 const line=el('div',box,'line'),submit=el('button',line,'primary','Войти')
 btn(line,'К сайту',close)
 notice=el('output',box)
 if(!endpoint){msg('Подключение редактора ещё не завершено.');submit.disabled=pw.disabled=true}
 else pw.focus()
 box.onsubmit=async e=>{
  e.preventDefault();if(busy)return
  busy=true;submit.disabled=true;msg('Проверяю…')
  try{
   token=(await request({a:'login',pw:pw.value})).token;pw.value=''
   if(!db)await storage()
   const draft=await storeDraft('get')
   data=draft?.data||structuredClone(D);images=draft?.images||{}
   for(const k of Object.keys(serviceLabels))data.texts[k]??=T[k]
   dirty=!!draft;idx=-1;section='items'
   render()
  }catch(e){msg(e.message,true)}
  finally{busy=false;submit.disabled=false}
 }
}
function close(){
 if(busy)return
 token='';images=data=null;delete window.greenPreview;root.close();root.replaceChildren()
 if(location.hash==='#master')history.replaceState(null,'',location.pathname+location.search)
}
root.oncancel=e=>{e.preventDefault();if(!busy){if(window.greenPreview)back();else close()}}
function open(){if(location.hash==='#master'&&!root.open){root.showModal();login()}else if(location.hash!=='#master'&&root.open)close()}
window.addEventListener('hashchange',open)
open()
function field(parent,obj,key,title,type='text'){
 const label=el('label',parent,'',title||labels[key]||T[key]||key)
 const x=el(type==='area'?'textarea':Array.isArray(type)?'select':'input',label)
 if(Array.isArray(type))type.forEach(([v,t])=>x.add(new Option(t,v)))
 else if(type==='area')x.rows=key==='includes'?6:4
 else x.type=type
 x.dataset.key=key;x.maxLength=4000;x.value=obj[key]??''
 x.oninput=()=>{obj[key]=x.value;change()}
 return x
}
function textFields(box,keys){
 for(let k of keys)field(box,data.texts,k,k.startsWith('hint')?'Подсказка · '+T[k]:null,['includes','t19','t20','t29','t33','t34','description','t49'].includes(k)||T[k].length>65?'area':'text')
}
function photo(parent,path){
 const img=el('img',parent,'thumb');img.src=images[path]||productSrc(path);img.alt=''
}
async function compress(file){
 const pic=await createImageBitmap(file)
 const canvas=document.createElement('canvas'),s=Math.min(1,1800/Math.max(pic.width,pic.height))
 canvas.width=Math.max(1,Math.round(pic.width*s));canvas.height=Math.max(1,Math.round(pic.height*s))
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(pic,0,0,canvas.width,canvas.height);pic.close()
 let uri=canvas.toDataURL('image/jpeg',.86)
 if(uri.length>2950000)uri=canvas.toDataURL('image/jpeg',.7)
 if(uri.length>2950000)throw Error()
 return uri
}
function trimPhotos(){
 const paths=new Set(photoPaths(data))
 for(const k of Object.keys(images))if(!paths.has(k))delete images[k]
}
function upload(box,label,fn,multiple=false){
 const x=el('input',el('label',box,'',label))
 x.type='file';x.accept='image/*';x.multiple=multiple
 x.onchange=async()=>{
  if(!x.files.length||busy)return
  const files=Array.from(x.files)
  if(files.length>25)return msg('Выберите до 25 снимков за один раз',true)
  const pos=root.scrollTop
  busy=true;root.querySelector('.desk').inert=true;root.querySelector('.toolbar').inert=true
  try{
   const next={}
   for(let f of files){msg('Подготовка фото '+(Object.keys(next).length+1)+' из '+files.length);next['img/u/'+id()+'.jpg']=await compress(f)}
   Object.assign(images,next);fn(Object.keys(next));trimPhotos();render(pos);change()
  }catch{render(pos);msg('Не удалось открыть снимок. Попробуйте JPG или PNG.',true)}
  finally{busy=false}
 }
}
function single(box,o,k,title){
 if(o[k])photo(box,o[k])
 upload(box,(o[k]?'Заменить · ':'Загрузить · ')+title,paths=>o[k]=paths[0])
}
function gallery(box,r){
 el('h3',box,'','Фотографии')
 hint(box,section==='series'?'Первый кадр идёт на обложку компьютера. Для телефона и сравнения палитр выберите кадры ниже.':'Стрелки меняют порядок фотографий.')
 const repaint=()=>{for(const k of ['mobile','sample'])if(section==='series'&&!r.photos.includes(r[k]))r[k]=r.photos[0]||''
 trimPhotos();render(root.scrollTop);change()}
 const grid=el('div',box,'shots')
 r.photos.forEach((path,j)=>{
  const card=el('div',grid,'shot');photo(card,path)
  for(const [text,step] of [['←',-1],['→',1]]){
   const b=btn(card,text,()=>{r.photos.splice(j+step,0,...r.photos.splice(j,1));repaint()})
   b.disabled=!r.photos[j+step];b.ariaLabel=step<0?'Переместить назад':'Переместить вперёд'
  }
  btn(card,'Убрать',()=>{r.photos.splice(j,1);repaint()},'danger')
  if(section==='series')for(const [k,text] of [['mobile','Телефон'],['sample','Палитра']])btn(card,(r[k]===path?'✓ ':'')+text,()=>{r[k]=path;repaint()},r[k]===path?'primary':'')
 })
 upload(box,'Добавить фотографии',paths=>{r.photos.push(...paths);if(section==='series'){r.mobile||=paths[0];r.sample||=paths[0]}},true)
}
function navigate(key,i=-1){section=key;idx=i;render()}
function add(){
 const row={id:id(),name:''}
 const initial={items:{price:'',desc:'',cat:data.cats[0].id,img:''},series:{palette:'',mood:'',lead:'',colors:['#fff8ed','#edccae','#d78273','#855644','#254431'],photos:[],sample:'',mobile:'',desc:'',credit:''},venues:{photos:[],desc:'',credit:''},reviews:{text:''},faq:{text:''}}
 data[section].unshift(Object.assign(row,initial[section]));navigate(section,0);change()
}
function editor(pane,rows){
 const r=rows[idx],box=el('div',pane,'card')
 const fixed=section==='story'
 if(!fixed){
  const line=el('div',box,'line')
  btn(line,'← К списку',()=>navigate(section))
  for(const [text,delta] of [['↑ Выше',-1],['↓ Ниже',1]]){
   const b=btn(line,text,()=>{rows.splice(idx+delta,0,...rows.splice(idx,1));navigate(section,idx+delta);change()})
   b.disabled=!rows[idx+delta]
  }
 }
 field(box,r,'name',({reviews:'Имя и дата *',faq:'Вопрос *'})[section])
 if(section==='items'){
  field(box,r,'cat','Категория',data.cats.map(c=>[c.id,c.name]))
  field(box,r,'price');field(box,r,'desc',null,'area');single(box,r,'img','Фото товара *')
 }
 if(section==='faq'||section==='reviews')field(box,r,'text',section==='faq'?'Ответ *':'Отзыв *','area')
 if(section==='reviews'){
  reviewKeys(r).forEach((key,j)=>{
   const panel=el('div',box,'shot')
   single(panel,data.media,key,'Фото к отзыву '+(j+1))
   if(data.media[key])btn(panel,'Убрать фото',()=>{
    delete data.media[key];trimPhotos();render(root.scrollTop);change()
   },'danger')
  })
 }
 if(section==='series'){
  for(let k of ['mood','lead','palette'])field(box,r,k,null,k==='lead'?'area':'text')
  const chips=el('div',box,'chips')
  r.colors.forEach((v,i)=>field(chips,r.colors,i,'Тон '+(i+1),'color'))
 }
 if(r.photos){
  field(box,r,'desc',section==='series'?'Описание палитры *':'Описание проекта','area')
  field(box,r,'credit')
  gallery(box,r)
 }
 if(!fixed){
  const line=el('div',box,'line')
  btn(line,'Готово',()=>navigate(section),'primary')
  btn(line,'Удалить',()=>{
   if(['series','cats'].includes(section)&&rows.length===1)return msg('Нужно оставить хотя бы одну запись.',true)
   if(section==='cats'&&data.items.some(x=>x.cat===r.id))return msg('Сначала перенесите товары в другую категорию.',true)
   if(!confirm('Удалить '+(r.name||'эту запись')+' из черновика?'))return
   if(section==='reviews')for(const key of reviewKeys(r))delete data.media[key]
   rows.splice(idx,1);trimPhotos();navigate(section);change()
  },'danger')
 }
}
function render(pos=0){
 root.replaceChildren()
 const bar=el('div',root,'toolbar')
 el('b',bar,'','Режим мастера')
 btn(bar,'Просмотр',()=>preview())
 btn(bar,'Опубликовать',publish,'primary')
 btn(bar,'Выйти',close)
 notice=el('output',bar)
 if(data.rev<D.rev)msg('Устаревший черновик. Сверьте его с сайтом и сбросьте в настройках.',true)
 else msg(dirty?'Черновик на этом устройстве · изменения ещё не опубликованы':'Версия '+data.rev+' · правки сохраняются в черновик')
 const desk=el('div',root,'desk'),rail=el('div',desk,'rail'),pane=el('div',desk)
 const select=el('select',pane,'tabs');select.ariaLabel='Раздел'
 for(let [k,v] of Object.entries(sections)){
  btn(rail,v,()=>navigate(k),section===k?'primary':'')
  select.add(new Option(v,k,section===k,section===k))
 }
 select.onchange=()=>navigate(select.value)
 const direct=btn(pane,'Править текст на сайте',()=>preview(true),'pageEdit')
 direct.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20l5-1 12-12-4-4L5 15zM14 6l4 4"/></svg>')
 el('h2',pane,'',sections[section])
 const rows=data[section]
 if(section==='story')idx=0
 if(Array.isArray(rows)){
  if(idx>=0)editor(pane,rows)
  else{
   if(section==='series')hint(pane,'Первая серия открывает сайт. Перемещайте серии кнопками «Выше» и «Ниже».')
   const line=el('div',pane,'line')
   btn(line,'+ Добавить '+names[section],add,'primary')
   el('span',line,'','Всего · '+rows.length)
   const list=el('div',pane)
   const show=(q='')=>{
    list.replaceChildren()
    rows.forEach((r,i)=>{
     if(!r.name.toLowerCase().includes(q.toLowerCase()))return
     const item=btn(list,'',()=>navigate(section,i),'row')
     const thumbnail=r.img||r.photos?.[0]||(section==='reviews'&&reviewKeys(r).map(k=>data.media[k]).find(Boolean))
     if(thumbnail)photo(item,thumbnail)
     const content=el('span',item,'',r.name||'Без названия')
     if(r.price||r.photos)el('small',content,'',r.price||'Фото · '+r.photos.length)
     el('b',item,'','›')
    })
   }
   if(rows.length>8){
    const search=el('input',line);search.placeholder='Поиск по названию';search.ariaLabel='Поиск';search.oninput=()=>show(search.value)
   }
   show()
  }
 }
 if(idx<0){
  const box=el('div',pane,'card')
  if(section==='home')btn(box,'Изменить фото и подпись обложки',()=>navigate('series',0))
  if(section==='contacts')for(const k in data.contacts)field(box,data.contacts,k)
  if(section==='theme')for(const k in data.theme)field(box,data.theme,k,null,'color')
  if(groups[section])textFields(box,groups[section])
  for(const k of ({package:['package'],studio:['portrait','detail'],faq:['faq'],contacts:['contact']})[section]||[]){
   single(box,data.media,k,media[k]);field(box,data.texts,'alt'+k,'Описание фотографии')
  }
  if(section==='more'){
   hint(box,'Черновик доступен в этом браузере. После публикации обновление сайта может занять несколько минут. За один раз можно добавить до 25 новых фото.')
   btn(box,'Сбросить черновик',async()=>{
    if(!confirm('Стереть неопубликованные изменения на этом устройстве?'))return
    await storeDraft('clear');location.reload()
   },'danger')
  }
  if(!box.childElementCount)box.remove()
 }
 root.scrollTop=pos
}
function validate(){
 const err=dataError(data)
 if(err)msg(err,true)
 return !err
}
function back(){
 window.greenPreview?.finish?.()
 delete window.greenPreview
 render(scroll)
}
function preview(editing=false,position=null){
 if(!validate())return
 if(!window.greenPreview)scroll=root.scrollTop
 const view=window.greenPreview={data:structuredClone(data),images,editing,
  help:msg,
  changed(){data=structuredClone(view.data);change()}
 }
 root.replaceChildren()
 const bar=el('div',root,'toolbar')
 btn(bar,'← Вернуться к правкам',back,'primary')
 const frame=el('iframe',root);frame.title='Предпросмотр сайта'
 const toggle=btn(bar,editing?'Просмотр':'Править текст',()=>{
  view.finish?.()
  preview(!editing,frame.contentWindow.scrollY)
 })
 toggle.disabled=true
 notice=el('output',bar)
 if(editing)msg('Нажмите на текст в пунктирной рамке.')
 const anchor=({items:'catalog',package:'prices',cats:'filters',story:'studio',venues:'projects',faq:'info',contacts:'contact',portfolio:'projects',reviews:'reviews',studio:'studio'})[section]||'top'
 frame.onload=()=>{
  const doc=frame.contentDocument
  if(!doc?.querySelector('#places'))return
  toggle.disabled=false
  doc.documentElement.style.scrollBehavior='auto'
  if(section==='venues'){
   const places=doc.querySelector('#places')
   if(!places.hidden){places.click();if(idx>=0){const s=doc.querySelector('#venueList');s.selectedIndex=idx;s.dispatchEvent(new Event('change'))}}
  }
  if(section==='reviews'&&idx>0)for(let i=0;i<idx;i++)doc.querySelector('.review .next').click()
  if(section==='series'&&idx>0)for(let i=0;i<idx;i++)doc.querySelector('.hero .next').click()
  if(section==='faq'&&idx>=0)doc.querySelectorAll('details')[idx].open=true
  if(position!==null)frame.contentWindow.scrollTo(0,position)
  else if(section==='items'&&idx>=0)doc.querySelectorAll('.serviceCard')[idx].scrollIntoView()
  else doc.getElementById(anchor).scrollIntoView()
 }
 frame.src='./?preview=1'
}
async function publish(){
 if(busy||!validate())return
 if(!dirty)return msg('Изменений для публикации нет')
 if(data.rev<D.rev)return msg(errors.conflict,true)
 trimPhotos()
 const files=Object.entries(images).map(([path,url])=>({path,b64:url.split(',')[1]}))
 if(files.length>25)return msg(errors.too_many_files,true)
 if(!confirm('Опубликовать изменения для всех посетителей сайта?'))return
 busy=true;root.querySelector('.desk').inert=true;root.querySelector('.toolbar').inert=true
 msg('Идёт публикация. Не закрывайте страницу…')
 try{
  const result=await request({a:'save',base:data.rev,token,data,files})
  data.rev=result.rev;dirty=false
  await storeDraft('clear')
  msg('Опубликована версия '+data.rev+'. Обновление сайта займёт несколько минут.')
 }catch(e){msg(e.message,true)}
 finally{busy=false;root.querySelector('.desk').inert=false;root.querySelector('.toolbar').inert=false}
}
})()
