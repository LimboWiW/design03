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
 window.scrollTo({top:b.dataset.go==='home'?0:$('#'+b.dataset.go).getBoundingClientRect().top+scrollY,behavior:reduced.matches?'instant':'smooth'})
})
all('.addresses').forEach(el=>el.append($('#contacts').content.cloneNode(true)))
all('.contact').forEach(b=>b.onclick=()=>{toggle(false);talk.showModal()})
all('.copy').forEach(b=>b.onclick=async()=>{
 const txt=b.querySelector('strong')
 try{await navigator.clipboard.writeText('+79834221946');txt.textContent='Номер скопирован'}catch{txt.textContent='+7 983 422-19-46'}
 setTimeout(()=>txt.textContent='Скопировать номер',3500)
})
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}})
function show(id,ids){
 list=ids;selected=list.indexOf(id)
 large.src=id+'.webp';large.alt=names[id]
 $('#caption').textContent=names[id]
 if(!viewer.open)viewer.showModal()
 if(!reduced.matches)large.animate([{opacity:.25,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:280})
}
function step(n){show(list[(selected+n+list.length)%list.length],list)}
$('#back').onclick=()=>step(-1);$('#forward').onclick=()=>step(1)
document.onkeydown=e=>{
 if(e.key==='Escape')toggle(false)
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
 b.onclick=()=>{if(Date.now()-swipeTime<350)return;i===current?show(id,deck):rotate(i-current)}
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
$('#belt').innerHTML=Array(4).fill(['Лендинги','Сайты с каталогом','Баннеры','Афиши','Портфолио'].map(x=>'<span>'+x+'<img src="mark.svg" alt=""></span>').join('')).join('')
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{rootMargin:'60px'})
function gallery(filter){
 const ids=order.filter(i=>!filter||(filter===1?i<11||i>14:i>=11&&i<=14))
 $('#gallery').replaceChildren()
 document.querySelector("h2 sup").textContent=ids.length; ids.forEach(id=>{
 const b=poster(id,'piece reveal'+(id>=11&&id<=14?' wide':''))
 b.onclick=()=>show(id,ids);$('#gallery').append(b);observer.observe(b)
 })
 all('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',i===filter))
}
all('.filters button').forEach((b,i)=>b.onclick=()=>gallery(i));gallery(0)
all('#services h2,details,#about>*').forEach(el=>{el.classList.add('reveal');observer.observe(el)})

