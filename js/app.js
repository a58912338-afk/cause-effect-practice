/* 화면 흐름: 시작 → 단계 → 주제 → (문제 회차) → 쉬어 가기 → 끝 */
function topicOf(key) { return TOPICS.filter(function (t) { return t.key === key; })[0]; }

Screens.start = function () {
  App.mode = 'solo'; App.session = null; App.custom = false;   // 시작 화면으로 오면 혼자 모드로 돌아감
  App.render(
    '<div class="hero"><div class="hbub">' + Art.svg('h:joy', 'pic hero') + '<span class="hname">' + CHARS.h.name + '</span></div>' +
    '<div class="hbub">' + Art.svg('d:joy', 'pic hero') + '<span class="hname">' + CHARS.d.name + '</span></div></div>' +
    '<h1 class="title" tabindex="-1" data-focus><span class="tc">원인</span>과 <span class="tr">결과</span></h1>' +
    '<p class="sub">' + CHARS.h.name + ', ' + CHARS.d.name + '과 함께 왜 그랬는지 생각해 봐요.</p>' +
    '<div class="pairrow demo"><div class="card cause"><span class="tag">원인</span>' + Art.svg('rain') + '<p class="ctext">비가 왔어요.</p></div>' +
    '<div class="arrow" aria-hidden="true">→</div><div class="card result"><span class="tag">결과</span>' + Art.svg('puddle') + '<p class="ctext">길이 젖었어요.</p></div></div>' +
    '<div class="bigbtns"><button class="btn big primary" data-act="solo"><span class="bi">' + Art.svg('h:ok', 'pic bic') + '</span>혼자 연습하기</button>' +
    '<button class="btn big" data-act="teacher"><span class="bi">' + Art.svg('t:ok', 'pic bic') + '</span>선생님과 함께</button></div>',
    'start');
};
Acts.solo = function () { App.mode = 'solo'; App.go('levels'); };
Acts.teacher = function () { Teacher.enter(); };
Acts.home = function () { App.go('start'); };

Screens.levels = function () {
  var rec = App.mode === 'solo' ? App.recLevel() : 0, cards = '';
  LEVELS.forEach(function (l) {
    cards += '<button class="pick pk-' + l.n + '" data-act="level" data-n="' + l.n + '"><span class="pnum">' + l.n + '</span>' + Art.svg(l.pic) + '<span class="pname">' + l.name + '</span><span class="pdesc">' + l.desc + '</span>' +
      (rec === l.n ? '<span class="rec">먼저 해 봐요</span>' : '') + '</button>';
  });
  App.render('<div class="row top"><button class="btn small" data-act="home">처음으로</button>' +
    (App.mode === 'teacher' ? '<span class="who">선생님 모드</span><button class="btn small" data-act="gosettings">설정</button>' : '') + '</div>' +
    '<h1 class="title sm" tabindex="-1" data-focus>단계를 골라요</h1><div class="picks">' + cards + '</div>', 'levels');
};
Acts.level = function (el) { App.level = +el.getAttribute('data-n'); App.go('topics'); };
Acts.gosettings = function () { App.go('settings'); };

Screens.topics = function () {
  var cards = '';
  TOPICS.forEach(function (t) {
    cards += '<button class="pick pt-' + t.key + '" data-act="topic" data-k="' + t.key + '">' + Art.svg(t.pic) + '<span class="pname">' + t.name + '</span></button>';
  });
  App.render('<div class="row top"><button class="btn small" data-act="golevels">단계 다시 고르기</button>' +
    (App.mode === 'teacher' ? '<span class="who">선생님 모드</span><button class="btn small tgl" data-act="togcustom" aria-pressed="' + !!App.custom + '">문항 직접 고르기 ' + (App.custom ? '켬' : '끔') + '</button>' : '') + '</div>' +
    '<h1 class="title sm" tabindex="-1" data-focus>' + LEVELS[App.level - 1].name + ' · ' + LEVELS[App.level - 1].desc + '</h1><p class="sub">이야기 주제를 골라요</p>' +
    '<div class="picks four">' + cards + '</div>', 'topics');
};
Acts.golevels = function () { App.go('levels'); };
Acts.togcustom = function () { App.custom = !App.custom; App.go('topics'); };
Acts.topic = function (el) {
  App.topic = el.getAttribute('data-k');
  if (App.mode === 'teacher' && App.custom) { App.go('custom'); return; }
  Quiz.start({ level: App.level, topic: App.topic, count: Settings.get().count });
};

Screens.rest = function () {
  var S = App.session;
  App.render('<div class="hero"><div class="hbub">' + Art.svg('t:joy', 'pic hero') + '</div></div>' +
    '<h1 class="title sm" tabindex="-1" data-focus>잘하고 있어요.</h1><p class="sub">지금까지 ' + S.results.length + '문제를 풀었어요. 계속할까요?</p>' +
    '<div class="bigbtns"><button class="btn big primary" data-act="restgo">계속해요</button>' +
    (App.mode === 'solo' ? '<button class="btn big" data-act="restend">그만할래요</button>' : '') + '</div>', 'rest');
};
Acts.restgo = function () { App.go('quiz'); };
Acts.restend = function () { App.go('end'); };

Screens.end = function () {
  var S = App.session, n = S.results.length, all = n === S.qs.length;
  if (all) App.done[S.level] = true;
  App.render('<div class="hero"><div class="hbub">' + Art.svg('star', 'pic hero') + '</div></div>' +
    '<h1 class="title" tabindex="-1" data-focus>오늘 ' + n + '문제를 풀었어요.</h1><p class="sub">' + (all ? '끝까지 해 봤어요. 잘했어요!' : '오늘은 여기까지 했어요. 잘했어요!') + '</p>' +
    '<div class="bigbtns">' + (App.mode === 'teacher' ? '<button class="btn big primary" data-act="report">결과 보기 / 인쇄</button>' : '') +
    '<button class="btn big' + (App.mode === 'teacher' ? '' : ' primary') + '" data-act="again">한 번 더 하기</button><button class="btn big" data-act="home">처음으로</button></div>', 'end');
};
Acts.report = function () { App.go('report'); };
Acts.again = function () {
  if (App.session.custom) { App.go('topics'); return; }
  Quiz.start({ level: App.level, topic: App.topic, count: Settings.get().count });
};

document.addEventListener('DOMContentLoaded', function () { App.boot(); });
