/* ═══════════════════════════════════════════════════════════════════════════
   1 year · photo dump — countdown.js  (v7 카운트다운 오프닝 + v10 풀스크린 콘페티 샤워)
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
      /* v8: 잠금이 풀려 열린 화면으로 바뀌는 순간 → 잠시 뒤 팡! */
      setTimeout(function () {
        if (state === 'open' && !leaving) confetti.fire();
      }, 70);
    }
  }

  /* 열린 화면의 'open our 2026 → ♥' → 부드럽게 페이드아웃 후 체커보드 본 페이지로 */
  function enterMain() {
    if (leaving) return;
    leaving = true;
    confetti.stop();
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

  /* ═══════════════════════════════════════════════════════════════════════
     v10 풀스크린 콘페티 샤워 — 열린 화면이 되는 순간 화면 전체(가로·세로 0~100%)가
     콘페티로 꽉 차게 쏟아짐
     · 순수 Canvas (외부 라이브러리 없음) · pointer-events: none
     · 두 겹 레이어:
         - 뒤(.cd-confetti-back, z-index 0) : #countdown 배경 위, 본문(헤더·타이머 카드·
           두 친구·버튼, .cd-body z-index 2) 아래. 조각 대부분(데스크톱 206 · 모바일 121)이 여기서
         - 앞(.cd-confetti-front, z-index 6) : 작은 도트·미니 하트 소수(데스크톱 12 · 모바일 6)만
     · 초기 버스트: 화면 전체를 격자로 채운 낙하 샤워(이미 상·중·하·좌·중·우 전 영역)
       + 좌·우 하단 모서리 · 중앙 하단 분수 · 좌우 측면 캐논이 힘차게 솟아 퍼짐
     · 약 3.5~4.4초 동안 흩날린 뒤 부드럽게 페이드아웃 → 캔버스 DOM 제거
     · 낙하 조각은 화면 아래로 빠져나가면 위에서 다시 이어 내려와 수명 끝까지 화면이 비지 않음
     · 두 친구를 다시 탭하면 남은 조각을 정리하고 전체 버스트를 한 번 더
     · prefers-reduced-motion: reduce 면 생략
     ═══════════════════════════════════════════════════════════════════════ */
  var confetti = (function () {
    var PALETTE = ['#FF5E99', '#FFA6C9', '#A88BE8', '#FFD25A', '#6FD0B0', '#7EB0F2', '#FF9966'];
    var HEART_COLORS = ['#FF5E99', '#FFA6C9', '#FF9966', '#A88BE8'];
    var SPARK_COLORS = ['#FFD25A', '#FF5E99', '#A88BE8', '#6FD0B0', '#7EB0F2'];
    var G = 1000;                       /* 중력 (px/s²) */
    var canvasB = null, canvasF = null, ctxB = null, ctxF = null, dpr = 1, vw = 0, vh = 0;
    var parts = [];
    var raf = 0, lastTs = 0, wave2 = 0, popTimer = 0;
    var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var arrived = document.getElementById('cdArrived');

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

    function ensureCanvases() {
      if (canvasB) return;
      canvasB = document.createElement('canvas');
      canvasB.className = 'cd-confetti cd-confetti-back';
      canvasB.setAttribute('aria-hidden', 'true');
      cd.appendChild(canvasB);
      ctxB = canvasB.getContext('2d');
      canvasF = document.createElement('canvas');
      canvasF.className = 'cd-confetti cd-confetti-front';
      canvasF.setAttribute('aria-hidden', 'true');
      cd.appendChild(canvasF);
      ctxF = canvasF.getContext('2d');
      sizeCanvases();
    }

    function sizeCanvases() {
      if (!canvasB || !ctxB || !canvasF || !ctxF) return;
      vw = window.innerWidth || root.clientWidth || 390;
      vh = window.innerHeight || root.clientHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(vw * dpr));
      var h = Math.max(1, Math.round(vh * dpr));
      canvasB.width = w; canvasB.height = h; ctxB.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvasF.width = w; canvasF.height = h; ctxF.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', function () { if (canvasB) sizeCanvases(); });

    /* v10: v9보다 ~1.25배 키운 조각 크기 (k = 앞 레이어 미니 배율) */
    function sizePiece(p, kind, s, k) {
      k = k || 1;
      if (kind === 'heart') { p.size = rnd(10.5, 17) * s * k; }
      else if (kind === 'dot') { p.size = rnd(3.0, 5.2) * s * k; }
      else if (kind === 'ribbon') { p.size = rnd(18, 30) * s * k; p.baseW = rnd(4.4, 6.4) * s * k; p.baseH = p.size; }
      else { p.baseW = rnd(8, 15.5) * s * k; p.baseH = rnd(5, 9.5) * s * k; }
    }

    /* 캐논/버스트 조각 — 화면 밖에서 위로 쏘아 올려 포물선을 그리는 조각 */
    function makePiece(o, ang, vmax) {
      var roll = Math.random();
      var kind = roll < 0.46 ? 'rect' : roll < 0.66 ? 'ribbon' : roll < 0.82 ? 'dot' : 'heart';
      var s = o.scale;
      var p = {
        kind: kind, layer: 'back',
        x: o.origin.x + rnd(-4, 4) * s,
        y: o.origin.y + rnd(-4, 4) * s,
        vx: 0, vy: 0,
        color: kind === 'heart' ? pick(HEART_COLORS) : pick(PALETTE),
        baseW: 0, baseH: 0, size: 0,
        ang: rnd(0, Math.PI * 2), vr: rnd(-1, 1) * rnd(4, 13),
        phase: rnd(0, Math.PI * 2), freq: rnd(2.6, 5.2), sway: rnd(10, 26) * s,
        flipPhase: rnd(0, Math.PI * 2), flipFreq: rnd(4.5, 8.5),
        age: 0, life: rnd(3.5, 4.4),
        dragX: rnd(1.5, 2.4),
        dragY: kind === 'dot' ? rnd(1.7, 2.1) : kind === 'heart' ? rnd(1.9, 2.4) : rnd(2.0, 2.7),
        riseDrag: rnd(0.25, 0.5),
        grav: kind === 'heart' ? 0.80 : kind === 'ribbon' ? 0.86 : kind === 'dot' ? 1.0 : 0.95,
        recycle: false
      };
      sizePiece(p, kind, s, 1);
      var sp = vmax * rnd(o.speedMin, 1);
      /* ang: 0 = 바로 위, + = 오른쪽 */
      p.vx = Math.sin(ang) * sp;
      p.vy = -Math.cos(ang) * sp;
      return p;
    }

    /* 화면 밖 모서리·측면·중앙 하단에서 비스듬히 위로 쏘아 올리는 캐논 버스트
       o.angle: 발사 중심각 (0 = 바로 위, + = 오른쪽) */
    function cannon(o) {
      var n = o.count, i;
      var headroom = Math.max(120, o.origin.y - 12);
      var vmax = Math.sqrt(2 * G * headroom) * o.power;
      for (i = 0; i < n; i++) {
        var t = n > 1 ? i / (n - 1) : 0.5;
        var ang = o.angle + (2 * t - 1) * o.spread + rnd(-0.08, 0.08);
        parts.push(makePiece(o, ang, vmax));
      }
      /* 포구에서 짧게 번지는 방향성 스파크 */
      var dir = o.angle - Math.PI / 2;   /* 캔버스 각도: 0 = 오른쪽, 위 = -π/2 */
      var sc = o.scale;
      for (i = 0; i < (o.sparks || 0); i++) {
        var sa = dir + rnd(-0.62, 0.62);
        parts.push({
          kind: 'spark', layer: 'back',
          x: o.origin.x, y: o.origin.y,
          ang: sa,
          travel: rnd(26, 54) * sc * (0.8 + 0.35 * o.power),
          len: rnd(12, 22) * sc,
          width: rnd(2.4, 3.6) * sc,
          color: pick(SPARK_COLORS),
          age: 0, life: rnd(0.30, 0.42)
        });
      }
    }

    /* v10: 화면 전체(가로·세로 0~100%)를 격자로 채워 낙하하는 샤워 조각.
       한 칸에 하나씩 고르게 심어 두므로 버스트 첫 순간부터 상·중·하·좌·중·우가
       모두 콘페티로 차 있음 */
    function makeFieldPiece(o, x, y) {
      var roll = Math.random();
      var kind;
      if (o.layer === 'front') kind = roll < 0.72 ? 'dot' : 'heart';
      else kind = roll < 0.44 ? 'rect' : roll < 0.64 ? 'ribbon' : roll < 0.81 ? 'heart' : 'dot';
      var s = o.scale;
      var p = {
        kind: kind, layer: o.layer || 'back',
        x: x, y: y,
        vx: rnd(-34, 34), vy: rnd(56, 138),
        color: kind === 'heart' ? pick(HEART_COLORS) : pick(PALETTE),
        baseW: 0, baseH: 0, size: 0,
        ang: rnd(-0.7, 0.7), vr: rnd(-1, 1) * rnd(1.2, 4.0),
        phase: rnd(0, Math.PI * 2), freq: rnd(1.8, 3.4), sway: rnd(16, 40) * s,
        flipPhase: rnd(0, Math.PI * 2), flipFreq: rnd(3.2, 6.0),
        age: 0, life: rnd(3.5, 4.4),
        dragX: rnd(1.8, 2.6),
        dragY: kind === 'heart' ? rnd(1.55, 1.85) : rnd(1.45, 1.95),
        riseDrag: 0.4,
        grav: kind === 'heart' ? 0.82 : kind === 'ribbon' ? 0.90 : kind === 'dot' ? 1.0 : 0.96,
        recycle: true
      };
      sizePiece(p, kind, s, o.mini ? 0.78 : 1);
      p.delay = rnd(0, o.delayMax || 0) / 1000;   /* ms → s */
      p.age = -p.delay;
      return p;
    }

    function field(o) {
      var cols = o.cols, rows = o.rows, i;
      var cells = cols * rows;
      var yStart = -vh * 0.05;      /* 맨 윗줄은 화면 위로 살짝 걸치게 — 낙하 직후 상단까지 꽉 참 */
      var span = vh * 1.01;         /* -5% ~ 96% */
      for (i = 0; i < cells; i++) {
        var c = i % cols, r = (i / cols) | 0;
        parts.push(makeFieldPiece(o,
          (c + rnd(0.10, 0.90)) / cols * vw,
          yStart + (r + rnd(0.10, 0.90)) / rows * span));
      }
      /* 격자 수보다 많으면 남는 조각은 무작위로 한 번 더 */
      for (i = cells; i < o.count; i++) {
        parts.push(makeFieldPiece(o, rnd(0, vw), rnd(-vh * 0.05, vh * 0.96)));
      }
    }

    /* v10: 화면 맨 위 가장자리(0~수 %)를 채우는 추가 조각 — 낙하가 시작되자마자
       위쪽 여백 없이 바로 상단부터 콘페티가 보이도록 */
    function topEdge(o) {
      var n = o.count, i;
      for (i = 0; i < n; i++) {
        var p = makeFieldPiece(o, (i + rnd(0.15, 0.85)) / n * vw, -rnd(10, vh * 0.085));
        p.vy = rnd(70, 140);
        parts.push(p);
      }
    }

    function update(p, dt) {
      p.age += dt;
      if (p.age < 0) return true;        /* 지연 등장 대기 */
      if (p.age >= p.life) return false;
      if (p.kind === 'spark') return true;
      if (p.vy < 0) {                      /* 상승: 빠르게 올랐다가 꼭대기에서 감속 */
        p.vy += G * p.grav * dt;
        p.vy *= Math.exp(-p.riseDrag * dt);
      } else {                             /* 낙하: 살랑살랑 천천히 내려오도록 항력 */
        p.vy += (G * p.grav * 0.34 - p.vy * p.dragY) * dt;
      }
      p.vx *= Math.exp(-p.dragX * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += p.freq * dt;
      p.x += Math.cos(p.phase) * p.sway * dt * (p.vy > 0 ? 1 : 0.35);
      p.ang += p.vr * dt;
      p.vr *= Math.exp(-0.55 * dt);
      if (p.recycle) {
        /* 좌우 가장자리에서 살짝 붙잡고, 아래로 나가면 위에서 다시 이어 내려옴 */
        if (p.x < -18) { p.x = -18; p.vx = Math.abs(p.vx) * 0.5; }
        else if (p.x > vw + 18) { p.x = vw + 18; p.vx = -Math.abs(p.vx) * 0.5; }
        if (p.y > vh + 26 && p.age < p.life - 1.15) {
          p.y = -22 - rnd(0, 26);
          p.x = rnd(0, vw);
          p.vy = rnd(52, 120);
          p.vx = rnd(-30, 30);
        }
      } else if (p.y > vh + 60 || p.x < -80 || p.x > vw + 80) {
        return false;                    /* 캐논 조각이 화면 밖으로 빠져나가면 정리 */
      }
      return true;
    }

    function roundRect(c, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    /* 통통한 미니 하트 (원 두 개 + 삼각형) */
    function drawHeart(c, s) {
      var r = s * 0.27;
      c.beginPath();
      c.moveTo(-r * 0.95 + r, -r * 0.5);
      c.arc(-r * 0.95, -r * 0.5, r, 0, Math.PI * 2);
      c.closePath();
      c.moveTo(r * 0.95 + r, -r * 0.5);
      c.arc(r * 0.95, -r * 0.5, r, 0, Math.PI * 2);
      c.closePath();
      c.moveTo(-r * 1.62, r * 0.05);
      c.lineTo(r * 1.62, r * 0.05);
      c.lineTo(0, r * 2.05);
      c.closePath();
      c.fill();
    }

    function draw(c, p) {
      var t = Math.min(1, p.age / p.life);
      if (p.kind === 'spark') {
        var e = 1 - Math.pow(1 - Math.min(1, t / 0.92), 2.4);
        var d = p.travel * e, l = p.len * (1 - 0.55 * t);
        var cs = Math.cos(p.ang), sn = Math.sin(p.ang);
        c.save();
        c.globalAlpha = Math.max(0, 1 - t) * 0.92;
        c.strokeStyle = p.color;
        c.lineWidth = p.width * (1 - 0.45 * t);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(p.x + cs * d, p.y + sn * d);
        c.lineTo(p.x + cs * (d + l), p.y + sn * (d + l));
        c.stroke();
        c.restore();
        return;
      }
      /* 마지막 30% 구간(약 1.1~1.3초)에서 부드럽게 페이드아웃 */
      var alpha = t < 0.70 ? 1 : Math.max(0, 1 - (t - 0.70) / 0.30);
      if (p.layer === 'front') alpha *= 0.88;
      if (alpha <= 0) return;
      var pop = 0.45 + 0.55 * (1 - Math.pow(1 - Math.min(1, p.age / 0.1), 3));
      c.save();
      c.globalAlpha = alpha;
      c.fillStyle = p.color;
      c.translate(p.x, p.y);
      c.rotate(p.ang);
      if (p.kind === 'heart') {
        drawHeart(c, p.size * pop);
      } else if (p.kind === 'dot') {
        c.beginPath();
        c.arc(0, 0, p.size * pop, 0, Math.PI * 2);
        c.fill();
      } else if (p.kind === 'ribbon') {
        /* 리본: 좌우로 뒤집히며 펄럭임 */
        var fl = Math.cos(p.age * p.flipFreq + p.flipPhase);
        c.scale((0.72 + 0.28 * Math.abs(fl)) * pop, (0.34 + 0.66 * Math.abs(fl)) * pop);
        roundRect(c, -p.baseW / 2, -p.baseH / 2, p.baseW, p.baseH, p.baseW / 2);
        c.fill();
      } else {
        /* 종이 사각 조각: 뒤집히며 날아가는 느낌 */
        var f2 = Math.cos(p.age * p.flipFreq + p.flipPhase);
        c.scale(pop, (0.42 + 0.58 * Math.abs(f2)) * pop);
        roundRect(c, -p.baseW / 2, -p.baseH / 2, p.baseW, p.baseH, 1.6);
        c.fill();
      }
      c.restore();
    }

    function step(ts) {
      raf = 0;
      if (!canvasB || !ctxB || !canvasF || !ctxF) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;
      ctxB.clearRect(0, 0, vw, vh);
      ctxF.clearRect(0, 0, vw, vh);
      var alive = [], i;
      for (i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (update(p, dt)) {
          alive.push(p);
          if (p.age >= 0) draw(p.layer === 'front' ? ctxF : ctxB, p);
        }
      }
      parts = alive;
      if (parts.length || wave2) { raf = requestAnimationFrame(step); }
      else cleanup();
    }

    function cleanup() {
      if (canvasB && canvasB.parentNode) canvasB.parentNode.removeChild(canvasB);
      if (canvasF && canvasF.parentNode) canvasF.parentNode.removeChild(canvasF);
      canvasB = canvasF = null; ctxB = ctxF = null; parts = []; lastTs = 0; raf = 0;
    }

    /* 조각 수를 캔버스 data-* 에 기록 (검증용) */
    function tally() {
      var b = 0, f = 0, i;
      for (i = 0; i < parts.length; i++) {
        if (parts[i].kind === 'spark') continue;
        if (parts[i].layer === 'front') f++; else b++;
      }
      if (canvasB) canvasB.setAttribute('data-pieces', String(b));
      if (canvasF) canvasF.setAttribute('data-pieces', String(f));
    }

    function bounce() {
      if (!arrived) return;
      arrived.classList.remove('cd-pop');
      void arrived.offsetWidth;
      arrived.classList.add('cd-pop');
      if (popTimer) clearTimeout(popTimer);
      popTimer = setTimeout(function () { popTimer = 0; arrived.classList.remove('cd-pop'); }, 540);
    }

    function fire() {
      if (reduced.matches) return;
      if (state !== 'open' || leaving) return;
      ensureCanvases();
      if (!ctxB || !ctxF) return;
      if (parts.length > 260) parts.length = 0;
      var scale = Math.max(0.70, Math.min(1.20, Math.min(vw, 1000) / 760));
      var small = vw < 520;
      var frontScale = scale * (small ? 1.25 : 0.95);

      /* 1) 화면 전체를 격자로 채우는 낙하 샤워 (뒤 레이어)
            — 버스트 첫 순간부터 위·중간·아래·왼쪽·가운데·오른쪽 전 영역이 꽉 참 */
      field({ scale: scale, count: small ? 72 : 120, cols: small ? 6 : 12, rows: small ? 12 : 10, delayMax: 80 });
      topEdge({ scale: scale, count: small ? 5 : 8, delayMax: 70 });
      /* 1b) 앞 레이어 — 작은 도트·미니 하트 소수만 (깊이감, 글자·숫자는 가리지 않게) */
      field({ scale: frontScale, count: small ? 6 : 12, cols: small ? 3 : 4, rows: small ? 2 : 3, delayMax: 90, layer: 'front', mini: true });

      /* 2) 좌·우 하단 모서리 캐논 → 대각선 위로 팡! */
      cannon({ origin: { x: -8, y: vh * 0.92 }, scale: scale, count: small ? 8 : 14, angle: 0.66, spread: 0.42, speedMin: 0.48, power: 1.00, sparks: small ? 3 : 5 });
      cannon({ origin: { x: vw + 8, y: vh * 0.92 }, scale: scale, count: small ? 8 : 14, angle: -0.66, spread: 0.42, speedMin: 0.48, power: 1.00, sparks: small ? 3 : 5 });
      /* 3) 중앙 하단 분수 → 위로 힘차게 솟아 좌우로 넓게 퍼짐 */
      cannon({ origin: { x: vw * 0.5, y: vh - 4 }, scale: scale, count: small ? 12 : 24, angle: 0, spread: 0.98, speedMin: 0.46, power: 1.04, sparks: small ? 4 : 6 });
      /* 4) 좌·우 중앙 측면 캐논 → 화면 안쪽으로 비스듬히 */
      cannon({ origin: { x: -10, y: vh * 0.60 }, scale: scale * 0.92, count: small ? 3 : 6, angle: 0.98, spread: 0.30, speedMin: 0.46, power: 0.78, sparks: small ? 2 : 3 });
      cannon({ origin: { x: vw + 10, y: vh * 0.60 }, scale: scale * 0.92, count: small ? 3 : 6, angle: -0.98, spread: 0.30, speedMin: 0.46, power: 0.78, sparks: small ? 2 : 3 });
      tally();

      /* 5) 150ms 뒤 두 번째 물결 (좌·우 하단 캐논 + 중앙 하단 분수) */
      if (wave2) clearTimeout(wave2);
      wave2 = setTimeout(function () {
        wave2 = 0;
        if (!canvasB || state !== 'open' || leaving) return;
        cannon({ origin: { x: -8, y: vh * 0.94 }, scale: scale, count: small ? 3 : 4, angle: 0.72, spread: 0.36, speedMin: 0.44, power: 0.86, sparks: 2 });
        cannon({ origin: { x: vw + 8, y: vh * 0.94 }, scale: scale, count: small ? 3 : 4, angle: -0.72, spread: 0.36, speedMin: 0.44, power: 0.86, sparks: 2 });
        cannon({ origin: { x: vw * 0.5, y: vh - 4 }, scale: scale, count: small ? 4 : 6, angle: 0, spread: 0.86, speedMin: 0.42, power: 0.88, sparks: 2 });
        tally();
      }, 150);

      bounce();
      if (!raf) { lastTs = 0; raf = requestAnimationFrame(step); }
    }

    function stop() {
      if (wave2) { clearTimeout(wave2); wave2 = 0; }
      if (popTimer) { clearTimeout(popTimer); popTimer = 0; }
      if (arrived) arrived.classList.remove('cd-pop');
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      cleanup();
    }

    /* 이스터에그: 열린 화면의 두 친구를 다시 클릭/탭하면 남은 조각을 정리하고 전체 버스트 한 번 더 */
    if (arrived) {
      arrived.addEventListener('click', function () {
        if (state !== 'open' || leaving) return;
        stop();
        fire();
      });
    }

    return { fire: fire, stop: stop, reduced: function () { return reduced.matches; } };
  })();

  /* ── 시작 상태 ─────────────────────────────────────────────────────── */
  var now = Date.now();
  if (forceOpen || now >= TARGET) {
    cd.setAttribute('data-state', 'open');
    state = 'open';
    setNumbers(0);
    /* ?open=1 · 이미 정각이 지난 상태 → 첫 화면 로드 직후(약 160ms) 팡! */
    setTimeout(function () {
      if (state === 'open' && !leaving) confetti.fire();
    }, 160);
  } else {
    cd.setAttribute('data-state', 'locked');
    state = 'locked';
    setNumbers(TARGET - now);
    setWalk(now);
    startWalkFrames();
    tick();
  }
})();
