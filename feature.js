// Conceptual illustrations of the Windows interactions. No device access.
;(()=>{
const stage=document.querySelector('#stage'),get=s=>stage.querySelector(s)
const [left,right]=stage.querySelectorAll('svg')
const pale='#d6eaff',dim='#8aaacb',ink='#102641',gold='#ffc58f'
const names=['Menu navigation|菜单导航','Point & pinch|移动与捏合','Double-click|双击保护','Mouse takeover|鼠标接管','Tracking loss|跟踪丢失']
const captions=[
 [['Swipe down|下挥','In AirDemo, a downward swipe moves focus to the next item.|在 AirDemo 中，向下挥动，焦点移到下一项。'],['Pinch to select|捏合选择','Bring the thumb and index finger together to enter the highlighted item.|拇指与食指捏合，进入当前选中项。'],['Swipe left|左拨返回','A leftward gesture returns to the previous menu level.|手向左拨动，回到上一级菜单。']],
 [['Map motion|映射位置','The hand moves within the camera frame. Its position maps to a point on the desktop.|手在摄像头画面中移动，位置映射到桌面光标。'],['Pinch|捏合','The fingers close over the target. The ring illustrates the pinch feedback.|手指在目标位置捏合，光圈示意捏合反馈。'],['Select|完成选择','A single click selects the file. The hand can relax and move again.|单击选中文件，松开手指后可继续移动。']],
 [['First click|第一次点击','A first click starts a limited window for a second click.|第一次点击后，系统在有限的时间内等待第二次点击。'],['Focus changes|焦点改变','Another application takes focus before the next pinch.|下一次捏合前，另一个应用抢占了前台。'],['Cancel the pair|取消连击','The unexpected window change cancels the pending double-click.|检测到意外的窗口切换，系统取消待处理的双击，避免误操作。']],
 [['Gesture input|手势输入','The hand controls the pointer while the physical mouse is idle.|实体鼠标静止时，手势控制光标。'],['Mouse moves|鼠标移动','The physical mouse moves while the hand remains visible.|手仍在摄像头画面里，实体鼠标开始移动。'],['Hand yields|手势让位','The mouse now controls the pointer. Hand motion no longer moves it.|实体鼠标接管光标，手势不再改变它的位置。']],
 [['Tracking|跟踪中','The camera follows a hand across the frame.|摄像头持续跟踪手部位置。'],['Signal lost|跟踪中断','The hand disappears. The pointer stops instead of jumping to a new position.|手离开画面，光标停止移动，避免位置突变。'],['Release first|先松手','A hand returns already pinched. Release before starting a new click.|重新跟踪到手时手指仍捏合，先松开才能开始下一次点击。']]
]
const clamp=x=>Math.max(0,Math.min(1,x))
function ramp(t,a,b){let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const wrap=(s,opacity=1,transform='')=>'<g opacity="'+opacity+'" transform="'+transform+'">'+s+'</g>'
const ring=(x,y,r,c,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>'
const tip=(x,y)=>group(x,y,'<path d="M0 0L3 28L10 21L16 33L22 30L16 18L26 17Z" fill="white" stroke="#0f2945" stroke-width="2"/>')
function skeleton(x,y,pinch,fade){
 // Interpolate a stylized 21-landmark hand between open and pinch poses.
 const start=[[0,74],[-29,56],[-52,32],[-69,8],[-82,-15],[-29,-2],[-33,-39],[-35,-66],[-36,-92],[-3,-8],[-2,-50],[-1,-80],[0,-103],[22,-4],[27,-40],[31,-68],[34,-86],[43,7],[53,-19],[59,-38],[65,-54]]
 const end=[[0,74],[-30,51],[-49,23],[-57,-7],[-48,-38],[-29,-2],[-25,-40],[-36,-54],[-48,-38]]
 const pts=start.map(([a,b],i)=>i<9?[a+(end[i][0]-a)*pinch,b+(end[i][1]-b)*pinch]:[a,b])
 let s=''
 for(const chain of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]]){
  chain.slice(1).forEach((k,i)=>s+=line(...pts[chain[i]],...pts[k],k<=8?mint:'#79a9db',3))
 }
 pts.forEach(([a,b],i)=>s+=dot(a,b,4.3,i<=8?mint:pale))
 if(pinch>.6)s+=wrap(ring(-48,-38,16,mint),pinch)
 return group(x,y,wrap(s,fade,'scale(.86)'))
}
const icons=['M-14 -12H14V12H-14Z M-14 -4H14 M-5 -4V12','M-16 -11H-4L1 -6H16V13H-16Z','M-13 -13H13V13H-13Z M-12 9L-3 0L2 5L8 -1L13 5','M-10 -14L14 0L-10 14Z','M-13 -9H13 M-13 0H13 M-13 9H13']
const icon=(i,c)=>'<path d="'+icons[i]+'" stroke="'+c+'" fill="none" stroke-width="2.6" stroke-linejoin="round"/>'
function menu(t){
 const a=ramp(t,.1,.3),open=ramp(t,.49,.58)-ramp(t,.78,.9)
 const items=icons.map((v,i)=>{
  const theta=(i-a)*Math.PI*2/5,z=Math.cos(theta),s=.75+.32*z
  const lit=z>.9
  return [z,group(180+131*Math.sin(theta),105+47*z,wrap(box(-34,-34,68,68,lit?mint:'#315479',18)+icon(i,lit?ink:pale),.72+.28*z,'scale('+s+')'))]
 }).sort((a,b)=>a[0]-b[0])
 const track='<ellipse cx="180" cy="105" rx="131" ry="47" stroke="#6285a6" fill="none"/>'
 return wrap(track+items.map(v=>v[1]).join('')+label(180,224,a>.5?'Files|文件':'Workspace|工作区',mint,21),1-open)+wrap(box(68,36,224,175,'#183656',17)+label(180,73,'Files|文件',mint,22)+[0,1,2].map(i=>box(91,90+i*36,176,28,i?'#375778':'#50779c')+line(105,104+i*36,189-i*13,104+i*36,pale,3)).join(''),open)
}

let scene=0,t=reduced.matches ? 0.44:0,playing=false,last=0,raf=0
const tabs=names.map((s,i)=>{
 const b=document.createElement('button')
 b.onclick=()=>{scene=i;t=reduced.matches ? 0.45:0;setPlay(!reduced.matches)}
 get('.choices').append(b);return b
})
function draw(){
 const phase=Math.min(2,Math.floor(t*3)),a=ramp(t,.02,.31),b=ramp(t,.35,.57),c=ramp(t,.68,.94)
 const pinch=scene===0?ramp(t,.33,.49)-ramp(t,.58,.68):scene===1?b-c:scene===2?a-ramp(t,.32,.51)+c:scene===4?b-c:0
 const fade=scene===4?1-ramp(t,.31,.38)+ramp(t,.63,.7):1
 const x=scene===0?210-98*c:scene===2?174:135+62*a+26*c
 const y=scene===0?97+79*a-38*b:155-29*a+17*c
 const path=scene===0?(phase===0?line(76,65,76,156,mint,3)+line(76,156,65,144,mint,3)+line(76,156,87,144,mint,3):phase===2?line(228,88,307,88,mint,3)+line(228,88,240,76,mint,3)+line(228,88,240,100,mint,3):''):''
 left.innerHTML='<defs><pattern id="mesh" width="18" height="18" patternUnits="userSpaceOnUse">'+dot(9,9,1,'#375575')+'</pattern></defs>'+box(12,5,336,237,'url(#mesh)')+path+skeleton(x,y,pinch,fade)+(fade<.3?label(180,130,'Tracking lost|跟踪中断',gold,21):'')
 let out=box(16,16,328,213,'#345477',15)+box(18,18,324,209,'#102a47',14)+dot(39,36,4,mint)+dot(54,36,4,dim)+dot(69,36,4,dim)+line(18,53,342,53,'#345477',1)
 const selected=(scene===1&&t>.64)||(scene===2&&t>.28)
 out+=box(204,79,78,68,selected?mint:'#284968',12)+group(243,112,icon(1,selected?ink:pale))+label(243,172,'Files|文件',pale,18)
 let px=75+163*a,py=185-76*a
 if(scene===2){
  px=238;py=109
  out+=wrap(box(37,65,238,139,'#446785',12)+box(39,67,234,135,ink,11)+label(156,122,'Window B|窗口 B',pale,22)+label(156,160,phase===2?'2× Cancelled|已取消双击':'Focus changed|焦点已改变',gold,18),b)
 }
 if(scene===3){px-=138*b;py+=46*c;out+=label(101,92,b>.5?'Mouse|实体鼠标':'Gesture|手势',b>.5?gold:mint,20)}
 if(scene===4&&phase>0)out+=label(104,130,'Hold|暂停输入',gold,19)
 if(scene===1||scene===2&&phase===0)out+=ring(px,py,27-16*pinch,mint,2)
 right.innerHTML=scene===0?menu(t):out+tip(px,py)
 get('#seek').value=Math.round(t*1000)
 const text=captions[scene][phase]
 get('.explain strong').textContent=tr(text[0])
 get('.explain div').textContent=tr(text[1])
}
function tick(now){
 if(!playing)return
 t=Math.min(1,t+Math.max(0,Math.min(80,now-last))/8400);last=now
 if(t>=1){setPlay(false);return}
 draw();raf=requestAnimationFrame(tick)
}
function ui(){
 tabs.forEach((v,i)=>{v.textContent=tr(names[i]);v.setAttribute('aria-pressed',scene===i)})
 get('#inputTitle').textContent=tr('01   /   HAND LANDMARKS|01   /   手部关键点')
 get('#outputTitle').textContent=tr(scene?'02   /   DESKTOP|02   /   桌面响应':'02   /   MENU|02   /   菜单响应')
 get('#next').textContent=tr('Next →|下一项 →')
 get('#seek').setAttribute('aria-label',tr('Interaction progress|演示进度'))
 get('#play').textContent=tr(playing?'Ⅱ Pause|Ⅱ 暂停':t===1?'↻ Replay|↻ 重播':'▶ Play|▶ 播放')
 draw()
}
function setPlay(v){
 cancelAnimationFrame(raf);playing=v
 if(v){if(t===1)t=0;last=performance.now();raf=requestAnimationFrame(tick)}
 ui()
}
get('#play').onclick=()=>setPlay(!playing)
get('#seek').oninput=e=>{t=e.target.value/1000;setPlay(false)}
get('#next').onclick=()=>tabs[(scene+1)%tabs.length].click()
refresh.push(ui)
reduced.addEventListener('change',()=>setPlay(false))
setPlay(!reduced.matches)
})()



