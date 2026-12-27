/* ═══════════════════════════════════════════════════════════════════════════
   2026 WRAPPED · photo dump — app.js
   data.js 의 PHOTOS / NUMBERS / OBJECTS / LETTER 를 읽어 체커보드를 그리고
   사진 라이트박스 · 1주년 편지 모달 · 오브제 말풍선 동작을 붙입니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* 체커보드 25칸 중 '흰 칸'(짝수 번째 칸)의 종류 — 왼쪽 위부터 순서대로.
     index 0,2,4,...,24  →  num,obj,obj,num,obj,obj,num,obj,obj,num,obj,obj,obj
     (data.js 맨 위 주석의 배치도와 같은 순서입니다) */
  var WHITE_KINDS = ['num', 'obj', 'obj', 'num', 'obj', 'obj', 'num', 'obj', 'obj', 'num', 'obj', 'obj', 'obj'];
  var TOTAL = 25;

  var board = document.getElementById('board');
  /* 실제 사진이 있으면 그 경로로, 없으면 미리보기(fallback)로 채워지는 배열 */
  var resolved = PHOTOS.map(function (p) { return p.fallback || p.file; });

  var numIdx = 0, objIdx = 0, photoIdx = 0;

  /* ── 체커보드 만들기 ─────────────────────────────────────────────────── */
  for (var i = 0; i < TOTAL; i++) {
    var isWhite = (i % 2 === 0);
    var cell;

    if (isWhite) {
      var kind = WHITE_KINDS[Math.floor(i / 2)];
      cell = buildWhiteCell(kind);
    } else {
      cell = buildPhotoCell(photoIdx);
      photoIdx++;
    }

    cell.style.transitionDelay = Math.min(i * 16, 380) + 'ms';
    board.appendChild(cell);
  }
  /* 등장 애니메이션 시작 */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { board.classList.add('ready'); });
  });

  /* ── 사진 칸 ─────────────────────────────────────────────────────────── */
  function buildPhotoCell(idx) {
    var p = PHOTOS[idx];
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell photo';
    btn.dataset.photo = String(idx);
    btn.setAttribute('aria-label', (p.date ? p.date + ' ' : '') + (p.caption || '사진') + ' — 크게 보기');

    var ph = document.createElement('span');
    ph.className = 'ph';
    var img = document.createElement('img');
    img.alt = p.caption || '';
    img.decoding = 'async';
    img.draggable = false;
    img.src = p.fallback || p.file;
    img.addEventListener('error', function () {
      /* 미리보기마저 없으면 회색 칸으로 (깨진 아이콘 방지) */
      img.style.visibility = 'hidden';
    });
    ph.appendChild(img);
    btn.appendChild(ph);

    /* 실제 사진(photos/01.jpg …)이 있으면 자동으로 교체 */
    if (p.file && p.file !== p.fallback) {
      var probe = new Image();
      probe.onload = function () {
        resolved[idx] = p.file;
        img.src = p.file;
      };
      probe.src = p.file;
    }

    if (p.caption) {
      var pill = document.createElement('span');
      pill.className = 'pill ' + (p.pill || 'bl');
      pill.textContent = p.caption;
      btn.appendChild(pill);
    }

    btn.addEventListener('click', function () { openPhoto(idx); });
    return btn;
  }

  /* ── 흰 칸 (숫자 / 오브제 / 편지 봉투) ───────────────────────────────── */
  function buildWhiteCell(kind) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell white';
    btn.dataset.kind = kind;

    if (kind === 'num') {
      var n = NUMBERS[numIdx++];
      var num = document.createElement('span');
      num.className = 'num';
      num.textContent = n.digit;
      num.style.color = n.color || '#151515';
      btn.setAttribute('aria-label', '숫자 ' + n.digit + ' — 톡');
      btn.appendChild(num);
      btn.addEventListener('click', function () {
        boing(num);
        quip(btn, n.quip);
      });
      return btn;
    }

    var o = OBJECTS[objIdx++];
    btn.dataset.obj = String(objIdx - 1);
    var img = document.createElement('img');
    img.className = 'obj';
    img.src = o.img;
    img.alt = o.alt || '';
    img.draggable = false;
    img.decoding = 'async';
    btn.appendChild(img);

    if (o.letter) {
      btn.classList.add('letter-cell');
      btn.setAttribute('aria-label', (o.alt || '편지 봉투') + ' — 1주년 편지 열기');
      if (o.pill) {
        var pill = document.createElement('span');
        pill.className = 'pill tr';
        pill.textContent = o.pill;
        btn.appendChild(pill);
      }
      btn.addEventListener('click', function () {
        boing(img, 520);
        openLetter();
      });
      return btn;
    }

    btn.setAttribute('aria-label', (o.alt || '오브제') + ' — 톡');
    btn.addEventListener('click', function () {
      boing(img);
      quip(btn, o.quip);
    });
    return btn;
  }

  /* ── 톡 튀기 + 한 줄 말풍선 ──────────────────────────────────────────── */
  function boing(el, ms) {
    el.classList.remove('boing');
    void el.offsetWidth; /* 애니메이션 재시작 */
    el.classList.add('boing');
    clearTimeout(el._boingTimer);
    el._boingTimer = setTimeout(function () { el.classList.remove('boing'); }, ms || 720);
  }

  function quip(cell, text) {
    if (!text) return;
    var old = cell.querySelector('.quip');
    if (old) old.remove();
    clearTimeout(cell._quipTimer);

    var q = document.createElement('span');
    q.className = 'quip';
    q.textContent = text;
    cell.appendChild(q);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { q.classList.add('on'); });
    });
    cell._quipTimer = setTimeout(function () {
      q.classList.remove('on');
      setTimeout(function () { q.remove(); }, 260);
    }, 1650);
  }

  /* ── 모달 공통 ───────────────────────────────────────────────────────── */
  var photoModal = document.getElementById('photoModal');
  var letterModal = document.getElementById('letterModal');
  var lastFocus = null;

  function openModal(modal) {
    lastFocus = document.activeElement;
    modal.classList.add('on');
    modal.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
    var x = modal.querySelector('.x');
    if (x) x.focus({ preventScroll: true });
  }

  function closeModal(modal) {
    if (!modal.classList.contains('on')) return;
    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.on')) {
      document.documentElement.style.overflow = '';
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  [].forEach.call(document.querySelectorAll('.modal'), function (modal) {
    [].forEach.call(modal.querySelectorAll('[data-close]'), function (el) {
      el.addEventListener('click', function () { closeModal(modal); });
    });
  });

  /* ── 사진 라이트박스 ─────────────────────────────────────────────────── */
  var lbImg = document.getElementById('lbImg');
  var lbDate = document.getElementById('lbDate');
  var lbCaption = document.getElementById('lbCaption');
  var lbMemo = document.getElementById('lbMemo');
  var lbCount = document.getElementById('lbCount');
  var curPhoto = 0;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function showPhoto(i) {
    var len = PHOTOS.length;
    curPhoto = ((i % len) + len) % len;
    var p = PHOTOS[curPhoto];
    lbImg.src = resolved[curPhoto];
    lbImg.alt = p.caption || '사진';
    lbDate.textContent = p.date || '';
    lbCaption.textContent = p.caption || '';
    lbMemo.textContent = p.memo || '';
    lbCount.textContent = pad2(curPhoto + 1) + ' / ' + pad2(len);
  }

  function openPhoto(i) {
    showPhoto(i);
    openModal(photoModal);
  }

  document.getElementById('lbPrev').addEventListener('click', function () { showPhoto(curPhoto - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { showPhoto(curPhoto + 1); });

  /* ── 1주년 편지 ──────────────────────────────────────────────────────── */
  var letterFilled = false;

  function openLetter() {
    if (!letterFilled) {
      letterFilled = true;
      document.getElementById('letterDate').textContent = LETTER.date || '';
      document.getElementById('letterTitle').textContent = LETTER.title || '';
      document.getElementById('letterBody').textContent = LETTER.body || '';
      document.getElementById('letterSign').textContent = LETTER.sign || '';
      document.getElementById('letterHint').textContent = LETTER.hint || '';
    }
    openModal(letterModal);
  }

  /* ── 키보드 ──────────────────────────────────────────────────────────── */
  document.addEventListener('keydown', function (e) {
    var open = document.querySelector('.modal.on');
    if (!open) return;
    if (e.key === 'Escape') {
      closeModal(open);
    } else if (open === photoModal && e.key === 'ArrowLeft') {
      showPhoto(curPhoto - 1);
    } else if (open === photoModal && e.key === 'ArrowRight') {
      showPhoto(curPhoto + 1);
    }
  });

  /* ── 안전망: 데이터가 비어도 깨지지 않게 ─────────────────────────────── */
  window.addEventListener('error', function () { /* noop */ });
})();
