'use strict';
var Sound = {
  ctx:null, master:null, userMuted:false, adsMuted:false, musicTimer:null, step:0,
  init:function(){
    if(this.ctx) return;
    try{
      var AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);
      this.musicStart();
    }catch(e){ this.ctx = null; }
  },
  apply:function(){ if(this.master) this.master.gain.value = (this.userMuted || this.adsMuted) ? 0 : 0.6; },
  setMuted:function(v){ this.userMuted = v; this.apply(); },
  setAdsMuted:function(v){ this.adsMuted = v; this.apply(); },
  tone:function(f, dur, type, vol, when){
    if(!this.ctx || this.userMuted || this.adsMuted) return;
    try{
      var t = this.ctx.currentTime + (when||0);
      var o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type||'square'; o.frequency.value = f;
      g.gain.setValueAtTime(vol||0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t+dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t+dur+0.02);
    }catch(e){}
  },
  click:function(){ this.tone(600,0.06,'square',0.10); },
  coin:function(){ this.tone(880,0.07,'sine',0.18); this.tone(1320,0.12,'sine',0.14,0.07); },
  error:function(){ this.tone(180,0.18,'sawtooth',0.16); this.tone(120,0.25,'sawtooth',0.13,0.1); },
  success:function(){ var s=this; [523,659,784].forEach(function(f,i){ s.tone(f,0.12,'triangle',0.16,i*0.09); }); },
  fix:function(){ this.tone(300,0.1,'square',0.13); this.tone(500,0.15,'square',0.13,0.12); },
  musicStart:function(){
    if(this.musicTimer || !this.ctx) return;
    var bass=[110,110,146.8,98], mel=[440,523,392,349,440,523,587,523];
    var self=this;
    this.musicTimer = setInterval(function(){
      var s = self.step;
      self.tone(bass[s%bass.length],0.5,'triangle',0.045);
      self.tone(mel[s%mel.length],0.25,'sine',0.035);
      if(s%2===0) self.tone(bass[s%bass.length]*2,0.1,'square',0.02);
      self.step++;
    }, 500);
  }
};
document.addEventListener('visibilitychange', function(){ if(document.hidden && Sound.master) Sound.master.gain.value = 0; else Sound.apply(); });
