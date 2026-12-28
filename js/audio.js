'use strict';
var Sound={
 ctx:null,userMuted:false,
 ensure:function(){ if(!this.ctx){ try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } },
 beep:function(freq,dur,type,vol){
if(this.userMuted) return; this.ensure(); if(!this.ctx) return;
try{
 var o=this.ctx.createOscillator(),g=this.ctx.createGain();
 o.type=type||'square'; o.frequency.value=freq; g.gain.value=vol||0.05;
 o.connect(g); g.connect(this.ctx.destination);
 var t=this.ctx.currentTime;
 g.gain.setValueAtTime(g.gain.value,t);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.start(t); o.stop(t+dur);
}catch(e){}
 },
 click:function(){this.beep(600,0.06);},
 coin:function(){var s=this;this.beep(880,0.08);setTimeout(function(){s.beep(1320,0.12);},70);},
 buy:function(){var s=this;this.beep(520,0.1);setTimeout(function(){s.beep(780,0.15);},80);},
 error:function(){this.beep(180,0.2,'sawtooth');},
 fix:function(){this.beep(440,0.1,'triangle');},
 win:function(){var s=this;[523,659,784,1046].forEach(function(f,i){setTimeout(function(){s.beep(f,0.15,'triangle');},i*120);});},
 setMuted:function(m){this.userMuted=m;}
};
