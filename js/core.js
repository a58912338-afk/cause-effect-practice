/* 공통: 도우미, 저장소(교사 설정만), 화면 틀.
   학습 기록은 어디에도 저장하지 않는다(메모리에만, 창을 닫으면 사라짐). */
var Util = {
  esc: function (s) {
    return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; });
  },
  /* *강조* 표시를 <mark>로 */
  mark: function (s) { return Util.esc(s).replace(/\*([^*]+)\*/g, '<mark>$1</mark>'); },
  plain: function (s) { return String(s).replace(/\*/g, ''); },
  shuffle: function (a) {
    var b = a.slice(), i, j, t;
    for (i = b.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = b[i]; b[i] = b[j]; b[j] = t; }
    return b;
  },
  check: '<svg class="chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#2f6b49" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  speaker: '<svg class="spk" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="#3d4a59"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" fill="none" stroke="#3d4a59" stroke-width="2" stroke-linecap="round"/></svg>'
};

var Store = {
  prefix: 'wic.', mem: {}, works: false,
  init: function () {
    try { localStorage.setItem('wic.t', '1'); localStorage.removeItem('wic.t'); this.works = true; } catch (e) { this.works = false; }
  },
  get: function (k, d) {
    var v = null;
    try { v = this.works ? localStorage.getItem(this.prefix + k) : (this.mem[k] == null ? null : this.mem[k]); } catch (e) { v = null; }
    if (v == null) return d;
    try { return JSON.parse(v); } catch (e) { return d; }
  },
  set: function (k, v) {
    var s = JSON.stringify(v);
    try { if (this.works) localStorage.setItem(this.prefix + k, s); else this.mem[k] = s; } catch (e) { this.mem[k] = s; }
  },
  del: function (k) {
    try { if (this.works) localStorage.removeItem(this.prefix + k); } catch (e) { /* 무시 */ }
    delete this.mem[k];
  }
};
Store.init();

/* 교사 설정 (그 기기 브라우저에만 저장, 개인정보 아님) */
var Settings = {
  defaults: { font: 'normal', read: 'manual', count: 6 },
  get: function () {
    var s = Store.get('settings', {}), d = this.defaults, out = {};
    out.font = s.font === 'big' ? 'big' : d.font;
    out.read = s.read === 'auto' ? 'auto' : d.read;
    out.count = (s.count === 4 || s.count === 6 || s.count === 8) ? s.count : d.count;
    return out;
  },
  save: function (s) { Store.set('settings', s); this.apply(); },
  apply: function () { document.body.classList.toggle('big', this.get().font === 'big'); }
};

/* 화면 틀: 화면은 Screens[이름](인자)가 그리고, 버튼은 data-act="이름" → Acts[이름](요소) 로 처리한다 */
var Screens = {}, Acts = {};
var App = {
  mode: 'solo', level: 1, topic: 'daily', screen: '', session: null,
  seen: {}, done: {},
  root: null,
  go: function (name, arg) { this.screen = name; Speech.stop(); Screens[name](arg); },
  render: function (html, cls) {
    this.root.className = 'screen ' + (cls || '');
    this.root.innerHTML = html;
    window.scrollTo(0, 0);
    var f = this.root.querySelector('[data-focus]');
    if (f) f.focus({ preventScroll: true });
  },
  modal: function (html) {
    var m = document.getElementById('modal');
    if (!html) { m.hidden = true; m.innerHTML = ''; return; }
    m.innerHTML = '<div class="dlg" role="dialog" aria-modal="true">' + html + '</div>';
    m.hidden = false;
    var f = m.querySelector('[data-focus]'); if (f) f.focus();
  },
  /* 확인 대화상자: 확인하면 Acts.__yes 실행 */
  confirm: function (msg, yesLabel, noLabel, onYes) {
    Acts.__yes = function () { App.modal(); onYes(); };
    this.modal('<p class="dlg-msg">' + Util.esc(msg) + '</p><div class="row"><button class="btn" data-act="__no" data-focus>' + Util.esc(noLabel) +
      '</button><button class="btn primary" data-act="__yes">' + Util.esc(yesLabel) + '</button></div>');
  },
  recLevel: function () { var n; for (n = 1; n <= 3; n++) { if (!this.done[n]) return n; } return 3; },
  boot: function () {
    this.root = document.getElementById('app');
    Store.del('pin'); Store.del('salt');   // 예전에 저장됐을 수 있는 비밀번호 흔적 정리(잠금 기능은 없앴음)
    Settings.apply();
    Acts.__no = function () { App.modal(); };
    document.addEventListener('click', function (ev) {
      var el = ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      var fn = Acts[el.getAttribute('data-act')];
      if (fn) fn(el, ev);
    });
    Speech.init();
    this.go('start');
  }
};
