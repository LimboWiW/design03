const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const names=['Реклама для вашего бизнеса','Все на концерт','Столик на двоих','Вас ищут. Найдут?','Покажите свои работы','Запись без звонка','Ваша витрина','Пора на старт','Громче слов','Лендинг, который заметят','Лендинг с характером','Бодро · Кофе с собой','Стебель · Доставка букетов','Волна · Школа плавания','Дубль · Студия звукозаписи','Тихая роскошь · Перламутр','Выше кольца · Баскетбол','На Байкал · Летние туры','После заката · Парфюмерия','Вишнёвый бум · Лимонад','Линия тела · Балет','Вот это пух · Груминг']
const deck=[3,0,1,6,9], order=[0,5,1,11,15,17,18,13,2,7,6,16,20,19,12,9,3,10,21,4,8,14]
let current=0,list=order,selected=0
const menu=$('#menu'),links=$('nav'),viewer=$('#viewer'),talk=$('#talk'),large=$('#large')
function toggle(on){links.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggle(!links.classList.contains('open'))
all('[data-go]').forEach(b=>b.onclick=()=>{
 toggle(false)
 const target=document.getElementById(b.dataset.go)
 target.tabIndex=-1
 target.focus({preventScroll:true})
 window.scrollTo({top:b.dataset.go==='home'?0:$('#'+b.dataset.go).getBoundingClientRect().top+scrollY,behavior:reduced.matches?'instant':'smooth'})
})
all('#talk .addresses').forEach(el=>el.append(...Array.from(all('footer .addresses > *'), item=>item.cloneNode(true))))
all('.contact').forEach(b=>b.onclick=()=>{toggle(false);talk.showModal()})
all('.copy').forEach(b=>b.onclick=async()=>{
 const txt=b.querySelector('strong')
 try{await navigator.clipboard.writeText('+79834221946');txt.textContent='Номер скопирован'}catch{txt.textContent='+7 983 422-19-46'}
 setTimeout(()=>txt.textContent='Скопировать номер',3500)
})
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}})
function show(id,ids){
 list=ids;selected=list.indexOf(id)
 large.src=id+'.webp';large.alt=$('#gallery [data-id="'+id+'"] img').alt
 $('#caption').textContent=names[id]
 if(!viewer.open)viewer.showModal()
 if(!reduced.matches)large.animate([{opacity:.25,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:280})
}
function step(n){show(list[(selected+n+list.length)%list.length],list)}
$('#back').onclick=()=>step(-1);$('#forward').onclick=()=>step(1)
document.onkeydown=e=>{
 if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 let n=e.key==='ArrowRight'?1:-1
 if(viewer.open)step(n);else if(!talk.open&&$('#deck').getBoundingClientRect().bottom>0)rotate(n)
 }}
function poster(id,cls){
 let b=document.createElement('button');b.className=cls;b.setAttribute('aria-label',names[id])
 b.innerHTML='<img '+(cls==='poster'?'':'loading="lazy" ')+'draggable="false" alt="" src="'+id+'.webp">'
 return b
}
let swipeTime=0
function swipe(el,fn){
 let start
 el.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true})
 el.addEventListener('touchend',e=>{if(!start)return;let t=e.changedTouches[0],x=t.clientX-start.clientX
 if(Math.abs(x)>35&&Math.abs(x)>Math.abs(t.clientY-start.clientY)){swipeTime=Date.now();fn(x<0?1:-1)}start=null},{passive:true})
}
deck.forEach((id,i)=>{
 let b=poster(id,'poster')
 b.onclick=()=>{if(Date.now()-swipeTime<350)return;if(i===current)show(id,deck);else{rotate(i-current);b.blur()}}
 $('#deck').append(b)
})
function rotate(n){
 current=(current+n+deck.length)%deck.length
 all('.poster').forEach((b,i)=>{
 let slot=[0,1,3,4,2][(i-current+deck.length)%deck.length]
 b.dataset.slot=slot;b.tabIndex=slot===0?0:-1;b.setAttribute('aria-hidden',slot!==0)
 })
 $('#count').textContent='0'+(current+1)+' / 05'
}
rotate(0);swipe($('#deck'),rotate);swipe(large,step)
$('#prev').onclick=()=>rotate(-1);$('#next').onclick=()=>rotate(1)
const observer=!('IntersectionObserver' in window)?{observe(){}}:new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{rootMargin:'60px'})
const tiles=all('#gallery .piece'),more=$('#more')
tiles.forEach(tile=>{
 const label=document.createElement('span')
 label.textContent=names[Number(tile.dataset.id)]
 tile.append(label)
})
function gallery(filter,expanded=false){
 const ids=order.filter(i=>!filter||(filter===1?i<11||i>14:i>=11&&i<=14))
 const limit=filter===1?6:8
 const visible=expanded?ids:ids.slice(0,limit)
 $('#work sup').textContent=ids.length
 tiles.forEach(tile=>{
  const id=Number(tile.dataset.id)
  tile.hidden=!visible.includes(id)
  tile.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();show(id,ids)}
  if(!tile.hidden){tile.classList.add('reveal');observer.observe(tile)}
 })
 more.hidden=ids.length<=limit
 more.textContent=expanded?'Свернуть подборку ↑':'Показать ещё '+(ids.length-limit)+' ↓'
 more.setAttribute('aria-expanded',expanded)
 more.onclick=()=>{
  gallery(filter,!expanded)
  const target=expanded?$('#work'):$('#gallery [data-id="'+ids[limit]+'"]')
  if(!expanded)target.focus({preventScroll:true})
  target.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
  if(expanded)all('.filters button')[filter].focus({preventScroll:true})
 }
 all('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',i===filter))
}
all('.filters button').forEach((b,i)=>b.onclick=()=>gallery(i));gallery(0)
all('.sample').forEach(b=>b.onclick=()=>show(Number(b.dataset.example),order))
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)})
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
all('#services h2,details,#about>*').forEach(el=>{el.classList.add('reveal');observer.observe(el)})

const reel=$('#reel'),video=$('#reel video'),play=$('.playback'),expand=$('.expand')
let visible=false,manualPause=reduced.matches||Boolean(navigator.connection?.saveData),requested=false
video.controls=false
$('.filmbar').hidden=false
function label(){play.textContent=video.paused?'Смотреть':'Пауза'}
function syncVideo(){
 if(document.hidden||viewer.open||talk.open||manualPause||!(visible||requested||document.fullscreenElement===reel||reel.classList.contains('enlarged')))video.pause()
 else video.play().catch(label)
}
function togglePlay(){manualPause=!video.paused;syncVideo()}
play.onclick=video.onclick=togglePlay
video.onplay=video.onpause=label
video.ontimeupdate=()=>$('.timeline div').style.transform='scaleX('+video.currentTime/12+')'
$('#watch').onclick=()=>{
 manualPause=false;requested=true;video.currentTime=0
 reel.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
 play.focus({preventScroll:true});syncVideo()
 setTimeout(()=>{requested=false;syncVideo()},1200)
}
function fullLabel(){expand.textContent=document.fullscreenElement===reel||reel.classList.contains('enlarged')?'Свернуть':'На весь экран'}
expand.onclick=async()=>{
 if(document.fullscreenElement===reel)await document.exitFullscreen()
 else if(reel.classList.contains('enlarged'))reel.classList.remove('enlarged')
 else if(!reel.requestFullscreen&&video.webkitEnterFullscreen)video.webkitEnterFullscreen()
 else try{await reel.requestFullscreen()}catch{reel.classList.add('enlarged')}
 fullLabel()
}
document.addEventListener('fullscreenchange',fullLabel)
document.addEventListener('keydown',event=>{if(event.key==='Escape'){reel.classList.remove('enlarged');fullLabel()}})
document.addEventListener('visibilitychange',syncVideo)
reduced.addEventListener('change',()=>{manualPause=reduced.matches;syncVideo()})
for(const modal of [viewer,talk])new MutationObserver(syncVideo).observe(modal,{attributes:true,attributeFilter:['open']})
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.58;syncVideo()},{threshold:[0,.58]}).observe(video)
else visible=true

