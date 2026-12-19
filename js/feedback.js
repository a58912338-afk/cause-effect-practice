/* 피드백: 낙인 없는 격려. 소리·화려한 효과·빨간 X 없음. 문제 화면 아래쪽(#fb)에 표시한다.
   말풍선 옆 그림은 감정 문항과 헷갈리지 않게 표정 없는 별(정답)이나 차분한 선생님(다시 생각)만 쓴다. */
var Feedback = {
  el: function () { return document.getElementById('fb'); },
  say: function (text) { if (Settings.get().read === 'auto') Speech.speak(text); },
  clear: function () { var e = this.el(); if (e) e.innerHTML = ''; },
  wrap: function (face, inner, cls) {
    return '<div class="fb-wrap">' + '<div class="fb-face">' + Art.svg(face, 'pic fbic') + '</div><div class="fb-bubble' + (cls ? ' ' + cls : '') + '">' + inner + '</div></div>';
  },
  /* 힌트 버튼으로 본 힌트 */
  hint: function (text) {
    this.el().innerHTML = this.wrap('t:ok', '<p class="fb-title">힌트</p><p class="fb-body">' + Util.mark(text) + '</p>');
    this.say(Util.plain(text));
  },
  /* 첫 오답 */
  retry: function (hint) {
    this.el().innerHTML = this.wrap('t:ok', '<p class="fb-title">다시 한번 생각해 볼까요?</p><p class="fb-body">' + Util.mark(hint) + '</p>');
    this.say('다시 한번 생각해 볼까요? ' + Util.plain(hint));
  },
  /* 정답 / 정답 보여 주기: lines는 원인-결과 문장 목록 */
  done: function (kind, lines, nextLabel) {
    var title = kind === 'reveal' ? '정답은 이거예요. 같이 읽어 봐요.' : '맞아요!';
    var body = lines.map(function (t) { return '<li>' + Util.esc(t).replace(/\n/g, '<br>') + '</li>'; }).join('');
    this.el().innerHTML = this.wrap(kind === 'reveal' ? 't:ok' : 'star',
      '<p class="fb-title' + (kind === 'reveal' ? '' : ' ok') + '">' + title + '</p><ul class="fb-lines">' + body + '</ul>', kind === 'reveal' ? '' : 'good') +
      '<div class="fb-next"><button class="btn primary" data-act="next" data-focus>' + Util.esc(nextLabel) + '</button></div>';
    var n = this.el().querySelector('[data-focus]'); if (n) n.focus({ preventScroll: true });
    this.say(title + ' ' + lines.join(' ').replace(/\n/g, ' '));
  }
};
