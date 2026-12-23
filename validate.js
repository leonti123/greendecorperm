function photoPaths(d){
 return Object.values(d.media).concat(d.items.map(x=>x.img),...d.series.concat(d.venues,d.story).map(x=>x.photos))
}
function dataError(d){
 const hex=v=>/^#[a-f0-9]{6}$/i.test(v)
 const text=v=>typeof v==='string'&&v.length<=4000
 const flat=o=>o&&Object.keys(o).every(k=>/^[a-z][a-z0-9]*$/i.test(k)&&k!=='constructor'&&text(o[k]))
 if(!d||d.v!==1||![d.texts,d.contacts,d.media,d.theme].every(flat))return 'Проверьте длину текстов (до 4000 символов)'
 const c=d.contacts
 if(!/^[78]\d{10}$/.test(c.phone.replace(/\D/g,'')))return 'Проверьте телефон в контактах'
 if(![c.vk,c.albums,c.reviews].every(url=>/^https:\/\/(www\.)?vk\.(ru|com)\/[^\s]+$/i.test(url)))return 'Проверьте ссылки ВК в контактах'
 if(!Object.values(d.theme).every(hex))return 'Проверьте цвета сайта'
 if(!d.series.length||!d.cats.length||d.story.length!==1)return 'Оставьте хотя бы одну серию и одну категорию'
 const lists={items:['Товары','name','price','img'],series:['Серии','name','palette','mood','lead','desc'],venues:['Площадки','name'],cats:['Категории','name'],story:['История','name'],reviews:['Отзывы','name','text'],faq:['Вопросы','name','text']}
 for(const key in lists){
  const [title,...fields]=lists[key],rows=d[key],ids=new Set()
  if(!Array.isArray(rows)||rows.length>1000)return title+' · максимум 1000 записей'
  for(let i=0;i<rows.length;i++){
   const r=rows[i], label=title+' №'+(i+1)+' · '
   if(!/^[a-z0-9_-]{1,48}$/i.test(r.id)||ids.has(r.id)||!Object.values(r).every(v=>text(v)||Array.isArray(v)&&v.every(text)))return label+'проверьте данные'
   ids.add(r.id)
   if(fields.some(k=>!text(r[k])||!r[k].trim()))return label+'заполните обязательные поля'
   if(key==='items'&&!d.cats.some(x=>x.id===r.cat))return label+'выберите категорию'
   if(['series','venues','story'].includes(key)&&(!Array.isArray(r.photos)||!r.photos.length))return label+'добавьте фото'
   if(key==='series'&&(!r.photos.includes(r.mobile)||!r.photos.includes(r.sample)||r.colors.length!==5||!r.colors.every(hex)))return label+'проверьте фото и цвета'
  }
 }
 if(!photoPaths(d).every(p=>/^(i\/[0-9-]+\.webp|img\/u\/[a-f0-9]{32}\.jpg)$/.test(p)))return 'Проверьте фотографии'
 return ''
}
