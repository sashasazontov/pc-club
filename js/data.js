'use strict';
var TARIFFS=[
 {id:'basic',name:'Базовый',icon:'💺',price:50,time:60,unlock:0},
 {id:'std',name:'Стандарт',icon:'🖥️',price:120,time:90,unlock:1000},
 {id:'pro',name:'Про',icon:'🎮',price:200,time:120,unlock:5000},
 {id:'vip',name:'VIP',icon:'👑',price:350,time:150,unlock:15000}
];
var DRINKS=[
 {id:'cola',name:'Кола',icon:'🥤',price:30,bar:0},
 {id:'coffee',name:'Кофе',icon:'☕',price:50,bar:0},
 {id:'energy',name:'Энергетик',icon:'⚡',price:70,bar:1},
 {id:'cocktail',name:'Коктейль',icon:'🍹',price:120,bar:2}
];
var UPGRADES=[
 {id:'pc',name:'Ещё ПК',icon:'🖥️',desc:'+1 компьютер (макс. 8)',cost:1500,max:4},
 {id:'internet',name:'Интернет',icon:'📡',desc:'гости терпят дольше',cost:800,max:3},
 {id:'vipzone',name:'VIP-комната',icon:'👑',desc:'VIP-гости платят ×2',cost:2500,max:1},
 {id:'bar',name:'Ассортимент бара',icon:'🥤',desc:'новые напитки',cost:1200,max:2},
 {id:'sign',name:'Неон-вывеска',icon:'✨',desc:'гости заходят чаще',cost:1000,max:2},
 {id:'robot',name:'Робот-уборщик',icon:'🤖',desc:'сам убирает столы',cost:3000,max:1}
];
var ACHS=[
 {id:'first',name:'Первый гость',icon:'🤝',desc:'Обслужить 1 гостя'},
 {id:'ten',name:'Десятка',icon:'🔟',desc:'Обслужить 10 гостей'},
 {id:'fifty',name:'Полтинник',icon:'🎯',desc:'Обслужить 50 гостей'},
 {id:'rich',name:'Богач',icon:'💰',desc:'Заработать 10 000 ₽'},
 {id:'bartender',name:'Бармен',icon:'🍹',desc:'Продать 10 напитков'},
 {id:'champ',name:'Чемпион',icon:'🏆',desc:'Выиграть турнир'},
 {id:'fixer',name:'Мастер',icon:'🔧',desc:'Починить 5 ПК'},
 {id:'level5',name:'Профи',icon:'⭐',desc:'Достичь 5 уровня'},
 {id:'vipguest',name:'Золотая лихорадка',icon:'👑',desc:'Обслужить VIP-гостя'},
 {id:'maxpc',name:'Флагман',icon:'🖥️',desc:'Купить все ПК'}
];
var DONATE_PACKS=[
 {id:'d1',name:'Горсть самоцветов',gems:100,rub:'99 ₽'},
 {id:'d2',name:'Мешочек самоцветов',gems:500,rub:'399 ₽'},
 {id:'d3',name:'Сундук самоцветов',gems:1500,rub:'999 ₽'}
];
var DONATE_ITEMS=[
 {id:'boost',name:'Буст ×2 на минуту',icon:'⚡',cost:30},
 {id:'cash',name:'Пачка купюр +2000 ₽',icon:'💵',cost:50},
 {id:'luck',name:'Удача турнира +20%',icon:'🍀',cost:40}
];
/* vip:true — стол в VIP-комнате (только для VIP-гостей) */
var SPOTS=[
 {x:120,y:230,vip:false},{x:290,y:230,vip:false},{x:460,y:230,vip:false},{x:630,y:230,vip:false},
 {x:120,y:470,vip:false},{x:290,y:470,vip:false},{x:460,y:470,vip:false},{x:630,y:470,vip:false},
 {x:910,y:260,vip:true},{x:1020,y:260,vip:true}
];
