const $=s=>document.querySelector(s)
const header=$('.top')
function sticky(){header.classList.toggle('solid',scrollY>$('.hero').clientHeight-75)}
addEventListener('scroll',sticky,{passive:true})
addEventListener('resize',sticky)
sticky()
function swipe(el,move){
 let x,y
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 el.ontouchend=e=>{const t=e.changedTouches[0],d=x-t.clientX;if(Math.abs(d)>55&&Math.abs(t.clientY-y)<50)move(Math.sign(d))}
}

const projects=[[26,'Kuriany','Dom · Kuchnia'],[47,'Kraszewskiego','Mieszkanie · Łazienka'],[51,'Warszawa','Mieszkanie · Salon'],[43,'Bojary','Mieszkanie · Łazienka'],[25,'Kuriany','Dom · Sypialnia'],[55,'Gruntowa','Mieszkanie · Kuchnia'],[57,'Kuriany','Dom · Hol'],[53,'Kraszewskiego','Mieszkanie · Salon'],[39,'Gruntowa','Mieszkanie · Łazienka'],[37,'Bojary','Mieszkanie · Kuchnia']]
const dialog=$('dialog')
let selected
function show(i){
 selected=(i+projects.length)%projects.length
 const [img,title,desc]=projects[selected]
 $('dialog img').src=img+'.webp'
 $('dialog img').alt=desc
 $('dialog strong').textContent=title
 if(!dialog.open)dialog.showModal()
}
projects.forEach(([img,title,desc],i)=>{
 const btn=document.createElement('button')
 btn.className='slide'
 btn.innerHTML='<div class="slide__img"><img src="'+img+'.webp" alt="" draggable="false"><img class="slide__logo" src="1.webp" alt=""></div><h3>'+title+'</h3><p>'+desc+'</p>'
 btn.onclick=()=>{if(!window.wallDragged)show(i)}
 $('.track').append(btn)
})
$('.close').onclick=()=>dialog.close()
$('dialog div button').onclick=()=>show(selected-1)
$('dialog div button:last-child').onclick=()=>show(selected+1)
swipe(dialog,d=>show(selected+d))
document.onkeydown=e=>{

 const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
 if(step&&dialog.open)show(selected+step)

}
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}))
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))
document.querySelectorAll('.turn').forEach(el=>observer.observe(el))
$('form').onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.target)
 const body=['Dzień dobry, proszę o kontakt w sprawie konsultacji.',data.get('type'),data.get('city'),data.get('area')?data.get('area')+' m²':'',data.get('info'),data.get('person'),data.get('phone'),data.get('email')].filter(Boolean).join('\n')
 location.href='mailto:biuro@iconics.pl?subject=Konsultacja%20ICONICS&body='+encodeURIComponent(body)
}

const reviews=$('.reviews'), cards=[...reviews.querySelectorAll('article')]
const stage=$('.stage'), rail=$('.rail')
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
function smooth(x){
 x=clamp(x)
 return x*x*(3-2*x)
}
let target=0, position=0, frame=0, last=0
function renderReviews(time){
 const elapsed=Math.min(64,time-last)
 last=time
 position+=(target-position)*(1-Math.exp(-elapsed/92))
 if(Math.abs(position-target)<.00015)position=target
 const phone=innerWidth<=850
 const h=stage.clientHeight
 cards.forEach((card,i)=>{
  const right=i%2
  // Each card pauses in the reading area before the next one comes forward.
  const turn=phone?position*(cards.length-1)-i:position*(cards.length/2-.68)-(right ? .30:0)-(i>>1)-.01
  const exit=smooth((turn-.17)/.64)
  const enter=1-smooth((turn+.83)/.64)
  const depth=enter-exit
  const anchor=phone ? .105:(right ? .176:-.105)
  const y=h*(anchor+depth*(phone ? .50:.67))
  const z=-210*enter+95*exit
  const tilt=(right?-1:1)*depth
  card.style.transform='translate3d(0,calc(-50% + '+y+'px),'+z+'px) rotateX('+(-depth*11)+'deg) rotateZ('+tilt*4+'deg)'
  card.style.opacity=1-smooth((Math.abs(depth)-.29)/.58)
 })
 rail.style.setProperty('--pos',position*75+'%')
 frame=position===target?0:requestAnimationFrame(renderReviews)
}
function updateReviews(){
 // offsetTop zamiast getBoundingClientRect: sekcja jest obracana w 3D, a obrót zmienia jej prostokąt
 const top=reviews.offsetTop-scrollY,height=reviews.offsetHeight
 const span=height-stage.clientHeight
 if(span<=0)return
 target=clamp(-top/span)
 if(!frame){last=performance.now();frame=requestAnimationFrame(renderReviews)}
}
addEventListener('scroll',updateReviews,{passive:true})
addEventListener('resize',updateReviews)
updateReviews()

