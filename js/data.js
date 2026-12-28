'use strict';
var TARIFFS = [
  {id:'basic',    name:'Базовый',  icon:'🕹️', price:50,  time:70, unlock:0},
  {id:'standart', name:'Стандарт', icon:'🎮', price:100, time:55, unlock:500},
  {id:'premium',  name:'Премиум',  icon:'💎', price:200, time:40, unlock:1500},
  {id:'ultra',    name:'Ultra',    icon:'🚀', price:350, time:30, unlock:4000}
];
var DRINKS = [
  {id:'energy', icon:'⚡', name:'Энергетик', price:80, bar:0},
  {id:'cola',   icon:'🥤', name:'Кола',      price:60, bar:0},
  {id:'chips',  icon:'🍟', name:'Чипсы',     price:70, bar:1},
  {id:'coffee', icon:'☕', name:'Кофе',      price:90, bar:2}
];
var UPGRADES = [
  {id:'neon',     icon:'💡', name:'Неоновая вывеска', cost:1500, max:1, desc:'Гости приходят чаще, вывеска ярче'},
  {id:'vip',      icon:'👑', name:'VIP-зона',         cost:3000, max:1, desc:'VIP-гости платят ×2'},
  {id:'internet', icon:'🌐', name:'Интернет',         cost:800,  max:3, desc:'Шанс победы в турнире +10% за уровень'},
  {id:'barlvl',   icon:'🥃', name:'Ассортимент бара', cost:1000, max:2, desc:'Чипсы и кофе в баре'}
];
var ACHS = [
  {id:'first',     icon:'🧑‍💻', name:'Первый гость',   desc:'Обслужить первого гостя',        check:function(s){return s.served>=1;}},
  {id:'money1k',   icon:'💵',  name:'Первая касса',   desc:'Заработать 1000 ₽ всего',        check:function(s){return s.totalEarned>=1000;}},
  {id:'served10',  icon:'🤝',  name:'Десяток',        desc:'Обслужить 10 гостей',            check:function(s){return s.served>=10;}},
  {id:'bar10',     icon:'🍹',  name:'Бармен',         desc:'Продать 10 товаров из бара',     check:function(s){return s.barSales>=10;}},
  {id:'tour1',     icon:'🏆',  name:'Чемпион',        desc:'Победить в турнире по CS2',      check:function(s){return s.tourWins>=1;}},
  {id:'fix5',      icon:'🔧',  name:'Мастер починки', desc:'Починить 5 компьютеров',         check:function(s){return s.fixes>=5;}},
  {id:'rich',      icon:'🤴',  name:'Магнат',         desc:'Заработать 10 000 ₽ всего',      check:function(s){return s.totalEarned>=10000;}},
  {id:'vipclub',   icon:'👑',  name:'VIP-клуб',       desc:'Открыть VIP-зону',               check:function(s){return s.upg.vip>0;}},
  {id:'fullhouse', icon:'🖥️',  name:'Полный клуб',    desc:'Занять все 6 ПК одновременно',   check:function(s){return s.fullhouse;}},
  {id:'star',      icon:'🌟',  name:'Звезда района',  desc:'Довести репутацию до 80',        check:function(s){return s.rep>=80;}}
];
var LEVELS = [0, 500, 1500, 4000, 10000, 20000, 40000, 80000];
var FACES = ['🙂','😊','😎','🤓','😜','🥸','😁'];
var CLOTHES = ['#e74c3c','#3498db','#9b59b6','#2ecc71','#f39c12','#1abc9c','#fd79a8'];
var SAVE_KEY = 'pcclub_save_v2';

/* ===== ДОНАТ ===== */
var DONATE_PACKS = [
  {id:'gems50',  icon:'💎', name:'50 самоцветов',  gems:50,  price:99,  desc:''},
  {id:'gems150', icon:'💎', name:'150 самоцветов', gems:150, price:249, desc:'выгода 25%'},
  {id:'gems400', icon:'💎', name:'400 самоцветов', gems:400, price:599, desc:'выгода 40%'}
];
var DONATE_SPENDS = [
  {id:'boost', icon:'⚡', name:'Буст ×2',      gems:30, desc:'следующий гость платит ×2'},
  {id:'cash',  icon:'💵', name:'Пачка купюр',  gems:50, amount:2000, desc:'+2000 ₽ сразу'},
  {id:'luck',  icon:'🍀', name:'Удача турнира', gems:40, desc:'шанс победы +20%'}
];
