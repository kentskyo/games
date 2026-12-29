let coins,gems,chest,spirit=0
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),rand=n=>Math.random()*n,limit=(n,a,b)=>Math.max(a,Math.min(b,n))
function clamp(p){p.x=limit(p.x,57,1043);p.y=limit(p.y,115,p.x<320||p.x>780?492:614)}
function say(m,d=2){msg=m;until=t+d}
function start(){
grove=null;visited=false;coins=gems=t=delay=wave=spirit=0;E=[];loot=[];fx=[];haz=[];charge=100;secret=false
chest={x:[136,937,545,120,887,560][s.l],y:[176,436,562,402,155,137][s.l]}
P=names.map((n,i)=>{let max=[125,95,115][team[i]]+s.a[i]*22;return {x:i?650:450,y:370,max,hp:max,en:100,cd:0,skill:0,safe:0,ready:-3,rev:0,heal:0,i,dx:i?-1:1,dy:0}})
play();spawn();say('Find the sparkling leaves · Stay close to heal',3)
}
function spawn(){wave++;let a=levels[s.l],boss=wave==3,n=boss?1:wave+2+Math.floor(s.l/2)
for(let i=0;i<n;i++){
let type=boss?a[2]:a[1].split(' ')[(i+wave)%2],angle=i/n*6.28+wave,dragon=type=='Black Dragon',max=Math.round((boss?(dragon?1250:245+s.l*95):39+s.l*14)*[.73,1,1.32][s.d])
E.push({x:550+440*Math.cos(angle),y:boss?165:310+178*Math.sin(angle),hp:max,max,type,boss,dragon,cd:1.4,stun:0,flash:0,r:dragon?67:boss?44:25,next:2,phase:0,hide:0})
}say(boss?a[2]:'Wave '+wave);tone(boss?110:280)}
function ring(p,r,col){fx.push({x:p.x,y:p.y,r,col,life:.38})}
function hurt(p,n){if(p.safe>0||p.hp<=0)return;p.hp=Math.max(0,p.hp-n*[.62,1,1.33][s.d]);p.safe=.72;tone(105);if(!p.hp)say(names[p.i]+' fell! Stand beside them to revive.',3)}
function hit(e,n){e.hp-=n;e.flash=.14;if(e.hp<=0){coins+=e.boss?18:3;gems+=e.boss?4:0;loot.push({x:e.x,y:e.y,k:['Heart',team[0]?'Meat':'Honey',team[1]?'Meat':'Honey','Gem'][Math.floor(rand(4))]});ring(e,65,'#ffe296');tone(420)}}
function action(i,j){if(duel)return duelAction(i,j);
if(state!='play'||grove)return;let p=P[i],q=P[1-i];if(!p.hp||p.jump)return
let kind=team[i],wolf=kind===1
if(j==4&&kind===2&&p.heal<=0){
 let allies=P.filter(v=>v.hp&&v.hp<v.max&&dist(v,p)<185)
 if(!allies.length){say('Stay near a wounded ally to heal');return}
 p.heal=12;allies.forEach(v=>v.hp=Math.min(v.max,v.hp+42+s.m[i]*5));ring(p,185,'#68ffa1');effect('heal');return
}
if(j==3){if(charge<100){say('Spirit charging · '+Math.floor(charge)+'%');return}
if(solo&&q.hp)q.ready=t;p.ready=t;if(t-q.ready<=2&&q.hp){charge=0;spirit=2;P.forEach(a=>{a.hp=Math.min(a.max,a.hp+50);a.ready=-3;a.safe=2});E.filter(e=>e.hp>0).forEach(e=>hit(e,115+s.l*23));ring({x:550,y:320},630,'gold');say('Spirit of the Forest!');tone(1200,.8)}else say(solo?'Revive '+names[1-i]+' first':names[1-i]+', tap ★ now!');return}
if(j==1&&p.cd<=0){p.cd=[.45,.32,.42][kind];let range=[81,68,83][kind];ring(p,range,colors[i]);let targets=E.filter(e=>e.hp>0&&dist(p,e)<range+e.r);if(targets.length)effect(kind==2?"smack":"hit");targets.forEach(e=>{hit(e,[23,15,21][kind]+s.a[i]*(wolf?5:7));charge=Math.min(100,charge+2)})}
if(j==2&&p.en>=35&&p.skill<=0){p.skill=1.5;p.en-=35;if(kind==2){p.skill=2.4;launch(p,E.filter(e=>e.hp>0));p.safe=.48;return}
effect(wolf?'howl':'smack');if(wolf){p.x+=p.dx*100;p.y+=p.dy*100;clamp(p);p.safe=.7}let r=wolf?205:145;ring(p,r,colors[i]);tone(i?750:130,.45)
E.filter(e=>e.hp>0&&dist(p,e)<r+e.r).forEach(e=>{hit(e,(wolf?27:53)+s.m[i]*16);e.stun=(wolf?2:.8)*(e.boss?.5:1);if(!wolf){let d=dist(p,e)||1;e.x+=(e.x-p.x)*80/d;e.y+=(e.y-p.y)*80/d;clamp(e)}})}
}
function danger(p,k,r,d){haz.push({x:p.x,y:p.y,k,r,time:d,total:d})}
function step(dt){
updateHeals();t+=dt;spirit-=dt;charge=Math.min(100,charge+dt*2.2)
fx=fx.filter(f=>(f.life-=dt)>0)
for(let p of P){let i=p.i;p.safe-=dt;p.cd-=dt;p.skill-=dt;p.heal-=dt;if(!p.hp)continue
if(p.jump){fly(p,dt,false);continue}
let bot=solo&&i!==lead,a=Object.values(touch).filter(b=>b.i==i),stick=bot?assist(p,P[lead]):a.find(b=>!b.j),[l,r,u,d,f]=i?['arrowleft','arrowright','arrowup','arrowdown','k']:['a','d','w','s','f'],x=stick?.x??(+!!keys[r]-!!keys[l]),y=stick?.y??(+!!keys[d]-!!keys[u]),len=Math.hypot(x,y);p.walk=len>.05
if(p.walk){p.dx=x/len;p.dy=y/len;let v=(bot&&dist(p,P[lead])>210?270:[178,233,204][team[i]])*dt/Math.max(1,len);p.x+=x*v;p.y+=y*v;clamp(p)}
if(!bot&&(keys[f]||a.some(b=>b.j==1)))action(i,1)
p.en=Math.min(100,p.en+dt*6)
if(grove)continue;if(!secret&&dist(p,chest)<65){secret=true;coins+=18;gems+=4;tone(1040);say('Both stand at the chest for a secret grove')}
loot=loot.filter(o=>{if(dist(p,o)>52||o.k=='Meat'&&!team[i]||o.k=='Honey'&&team[i])return true
if(o.k=='Gem')gems++;else if(o.k=='Heart')p.hp=Math.min(p.max,p.hp+32);else p.en=100;tone(750);ring(p,58,'#82ffac');return false})
}
if(grove){groveStep(dt);return}
if(secret&&!visited&&P.every(p=>p.hp&&dist(p,chest)<70)){openGrove();return}
let together=dist(...P)<102
for(let p of P){if(!p.hp){p.rev=together?p.rev+dt:0;if(p.rev>=1.5){p.hp=p.max*.48;p.safe=2;p.rev=0;tone(980)}}else if(together&&p.safe<0)p.hp=Math.min(p.max,p.hp+dt*5)}
for(let e of E){if(e.hp<=0)continue;e.cd-=dt;e.flash-=dt;e.hide-=dt;e.stun-=dt;if(e.stun>0)continue
let p=P.filter(a=>a.hp).sort((a,b)=>dist(e,a)-dist(e,b))[0];if(!p)break
let d=dist(e,p)||1,v=dt*((e.type.includes('Shadow')?128:e.boss?68:76)+s.l*6)*[.85,1,1.16][s.d]
if(d>e.r+21){e.x+=(p.x-e.x)*v/d;e.y+=(p.y-e.y)*v/d}
for(let b of E)if(b!=e&&dist(b,e)<e.r+b.r){let n=dist(b,e)||1;e.x+=(e.x-b.x)/n*dt*40;e.y+=(e.y-b.y)/n*dt*40}
clamp(e)
if(d<e.r+32&&e.cd<=0){hurt(p,(e.boss?21:10)+s.l*2);e.cd=1.1}
if((e.boss||e.type=='Mushroom')&&(e.next-=dt)<=0){e.next=e.dragon?3.1:4
if(e.dragon){let k=e.phase++%3
if(k==0){say('Fire breath · Move sideways!');for(let j=1;j<=6;j++)danger({x:e.x+(p.x-e.x)*j*68/d,y:e.y+(p.y-e.y)*j*68/d},'Fire',40+j*4,.74+j*.08)}
if(k==1){say('Watch for glowing eyes!');e.hide=2.8}
if(k==2){say('Thunderstorm · Dodge the circles!');P.forEach(a=>danger(a,'Storm',95,1.15));for(let j=0;j<6;j++)danger({x:120+rand(860),y:130+rand(390)},'Storm',70,1.4)}
}else danger(p,s.l==4?'Storm':'Blast',e.boss?98:62,1.2)}
}
haz=haz.filter(h=>{h.time-=dt;if(h.time>0)return true;effect(h.k=="Storm"?"storm":"fire");P.forEach(p=>{if(dist(p,h)<h.r)hurt(p,h.k=='Blast'?16:30)});ring(h,h.r,h.k=='Storm'?'cyan':'orange');tone(95,.3);return false})
E=E.filter(e=>e.hp>0)
if(!P.some(p=>p.hp)){state='lost';show('<h2>Try the trail again</h2>Stay close to heal each other.'+btn('Retry clearing','start()','gold')+btn('Title screen','showTitle()'));return}
if(!E.length){delay+=dt;if(delay>2){delay=0;if(wave<3)spawn();else{state='clear';haz=[];try{localStorage.setItem(saveKey,JSON.stringify({...s,l:s.l+1,v:true,gold:s.gold+coins,gems:s.gems+gems}))}catch{canSave=false};show('<h2>'+levels[s.l][0]+' cleared!</h2>'+coins+' coins · '+gems+' gems · '+(secret?'Secret chest found':'Secret chest missed')+btn(s.l==5?'Claim victory':'Visit village','finish()','gold'))}}}
}
function finish(){if(state!='clear')return;s.gold+=coins;s.gems+=gems;s.l++;s.v=true;save();resumeSave()}
let grove=null,bonus=[],visited=false
function openGrove(){
grove={time:10,old:P.map(p=>[p.x,p.y])}
bonus=Array.from({length:12},(_,i)=>({x:150+i%4*260,y:165+Math.floor(i/4)*140,k:i%3?'Coin':'Gem'}))
say('Secret grove · Collect treasure together!',2.5);tone(840)
}
function groveStep(dt){
grove.time-=dt
for(let p of P)bonus=bonus.filter(o=>{if(dist(o,p)>52)return true;if(o.k=='Coin')coins+=2;else gems++;tone(950);return false})
if(!bonus.length||grove.time<=0){P.forEach((p,i)=>{[p.x,p.y]=grove.old[i];p.safe=1.5;p.hp=p.max});grove=null;visited=true;say('Back to the trail · Health restored')}
}

// Companion steering uses the same movement, range and cooldown rules as a player.
function assist(p,friend){
 const idle={x:0,y:0}
 const nearest=list=>list.reduce((best,v)=>!best||dist(p,v)<dist(p,best)?v:best,null)
 function approach(target,range){
  if(!target)return idle
  let d=dist(p,target)
  return d<=range?idle:{x:(target.x-p.x)/d,y:(target.y-p.y)/d}
 }
 if(grove)return approach(nearest(bonus),20)
 const enemy=nearest(E.filter(e=>e.hp>0)),gap=dist(p,friend)
 const rescue=!friend.hp,meet=secret&&!visited&&dist(friend,chest)<70
 if(team[p.i]===2&&p.heal<=0&&(p.hp<p.max*.65||gap<180&&friend.hp&&friend.hp<friend.max*.65))action(p.i,4)
 if(enemy){
  let distance=dist(p,enemy),reach=[81,68,83][team[p.i]]+enemy.r
  if(distance<reach)action(p.i,1)
  if(!rescue&&!meet&&gap<170&&p.skill<=0&&p.en>=35&&distance<[135,155,216][team[p.i]]){
   if(team[p.i]===2){p.dx=(enemy.x-p.x)/(distance||1);p.dy=(enemy.y-p.y)/(distance||1)}else if(team[p.i]===1){
    // Direct Bite's leap back toward the hero when fighting at close range.
    let target=distance<95?friend:enemy,d=dist(p,target)||1
    p.dx=(target.x-p.x)/d;p.dy=(target.y-p.y)/d
   }
   action(p.i,2)
  }
 }
 if(rescue)return approach(friend,58)
 if(meet)return approach(chest,34)
 const risk=nearest(haz.filter(h=>dist(p,h)<h.r+10))
 if(risk){
  let dx=p.x-risk.x,dy=p.y-risk.y,d=Math.hypot(dx,dy)
  if(d<1)return {x:p.x<550?1:-1,y:p.y<310?1:-1}
  return {x:dx/d,y:dy/d}
 }
 const healing=friend.hp<friend.max*.6||p.hp<p.max*.48
 if(gap>182||healing&&gap>92)return approach(friend,72)
 if(enemy&&!healing&&dist(friend,enemy)<184)return approach(enemy,enemy.r+38)
 if(!healing){
  let item=nearest(loot.filter(o=>dist(o,friend)<132&&(o.k=='Gem'||(o.k=='Heart'&&p.hp<p.max)||(p.en<60&&o.k==(team[p.i]?'Meat':'Honey')))))
  if(item)return approach(item,34)
 }
 let offset=friend.x<175?70:friend.x>925?-70:p.i?72:-72
 return approach({x:friend.x+offset,y:Math.min(friend.y,490)},15)
}
