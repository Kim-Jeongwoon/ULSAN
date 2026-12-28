/* ═══════════════════════════════════════════════════════════════════════════
   💜 1 year · photo dump — 데이터 파일
   ───────────────────────────────────────────────────────────────────────────
   글과 사진 경로는 전부 이 파일에서만 바꾸면 돼요.
   (index.html / style.css / app.js 는 건드리지 않아도 됩니다.)

   ■ 사진 바꾸는 법
     ① anniversary-dump/photos/ 폴더에 실제 사진을 01.jpg ~ 12.jpg 로 넣기
        → 새로고침하면 아래 PHOTOS 의 같은 번호 칸(연라벤더 칸)이 자동으로 사진으로 바뀝니다.
        (파일이 아직 없으면 연라벤더 칸에 은은한 번호가 보여요)
     ② 월 라벨(알약 캡션) · 메모는 PHOTOS 배열에서 고치기
     ③ 사진이 jpg 가 아니면 file 경로만 직접 바꿔 주세요.

   ■ 체커보드 배치 (5×5, 왼쪽 위부터) — 피그마 시안 그대로
        col0          col1      col2     col3        col4
        [ 1 ]         [ P1  ]   [ ♥  ]   [ P2  ]     [ phone  ]
        [ P3 ]        [ y  ]    [ P4 ]   [ shell ]   [ P5   ]
        [ suitcase ]  [ P6  ]   [ e  ]   [ P7  ]     [ shark  ]
        [ P8 ]        [ button] [ P9 ]   [ a  ]      [ P10  ]
        [ puppylove ] [ P11 ]   [ dog ]  [ P12 ]     [ r ]

        · 연라벤더 진한 칸 = P1~P12 = PHOTOS[0]~[11]  (1~12월 사진 자리)
        · 옅은 흰 칸(대각선) = LETTERS[0]~[4]  →  1 y e a r
        · 옅은 흰 칸(나머지) = OBJECTS[0]~[7]  →  피그마 오브제 8개
          (모두 누르면 톡 튀며 한 줄 말풍선 — 날개 하트는 'luv u')
          (1주년 편지는 맨 아래 open letter ♥ 버튼으로 열려요)
   ═══════════════════════════════════════════════════════════════════════════ */


/* ── 1. 사진 (연라벤더 칸 12개 = 1~12월) ────────────────────────────────────
   file   : 실제 사진 경로 (photos/01.jpg …) — 파일이 생기면 자동으로 채워져요
   date   : 사진 모달에 뜨는 날짜 (자유 형식)
   caption: 흰 알약 박스 문구 + 모달 제목  ← 여기만 고치면 알약 글자가 바뀝니다
   pill   : 알약이 걸치는 모서리 → 'tl' 왼위 | 'tr' 오른위 | 'bl' 왼아래 | 'br' 오른아래
   memo   : 사진을 눌렀을 때 오른쪽에 뜨는 짧은 메모
────────────────────────────────────────────────────────────────────────────── */
const PHOTOS = [
  { file: 'photos/01.jpg', date: '2026.01', caption: 'first date',  pill: 'tl', memo: '' },
  { file: 'photos/02.jpg', date: '2026.02', caption: 'hbd my bo',   pill: 'tr', memo: '' },
  { file: 'photos/03.jpg', date: '2026.03', caption: 'first trip',  pill: 'br', memo: '' },
  { file: 'photos/04.jpg', date: '2026.04', caption: '100 dayssss', pill: 'tr', memo: '' },
  { file: 'photos/05.jpg', date: '2026.05', caption: 'tied up',     pill: 'bl', memo: '' },
  { file: 'photos/06.jpg', date: '2026.06', caption: 'hometown♡',   pill: 'bl', memo: '' },
  { file: 'photos/07.jpg', date: '2026.07', caption: 'Osakasaka',   pill: 'tr', memo: '' },
  { file: 'photos/08.jpg', date: '2026.08', caption: 'twin scarf',  pill: 'tr', memo: '' },
  { file: 'photos/09.jpg', date: '2026.09', caption: '🍈',           pill: 'tr', memo: '' },
  { file: 'photos/10.jpg', date: '2026.10', caption: 'my bday!',    pill: 'bl', memo: '' },
  { file: 'photos/11.jpg', date: '2026.11', caption: 'sweeeeets',   pill: 'bl', memo: '' },
  { file: 'photos/12.jpg', date: '2026.12', caption: '。。。愛',      pill: 'tl', memo: '' },
];


/* ── 2. 대각선 글자 5개:  1 · y · e · a · r ─────────────────────────────────
   IMG_5585의 '2 0 2 5'처럼 기울기 없이(0deg) 똑바로, 깔끔한 모던 산세리프 5종.
   ch    : 글자
   font  : 글꼴 (index.html 에서 로드하는 Google Fonts — 모두 서로 다른 5종)
   color : 글자 색 (연라벤더 #EAE1F5 위에서 부드럽지만 또렷한 뮤트 톤)
   size  : 칸 크기 대비 글자 크기 배율 (여백 넉넉하게)
   dx·dy : 잉크(글자 모양) 자체를 칸 정중앙에 놓기 위한 광학 보정 (칸 크기 대비 비율)
   weight: 글자 무게
   quip  : 눌렀을 때 톡 튀어나오는 한 줄 말풍선
────────────────────────────────────────────────────────────────────────────── */
const LETTERS = [
  { ch: '1', font: "'Plus Jakarta Sans', 'Fredoka', sans-serif", color: '#D06D92', size: 0.62, dx: 0.022,  dy: -0.018, quip: '1 year!',       weight: 500 },
  { ch: 'y', font: "'DM Sans', 'Fredoka', sans-serif",            color: '#DB8245', size: 0.76, dx: 0.005,  dy: -0.136, quip: 'you & me',      weight: 400 },
  { ch: 'e', font: "'Outfit', 'Fredoka', sans-serif",             color: '#7085B1', size: 0.76, dx: 0.001,  dy: -0.095, quip: 'every day',     weight: 500 },
  { ch: 'a', font: "'Manrope', 'Fredoka', sans-serif",            color: '#6E9A82', size: 0.72, dx: 0.005,  dy: -0.081, quip: 'always',        weight: 500 },
  { ch: 'r', font: "'Sora', 'Fredoka', sans-serif",               color: '#8E5B46', size: 0.70, dx: -0.024, dy: -0.041, quip: 'right here ♥',  weight: 500 },
];


/* ── 3. 오브제 8개 (흰 칸 — 피그마 시안 그대로) ─────────────────────────────
   img   : 그림 경로 (assets/objects/ 안의 파일)
   alt   : 접근성용 이름
   quip  : 눌렀을 때 톡 튀어나오는 한 줄 말풍선
   w · h : 칸 크기 대비 차지하는 비율(%) — 오브제마다 크기가 달라요
────────────────────────────────────────────────────────────────────────────── */
const OBJECTS = [
  { img: 'assets/objects/hearts.webp',    alt: '날개 달린 빨간 하트 3개', quip: 'luv u',          w: 84, h: 80 },  // (1행 3열)
  { img: 'assets/objects/phone.webp',     alt: '미니 폴더폰 키링',       quip: 'talk to me, baby', w: 50, h: 94 },  // (1행 5열)
  { img: 'assets/objects/shell.webp',     alt: '핑크 가리비 조개',       quip: "you're my pearl",  w: 68, h: 82 },  // (2행 4열)
  { img: 'assets/objects/suitcase.webp',  alt: '빈티지 스티커 여행가방', quip: 'next trip?',        w: 78, h: 82 },  // (3행 1열)
  { img: 'assets/objects/shark.webp',     alt: '파란 상어 옷 아기 인형', quip: 'sharkie baby ♥',    w: 56, h: 86 },  // (3행 5열)
  { img: 'assets/objects/button.webp',    alt: '연두 실로 꿴 빨간 단추', quip: 'sewn together',     w: 70, h: 86 },  // (4행 2열)
  { img: 'assets/objects/puppylove.webp', alt: 'PUPPY LOVE 자수 하트 패치', quip: 'puppy love ♥',   w: 74, h: 82 },  // (5행 1열)
  { img: 'assets/objects/dachshund.webp', alt: '고글 쓴 닥스훈트 강아지', quip: 'ready for takeoff!', w: 60, h: 84 }, // (5행 3열)
];


/* ── 4. 1주년 편지 (맨 아래 open letter ♥ 버튼을 누르면 열려요) ────────────
   body 안의 줄바꿈은 그대로 편지에 반영됩니다. (백틱 ` 안에는 백틱을 쓰지 마세요)
   지금은 예시 문구예요 — 실제 편지로 바꾸면 아래 hint 는 지워도 됩니다.
────────────────────────────────────────────────────────────────────────────── */
const LETTER = {
  date: '2026.12.31',
  title: '안뇽 보~',
  body: `1주년 기념으로 해볼만한 게 있을까 하다가 간단한 사이트 만들어봤어 ㅎ.ㅎ 어때? 
만들면서 달마다 하나의 사진을 골랐는데 정말 어려웠어 우리 진짜 알차게 보냈더라😵
봄니는 나랑 함께한 1년이 어땠는지 궁금하당 뭐가 제일 좋았는지, 뭐가 제일 기억에 남는지, 어떤 게 또 하고 싶은지!!
앞으로도 더 다양한 것들을 함께 해나가자
보미니랑 있으면 나는 더더 강해지는 기분이 들어!!
오래오래 옆에 있어줘
1주년 축하해 애기!!
사랑해❤️❤️❤️`,
  sign: '- 운니가-',
  hint: '',
};
