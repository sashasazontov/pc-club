'use strict';
var Game = {
  money:1000, rep:50, level:1, totalEarned:0,
  upg:{neon:0, vip:0, internet:0, barlvl:0},
  tariff:'basic',
  guests:[], pcs:[], particles:[],
  spawnTimer:2, tourTimer:80, tournament:null,
  served:0, angry:0, barSales:0, tourWins:0, fixes:0,
  shiftEarned:0, bestShift:0,
  achs:[], fullhouse:false,
  bonusReady:false, bonusDate:'',
  adBonus:false, adWatching:false,
  gems:0, luck:false,
  bonusReadyUI:false,

  newGame:function(){
    this.makePCs();
  },
  makePCs:function(){
    this.pcs = [];
    for(var i=0;i<6;i++){
      this.pcs.push({x:Render.PC_POS[i][0], y:Render.PC_POS[i][1], broken:false, guest:null});
    }
  },
  load:function(){
    var s = null;
    try{ s = JSON.parse(localStorage.getItem(SAVE_KEY)); }catch(e){ s = null; }
    if(s && typeof s === 'object'){
      this.money = (typeof s.money === 'number') ? s.money : 1000;
      this.rep = (typeof s.rep === 'number') ? s.rep : 50;
      this.totalEarned = (typeof s.totalEarned === 'number') ? s.totalEarned : 0;
      this.upg = s.upg || {neon:0,vip:0,internet:0,barlvl:0};
      this.served = s.served || 0;
      this.angry = s.angry || 0;
      this.barSales = s.barSales || 0;
      this.tourWins = s.tourWins || 0;
      this.fixes = s.fixes || 0;
      this.bestShift = s.bestShift || 0;
      this.achs = s.achs || [];
      this.bonusDate = s.bonusDate || '';
      this.tariff = s.tariff || 'basic';
      this.gems = (typeof s.gems === 'number') ? s.gems : 0;
      this.fullhouse = false;
    }
    var today = new Date().toISOString().slice(0,10);
    this.bonusReady = (this.bonusDate !== today);
    this.makePCs();
    this.recalcLevel();
  },
  save:function(){
    try{
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        money:this.money, rep:this.rep, totalEarned:this.totalEarned,
        upg:this.upg, served:this.served, angry:this.angry,
        barSales:this.barSales, tourWins:this.tourWins, fixes:this.fixes,
        bestShift:this.bestShift, achs:this.achs, bonusDate:this.bonusDate, tariff:this.tariff,
        gems:this.gems
      }));
    }catch(e){}
  },
  recalcLevel:function(){
    var lvl = 1;
    for(var i=0;i<LEVELS.length;i++){ if(this.totalEarned >= LEVELS[i]) lvl = i+1; }
    this.level = Math.min(lvl, LEVELS.length);
  },
  tariffById:function(id){
    for(var i=0;i<TARIFFS.length;i++) if(TARIFFS[i].id===id) return TARIFFS[i];
    return TARIFFS[0];
  },
  setTariff:function(id){
    var t = this.tariffById(id);
    if(this.totalEarned < t.unlock){ UI.toast('🔒 Тариф «'+t.name+'» откроется при '+t.unlock+' ₽ заработка'); Sound.error(); return; }
    this.tariff = id;
    Sound.click();
    UI.toast('Выбран тариф «'+t.name+'»: '+t.price+' ₽ за '+t.time+' с');
    UI.refresh(this);
    this.save();
  },
  freePC:function(){
    for(var i=0;i<this.pcs.length;i++) if(!this.pcs[i].broken && !this.pcs[i].guest) return this.pcs[i];
    return null;
  },
  spawnGuest:function(){
    var waiting = this.guests.filter(function(g){ return g.state==='walk'||g.state==='wait'; }).length;
    if(waiting >= 6) return;
    var isVip = this.upg.vip>0 && Math.random() < 0.15;
    var idx = Math.floor(Math.random()*FACES.length);
    var g = {
      x:26, y:455+Math.random()*30, tx:26, ty:455,
      pc:null, state:'walk', t:Math.random()*6,
      color:CLOTHES[Math.floor(Math.random()*CLOTHES.length)],
      face:FACES[idx], vip:isVip,
      tariffName:this.tariffById(this.tariff).name,
      sessionLeft:0, sessionTime:0,
      patience:100, order:null, orderIcon:'', orderT:0,
      payTag:null, qIndex:-1
    };
    this.guests.push(g);
  },
  sendToPC:function(g){
    var pc = this.freePC();
    if(!pc){ g.state='wait'; return; }
    g.pc = pc;
    g.tx = pc.x + 85;
    g.ty = pc.y + 100;
    g.state = 'walk';
  },
  sitGuest:function(g){
    var t = this.tariffById(this.tariff);
    g.state = 'sit';
    g.tariffId = this.tariff;
    g.sessionTime = t.time;
    g.sessionLeft = t.time;
    g.payTag = t.name;
    this.spawnTimer = this.nextSpawnDelay()*0.6;
    if(this.upg.vip>0 && g.vip){
      UI.toast('👑 VIP-гость сел за ПК — оплата ×2!', 'gold');
      Sound.success();
    }
  },
  nextSpawnDelay:function(){
    var base = (this.upg.neon>0) ? 3.2 : 4.6;
    base -= Math.min(1.2, (this.level-1)*0.15);
    return Math.max(1.6, base) * (0.7 + Math.random()*0.6);
  },
  payGuest:function(g){
    var t = this.tariffById(g.tariffId || this.tariff);
    var pay = t.price * (g.vip?2:1) * (this.adBonus?2:1);
    this.money += pay;
    this.shiftEarned += pay;
    this.totalEarned += pay;
    this.adBonus = false;
    this.served++;
    this.rep = Math.min(100, this.rep + 1);
    for(var i=0;i<7;i++){
      this.particles.push({x:g.pc.x+85, y:g.pc.y-30, vx:(Math.random()-0.5)*60, vy:-80-Math.random()*60, life:40});
    }
    Sound.coin();
    UI.toast('💰 +'+pay+' ₽ ('+g.tariffName+(g.vip?' ×2 VIP':'')+')');
    if(Math.random()<0.12){ g.pc.broken = true; }
    g.pc.guest = null;
    g.pc = null;
    g.state = 'leave';
    g.tx = 30; g.ty = 470;
    g.payTag = null;
    this.recalcLevel();
  },
  serveOrder:function(id){
    var drink = null;
    for(var i=0;i<DRINKS.length;i++) if(DRINKS[i].id===id) drink = DRINKS[i];
    if(!drink) return;
    var target = null;
    for(var j=0;j<this.guests.length;j++){
      if(this.guests[j].order===id && this.guests[j].state==='sit'){ target = this.guests[j]; break; }
    }
    if(!target){
      UI.toast('Сейчас такой заказ не нужен', '');
      Sound.click();
      return;
    }
    this.money += drink.price;
    this.shiftEarned += drink.price;
    this.totalEarned += drink.price;
    this.barSales++;
    target.order = null; target.orderIcon=''; target.orderT = 0;
    this.rep = Math.min(100, this.rep+1);
    for(var k=0;k<5;k++){
      this.particles.push({x:target.x, y:target.y-40, vx:(Math.random()-0.5)*60, vy:-60-Math.random()*50, life:40});
    }
    Sound.coin();
    UI.toast('🍹 Продано: '+drink.icon+' '+drink.name+' +'+drink.price+' ₽', 'gold');
    this.recalcLevel();
    this.checkAch();
    this.save();
  },
  buyUpgrade:function(id){
    var u = null;
    for(var i=0;i<UPGRADES.length;i++) if(UPGRADES[i].id===id) u = UPGRADES[i];
    if(!u) return;
    var lvl = this.upg[id];
    var maxed = u.max ? lvl>=u.max : lvl>=1;
    if(maxed) return;
    var cost = u.cost * (u.max ? (lvl+1) : 1);
    if(this.money < cost){ UI.toast('Не хватает денег: нужно '+cost+' ₽', 'red'); Sound.error(); return; }
    this.money -= cost;
    this.upg[id] = lvl+1;
    Sound.success();
    UI.toast(u.icon+' '+u.name+' — куплено!');
    if(id==='vip') UI.toast('👑 VIP-гости теперь приходят в клуб', 'gold');
    this.checkAch();
    UI.refresh(this);
    this.save();
  },
  fixPC:function(pc){
    if(!pc || !pc.broken) return;
    if(this.money < 150){ UI.toast('Починка стоит 150 ₽ — не хватает денег', 'red'); Sound.error(); return; }
    this.money -= 150;
    pc.broken = false;
    this.fixes++;
    Sound.fix();
    UI.toast('🔧 ПК починен за 150 ₽');
    this.checkAch();
    UI.refresh(this);
    this.save();
  },
  claimBonus:function(){
    if(!this.bonusReady){ UI.toast('🎁 Бонус уже получен, приходи завтра'); return; }
    this.money += 500;
    this.bonusReady = false;
    this.bonusDate = new Date().toISOString().slice(0,10);
    Sound.success();
    UI.toast('🎁 Ежедневный бонус: +500 ₽!', 'gold');
    UI.refresh(this);
    this.save();
  },
  showAd:function(){
    var self = this;
    if(this.adWatching){ return; }
    SDK.showAd(function(){
      self.adBonus = true;
      Sound.apply();
      UI.toast('🎬 Реклама просмотрена: следующий гость платит ×2!', 'gold');
      UI.refresh(self);
    });
  },
  startTournament:function(){
    var busy = 0;
    for(var i=0;i<this.pcs.length;i++) if(this.pcs[i].guest) busy++;
    var prize = 300 + busy*150;
    this.tournament = {active:true, timer:20, prize:prize, joined:false};
    Sound.success();
    UI.toast('🏆 Турнир по CS2! Приз '+prize+' ₽', 'gold');
  },
  tournamentBanner:function(){
    var T = this.tournament;
    if(!T || !T.active){ UI.banner(null); return; }
    var html = '<div class="bt">🏆 Турнир по CS2</div>' +
      '<div class="bs">Приз '+T.prize+' ₽ · осталось '+Math.ceil(T.timer)+' с</div>';
    if(!T.joined){
      html += '<button id="tourJoin">Участвовать (−200 ₽)</button>';
    } else {
      html += '<div class="bs">Ты участвуешь! Итог через '+Math.ceil(T.timer)+' с…</div>';
    }
    UI.banner(html);
    var btn = document.getElementById('tourJoin');
    if(btn){
      btn.addEventListener('click', function(){ Game.joinTournament(); });
    }
  },
  joinTournament:function(){
    var T = this.tournament;
    if(!T || !T.active || T.joined) return;
    if(this.money < 200){ UI.toast('Взнос 200 ₽ — не хватает денег', 'red'); Sound.error(); return; }
    this.money -= 200;
    T.joined = true;
    Sound.click();
    UI.refresh(this);
  },
  resolveTournament:function(){
    var T = this.tournament;
    if(!T || !T.joined){ this.tournament = null; UI.banner(null); return; }
    var chance = 0.3 + this.upg.internet*0.1 + this.rep/500 + (this.luck ? 0.2 : 0);
    if(Math.random() < chance){
      this.money += T.prize;
      this.tourWins++;
      this.rep = Math.min(100, this.rep+5);
      Sound.success();
      UI.toast('🏆 ПОБЕДА В ТУРНИРЕ! +'+T.prize+' ₽, +5 репутации', 'gold');
    } else {
      this.rep = Math.max(0, this.rep-1);
      Sound.error();
      UI.toast('Турнир проигран. В следующий раз повезёт! (шанс был '+Math.round(chance*100)+'%)', 'red');
    }
    this.tournament = null;
    this.luck = false;
    this.tourTimer = 75 + Math.random()*45;
    this.recalcLevel();
    this.checkAch();
    UI.refresh(this);
    this.save();
  },
  buyDonatePack:function(id){
    var p = null;
    for(var i=0;i<DONATE_PACKS.length;i++) if(DONATE_PACKS[i].id===id) p = DONATE_PACKS[i];
    if(!p) return;
    /* ДЕМО-режим: самоцветы выдаются сразу и бесплатно.
       Для реальных покупок в Яндекс Играх подключи sdk.getPayments().purchase(p.id)
       и начисляй p.gems в колбэке onSuccess. */
    this.gems += p.gems;
    Sound.success();
    UI.toast(p.icon+' Куплено: '+p.gems+' самоцветов!', 'gold');
    UI.refresh(this);
    this.save();
  },
  spendGems:function(id){
    var d = null;
    for(var i=0;i<DONATE_SPENDS.length;i++) if(DONATE_SPENDS[i].id===id) d = DONATE_SPENDS[i];
    if(!d) return;
    if(this.gems < d.gems){ UI.toast('💎 Не хватает самоцветов: нужно '+d.gems, 'red'); Sound.error(); return; }
    if(id==='boost'){
      if(this.adBonus){ UI.toast('⚡ Буст уже активен'); return; }
      this.gems -= d.gems;
      this.adBonus = true;
      UI.toast('⚡ Буст ×2 активен: следующий гость платит ×2!', 'gold');
    } else if(id==='cash'){
      this.gems -= d.gems;
      this.money += d.amount;
      this.shiftEarned += d.amount;
      this.totalEarned += d.amount;
      for(var k=0;k<8;k++){
        this.particles.push({x:480, y:300, vx:(Math.random()-0.5)*120, vy:-120-Math.random()*80, life:40});
      }
      UI.toast('💵 Пачка купюр: +'+d.amount+' ₽!', 'gold');
    } else if(id==='luck'){
      if(this.luck){ UI.toast('🍀 Удача уже активна'); return; }
      this.gems -= d.gems;
      this.luck = true;
      UI.toast('🍀 Удача турнира: шанс победы +20% до конца смены!', 'gold');
    }
    Sound.success();
    this.recalcLevel();
    UI.refresh(this);
    this.save();
  },
  checkAch:function(){
    var self = this;
    ACHS.forEach(function(a){
      if(self.achs.indexOf(a.id)>=0) return;
      if(a.check(self)){
        self.achs.push(a.id);
        UI.toast(a.icon+' Достижение: «'+a.name+'»!', 'gold');
        Sound.success();
      }
    });
  },
  update:function(dt){
    this.spawnTimer -= dt;
    if(this.spawnTimer <= 0){
      this.spawnGuest();
      this.spawnTimer = this.nextSpawnDelay();
    }
    var i, g;
    for(i=this.guests.length-1;i>=0;i--){
      g = this.guests[i];
      g.t += dt;
      if(g.state==='walk'){
        var dx = g.tx-g.x, dy = g.ty-g.y;
        var dist = Math.sqrt(dx*dx+dy*dy);
        var sp = 90*dt;
        if(dist <= sp){
          g.x = g.tx; g.y = g.ty;
          if(g.pc){ this.sitGuest(g); } else { g.state='leave'; g.tx=30; g.ty=470; }
        } else {
          g.x += dx/dist*sp; g.y += dy/dist*sp;
        }
      } else if(g.state==='wait'){
        g.patience -= dt*2;
        if(g.patience <= 0){
          g.state='leave'; g.tx=30; g.ty=470;
          this.angry++;
          this.rep = Math.max(0, this.rep-2);
          UI.toast('😠 Гость ушёл злым: −2 репутации', 'red');
          Sound.error();
        }
      } else if(g.state==='sit'){
        if(g.order){
          g.orderT -= dt;
          if(g.orderT <= 0){
            g.order = null; g.orderIcon='';
            this.rep = Math.max(0, this.rep-3);
            UI.toast('Заказ не выполнен вовремя: −3 репутации', 'red');
          }
        } else if(g.sessionLeft < g.sessionTime*0.7 && Math.random() < dt*0.12){
          var avail = DRINKS.filter(function(d){ return d.bar <= Game.upg.barlvl; });
          var d = avail[Math.floor(Math.random()*avail.length)];
          g.order = d.id; g.orderIcon = d.icon; g.orderT = 15;
          UI.toast(d.icon+' Гость заказал: '+d.name);
        }
        g.sessionLeft -= dt;
        if(g.sessionLeft <= 0){ this.payGuest(g); }
      } else if(g.state==='leave'){
        var dx2 = g.tx-g.x, dy2 = g.ty-g.y;
        var d2 = Math.sqrt(dx2*dx2+dy2*dy2);
        if(d2 <= 90*dt || g.x < 34){ this.guests.splice(i,1); continue; }
        g.x += dx2/d2*90*dt; g.y += dy2/d2*90*dt;
      }
    }
    for(i=this.guests.length-1;i>=0;i--){
      g = this.guests[i];
      if(g.state==='wait'){
        var sent = false;
        for(var j=0;j<i;j++){
          if(this.guests[j].state!=='wait' && this.guests[j].pc===null) { sent = true; break; }
        }
        if(!sent){
          var pc = this.freePC();
          if(pc){ g.pc = pc; g.tx = pc.x+85; g.ty = pc.y+100; g.state='walk'; }
        }
        break;
      }
    }
    for(i=this.particles.length-1;i>=0;i--){
      var p = this.particles[i];
      p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 200*dt; p.life -= dt*40;
      if(p.life <= 0) this.particles.splice(i,1);
    }
    var busyCount = 0;
    for(i=0;i<this.pcs.length;i++) if(this.pcs[i].guest) busyCount++;
    if(busyCount === 6) this.fullhouse = true;
    if(!this.tournament){
      this.tourTimer -= dt;
      if(this.tourTimer <= 0){
        if(busyCount >= 3){ this.startTournament(); }
        else { this.tourTimer = 20 + Math.random()*20; }
      }
    } else {
      this.tournament.timer -= dt;
      if(this.tournament.timer <= 0) this.resolveTournament();
    }
    this.checkAch();
  },
  shiftEnd:function(){
    if(this.shiftEarned > this.bestShift) this.bestShift = Math.floor(this.shiftEarned);
    this.shiftEarned = 0;
    this.save();
  }
};

var SDK = {
  ya:null,
  init:function(){
    var self = this;
    if(window.YaGames){
      window.YaGames.init().then(function(sdk){
        self.ya = sdk;
        try{ sdk.Features.LoadingAPI.ready(); }catch(e){}
      }).catch(function(){});
    }
  },
  showAd:function(cb){
    var self = this;
    if(this.ya && this.ya.adv && this.ya.adv.showRewardedVideo){
      this.ya.adv.showRewardedVideo({
        callbacks:{
          onOpen:function(){ Sound.setAdsMuted(true); },
          onClose:function(){ Sound.setAdsMuted(false); cb(true); },
          onRewarded:function(){}
        }
      });
    } else {
      Game.adWatching = true;
      UI.toast('🎬 Показ рекламы…');
      setTimeout(function(){
        Game.adWatching = false;
        Sound.setAdsMuted(false);
        cb(true);
      }, 2000);
    }
  }
};

(function(){
  Render.init();
  Game.load();
  UI.init(Game);
  SDK.init();
  Sound.init();
  UI.refresh(Game);
  var cv = document.getElementById('cv');
  cv.addEventListener('click', function(e){
    var pt = Render.toCanvas(e);
    for(var i=0;i<Game.pcs.length;i++){
      var pc = Game.pcs[i];
      if(!pc.broken) continue;
      if(pt.x >= pc.x && pt.x <= pc.x+Render.PC_W && pt.y >= pc.y-75 && pt.y <= pc.y+Render.PC_H){
        Game.fixPC(pc);
        return;
      }
    }
  });
  document.addEventListener('visibilitychange', function(){
    if(document.hidden) Game.shiftEnd();
  });
  window.addEventListener('beforeunload', function(){ Game.shiftEnd(); });
  setInterval(function(){ Game.save(); }, 5000);
  setInterval(function(){ UI.refresh(Game); Game.tournamentBanner(); }, 400);
  var last = performance.now();
  function loop(now){
    var dt = Math.min(0.05, (now-last)/1000);
    last = now;
    Render.t += dt;
    Game.update(dt);
    Render.draw(Game);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
