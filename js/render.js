'use strict';
var Render={
 T:0,parts:[],floats:[],sheet:null,
 float:function(x,y,txt,c){ this.floats.push({x:x,y:y,txt:txt,c:c||'#ffd76e',t:1.2}); },
 spark:function(x,y){ for(var i=0;i<4;i++) this.parts.push({x:x+(Math.random()*30-15),y:y+(Math.random()*20-10),vx:Math.random()*60-30,vy:-40-Math.random()*50,t:0.6,c:'#ffd23e',r:2}); },
 smoke:function(x,y){ this.parts.push({x:x+Math.random()*20-10,y:y,vx:(Math.random()-0.5)*10,vy:-25-Math.random()*15,t:1.6,c:'rgba(160,170,190,0.5)',r:5+Math.random()*4}); },
 init:function(){
var self=this;
if(typeof loadSheet==='function'){ loadSheet(function(img){ self.sheet=img; }); }
 },
 sprite:function(ctx,name,x,y,scale){
if(!this.sheet) return false;
drawSprite(ctx,this.sheet,name,x,y,scale||2);
return true;
 },
 update:function(dt){
this.T+=dt;
var i;
for(i=this.parts.length-1;i>=0;i--){ var p=this.parts[i]; p.x+=p.vx*dt; p.y+=p.vy*dt; p.t-=dt; if(p.t<=0) this.parts.splice(i,1); }
for(i=this.floats.length-1;i>=0;i--){ var f=this.floats[i]; f.y-=28*dt; f.t-=dt; if(f.t<=0) this.floats.splice(i,1); }
 },
 draw:function(G){
var cv=document.getElementById('cv'); if(!cv) return;
var ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
ctx.imageSmoothingEnabled=false;
ctx.clearRect(0,0,W,H);
ctx.fillStyle='#0d1330'; ctx.fillRect(0,0,W,H);
for(var tx=0;tx<W;tx+=60) for(var ty=0;ty<H;ty+=60){
 ctx.fillStyle=((tx/60+ty/60)%2)?'#141c3d':'#101737';
 ctx.fillRect(tx,ty,60,60);
}
drawSign(ctx, W/2-76, 40);
drawBar3D(ctx, 680, 120);   // бар у правой стены
ctx.fillStyle='#060a18'; ctx.fillRect(0,0,W,26);
var g=ctx.createLinearGradient(0,0,W,0);
g.addColorStop(0,'#1a46ff'); g.addColorStop(0.5,'#ff3ec8'); g.addColorStop(1,'#00e5ff');
ctx.strokeStyle=g; ctx.lineWidth=4;
ctx.font='bold 34px Arial'; ctx.textAlign='center';
var flick=0.85+0.15*Math.sin(this.T*6);
ctx.globalAlpha=flick; ctx.strokeText('L O C K E R',W/2,34); ctx.globalAlpha=1;
ctx.fillStyle='#22305e'; ctx.fillRect(0,26,W,3);
ctx.fillStyle='#0a0f24'; ctx.fillRect(0,60,34,H-60);
ctx.fillStyle='#2b3a6b'; ctx.fillRect(0,440,34,80);
ctx.fillStyle='#8fb4ff'; ctx.fillRect(0,430,34,4);
ctx.fillStyle='#8fb4ff'; ctx.font='12px Arial'; ctx.fillText('ВХОД',58,H-8);
for(var i=0;i<G.pcs.length;i++) this.drawDesk(G,ctx,i);
for(i=0;i<G.guests.length;i++) this.drawGuest(G,ctx,G.guests[i]);
if(G.admin) this.drawAdmin(G,ctx,G.admin);
if(G.robot) this.drawRobot(G,ctx,G.robot);
for(i=0;i<this.parts.length;i++){
 var p=this.parts[i];
 ctx.globalAlpha=Math.max(0,Math.min(1,p.t));
 ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283); ctx.fill();
}
ctx.globalAlpha=1;
ctx.textAlign='center'; ctx.font='bold 15px Arial';
for(i=0;i<this.floats.length;i++){
 var f2=this.floats[i];
 ctx.globalAlpha=Math.max(0,Math.min(1,f2.t));
 ctx.fillStyle=f2.c; ctx.fillText(f2.txt,f2.x,f2.y);
}
ctx.globalAlpha=1;
 },
// было: var s=SPOTS[i],pc=G.pcs[i];
var OFF=150;
var s={x:SPOTS[i].x+OFF,y:SPOTS[i].y},pc=G.pcs[i];
ctx.fillStyle='#1c2750'; ctx.fillRect(s.x-55,s.y-10,110,32);
ctx.fillStyle='#0f1631'; ctx.fillRect(s.x-55,s.y+16,110,6);
ctx.fillStyle='#2b3a6b'; ctx.fillRect(s.x-42,s.y+18,84,4);
var shx=pc.broken?Math.sin(this.T*40)*2:0;
var mx=s.x+shx,my=s.y-52;
if(!pc.broken && this.sheet){
 var a2=0.75+0.25*Math.sin(this.T*9+i*2);
 ctx.globalAlpha=0.12; ctx.fillStyle='#5f8bff';
 ctx.beginPath(); ctx.arc(mx,my,52,0,6.283); ctx.fill(); ctx.globalAlpha=1;
 this.sprite(ctx,'monitor',mx-26,my-20,2);
 var cols=['pc-blue','pc-pink','pc-green'];
 this.sprite(ctx,cols[i%3],s.x+44,s.y+2,2);
} else if(!pc.broken){
 ctx.fillStyle='#111a38'; ctx.fillRect(mx-26,my-18,52,36);
 ctx.strokeStyle='#3f66d8'; ctx.lineWidth=2;
 ctx.strokeRect(mx-26,my-18,52,36);
 var a=0.75+0.25*Math.sin(this.T*9+i*2);
 ctx.fillStyle='rgba(70,120,255,'+a.toFixed(2)+')'; ctx.fillRect(mx-24,my-16,48,32);
 ctx.fillStyle='#0a1030'; ctx.fillRect(mx-20,my-12,40,24);
 ctx.fillStyle='#7ef29a';
 var bx=mx-16+((this.T*40+i*30)%36);
 var by=my-6+Math.sin(this.T*3+i)*6;
 ctx.fillRect(bx,by,6,12);
 ctx.fillStyle='#ffd76e'; ctx.fillRect(mx+8,my+4,10,4);
} else {
 ctx.fillStyle='#111a38'; ctx.fillRect(mx-26,my-18,52,36);
 ctx.strokeStyle='#7a2030'; ctx.lineWidth=2;
 ctx.strokeRect(mx-26,my-18,52,36);
 ctx.fillStyle='#0a0d1c'; ctx.fillRect(mx-24,my-16,48,32);
 ctx.strokeStyle='#e05555'; ctx.lineWidth=1.5;
 ctx.beginPath();
 ctx.moveTo(mx-20,my-12); ctx.lineTo(mx-6,my+2); ctx.lineTo(mx+2,my-6); ctx.lineTo(mx+18,my+10);
 ctx.moveTo(mx-10,my-14); ctx.lineTo(mx-2,my-2); ctx.lineTo(mx+10,my-10);
 ctx.stroke();
 ctx.font='18px Arial'; ctx.fillStyle='#ff5f6d';
 ctx.fillText('💀',mx,my+6);
 if(Math.random()<0.35) this.spark(mx,my-8);
 if(Math.random()<0.08) this.smoke(mx,my-20);
}
if(pc.dirty>0){
 ctx.globalAlpha=0.5; ctx.font='16px Arial';
 ctx.fillText('🧽',s.x+40,s.y-20); ctx.globalAlpha=1;
}
 },
 drawGuest:function(G,ctx,g){
var bob=Math.abs(Math.sin(g.walkPh))*3;
var x=g.x,y=g.y-(g.state==='sit'?0:bob);
var sprs=['guest-1','guest-2','guest-3','guest-4','guest-5'];
if(!this.sprite(ctx,sprs[g.id%5],x-24,y-82,3)){
 this._guestBody(ctx,g,x,y);
}
if(g.vip){ ctx.font='14px Arial'; ctx.textAlign='center'; ctx.fillText('👑',x,y-88); }
if(g.order){
 var bt=1+0.08*Math.sin(this.T*8);
 ctx.globalAlpha=0.92;
 ctx.fillStyle='#ffb84d';
 ctx.beginPath(); ctx.arc(x,y-100,16*bt,0,6.283); ctx.fill();
 ctx.globalAlpha=1;
 ctx.font='16px Arial'; ctx.textAlign='center';
 var d=DRINKS.filter(function(dr){return dr.id===g.order;})[0];
 ctx.fillText(d?d.icon:'🥤',x,y-94);
 ctx.fillStyle='#0a1030';
 ctx.fillRect(x-14,y-86,28,4);
 ctx.fillStyle='#7ef29a'; ctx.fillRect(x-14,y-86,28*(g.orderT/25),4);
}
if(g.state==='sit'&&g.pcWorking){
 ctx.fillStyle='#7ef29a'; ctx.fillRect(x-16,y-96,32,4);
 ctx.fillStyle='#7ef29a'; ctx.fillRect(x-16,y-96,32*Math.max(0,g.payT/g.tariffTime),4);
} else if(g.pat<g.maxPat){
 ctx.fillStyle='#3a2a2a'; ctx.fillRect(x-16,y-96,32,4);
 var mood2=g.pat<g.maxPat*0.25?'#ff5f6d':'#ffc371';
 ctx.fillStyle=mood2;
 ctx.fillRect(x-16,y-96,32*Math.max(0,g.pat/g.maxPat),4);
}
 },
 _guestBody:function(ctx,g,x,y){
var mood='ok';
if(g.pat<g.maxPat*0.25) mood='bad';
else if(g.pat<g.maxPat*0.55) mood='meh';
ctx.strokeStyle='#2a2f3a'; ctx.lineWidth=4; ctx.lineCap='round';
var l=Math.sin(g.walkPh)*7;
ctx.beginPath();
ctx.moveTo(x-5,y-34); ctx.lineTo(x-5+l,y-2);
ctx.moveTo(x+5,y-34); ctx.lineTo(x+5-l,y-2);
ctx.stroke();
ctx.fillStyle=g.shirt;
ctx.fillRect(x-12,y-60,24,28);
ctx.fillStyle='rgba(0,0,0,0.15)'; ctx.fillRect(x-12,y-60,24,6);
var armSw=g.state==='sit'&&g.pcWorking?Math.sin(this.T*12+g.id)*5:Math.sin(g.walkPh+1)*6;
ctx.strokeStyle=g.shirt; ctx.lineWidth=5;
ctx.beginPath();
ctx.moveTo(x-11,y-54); ctx.lineTo(x-17,y-38+armSw*0.4);
ctx.moveTo(x+11,y-54); ctx.lineTo(x+17,y-38-armSw*0.4);
ctx.stroke();
ctx.fillStyle=g.skin;
ctx.beginPath(); ctx.arc(x,y-72,10,0,6.283); ctx.fill();
ctx.fillStyle=g.hair;
ctx.beginPath(); ctx.arc(x,y-75,10,3.34,6.08); ctx.fill();
ctx.fillStyle='#1c2230';
ctx.fillRect(x-5,y-73,3,3); ctx.fillRect(x+2,y-73,3,3);
ctx.strokeStyle='#5c3a28'; ctx.lineWidth=1.6;
ctx.beginPath();
if(mood==='bad'){ ctx.arc(x,y-64,4,3.4,6.0); }
else if(mood==='meh'){ ctx.moveTo(x-3,y-65); ctx.lineTo(x+3,y-65); }
else { ctx.arc(x,y-68,4,0.4,2.7); }
ctx.stroke();
 },
 drawAdmin:function(G,ctx,a){
var x=a.x,y=a.y;
ctx.strokeStyle='#1a1f2e'; ctx.lineWidth=4; ctx.lineCap='round';
var l=Math.sin(a.ph)*7;
ctx.beginPath();
ctx.moveTo(x-5,y-34); ctx.lineTo(x-5+l,y-2);
ctx.moveTo(x+5,y-34); ctx.lineTo(x+5-l,y-2);
ctx.stroke();
ctx.fillStyle='#1d2436'; ctx.fillRect(x-12,y-60,24,28);
ctx.fillStyle='#e8ecf5'; ctx.fillRect(x-5,y-58,10,22);
ctx.strokeStyle='#c23b3b'; ctx.lineWidth=3;
ctx.beginPath(); ctx.moveTo(x,y-56); ctx.lineTo(x,y-40); ctx.stroke();
ctx.strokeStyle='#1d2436'; ctx.lineWidth=5;
ctx.beginPath();
ctx.moveTo(x-11,y-54); ctx.lineTo(x-17,y-38+Math.sin(a.ph+1)*6);
ctx.moveTo(x+11,y-54); ctx.lineTo(x+17,y-38-Math.sin(a.ph+1)*6);
ctx.stroke();
ctx.fillStyle='#f2c9a0';
ctx.beginPath(); ctx.arc(x,y-72,10,0,6.283); ctx.fill();
ctx.fillStyle='#2b2b2b';
ctx.beginPath(); ctx.arc(x,y-75,10,3.34,6.08); ctx.fill();
ctx.fillStyle='#1c2230';
ctx.fillRect(x-5,y-73,3,3); ctx.fillRect(x+2,y-73,3,3);
ctx.font='12px Arial'; ctx.textAlign='center'; ctx.fillText('🕴️',x,y-88);
if(a.state==='fix'){
 ctx.font='18px Arial'; ctx.fillText('🔧',x+22,y-46);
 ctx.strokeStyle='#7ef29a'; ctx.lineWidth=3;
 ctx.beginPath(); ctx.arc(x,y-92,12,-1.57,-1.57+6.283*(a.fixT/8)); ctx.stroke();
 if(Math.random()<0.2) this.spark(a.x,a.y-60);
} else if(Math.random()<0.03) this.float(x,y-90,'🙂','#ff8fb0');
 },
 drawRobot:function(G,ctx,r){
var x=r.x,y=r.y;
ctx.fillStyle='#3b4a7a'; ctx.fillRect(x-14,y-26,28,18);
ctx.fillStyle='#0a1030'; ctx.fillRect(x-10,y-22,20,8);
ctx.fillStyle=Math.sin(this.T*6)>0?'#7ef29a':'#3f8f5a';
ctx.fillRect(x-3,y-21,6,5);
ctx.fillStyle='#1a2248';
ctx.fillRect(x-14,y-9,10,5); ctx.fillRect(x+4,y-9,10,5);
if(r.state==='clean'){
 ctx.font='14px Arial'; ctx.textAlign='center';
 ctx.fillText('🫧',x-8,y-34); ctx.fillText('✨',x+8,y-30);
}
 }
};
Render.init();
