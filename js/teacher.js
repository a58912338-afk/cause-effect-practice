/* 교사 모드: 설정, 문항 직접 고르기, 결과 보기.
   (비밀번호 잠금은 2026-12-07 사용자 결정으로 뺐다. "선생님과 함께"를 누르면 바로 들어간다.)
   설정은 그 기기 브라우저에만 저장된다(개인정보 아님). */
var Teacher = (function () {
  function enter() { App.mode = 'teacher'; App.go('levels'); }

  /* ---------- 설정 ---------- */
  function opt(key, val, label, cur) {
    return '<button class="btn tgl" data-act="setopt" data-k="' + key + '" data-v="' + val + '" aria-pressed="' + (cur === val) + '">' + label + '</button>';
  }
  Screens.settings = function () {
    var s = Settings.get();
    App.render('<h1 class="ptitle" tabindex="-1" data-focus>교사 설정</h1>' +
      '<div class="setrow"><h2>글자 크기</h2><div class="row">' + opt('font', 'normal', '보통', s.font) + opt('font', 'big', '크게', s.font) + '</div></div>' +
      '<div class="setrow"><h2>읽어주기</h2><div class="row">' + opt('read', 'manual', '버튼을 누르면 읽기', s.read) + opt('read', 'auto', '자동으로 읽기', s.read) + '</div>' +
      '<p class="pnote" id="speechnote">' + Speech.statusText() + '</p></div>' +
      '<div class="setrow"><h2>한 회차 문항 수</h2><div class="row">' + opt('count', 4, '4문항', s.count) + opt('count', 6, '6문항', s.count) + opt('count', 8, '8문항', s.count) + '</div></div>' +
      (!Store.works ? '<p class="pnote">이 브라우저는 설정을 저장하지 못해요. 창을 닫으면 설정이 처음으로 돌아가요.</p>' : '<p class="pnote">설정은 이 기기의 이 브라우저에만 저장돼요. (학생 정보는 저장하지 않아요)</p>') +
      '<div class="row"><button class="btn primary" data-act="setback">단계 고르기로 돌아가기</button></div>', 'settings');
  };
  Acts.setopt = function (el) {
    var s = Settings.get(), k = el.getAttribute('data-k'), v = el.getAttribute('data-v');
    s[k] = k === 'count' ? +v : v;
    Settings.save(s);
    Screens.settings();
  };
  Acts.setback = function () { App.go('levels'); };

  /* ---------- 문항 직접 고르기 ---------- */
  var rowList = [];
  function rowsFor(level, topic) {
    var g = Quiz.group(level, topic), rows = [], i;
    g.pairs.forEach(function (p) { rows.push({ type: 'res', ids: [p.id], text: '원인 “' + p.c + '” → 결과 고르기' }); });
    g.pairs.forEach(function (p) { rows.push({ type: 'cause', ids: [p.id], text: '결과 “' + p.r + '” → 원인 고르기' }); });
    for (i = 0; i + 2 < g.pairs.length; i += 3) {
      rows.push({ type: 'match', ids: g.pairs.slice(i, i + 3).map(function (p) { return p.id; }), text: g.pairs.slice(i, i + 3).map(function (p) { return p.c; }).join(' / ') });
    }
    g.seqs.forEach(function (s) { rows.push({ type: 'seq', ids: [s.id], text: s.cards.map(function (c) { return c.text; }).join(' → ') }); });
    return rows;
  }
  Screens.custom = function () {
    var html = '', last = '';
    rowList = rowsFor(App.level, App.topic);
    rowList.forEach(function (r, i) {
      if (r.type !== last) { html += '<h2 class="rh">' + TYPES[r.type] + '</h2>'; last = r.type; }
      html += '<label class="crow"><input type="checkbox" data-i="' + i + '"> <span>' + Util.esc(r.text) + '</span></label>';
    });
    App.render('<h1 class="ptitle" tabindex="-1" data-focus>문항 직접 고르기</h1><p class="pnote">' + LEVELS[App.level - 1].name + ' · ' +
      TOPICS.filter(function (t) { return t.key === App.topic; })[0].name + '. 풀 문항을 고르면 유형 순서(고르기 → 짝짓기 → 순서)대로 나와요.</p>' +
      '<div class="clist">' + html + '</div><p class="ccount" id="ccount" role="status">0문항 골랐어요.</p>' +
      '<div class="row"><button class="btn" data-act="ccancel">돌아가기</button><button class="btn primary" id="cstart" data-act="cstart" aria-disabled="true">시작하기</button></div>', 'custom');
  };
  function picked() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('.crow input'), function (c) { if (c.checked) out.push(rowList[+c.getAttribute('data-i')]); });
    return out;
  }
  document.addEventListener('change', function (ev) {
    if (App.screen !== 'custom' || !ev.target.closest || !ev.target.closest('.crow')) return;
    var n = picked().length;
    document.getElementById('ccount').textContent = n + '문항 골랐어요.';
    document.getElementById('cstart').setAttribute('aria-disabled', n ? 'false' : 'true');
  });
  Acts.cstart = function () {
    var rows = picked();
    if (!rows.length) return;
    Quiz.start({ level: App.level, topic: App.topic, rows: rows });
  };
  Acts.ccancel = function () { App.go('topics'); };

  return { enter: enter };
})();
