// ── 반추 텍스트: 단계별 문장 (같은 문장이 여러 번 있으면 더 자주 나옴) ──
var POOLS = {
  // 까만 화면이 꺼지고 거리 화면이 켜진 후
  street: ["인사를 왜 안했지", "좀 더 친절하게 할 걸", "앗. 고맙습니다", "오늘 운이 좋다고 생각해", "왜지", "앉았어야지", "왜 이렇게 늦게 나온거야", "싫어", "싫다", "기분 좋게 하자며"],
  // 박물관 대화 중
  museum_talk: ["미리 알아보고 왔어야지", "아까 인사 왜 안했지", "지하철", "의자", "어린이", "산책"],
  // 박물관 선택지 이후
  museum_choice: ["저기… 저기요.", "네? 그게 뭔데요?", "좀 더 친절하게 해", "괜히 말 걸었나"],
  // 박물관 대화 후 (앉는다)
  museum_after_sit: ["아…네…", "근데 제가 지금 좀 바빠요.", "웃었어야지", "쌀쌀맞네", "아저씨 표정이 어땠지", "왜 이렇게 듣질 않아"],
  // 박물관 대화 후 (거절한다)
  museum_after_refuse: ["네… 전시를 보러 와서요.", "이만 가볼게요.", "예의 없어", "실망한 것 같았어", "나중에 또 만나면 어떡해", "왜 또 계속 생각하는거야"],
  // 고양이 대화 중
  cat_talk: ["아저씨 표정", "아저씨가 뭔가 기분이", "그래도 괜찮나", "저기… 저기요.", "저기요라니", "쌀쌀맞아", "실망한 것 같았어", "걸음 걸이가 이상했어"],
  // 고양이 대화 후
  cat_after: ["너무 세게 쓰다듬었어", "그래서 가라고 한 것 같아", "이제 가", "가도 좋아", "화가 났어", "화 나게 했네", "고양이는 귀엽잖아", "뭘 보냐니", "내가 싫었던건가"],
  // 버섯가게 대화 중
  mush_talk: ["화 나게 했다", "고양이", "뭘 봐", "이제 가", "내가 굳이 보러 갔어", "별로 좋지 않았나", "화가 났어"],
  // 버섯가게 대화 후
  mush_after: ["저기… 사장님…", "목소리가 너무 작아", "기운 없어", "사장님이 기분 나빴을걸", "그만 좀 하자", "이런 생각 그만해야 해", "아까 버섯을 밟은 것 같아", "남긴 것 같은데", "사장님 표정이 조금 안좋았어", "이제 저 가게는 못 가", "첫 손님이 나라서 어떡하지"],
  // 버섯 칼국수 선택 시
  mush_kal: ["50% 할인", "사람이 왜 없었지", "나 때문인가"],
  // 버섯 샤브샤브 선택 시
  mush_shabu: ["두 배를 준 거 호의였나", "이거 다 먹어도 되는 거였나"],
  // 버섯 조림 선택 시
  mush_jorim: ["인기 없는 메뉴라니", "서비스", "내 이름", "어떻게 된거야"],
  // 산 대화 중
  mountain_talk: ["사장님이 기분 나빴을걸", "그만 좀 하자", "이런 생각 그만해야 해", "아까 버섯을 밟은 것 같아", "이제 저 가게는 못 가", "첫 손님이 나라서 어떡하지", "목소리가 너무 작아"],
  // 산 대화 후
  mountain_after: ["체력이 좋지 않아", "새라니", "새"],
  // 맞아 선택 시, 산 대화 후
  mountain_yes: ["콩", "콩을 왜", "이거 좋은 사인인가", "콩이 좋은 거야?", "집에 가져가도 되는거였나"],
  // 아닌데… 선택 시, 산 대화 후
  mountain_no: ["그런가봐", "뭐야 저 녀석…", "말을 별로 안했어", "내가 쌀쌀맞아서", "아니", "생각 그만해", "그만 생각해야 해", "그만", "그만", "그만", "그만"],
  // 공터 대화 중
  vacant_talk: ["내가 쌀쌀맞아서", "아니", "생각 그만해", "그만 생각해야 해", "그만", "그만", "콩을 왜", "이거 좋은 사인인가"],
  // 공터 대화 후 (있어!)
  vacant_yes: ["강아지", "외계어였어", "내가 못알아들은거야", "어째서", "이건 왜 줬지", "좋은 내용이 아닐거야", "아까 화나서 썼나봐", "시간", "이름", "왜", "그만"],
  // 공터 대화 후 (없어, 미안.)
  vacant_no: ["그만", "좋은 징조인가", "그만생각해", "전해주라고 한 건", "보기 싫어서인가", "거절했어", "왜 거절했지", "시간 없어?", "우울해", "이런 생각 그만해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "아까 버섯을 밟은 것 같아", "이제 저 가게는 못 가", "사장님이 기분 나빴을걸", "그만 좀 하자", "이런 생각 그만해야 해", "아까 버섯을 밟은 것 같아", "이제 저 가게는 못 가", "첫 손님이 나라서 어떡하지", "목소리가 너무 작아", "화 나게 했다", "고양이", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "뭘 봐", "이제 가", "내가 굳이 보러 갔어"],
  // 고양이2 대화 중
  cat2_talk: ["내가 못알아들은거야", "어째서", "이건 왜 줬지", "좋은 내용이 아닐거야", "아까 화나서 썼나봐", "시간", "이름", "왜", "생각 그만해", "그만 생각해야 해", "그만", "그만", "아니", "그만", "그만", "그만", "생각 그만해", "그만 생각해야 해", "그만 그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "그만", "생각 그만해", "그만 생각해야 해", "생각 그만해", "그만 생각해야 해", "그만", "그만", "이런 생각 그만해야 해", "아까 버섯을 밟은 것 같아", "이제 저 가게는 못 가", "사장님이 기분 나빴을걸", "그만 좀 하자"],
};

// ── 문장 → 이미지 파일, 가로, 세로 (images/thoughts 폴더) ──
var IMAGES = {
  "인사를 왜 안했지": ["th001.png", 1090, 180],
  "좀 더 친절하게 할 걸": ["th002.png", 1325, 180],
  "앗. 고맙습니다": ["th003.png", 960, 180],
  "오늘 운이 좋다고 생각해": ["th004.png", 1543, 180],
  "왜지": ["th005.png", 308, 180],
  "앉았어야지": ["th006.png", 720, 180],
  "왜 이렇게 늦게 나온거야": ["th007.png", 1558, 180],
  "싫어": ["th008.png", 308, 180],
  "싫다": ["th009.png", 317, 180],
  "기분 좋게 하자며": ["th010.png", 1090, 180],
  "미리 알아보고 왔어야지": ["th011.png", 1512, 180],
  "아까 인사 왜 안했지": ["th012.png", 1278, 180],
  "지하철": ["th013.png", 449, 180],
  "의자": ["th014.png", 319, 180],
  "어린이": ["th015.png", 443, 180],
  "산책": ["th016.png", 308, 180],
  "저기… 저기요.": ["th017.png", 910, 180],
  "네? 그게 뭔데요?": ["th018.png", 1099, 180],
  "좀 더 친절하게 해": ["th019.png", 1138, 180],
  "괜히 말 걸었나": ["th020.png", 973, 180],
  "아…네…": ["th021.png", 494, 180],
  "근데 제가 지금 좀 바빠요.": ["th022.png", 1643, 180],
  "웃었어야지": ["th023.png", 726, 180],
  "쌀쌀맞네": ["th024.png", 586, 180],
  "아저씨 표정이 어땠지": ["th025.png", 1379, 180],
  "왜 이렇게 듣질 않아": ["th026.png", 1294, 180],
  "네… 전시를 보러 와서요.": ["th027.png", 1550, 180],
  "이만 가볼게요.": ["th028.png", 953, 180],
  "예의 없어": ["th029.png", 633, 180],
  "실망한 것 같았어": ["th030.png", 1087, 180],
  "나중에 또 만나면 어떡해": ["th031.png", 1557, 180],
  "왜 또 계속 생각하는거야": ["th032.png", 1569, 180],
  "아저씨 표정": ["th033.png", 768, 180],
  "아저씨가 뭔가 기분이": ["th034.png", 1377, 180],
  "그래도 괜찮나": ["th035.png", 916, 180],
  "저기요라니": ["th036.png", 728, 180],
  "쌀쌀맞아": ["th037.png", 587, 180],
  "걸음 걸이가 이상했어": ["th038.png", 1365, 180],
  "너무 세게 쓰다듬었어": ["th039.png", 1375, 180],
  "그래서 가라고 한 것 같아": ["th040.png", 1597, 180],
  "이제 가": ["th041.png", 504, 180],
  "가도 좋아": ["th042.png", 646, 180],
  "화가 났어": ["th043.png", 636, 180],
  "화 나게 했네": ["th044.png", 820, 180],
  "고양이는 귀엽잖아": ["th045.png", 1193, 180],
  "뭘 보냐니": ["th046.png", 636, 180],
  "내가 싫었던건가": ["th047.png", 1063, 180],
  "화 나게 했다": ["th048.png", 825, 180],
  "고양이": ["th049.png", 445, 180],
  "뭘 봐": ["th050.png", 364, 180],
  "내가 굳이 보러 갔어": ["th051.png", 1280, 180],
  "별로 좋지 않았나": ["th052.png", 1102, 180],
  "저기… 사장님…": ["th053.png", 954, 180],
  "목소리가 너무 작아": ["th054.png", 1245, 180],
  "기운 없어": ["th055.png", 626, 180],
  "사장님이 기분 나빴을걸": ["th056.png", 1505, 180],
  "그만 좀 하자": ["th057.png", 829, 180],
  "이런 생각 그만해야 해": ["th058.png", 1411, 180],
  "아까 버섯을 밟은 것 같아": ["th059.png", 1614, 180],
  "남긴 것 같은데": ["th060.png", 943, 180],
  "사장님 표정이 조금 안좋았어": ["th061.png", 1827, 180],
  "이제 저 가게는 못 가": ["th062.png", 1337, 180],
  "첫 손님이 나라서 어떡하지": ["th063.png", 1702, 180],
  "50% 할인": ["th064.png", 606, 180],
  "사람이 왜 없었지": ["th065.png", 1092, 180],
  "나 때문인가": ["th066.png", 777, 180],
  "두 배를 준 거 호의였나": ["th067.png", 1466, 180],
  "이거 다 먹어도 되는 거였나": ["th068.png", 1749, 180],
  "인기 없는 메뉴라니": ["th069.png", 1234, 180],
  "서비스": ["th070.png", 463, 180],
  "내 이름": ["th071.png", 501, 180],
  "어떻게 된거야": ["th072.png", 923, 180],
  "체력이 좋지 않아": ["th073.png", 1103, 180],
  "새라니": ["th074.png", 445, 180],
  "새": ["th075.png", 170, 180],
  "콩": ["th076.png", 176, 180],
  "콩을 왜": ["th077.png", 501, 180],
  "이거 좋은 사인인가": ["th078.png", 1246, 180],
  "콩이 좋은 거야?": ["th079.png", 1030, 180],
  "집에 가져가도 되는거였나": ["th080.png", 1655, 180],
  "그런가봐": ["th081.png", 599, 180],
  "뭐야 저 녀석…": ["th082.png", 914, 180],
  "말을 별로 안했어": ["th083.png", 1096, 180],
  "내가 쌀쌀맞아서": ["th084.png", 1045, 180],
  "아니": ["th085.png", 309, 180],
  "생각 그만해": ["th086.png", 775, 180],
  "그만 생각해야 해": ["th087.png", 1084, 180],
  "그만": ["th088.png", 314, 180],
  "강아지": ["th089.png", 449, 180],
  "외계어였어": ["th090.png", 733, 180],
  "내가 못알아들은거야": ["th091.png", 1336, 180],
  "어째서": ["th092.png", 448, 180],
  "이건 왜 줬지": ["th093.png", 814, 180],
  "좋은 내용이 아닐거야": ["th094.png", 1373, 180],
  "아까 화나서 썼나봐": ["th095.png", 1240, 180],
  "시간": ["th096.png", 318, 180],
  "이름": ["th097.png", 319, 180],
  "왜": ["th098.png", 182, 180],
  "좋은 징조인가": ["th099.png", 918, 180],
  "그만생각해": ["th100.png", 726, 180],
  "전해주라고 한 건": ["th101.png", 1092, 180],
  "보기 싫어서인가": ["th102.png", 1053, 180],
  "거절했어": ["th103.png", 589, 180],
  "왜 거절했지": ["th104.png", 771, 180],
  "시간 없어?": ["th105.png", 701, 180],
  "우울해": ["th106.png", 443, 180],
  "그만 그만": ["th107.png", 639, 180],
};

// ==========================================================
//  반추 텍스트 이미지 (화면에 퐁퐁 생기는 생각들)
//  - 단계(stage)마다 정해진 문장 중에서 무작위로 2~3초마다 생김
//  - 아무 글자나 치면 가운데 입력창 → 같은 문장 치고 엔터 → 그 이미지 사라짐
//  - 산 선택지부터 화면 60%까지, 공터 '없어, 미안.' / 고양이2 편지 이후 90%까지 채움
// ==========================================================
(function () {
  // ── 숫자 조절 ──
  var GAP_MIN = 2000, GAP_MAX = 3000;       // 평소: 2~3초에 하나씩
  var FILL_GAP_MIN = 700, FILL_GAP_MAX = 1200;   // 60% / 90% 채우는 중일 땐 더 자주
  var EARLY_CAP = 0.10;                     // 거리·박물관·고양이: 화면의 10%까지만
  var NORMAL_CAP = 0.30;                    // 버섯가게부터 산 선택지 전까지 30%
  var HEIGHT_VH = 6;                        // 텍스트 이미지 기본 높이 (화면 높이의 6%)                      // 텍스트 이미지 기본 높이 (화면 높이의 6%)
  var SIZE_MIN = 0.8, SIZE_MAX = 1.3;       // 크기 무작위 범위 (기본 높이의 몇 배)
  var RESPAWN = 1000;                       // 90% 상태에서 지우면 다시 생기는 시간 (1초)

  var layer = document.createElement('div');
  layer.className = 'thoughts';
  document.body.appendChild(layer);

  var input = document.createElement('input');
  input.className = 'thought-input';
  input.type = 'text';
  input.hidden = true;
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('spellcheck', 'false');
  document.body.appendChild(input);

  var pool = null;        // 지금 단계의 문장들 (null이면 아직 시작 안 함)
  var cap = EARLY_CAP;    // 지금 최대로 가리는 비율 (처음엔 10%)
  var lock = false;       // 90% 상태: 지워도 1초 뒤 다시 생김
  var timer = null;
  var branch = {};        // 장면별로 고른 선택지 기억

  function setPool(names) {
    pool = [];
    names.forEach(function (n) { pool = pool.concat(POOLS[n]); });
    if (!timer) { schedule(); armInput(); }   // 거리 도착하면 생성 시작 + 입력창 준비
  }
  function raiseCap(c, isLock) {
    cap = Math.max(cap, c);              // 한번 올라간 비율은 안 내려감
    if (isLock) lock = true;
  }

  // ── 화면이 얼마나 가려졌는지 (격자로 재기) ──
  var GX = 32, GY = 18;
  function coveredGrid() {
    var vw = innerWidth, vh = innerHeight, grid = [];
    var rects = [].map.call(layer.querySelectorAll('.thought:not(.is-out)'), function (el) { return el.getBoundingClientRect(); });
    for (var j = 0; j < GY; j++) for (var i = 0; i < GX; i++) {
      var x = (i + 0.5) * vw / GX, y = (j + 0.5) * vh / GY, hit = false;
      for (var k = 0; k < rects.length && !hit; k++) {
        var r = rects[k];
        hit = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      }
      grid.push(hit);
    }
    return grid;
  }
  function coverage(grid) {
    return grid.filter(Boolean).length / grid.length;
  }

  // ── 하나 생성 ──
  function spawn(force, px, py) {   // px, py: 이 점을 덮도록 놓기 (없으면 알아서 빈 곳에)
    if (!pool || !pool.length) return;
    var grid = coveredGrid();
    if (!force && coverage(grid) >= cap) return;
    var text = pool[Math.floor(Math.random() * pool.length)];
    var info = IMAGES[text];
    if (!info) return;
    var vw = innerWidth, vh = innerHeight;
    var h = vh * HEIGHT_VH / 100 * (SIZE_MIN + Math.random() * (SIZE_MAX - SIZE_MIN));
    var w = h * info[1] / info[2];
    if (w > vw * 0.9) { w = vw * 0.9; h = w * info[2] / info[1]; }

    // 후보 자리 여러 개 중에서 안 가려진 곳을 가장 많이 덮는 자리 고르기
    var best = null, bestScore = -1;
    for (var t = 0; t < 14; t++) {
      var x = Math.random() * (vw - w), y = Math.random() * (vh - h), score = 0;
      for (var j = 0; j < GY; j++) for (var i = 0; i < GX; i++) {
        var cx = (i + 0.5) * vw / GX, cy = (j + 0.5) * vh / GY;
        if (!grid[j * GX + i] && cx >= x && cx <= x + w && cy >= y && cy <= y + h) score++;
      }
      if (score > bestScore) { bestScore = score; best = { x: x, y: y }; }
    }

    if (px !== undefined) best = { x: Math.min(Math.max(px - w / 2, 0), vw - w), y: Math.min(Math.max(py - h / 2, 0), vh - h) };   // 자리를 정해준 경우 그 점을 덮게
    var img = document.createElement('img');
    img.className = 'thought';
    img.src = 'images/thoughts/' + info[0];
    img.alt = text;
    img.dataset.text = text;
    img.style.left = best.x + 'px';
    img.style.top = best.y + 'px';
    img.style.height = h + 'px';
    img.style.width = w + 'px';
    img.draggable = false;
    layer.appendChild(img);
  }

  function schedule() {
    var filling = cap > NORMAL_CAP;
    var a = filling ? FILL_GAP_MIN : GAP_MIN, b = filling ? FILL_GAP_MAX : GAP_MAX;
    timer = setTimeout(function () { spawn(false); schedule(); }, a + Math.random() * (b - a));
  }

  // ── 게임 끝: 화면을 100%까지 빠르게 채우기 ──
  var END_GAP = 80;          // 끝날 때 텍스트 생기는 간격 (ms, 작을수록 빨리 채워짐)
  var endTimer = null;

  // 시작 대사에서: 100%까지 빠르게 채우기 시작
  window.startEndFill = function () {
    raiseCap(1, true);
    clearInterval(endTimer);
    endTimer = setInterval(function () { spawn(false); }, END_GAP);
  };

  // 고마워 대사에서: 남은 빈칸 즉시 채우고 → ms 동안 위에 더 쌓다가 → done 실행
  window.finishEndFill = function (ms, done) {
    window.gameEnding = true;                // 이때부터 모든 키 막기
    if (isOpen) closeInput();                // 타이핑 창 열려 있으면 닫기
    clearInterval(endTimer);
    var grid = coveredGrid();
    for (var k = 0; k < grid.length; k++) {  // 아직 안 가려진 칸마다 하나씩 덮기 → 100%
      if (grid[k]) continue;
      spawn(true, (k % GX + 0.5) * innerWidth / GX, (Math.floor(k / GX) + 0.5) * innerHeight / GY);
      grid = coveredGrid();
    }
    endTimer = setInterval(function () { spawn(true); }, END_GAP);   // 100% 위로 계속 쌓기
    setTimeout(function () { clearInterval(endTimer); if (done) done(); }, ms);
  };

  // ── 지우기 ──
  function norm(s) { return s.replace(/[\s.…,!?~]/g, ''); }
  function removeByText(typed) {
    var key = norm(typed);
    if (!key) return false;
    var list = layer.querySelectorAll('.thought:not(.is-out)');
    for (var i = 0; i < list.length; i++) {          // 먼저 생긴 것부터
      if (norm(list[i].dataset.text) === key) {
        var el = list[i];
        el.classList.add('is-out');                  // 퐁 하고 사라지기
        setTimeout(function () { el.remove(); }, 350);
        if (lock) setTimeout(function () { spawn(true); }, RESPAWN);
        return true;
      }
    }
    return false;
  }

   // ── 입력창 ──
  // 거리 도착 후엔 입력창이 투명하게 숨은 채 항상 포커스돼 있다가, 글자를 치면 보임
  // (첫 글자부터 입력창 안에서 한글 조합이 시작돼서 'ㅇㅢ자'처럼 끊기지 않음)
  var composingEnter = false;
  var isOpen = false;
  function armInput() {
    input.hidden = false;                  // 투명한 상태로 자리 잡기
    keepFocus();
  }
  function keepFocus() {
    if (!pool || input.hidden || !isOpen) return;     // 타이핑 창이 열려 있을 때만 포커스
    var a = document.activeElement;
    if (a && a !== input && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;   // 다른 입력칸 쓰는 중이면 그대로
    input.focus({ preventScroll: true });
  }
  input.addEventListener('blur', function () { setTimeout(keepFocus, 0); });   // 다른 데 클릭해도 다시 포커스
  function openInput() {
    isOpen = true;
    input.classList.add('is-open');
  }
  function closeInput() {
    isOpen = false;
    input.classList.remove('is-open', 'is-wrong');
    input.value = '';
    input.blur();                                    // 닫히면 포커스 빼기 (WASD 눌러도 글자 안 들어가게)
  }
  function submit() {
    if (!input.value.trim()) { closeInput(); return; }   // 아무것도 안 쳤으면 입력창 닫기
    if (removeByText(input.value)) {
      closeInput();
    } else {
      input.classList.remove('is-wrong');
      void input.offsetWidth;                        // 흔들기 다시 시작
      input.classList.add('is-wrong');
    }
  }
  input.addEventListener('compositionend', function () {
    if (composingEnter) { composingEnter = false; setTimeout(submit, 0); }
  });
  input.addEventListener('compositionstart', function () { if (!isOpen) openInput(); });   // 한글 치기 시작하면 보이기
  input.addEventListener('input', function () { if (!isOpen && input.value) openInput(); });

  var GAME_KEYS = ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  window.addEventListener('keydown', function (e) {
    if (!pool) return;                                         // 거리 도착 전엔 꺼둠
    var tag = e.target && e.target.tagName;
    if (e.target !== input && (tag === 'INPUT' || tag === 'TEXTAREA')) return;   // 이름 입력칸 등은 건드리지 않음
    if (isOpen) {
      e.stopImmediatePropagation();                            // 입력 중엔 게임이 키에 반응 안 함
      if (e.key === 'Escape') { closeInput(); return; }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (e.isComposing || e.keyCode === 229) composingEnter = true;   // 한글 조합 중이면 조합 끝나고 확인
        else submit();
      }
      return;
    }
    if (GAME_KEYS.indexOf(e.code) !== -1) {                    // 스페이스바·방향키는 게임용
      if (e.target === input) e.preventDefault();              // 숨은 입력창에 글자로 안 들어가게
      return;
    }
    if (e.key !== 'Enter') return;                             // 타이핑 창은 Enter로만 열기 (다른 글자는 무시)
    e.preventDefault();
    e.stopImmediatePropagation();
    openInput();
    input.focus({ preventScroll: true });                      // 열리면 바로 입력할 수 있게                      // 혹시 포커스가 빠져 있었으면 다시
    openInput();
  }, true);

  // ── 게임 진행에 맞춰 단계 바꾸기 ──
  function sceneOf(id) { return document.getElementById(id); }
  function onShow(el, fn) {
    if (!el) return;
    new MutationObserver(function () { if (!el.hidden && el.dataset.paused !== 'yes') fn(); })   // 대화 도중 나갔다 다시 들어온 거면 그대로
      .observe(el, { attributes: true, attributeFilter: ['hidden'] });
  }
  function onClick(id, fn) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  }

  // 까만 화면이 꺼지고 거리 화면이 켜진 후
  var subwayIntro = document.getElementById('screen-subway-intro');
  var subwaySeen = false;                                  // 지하철 화면을 실제로 봤는지
  new MutationObserver(function () {
    if (!subwayIntro.hidden) { subwaySeen = true; return; }
    if (subwaySeen && !pool) setTimeout(function () { setPool(['street']); }, 1000);   // 지하철 → 거리로 넘어간 뒤 1초(까만 화면 꺼진 후)
  }).observe(subwayIntro, { attributes: true, attributeFilter: ['hidden'] });

  // 각 장면에 들어가면: 대화 중
  onShow(sceneOf('scene-museum'),   function () { setPool(['museum_talk']); });
  onShow(sceneOf('scene-cat'),      function () { setPool(['cat_talk']); });
  onShow(sceneOf('scene-mushroom'), function () { raiseCap(NORMAL_CAP); setPool(['mush_talk']); });   // 버섯가게부터 30%  onShow(sceneOf('scene-mountain'), function () { setPool(['mountain_talk']); });
  onShow(sceneOf('scene-mushroom'), function () { raiseCap(NORMAL_CAP); setPool(['mush_talk']); });   // 버섯가게부터 30%
  onShow(sceneOf('scene-mountain'), function () { setPool(['mountain_talk']); });
  onShow(sceneOf('scene-cat2'),     function () { setPool(['cat2_talk']); });

  // 선택지 고를 때
  onClick('museum-sit',    function () { branch.museum = 'sit';    setPool(['museum_choice']); });
  onClick('museum-refuse', function () { branch.museum = 'refuse'; setPool(['museum_choice']); });
  onClick('pick-kalguksu', function () { branch.mushroom = 'kal'; });
  onClick('pick-shabu',    function () { branch.mushroom = 'shabu'; });
  onClick('pick-jorim',    function () { branch.mushroom = 'jorim'; });
  onClick('mountain-yes',  function () { branch.mountain = 'yes'; raiseCap(0.6); });   // 산 선택지부터 60%까지
  onClick('mountain-no',   function () { branch.mountain = 'no';  raiseCap(0.6); });
  onClick('vacant-yes',    function () { branch.vacant = 'yes'; });
  onClick('vacant-no',     function () { branch.vacant = 'no'; });   // 100% 채우기는 대사에서 시작 (startEndFill)

  // 대화가 끝나면 (나가기 버튼 켜질 때): 대화 후
  var origUnlock = window.unlockExit;
  window.unlockExit = function () {
    if (origUnlock) origUnlock.apply(this, arguments);
    var open = document.querySelector('.scene:not([hidden])');
    var id = open && open.id;
    if (id === 'scene-museum')   setPool([branch.museum === 'sit' ? 'museum_after_sit' : 'museum_after_refuse']);
    if (id === 'scene-cat')      setPool(['cat_after']);
    if (id === 'scene-mushroom') setPool(['mush_after', 'mush_' + (branch.mushroom || 'kal')]);
    if (id === 'scene-mountain') setPool(['mountain_after', 'mountain_' + (branch.mountain || 'yes')]);
    if (id === 'scene-vacant')   setPool(['vacant_' + (branch.vacant || 'yes')]);
  };
})();
