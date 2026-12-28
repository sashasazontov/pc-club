'use strict';

/* === Сдвиг столов (правь только это число) === */
var DESK_OFF=40;
(function(){ for(var i=0;i<SPOTS.length;i++) SPOTS[i].x+=DESK_OFF; })();

var Game={
 money:1000,gems:0,level:1,xp:0,rep:50,tariff:'basic',
 guests:[],pcs:[],upg:{pc:0,internet:0,vipzone:0,bar:0,sign:0,robot:0},
 served:0,angry:0,barSales:0,tourWins:0,tour:null,fixedPcs:0,
 shiftEarned:0,bestShift:0,totalEarned:0,achs:[],
 bonusReady:true,bonusDate:'',luck:0,boostUntil:0,
 spawnT:3,admin:null,robot:null,gid:1,time:0,lastFrame:0,saveT:0,
 SAVE_KEY:'locker_save',

 pcCount:function(){ return 4+this.upg.pc; },
 maxPat:function(){ return 30+this.upg.internet*8; },

 init:function(){
this.load();
this.syncPcs();
if(this.level>=2) this.spawnAdmin();
if(this.upg.robot>0) this.spawnRobot();
var today=new Date().toDateString();
this.bonusReady=(this.bonusDate!==today);
UI.init(this);
var cv=document.getElementById('cv');
cv.addEventListener('click',this.onCanvas.bind(this));
this.lastFrame=Date.now();
requestAnimationFrame(this.loop.bind(this));
setInterval(function(){ UI.refresh(Game); },150);
 },
 loop:function(){
var now=Date.now();
var dt=Math.min(0.05,(now-this.lastFrame)/1000);
this.lastFrame=now; this.time+=dt;
this.tick(dt);
Render.update(dt);
Render.draw(this);
requestAnimationFrame(this.loop.bind(this));
 },
 save:function(){
try{
 localStorage.setItem(this.SAVE_KEY,JSON.stringify({
money:this.money,gems:this.gems,level:this.level,xp:this.xp,rep:this.rep,
tariff:this.tariff,upg:this.upg,served:this.served,angry:this.angry,
barSales:this.barSales,tourWins:this.tourWins,shiftEarned:this.shiftEarned,
bestShift:this.bestShift,totalEarned:this.totalEarned,achs:this.achs,
bonusDate:this.bonusDate,luck:this.luck
 }));
}catch(e){}
 },
 load:function(){
try{
 var s=localStorage.getItem(this.SAVE_KEY); if(!s) return;
 var d=JSON.parse(s);
 for(var k in d) if(k in this) this[k]=d[k];
}catch(e){}
 },
 syncPcs:function(){
while(this.pcs.length<this.pcCount()) this.pcs.push({broken:false,dirty:0,user:null});
while(this.pcs.length>this.pcCount()){
 var p=this.pcs.pop();
 if(p.user){ p.user.state='leave'; p.user.tx=40; p.user.ty=540; p.user.seat=-1; }
}
 },
 spawnAdmin:function(){ this.admin={x:480,y:280,tx:480,ty:280,ph:0,state:'idle',fixTarget:-1,fixT:0,wp:0}; },
 spawnRobot:function(){ this.robot={x:200,y:300,tx:200,ty:300,state:'idle'}; },

 setTariff:function(id){ this.tariff=id; Sound.click(); UI.refresh(this); },

 earn:function(n,x,y){
var mult=Date.now()<this.boostUntil?2:1;
var amt=Math.round(n*mult*(this.tour?1.5:1));
this.money+=amt; this.shiftEarned+=amt; this.totalEarned+=amt;
if(this.shiftEarned>this.bestShift) this.bestShift=this.shiftEarned;
this.addXp(amt/10);
if(x!==undefined) Render.float(x,y-40,'+'+amt+' ₽');
this.checkAch();
 },
 addXp:function(n){
this.xp+=n;
var need=500*this.level;
if(this.xp>=need){
 this.xp-=need; this.level++;
 UI.toast('⭐ Уровень '+this.level+'!','good'); Sound.win();
 if(this.level===2){ this.spawnAdmin(); UI.toast('🕴️ В клуб пришёл админ — он сам чинит ПК!'); }
 this.checkAch();
}
 },
 checkAch:function(){
var self=this;
function give(id){ if(self.achs.indexOf(id)<0){ self.achs.push(id); var a=ACHS.filter(function(x){return x.id===id;})[0]; UI.toast('🏅 Достижение: '+a.name); Sound.win(); } }
if(this.served>=1) give('first');
if(this.served>=10) give('ten');
if(this.served>=50) give('fifty');
if(this.totalEarned>=10000) give('rich');
if(this.barSales>=10) give('bartender');
if(this.tourWins>=1) give('champ');
if(this.fixedPcs>=5) give('fixer');
if(this.level>=5) give('level5');
if(this.achs.indexOf('vipguest')<0&&this.guests.some(function(g){return g.vip&&g.state==='sit';})) give('vipguest');
if(this.upg.pc>=4) give('maxpc');
 },

 spawnGuest:function(){
if(this.guests.length>=this.pcCount()+2) return;
var pool=TARIFFS.filter(function(t){ return Game.totalEarned>=t.unlock; });
if(!pool.length) pool=[TARIFFS[0]];
var tar=pool[Math.floor(Math.random()*pool.length)];
var vip=false;
if(tar.id==='vip') vip=true;
else if(Math.random()<0.08&&this.totalEarned>=TARIFFS[3].unlock){ tar=TARIFFS[3]; vip=true; }
var free=[];
this.pcs.forEach(function(p,i){ if(!p.user&&!p.broken&&!p.dirty&&!SPOTS[i].vip) free.push(i); });
var vipFree=[];
this.pcs.forEach(function(p,i){ if(!p.user&&!p.broken&&!p.dirty&&SPOTS[i].vip) vipFree.push(i); });
if(vip&&vipFree.length&&this.upg.vipzone>0){ g.seat=vipFree[Math.floor(Math.random()*vipFree.length)]; }
else if(!vip&&free.length){ g.seat=free[Math.floor(Math.random()*free.length)]; }
var skins=['#f2c9a0','#d9a06b','#8d5a3b','#f7d7c0'];
var hairs=['#2b2b2b','#5a3b1e','#b06a2c','#8a8a8a','#141414'];
var shirts=['#3b6fd9','#d94f4f','#3bd98a','#d9a13b','#8a3bd9','#d93bb0','#3bc9d9'];
var g={
 id:this.gid++, x:40,y:540,tx:40,ty:540,seat:-1,state:'walk',
 pat:this.maxPat(),maxPat:this.maxPat(),
 order:null,orderT:0,tariff:tar.id,tariffTime:tar.time,payT:tar.time,
 vip:vip,pcWorking:false,
 skin:skins[Math.floor(Math.random()*skins.length)],
 hair:hairs[Math.floor(Math.random()*hairs.length)],
 shirt:shirts[Math.floor(Math.random()*shirts.length)],
 walkPh:Math.random()*6
};
if(g.seat>=0){ g.tx=SPOTS[g.seat].x; g.ty=SPOTS[g.seat].y-40; }
else { g.tx=60+Math.random()*90; g.ty=538; g.state='wait'; }
this.guests.push(g);
 },
 move:function(o,dt){
var dx=o.tx-o.x,dy=o.ty-o.y,d=Math.sqrt(dx*dx+dy*dy);
if(d<3) return true;
var sp=65*dt;
o.x+=dx/d*Math.min(sp,d); o.y+=dy/d*Math.min(sp,d);
o.ph=(o.ph||0)+dt*10;
return false;
 },
 guestArrive:function(g){
var self=this;
if(g.seat>=0){
 var pc=this.pcs[g.seat];
 if(pc.broken||pc.dirty||pc.user||(SPOTS[g.seat].vip&&!this.upg.vipzone)){ g.seat=-1; g.state='wait'; g.tx=60+Math.random()*90; g.ty=538; return; }
 pc.user=g; g.state='sit'; g.pcWorking=true;
 var tar=TARIFFS.filter(function(t){return t.id===g.tariff;})[0];
 var pay=tar.price*(g.vip&&this.upg.vipzone?2:1);
 this.earn(pay,g.x,g.y);
 if(g.vip){ UI.toast('👑 VIP-гость сел за ПК'); }
 Sound.coin();
} else if(g.state==='leave'){
 var i=this.guests.indexOf(g);
 if(i>=0) this.guests.splice(i,1);
} else { g.state='wait'; }
 },
 leaveAngry:function(g){
g.state='leave'; g.tx=40; g.ty=540;
this.angry++; this.rep=Math.max(0,this.rep-3);
if(g.seat>=0&&this.pcs[g.seat]){ this.pcs[g.seat].user=null; this.pcs[g.seat].dirty=this.upg.robot?30:60; }
g.seat=-1;
Sound.error();
 },
 leaveHappy:function(g){
g.state='leave'; g.tx=40; g.ty=540;
this.served++; this.rep=Math.min(100,this.rep+1);
if(g.seat>=0&&this.pcs[g.seat]){ this.pcs[g.seat].user=null; this.pcs[g.seat].dirty=this.upg.robot?20:45; }
g.seat=-1;
this.checkAch();
 },
 fixPc:function(i,free){
var pc=this.pcs[i]; if(!pc||!pc.broken) return false;
if(!free){
 if(this.money<150){ UI.toast('Нужно 150 ₽ на ремонт'); Sound.error(); return false; }
 this.money-=150;
}
pc.broken=false; pc.prog=0; this.fixedPcs++;
Render.float(SPOTS[i].x,SPOTS[i].y-60,'🔧 Починен!','#7ef29a');
Sound.fix(); this.checkAch(); this.save();
return true;
 },
 serveOrder:function(did){
for(var i=0;i<this.guests.length;i++){
 var g=this.guests[i];
 if(g.order===did){
var d=DRINKS.filter(function(x){return x.id===did;})[0];
this.earn(d.price,g.x,g.y);
g.order=null; this.barSales++;
this.rep=Math.min(100,this.rep+1);
Sound.coin(); this.checkAch();
return;
 }
}
UI.toast('Такой заказ никто не делал'); Sound.error();
 },
 buyUpgrade:function(id){
var u=UPGRADES.filter(function(x){return x.id===id;})[0]; if(!u) return;
var lvl=this.upg[id];
if(u.max&&lvl>=u.max) return;
var cost=u.cost*(u.max?(lvl+1):1);
if(this.money<cost){ Sound.error(); UI.toast('Не хватает денег'); return; }
this.money-=cost; this.upg[id]++;
if(id==='pc') this.syncPcs();
if(id==='robot') this.spawnRobot();
Sound.buy(); UI.toast(u.icon+' '+u.name+' улучшен!');
this.checkAch(); this.save();
 },
 buyPack:function(id){
var p=DONATE_PACKS.filter(function(x){return x.id===id;})[0]; if(!p) return;
// ДЕМО: настоящая оплата подключится при публикации (Яндекс Игры / Google Play)
this.gems+=p.gems;
UI.toast('💎 +'+p.gems+' самоцветов!'); Sound.coin(); this.save();
 },
 buyItem:function(id){
var it=DONATE_ITEMS.filter(function(x){return x.id===id;})[0]; if(!it) return;
if(this.gems<it.cost){ UI.toast('Не хватает 💎'); Sound.error(); return; }
this.gems-=it.cost;
if(id==='boost'){ this.boostUntil=Date.now()+60000; UI.toast('⚡ Буст ×2 на минуту!'); }
else if(id==='cash'){ this.money+=2000; UI.toast('💵 +2000 ₽!'); }
else if(id==='luck'){ this.luck=Math.min(0.6,this.luck+0.2); UI.toast('🍀 Удача турнира +20%!'); }
Sound.buy(); this.save();
 },
 claimBonus:function(){
if(!this.bonusReady) return;
this.bonusReady=false; this.bonusDate=new Date().toDateString();
this.money+=500; UI.toast('🎁 Ежедневный бонус +500 ₽!');
Sound.coin(); this.save();
 },
 showAd:function(){
var self=this;
if(this._adBusy) return;
this._adBusy=true;
UI.toast('▶ Реклама… (3 сек)');
setTimeout(function(){
 var amt=500*(Date.now()<self.boostUntil?2:1);
 self.money+=amt;
 UI.toast('🎬 +'+amt+' ₽ за просмотр!');
 Sound.coin(); self._adBusy=false; self.save();
},3000);
 },
 onCanvas:function(e){
var cvEl=document.getElementById('cv');
var r=cvEl.getBoundingClientRect();
var rot=cvEl.classList.contains('rot');
var x,y;
if(rot){
 x=(e.clientY-r.top)*(1120/r.height);
 y=(r.left+r.width-e.clientX)*(620/r.width);
}else{
 x=(e.clientX-r.left)*(1120/r.width);
 y=(e.clientY-r.top)*(620/r.height);
}
for(var i=0;i<this.guests.length;i++){
 var g=this.guests[i];
 if(g.order&&Math.abs(x-g.x)<30&&Math.abs(y-(g.y-98))<30){ this.serveOrder(g.order); return; }
}
for(i=0;i<this.pcs.length;i++){
 if(this.pcs[i].broken&&Math.abs(x-SPOTS[i].x)<60&&y>SPOTS[i].y-80&&y<SPOTS[i].y+30){
this.fixPc(i,false); return;
 }
}
 },
 startTournament:function(){
this.tour={t:30,max:30};
UI.banner('🏆 ТУРНИР ИДЁТ! Приз до '+(800+this.level*250)+' ₽');
 },
 endTournament:function(){
var chance=0.4+this.upg.internet*0.1+this.luck;
this.tour=null; UI.banner(null);
if(Math.random()<chance){
 var prize=800+this.level*250;
 this.earn(prize); this.tourWins++;
 UI.toast('🏆 Победа в турнире! +'+prize+' ₽'); Sound.win();
} else { UI.toast('Турнир проигран — в следующий раз повезёт'); }
this.checkAch();
 },
 tick:function(dt){
var self=this;
this.spawnT-=dt;
if(this.spawnT<=0){
 this.spawnGuest();
 this.spawnT=Math.max(4,9-this.level*0.5-this.upg.sign*1.5)+Math.random()*2;
}
var i,g;
for(i=this.guests.length-1;i>=0;i--){
 g=this.guests[i];
 var nearAdmin=this.admin&&Math.abs(g.x-this.admin.x)<130&&Math.abs(g.y-this.admin.y)<130;
 if(g.state==='walk'||g.state==='leave'){
if(this.move(g,dt)) this.guestArrive(g);
g.pat-=dt*(g.state==='leave'?0:0.5);
 } else if(g.state==='wait'){
g.pat-=dt*(nearAdmin?0.3:0.8);
for(var f=0;f<this.pcs.length;f++){
 var p=this.pcs[f];
 if(!p.user&&!p.broken&&!p.dirty){
if(SPOTS[f].vip&&(!g.vip||!this.upg.vipzone)) continue;
if(!SPOTS[f].vip&&g.vip&&this.upg.vipzone) continue;
g.seat=f; g.tx=SPOTS[f].x; g.ty=SPOTS[f].y-40; g.state='walk'; break;
 }
}
 } else if(g.state==='sit'){
var pc2=this.pcs[g.seat];
if(!pc2){ g.state='leave'; g.tx=40; g.ty=540; g.seat=-1; continue; }
if(pc2.broken){
 g.pcWorking=false;
 g.pat-=dt*1.5;
 if(g.pat<=0){ this.leaveAngry(g); continue; }
} else {
 g.pcWorking=true;
 g.payT-=dt;
 if(!g.order&&Math.random()<dt*0.08){
var avail=DRINKS.filter(function(d){return d.bar<=self.upg.bar;});
var dr=avail[Math.floor(Math.random()*avail.length)];
g.order=dr.id; g.orderT=25;
 }
 if(g.order){
g.orderT-=dt;
if(g.orderT<=0){ g.order=null; this.rep=Math.max(0,this.rep-1); }
 }
 if(g.payT<=0){ this.leaveHappy(g); continue; }
}
 }
 if(g.pat<=0&&g.state!=='leave'&&g.state!=='sit') this.leaveAngry(g);
}
var busy=0;
for(i=0;i<this.pcs.length;i++){
 var pc3=this.pcs[i];
 if(pc3.dirty>0) pc3.dirty-=dt;
 if(pc3.user&&!pc3.broken) busy++;
 if(!pc3.broken&&pc3.user&&Math.random()<dt*0.015*(1+this.level*0.05)){
pc3.broken=true; pc3.prog=0;
UI.toast('💀 ПК сломался! Кликни по нему или жди админа');
Sound.error();
 }
}
if(!this.tour&&busy>=3&&Math.random()<dt*0.05) this.startTournament();
if(this.tour){ this.tour.t-=dt; if(this.tour.t<=0) this.endTournament(); }
if(this.admin) this.tickAdmin(dt);
if(this.robot) this.tickRobot(dt);
this.saveT+=dt;
if(this.saveT>5){ this.saveT=0; this.save(); }
 },
 tickAdmin:function(dt){
var a=this.admin,self=this;
if(a.state==='fix'){
 a.fixT+=dt;
 if(a.fixT>=8){
this.fixPc(a.fixTarget,true);
a.state='idle'; a.fixTarget=-1; a.fixT=0;
 }
 return;
}
var brokenIdx=-1;
for(var i=0;i<this.pcs.length;i++) if(this.pcs[i].broken){ brokenIdx=i; break; }
if(brokenIdx>=0){
 if(a.fixTarget!==brokenIdx){ a.fixTarget=brokenIdx; a.tx=SPOTS[brokenIdx].x-70; a.ty=SPOTS[brokenIdx].y+10; a.state='walk'; }
 if(this.move(a,dt)){ a.state='fix'; a.fixT=0; }
} else {
 if(a.fixTarget!==-1){ a.fixTarget=-1; a.state='idle'; }
 var wps=[{x:260,y:340},{x:520,y:340},{x:780,y:340},{x:520,y:540}];
 if(this.move(a,dt)){
a.wp=(a.wp+1)%wps.length;
a.tx=wps[a.wp].x; a.ty=wps[a.wp].y;
 }
}
 },
 tickRobot:function(dt){
var r=this.robot;
var dirtyIdx=-1,dd=1e9;
for(var i=0;i<this.pcs.length;i++){
 if(this.pcs[i].dirty>0){
var d=Math.abs(SPOTS[i].x-r.x)+Math.abs(SPOTS[i].y-r.y);
if(d<dd){ dd=d; dirtyIdx=i; }
 }
}
if(dirtyIdx>=0){
 r.state='walk'; r.tx=SPOTS[dirtyIdx].x; r.ty=SPOTS[dirtyIdx].y+20;
 if(this.move(r,dt)){ r.state='clean'; this.pcs[dirtyIdx].dirty=Math.max(0,this.pcs[dirtyIdx].dirty-dt*20); }
} else { r.state='idle'; }
 }
};
window.addEventListener('DOMContentLoaded',function(){ Game.init(); });
