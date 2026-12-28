/* ═══════════════════════════════════════════════════════════════════════════
   1 year · photo dump — countdown.js  (v7 카운트다운 오프닝)
   · 목표: 2026-12-31 00:00:00 KST — 정각이 되면 잠금이 풀립니다.
   · 기본 접속   : 정각 전이면 잠긴 카운트다운만(체커보드 숨김), 지나면 열린 화면.
                   카운트다운이 00:00:00:00 이 되면 그 자리에서 열린 화면으로 전환.
   · ?open=1     : 시간과 무관하게 열린 화면(00:00:00:00) 미리보기.
   · ?preview=1  : head 인라인 스크립트가 html 에서 cd-lock 을 떼므로 여기서는 아무것도 안 함
                   (카운트다운은 CSS 로 숨고 체커보드 본 페이지가 바로 보임).
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var TARGET = new Date('2026-12-31T00:00:00+09:00').getTime();  /* 잠금 해제 — 1주년 */
  var START = new Date('2026-12-28T00:00:00+09:00').getTime();   /* 걷기 시작 — 72시간 전 */
  var root = document.documentElement;

  /* ?preview=1 이면 head 스크립트가 cd-lock 을 붙이지 않았음 → 카운트다운 없이 체커보드 */
  if (!root.classList.contains('cd-lock')) return;

  var cd = document.getElementById('countdown');
  if (!cd) return;

  var els = {
    days: document.getElementById('cdDays'),
    hrs: document.getElementById('cdHrs'),
    min: document.getElementById('cdMin'),
    sec: document.getElementById('cdSec'),
    walk: document.getElementById('cdWalk'),
    w1: document.getElementById('cdWalker1'),
    w2: document.getElementById('cdWalker2'),
    openBtn: document.getElementById('cdOpenBtn'),
    stage: document.querySelector('.stage'),
    board: document.getElementById('board')
  };

  var forceOpen = /[?&]open=1(&|$)/.test(location.search);

  var state = 'locked';
  var tickTimer = null;
  var frameTimer = null;
  var frame = 0;
  var leaving = false;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* 남은 시간 → 00 : 00 : 00 : 00 */
  function setNumbers(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var d = Math.floor(s / 86400); s -= d * 86400;
    var h = Math.floor(s / 3600); s -= h * 3600;
    var m = Math.floor(s / 60); s -= m * 60;
    if (els.days) els.days.textContent = pad2(d);
    if (els.hrs) els.hrs.textContent = pad2(h);
    if (els.min) els.min.textContent = pad2(m);
    if (els.sec) els.sec.textContent = pad2(s);
  }

  /* 진행률 0~1 (12.28 00:00 → 12.31 00:00, 72시간) → 카드 왼쪽 끝 → 오른쪽 끝 */
  function setWalk(nowMs) {
    var span = TARGET - START;
    var p = span > 0 ? (nowMs - START) / span : 1;
    p = Math.max(0, Math.min(1, p));
    if (els.walk) els.walk.style.left = (1 + 71.2 * p).toFixed(3) + '%';
  }

  function stopTick() {
    if (tickTimer) { clearTimeout(tickTimer); tickTimer = null; }
  }

  function tick() {
    var now = Date.now();
    var rem = TARGET - now;
    if (rem <= 0) {
      setState('open');           /* 정각 도달 → 그 자리에서 열린 화면으로 */
      return;
    }
    setNumbers(rem);
    setWalk(now);
    tickTimer = setTimeout(tick, 1000 - (now % 1000) + 6);   /* 초 경계에 맞춰 1초마다 */
  }

  /* 2프레임 걷기 — 0.4초 간격으로 프레임 전환 */
  function stepFrame() {
    frame = frame ? 0 : 1;
    if (els.w1) els.w1.setAttribute('data-f', String(frame));
    if (els.w2) els.w2.setAttribute('data-f', String(frame));
  }
  function startWalkFrames() {
    if (frameTimer || !els.walk) return;
    frameTimer = setInterval(stepFrame, 400);
  }
  function stopWalkFrames() {
    if (frameTimer) { clearInterval(frameTimer); frameTimer = null; }
  }

  function setState(next) {
    if (state === next) return;
    state = next;
    cd.setAttribute('data-state', next);
    if (next === 'open') {
      stopTick();
      stopWalkFrames();
      setNumbers(0);
    }
  }

  /* 열린 화면의 'open our 2026 → ♥' → 부드럽게 페이드아웃 후 체커보드 본 페이지로 */
  function enterMain() {
    if (leaving) return;
    leaving = true;
    stopTick();
    stopWalkFrames();
    cd.classList.add('cd-leaving');
    setTimeout(function () {
      root.classList.remove('cd-lock');
      cd.classList.remove('cd-leaving');
      /* 체커보드 등장 애니메이션 다시 재생 */
      if (els.board) {
        els.board.classList.remove('ready');
        void els.board.offsetWidth;
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { els.board.classList.add('ready'); });
        });
      }
    }, 560);
  }

  if (els.openBtn) els.openBtn.addEventListener('click', enterMain);

  /* ── 시작 상태 ─────────────────────────────────────────────────────── */
  var now = Date.now();
  if (forceOpen || now >= TARGET) {
    cd.setAttribute('data-state', 'open');
    state = 'open';
    setNumbers(0);
  } else {
    cd.setAttribute('data-state', 'locked');
    state = 'locked';
    setNumbers(TARGET - now);
    setWalk(now);
    startWalkFrames();
    tick();
  }
})();
