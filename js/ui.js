'use strict';
var UI = {
  toastBox:null, modalEl:null, modalBox:null, bannerEl:null,
  init:function(G){
    this.toastBox = document.getElementById('toasts');
    this.modalEl = document.getElementById('modal');
    this.modalBox = document.getElementById('modal-box');
    this.bannerEl = document.getElementById('banner');
    this.buildTariffs(G);
    this.buildBar(G);
    this.buildShop(G);
    this.buildDonate(G);
    document.getElementById('btn-bonus').addEventListener('click', function(){ Game.claimBonus(); });
    document.getElementById('btn-ad').addEventListener('click', function(){ Game.showAd(); });
    document.getElementById('btn-donate').addEventListener('click', function(){ UI.showDonate(Game); });
    document.getElementById('btn-report').addEventListener('click', function(){ UI.showReport(Game); });
    document.getElementById('btn-ach').addEventListener('click', function(){ UI.showAch(Game); });
    document.getElementById('btn-mute').addEventListener('click', function(){
      Sound.setMuted(!Sound.userMuted);
      document.getElementById('btn-mute').textContent = Sound.userMuted ? '🔇' : '🔊';
    });
    this.modalEl.addEventListener('click', function(e){ if(e.target===UI.modalEl) UI.closeModal(); });
  },
  buildTariffs:function(G){
    var box = document.getElementById('tariffs');
    box.innerHTML = '';
    TARIFFS.forEach(function(tar){
      var b = document.createElement('button');
      b.className = 'itembtn';
      b.id = 'tar-' + tar.id;
      b.innerHTML = '<span class="nm">' + tar.icon + ' ' + tar.name +
        ' <span class="lv">(' + tar.time + 'с)</span></span><span class="pr">' + tar.price + ' ₽</span>';
      b.addEventListener('click', function(){ Game.setTariff(tar.id); });
      box.appendChild(b);
    });
  },
  buildBar:function(G){
    var box = document.getElementById('bar');
    box.innerHTML = '';
    DRINKS.forEach(function(d){
      var b = document.createElement('button');
      b.className = 'itembtn';
      b.id = 'bar-' + d.id;
      b.innerHTML = '<span class="nm">' + d.icon + ' ' + d.name + '</span><span class="pr">+' + d.price + ' ₽</span>';
      b.addEventListener('click', function(){ Game.serveOrder(d.id); });
      box.appendChild(b);
    });
  },
  buildShop:function(G){
    var box = document.getElementById('shop');
    box.innerHTML = '';
    UPGRADES.forEach(function(u){
      var b = document.createElement('button');
      b.className = 'itembtn';
      b.id = 'up-' + u.id;
      b.addEventListener('click', function(){ Game.buyUpgrade(u.id); });
      box.appendChild(b);
    });
  },
  buildDonate:function(G){
    var box = document.getElementById('donateshop');
    box.innerHTML = '';
    DONATE_SPENDS.forEach(function(d){
      var b = document.createElement('button');
      b.className = 'itembtn';
      b.id = 'dn-' + d.id;
      b.addEventListener('click', function(){ Game.spendGems(d.id); });
      box.appendChild(b);
    });
  },
  showDonate:function(G){
    var html = '<h2>💎 Донат-магазин</h2>' +
      '<div class="mrow"><span>Твои самоцветы</span><span class="mval">' + G.gems + ' 💎</span></div>';
    html += '<h3 class="mh">Купить самоцветы</h3>';
    DONATE_PACKS.forEach(function(p){
      html += '<button class="itembtn dp" id="mdbuy-' + p.id + '">' +
        '<span class="nm">' + p.icon + ' ' + p.name + (p.desc ? ' <span class="lv">' + p.desc + '</span>' : '') + '</span>' +
        '<span class="pr">' + p.price + ' ₽</span></button>';
    });
    html += '<h3 class="mh">Потратить самоцветы</h3>';
    DONATE_SPENDS.forEach(function(d){
      var can = G.gems >= d.gems;
      html += '<button class="itembtn dp" id="mdspend-' + d.id + '"' + (can ? '' : ' disabled') + '>' +
        '<span class="nm">' + d.icon + ' ' + d.name + ' <span class="lv">' + d.desc + '</span></span>' +
        '<span class="pr">' + d.gems + ' 💎</span></button>';
    });
    html += '<button class="close" id="mclose">Закрыть</button>';
    this.modal(html);
    DONATE_PACKS.forEach(function(p){
      var el = document.getElementById('mdbuy-' + p.id);
      if(el) el.addEventListener('click', function(){ Game.buyDonatePack(p.id); UI.showDonate(Game); });
    });
    DONATE_SPENDS.forEach(function(d){
      var el = document.getElementById('mdspend-' + d.id);
      if(el) el.addEventListener('click', function(){ Game.spendGems(d.id); UI.showDonate(Game); });
    });
    document.getElementById('mclose').addEventListener('click', function(){ UI.closeModal(); });
  },
  refresh:function(G){
    document.getElementById('ui-money').textContent = Math.floor(G.money) + ' ₽';
    document.getElementById('ui-level').textContent = 'Ур. ' + G.level;
    document.getElementById('ui-rep').textContent = Math.round(G.rep);
    document.getElementById('repfill').style.width = Math.max(2, Math.min(100, G.rep)) + '%';
    TARIFFS.forEach(function(tar){
      var el = document.getElementById('tar-' + tar.id);
      if(!el) return;
      var locked = G.totalEarned < tar.unlock;
      el.disabled = locked;
      el.classList.toggle('active', G.tariff === tar.id);
      if(locked) el.title = 'Откроется, когда всего заработаешь ' + tar.unlock + ' ₽';
    });
    DRINKS.forEach(function(d){
      var el = document.getElementById('bar-' + d.id);
      if(!el) return;
      var locked = G.upg.barlvl < d.bar;
      el.disabled = locked;
      if(locked) el.title = 'Нужен ассортимент бара';
      var need = G.guests.some(function(g){ return g.order === d.id; });
      el.classList.toggle('ordered', need);
    });
    UPGRADES.forEach(function(u){
      var el = document.getElementById('up-' + u.id);
      if(!el) return;
      var lvl = G.upg[u.id];
      var maxed = u.max ? lvl >= u.max : lvl >= 1;
      if(maxed){
        el.disabled = true;
        el.innerHTML = '<span class="nm">' + u.icon + ' ' + u.name + ' <span class="lv">макс.</span></span><span class="pr">✔</span>';
      } else {
        var cost = u.cost * (u.max ? (lvl+1) : 1);
        el.disabled = G.money < cost;
        el.innerHTML = '<span class="nm">' + u.icon + ' ' + u.name + (u.max && u.max>1 ? ' <span class="lv">'+lvl+'/'+u.max+'</span>' : '') +
          '<span class="lv"><br>' + u.desc + '</span></span><span class="pr">' + cost + ' ₽</span>';
      }
    });
    DONATE_SPENDS.forEach(function(d){
      var el = document.getElementById('dn-' + d.id);
      if(!el) return;
      var can = G.gems >= d.gems;
      var active = (d.id==='boost' && G.adBonus) || (d.id==='luck' && G.luck);
      el.disabled = !can || active;
      el.innerHTML = '<span class="nm">' + d.icon + ' ' + d.name + (active ? ' <span class="lv">активен</span>' : '') +
        '</span><span class="pr">' + d.gems + ' 💎</span>';
    });
    var db = document.getElementById('btn-donate');
    if(db) db.title = 'Донат-магазин · у тебя ' + G.gems + ' 💎';
    var bb = document.getElementById('btn-bonus');
    bb.disabled = !Game.bonusReady;
    if(Game.bonusReady) bb.title = 'Забрать ежедневный бонус +500 ₽';
    else bb.title = 'Бонус уже получен — приходи завтра';
  },
  toast:function(msg, cls){
    var t = document.createElement('div');
    t.className = 'toast' + (cls ? ' ' + cls : '');
    t.textContent = msg;
    this.toastBox.appendChild(t);
    setTimeout(function(){
      t.style.transition = 'opacity .4s';
      t.style.opacity = '0';
      setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); }, 450);
    }, 2600);
    while(this.toastBox.children.length > 4) this.toastBox.removeChild(this.toastBox.firstChild);
  },
  modal:function(html){
    this.modalBox.innerHTML = html;
    this.modalEl.classList.remove('hidden');
  },
  closeModal:function(){ this.modalEl.classList.add('hidden'); },
  showReport:function(G){
    var rows = [
      ['💰 Выручка за смену', Math.floor(G.shiftEarned) + ' ₽'],
      ['🏆 Лучшая смена', Math.floor(G.bestShift) + ' ₽'],
      ['💵 Всего заработано', Math.floor(G.totalEarned) + ' ₽'],
      ['🤝 Обслужено гостей', G.served],
      ['😠 Ушло злых', G.angry],
      ['🍹 Продажи бара', G.barSales + ' шт.'],
      ['🏆 Побед в турнирах', G.tourWins]
    ];
    var html = '<h2>📊 Отчёт клуба</h2>';
    rows.forEach(function(r){
      html += '<div class="mrow"><span>' + r[0] + '</span><span class="mval">' + r[1] + '</span></div>';
    });
    html += '<button class="close" id="mclose">Закрыть</button>';
    this.modal(html);
    document.getElementById('mclose').addEventListener('click', function(){ UI.closeModal(); });
  },
  showAch:function(G){
    var html = '<h2>🏅 Достижения (' + G.achs.length + '/' + ACHS.length + ')</h2>';
    ACHS.forEach(function(a){
      var done = G.achs.indexOf(a.id) >= 0;
      html += '<div class="ach' + (done?'':' locked') + '"><span class="ai">' + a.icon + '</span>' +
        '<span><span class="an">' + a.name + '</span><br><span class="ad">' + a.desc + '</span></span>' +
        '<span class="ast">' + (done?'✅':'🔒') + '</span></div>';
    });
    html += '<button class="close" id="mclose">Закрыть</button>';
    this.modal(html);
    document.getElementById('mclose').addEventListener('click', function(){ UI.closeModal(); });
  },
  banner:function(html){
    if(html === null){ this.bannerEl.classList.add('hidden'); this.bannerEl.innerHTML=''; return; }
    this.bannerEl.innerHTML = html;
    this.bannerEl.classList.remove('hidden');
  }
};
