/* 읽어주기: 브라우저 기본 음성(Web Speech API, ko-KR). 외부 전송 없음.
   한국어 음성이 없으면 읽어주기 버튼을 숨긴다. */
var Speech = {
  voice: null,
  init: function () {
    var self = this;
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return;
    function load() {
      var vs = window.speechSynthesis.getVoices() || [], i;
      self.voice = null;
      for (i = 0; i < vs.length; i++) {
        if (/^ko/i.test(String(vs[i].lang).replace('_', '-'))) { self.voice = vs[i]; break; }
      }
      self.refresh();
    }
    load();
    if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', load);
    else window.speechSynthesis.onvoiceschanged = load;
  },
  ok: function () { return !!this.voice; },
  statusText: function () {
    return this.ok() ? '이 기기에서 한국어 읽어주기를 쓸 수 있어요.' : '이 기기에서는 한국어 읽어주기 음성을 찾지 못했어요. (읽어주기 버튼이 보이지 않아요)';
  },
  refresh: function () {
    var self = this;
    var note = document.getElementById('speechnote');
    Array.prototype.forEach.call(document.querySelectorAll('.read-btn'), function (b) { b.hidden = !self.ok(); });
    if (note) note.textContent = self.statusText();
  },
  speak: function (text) {
    if (!this.ok() || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.voice = this.voice; u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) { /* 읽어주기 실패는 조용히 넘어감 */ }
  },
  stop: function () { try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { /* 무시 */ } }
};
