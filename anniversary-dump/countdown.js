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
     v8 도착 콘페티 버스트 — 열린 화면이 되는 순간 '팡!' 파스텔 콘페티 + 미니 하트
     · 순수 Canvas (외부 라이브러리 없음) · pointer-events: none
     · open-duo 두 친구 중심/머리 위에서 부챗꼴로 튀어 올랐다 살랑살랑 낙하
     · prefers-reduced-motion: reduce 면 생략
     ═══════════════════════════════════════════════════════════════════════ */
  var confetti = (function () {
    var PALETTE = ['#FF6EA3', '#F7A8C4', '#C8B6E8', '#FFE08A', '#98D8C2', '#A9C8F0', '#FFB085'];
    var HEART_COLORS = ['#FF6EA3', '#F7A8C4', '#C8B6E8', '#FFB085'];
    var SPARK_COLORS = ['#FF6EA3', '#C8B6E8', '#FFE08A', '#F7A8C4', '#A9C8F0'];
    var G = 1000;                       /* 중력 (px/s²) */
    var canvas = null, ctx = null, dpr = 1, vw = 0, vh = 0;
    var parts = [];
    var raf = 0, lastTs = 0, wave2 = 0, popTimer = 0;
    var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var arrived = document.getElementById('cdArrived');
    var duoImg = cd.querySelector('.cd-duo');

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

    function ensureCanvas() {
      if (canvas) return;
      canvas = document.createElement('canvas');
      canvas.className = 'cd-confetti';
      canvas.setAttribute('aria-hidden', 'true');
      cd.appendChild(canvas);
      ctx = canvas.getContext('2d');
      sizeCanvas();
    }

    function sizeCanvas() {
      if (!canvas || !ctx) return;
      vw = window.innerWidth || root.clientWidth || 390;
      vh = window.innerHeight || root.clientHeight || 800;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(vw * dpr));
      canvas.height = Math.max(1, Math.round(vh * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    window.addEventListener('resize', function () { if (canvas) sizeCanvas(); });

    /* 버스트 발생점: 정면 두 친구의 머리 위쪽 중앙 */
    function getOrigin() {
      var r = duoImg ? duoImg.getBoundingClientRect() : null;
      if (r && r.width > 0) {
        var hh = r.height > 4 ? r.height : r.width * 0.796;   /* 스프라이트 비율 147:117 */
        return { x: r.left + r.width * 0.5, y: r.top + hh * 0.20 };
      }
      return { x: vw * 0.5, y: vh * 0.42 };
    }

    function makePiece(o, ang, vmax) {
      var roll = Math.random();
      var kind = roll < 0.46 ? 'rect' : roll < 0.66 ? 'ribbon' : roll < 0.82 ? 'dot' : 'heart';
      var s = o.scale;
      var p = {
        kind: kind,
        x: o.origin.x + rnd(-4, 4) * s,
        y: o.origin.y + rnd(-4, 4) * s,
        vx: 0, vy: 0,
        color: kind === 'heart' ? pick(HEART_COLORS) : pick(PALETTE),
        baseW: 0, baseH: 0, size: 0,
        ang: rnd(0, Math.PI * 2), vr: rnd(-1, 1) * rnd(4, 13),
        phase: rnd(0, Math.PI * 2), freq: rnd(2.6, 5.2), sway: rnd(8, 22) * s,
        flipPhase: rnd(0, Math.PI * 2), flipFreq: rnd(4.5, 8.5),
        age: 0, life: rnd(2.15, 2.6),
        dragX: rnd(1.5, 2.4),
        dragY: kind === 'dot' ? rnd(1.7, 2.1) : kind === 'heart' ? rnd(1.9, 2.4) : rnd(2.0, 2.7),
        riseDrag: rnd(0.25, 0.5),
        grav: kind === 'heart' ? 0.80 : kind === 'ribbon' ? 0.86 : kind === 'dot' ? 1.0 : 0.95
      };
      if (kind === 'heart') { p.size = rnd(8.5, 14) * s; }
      else if (kind === 'dot') { p.size = rnd(2.4, 4.2) * s; }
      else if (kind === 'ribbon') { p.size = rnd(15, 25) * s; p.baseW = rnd(3.6, 5.2) * s; p.baseH = p.size; }
      else { p.baseW = rnd(6.5, 12.5) * s; p.baseH = rnd(4.2, 8) * s; }
      var sp = vmax * rnd(o.speedMin, 1);
      /* ang: 0 = 바로 위, + = 오른쪽 */
      p.vx = Math.sin(ang) * sp;
      p.vy = -Math.cos(ang) * sp;
      return p;
    }

    function fan(o) {
      var n = o.count, i;
      var angs = [];
      for (i = 0; i < n; i++) {
        var t = n > 1 ? i / (n - 1) : 0.5;
        angs.push(-o.spread + 2 * o.spread * t + rnd(-0.09, 0.09));
      }
      for (i = angs.length - 1; i > 0; i--) {          /* 각도 순서 섞기 */
        var k = (Math.random() * (i + 1)) | 0, tmp = angs[i]; angs[i] = angs[k]; angs[k] = tmp;
      }
      /* 위쪽 화면 밖으로 너무 세게 날아가지 않게 천장 높이 기준으로 속도 제한 */
      var headroom = Math.max(90, o.origin.y - 14);
      var vmax = Math.sqrt(2 * G * headroom) * o.power;
      for (i = 0; i < n; i++) parts.push(makePiece(o, angs[i], vmax));
      /* 팡! 하고 짧게 퍼지는 방사형 스파크 */
      for (i = 0; i < (o.sparks || 0); i++) {
        var sa = -Math.PI + (i + 0.5) / o.sparks * Math.PI * 2 + rnd(-0.14, 0.14);
        parts.push({
          kind: 'spark',
          x: o.origin.x, y: o.origin.y,
          ang: sa,
          travel: rnd(24, 46) * o.scale * (0.85 + 0.3 * o.power),
          len: rnd(12, 24) * o.scale,
          width: rnd(2.6, 3.8) * o.scale,
          color: pick(SPARK_COLORS),
          age: 0, life: rnd(0.30, 0.40)
        });
      }
    }

    function update(p, dt) {
      p.age += dt;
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
      return true;
    }

    function roundRect(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    /* 통통한 미니 하트 (원 두 개 + 삼각형) */
    function drawHeart(s) {
      var r = s * 0.27;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95 + r, -r * 0.5);
      ctx.arc(-r * 0.95, -r * 0.5, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.moveTo(r * 0.95 + r, -r * 0.5);
      ctx.arc(r * 0.95, -r * 0.5, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.moveTo(-r * 1.62, r * 0.05);
      ctx.lineTo(r * 1.62, r * 0.05);
      ctx.lineTo(0, r * 2.05);
      ctx.closePath();
      ctx.fill();
    }

    function draw(p) {
      var t = Math.min(1, p.age / p.life);
      if (p.kind === 'spark') {
        var e = 1 - Math.pow(1 - Math.min(1, t / 0.92), 2.4);
        var d = p.travel * e, l = p.len * (1 - 0.55 * t);
        var cs = Math.cos(p.ang), sn = Math.sin(p.ang);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.92;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.width * (1 - 0.45 * t);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x + cs * d, p.y + sn * d);
        ctx.lineTo(p.x + cs * (d + l), p.y + sn * (d + l));
        ctx.stroke();
        ctx.restore();
        return;
      }
      var alpha = t < 0.6 ? 1 : Math.max(0, 1 - (t - 0.6) / 0.4);
      if (alpha <= 0) return;
      var pop = 0.45 + 0.55 * (1 - Math.pow(1 - Math.min(1, p.age / 0.1), 3));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.ang);
      if (p.kind === 'heart') {
        drawHeart(p.size * pop);
      } else if (p.kind === 'dot') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * pop, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ribbon') {
        /* 리본: 좌우로 뒤집히며 펄럭임 */
        var fl = Math.cos(p.age * p.flipFreq + p.flipPhase);
        ctx.scale((0.72 + 0.28 * Math.abs(fl)) * pop, (0.34 + 0.66 * Math.abs(fl)) * pop);
        roundRect(-p.baseW / 2, -p.baseH / 2, p.baseW, p.baseH, p.baseW / 2);
        ctx.fill();
      } else {
        /* 종이 사각 조각: 뒤집히며 날아가는 느낌 */
        var f2 = Math.cos(p.age * p.flipFreq + p.flipPhase);
        ctx.scale(pop, (0.42 + 0.58 * Math.abs(f2)) * pop);
        roundRect(-p.baseW / 2, -p.baseH / 2, p.baseW, p.baseH, 1.6);
        ctx.fill();
      }
      ctx.restore();
    }

    function step(ts) {
      raf = 0;
      if (!canvas || !ctx) return;
      var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
      lastTs = ts;
      ctx.clearRect(0, 0, vw, vh);
      var alive = [], i;
      for (i = 0; i < parts.length; i++) {
        if (update(parts[i], dt)) { alive.push(parts[i]); draw(parts[i]); }
      }
      parts = alive;
      if (parts.length || wave2) { raf = requestAnimationFrame(step); }
      else cleanup();
    }

    function cleanup() {
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      canvas = null; ctx = null; parts = []; lastTs = 0;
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
      ensureCanvas();
      if (!ctx) return;
      if (parts.length > 130) parts.length = 0;
      var origin = getOrigin();
      var scale = Math.max(0.86, Math.min(1.18, Math.min(vw, 900) / 760));
      var big = vw < 520;
      /* 1차: 크게 팡! */
      fan({ origin: origin, scale: scale, count: big ? 42 : 52, spread: 1.15, speedMin: 0.42, power: 0.98, sparks: 12 });
      /* 2차: 160ms 뒤 작게 한 번 더 퐁 */
      if (wave2) clearTimeout(wave2);
      wave2 = setTimeout(function () {
        wave2 = 0;
        if (!canvas || state !== 'open' || leaving) return;
        fan({ origin: getOrigin(), scale: scale, count: 18, spread: 0.82, speedMin: 0.30, power: 0.72, sparks: 6 });
      }, 160);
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

    /* 이스터에그: 열린 화면의 두 친구를 다시 클릭/탭하면 한 번 더 팡! */
    if (arrived) {
      arrived.addEventListener('click', function () {
        if (state !== 'open' || leaving) return;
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
