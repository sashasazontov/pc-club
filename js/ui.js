'use strict';
var UI={
 toastBox:null,modalEl:null,modalBox:null,bannerEl:null,
 init:function(G){
this.toastBox=document.getElementById('toasts');
this.modalEl=document.getElementById('modal');
this.modalBox=document.getElementById('modal-box');
this.bannerEl=document.getElementById('banner');
this.buildTariffs(G); this.buildBar(G); this.buildShop(G); this.buildDonate(G);
document.getElementById('btn-bonus').addEventListener('click',function(){ Game.claimBonus(); });
document.getElementById('btn-ad').addEventListener('click',function(){ Game.showAd(); });
document.getElementById('btn-donate').addEventListener('click',function(){ UI.showDonate(Game); });
document.getElementById('btn-report').addEventListener('click',function(){ UI.showReport(Game); });
document.getElementById('btn-ach').addEventListener('click',function(){ UI.showAch(Game); });
document.getElementById('btn-mute').addEventListener('click',function(){
 Sound.setMuted(!Sound.userMuted);
 document.getElementById('btn-mute').textContent=Sound.userMuted?'🔇':'🔊';
});
this.modalEl.addEventListener('click',function(e){ if(e.target===UI.modalEl) UI.closeModal(); });
 },
 buildTariffs:function(G){
var box=document.getElementById('tariffs'); box.innerHTML='';
TARIFFS.forEach(function(tar){
 var b=document.createElement('button');
 b.className='itembtn'; b.id='tar-'+tar.id;
 b.innerHTML='<span class="nm">'+tar.icon+' '+tar.name+' <span class="lv">('+tar.time+'с)</span></span><span class="pr">'+tar.price+' ₽</span>';
 b.addEventListener('click',function(){ Game.setTariff(tar.id); });
 box.appendChild(b);
});
 },
 buildBar:function(G){
var box=document.getElementById('bar'); box.innerHTML='';
DRINKS.forEach(function(d){
 var b=document.createElement('button');
 b.className='itembtn'; b.id='bar-'+d.id;
 b.innerHTML='<span class="nm">'+d.icon+' '+d.name+'</span><span class="pr">+'+d.price+' ₽</span>';
 b.addEventListener('click',function(){ Game.serveOrder(d.id); });
 box.appendChild(b);
});
 },
 buildShop:function(G){
var box=document.getElementById('shop'); box.innerHTML='';
UPGRADES.forEach(function(u){
 var b=document.createElement('button');
 b.className='itembtn'; b.id='up-'+u.id;
 b.addEventListener('click',function(){ Game.buyUpgrade(u.id); });
 box.appendChild(b);
});
 },
 buildDonate:function(G){
var box=document.getElementById('donateshop'); box.innerHTML='';
DONATE_ITEMS.forEach(function(it){
 var b=document.createElement('button');
 b.className='itembtn'; b.id='don-'+it.id;
 b.innerHTML='<span class="nm">'+it.icon+' '+it.name+'</span><span class="pr">'+it.cost+' 💎</span>';
 b.addEventListener('click',function(){ Game.buyItem(it.id); });
 box.appendChild(b);
});
var b2=document.createElement('button');
b2.className='itembtn'; b2.id='don-more';
b2.innerHTML='<span class="nm">💎 Купить самоцветы</span><span class="pr">→</span>';
b2.addEventListener('click',function(){ UI.showDonate(Game); });
box.appendChild(b2);
 },
 refresh:function(G){
document.getElementById('ui-money').textContent=Math.floor(G.money)+' ₽';
document.getElementById('ui-level').textContent='Ур. '+G.level;
document.getElementById('ui-rep').textContent=Math.round(G.rep);
document.getElementById('repfill').style.width=Math.max(2,Math.min(100,G.rep))+'%';
var bd=document.getElementById('btn-donate');
if(bd) bd.textContent='💎'+G.gems;
TARIFFS.forEach(function(tar){
 var el=document.getElementById('tar-'+tar.id); if(!el) return;
 var locked=G.totalEarned<tar.unlock;
 el.disabled=locked;
 el.classList.toggle('active',G.tariff===tar.id);
 if(locked) el.title='Откроется, когда всего заработаешь '+tar.unlock+' ₽';
});
DRINKS.forEach(function(d){
 var el=document.getElementById('bar-'+d.id); if(!el) return;
 var locked=G.upg.bar<d.bar;
 el.disabled=locked;
 if(locked) el.title='Нужен ассортимент бара';
 var need=G.guests.some(function(g){ return g.order===d.id; });
 el.classList.toggle('ordered',need);
});
UPGRADES.forEach(function(u){
 var el=document.getElementById('up-'+u.id); if(!el) return;
 var lvl=G.upg[u.id];
 var maxed=u.max?lvl>=u.max:lvl>=1;
 if(maxed){ el.disabled=true; el.innerHTML='<span class="nm">'+u.icon+' '+u.name+' <span class="lv">макс.</span></span><span class="pr">✔</span>'; }
 else{
  var cost=u.cost*(u.max?(lvl+1):1);
  el.disabled=G.money<cost;
  el.innerHTML='<span class="nm">'+u.icon+' '+u.name+(u.max&&u.max>1?' <span class="lv">'+lvl+'/'+u.max+'</span>':'')+'<span class="lv"><br>'+u.desc+'</span></span><span class="pr">'+cost+' ₽</span>';
 }
});
DONATE_ITEMS.forEach(function(it){
 var el=document.getElementById('don-'+it.id); if(!el) return;
 el.disabled=G.gems<it.cost;
});
var bb=document.getElementById('btn-bonus');
bb.disabled=!Game.bonusReady;
if(Game.bonusReady) bb.title='Забрать ежедневный бонус +500 ₽';
else bb.title='Бонус уже получен — приходи завтра';
 },
 toast:function(msg,cls){
var t=document.createElement('div');
t.className='toast'+(cls?' '+cls:'');
t.textContent=msg;
this.toastBox.appendChild(t);
setTimeout(function(){
 t.style.transition='opacity .4s'; t.style.opacity='0';
 setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); },450);
},2600);
while(this.toastBox.children.length>4) this.toastBox.removeChild(this.toastBox.firstChild);
 },
 modal:function(html){ this.modalBox.innerHTML=html; this.modalEl.classList.remove('hidden'); },
 closeModal:function(){ this.modalEl.classList.add('hidden'); },
 showReport:function(G){
var rows=[
 ['💰 Выручка за смену',Math.floor(G.shiftEarned)+' ₽'],
 ['🏆 Лучшая смена',Math.floor(G.bestShift)+' ₽'],
 ['💵 Всего заработано',Math.floor(G.totalEarned)+' ₽'],
 ['🤝 Обслужено гостей',G.served],
 ['😠 Ушло злых',G.angry],
 ['🍹 Продажи бара',G.barSales+' шт.'],
 ['🏆 Побед в турнирах',G.tourWins],
 ['💎 Самоцветы',G.gems]
];
var html='<h2>📊 Отчёт клуба</h2>';
rows.forEach(function(r){ html+='<div class="mrow"><span>'+r[0]+'</span><span class="mval">'+r[1]+'</span></div>'; });
html+='<button class="close" id="mclose">Закрыть</button>';
this.modal(html);
document.getElementById('mclose').addEventListener('click',function(){ UI.closeModal(); });
 },
 showAch:function(G){
var html='<h2>🏅 Достижения ('+G.achs.length+'/'+ACHS.length+')</h2>';
ACHS.forEach(function(a){
 var done=G.achs.indexOf(a.id)>=0;
 html+='<div class="ach'+(done?'':' locked')+'"><span class="ai">'+a.icon+'</span><span><span class="an">'+a.name+'</span><br><span class="ad">'+a.desc+'</span></span><span class="ast">'+(done?'✅':'🔒')+'</span></div>';
});
html+='<button class="close" id="mclose">Закрыть</button>';
this.modal(html);
document.getElementById('mclose').addEventListener('click',function(){ UI.closeModal(); });
 },
 showDonate:function(G){
var html='<h2>💎 Донат-магазин</h2><p class="ad" style="color:#8fb4ff;font-size:13px;margin-bottom:8px">У тебя: <b>'+G.gems+'</b> самоцветов</p>';
DONATE_PACKS.forEach(function(p){
 html+='<div class="mrow"><span>'+p.name+' — '+p.gems+' 💎</span><button class="close dbuy" data-pack="'+p.id+'">'+p.rub+'</button></div>';
});
html+='<h2 style="margin-top:14px">Потратить 💎</h2>';
DONATE_ITEMS.forEach(function(it){
 html+='<div class="mrow"><span>'+it.icon+' '+it.name+'</span><button class="close dbuy" data-item="'+it.id+'">'+it.cost+' 💎</button></div>';
});
html+='<p class="ad" style="color:#5f7bb8;font-size:11px;margin-top:10px">Демо-режим: покупка за «₽» начисляется сразу бесплатно. Настоящие платежи подключатся при публикации в Яндекс Играх.</p>';
html+='<button class="close" id="mclose">Закрыть</button>';
this.modal(html);
document.getElementById('mclose').addEventListener('click',function(){ UI.closeModal(); });
Array.prototype.forEach.call(document.querySelectorAll('.dbuy'),function(b){
 b.addEventListener('click',function(){
  if(b.dataset.pack) Game.buyPack(b.dataset.pack);
  else Game.buyItem(b.dataset.item);
  UI.closeModal();
 });
});
 },
 banner:function(html){
if(html===null){ this.bannerEl.classList.add('hidden'); this.bannerEl.innerHTML=''; return; }
this.bannerEl.innerHTML=html; this.bannerEl.classList.remove('hidden');
 }
};
