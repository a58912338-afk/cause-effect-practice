/* 교사용 결과 화면(인쇄용). 한 회차의 결과만 보여 주고, 어디에도 저장·전송하지 않는다.
   이름은 앱에서 입력받지 않는다 — 종이에 손으로 쓰는 빈칸만 둔다. */
Screens.report = function () {
  var S = App.session, i, rows = '', sum = '', types = ['res', 'cause', 'match', 'seq'];
  var OUT = { first: '처음에 맞았어요', second: '두 번째에 맞았어요', shown: '정답을 보고 확인했어요' };
  var date = new Date(S.date).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  var topic = TOPICS.filter(function (t) { return t.key === S.topic; })[0].name;

  for (i = 0; i < S.results.length; i++) {
    var r = S.results[i];
    rows += '<tr><td>' + r.n + '</td><td>' + Util.esc(TYPES[r.type]) + '</td><td class="l">' + Util.esc(r.label) + '</td><td>' + OUT[r.outcome] +
      '</td><td>' + r.attempts + '번</td><td>' + (r.hint ? '보았음' : '-') + '</td></tr>';
  }
  types.forEach(function (t) {
    var list = S.results.filter(function (r) { return r.type === t; });
    if (!list.length) return;
    sum += '<tr><td class="l">' + Util.esc(TYPES[t]) + '</td><td>' + list.length + '</td><td>' +
      list.filter(function (r) { return r.outcome === 'first'; }).length + '</td><td>' +
      list.filter(function (r) { return r.outcome === 'shown'; }).length + '</td><td>' +
      list.filter(function (r) { return r.hint; }).length + '</td></tr>';
  });

  App.render(
    '<div class="row noprint"><button class="btn" data-act="repback">돌아가기</button>' +
    '<button class="btn primary" data-act="print">인쇄하기 (PDF로 저장 가능)</button></div>' +
    '<h1 class="rtitle" tabindex="-1" data-focus>원인-결과 추론 연습 결과</h1>' +
    '<p class="nameline">이름: <span class="blank"></span></p>' +
    '<p class="rinfo">날짜: ' + Util.esc(date) + '<br>단계·주제: ' + LEVELS[S.level - 1].name + ' ' + LEVELS[S.level - 1].desc + ' · ' + Util.esc(topic) +
    (S.custom ? ' (선생님이 고른 문항)' : '') + '<br>푼 문항: ' + S.results.length + ' / ' + S.qs.length + '문항</p>' +
    '<table class="rt"><thead><tr><th>번호</th><th>유형</th><th>문항</th><th>결과</th><th>시도</th><th>힌트</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<h2 class="rh">유형별 요약</h2>' +
    '<table class="rt"><thead><tr><th>유형</th><th>푼 문항</th><th>처음에 맞음</th><th>정답을 보고 확인</th><th>힌트를 본 문항</th></tr></thead><tbody>' + sum + '</tbody></table>' +
    '<p class="rnote">※ 이 결과는 이 화면에만 있고 앱에 저장되지 않아요. 창을 닫거나 새로고침하면 사라지니, 필요하면 인쇄하거나 PDF로 저장하세요.<br>' +
    '※ 점수가 아니라 학생이 어떤 도움을 받으며 풀었는지 보기 위한 기록이에요.</p>',
    'report'
  );
};
Acts.print = function () { window.print(); };
Acts.repback = function () { App.go('end'); };
