// All visualizations run locally. Only AirTouch uses recorded test output.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const tr=s=>s.split('|')[document.documentElement.lang==='zh'?1:0]||s.split('|')[0]
const blue='#2856ce',mint='#76eed5',orange='#ffb47d'
const line=(x,y,u,v,color='#8c9ebc',w=2)=>'<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>'
const dot=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>'
const box=(x,y,w,h,color,r=8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
const label=(x,y,s,c='#18365d',size=16)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" style="fill:'+c+';font-size:'+size+'px">'+tr(s)+'</text>'
const group=(x,y,body,active=false)=>'<g transform="translate('+x+' '+y+')"><g class="'+(active?'active':'')+'">'+body+'</g></g>'
const projects=[...document.querySelectorAll('.project')]
const refresh=[]
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){
  e.target.classList.add('enter')
  if(!reduced.matches)e.target.startDemo?.()
  observer.unobserve(e.target)
 }
}),{threshold:.18})
function panel(project,scope=false){
 const el=document.createElement('div')
 el.className='demo'+(scope?' scope':'')
 if(scope)project.querySelector('.lab > a[href="trace.svg"]').replaceWith(el)
 else project.append(el)
 el.innerHTML='<div class="bar"><div class="tabs"></div><button class="run"></button></div><svg aria-hidden="true" viewBox="0 0 520 '+(scope?245:165)+'"></svg><div class="details"></div>'
 observer.observe(el)
 return el
}
function controls(el,options,select){
 const tabs=el.querySelector('.tabs'),btn=el.querySelector('.run')
 const buttons=options.map((s,i)=>{
  const b=document.createElement('button')
  b.onclick=()=>select(i)
  tabs.append(b)
  return b
 })
 return (idx,playing)=>{
  buttons.forEach((b,i)=>{b.textContent=tr(options[i]);b.setAttribute('aria-pressed',i===idx)})
  btn.textContent=playing?tr('Ⅱ Pause|Ⅱ 暂停'):tr('▶ Play|▶ 播放')
 }
}
function air(){
 const el=panel(projects[0],true),svg=el.querySelector('svg')
 el.querySelector('.details').innerHTML='<div class="readout"></div><div class="controls"><input type="range" min="0" max="11" value="11"><time></time></div>'
 const range=el.querySelector('input')
 let scenario=0,index=11,timer
 const update=controls(el,['Downward|下划','Upward|上划','Hand swap|换手'],n=>{stop();scenario=n;index=11;if(reduced.matches)render();else start()})
 function render(){
  const rows=frames.slice(scenario*12,scenario*12+12)
  const [,i,x,y,id,state,count]=rows[index],color=id===1?mint:orange
  const coords=([a,b])=>[109+(x-320+a)*.72,scenario===1?219+(y-220+b)*.72:135+(y-220+b)*.72]
  let grid=''
  grid='<defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">'+dot(10,10,1,'#29425d')+'</pattern></defs>'+box(0,0,520,245,'url(#dots)')
  const edges=[0,1,2,3,0,5,6,7,5,9,10,11,9,13,14,15,13,17,18,19]
  const hand=edges.map((a,b)=>line(...coords(joints[a]),...coords(joints[b+1]),color,2.3)).join('')+line(...coords(joints[0]),...coords(joints[17]),color)+joints.map(p=>dot(...coords(p),3.3,color)).join('')
  const pos=r=>[242+22*r[1],117+(r[3]-220)*.54]
  const graph=rows.map((r,j)=>{
   const c=j>index?'#42607d':r[4]===2?orange:mint
   return (j&&rows[j-1][4]===r[4]?line(...pos(rows[j-1]),...pos(r),c,2.5):'')+dot(...pos(r),j===index?6:3,c)
  }).join('')
  svg.innerHTML=grid+line(203,20,203,225,'#35516d',1)+hand+label(106,241,'ID 0'+id,color,15)+label(366,28,'Wrist position ↓|手腕纵向位置 ↓','#bbcee4',17)+line(242,117,485,117,'#395777',1)+line(pos(rows[i])[0],44,pos(rows[i])[0],204,'#62839c',1)+graph+label(242,226,'0','#bbcee4')+label(475,226,'440 ms','#bbcee4')
  range.value=i;range.setAttribute('aria-label',tr('Replay frame|回放帧'))
  el.querySelector('time').textContent=i*40+' ms'
  el.querySelector('.readout').textContent=state+'  ·  '+tr('Events|触发次数')+' '+count
  update(scenario,!!timer)
 }
 function stop(){clearInterval(timer);timer=null}
 function start(){
  stop()
  if(index===11)index=0
  timer=setInterval(()=>{index++;if(index===11)stop();render()},220)
  render()
 }
 range.oninput=()=>{stop();index=+range.value;render()}
 el.querySelector('.run').onclick=()=>{if(timer){stop();render()}else start()}
 el.startDemo=()=>{if(!timer&&index===11)start()}
 refresh.push(render);render()
}
air()

const diagrams=[
 {
  tabs:['Card data|卡片数据','Rulings|规则裁定','Simulation|对局模拟'],
  notes:['Look up a card by name or ID to get its exact text.|按名称或编号查找卡片，读取完整卡文。','Follow a ruling back to its source and check the conditions reported there.|追溯裁定来源，核对原文中的发动条件与场面。','Test a move in the local engine. The result describes that simulated position only.|在本地引擎中测试操作。模拟结果只对应当前局面。'],
  draw(i){
   let paths='',nodes=''
   ;['Card database|卡片库','Ruling sources|裁定来源','Duel engine|对局引擎'].forEach((s,j)=>{
    const y=31+52*j,lit=i===j
    paths+='<path d="M115 83 H201 C264 83 236 '+y+' 327 '+y+'" stroke="'+(lit?blue:'#bfcee5')+'" stroke-width="'+(lit?3:1.5)+'" fill="none"/>'
    nodes+=group(325,y,box(0,-21,185,42,lit?blue:'white')+label(92,6,s,lit?'white':'#345276',18),lit)
   })
   return paths+nodes+box(8,57,125,52,'#142e54')+label(71,89,'AI Agent|智能体','white',19)+dot(201,83,7,blue)
  }
 },
 {
  tabs:['Sign in|登录','Unlock|解锁','Handoff|交接'],
  notes:['The login script waits up to 1.85 s for the cover to be ready.|登录脚本等待遮罩窗口就绪，等待上限为 1.85 秒。','Windows reports an unlock. The player draws its first frame behind the cover.|Windows 发出解锁通知，播放器在遮罩后绘制首帧。','ContentRendered signals the cover to step aside so playback is visible.|播放器发出 ContentRendered 信号，遮罩退出，影片可见。'],
  draw(i){
   let s=box(20,10,225,134,'#172e50')+box(28,18,209,118,'#264c85')
   if(i===2)s+=group(133,77,dot(0,0,36,'#4379cf')+'<path d="M-8 -16 L17 0 L-8 16Z" fill="white"/>',true)
   else s+=box(28,18,209,118,'#0a172c')+label(132,83,i?'Rendering…|绘制中…':'Cover|遮罩','white',19)
   s+=line(132,144,132,156,'#172e50',6)+line(92,156,172,156,'#172e50',5)
   return s+['Gate ready|遮罩就绪','SessionUnlock|会话解锁','ContentRendered|内容渲染完成'].map((v,j)=>group(284,32+51*j,dot(0,0,7,j<=i?blue:'#b4c6e1')+label(115,6,v,j===i?blue:'#465b79',18),j===i)).join('')
  }
 },
 {
  tabs:['Text|文本','Image|图像','Restore|恢复'],
  notes:['The local language model occupies the GPU.|本地语言模型使用显卡处理文本。','The text server stops before ComfyUI runs the image job.|文本服务停止后，ComfyUI 开始执行生图任务。','ComfyUI exits and the local text server starts again.|ComfyUI 退出，本地文本服务重新启动。'],
  draw(i){
   const c=i===1?'#087c77':blue
   let s=box(183,9,154,146,'#172e50',16)
   for(let j=0;j<7;j++)s+=line(173,29+j*18,182,29+j*18,'#6381a7',4)+line(338,29+j*18,347,29+j*18,'#6381a7',4)
   return s+group(260,82,box(-62,-58,124,116,c)+label(0,0,'GPU','white',28)+label(0,30,i===1?'Image|图像':'Text|文本','white',17),true)+['llama-server','ComfyUI'].map((v,j)=>{
    const on=(i===1)===(j===1)
    return group(j?441:79,82,box(-75,-40,150,80,'white')+label(0,-4,v,'#17335a',19)+label(0,23,on?'● Running|● 运行中':'○ Offline|○ 已停止',on?c:'#526381'))
   }).join('')
  }
 },
 {
  tabs:['Detect|发现','Launch|启动','Focus|唤回'],
  notes:['The scanner lists local clients. Only saved entries appear in the launcher.|扫描列出本地客户端，只有保存后才会加入启动器。','Launching a saved client starts a process in its own window.|启动已保存的客户端，它会在独立窗口中运行。','Bring an existing client window to the foreground without opening another copy.|将已有窗口唤回前台，无需重复打开。'],
  draw(i){
   const win=(x,y,s,hot)=>group(x,y,box(0,0,218,113,hot?blue:'#859bbb')+box(2,27,214,84,'white',5)+dot(14,14,4,'white')+label(109,20,s,'white',16)+[0,1,2].map(j=>box(17,43+j*21,158-j*25,8,'#dce6f5')).join(''),hot)
   const a=win(i===2?215:176,i===2?41:8,'AI Client|客户端',i===2),b=win(282,41,'Desktop|桌面',false)
   return box(8,23,150,118,'#172e50')+label(83,60,'Launcher|启动器','white',19)+label(83,104,['.exe / .lnk','● Running|● 运行中','↑ Focus|↑ 前台'][i],mint,17)+(i===0?win(244,24,'Candidates|候选应用',true):i===1?a+b:b+a)
  }
 }
]
diagrams.forEach((d,j)=>{
 const el=panel(projects[j+1])
 el.querySelector('.details').innerHTML='<p class="note"></p><small></small>'
 let idx=0,timer
 const update=controls(el,d.tabs,i=>{stop();idx=i;render()})
 function render(){
  el.querySelector('svg').innerHTML=d.draw(idx)
  el.querySelector('.note').textContent=tr(d.notes[idx])
  el.querySelector('small').textContent=tr('SCHEMATIC|流程示意')+'   /   0'+(idx+1)
  update(idx,!!timer)
 }
 function stop(){clearInterval(timer);timer=null}
 function play(){
  if(timer)stop()
  else{
   if(idx===2)idx=0
   timer=setInterval(()=>{if(++idx===2)stop();render()},2000)
  }
  render()
 }
 el.querySelector('.run').onclick=play
 refresh.push(render);render()
})
new MutationObserver(()=>refresh.forEach(f=>f())).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})



