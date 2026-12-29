// Duels use the same pointer controls, but have no campaign state or storage.
const kits=[
 ['Claw','Smash','Guard','Smash pushes foes away. Guard blocks hits for two seconds.'],
 ['Bite','Howl','Dash','Howl stuns. Dash toward your rival to strike or away to dodge.'],
 ['Tusk','Charge','Guard','Charge through your rival. Guard blocks hits for two seconds.'],
 ['Fang','Web','Venom','Web slows your rival. Venom poisons a marked spot.'],
 ['Branch','Roots','Bloom','Roots pin your rival in place. Bloom restores health.'],
 ['Slash','Bones','Guard','Bones strike from afar. Guard blocks hits for two seconds.'],
 ['Fist','Quake','Storm','Quake knocks rivals back. Storm calls down lightning.'],
 ['Fire','Vanish','Storm','Breathe fire, vanish for three seconds or call down lightning.']
]
kits.push(['Smack','Pounce','Heal','Aim with your stick. A direct landing deals extra damage. Heal restores 45 health.'])
let hero=0,boss=5,side=0
const fighterName=id=>id===8?'Leo':id<2?beasts[id]:levels[id-2][2]
function pickDuel(){
 state='pick';cv.hidden=true
 const pick=(id,index,isHero)=>btn(fighterName(id)+(isHero?id===8?' · Lion':(id?' · Wolf':' · Bear'):''),(isHero?'hero':'boss')+'='+index+';pickDuel()','pick '+((isHero?hero:boss)===index?'chosen':''))
 const group=(isHero)=>{let id=isHero?hero:boss+2
 return '<div><b class="side '+(isHero?'hero':'')+'">'+((isHero?side:1-side)?'RIGHT':'LEFT')+' · '+(isHero?'HERO':'BOSS')+'</b><div class="'+(isHero?'':'bosses')+'">'+Array.from({length:isHero?3:6},(_,i)=>pick(isHero?(i===2?8:i):i+2,isHero&&i===2?8:i,isHero)).join('')+'</div><p><b>'+kits[id].slice(0,3).join(' · ')+'</b></p><div class=note>'+kits[id][3]+'</div></div>'}
 show('<div class=duel><h2>Boss Duel</h2><div class=row>'+group(!side)+group(!!side)+'</div>'+btn('⇄ Swap sides','side=1-side;pickDuel()','versus')+'<p class=note>Hold your first attack. Tap powers when ready. Last one standing wins.</p>'+btn('Start duel','beginDuel()','gold')+btn('Back to title','showTitle()','link')+'</div>')
}
function setPads(){
 updateHeals();pad.className=solo?'single':''
 document.querySelectorAll('.key').forEach((el,n)=>{
 let i=n>>2,j=n%4;el.hidden=solo&&lead!==i;if(!j)return
 let p=duel?.players[i],cd=p?.cd[j]||0
 let label=p?kits[p.id][j-1]:(moves[team[i]][j-1]||'★')
 if(j>1&&cd>0)label+=' '+Math.ceil(cd)
 if(el.textContent!=label)el.textContent=label
 el.classList.toggle('wait',j>1&&cd>0)
 })
}
function beginDuel(){
 const players=[0,1].map(i=>{
 let id=i==side?hero:boss+2,max=[275,230,275,225,285,260,270,240,245][id]
 return {id,i,x:i?830:270,y:329,dx:i?-1:1,dy:0,hp:max,max,speed:[185,245,193,215,153,196,166,177,210][id],cd:[0,0,0,0],shield:0,hide:0,slow:0,stun:0,root:0,flash:0}
 })
 duel={players,marks:[],rings:[],count:3,clock:90};setPads();play()
}
function duelPause(){
 state='pause';show('<h2>Duel paused</h2>'+duel.players.map(p=>'<p><b>'+fighterName(p.id)+'</b> · '+kits[p.id][3]+'</p>').join('')+btn('Resume','play()','gold')+soundButton()+btn('Change fighters','pickDuel()')+btn('Title screen','showTitle()'))
}
function burst(p,r,color){duel.rings.push({x:p.x,y:p.y,r,color,time:.32})}
function strike(p,dmg){
 if(p.shield>0){burst(p,55,'white');return false}
 p.hp=Math.max(0,p.hp-dmg);p.flash=.14;tone(125,.09);return true
}
function place(p){p.x=limit(p.x,62,1038);p.y=limit(p.y,147,470)}
function duelAction(i,j){
 if(state!='play'||duel.count>0)return
 const p=duel.players[i],q=duel.players[1-i],id=p.id
 if(j>3||p.jump||p.stun>0||p.cd[j]>0||!p.hp)return
 const d=dist(p,q)||1,dx=(q.x-p.x)/d,dy=(q.y-p.y)/d
 let move=kits[id][j-1]
 const mark=(x,y,r,time,power,col)=>duel.marks.push({x,y,r,time,full:time,power,col,target:q})
 const knock=n=>{q.x+=dx*n;q.y+=dy*n;place(q)}
 if(j==1){
  const range=[103,92,108,98,141,118,119,240,106][id]
  p.cd[1]=[.51,.36,.52,.39,.63,.52,.58,.71,.48][id]
  if(id==7){effect('fire');for(let k=1;k<=5;k++)mark(p.x+dx*k*46,p.y+dy*k*46,32+k*3,.26,20,'#ff793d')}
  else{burst(p,range,colors[i]);if(d<=range&&id===8)effect("smack");if(d<=range)strike(q,[22,15,21,15,24,21,23,0,20][id])}
  return
 }
 p.cd[j]=j==2?5:8;tone(j==2?460:670)
 switch(move){
 case 'Pounce':if(p.root>0){p.cd[j]=0;return}launch(p,[q]);break
 case 'Heal':if(p.hp===p.max){p.cd[j]=0;return}p.hp=Math.min(p.max,p.hp+45);p.cd[j]=12;effect('heal');burst(p,100,'#65ffae');break
 case 'Guard':p.shield=2;break
 case 'Vanish':p.hide=3;break
 case 'Bloom':p.hp=Math.min(p.max,p.hp+37);burst(p,125,'#97ffa5');break
 case 'Dash':case 'Charge':{
  if(p.root>0){p.cd[j]=0;return}
  let vx=p.walk?p.dx:dx,vy=p.walk?p.dy:dy,k=limit((q.x-p.x)*vx+(q.y-p.y)*vy,0,190)
  if(Math.hypot(p.x+vx*k-q.x,p.y+vy*k-q.y)<74)strike(q,id==1?26:42)
  burst(p,90,colors[i]);p.x+=vx*190;p.y+=vy*190;place(p);p.shield=.45;break}
 case 'Storm':effect('storm');for(let k=-1;k<=1;k++)mark(q.x+k*135,q.y,86,.78,44,'#93eaff');break
 case 'Venom':mark(q.x,q.y,135,.7,42,'#a4f26d');break
 case 'Bones':mark(q.x,q.y,83,.49,32,'#fff6df');break
 default:{
  let [r,h]=({Smash:[167,41],Howl:[205,23],Web:[310,19],Roots:[245,21],Quake:[190,39]})[move]
  burst(p,r,colors[i]);if(d>r||!strike(q,h))break
  if(move=='Howl')q.stun=.95
  else if(move=='Web')q.slow=2.6
  else if(move=='Roots')q.root=1.35
  else knock(102)
 }}
}
function duelFrame(dt){
 let a=duel
 a.count-=dt
 if(a.count<=0){
  a.clock=Math.max(0,a.clock-dt)
  for(let p of a.players){
   for(let k of ['flash','shield','slow','stun','root','hide'])p[k]-=dt
   for(let j=1;j<=3;j++)p.cd[j]-=dt
   if(p.jump){fly(p,dt,true);continue}
   let i=p.i,inputs=Object.values(touch).filter(v=>v.i===i),stick=inputs.find(v=>!v.j)
   let [l,r,u,d,f]=i?['arrowleft','arrowright','arrowup','arrowdown','k']:['a','d','w','s','f']
   let x=stick?.x||(+!!keys[r]-!!keys[l]),y=stick?.y||(+!!keys[d]-!!keys[u]),len=Math.hypot(x,y)
   p.walk=len>.08&&p.stun<=0&&p.root<=0
   if(p.walk){p.dx=x/len;p.dy=y/len;let v=p.speed*dt*Math.min(len,1)*(p.slow>0?.38:1);p.x+=p.dx*v;p.y+=p.dy*v;place(p)}
  }
  const [p,q]=a.players,d=dist(p,q)
  if(d<74&&!p.jump&&!q.jump){let nx=d?(q.x-p.x)/d:1,ny=d?(q.y-p.y)/d:0
   for(let f of a.players){let n=(74-d)*(f.i?1:-1)/2;f.x+=nx*n;f.y+=ny*n;place(f)}}
  for(let i=0;i<2;i++)if(keys[i?'k':'f']||Object.values(touch).some(v=>v.i==i&&v.j==1))duelAction(i,1)
  const landed=new Set()
  a.marks=a.marks.filter(h=>{
   if((h.time-=dt)>0)return true
   burst(h,h.r,h.col)
   if(!landed.has(h.target)&&dist(h,h.target)<=h.r){strike(h.target,h.power);landed.add(h.target)}
   return false
  })
  a.rings=a.rings.filter(r=>(r.time-=dt)>0)
 }
 setPads();drawDuel(a)
 if(!a.clock||a.players.some(p=>!p.hp)){
  state='result';let [l,r]=a.players,score=l.hp*r.max-r.hp*l.max
  tone(880,.5)
  show('<h2>'+(score?fighterName((score>0?l:r).id)+' wins!':'Draw!')+'</h2>'+(a.clock?'':'Time up · Highest health percentage wins')+'<p>'+a.players.map(p=>fighterName(p.id)+' · '+Math.ceil(100*p.hp/p.max)+'%').join(' &nbsp; / &nbsp; ')+'</p>'+btn('Rematch','beginDuel()','gold')+btn('Swap sides','side=1-side;beginDuel()')+btn('Change fighters','pickDuel()')+btn('Title screen','showTitle()'))
 }
}
function drawDuel(a){
 box(0,0,W,H,'#12333a');if(bg.naturalWidth)c.drawImage(bg,0,0,W,H)
 box(0,0,W,H,['#532a131f','#802a7040','#19484040','#19173144','#2b459044','#68142744'][boss])
 for(let h of a.marks){
  oval(h.x,h.y,h.r,h.r,h.col+'55');oval(h.x,h.y,h.r*(1-h.time/h.full),h.r*(1-h.time/h.full),h.col,true)
  txt(h.power==44?'ϟ':h.power==20?'♦':'!',h.x,h.y+9,30,h.col)
 }
 for(let p of a.players){
  let id=p.id
  c.save();c.translate(p.x,p.y)
  if(p.hide>0){for(let x of [-18,18])oval(x,-9,6,3,'#ffb851')}
  else{
   oval(0,32,46,12,'#00172599');oval(0,32,46,12,colors[p.i],true)
   if(p.flash>0)c.globalAlpha=.55
   c.save();if(p.jump)c.translate(0,-p.lift);if(p.walk)c.rotate(.08*Math.sin(16*a.clock))
   let scale=id==7?1.45:id<2?1.27:1.52;c.scale(scale,scale)
   if(id<2||id===8)beast(fighterName(id),metals[4]);else enemy({type:fighterName(id),boss:true,dragon:id==7})
   c.restore()
   if(p.shield>0)oval(0,0,58,58,'#aaffff',true)
   txt(p.stun>0?'Stunned':p.root>0?'Rooted':p.slow>0?'Slowed':p.shield>0?'Guard':'',0,-67,19,'#ffe98a')
  }
  c.restore()
 }
 for(let r of a.rings){c.globalAlpha=r.time/.32;let n=r.r*(1-c.globalAlpha);oval(r.x,r.y,n,n,r.color,true)}c.globalAlpha=1
 box(0,0,W,84,'#041728ef')
 for(let p of a.players){let x=p.i?685:35;txt(fighterName(p.id)+'   '+p.hp+' / '+p.max,x+190,34,23,colors[p.i]);bar(x,49,380,p.hp/p.max,colors[p.i],15)}
 txt('DUEL',473,43,20,'#ffe79e');txt(Math.ceil(a.clock)+'s',629,43,22)
 txt(levels[boss][0],550,650,22,'#ffe49e')
 if(a.count>0){box(404,253,292,131,'#04172ade');txt(Math.ceil(a.count),550,323,57,'#ffe59c');txt('Get ready',550,360,22)}
}
