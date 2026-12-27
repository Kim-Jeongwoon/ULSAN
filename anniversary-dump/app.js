/* ═══════════════════════════════════════════════════════════════════════════
   1 year · photo dump — app.js
   data.js 의 PHOTOS / LETTERS / OBJECTS / LETTER 를 읽어 체커보드를 그리고
   사진 라이트박스 · 1주년 편지 모달 · 오브제 말풍선 동작을 붙입니다.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* 체커보드 25칸 중 '옅은 흰 칸'(짝수 번째 칸, 왼쪽 위부터)의 종류:
     index 0,2,4,...,24  →  글자, 오브제, 오브제, 글자, 오브제, 오브제, 글자, 오브제, 오브제, 글자, 오브제, 오브제, 글자
     (data.js 맨 위 주석의 배치도와 같은 순서입니다) */
  var LIGHT_KINDS = ['char', 'obj', 'obj', 'char', 'obj', 'obj', 'char', 'obj', 'obj', 'char', 'obj', 'obj', 'char'];
  var TOTAL = 25;

  var board = document.getElementById('board');
  /* 실제 사진이 있으면 그 경로로 채워지는 배열 (없으면 빈 연라벤더 칸 유지) */
  var loaded = PHOTOS.map(function () { return false; });
  var resolved = PHOTOS.map(function (p) { return p.file || ''; });

  var charIdx = 0, objIdx = 0, photoIdx = 0;

  /* ── 체커보드 만들기 ─────────────────────────────────────────────────── */
  for (var i = 0; i < TOTAL; i++) {
    var isLight = (i % 2 === 0);
    var cell;

    if (isLight) {
      var kind = LIGHT_KINDS[Math.floor(i / 2)];
      cell = (kind === 'char') ? buildCharCell() : buildObjCell();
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

  /* ── 사진 칸 (진한 연라벤더 · 1~12월) ────────────────────────────────── */
  function buildPhotoCell(idx) {
    var p = PHOTOS[idx];
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell photo';
    btn.dataset.photo = String(idx);
    btn.setAttribute('aria-label', (p.date ? p.date + ' ' : '') + (p.caption || '사진') + ' — 크게 보기');

    var ph = document.createElement('span');
    ph.className = 'ph';

    /* 사진이 아직 없을 때 보이는 은은한 번호 */
    var num = document.createElement('span');
    num.className = 'ph-num';
    num.textContent = pad2(idx + 1);
    ph.appendChild(num);

    var img = document.createElement('img');
    img.alt = p.caption || '';
    img.decoding = 'async';
    img.draggable = false;
    img.addEventListener('load', function () {
      loaded[idx] = true;
      resolved[idx] = p.file;
      btn.classList.add('has-photo');
    });
    img.addEventListener('error', function () {
      /* 파일이 아직 없으면 조용히 연라벤더 칸 + 번호로 (깨진 아이콘 방지) */
      img.removeAttribute('src');
    });
    ph.appendChild(img);
    if (p.file) img.src = p.file;
    btn.appendChild(ph);

    if (p.caption) {
      var pill = document.createElement('span');
      pill.className = 'pill ' + (p.pill || 'bl');
      pill.textContent = p.caption;
      /* 이모지만 있는 캡션(예: 🍈)과 한자·일본어 구두점이 섞인 캡션(예: 。。。愛)은
         폴백 폰트 글자가 작아 보여서 살짝 키워 렌더링 (style.css 의 .pill-emoji / .pill-cjk) */
      if (/^[\p{Extended_Pictographic}\uFE0E\uFE0F\s]+$/u.test(p.caption)) {
        pill.classList.add('pill-emoji');
      } else if (/[\u3000-\u30FF\u3400-\u9FFF\uFF00-\uFFEF]/.test(p.caption)) {
        pill.classList.add('pill-cjk');
      }
      btn.appendChild(pill);
    }

    btn.addEventListener('click', function () {
      if (loaded[idx]) {
        openPhoto(idx);
      } else {
        boing(num);
        quip(btn, 'coming soon ♥');
      }
    });
    return btn;
  }

  /* ── 옅은 흰 칸: 대각선 글자 1 · y · e · a · r ───────────────────────── */
  function buildCharCell() {
    var L = LETTERS[charIdx++];
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell light char-cell';
    btn.dataset.char = L.ch;

    var g = document.createElement('span');
    g.className = 'glyph';
    g.textContent = L.ch;
    g.style.fontFamily = L.font;
    g.style.color = L.color;
    g.style.setProperty('--k', String(L.size || 0.7));
    g.style.setProperty('--dx', String(L.dx || 0));
    g.style.setProperty('--dy', String(L.dy || 0));
    if (L.italic) g.style.fontStyle = 'italic';
    if (L.weight) g.style.fontWeight = String(L.weight);
    g.setAttribute('aria-hidden', 'true');
    btn.appendChild(g);

    btn.setAttribute('aria-label', L.ch + ' — ' + (L.quip || '톡'));
    btn.addEventListener('click', function () {
      boing(g);
      quip(btn, L.quip);
    });
    return btn;
  }

  /* ── 옅은 흰 칸: 오브제 8개 (날개 하트 = 편지 버튼) ──────────────────── */
  function buildObjCell() {
    var o = OBJECTS[objIdx++];
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell light obj-cell';
    btn.dataset.obj = String(objIdx - 1);

    var img = document.createElement('img');
    img.className = 'obj';
    img.src = o.img;
    img.alt = o.alt || '';
    img.draggable = false;
    img.decoding = 'async';
    img.style.setProperty('--ow', String((o.w || 72) / 100));
    img.style.setProperty('--oh', String((o.h || 72) / 100));
    btn.appendChild(img);

    if (o.letter) {
      btn.classList.add('letter-cell');
      btn.setAttribute('aria-label', (o.alt || '하트') + ' — 1주년 편지 열기');
      if (o.hint) {
        var hint = document.createElement('span');
        hint.className = 'hint';
        hint.textContent = o.hint;
        hint.setAttribute('aria-hidden', 'true');
        btn.appendChild(hint);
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
  var lbPh = document.getElementById('lbPh');
  var lbPhNum = document.getElementById('lbPhNum');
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
    lbDate.textContent = p.date || '';
    lbCaption.textContent = p.caption || '';
    lbMemo.textContent = p.memo || '';
    lbCount.textContent = pad2(curPhoto + 1) + ' / ' + pad2(len);

    if (loaded[curPhoto]) {
      lbImg.src = resolved[curPhoto];
      lbImg.alt = p.caption || '사진';
      lbImg.hidden = false;
      lbPh.hidden = true;
    } else {
      lbImg.hidden = true;
      lbImg.removeAttribute('src');
      lbPh.hidden = false;
      lbPhNum.textContent = pad2(curPhoto + 1);
    }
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

  /* ── 하단 편지 버튼 (open letter ♥) ──────────────────────────────────── */
  var openLetterBtn = document.getElementById('openLetterBtn');
  if (openLetterBtn) {
    openLetterBtn.addEventListener('click', function () { openLetter(); });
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
