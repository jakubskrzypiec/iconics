// Ruch 3D sekcji. Wszystko zależy od scrolla i kursora; hero nie ma żadnej animacji.
{
const all=s=>[...document.querySelectorAll(s)]
const ramp=(t,a,b)=>smooth((t-a)/(b-a))
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const hover=matchMedia('(hover:hover) and (pointer:fine)').matches
const phone=()=>innerWidth<=850

const stack=$('.stack'),stackIn=$('.stack__in'),gate=$('.gate'),doors=$('.doors'),tiles=all('.tile'),offer=$('.offer'),form=$('.form'),contact=$('.contact')

/* nawigacja */
const burger=$('.burger'),links=all('.links a[href^="#"]')
function menu(on){header.classList.toggle('open',on);burger.setAttribute('aria-expanded',on);document.body.style.overflow=on?'hidden':''}
burger.onclick=()=>menu(!header.classList.contains('open'))
header.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)})
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function current(){
 let on=-1
 links.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<innerHeight*.45)on=i})
 if($('#kontakt').getBoundingClientRect().top<innerHeight*.45)on=-1
 header.classList.toggle('night',reviews.getBoundingClientRect().top<36&&contact.getBoundingClientRect().top>36)
 links.forEach((a,i)=>i===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
}
addEventListener('scroll',current,{passive:true});current()

/* płynne wartości: każda dogania swój cel */
const now={}
function ease(key,goal,k){
 if(!(key in now))now[key]=goal
 now[key]+=(goal-now[key])*k
 if(Math.abs(goal-now[key])<.0003)now[key]=goal
 return now[key]
}
// 0, gdy góra elementu wchodzi od dołu ekranu; 1, gdy dojdzie do wysokości end
const entering=(el,end)=>clamp((innerHeight-el.getBoundingClientRect().top)/(innerHeight*(1-end)))

const mouse={x:0,y:0}
if(hover)addEventListener('pointermove',e=>{mouse.x=e.clientX/innerWidth-.5;mouse.y=e.clientY/innerHeight-.5},{passive:true})

/* zakrzywiona ściana */
const wall=$('.wall'),slides=all('.wall .slide'),N=slides.length
let spin=0,goal=0,drag=null,lastY=scrollY,hold=false,wallOn=false
window.wallDragged=false
new IntersectionObserver(e=>wallOn=e[0].isIntersecting).observe(wall)
function drawWall(){
 const w=slides[0].offsetWidth,R=innerWidth*(phone()?1.5:.98),step=(w+(phone()?16:24))/R
 slides.forEach((s,i)=>{
  let p=((i-spin)%N+N)%N; if(p>N/2)p-=N
  const a=p*step
  s.style.visibility=Math.abs(p)>N/2-.6||Math.abs(a)>.85?'hidden':'visible'
  s.style.transform='translate3d('+Math.sin(a)*R+'px,0,'+(R*(1-Math.cos(a))-60)+'px) rotateY('+-a+'rad)'
 })
 return step*R
}
wall.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,from:goal,id:e.pointerId};window.wallDragged=false})
addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const d=e.clientX-drag.x
 if(Math.abs(d)>6){window.wallDragged=true;wall.classList.add('drag')}
 goal=drag.from-d/(slides[0].offsetWidth+24)*1.15
})
const drop=()=>{if(!drag)return;drag=null;wall.classList.remove('drag');if(window.wallDragged)goal=Math.round(goal);setTimeout(()=>window.wallDragged=false)}
addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
wall.addEventListener('dragstart',e=>e.preventDefault())
wall.onmouseenter=()=>hold=true;wall.onmouseleave=()=>hold=false
all('[data-step]').forEach(b=>b.onclick=()=>goal=Math.round(goal)+ +b.dataset.step)
slides.forEach((s,i)=>s.addEventListener('focus',()=>{if(!s.matches(':focus-visible'))return;let d=((i-goal)%N+N)%N;if(d>N/2)d-=N;goal+=d}))

/* przechylanie kart oferty za kursorem */
if(hover&&!calm)tiles.forEach(t=>{
 t.onpointermove=e=>{const r=t.getBoundingClientRect();t.aim=[clamp((e.clientX-r.left)/r.width)-.5,clamp((e.clientY-r.top)/r.height)-.5];t.style.setProperty('--glow',1)}
 t.onpointerleave=()=>{t.aim=[0,0];t.style.setProperty('--glow',0)}
})

let before=performance.now()
function tick(time){
 const dt=Math.min(60,time-before);before=time
 const k=1-Math.exp(-dt/95),slow=1-Math.exp(-dt/220)
 const near=el=>{const r=el.getBoundingClientRect();return r.top<innerHeight*1.2&&r.bottom>-innerHeight*.2}

 if(near(stack)){
  const r=stack.getBoundingClientRect(),p=ease('stack',clamp((innerHeight-r.top)/(innerHeight+r.height)),k)
  stackIn.style.setProperty('--s',ramp(p,.12,.55))
  stackIn.style.setProperty('--ry',-20+p*30+ease('mx',mouse.x,slow)*12+'deg')
  stackIn.style.setProperty('--rx',7-p*11-ease('my',mouse.y,slow)*8+'deg')
 }

 const dy=scrollY-lastY;lastY=scrollY
 if(wallOn){
  if(!drag){goal+=clamp(dy/1200,-.14,.14);if(!hold&&!document.querySelector('.wall :focus-visible'))goal+=dt*.00019}
  spin+=(goal-spin)*(1-Math.exp(-dt/130));drawWall()
 }

 if(near(gate)){
  const travel=doors.offsetHeight-innerHeight
  const p=ease('gate',clamp(-gate.getBoundingClientRect().top/travel),k)
  const open=ramp(p,.06,.72),half=innerWidth/2
  doors.style.setProperty('--open',open*96+'deg');doors.style.setProperty('--open2',ramp(p,.1,.76)*96+'deg')
  doors.style.setProperty('--cap',ramp(p,.06,.36));doors.style.setProperty('--slide',ramp(p,0,.72))
  offer.style.setProperty('--dark',1-ramp(p,.2,.72))
  doors.style.setProperty('--push',ramp(p,.4,.9)*(half+60)+'px')
  doors.style.setProperty('--shade',open)
  doors.classList.toggle('open',open>.25);doors.classList.toggle('gone',p>.92)
  const flat=phone()
  tiles.forEach((t,i)=>{
   const a=.3+i*.08,q=1-ramp(p,a,a+.48),side=i-1
   t.style.setProperty('--tz',flat?-q*300:-q*900)
   t.style.setProperty('--ty',q*(flat?80:140))
   t.style.setProperty('--tx',flat?0:-side*q*180)
   t.style.setProperty('--r',(flat?q*14:side*q*-48)+'deg')
   const [x,y]=t.aim||[0,0],lx=ease('x'+i,x,k),ly=ease('y'+i,y,k)
   t.style.setProperty('--py',lx*15+'deg');t.style.setProperty('--px',-ly*11+'deg')
   t.style.setProperty('--lx',lx);t.style.setProperty('--ly',ly)
   t.style.setProperty('--mx',(lx+.5)*100+'%');t.style.setProperty('--my',(ly+.5)*100+'%')
  })
 }

 if(near(reviews)){
  const p=ease('rev',clamp((scrollY+innerHeight-reviews.offsetTop)/innerHeight),k)
  reviews.style.setProperty('--tilt',p<1?-(1-p)*24+'deg':'0deg')
  reviews.style.setProperty('--sc',.84+.16*p);reviews.style.setProperty('--rad',(1-p)*46+'px')
 }
 if(near(contact)){
  const p=ease('form',entering(contact,.12),k)
  form.style.setProperty('--fold',-(1-ramp(p,.25,1))*52+'deg')
  form.style.setProperty('--foldy',(phone()?0:-(1-ramp(p,.25,1))*16)+'deg')
 }
 requestAnimationFrame(tick)
}
drawWall()
if(calm){
 const still=()=>{spin=goal;drawWall()}
 all('[data-step]').forEach(b=>b.addEventListener('click',still));addEventListener('pointermove',()=>drag&&still());addEventListener('resize',still)
}else requestAnimationFrame(tick)
}
