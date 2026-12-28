/* Спрайт-таблица LOCKER — лист img/office.png (пак 2dPig, CC0) */
const SHEET = 'img/office.png';
const SPRITE = {
'desk-s':  [85,47,26,16],  'desk-l':  [115,47,40,16],
'counter': [171,44,79,17], 'monitor': [84,70,26,20],
'pc-pink': [211,119,11,8], 'pc-blue': [211,129,11,8], 'pc-green': [211,140,11,8],
'chair-1': [6,41,11,22], 'chair-2': [19,41,11,22], 'chair-3': [32,41,11,22],
'chair-4': [45,41,11,22], 'chair-5': [58,41,11,22], 'chair-6': [71,41,11,22],
'guest-1': [2,105,15,23], 'guest-2': [19,104,19,24], 'guest-3': [40,107,13,21],
'guest-4': [3,132,17,23], 'guest-5': [22,132,17,23],
'vending': [159,123,24,34], 'shelf': [184,126,24,31],
'coffee':  [159,91,7,11], 'cup':   [169,95,8,7],
'cooler':  [233,128,13,23], 'plant': [170,65,14,19],
'sofa-gray':  [119,66,33,17], 'sofa-blue':  [119,83,33,17],
'sofa-green': [119,102,33,17], 'sofa-orange': [119,121,33,17],
'window-1': [59,96,26,21], 'window-2': [88,96,26,21],
'floor-strip-1': [3,68,73,12], 'floor-strip-2': [3,80,73,12],
'panel-1': [188,63,17,19], 'panel-2': [213,63,17,19], 'pole': [207,63,4,27],
'clock-led': [159,108,19,6], 'calendar': [234,81,17,11],
'flag-in': [179,94,12,9], 'flag-uk': [193,94,12,9], 'flag-usa': [207,94,12,9],
'pic-small-1': [222,94,6,8], 'pic-small-2': [230,94,6,8], 'pic-sunset': [239,94,11,8],
'note-1': [183,107,6,8], 'note-2': [192,107,6,9],
'printer': [200,107,9,9], 'copier': [233,106,15,19],
'bin-green': [116,143,9,14], 'bin-red': [126,143,9,14],
'bin-blue': [136,143,9,14], 'bin-dark': [147,140,9,17],
'cat': [65,129,16,14], 'dog': [59,146,24,11],
'sky': [0,0,256,38]
};

function drawSprite(ctx, img, name, x, y, scale){
const s = SPRITE[name];
if(!s) return;
ctx.drawImage(img, s[0], s[1], s[2], s[3], x, y, s[2]*scale, s[3]*scale);
}

function loadSheet(onLoad){
const img = new Image();
img.onload = () => onLoad(img);
img.src = SHEET;
}

/* === Вывеска: рисуется кодом === */
function drawSign(ctx,x,y){
ctx.save();
ctx.fillStyle='#0a0f24'; ctx.fillRect(x-4,y-4,160,48);
ctx.strokeStyle='#3f66d8'; ctx.lineWidth=2; ctx.strokeRect(x-4,y-4,160,48);
for(var i=0;i<9;i++){
  ctx.fillStyle=i%2?'#00e5ff':'#ff3ec8';
  ctx.fillRect(x-2+i*18,y-2,4,4);
  ctx.fillRect(x-2+i*18,y+40,4,4);
}
ctx.font='bold 28px Arial'; ctx.textAlign='center';
ctx.shadowColor='#ff3ec8'; ctx.shadowBlur=16; ctx.fillStyle='#ff9ee8';
ctx.fillText('LOCKER',x+76,y+28);
ctx.shadowColor='#00e5ff'; ctx.shadowBlur=10; ctx.fillStyle='#ffffff';
ctx.fillText('LOCKER',x+76,y+28);
ctx.restore();
}

/* === Бар 3D === */
function drawBar3D(ctx,x,y){
ctx.save();
var dx=22,dy=-16;
ctx.fillStyle='rgba(0,0,0,0.35)';
ctx.beginPath(); ctx.ellipse(x+124,y+146,140,16,0,0,6.283); ctx.fill();
ctx.fillStyle='#5c351a';
ctx.beginPath();
ctx.moveTo(x+228,y+58); ctx.lineTo(x+228+dx,y+58+dy);
ctx.lineTo(x+228+dx,y+132+dy); ctx.lineTo(x+228,y+138);
ctx.closePath(); ctx.fill();
ctx.fillStyle='#ffb35c';
ctx.beginPath();
ctx.moveTo(x,y+58); ctx.lineTo(x+228,y+58);
ctx.lineTo(x+228+dx,y+58+dy); ctx.lineTo(x+dx,y+58+dy);
ctx.closePath(); ctx.fill();
ctx.fillStyle='#ffd08a'; ctx.fillRect(x,y+58,228,6);
var fg=ctx.createLinearGradient(0,y+64,0,y+138);
fg.addColorStop(0,'#8a5a30'); fg.addColorStop(1,'#5c351a');
ctx.fillStyle=fg; ctx.fillRect(x,y+64,228,74);
ctx.fillStyle='#b5713f';
ctx.fillRect(x+14,y+82,90,44); ctx.fillRect(x+124,y+82,90,44);
ctx.fillStyle='#8a4f2a';
ctx.fillRect(x+57,y+82,3,44); ctx.fillRect(x+167,y+82,3,44);
ctx.fillStyle='#ffd76e';
ctx.fillRect(x+22,y+100,6,3); ctx.fillRect(x+132,y+100,6,3);
ctx.fillStyle='#ff3ec8'; ctx.fillRect(x,y+66,228,3);
ctx.fillStyle='rgba(255,62,200,0.25)'; ctx.fillRect(x,y+69,228,6);
ctx.fillStyle='#3d2410'; ctx.fillRect(x,y+134,228,6);
ctx.fillStyle='#8a4f2a'; ctx.fillRect(x+8,y+16,150,6);
ctx.fillStyle='#5c351a'; ctx.fillRect(x+8,y+22,150,3);
var cols=['#00e5ff','#ff3ec8','#7ef29a','#ffd76e','#3f66d8','#ff5f6d','#00e5ff','#ff3ec8','#7ef29a'];
for(var i=0;i<9;i++){
  var bx=x+14+i*16;
  ctx.fillStyle=cols[i]; ctx.fillRect(bx,y+2,8,14);
  ctx.globalAlpha=0.35; ctx.fillStyle='#ffffff'; ctx.fillRect(bx+2,y+4,2,10); ctx.globalAlpha=1;
  ctx.fillStyle=cols[i]; ctx.fillRect(bx+2,y-4,4,6);
}
ctx.fillStyle='#111a38'; ctx.fillRect(x+172,y+18,46,40);
ctx.strokeStyle='#3f66d8'; ctx.lineWidth=2; ctx.strokeRect(x+172,y+18,46,40);
ctx.fillStyle='#00e5ff'; ctx.fillRect(x+176,y+24,38,16);
ctx.fillStyle='#0a1030'; ctx.fillRect(x+178,y+26,26,12);
ctx.fillStyle='#7ef29a'; ctx.fillRect(x+176,y+44,38,3);
ctx.restore();
}
