/* 문항 엔진: 회차 구성 + 4가지 문항 유형 + 피드백 흐름
   유형: res(원인 보고 결과 고르기) cause(결과 보고 원인 고르기) match(짝짓기) seq(순서 배열)
   피드백: 정답 → 맞아요 / 첫 오답 → 다시 한번 + 힌트 / 두 번째 오답 → 정답 보여 주기 */
var Quiz = (function () {
  var PLANS = {
    4: ['res', 'cause', 'match', 'seq'],
    6: ['res', 'res', 'cause', 'cause', 'match', 'seq'],
    8: ['res', 'res', 'cause', 'cause', 'match', 'match', 'seq', 'seq']
  };
  var ORD = ['첫째', '둘째', '셋째', '넷째'];
  var MATCH_HINT = '원인과 결과를 이어서 생각해요. *쉬운 것*부터 짝지어요.';
  var SEQ_HINT = '*먼저* 일어난 일은 무엇일까요? 그다음에 *이어지는 일*을 찾아요.';
  var S = null;   // 지금 회차
  var st = null;  // 지금 문항의 진행 상태

  function cur() { return S.qs[S.idx]; }
  /* 정답 뒤에 보여 주는 문장: "○○해서 △△했어요." + "왜냐하면 ○○ 때문이에요." */
  function pairLine(p) { return p.full + '\n' + p.why; }
  function byId(list, id) { var i; for (i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; } return null; }
  function group(level, topic) {
    return {
      pairs: PAIRS.filter(function (p) { return p.level === level && p.topic === topic; }),
      seqs: SEQS.filter(function (s) { return s.level === level && s.topic === topic; })
    };
  }
  /* 덜 나온 문항이 먼저 오게(같은 묶음을 또 해도 겹침을 줄임) */
  function bySeen(list) {
    return Util.shuffle(list).sort(function (a, b) { return (App.seen[a.id] || 0) - (App.seen[b.id] || 0); });
  }
  /* 짝짓기용 3쌍: 결과 문장이 서로 다른 것으로 */
  function triple(pairs, start) {
    var out = [], used = {}, i, p;
    for (i = 0; i < pairs.length && out.length < 3; i++) {
      p = pairs[(start + i) % pairs.length];
      if (!used[p.r]) { used[p.r] = 1; out.push(p); }
    }
    return out;
  }

  function build(level, topic, count) {
    var g = group(level, topic), pairs = bySeen(g.pairs), seqs = bySeen(g.seqs), plan = PLANS[count] || PLANS[6];
    var qs = [], ri = 0, matchStart = 0, si = 0;
    plan.forEach(function (t) { if (t === 'res' || t === 'cause') matchStart++; });
    plan.forEach(function (t) {
      if (t === 'res' || t === 'cause') { qs.push({ type: t, pair: pairs[ri % pairs.length] }); ri++; }
      else if (t === 'match') { qs.push({ type: 'match', pairs: triple(pairs, matchStart) }); matchStart += 3; }
      else { qs.push({ type: 'seq', seq: seqs[si % seqs.length] }); si++; }
    });
    return qs;
  }
  /* 교사가 직접 고른 문항: rows = [{type, ids}] */
  function fromRows(rows) {
    var order = { res: 0, cause: 1, match: 2, seq: 3 };
    return rows.slice().sort(function (a, b) { return order[a.type] - order[b.type]; }).map(function (r) {
      if (r.type === 'match') return { type: 'match', pairs: r.ids.map(function (id) { return byId(PAIRS, id); }) };
      if (r.type === 'seq') return { type: 'seq', seq: byId(SEQS, r.ids[0]) };
      return { type: r.type, pair: byId(PAIRS, r.ids[0]) };
    });
  }
  function markSeen(qs) {
    qs.forEach(function (q) {
      var ids = q.pair ? [q.pair.id] : q.pairs ? q.pairs.map(function (p) { return p.id; }) : [q.seq.id];
      ids.forEach(function (id) { App.seen[id] = (App.seen[id] || 0) + 1; });
    });
  }
  function start(opts) {
    var qs = opts.rows ? fromRows(opts.rows) : build(opts.level, opts.topic, opts.count);
    markSeen(qs);
    S = App.session = {
      mode: App.mode, level: opts.level, topic: opts.topic, qs: qs, idx: 0, results: [], restDone: false,
      rest: qs.length >= 4 ? Math.floor(qs.length / 2) : 0, date: new Date(), custom: !!opts.rows
    };
    App.go('quiz');
  }

  /* ---------- 문항 정보 ---------- */
  function label(q) {
    if (q.type === 'res') return '원인 “' + q.pair.c + '” → 결과 고르기';
    if (q.type === 'cause') return '결과 “' + q.pair.r + '” → 원인 고르기';
    if (q.type === 'match') return q.pairs.map(function (p) { return p.c; }).join(' / ');
    return q.seq.cards[0].text + ' … ' + q.seq.cards[q.seq.cards.length - 1].text;
  }
  function singleOpts(q) {
    var p = q.pair, o, keys;
    if (q.type === 'res') {
      if (p.emo) {
        keys = [p.emo.key].concat(p.emo.wrong);
        o = keys.map(function (k) { return { text: EMOTIONS[k].name, icon: p.emo.who + ':' + k, ok: k === p.emo.key }; });
      } else {
        o = [{ text: p.r, ok: true }].concat(p.wr.map(function (t) { return { text: t, ok: false }; }));
      }
    } else {
      o = [{ text: p.c, ok: true }].concat(p.wc.map(function (t) { return { text: t, ok: false }; }));
    }
    return Util.shuffle(o);
  }
  function readText(q) {
    var t, i;
    if (q.type === 'res' || q.type === 'cause') {
      t = q.type === 'res' ? '원인. ' + q.pair.c + ' 그래서 어떻게 되었을까요?' : '결과. ' + q.pair.r + ' 왜 그랬을까요?';
      st.opts.forEach(function (o, k) { t += ' ' + (k + 1) + '번. ' + o.text + '.'; });
      return t;
    }
    if (q.type === 'match') {
      t = '원인과 결과를 짝지어요. 원인.';
      st.causes.forEach(function (p) { t += ' ' + p.c; });
      t += ' 결과.';
      st.results.forEach(function (p) { t += ' ' + p.r; });
      return t;
    }
    t = '일어난 순서대로 놓아요.';
    for (i = 0; i < st.order.length; i++) t += ' ' + q.seq.cards[st.order[i]].text;
    return t;
  }

  /* ---------- 공통 틀 ---------- */
  /* 진행 점: 푼 문항은 채워진 점, 지금 문항은 굵은 테두리, 남은 문항은 빈 점 (글자 없음, 숫자는 옆에 따로 표시) */
  function progressDots() {
    var i, s = '<span class="pdots" aria-hidden="true">';
    for (i = 0; i < S.qs.length; i++) s += '<span class="pd' + (i < S.idx ? ' done' : i === S.idx ? ' now' : '') + '"></span>';
    return s + '</span>';
  }
  function head() {
    return '<header class="qhead"><button class="btn small" data-act="exit">나가기</button>' +
      '<div class="progress">' + (S.idx + 1) + ' / ' + S.qs.length + progressDots() + '</div>' +
      '<div class="tools"><button class="btn small read-btn" data-act="read"' + (Speech.ok() ? '' : ' hidden') + '>' + Util.speaker + ' 읽어 주기</button>' +
      '<button class="btn small" data-act="hint">힌트</button></div></header>';
  }
  function card(kind, pic, text, unknown) {
    return '<div class="card ' + kind + (unknown ? ' unknown' : '') + '" id="card-' + kind + '"><span class="tag">' + (kind === 'cause' ? '원인' : '결과') + '</span>' +
      Art.svg(pic) + '<p class="ctext">' + text + '</p></div>';
  }
  function pairRow(q, filled) {
    var p = q.pair, showC = q.type === 'res' || filled, showR = q.type === 'cause' || filled;
    return '<div class="pairrow" id="pairrow">' +
      (showC ? card('cause', p.cIcon, Util.esc(p.c)) : card('cause', 'qmark', '무엇일까요?', true)) +
      '<div class="arrow" aria-hidden="true">→</div>' +
      (showR ? card('result', p.rIcon, Util.esc(p.r)) : card('result', 'qmark', '무엇일까요?', true)) + '</div>';
  }
  function optsHtml() {
    return '<div class="opts" role="group">' + st.opts.map(function (o, i) {
      return '<button class="opt" data-act="pick" data-i="' + i + '"><span class="num">' + (i + 1) + '</span>' +
        (o.icon ? Art.svg(o.icon, 'pic sm') : '') + '<span class="otext">' + Util.esc(o.text) + '</span></button>';
    }).join('') + '</div>';
  }

  function newState(q) {
    var n, a, i;
    st = { attempts: 0, hint: false, done: false };
    if (q.type === 'res' || q.type === 'cause') st.opts = singleOpts(q);
    else if (q.type === 'match') {
      st.causes = Util.shuffle(q.pairs); st.results = Util.shuffle(q.pairs);
      st.link = {}; st.order = []; st.locked = {}; st.sel = null;
    } else {
      n = q.seq.cards.length; a = [];
      for (i = 0; i < n; i++) a.push(i);
      do { st.order = Util.shuffle(a); } while (st.order.join() === a.join());
      st.slots = []; for (i = 0; i < n; i++) st.slots.push(null);
      st.lockedSlot = {}; st.sel = null; st.warn = false;
    }
  }

  function draw() {
    var q = cur(), body;
    newState(q);
    if (q.type === 'res' || q.type === 'cause') {
      body = '<p class="prompt">' + (q.type === 'res' ? '그래서 어떻게 되었을까요? <b>결과</b>를 골라요.' : '왜 그랬을까요? <b>원인</b>을 골라요.') + '</p>' + pairRow(q, false) + optsHtml();
    } else {
      body = '<p class="prompt">' + (q.type === 'match' ? '<b>원인</b>과 <b>결과</b>를 짝지어요.' : '일어난 <b>순서</b>대로 놓아요.') + '</p><div id="qarea"></div>';
    }
    App.render(head() + '<p class="qtype">' + TYPES[q.type] + '</p>' + body + '<section class="fb" id="fb" aria-live="polite"></section>', 'quiz');
    if (q.type === 'match') drawMatch(); else if (q.type === 'seq') drawSeq();
    if (Settings.get().read === 'auto') Speech.speak(readText(q));
  }

  /* 정답·정답 보여 주기 마무리 */
  function finish(outcome, lines) {
    var q = cur();
    st.done = true;
    S.results.push({ n: S.idx + 1, type: q.type, label: label(q), attempts: st.attempts, hint: st.hint, outcome: outcome, level: S.level, topic: S.topic });
    Feedback.done(outcome === 'shown' ? 'reveal' : 'correct', lines, S.idx + 1 >= S.qs.length ? '끝내기' : '다음');
  }

  /* ---------- 고르기 (res / cause) ---------- */
  function lockOpts(rightIdx) {
    Array.prototype.forEach.call(document.querySelectorAll('.opt'), function (b, i) {
      b.setAttribute('aria-disabled', 'true');
      if (i === rightIdx) { b.classList.add('right'); b.insertAdjacentHTML('beforeend', Util.check); }
    });
    document.getElementById('pairrow').outerHTML = pairRow(cur(), true);
  }
  Acts.pick = function (el) {
    var q = cur(), i = +el.getAttribute('data-i'), right, k;
    if (!st || st.done) return;
    st.attempts++;
    if (st.opts[i].ok) { lockOpts(i); finish(st.attempts === 1 ? 'first' : 'second', [pairLine(q.pair)]); return; }
    if (st.attempts === 1) {
      el.classList.add('tried'); el.setAttribute('aria-disabled', 'true');
      st.hint = true; Feedback.retry(q.pair.hint);
      return;
    }
    for (k = 0; k < st.opts.length; k++) { if (st.opts[k].ok) right = k; }
    lockOpts(right); finish('shown', [pairLine(q.pair)]);
  };

  /* ---------- 짝짓기 ---------- */
  function linkedResult(j) { var i; for (i = 0; i < 3; i++) { if (st.link[i] === j) return i; } return -1; }
  function numOf(ci) { return st.order.indexOf(ci) + 1; }
  function mcard(side, i) {
    var p = side === 'c' ? st.causes[i] : st.results[i];
    var ci = side === 'c' ? (st.link[i] != null ? i : -1) : linkedResult(i);
    var linked = ci >= 0, locked = linked && st.locked[ci];
    var sel = st.sel && st.sel.side === side && st.sel.i === i;
    return '<button class="mcard ' + (side === 'c' ? 'cause' : 'result') + (sel ? ' sel' : '') + (linked ? ' linked' : '') + (locked ? ' locked' : '') +
      '" data-act="mcard" data-side="' + side + '" data-i="' + i + '"' + (st.done ? ' aria-disabled="true"' : '') + '>' +
      '<span class="tag">' + (side === 'c' ? '원인' : '결과') + '</span>' +
      (linked ? '<span class="badge">' + numOf(ci) + '</span>' : '') + (locked ? Util.check : '') +
      Art.svg(side === 'c' ? p.cIcon : p.rIcon) + '<span class="mtext">' + Util.esc(side === 'c' ? p.c : p.r) + '</span>' +
      (sel ? '<span class="selmark">선택됨</span>' : '') + '</button>';
  }
  function linkCount() { return st.order.length; }
  function drawMatch() {
    var i, c = '', r = '', ctrl = '';
    for (i = 0; i < 3; i++) { c += mcard('c', i); r += mcard('r', i); }
    if (!st.done) {
      ctrl = '<div class="row ctrl"><button class="btn" data-act="mreset">다시 고르기</button><button class="btn primary" data-act="mcheck"' +
        (linkCount() < 3 ? ' aria-disabled="true"' : '') + '>확인</button></div>';
    }
    document.getElementById('qarea').innerHTML =
      '<p class="step">' + (st.sel ? '이어질 ' + (st.sel.side === 'c' ? '결과' : '원인') + ' 카드를 눌러요.' : '카드를 하나 누르고, 이어지는 카드를 눌러요.') + '</p>' +
      '<div class="mcols"><div class="mcol">' + c + '</div><div class="mcol">' + r + '</div></div>' + ctrl;
  }
  function unlink(ci) { delete st.link[ci]; st.order.splice(st.order.indexOf(ci), 1); }
  Acts.mcard = function (el) {
    var side = el.getAttribute('data-side'), i = +el.getAttribute('data-i'), ci, ri;
    if (st.done) return;
    ci = side === 'c' ? (st.link[i] != null ? i : -1) : linkedResult(i);
    if (ci >= 0) {                       // 이미 짝지은 카드: 누르면 짝을 풀어요
      if (!st.locked[ci]) unlink(ci);
    } else if (st.sel && st.sel.side !== side) {
      ci = side === 'c' ? i : st.sel.i; ri = side === 'c' ? st.sel.i : i;
      st.link[ci] = ri; st.order.push(ci); st.sel = null;
    } else if (st.sel && st.sel.side === side && st.sel.i === i) {
      st.sel = null;
    } else {
      st.sel = { side: side, i: i };
    }
    drawMatch();
  };
  Acts.mreset = function () {
    var i;
    if (st.done) return;
    for (i = 0; i < 3; i++) { if (st.link[i] != null && !st.locked[i]) unlink(i); }
    st.sel = null; drawMatch();
  };
  Acts.mcheck = function () {
    var i, wrong = [], lines;
    if (st.done || linkCount() < 3) return;
    st.attempts++;
    for (i = 0; i < 3; i++) { if (st.results[st.link[i]] !== st.causes[i]) wrong.push(i); }
    lines = st.causes.map(pairLine);
    if (!wrong.length) {
      for (i = 0; i < 3; i++) st.locked[i] = true;
      st.done = true; drawMatch(); finish(st.attempts === 1 ? 'first' : 'second', lines); return;
    }
    if (st.attempts >= 2) {
      st.link = {}; st.order = [];
      for (i = 0; i < 3; i++) { st.link[i] = st.results.indexOf(st.causes[i]); st.order.push(i); st.locked[i] = true; }
      st.done = true; drawMatch(); finish('shown', lines); return;
    }
    for (i = 0; i < 3; i++) { if (wrong.indexOf(i) < 0) st.locked[i] = true; }
    wrong.forEach(function (ci) { unlink(ci); });
    st.hint = true; st.sel = null; drawMatch();
    Feedback.retry(st.causes[wrong[0]].hint + ' (맞은 짝은 그대로 두었어요.)');
  };

  /* ---------- 순서 배열 ---------- */
  function drawSeq() {
    var q = cur(), n = q.seq.cards.length, i, pool = '', slots = '', placed = st.slots, ctrl = '', c, filled = 0;
    st.order.forEach(function (ci) {
      if (placed.indexOf(ci) >= 0) return;
      c = q.seq.cards[ci];
      pool += '<button class="scard' + (st.sel === ci ? ' sel' : '') + '" data-act="scard" data-ci="' + ci + '">' + Art.svg(c.icon) +
        '<span class="mtext">' + Util.esc(c.text) + '</span>' + (st.sel === ci ? '<span class="selmark">선택됨</span>' : '') + '</button>';
    });
    for (i = 0; i < n; i++) {
      if (placed[i] != null) filled++;
      c = placed[i] != null ? q.seq.cards[placed[i]] : null;
      slots += (i ? '<span class="sarrow" aria-hidden="true">→</span>' : '') +
        '<button class="slot' + (c ? ' filled' : '') + (st.lockedSlot[i] ? ' locked' : '') + '" data-act="sslot" data-i="' + i + '"' + (st.done ? ' aria-disabled="true"' : '') + '>' +
        '<span class="sn">' + ORD[i] + '</span>' + (c ? Art.svg(c.icon) + '<span class="mtext">' + Util.esc(c.text) + '</span>' : '<span class="empty">빈 자리</span>') +
        (st.lockedSlot[i] ? Util.check : '') + '</button>';
    }
    if (!st.done) {
      ctrl = '<div class="row ctrl"><button class="btn" data-act="sreset">다시 고르기</button><button class="btn primary" data-act="scheck"' +
        (filled < n ? ' aria-disabled="true"' : '') + '>확인</button></div>';
    }
    document.getElementById('qarea').innerHTML =
      '<p class="step' + (st.warn ? ' warn' : '') + '">' + (st.done ? '' : st.sel != null ? '2. 놓을 자리를 눌러요.' : '1. 놓을 카드를 눌러요.') + '</p>' +
      '<div class="slots">' + slots + '</div>' + (pool ? '<p class="poolhead">카드</p><div class="pool">' + pool + '</div>' : '') + ctrl;
  }
  Acts.scard = function (el) {
    var ci = +el.getAttribute('data-ci');
    if (st.done) return;
    st.sel = st.sel === ci ? null : ci; st.warn = false; drawSeq();
  };
  Acts.sslot = function (el) {
    var i = +el.getAttribute('data-i');
    if (st.done || st.lockedSlot[i]) return;
    if (st.slots[i] != null) { st.slots[i] = null; st.sel = null; st.warn = false; }
    else if (st.sel != null) { st.slots[i] = st.sel; st.sel = null; st.warn = false; }
    else st.warn = true;
    drawSeq();
  };
  Acts.sreset = function () {
    var i;
    if (st.done) return;
    for (i = 0; i < st.slots.length; i++) { if (!st.lockedSlot[i]) st.slots[i] = null; }
    st.sel = null; st.warn = false; drawSeq();
  };
  Acts.scheck = function () {
    var q = cur(), n = q.seq.cards.length, i, wrong = [], lines;
    if (st.done || st.slots.indexOf(null) >= 0) return;
    st.attempts++;
    for (i = 0; i < n; i++) { if (st.slots[i] !== i) wrong.push(i); }
    lines = q.seq.cards.map(function (c, k) { return ORD[k] + ', ' + c.text; });
    if (!wrong.length) { for (i = 0; i < n; i++) st.lockedSlot[i] = true; st.done = true; drawSeq(); finish(st.attempts === 1 ? 'first' : 'second', lines); return; }
    if (st.attempts >= 2) {
      for (i = 0; i < n; i++) { st.slots[i] = i; st.lockedSlot[i] = true; }
      st.done = true; drawSeq(); finish('shown', lines); return;
    }
    for (i = 0; i < n; i++) { if (wrong.indexOf(i) < 0) st.lockedSlot[i] = true; else st.slots[i] = null; }
    st.hint = true; st.sel = null; drawSeq();
    Feedback.retry(SEQ_HINT + ' (맞는 자리는 그대로 두었어요.)');
  };

  /* ---------- 공통 버튼 ---------- */
  Acts.hint = function () {
    var q = cur();
    if (!st || st.done) return;
    st.hint = true;
    Feedback.hint(q.type === 'match' ? MATCH_HINT : q.type === 'seq' ? SEQ_HINT : q.pair.hint);
  };
  Acts.read = function () { Speech.speak(readText(cur())); };
  Acts.next = function () {
    S.idx++;
    if (S.idx >= S.qs.length) { App.go('end'); return; }
    if (S.rest && !S.restDone && S.idx === S.rest) { S.restDone = true; App.go('rest'); return; }
    App.go('quiz');
  };
  Acts.exit = function () {
    App.confirm('그만할까요?', '나가기', '계속하기', function () { App.go(S.results.length ? 'end' : 'topics'); });
  };
  Screens.quiz = draw;

  document.addEventListener('keydown', function (ev) {
    var q, k, btn;
    if (App.screen !== 'quiz' || !S || !st || st.done || !document.getElementById('modal').hidden) return;
    q = cur();
    if (q.type !== 'res' && q.type !== 'cause') return;
    k = +ev.key;
    if (k >= 1 && k <= st.opts.length) {
      btn = document.querySelectorAll('.opt')[k - 1];
      if (btn) btn.click();
    }
  });

  return { start: start, build: build, group: group, label: label, current: function () { return S; } };
})();
