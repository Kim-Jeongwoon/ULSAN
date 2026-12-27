/* ═══════════════════════════════════════════════════════════════════════════
   🎀 2026 WRAPPED · photo dump — 데이터 파일
   ───────────────────────────────────────────────────────────────────────────
   글과 사진 경로는 전부 이 파일에서만 바꾸면 돼요.
   (index.html / style.css / app.js 는 건드리지 않아도 됩니다.)

   ■ 사진 바꾸는 법
     ① anniversary-dump/photos/ 폴더에 실제 사진을 01.jpg ~ 12.jpg 로 넣기
        → 새로고침하면 아래 PHOTOS 의 같은 번호 칸이 자동으로 바뀝니다.
        (파일이 아직 없으면 assets/photos/ 의 미리보기 사진이 보여요)
     ② 날짜 · 알약 캡션 · 메모는 PHOTOS 배열에서 고치기
     ③ 사진이 jpg 가 아니면 file / fallback 경로를 직접 바꿔 주세요.

   ■ 체커보드 배치 (5×5, 왼쪽 위부터)
        col0    col1    col2    col3    col4
        [N1 2]  [P1  ]  [O1 ♥]  [P2  ]  [O2  ]
        [P3  ]  [N2 0]  [P4  ]  [O3  ]  [P5  ]
        [O4  ]  [P6  ]  [N3 2]  [P7  ]  [O5  ]
        [P8  ]  [O6  ]  [P9  ]  [N4 6]  [P10 ]
        [O7 ✉]  [P11 ]  [O8  ]  [P12 ]  [O9  ]

        N1~N4 = NUMBERS[0]~[3]   ·   P1~P12 = PHOTOS[0]~[11]
        O1~O9 = OBJECTS[0]~[8]   (O7 = 하트 봉투 → 누르면 편지가 열려요)

   ■ 모바일(3열)에서는 맨 마지막 칸 O9 가 빠지고 3열 × 8행으로 보입니다.
   ═══════════════════════════════════════════════════════════════════════════ */


/* ── 1. 사진 (12칸) ──────────────────────────────────────────────────────────
   date   : 사진 아래에 뜨는 날짜 (자유 형식)
   caption: 사진 모서리에 걸치는 알약 문구 + 라이트박스 제목
   memo   : 사진을 눌렀을 때 오른쪽에 뜨는 짧은 메모
   pill   : 알약이 걸치는 모서리 → 'tl' 왼위 | 'tr' 오른위 | 'bl' 왼아래 | 'br' 오른아래
   file   : 실제 사진 경로 (photos/01.jpg …)
   fallback: 실제 사진이 없을 때 대신 보여 줄 미리보기 이미지
────────────────────────────────────────────────────────────────────────────── */
const PHOTOS = [
  { file: 'photos/01.jpg', fallback: 'assets/photos/01.jpg', date: '2026.01', caption: '첫눈 내린 날',      pill: 'tl',
    memo: '첫눈 오던 밤. 이 날의 이야기를 여기에 한두 줄 적어 주세요.' },
  { file: 'photos/02.jpg', fallback: 'assets/photos/02.jpg', date: '2026.02', caption: 'our valentine',   pill: 'tr',
    memo: '우리의 첫 발렌타인. 기억하고 싶은 한 줄을 여기에.' },
  { file: 'photos/03.jpg', fallback: 'assets/photos/03.jpg', date: '2026.03', caption: 'campus walk',      pill: 'br',
    memo: '봄바람 불던 캠퍼스 산책. 이 날의 짧은 메모.' },
  { file: 'photos/04.jpg', fallback: 'assets/photos/04.jpg', date: '2026.04', caption: 'picnic day!',      pill: 'tr',
    memo: '돗자리 펴고 먹은 샌드위치. 4월의 소소한 피크닉.' },
  { file: 'photos/05.jpg', fallback: 'assets/photos/05.jpg', date: '2026.05', caption: 'cafe hopping',     pill: 'bl',
    memo: '창가 자리가 좋았던 카페. 5월의 오후.' },
  { file: 'photos/06.jpg', fallback: 'assets/photos/06.jpg', date: '2026.06', caption: 'night strolling',  pill: 'br',
    memo: 'STOP 표지판이 있던 밤 산책길. 6월의 밤.' },
  { file: 'photos/07.jpg', fallback: 'assets/photos/07.jpg', date: '2026.07', caption: '바다 보러!',        pill: 'tr',
    memo: '노을 진 바다. 여름의 시작을 여기에.' },
  { file: 'photos/08.jpg', fallback: 'assets/photos/08.jpg', date: '2026.08', caption: 'rainy day',        pill: 'tr',
    memo: '빗방울 맺힌 창가. 비 오는 날의 커피 한 잔.' },
  { file: 'photos/09.jpg', fallback: 'assets/photos/09.jpg', date: '2026.09', caption: '가을 산책',         pill: 'tr',
    memo: '은행잎 물든 길. 9월의 산책.' },
  { file: 'photos/10.jpg', fallback: 'assets/photos/10.jpg', date: '2026.10', caption: 'happy birthday!',  pill: 'bl',
    memo: '촛불 켜진 케이크. 생일 축하해!' },
  { file: 'photos/11.jpg', fallback: 'assets/photos/11.jpg', date: '2026.11', caption: 'late night ramyeon', pill: 'bl',
    memo: '야식으로 끓인 라면 두 그릇. 11월의 밤.' },
  { file: 'photos/12.jpg', fallback: 'assets/photos/12.jpg', date: '2026.12', caption: '365 days',         pill: 'tl',
    memo: '1년을 채운 날. 365일을 함께해 줘서 고마워.' },
];


/* ── 2. 숫자 (흰 칸 4개, 대각선 2-0-2-6) ────────────────────────────────────
   digit: 크게 보일 숫자
   color: 숫자 색
   quip : 눌렀을 때 톡 튀어나오는 한 줄 말풍선
────────────────────────────────────────────────────────────────────────────── */
const NUMBERS = [
  { digit: '2', color: '#E8BCC4', quip: '2 of us' },        // N1 · 왼쪽 위 (연핑크)
  { digit: '0', color: '#DF8B3B', quip: '0 dull days' },    // N2 · 오렌지
  { digit: '2', color: '#B4A99A', quip: 'too cute' },       // N3 · 연그레이
  { digit: '6', color: '#8F6A4A', quip: '2026 together' },  // N4 · 브라운
];


/* ── 3. 오브제 (흰 칸 9개) ──────────────────────────────────────────────────
   img  : 그림 경로 (assets/objects/ 안의 파일)
   alt  : 접근성용 이름
   quip : 눌렀을 때 톡 튀어나오는 한 줄 말풍선
   letter: true 이면 누를 때 1주년 편지 모달이 열려요 (O7 하트 봉투)
   pill : (선택) 흰 칸에 미리 붙여 두는 알약 문구
────────────────────────────────────────────────────────────────────────────── */
const OBJECTS = [
  { img: 'assets/objects/heart.webp',     alt: '빨간 하트 단추',     quip: '1st anniversary' },   // O1
  { img: 'assets/objects/kraft-bag.webp', alt: '갈색 종이봉투',      quip: 'snack run!' },        // O2
  { img: 'assets/objects/croissant.webp', alt: '크루아상',          quip: 'our favorite' },      // O3
  { img: 'assets/objects/bunny.webp',     alt: '빨간 멜빵 토끼 인형', quip: 'so soft' },           // O4
  { img: 'assets/objects/soda-cap.webp',  alt: '딸기 소다 병뚜껑',   quip: 'strawberry soda' },   // O5
  { img: 'assets/objects/camera.webp',    alt: '실버 디지털 카메라', quip: 'say cheese!' },       // O6
  { img: 'assets/objects/envelope.webp',  alt: '하트 씰 편지봉투',   quip: '', letter: true,
    pill: 'open me ♥' },                                                                          // O7 ← 편지 버튼!
  { img: 'assets/objects/coffee.webp',    alt: '아이스 라떼',        quip: 'iced latte' },        // O8
  { img: 'assets/objects/lollipop.webp',  alt: '하트 사탕',          quip: 'sweet like you' },    // O9
];


/* ── 4. 1주년 편지 (하트 봉투 칸을 누르면 열려요) ───────────────────────────
   body 안의 줄바꿈은 그대로 편지에 반영됩니다. (백틱 ` 안에는 백틱을 쓰지 마세요)
   지금은 예시 문구예요 — 실제 편지로 바꾸면 아래 hint 는 지워도 됩니다.
────────────────────────────────────────────────────────────────────────────── */
const LETTER = {
  date: '2026.12.31',
  title: 'To. our first year',
  body: `여기에 1주년 편지가 들어갈 자리예요.

data.js 맨 아래 LETTER의 body 안을 고치면
이 편지가 그대로 바뀝니다.

1년 동안 함께해 줘서 고마워.
앞으로의 1년도 잘 부탁해 ♥`,
  sign: '— 2026.12.31',
  hint: '지금은 예시 문구예요 · data.js의 LETTER를 고치면 이 편지가 바뀝니다',
};
