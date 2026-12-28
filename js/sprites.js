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
