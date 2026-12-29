function updateHeals(){
 document.querySelectorAll('.heal').forEach((b,i)=>{
  b.hidden=!!duel||team[i]!==2||solo&&lead!==i
  const cd=Math.ceil(P[i]?.heal||0),label=cd>0?'♥ '+cd:'♥ Heal'
  if(b.textContent!==label)b.textContent=label
  b.disabled=cd>0
 })
}
function launch(p,targets){
 let length=212
 for(const q of targets){
  const dx=q.x-p.x,dy=q.y-p.y,forward=dx*p.dx+dy*p.dy
  if(forward>0&&Math.abs(dx*p.dy-dy*p.dx)<40)length=Math.min(length,Math.max(55,forward))
 }
 p.jump={x:p.x,y:p.y,vx:p.dx*length,vy:p.dy*length,time:0}
 p.lift=0;effect('jump')
}
function fly(p,dt,arena){
 const j=p.jump,u=Math.min(1,(j.time+=dt)/.32)
 p.x=j.x+u*j.vx;p.y=j.y+u*j.vy;p.lift=240*u*(1-u)
 if(arena)place(p);else clamp(p)
 if(u<1)return
 p.jump=null;effect('smack')
 if(arena){
  const q=duel.players[1-p.i],d=dist(p,q)
  burst(p,106,'#ffce62')
  if(d<106)strike(q,d<=61?58:23)
 }else{
  ring(p,100,'#ffce62')
  for(const e of E){
   const d=dist(p,e)
   if(e.hp<=0||d>e.r+75)continue
   let direct=d<=e.r+22
   hit(e,(direct?82:31)+s.m[p.i]*14)
   if(direct){e.stun=.7;say('Direct pounce!',.85)}
  }
 }
}
function lion(armor){
 oval(0,17,24,17,armor)
 for(let i of [-1,1]){
  oval(16*i,27,11,7,'#efa237');oval(i*26,13,9,11,'#ffd36c')
  oval(i*26,9,10,7,armor)
  for(let k=-1;k<=1;k++)oval(i*26+k*4,21,1.3,3,'ivory')
 }
 for(let i=0;i<14;i++){
  let a=i*Math.PI/7
  oval(24*Math.cos(a),-9+25*Math.sin(a),10,11,i%2?'#ad401a':'#ce561a')
 }
 oval(0,-9,29,30,'#8a361b')
 for(let i of [-1,1]){oval(20*i,-26,9,9,'#fac051');oval(20*i,-26,5,5,'#863d26')}
 oval(0,-9,23,24,'#ffc452')
 for(let i of [-1,1]){
  oval(i*10,-9,4,5,'#382016');oval(i*9,-10,1.5,2,'white')
  poly('#6f3314',i*4,-12,i*18,-20,i*16,-15,i*6,-10)
  oval(i*6,2,9,7,'#fff2bd');poly('white',i*8,6,i*10,13,i*13,6)
 }
 poly('#45201a',-6,-3,6,-3,0,3)
 poly(armor,-18,-24,0,-28,18,-24,0,-19)
 poly('#ffed75',-4,-24,0,-30,4,-24,0,-18)
}
// Short filtered noise bursts and pitch sweeps, synthesized locally.
function effect(type){
 if(muted||!audio)return
 const [from,to,d,volume,noise]={
  hit:[1200,180,.11,.14,true],smack:[2300,80,.23,.29,true],
  jump:[380,2400,.26,.12,true],fire:[1700,340,.55,.15,true],
  storm:[430,50,.86,.4,true],heal:[440,1120,.45,.065,false],
  howl:[270,740,.58,.055,false]
 }[type]
 const now=audio.currentTime,g=audio.createGain(),filter=audio.createBiquadFilter()
 let src
 if(noise){
  src=audio.createBufferSource()
  src.buffer=audio.createBuffer(1,Math.ceil(d*audio.sampleRate),audio.sampleRate)
  let b=src.buffer.getChannelData(0)
  for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1
 }else src=audio.createOscillator()
 const freq=noise?filter.frequency:src.frequency
 freq.setValueAtTime(from,now);freq.exponentialRampToValueAtTime(to,now+d)
 g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(volume,now+.014);g.gain.exponentialRampToValueAtTime(.0001,now+d)
 src.connect(filter).connect(g).connect(audio.destination);src.start();src.stop(now+d)
}
let offlineStatus=''
function offlineLabel(){let e=$('#offline');if(e)e.textContent=offlineStatus}
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>{
  if(reg.active?.scriptURL===new URL('./sw.js',location.href).href)offlineStatus='Game cached for offline play'
  offlineLabel()
 }).catch(()=>{offlineStatus='Online play only';offlineLabel()})
}
