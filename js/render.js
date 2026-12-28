'use strict';
var Render = {
  cv:null, ctx:null, t:0,
  PC_POS:[[120,170],[330,170],[540,170],[120,360],[330,360],[540,360]],
  PC_W:170, PC_H:80,
  init:function(){
    this.cv = document.getElementById('cv');
    this.ctx = this.cv.getContext('2d');
  },
  toCanvas:function(e){
    var r = this.cv.getBoundingClientRect();
    return { x:(e.clientX-r.left)*this.cv.width/r.width, y:(e.clientY-r.top)*this.cv.height/r.height };
  },
  rr:function(c,x,y,w,h,r){
    c.beginPath();
    c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath();
  },
  draw:function(G){
    var c=this.ctx, t=this.t;
    c.clearRect(0,0,960,540);
    this.drawFloor(c,t);
    this.drawSign(c,t,G);
    this.drawVIP(c,t,G);
    this.drawBar(c,t,G);
    this.drawDoor(c,t);
    for(var i=0;i<G.pcs.length;i++) this.drawPC(c,G.pcs[i],t);
    for(var j=0;j<G.guests.length;j++) this.drawGuest(c,G.guests[j],t);
    for(var k=0;k<G.particles.length;k++) this.drawCoin(c,G.particles[k]);
  },
  drawFloor:function(c,t){
    var g=c.createLinearGradient(0,0,0,540);
    g.addColorStop(0,'#0d1130'); g.addColorStop(1,'#080a18');
    c.fillStyle=g; c.fillRect(0,0,960,540);
    c.strokeStyle='rgba(45,226,255,0.07)'; c.lineWidth=1;
    for(var x=0;x<=960;x+=60){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,540); c.stroke(); }
    for(var y=0;y<=540;y+=60){ c.beginPath(); c.moveTo(0,y); c.lineTo(960,y); c.stroke(); }
    c.fillStyle='rgba(45,226,255,0.03)';
    for(var i=0;i<5;i++){
      var fy=((t*20+i*120)%660)-60;
      c.fillRect(0,fy,960,8);
    }
  },
  drawSign:function(c,t,G){
    var flick = 1;
    if(G.upg.neon>0){
      flick = 0.85 + 0.15*Math.sin(t*6) + (Math.random()<0.02 ? -0.5 : 0);
      c.shadowColor='#ff2d95'; c.shadowBlur=30*flick;
    } else {
      c.shadowColor='#552244'; c.shadowBlur=10;
    }
    c.font='bold 46px "PT Sans", Arial';
    c.textAlign='center';
    c.fillStyle='rgba(255,45,149,'+(G.upg.neon>0?0.95*flick:0.5)+')';
    c.fillText('LOCKER', 480, 58);
    c.shadowBlur=0;
    c.font='13px "PT Sans", Arial';
    c.fillStyle='rgba(45,226,255,'+(G.upg.neon>0?0.9:0.45)+')';
    c.fillText('P R O   C L U B', 480, 82);
    c.textAlign='left';
  },
  drawVIP:function(c,t,G){
    if(G.upg.vip<1){
      c.font='22px "PT Sans", Arial'; c.textAlign='center';
      c.fillStyle='rgba(139,149,201,0.5)';
      c.fillText('🔒 VIP-зона: открой в магазине', 860, 130);
      c.textAlign='left';
      return;
    }
    var pulse = 0.5+0.5*Math.sin(t*3);
    c.fillStyle='rgba(255,209,102,'+(0.08+0.05*pulse)+')';
    this.rr(c,760,30,190,150,10); c.fill();
    c.strokeStyle='#ffd166'; c.lineWidth=2;
    c.shadowColor='#ffd166'; c.shadowBlur=14;
    this.rr(c,760,30,190,150,10); c.stroke();
    c.shadowBlur=0;
    c.font='bold 16px "PT Sans", Arial'; c.textAlign='center';
    c.fillStyle='#ffd166';
    c.fillText('VIP', 855, 60);
    c.font='22px "PT Sans", Arial';
    c.fillText('🛋️', 810, 105); c.fillText('🛋️', 900, 105);
    c.fillStyle='rgba(255,209,102,'+(0.5+0.5*pulse)+')';
    c.fillText('✨', 855, 100);
    c.textAlign='left';
  },
  drawBar:function(c,t,G){
    c.fillStyle='#141a36';
    this.rr(c,760,220,190,170,10); c.fill();
    c.strokeStyle='#26305c'; c.lineWidth=2; this.rr(c,760,220,190,170,10); c.stroke();
    c.fillStyle='#1c2350'; c.fillRect(770,270,170,14);
    var bottles=['🥤','⚡','🥃','☕'];
    for(var i=0;i<4;i++){
      c.font='26px "PT Sans", Arial';
      c.fillText(bottles[i], 790+i*40, 262);
    }
    c.font='bold 13px "PT Sans", Arial';
    c.fillStyle='#2de2ff';
    c.fillText('БАР', 835, 300);
    var glow = 0.4+0.3*Math.sin(t*2.5);
    c.fillStyle='rgba(45,226,255,'+glow.toFixed(2)+')';
    c.fillRect(770,310,170,3);
    c.font='12px "PT Sans", Arial';
    c.fillStyle='#8b95c9';
    c.fillText('уровень бара: '+G.upg.barlvl, 775, 335);
  },
  drawDoor:function(c,t){
    var pulse = 0.5+0.5*Math.sin(t*2);
    c.fillStyle='#0e1230'; c.fillRect(8,430,54,96);
    c.strokeStyle='rgba(57,255,136,'+(0.4+0.6*pulse).toFixed(2)+')';
    c.lineWidth=2; c.strokeRect(8,430,54,96);
    c.font='20px "PT Sans", Arial'; c.textAlign='center';
    c.fillStyle='rgba(57,255,136,'+(0.5+0.5*pulse).toFixed(2)+')';
    c.fillText('➡', 35, 485);
    c.font='11px "PT Sans", Arial';
    c.fillStyle='#39ff88';
    c.fillText('ВХОД', 35, 512);
    c.textAlign='left';
  },
  drawPC:function(c,pc,t){
    var x=pc.x, y=pc.y, w=this.PC_W, h=this.PC_H;
    var col = pc.broken ? '#ff3355' : (pc.guest ? '#39ff88' : '#2d7dff');
    c.save();
    c.shadowColor=col; c.shadowBlur=pc.broken?16:10;
    c.fillStyle='#1b2140';
    this.rr(c,x,y,w,h,8); c.fill();
    c.strokeStyle=col; c.lineWidth=2;
    this.rr(c,x,y,w,h,8); c.stroke();
    c.restore();
    c.fillStyle='#0b0e1c';
    this.rr(c,x+40,y-50,90,52,5); c.fill();
    c.strokeStyle='#3a4370'; c.lineWidth=2;
    this.rr(c,x+40,y-50,90,52,5); c.stroke();
    c.beginPath(); c.moveTo(x+85,y+2); c.lineTo(x+85,y+14); c.strokeStyle='#3a4370'; c.stroke();
    if(pc.broken){
      c.font='30px "PT Sans", Arial'; c.textAlign='center';
      c.fillText('💀', x+85, y-16);
      var smoke=0.5+0.5*Math.sin(t*8);
      c.fillStyle='rgba(255,51,85,'+(0.2+0.2*smoke).toFixed(2)+')';
      c.beginPath(); c.arc(x+85,y-60,7+3*smoke,0,Math.PI*2); c.fill();
      c.font='11px "PT Sans", Arial';
      c.fillStyle='#ff3355'; c.textAlign='center';
      c.fillText('КЛИК — починить', x+85, y-72);
    } else if(pc.guest){
      var g=pc.guest;
      var colors=['#ff2d95','#2de2ff','#39ff88','#ffd166'];
      c.save();
      c.beginPath(); c.rect(x+44,y-46,82,44); c.clip();
      for(var i=0;i<4;i++){
        var bw=60+18*Math.sin(t*2+i*1.7);
        c.fillStyle=colors[i];
        c.globalAlpha=0.35;
        c.fillRect(x+46, y-44+i*11, bw, 8);
      }
      c.globalAlpha=1;
      var scan=((t*60)%50);
      c.fillStyle='rgba(255,255,255,0.08)';
      c.fillRect(x+44,y-46+scan,82,2);
      c.restore();
      c.font='bold 11px "PT Sans", Arial'; c.textAlign='center';
      c.fillStyle=col;
      c.fillText(Math.ceil(g.sessionLeft)+' с', x+85, y+34);
    } else {
      c.font='11px "PT Sans", Arial'; c.textAlign='center';
      c.fillStyle='rgba(45,226,255,0.55)';
      c.fillText('LOCKER OS', x+85, y-20);
    }
    c.fillStyle='#2a3160';
    this.rr(c,x+w-30,y+10,22,50,4); c.fill();
    c.font='bold 12px "PT Sans", Arial'; c.textAlign='center';
    c.fillStyle='#8b95c9';
    if(pc.guest){ c.fillText(pc.guest.tariffName, x+85, y+68); }
    c.textAlign='left';
  },
  drawGuest:function(c,g,t){
    var sit = g.state==='sit' || g.state==='leave2';
    var bob = sit ? 0 : Math.sin(g.t*10)*3;
    var x=g.x, y=g.y+bob*0.3;
    c.fillStyle='rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(x,y+22,14,5,0,0,Math.PI*2); c.fill();
    var step = sit?0:Math.sin(g.t*14)*5;
    c.fillStyle='#22284a';
    c.fillRect(x-8, y+8+step, 5, 12);
    c.fillRect(x+3, y+8-step, 5, 12);
    c.fillStyle=g.color;
    this.rr(c,x-12,y-14,24,26,7); c.fill();
    c.fillStyle='#f1c27d';
    c.beginPath(); c.arc(x,y-22,10,0,Math.PI*2); c.fill();
    c.font='13px "PT Sans", Arial'; c.textAlign='center';
    c.fillText(g.face, x, y-18);
    if(g.vip){
      c.font='14px "PT Sans", Arial';
      c.fillText('👑', x, y-36);
    }
    if(!sit){
      var face = g.patience>60?'😊':(g.patience>30?'😐':'😠');
      c.font='15px "PT Sans", Arial';
      c.fillText(face, x, y-34);
    }
    if(g.order){
      c.fillStyle='#e8ecff';
      this.rr(c,x-16,y-58,32,22,8); c.fill();
      c.beginPath(); c.moveTo(x-4,y-36); c.lineTo(x+4,y-36); c.lineTo(x,y-30); c.closePath(); c.fill();
      c.font='14px "PT Sans", Arial';
      c.fillText(g.orderIcon, x, y-42);
    }
    if(sit && g.payTag){
      c.font='bold 11px "PT Sans", Arial';
      c.fillStyle='#ffd166';
      c.fillText(g.payTag, x, y+38);
    }
    c.textAlign='left';
  },
  drawCoin:function(c,p){
    c.save();
    c.globalAlpha=Math.max(0,Math.min(1,p.life/40));
    c.fillStyle='#ffd166';
    c.beginPath(); c.arc(p.x,p.y,5,0,Math.PI*2); c.fill();
    c.fillStyle='#a67b00';
    c.font='bold 8px "PT Sans", Arial'; c.textAlign='center';
    c.fillText('₽', p.x, p.y+3);
    c.restore();
    c.textAlign='left';
  }
};
