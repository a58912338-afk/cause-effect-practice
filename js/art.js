/* 그림 모듈: 앱 안에서 SVG를 직접 그린다 (외부 그림·API 없음).
   그림 지정 문자열(spec)을 공백으로 나눈 낱말로 조합한다.
   - 인물: h(도담) d(아람) t(선생님) a(가족) p(경찰), 예) "h:joy" "d:ok!up"
   - 그 밖의 낱말은 아래 G 목록의 그림(예: "rain", "cup", "sun")
   - 낱말이 둘 이상이면 나란히 작게 그린다. */
(function () {
  var INK = '#3d4a59';
  var ST = 'stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
  var k = {
    sky: '#cfe3f1', blue: '#8fb3d1', dblue: '#5f86a8', navy: '#4a5a73', grass: '#cfe5cf', green: '#86b386',
    warm: '#f2dcb9', red: '#d98c80', yellow: '#f2d98a', gray: '#d5dade', dgray: '#8a939c', brown: '#b99a7a',
    white: '#ffffff', pink: '#f1c4c4', orange: '#e8b27a', skin: '#f6dcc0', warn: '#c9695c'
  };

  function r(x, y, w, h, f, rx) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx == null ? 3 : rx) + '" fill="' + f + '" ' + ST + '/>'; }
  function c(x, y, rad, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + f + '" ' + ST + '/>'; }
  function rc(x, y, rad, col, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 3) + '"/>'; }
  function e(x, y, rx, ry, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '" ' + ST + '/>'; }
  function p(d, f) { return '<path d="' + d + '" fill="' + f + '" ' + ST + '/>'; }
  function l(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + (col || INK) + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function g(t, inner) { return '<g transform="' + t + '">' + inner + '</g>'; }
  function tx(x, y, s, str, f) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="700" text-anchor="middle" fill="' + (f || INK) + '" font-family="sans-serif">' + str + '</text>'; }

  function cloud(f) { return p('M26 60C12 60 12 40 28 40C28 24 54 22 58 36C72 30 86 44 76 56C74 60 70 60 66 60Z', f); }
  function rays(cx, cy, r1, r2, n, col) {
    var s = '', i, a;
    for (i = 0; i < n; i++) {
      a = i * 2 * Math.PI / n;
      s += 'M' + (cx + r1 * Math.cos(a)).toFixed(1) + ' ' + (cy + r1 * Math.sin(a)).toFixed(1) +
        'L' + (cx + r2 * Math.cos(a)).toFixed(1) + ' ' + (cy + r2 * Math.sin(a)).toFixed(1);
    }
    return l(s, col, 3);
  }
  function star(cx, cy, ro, ri, n, f) {
    var pts = [], i, a, rad;
    for (i = 0; i < n * 2; i++) {
      a = Math.PI * i / n - Math.PI / 2; rad = i % 2 ? ri : ro;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + f + '" ' + ST + '/>';
  }
  function sparkle1(cx, cy, s) { return g('translate(' + cx + ' ' + cy + ') scale(' + s + ')', p('M0 -40L6 -6L40 0L6 6L0 40L-6 6L-40 0L-6 -6Z', k.yellow)); }
  function leaf(t, f) { return g(t, p('M0 0C8 -14 24 -12 28 0C20 14 6 12 0 0Z', f) + l('M2 0L24 0', INK, 1.5)); }
  function ground() { return r(10, 60, 80, 28, k.brown, 4); }
  function cupBody() { return p('M28 24L33 84H67L72 24Z', k.white); }
  function pot() { return r(22, 46, 56, 34, k.gray, 6) + l('M14 54H22M78 54H86', INK, 3) + p('M24 46Q50 28 76 46Z', k.dgray); }
  function car(body) {
    return p('M8 64V52Q8 46 14 46H26L36 30H64L76 46H86Q92 46 92 52V64Z', body) +
      p('M40 34H50V46H33Z', k.sky) + p('M54 34H62L72 46H54Z', k.sky) +
      c(30, 66, 9, k.dgray) + c(70, 66, 9, k.dgray);
  }
  function road() { return p('M34 8H66L92 92H8Z', k.dgray) + l('M50 14V26M50 38V52M50 64V80', '#fff', 4); }
  function hand() {
    return r(30, 46, 40, 36, k.skin, 12) + r(30, 22, 9, 34, k.skin, 4) + r(41, 14, 9, 42, k.skin, 4) +
      r(52, 14, 9, 42, k.skin, 4) + r(63, 22, 9, 34, k.skin, 4);
  }
  function bubbleShape() { return p('M12 18H88V62H46L30 80V62H12Z', '#fff'); }
  function bowl() { return p('M14 54H86Q84 84 50 86Q16 84 14 54Z', k.orange); }
  function bulb(f) { return c(50, 40, 18, f) + r(41, 56, 18, 14, k.gray, 3) + r(44, 70, 12, 6, k.dgray, 2); }
  function bus() {
    return r(8, 26, 84, 46, k.yellow, 8) + r(14, 33, 16, 14, k.sky, 2) + r(34, 33, 16, 14, k.sky, 2) +
      r(54, 33, 16, 14, k.sky, 2) + r(74, 33, 12, 14, k.sky, 2) + c(28, 74, 9, k.dgray) + c(72, 74, 9, k.dgray);
  }
  function shirt() { return p('M30 20L18 34L28 44L32 38V84H68V38L72 44L82 34L70 20Q50 32 30 20Z', k.sky); }
  function ball() { return c(50, 50, 28, '#f0b48a') + l('M22 50Q50 30 78 50M22 50Q50 70 78 50M50 22V78', INK, 2); }
  function paper() { return r(26, 14, 48, 72, '#fff', 3); }
  function door() { return r(30, 12, 40, 76, k.brown, 3); }
  function drop(x, y, s) { return g('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', p('M0 0C-6 10 -8 16 0 18C8 16 6 10 0 0Z', k.blue)); }

  /* 그림 목록: 각각 가로세로 100 상자 안에 그린다 */
  var G = {
    rain: function () { return g('translate(0 -10)', cloud(k.gray)) + l('M32 66l-5 12M48 66l-5 12M64 66l-5 12', k.dblue, 3.5); },
    sun: function () { return rays(50, 50, 26, 38, 8, k.orange) + c(50, 50, 19, k.yellow); },
    moon: function () { return p('M62 20A32 32 0 1 0 82 66A26 26 0 0 1 62 20Z', k.yellow); },
    wind: function () { return l('M10 38H60C74 38 74 22 60 22M10 56H82C96 56 96 74 82 74H50M18 74H38', k.dblue, 3.5); },
    snow: function () {
      return g('translate(0 -12)', cloud('#eef3f7')) + c(32, 68, 4, '#fff') + c(48, 78, 4, '#fff') + c(64, 68, 4, '#fff') + c(40, 90, 4, '#fff') + c(58, 90, 4, '#fff');
    },
    puddle: function () { return e(50, 70, 38, 14, k.blue) + l('M30 70Q40 66 50 70', '#fff', 2.5) + drop(50, 14, 1.2); },
    fog: function () { return r(10, 26, 80, 12, '#e3e7eb', 6) + r(20, 46, 70, 12, k.gray, 6) + r(8, 66, 76, 12, '#e3e7eb', 6); },
    leaves: function () { return leaf('translate(14 22) rotate(25)', k.green) + leaf('translate(46 46) rotate(-20)', k.orange) + leaf('translate(26 72) rotate(40)', k.green); },
    seed: function () { return ground() + e(50, 74, 7, 4.5, '#6b5a45'); },
    sprout: function () {
      return ground() + l('M50 60V38', k.green, 4) + p('M50 42C40 30 28 36 30 44C40 48 48 46 50 42Z', k.green) + p('M50 38C60 24 72 30 70 38C60 42 52 42 50 38Z', k.green);
    },
    flower: function () {
      return ground() + l('M50 60V34', k.green, 4) + c(50, 18, 8, k.pink) + c(62, 28, 8, k.pink) + c(38, 28, 8, k.pink) + c(57, 40, 8, k.pink) + c(43, 40, 8, k.pink) + c(50, 29, 7, k.yellow);
    },
    thunder: function () { return g('translate(0 -10)', cloud('#9aa3ad')) + p('M54 58L40 78H50L44 96L66 70H55L62 58Z', k.yellow); },
    sunrise: function () {
      return p('M22 70A28 28 0 0 1 78 70Z', k.yellow) + l('M50 28V18M26 40L19 33M74 40L81 33M14 62H6M86 62H94', k.orange, 3) + l('M4 70H96', INK, 2.5);
    },
    sunset: function () { return r(8, 20, 84, 60, '#efd5b8', 6) + p('M26 78A24 24 0 0 1 74 78Z', k.orange) + l('M8 78H92', INK, 2.5); },
    ice: function () { return r(24, 26, 52, 52, '#e1f1fa', 8) + l('M32 38L44 34M32 48L37 46', '#fff', 3); },
    melt: function () { return r(34, 40, 32, 30, '#e1f1fa', 8) + e(50, 78, 38, 9, k.blue) + drop(50, 12, 1); },
    cup: function () { return cupBody() + p('M30 46L33 84H67L70 46Z', k.blue); },
    cupempty: function () { return cupBody(); },
    cuptilt: function () { return g('translate(8 4) rotate(-60 50 54)', cupBody()) + l('M18 70l-3 9M30 80l-3 9', k.dblue, 3.5); },
    lamp: function () { return rays(50, 40, 24, 34, 8, k.orange) + bulb(k.yellow); },
    lampoff: function () { return bulb(k.gray); },
    dark: function () { return r(8, 12, 84, 76, k.navy, 8) + p('M64 26A12 12 0 1 0 74 46A9 9 0 0 1 64 26Z', k.yellow) + c(28, 32, 2, '#fff') + c(40, 60, 2, '#fff') + c(30, 72, 2, '#fff'); },
    bright: function () { return r(8, 12, 84, 76, '#fbf0c9', 8) + rays(50, 50, 18, 32, 8, k.orange) + c(50, 50, 12, k.yellow); },
    balloon: function () { return e(50, 40, 22, 28, k.red) + p('M46 68L50 74L54 68Z', k.red) + l('M50 74Q44 84 50 94', INK, 2); },
    needle: function () { return l('M14 86L66 34', k.dgray, 4) + c(70, 30, 4, k.gray); },
    burst: function () { return star(50, 50, 38, 20, 8, k.yellow); },
    pencil: function () {
      return g('rotate(-35 50 50)', r(24, 42, 54, 16, k.yellow, 2) + p('M24 42L8 50L24 58Z', k.warm) + r(78, 42, 10, 16, k.pink, 3));
    },
    pencilbroken: function () {
      return g('rotate(-35 50 50)', r(34, 42, 46, 16, k.yellow, 2) + p('M34 42L26 46L30 50L24 54L34 58Z', k.warm) + r(80, 42, 10, 16, k.pink, 3)) + p('M12 78L22 74L20 84Z', k.warm);
    },
    paper: function () { return paper() + l('M34 30H66M34 42H66M34 54H58', k.gray, 3); },
    blank: function () { return paper(); },
    paperwet: function () { return paper() + e(50, 56, 20, 16, '#9dc2de') + l('M34 30H66', k.gray, 3); },
    window: function () { return r(16, 14, 68, 72, k.sky, 3) + l('M50 14V86M16 50H84', INK, 2.5); },
    windowopen: function () {
      return r(10, 12, 58, 76, k.sky, 3) + l('M39 12V88M10 50H68', INK, 2.5) + p('M68 12L92 22V78L68 88Z', '#e8f2f8') + l('M72 34L88 38M72 60L88 64', INK, 2) + l('M2 40H8M2 56H8', k.dblue, 3.5);
    },
    chalk: function () { return g('rotate(-30 50 50)', r(24, 40, 52, 20, '#fff', 6)); },
    chalkboard: function () { return r(6, 16, 88, 60, k.brown, 3) + r(12, 22, 76, 48, '#5e8c72', 2) + l('M22 38Q34 28 46 40T72 38', '#fff', 3) + r(14, 78, 72, 6, k.gray, 2); },
    glue: function () { return p('M38 36H62L66 82H34Z', '#fff') + r(40, 18, 20, 18, k.orange, 3) + r(40, 52, 20, 16, k.sky, 2); },
    hand: function () { return hand(); },
    sticky: function () { return hand() + p('M34 82Q32 94 38 94Q43 94 41 82Z', '#e8d36c') + p('M58 82Q56 92 61 92Q65 92 64 82Z', '#e8d36c'); },
    hands: function () { return hand() + c(20, 30, 8, '#fff') + c(84, 40, 6, '#fff') + c(80, 20, 5, '#fff'); },
    bell: function () { return p('M28 70C28 40 36 24 50 24C64 24 72 40 72 70Z', k.yellow) + r(24, 70, 52, 8, k.yellow, 3) + c(50, 84, 5, k.orange) + c(50, 20, 4, k.yellow); },
    ball: function () { return ball(); },
    ballfly: function () { return g('translate(44 22) scale(.55)', ball()) + l('M8 38H36M4 52H32M10 66H36', k.dgray, 3); },
    door: function () { return door() + c(61, 52, 3, k.yellow); },
    dooropen: function () { return r(30, 12, 40, 76, '#6d5a48', 3) + p('M30 12L52 20V82L30 88Z', k.brown) + c(46, 52, 2.5, k.yellow); },
    blocks: function () { return r(14, 56, 36, 30, k.red, 2) + r(50, 56, 36, 30, k.blue, 2) + r(32, 26, 36, 30, k.yellow, 2); },
    block: function () { return r(32, 54, 36, 32, k.red, 2); },
    tower: function () { return r(34, 70, 32, 18, k.red, 2) + r(34, 52, 32, 18, k.blue, 2) + r(34, 34, 32, 18, k.yellow, 2) + r(34, 16, 32, 18, k.green, 2); },
    wrecked: function () { return g('rotate(20 30 70)', r(10, 60, 30, 26, k.red, 2)) + g('rotate(-25 60 70)', r(48, 56, 30, 26, k.blue, 2)) + g('rotate(60 80 80)', r(70, 66, 24, 22, k.yellow, 2)); },
    wetsign: function () { return e(50, 90, 36, 6, k.blue) + p('M50 12L88 82H12Z', k.yellow) + p('M50 40C44 52 42 58 50 60C58 58 56 52 50 40Z', k.blue); },
    car: function () { return car(k.blue); },
    redlight: function () { return r(34, 8, 32, 84, k.dgray, 6) + c(50, 28, 9, '#e0796d') + c(50, 50, 9, '#d5d9dd') + c(50, 72, 9, '#d5d9dd'); },
    greenlight: function () { return r(34, 8, 32, 84, k.dgray, 6) + c(50, 28, 9, '#d5d9dd') + c(50, 50, 9, '#d5d9dd') + c(50, 72, 9, '#7fc08b'); },
    pot: function () { return pot(); },
    flame: function () { return p('M50 20C60 36 74 44 66 66C62 80 38 80 34 66C30 52 44 48 50 20Z', '#e8a14f') + p('M50 46C56 56 60 60 56 70C52 76 46 74 44 68C42 60 48 56 50 46Z', k.yellow); },
    hotpot: function () { return g('translate(0 8)', pot()) + l('M36 38Q30 30 36 22M50 38Q44 30 50 22M64 38Q58 30 64 22', k.dgray, 3); },
    road: function () { return road(); },
    snowroad: function () { return p('M34 8H66L92 92H8Z', '#eef3f7') + l('M50 14V26M50 38V52M50 64V80', k.gray, 4) + c(30, 76, 3, '#fff') + c(70, 70, 3, '#fff') + c(44, 40, 3, '#fff'); },
    umbrella: function () { return p('M10 52A40 40 0 0 1 90 52Q80 46 70 52Q60 46 50 52Q40 46 30 52Q20 46 10 52Z', k.blue) + l('M50 52V80Q50 90 40 88', INK, 3); },
    bowl: function () { return bowl() + p('M20 54Q50 20 80 54Z', '#fff'); },
    bowlempty: function () { return bowl(); },
    tooth: function () { return p('M30 22Q50 14 70 22Q76 44 66 54Q62 84 54 84Q50 84 50 62Q50 84 46 84Q38 84 34 54Q24 44 30 22Z', '#fff'); },
    shirt: function () { return shirt(); },
    shirtline: function () { return l('M6 18H94', INK, 3) + g('translate(22 14) scale(.56)', shirt()); },
    alarm: function () { return c(50, 56, 28, '#fff') + l('M50 56V40M50 56L62 62', INK, 3) + p('M26 30Q36 18 44 26Z', k.red) + p('M74 30Q64 18 56 26Z', k.red) + l('M34 84L28 92M66 84L72 92', INK, 3); },
    sound: function () { return l('M52 30Q72 50 52 70M66 20Q94 50 66 80', k.dgray, 3.5); },
    book: function () { return p('M8 24Q30 16 50 26V84Q30 74 8 82Z', '#fff') + p('M92 24Q70 16 50 26V84Q70 74 92 82Z', '#fff') + l('M16 38Q30 34 42 40M16 52Q30 48 42 54', k.gray, 2.5) + l('M84 38Q70 34 58 40M84 52Q70 48 58 54', k.gray, 2.5); },
    test: function () { return paper() + l('M34 28H66M34 40H58', k.gray, 3) + rc(50, 62, 11, k.warn, 4); },
    score100: function () { return paper() + tx(50, 58, 22, '100', k.warn); },
    tray: function () { return r(10, 44, 80, 34, k.gray, 6) + c(32, 60, 11, '#fff') + c(58, 58, 9, k.orange) + r(70, 52, 14, 14, k.green, 3); },
    trash: function () { return p('M26 32L32 88H68L74 32Z', k.gray) + r(22, 22, 56, 10, k.dgray, 3) + r(40, 14, 20, 8, k.dgray, 3) + l('M42 44V76M58 44V76', k.dgray, 3); },
    eraser: function () { return g('rotate(-20 50 50)', r(20, 38, 60, 26, k.pink, 4) + r(20, 38, 24, 26, k.sky, 4)); },
    bubble: function () { return bubbleShape() + l('M24 32H76M24 44H62', k.gray, 3); },
    bubblex: function () { return bubbleShape() + l('M38 26L62 52M62 26L38 52', k.warn, 4); },
    ear: function () { return p('M44 14C70 12 78 40 62 54C56 60 58 74 48 80C38 84 32 74 40 68', k.skin) + l('M46 30C58 28 62 42 54 48', INK, 2.5); },
    heart: function () { return p('M50 84C14 56 18 22 38 22C46 22 50 30 50 30C50 30 54 22 62 22C82 22 86 56 50 84Z', k.pink); },
    coin: function () { return c(50, 50, 30, k.yellow) + rc(50, 50, 22, k.orange, 2) + tx(50, 58, 22, '100'); },
    snack: function () { return r(26, 16, 48, 70, k.orange, 4) + star(50, 50, 14, 7, 5, '#fff'); },
    phone: function () { return r(32, 10, 36, 80, k.dgray, 8) + r(37, 20, 26, 50, k.sky, 3) + tx(50, 50, 12, '119'); },
    ambulance: function () { return car('#fff') + r(44, 50, 12, 4, k.warn, 0) + r(48, 46, 4, 12, k.warn, 0) + c(50, 24, 5, k.red); },
    bus: function () { return bus(); },
    belt: function () { return r(26, 14, 34, 72, '#9fb6c9', 6) + l('M32 20L70 78', k.orange, 8) + c(66, 72, 5, k.gray); },
    foot: function () { return p('M14 60Q14 40 28 38H46Q54 54 84 58Q92 62 84 74H16Q12 72 14 60Z', k.sky) + l('M16 70H84', INK, 2.5); },
    ouch: function () { return star(50, 50, 40, 22, 9, k.orange) + tx(50, 62, 34, '!', '#fff'); },
    bandage: function () { return g('rotate(-30 50 50)', r(12, 38, 76, 24, '#f1d5b5', 10) + r(36, 38, 28, 24, '#f7e6cf', 2)); },
    gift: function () { return r(20, 42, 60, 44, k.red, 3) + r(16, 32, 68, 14, k.red, 3) + r(46, 32, 8, 54, k.yellow, 0) + p('M50 32C36 12 24 24 36 32Z', k.yellow) + p('M50 32C64 12 76 24 64 32Z', k.yellow); },
    bug: function () { return l('M34 48L18 42M34 58L16 58M34 68L20 78M66 48L82 42M66 58L84 58M66 68L80 78M44 24L38 12M56 24L62 12', '#5d5148', 3) + e(50, 58, 16, 22, '#5d5148') + c(50, 32, 9, '#5d5148'); },
    dog: function () {
      return p('M26 30Q8 44 14 68Q28 58 32 42Z', '#8a6a4c') + p('M74 30Q92 44 86 68Q72 58 68 42Z', '#8a6a4c') + e(50, 54, 28, 28, k.brown) +
        c(40, 48, 3, INK) + c(60, 48, 3, INK) + e(50, 62, 12, 9, k.warm) + c(50, 58, 5, INK) + l('M50 63V68M44 70Q50 74 56 70', INK, 2.5) + p('M46 72Q50 86 54 72Z', k.pink);
    },
    bike: function () { return rc(26, 66, 18, INK, 3) + rc(74, 66, 18, INK, 3) + l('M26 66L44 38H64L74 66M44 38L52 66H26M64 38L60 26H72M44 38L40 30H32', INK, 3); },
    wallet: function () { return r(14, 32, 72, 48, k.brown, 6) + r(14, 32, 72, 14, '#a08362', 6) + c(70, 60, 5, k.yellow); },
    qmark: function () { return tx(50, 78, 84, '?', k.dblue); },
    excl: function () { return tx(50, 78, 84, '!', k.warn); },
    letter: function () { return r(12, 26, 76, 50, '#fff', 4) + l('M12 26L50 56L88 26', INK, 2.5); },
    truck: function () { return r(6, 32, 54, 40, k.orange, 3) + p('M60 46H78L92 58V72H60Z', k.blue) + c(24, 74, 9, k.dgray) + c(74, 74, 9, k.dgray); },
    clock: function () { return c(50, 50, 34, '#fff') + l('M50 50V28M50 50L66 58', INK, 3.5); },
    icecream: function () { return p('M34 50L50 92L66 50Z', k.warm) + c(50, 38, 18, k.pink) + c(50, 22, 13, '#fff'); },
    icedrop: function () { return e(44, 78, 28, 10, k.pink) + p('M60 66L90 58L90 76Z', k.warm) + c(40, 70, 10, '#fff'); },
    washer: function () { return r(18, 10, 64, 80, '#fff', 6) + c(50, 56, 24, k.sky) + c(50, 56, 15, '#e8f2f8') + c(32, 24, 3, k.red); },
    clap: function () { return g('rotate(-20 40 50)', e(40, 50, 14, 22, k.skin)) + g('rotate(20 60 50)', e(60, 50, 14, 22, k.skin)) + l('M26 16L32 28M50 8V22M74 16L68 28', k.orange, 3); },
    toy: function () { return c(30, 32, 10, k.brown) + c(70, 32, 10, k.brown) + c(50, 56, 28, k.brown) + e(50, 64, 12, 9, k.warm) + c(42, 50, 3, INK) + c(58, 50, 3, INK) + c(50, 62, 4, INK); },
    bolt: function () { return p('M56 8L28 54H48L40 92L74 40H54Z', k.yellow); },
    podium: function () { return p('M26 40H74L80 90H20Z', k.brown) + r(30, 28, 40, 14, '#fff', 2) + l('M36 35H64', k.gray, 2); },
    festival: function () {
      return l('M6 20Q50 40 94 20', INK, 2.5) + p('M16 24L28 28L20 40Z', '#e08a7a') + p('M40 30L52 32L45 44Z', k.yellow) + p('M64 30L76 28L70 41Z', k.blue) +
        e(24, 72, 11, 15, k.red) + e(50, 68, 11, 15, k.blue) + e(76, 72, 11, 15, k.yellow);
    },
    closed: function () { return r(14, 22, 72, 36, '#fff', 4) + r(22, 32, 56, 16, '#e3a79c', 3) + l('M30 58V90M70 58V90', INK, 3); },
    rip: function () { return p('M18 14H46L42 30L48 46L40 62L46 86H18Z', '#fff') + p('M56 18H80V86H54L60 64L52 46L58 30Z', '#fff'); },
    freezer: function () { return r(24, 8, 52, 84, '#fff', 5) + l('M24 40H76', INK, 2.5) + r(30, 18, 4, 14, k.dgray, 2) + r(30, 50, 4, 24, k.dgray, 2) + tx(58, 28, 20, '*', k.dblue); },
    school: function () { return p('M10 90V40L50 14L90 40V90Z', '#f0d9b5') + r(40, 58, 20, 32, k.brown, 2) + r(18, 50, 14, 14, k.sky, 2) + r(68, 50, 14, 14, k.sky, 2); },
    plane: function () { return p('M8 52L92 14L66 86L50 62Z', '#fff') + l('M50 62L92 14', INK, 2); },
    fold: function () { return paper() + p('M26 14L74 14L26 62Z', '#e5ebf0') + l('M74 14L26 62', INK, 2); },
    faucet: function () { return p('M14 30H58Q70 30 70 42V50H60V42H14Z', k.gray) + drop(65, 58, 1) + l('M65 80V88', k.blue, 3); },
    swing: function () { return l('M14 90V14H86V90', INK, 4) + l('M38 14V66M62 14V66', INK, 2.5) + r(30, 66, 40, 8, k.brown, 2); },
    bag: function () { return l('M38 26Q38 10 50 10Q62 10 62 26', INK, 3) + r(24, 24, 52, 64, k.orange, 12) + r(32, 56, 36, 24, '#e3a66c', 5); },
    sparkle: function () { return sparkle1(50, 50, .6) + sparkle1(22, 24, .28) + sparkle1(80, 28, .22); },
    sweat: function () { return drop(30, 20, 1.3) + drop(66, 36, 1); },
    crosswalk: function () { return r(8, 26, 84, 48, k.dgray, 3) + r(18, 26, 10, 48, '#fff', 0) + r(38, 26, 10, 48, '#fff', 0) + r(58, 26, 10, 48, '#fff', 0) + r(78, 26, 8, 48, '#fff', 0); },
    smartphone: function () { return r(30, 8, 40, 84, k.dgray, 8) + r(35, 18, 30, 60, '#e8f2f8', 3) + c(50, 85, 3, '#fff'); },
    battery: function () { return r(14, 34, 60, 34, '#fff', 6) + r(74, 44, 9, 14, k.dgray, 2) + r(20, 40, 48, 22, '#7fc08b', 3); },
    plug: function () { return l('M40 30V12M60 30V12', INK, 5) + r(30, 30, 40, 28, k.gray, 8) + l('M50 58V90', INK, 4); },
    kite: function () { return p('M50 8L78 40L50 72L22 40Z', k.red) + l('M50 8V72M22 40H78', INK, 2) + l('M50 72Q38 82 50 88Q60 93 50 98', INK, 2.5); },
    gamepad: function () {
      return p('M14 40Q14 30 24 30H76Q86 30 86 40L90 68Q92 80 82 80Q74 80 70 70H30Q26 80 18 80Q8 80 10 68Z', '#9fb6c9') +
        l('M30 42V58M22 50H38', INK, 4) + c(66, 44, 4.5, k.red) + c(77, 54, 4.5, k.yellow);
    },
    ramen: function () {
      return l('M70 22L92 46M76 18L98 42', k.brown, 3) + p('M10 50H90Q88 86 50 88Q12 86 10 50Z', k.red) +
        l('M20 49Q28 37 36 49T52 49T68 49T82 49', k.yellow, 5) + l('M34 36Q28 28 34 20M50 34Q44 26 50 18', k.dgray, 3);
    },
    fireworks: function () { return star(30, 36, 26, 10, 8, k.yellow) + star(70, 62, 22, 9, 8, k.pink) + star(68, 22, 11, 4, 6, '#9fd0e8') + star(26, 76, 9, 4, 6, '#b8e0b0'); },
    stopbutton: function () { return c(50, 50, 34, k.red) + tx(50, 57, 18, 'STOP', '#fff'); },
    morning: function () { return G.sunrise(); },
    star: function () { return star(50, 50, 38, 16, 5, k.yellow); }
  };

  /* ---- 인물 ---- */
  var WHO = {
    h: { name: '도담', shirt: '#8fb3d1', hair: 'cap', hairColor: '#5a4636' },
    d: { name: '아람', shirt: '#9cc79c', hair: 'long', hairColor: '#3b3b4f' },
    t: { name: '선생님', shirt: '#b8a6d1', hair: 'bun', hairColor: '#7a6a58' },
    a: { name: '가족', shirt: '#e3b7a0', hair: 'cap', hairColor: '#6b4f3a' },
    p: { name: '경찰', shirt: '#6f86a8', hair: 'police', hairColor: '#3b4a63' }
  };

  function eyesDots() { return '<circle cx="43" cy="33" r="2.4" fill="' + INK + '"/><circle cx="57" cy="33" r="2.4" fill="' + INK + '"/>'; }
  function eyesBig() { return c(43, 33, 5, '#fff') + c(57, 33, 5, '#fff') + '<circle cx="43" cy="33" r="1.9" fill="' + INK + '"/><circle cx="57" cy="33" r="1.9" fill="' + INK + '"/>'; }
  var FACE = {
    ok: function () { return eyesDots() + l('M45 43Q50 46 55 43'); },
    joy: function () {
      return l('M38 35Q43 28 48 35') + l('M52 35Q57 28 62 35') + p('M41 40Q50 54 59 40Z', '#fff') +
        '<ellipse cx="36" cy="41" rx="4" ry="2.4" fill="#f1b5b5"/><ellipse cx="64" cy="41" rx="4" ry="2.4" fill="#f1b5b5"/>';
    },
    sad: function () { return eyesDots() + l('M37 29L47 25') + l('M63 29L53 25') + l('M43 47Q50 40 57 47') + p('M40 38Q37 43 40 46Q43 43 40 38Z', k.blue); },
    angry: function () { return eyesDots() + l('M37 24L47 30', k.warn, 3) + l('M63 24L53 30', k.warn, 3) + l('M44 46Q50 42 56 46') + l('M66 12h9M70.5 7.5v9', k.warn, 3); },
    scared: function () { return eyesBig() + l('M38 24Q43 20 48 24') + l('M52 24Q57 20 62 24') + l('M43 47Q46.5 42 50 47Q53.5 42 57 47') + p('M68 24C64 31 63 35 68 36C73 35 72 31 68 24Z', k.blue); },
    surprised: function () { return eyesBig() + l('M38 22Q43 17 48 22') + l('M52 22Q57 17 62 22') + e(50, 46, 3.8, 5, '#b57a70'); },
    worried: function () { return eyesDots() + l('M37 29L47 25') + l('M63 29L53 25') + l('M44 46Q47 43 50 46Q53 49 56 46') + p('M66 16C62 23 61 27 66 28C71 27 70 23 66 16Z', k.blue); },
    upset: function () { return eyesDots() + l('M37 28L47 25') + l('M63 28L53 25') + l('M44 47Q50 42 57 47') + l('M46 17v5M50 16v6M54 17v5', k.dblue, 2); },
    shy: function () {
      return l('M38 32Q43 37 48 32') + l('M52 32Q57 37 62 32') + '<ellipse cx="37" cy="41" rx="6" ry="3.6" fill="#f1b5b5"/><ellipse cx="63" cy="41" rx="6" ry="3.6" fill="#f1b5b5"/>' + l('M46 45Q50 48 54 45');
    }
  };

  function hairShape(who) {
    var w = WHO[who];
    if (w.hair === 'long') return p('M28 36C24 6 76 6 72 36L72 54L66 54L66 30C58 22 42 22 34 30L34 54L28 54Z', w.hairColor);
    if (w.hair === 'bun') return c(50, 8, 8, w.hairColor) + p('M29 32C27 10 73 10 71 32C62 22 38 22 29 32Z', w.hairColor);
    if (w.hair === 'police') return p('M28 24C30 6 70 6 72 24Z', w.hairColor) + r(24, 22, 52, 6, w.hairColor, 3) + c(50, 14, 3, k.yellow);
    return p('M29 34C26 8 46 4 54 6C68 8 74 20 71 34C66 26 56 20 48 20C40 22 32 26 29 34Z', w.hairColor);
  }

  function char(who, emo, pose) {
    var w = WHO[who], body, head, extras = '', out;
    body = p('M24 96C24 70 34 58 50 58C66 58 76 70 76 96Z', w.shirt);
    head = c(50, 34, 20, k.skin);
    if (pose === 'up') extras = l('M70 70Q86 62 82 42', w.shirt, 9) + c(82, 36, 6, k.skin);
    out = extras + body + head + hairShape(who) + (FACE[emo] || FACE.ok)();
    if (who === 't') out += rc(43, 33, 6.5, INK, 2) + rc(57, 33, 6.5, INK, 2) + l('M49.5 33H50.5', INK, 2);
    if (pose === 'run') return l('M4 50H22M2 64H20M6 78H24', k.dgray, 3) + g('translate(8 4) rotate(8 50 60)', out);
    if (pose === 'fall') return g('rotate(-80 50 55)', out) + l('M70 18L78 8M82 26L94 22', k.dgray, 3);
    return out;
  }

  function parseToken(t) {
    var m = /^([hdtap])(?::(\w+))?(?:!(\w+))?$/.exec(t);
    if (m && WHO[m[1]]) return { who: m[1], emo: m[2] || 'ok', pose: m[3] || '' };
    return { glyph: t };
  }

  function layout(n) {
    if (n === 1) return [[50, 50, 1]];
    if (n === 2) return [[27, 52, 0.64], [73, 52, 0.64]];
    return [[17, 52, 0.4], [50, 52, 0.4], [83, 52, 0.4]];
  }

  function inner(spec) {
    var toks = String(spec).trim().split(/\s+/), pos = layout(toks.length), out = '', i, t, s, body;
    for (i = 0; i < toks.length; i++) {
      t = parseToken(toks[i]);
      body = t.who ? char(t.who, t.emo, t.pose) : (G[t.glyph] ? G[t.glyph]() : '');
      s = pos[i];
      out += g('translate(' + (s[0] - 50 * s[2]) + ' ' + (s[1] - 50 * s[2]) + ') scale(' + s[2] + ')', body);
    }
    return out;
  }

  window.Art = {
    svg: function (spec, cls) {
      /* 표정이 있는 인물 한 명만 그릴 때는 얼굴이 크게 보이도록 상체만 확대한다 (감정 낱말 학습용) */
      var toks = String(spec).trim().split(/\s+/), t = toks.length === 1 ? parseToken(toks[0]) : null;
      var vb = t && t.who && t.emo !== 'ok' && !t.pose ? '14 2 72 72' : '0 0 100 100';
      return '<svg class="' + (cls || 'pic') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + inner(spec) + '</svg>';
    },
    /* 검증용: spec 안에 그림이 없는 낱말이 있는지 */
    unknown: function (spec) {
      return String(spec).trim().split(/\s+/).filter(function (t) { var x = parseToken(t); return !x.who && !G[x.glyph]; });
    },
    names: function () { return Object.keys(G); }
  };
})();
