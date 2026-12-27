;(()=>{
 const rail=document.querySelector('#rail'),hand=document.querySelector('#handnote button')
 const links=[...rail.querySelectorAll('a')]
 const sections=links.map(a=>document.querySelector(a.hash))
 const wide=matchMedia('(min-width:1280px) and (min-height:460px)')
 function track(){
  if(!wide.matches)return
  let current=0
  sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<Math.min(innerHeight*.18,110))current=i})
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=4
  links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 for(const event of ['scroll','resize','load'])addEventListener(event,track,{passive:true})
 new ResizeObserver(track).observe(document.body)
 track()
 for(const side of ['left','right']){
  const left=side==='left'
  let paths=''
  for(let j=0;j<21;j++){
   const d=j*3
   paths+='<path d="M-8 '+(105+d)+' C90 '+(15+d*2)+' 135 '+(305-d*2)+' 284 '+(95+d)+' M-10 '+(745+d)+' C98 '+(910-d*2)+' 180 '+(570+d*3)+' 310 '+(801-d)+'" vector-effect="non-scaling-stroke"/>'
  }
  document.body.insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="ribbon '+side+'" viewBox="0 0 300 900" preserveAspectRatio="none" fill="none" stroke="url(#ink'+side+')"><defs><linearGradient id="ink'+side+'"><stop stop-color="'+(left?'#5386cc':'#159999')+'" stop-opacity=".38"/><stop offset="1" stop-color="#5496cd" stop-opacity="0"/></linearGradient></defs>'+paths+'</svg>')
 }
 const svg=hand.querySelector('svg')
 const open=[[94,191],[65,168],[47,143],[30,117],[17,95],[63,108],[58,75],[55,52],[53,32],[89,102],[89,65],[89,39],[89,17],[113,109],[117,76],[120,54],[123,34],[135,122],[145,99],[151,81],[157,65]]
 const closed=[[94,191],[61,167],[42,141],[31,115],[33,90],[63,108],[65,79],[46,69],[33,90]]
 function paint(k){
  const pts=open.map(([x,y],i)=>closed[i]?[x+(closed[i][0]-x)*k,y+(closed[i][1]-y)*k]:[x,y])
  let s=''
  for(const chain of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]])
   chain.slice(1).forEach((n,i)=>s+=line(...pts[chain[i]],...pts[n],n<=8?'#257e92':'#7697c9',1.8))
  pts.forEach(([x,y],i)=>s+=dot(x,y,3.5,i<=8?'#147c89':'#3a68ac'))
  if(k>.9)s+=dot(33,90,17,'#16b4a931')+dot(33,90,6,'#12a59e')
  svg.innerHTML=s
 }
 let frame,closedPose=false
 function run(){
  cancelAnimationFrame(frame)
  if(reduced.matches){closedPose=!closedPose;paint(+closedPose);return}
  const start=performance.now()
  function tick(now){
   const t=Math.max(0,(now-start)/1550)
   paint((1-Math.cos(Math.PI*Math.min(1,t*2.6,(1-t)*2.6)))/2)
   if(t<1)frame=requestAnimationFrame(tick);else paint(0)
  }
  frame=requestAnimationFrame(tick)
 }
 hand.onclick=run
 paint(0)
 if(wide.matches&&!reduced.matches)run()
})()

