const bg=new Image();bg.src='forest.jpg'
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,col,stroke=false){c.beginPath();c.ellipse(x,y,w,h,0,0,7);if(stroke){c.strokeStyle=col;c.lineWidth=3;c.stroke()}else{c.fillStyle=col;c.fill()}}
function poly(col,...a){c.fillStyle=col;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function txt(a,x,y,size=17,color='white'){c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.shadowColor='#001';c.shadowBlur=5;c.fillText(a,x,y);c.shadowBlur=0}
function bar(x,y,w,f,col,h=6){box(x-2,y-2,w+4,h+4,'#071020');box(x,y,w*Math.max(0,f),h,col)}
function beast(type,armor){
if(type==='Leo')return lion(armor);let wolf=/Bite|Shadow/.test(type),dragon=type=='Black Dragon',fur=dragon?'#202038':type=='Shadow'?'#413452':wolf?'#8999ac':'#a45629',light=dragon?'#554561':wolf?'#eef6ff':'#ffbe75'
if(dragon)for(let i of [-1,1]){c.save();c.scale(i,1);poly('#161023',8,-5,32,-37,69,-52,49,-9,62,14,33,6,22,24);poly('#923146',17,-4,58,-42,41,-8,48,5,29,-2,19,15);poly('#efae65',11,-14,27,-45,25,-7);c.restore()}
oval(0,10,23,22,'#132033');oval(0,10,21,20,armor||fur)
for(let i of [-1,1]){oval(15*i,27,10,6,fur);oval(23*i,12,9,11,fur);oval(23*i,7,10,6,armor||fur);for(let j=-1;j<=1;j++)poly('ivory',23*i+j*4,25,21*i+j*4,19,25*i+j*4,19)
if(wolf||dragon){poly(fur,25*i,-3,25*i,-39,4*i,-16);poly('#483140',21*i,-12,22*i,-30,12*i,-16)}
else{oval(i*18,-23,11,11,fur);oval(i*18,-23,6,6,'#522b1a')}}
oval(0,-7,26,23,fur);if(wolf)poly(light,-27,-6,0,5,27,-6,18,11,0,18,-18,11)
oval(0,4,14,10,light);oval(0,0,7,4,'#16131f')
for(let i of [-1,1]){oval(11*i,-7,4,5,dragon||type=='Shadow'?'orange':'#141321');oval(10*i,-8,1.4,1.4,'white');poly('#24182d',4*i,-10,18*i,-17,17*i,-13,5*i,-7);poly('white',7*i,6,12*i,5,9*i,13)}
if(armor){poly(armor,-22,-20,0,-26,22,-20,0,-14);poly('#ffe78d',0,-24,5,-19,0,-13,-5,-19);poly(wolf?'cyan':'#ed3737',-15,14,15,14,0,22)}
}
function enemy(e){
let a=e.type;if(e.hide>0){for(let i of [-1,1])oval(i*11,-6,4,2,'orange');return}
if(e.dragon||a=='Shadow')beast(a)
else if(a.includes('Spider')){for(let i of [-1,1])for(let j=-2;j<2;j++)poly('#322043',i*10,j*6,i*32,j*11-5,i*38,j*11+11,i*28,j*11,i*10,j*6+6);oval(0,0,20,20,'#643586');for(let j=-1;j<=1;j++)oval(j*10,3,4,5,'#ff6548')}
else if(a.includes('Boar')){oval(0,0,28,22,'#794335');oval(0,8,14,10,'#ef9085');for(let i of [-1,1]){oval(i*6,8,3,4,'#351730');oval(i*11,-6,4,4,'#ffdd46');poly('ivory',i*12,13,i*22,-3,i*21,16)}}
else if(a=='Mushroom'){oval(0,6,15,20,'#f7dcbe');oval(0,-10,29,16,'#d73061');for(let i of [-1,1]){oval(i*7,10,2,4,'black');oval(i*13,-12,5,5,'white')}}
else{let tree=a.includes('Tree'),sk=a.includes('Skeleton'),g=a=='Goblin',col=tree?'#965435':sk?'#f3eddb':g?'#8cb745':'#8587df'
if(tree)for(let i=-1;i<=1;i++)oval(i*16,-19+Math.abs(i)*9,19,20,'#407349')
if(g)poly(col,-35,-20,0,-7,35,-20,18,8,-18,8)
oval(0,0,22,23,col);box(-13,11,26,14,col);for(let i of [-1,1]){oval(i*9,0,6,7,'#261937');oval(i*9,1,3,3,'#ff6644')}box(-7,14,14,4,'#352535')}
if(e.boss&&!e.dragon)poly('#ffd551',-14,-22,-17,-36,-7,-30,0,-40,7,-30,17,-36,14,-22)
}
function draw(){
box(0,0,W,H,'#174044');if(bg.naturalWidth)c.drawImage(bg,0,0,W,H)
box(0,0,W,H,['#06234322','#71147444','#15134366','#24344377','#23368066','#8c192766'][s.l])
if(grove)box(0,0,W,H,"#bc79144a");landscape();for(let j=0;j<70;j++)oval(j*197%W,90+j*299%580+Math.sin(t+j)*9,1.6,1.6,'#fff384aa')
if(!grove){let {x,y}=chest
if(secret){box(x-20,y-12,40,26,'#77371d');box(x-20,y-12,40,6,'gold');box(x-4,y-8,8,10,'gold')}else{for(let j=-2;j<=2;j++)oval(x+j*10,y+Math.abs(j)*3,12,15,'#328161');txt('✦',x,y+3,26+Math.sin(t*5)*6,'#ffe376')}
for(let h of haz){oval(h.x,h.y,h.r,h.r,'#ff330054');oval(h.x,h.y,h.r*(1-h.time/h.total),h.r*(1-h.time/h.total),'#ffbe84',true);txt(h.k=='Storm'?'ϟ':'!',h.x,h.y,33)}
for(let o of loot){oval(o.x,o.y,17,17,'#052336cc');txt(({Heart:'♥',Honey:'🍯',Meat:'🍖',Gem:'◆'})[o.k],o.x,o.y+8,24,o.k=='Heart'?'#ff5373':'cyan')}
for(let e of E){c.save();c.translate(e.x,e.y+Math.sin(t*5+e.x)*2);c.scale(e.r/28,e.r/28);if(e.hide<=0)oval(0,24,26,9,'#02091c88');if(e.flash>0)c.globalAlpha=.55;enemy(e);if(e.hide<=0)bar(-23,-45,46,e.hp/e.max,'#ff5147',4);if(e.stun>0)txt('✦',0,-51,19,'yellow');c.restore()}
 }else for(let o of bonus)txt(o.k=='Coin'?'●':'◆',o.x,o.y,35,o.k=='Coin'?'gold':'cyan')
for(let p of P){let i=p.i;c.save();c.translate(p.x,p.y);oval(0,22,34,12,colors[i],true);if(p.jump)c.translate(0,-p.lift);else if(p.safe>.2)c.globalAlpha=.65;if(p.hp){if(p.walk)c.rotate(.09*Math.sin(t*16));beast(beasts[team[i]],metals[s.a[i]]);txt(names[i]+(solo&&i===lead?' · You':''),0,-48,16,colors[i])}else{txt('✚',0,7,38,'#ff7373');bar(-25,-30,50,p.rev/1.5,'lime')}c.restore()}
for(let f of fx){c.globalAlpha=f.life/.38;let r=f.r*(1-f.life/.38);oval(f.x,f.y,r,r,f.col,true)}c.globalAlpha=1
if(spirit>0){c.save();c.globalAlpha=spirit*.4;c.translate(550,310);c.scale(4,4);c.shadowColor='gold';c.shadowBlur=40;beast('Bite','gold');c.restore()}
box(0,0,W,78,'#031423ec')
for(let p of P){let i=p.i,x=i?857:23;txt(names[i]+' · '+gear[s.a[i]],x+110,25,19,colors[i]);bar(x,35,220,p.hp/p.max,'#f35c68',12);bar(x,55,220,p.en/100,colors[i],8);txt('♥ '+Math.ceil(p.hp),i?810:289,34,17);txt(p.skill>0?p.skill.toFixed(1)+'s':p.en>=35?'Ready':'Rest',i?810:289,57,14,colors[i])}
txt('0'+(s.l+1)+' / 06',425,31,18,'#f6da95');txt(wave==3?'BOSS':'WAVE '+wave+'/2',675,31,18,'#f6da95');txt(grove?"Secret grove · "+Math.ceil(grove.time):levels[s.l][0],550,68,21)
box(414,627,272,73,'#031423dd');txt('● '+(s.gold+coins)+'     ◆ '+(s.gems+gems)+'     ★ '+Math.floor(charge)+'%',550,656,18,'#ffe395');bar(438,670,224,charge/100,'#ffc854',9)
if(t<until){box(313,575,474,38,'#051426df');txt(msg,550,600,17,'#ffe59d')}
}
let last=0
function frame(ms){let dt=Math.min(.05,(ms-last)/1000);last=ms;if(state=='play'){if(duel)duelFrame(dt);else{step(dt);draw()}}requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function landscape(){
for(let j=0;j<12;j++){
let x=70+(j%6)*190,y=j<6?107:486
if(j==8||j==9)y=604
c.save();c.translate(x,y);c.globalAlpha=.75
if(grove||s.l==1){for(let i of [-1,1]){box(i*12-3,-10,6,20,'#ddb9af');oval(i*12,-10,14,9,grove?'#ffc956':'#ed5498');oval(i*12-4,-13,3,2,'white')}}
else if(s.l==3){box(-14,-35,28,48,'#526276');box(-17,-37,34,7,'#8290a2');txt('◇',0,-6,19,'#b6ffff')}
else if(s.l>=4){for(let i of [-1,0,1])poly(s.l==4?'#7784fe':'#fc6137',i*13-9,5,i*15,-34+Math.abs(i)*14,i*13+9,5)}
else{for(let i=-2;i<3;i++)poly(s.l==2?'#66538f':'#24705c',-6,4,i*15,-27+Math.abs(i)*10,6,4)}
c.restore()}
}
