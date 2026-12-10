// ── 게임 끝: 까만 화면 + 문구 → 5초 뒤 첫 화면 ──
window.gameEnding = false;
window.addEventListener('keydown', function (e) {
  if (!window.gameEnding) return;
  e.preventDefault();
  e.stopImmediatePropagation();          // 끝나는 중엔 모든 키(스페이스바·방향키·타이핑) 막기
}, true);
window.gameOver = function () {
  var travel = document.getElementById('travel');
  travel.classList.remove('is-fading');
  travel.classList.add('is-ending');     // 텍스트 이미지보다 위에 덮기
  document.getElementById('travel-text').textContent = '오늘 일정을 완수하지 못했어...';
  travel.hidden = false;
  setTimeout(function () { location.reload(); }, 8000);   // 8초 뒤 첫 화면 (게임 전체 처음부터)
};
// ── 마우스 클릭 막기 (모든 선택은 키보드 스페이스바로만) ──
window.addEventListener('click', function (e) {
  if (!e.isTrusted) return;            // 스페이스바로 코드가 대신 누른 클릭은 통과
  e.preventDefault();
  e.stopImmediatePropagation();        // 마우스로 직접 누른 클릭은 전부 무시
}, true);
window.addEventListener('mousedown', function (e) {
  e.preventDefault();                  // 클릭으로 입력칸 포커스가 빠지는 것도 막기
}, true);

// ── 키보드로 버튼 고르기 (방향키로 이동, 스페이스바로 선택) ──
(function () {
  var DELAY = 300;     // 버튼이 나타난 뒤 이 시간(ms) 동안은 스페이스바 무시 (대사 넘기다 연타로 잘못 고르는 것 방지)
  var list = [];       // 지금 고를 수 있는 버튼들
  var index = 0;       // 지금 선택된 버튼 번호 (0 = 첫 번째, -1 = 아무것도 선택 안 함 → 스페이스바로 대사 넘기기)
  var canNone = false; // '아무것도 선택 안 함' 칸이 있는지 (장소 안에서 대사 중일 때)
  var shownAt = 0;     // 버튼들이 나타난 시각
  var hudMode = false; // 거리 화면 위쪽 버튼(방법 / 나가기)을 고르는 중인지
  var fromIntro = false; // 시작 화면들을 지나 거리로 오는 중인지

  // 화면에 실제로 보이는지
  function visible(el) {
    return el && el.getClientRects().length > 0;
  }
  function pick(selector) {
    return Array.prototype.filter.call(document.querySelectorAll(selector), visible);
  }

  // 지금 거리 화면인지 (장소·시작 화면·튜토리얼·까만 화면이 하나도 안 떠 있음)
  function onStreet() {
    return !document.querySelector('.scene:not([hidden]), .intro:not([hidden])') &&
           document.getElementById('travel').hidden;
  }

  // friend가 맵 맨 위에 닿아 있는지
  function atTop() {
    var f = document.querySelector('.sprite--friend').getBoundingClientRect();
    var w = document.querySelector('.world').getBoundingClientRect();
    return f.top - w.top < f.height * 0.5;   // 머리가 맨 위 근처면 OK (멈추면 그림 크기가 바뀌어서 살짝 여유)
  }

  // friend가 이 버튼에 겹쳐 있는지 (friend가 버튼에 '호버'한 상태)
  function touchingFriend(el) {
    var f = document.querySelector('.sprite--friend').getBoundingClientRect();
    var b = el.getBoundingClientRect();
    return f.left < b.right && f.right > b.left && f.top < b.bottom && f.bottom > b.top;
  }

  // 지금 화면에서 고를 수 있는 버튼 찾기
  function findButtons() {
    if (!document.getElementById('screen-tutorial').hidden) return pick('#btn-tutorial-back');        // 튜토리얼: 나가기
    if (!document.getElementById('screen-intro').hidden) return pick('#screen-intro .intro__img-btn'); // 첫 화면: 플레이 / 끝내기
    if (onStreet()) return hudMode ? pick('.hud #btn-how, .hud .btn--exit') : pick('.hud #btn-how, .hud .btn--exit').filter(touchingFriend);   // 거리: friend가 겹친 버튼만

    // 선택지 (메뉴판은 잠겨 있을 땐 빼기)
    var items = pick('.vacant__choices:not([hidden]) .choice-btn, .mushroom__picks:not([hidden]):not(.is-locked) .choice-btn');

    // 선택지가 없으면 빛나는 NPC (지하철 boy는 클릭 전까지)
    if (!items.length) {
      items = pick('.scene .is-glow');
      var boy = document.getElementById('intro-boy');
      if (visible(boy) && !boy.classList.contains('is-clicked')) items = items.concat(pick('#btn-how-subway'), [boy]);   // 지하철: 방법 버튼 먼저, 그다음 boy
    }

    // 장소 안 나가기 버튼 / 지하철 거리 버튼이 대화 끝나서 켜졌는지
    var exit = pick('.scene .btn--exit')[0];
    var ready = exit ? exit.classList.contains('is-ready') : pick('#btn-to-street.is-ready').length > 0;

    // 고를 게 없고 대화 중이면 → 대화창 (스페이스바로 대사 넘기기)
    if (!items.length && !ready) items = pick('.vacant__dialog:not([hidden])');

    // 장소 안이면 나가기 버튼은 언제든 고를 수 있게 맨 뒤에 추가 (대화창에서 ↑ 누르면 나가기)
    if (exit) return items.concat([exit]);

    if (items.length) return items;
    return pick('#btn-to-street.is-ready');                           // 지하철 화면: 대화 끝나고 빛나는 거리 버튼                        // 지하철 화면: 대화 끝나고 빛나는 거리 버튼
  }

  function isTalking(l) {   // 장소 안에서 대사 중 (고를 건 나가기 버튼뿐이고, 아직 대화가 안 끝남)
    return l.length === 1 && l[0].closest('.scene') && l[0].classList.contains('btn--exit') && !l[0].classList.contains('is-ready');
  }

  function mark() {
    list.forEach(function (el, i) { el.classList.toggle('is-selected', i === index); });
  }

  // 매 프레임: 고를 버튼이 바뀌었으면 처음부터 다시, 선택된 버튼에 표시
  function update() {
    // 시작 화면들을 지나 거리에 처음 들어서면 → 방법 버튼부터 선택
    if (document.querySelector('#screen-intro:not([hidden]), #screen-front:not([hidden]), #screen-subway-intro:not([hidden])')) fromIntro = true;
    else if (fromIntro && onStreet()) { fromIntro = false; hudMode = false; }   // 거리에 처음 들어서면 바로 걷기
    if (!document.getElementById('screen-tutorial').hidden) hudMode = false;   // 튜토리얼 열면 닫은 뒤엔 바로 걷기

    var now = findButtons();
    var same = now.length === list.length && now.every(function (el, i) { return el === list[i]; });
    if (!same) {
      list.forEach(function (el) { el.classList.remove('is-selected'); });
      list = now;
      canNone = isTalking(list);
      index = canNone ? -1 : 0;                                       // 대사 중엔 아무것도 선택 안 한 상태로 시작
      shownAt = performance.now();
    } else if (canNone && !isTalking(list)) {                         // 대화가 끝나서 나가기 버튼이 빛나기 시작하면
      canNone = false;
      index = 0;                                                      // 나가기 버튼 자동 선택
      shownAt = performance.now();
    }
    mark();
    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);

  window.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'name-input') return;            // 이름 입력 중엔 건드리지 않기
    if (document.querySelector('.thought-input.is-open')) return;    // 타이핑 중엔 건드리지 않기
    if (!document.getElementById('travel').hidden) return;          // 까만 화면 중엔 무시

    // 거리: 맵 맨 위에서 ↑ 한 번 더 누르면 위쪽 버튼(방법)으로
    if (onStreet() && !hudMode) {
        if (e.code === 'Space' && list.length) {                       // friend가 방법/나가기에 겹쳐 있으면 → 그 버튼 누르기
        e.preventDefault();
        e.stopImmediatePropagation();                                // 장소 들어가기 등 다른 스페이스바 동작은 막기
        if (!e.repeat) list[index].click();
        return;
      }
      return;                                                        // 그 외엔 원래대로 (걷기, 장소 들어가기)
    }

    // 거리 위쪽 버튼 고르는 중: ↓ = 다시 걷기, ↑ = 아무것도 안 함, ←→ = 방법 / 나가기
    if (onStreet() && hudMode) {
      if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.code === 'ArrowDown') hudMode = false;
        return;
      }
    }

    if (!list.length) return;                                        // 고를 버튼 없으면 원래대로

    // 방향키: 위·왼쪽 = 이전, 아래·오른쪽 = 다음 (끝에서 누르면 반대쪽 끝으로)
    var move = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.code];
    var slots = list.length + (canNone ? 1 : 0);                     // 고를 수 있는 칸 수 ('선택 안 함' 포함)
    if (move && slots > 1) {
      e.preventDefault();
      e.stopImmediatePropagation();
      var pos = index + (canNone ? 1 : 0);
      pos = (pos + move + slots) % slots;
      index = pos - (canNone ? 1 : 0);
      mark();                                                        // 표시 바로 옮기기
      return;
    }

    // 스페이스바: 선택된 버튼 누르기
    if (e.code !== 'Space') return;
    if (index === -1) return;                                        // 아무것도 선택 안 했으면 원래대로
    if (list[index].classList.contains('dialog')) return;            // 대화창이 선택돼 있으면 원래대로 (대사 넘기기)                               // 아무것도 선택 안 했으면 원래대로 (대사 넘기기)
    e.preventDefault();
    e.stopImmediatePropagation();                                    // 대사 넘기기 등 다른 스페이스바 동작은 막기
    if (e.repeat || performance.now() - shownAt < DELAY) return;
    var target = list[index];
    if (hudMode) hudMode = false;                                    // 위쪽 버튼 누르면 고르기 끝
    target.click();
    if (target.id === 'btn-play') {                                  // 플레이 누르면 바로 이름 입력할 수 있게
      setTimeout(function () { document.getElementById('name-input').focus(); }, 0);
    }
  }, true);
})();

// ── 대사 끝 화살표 (스페이스바 기다릴 때) ──
function addArrow(el) {
  if (el.querySelector('.wait-arrow')) return;   // 이미 있으면 또 안 붙이기
  var a = document.createElement('span');
  a.className = 'wait-arrow';
  el.appendChild(a);
}
// 스페이스바 누르면 화살표 지우기
window.addEventListener('keydown', function (e) {
  if (e.code !== 'Space' || e.repeat || !document.getElementById('screen-tutorial').hidden) return;
  if (document.querySelector('.thought-input.is-open')) return;   // 타이핑 중이면 세모 그대로 두기
  document.querySelectorAll('.wait-arrow').forEach(function (a) { a.remove(); });
}, true);

(function () {
  const world = document.querySelector('.world');
  const stage = document.querySelector('.stage');   // ← 이 줄 추가
  const friend = document.querySelector('.sprite--friend');
  const museum = document.querySelector('.sprite--museum');
  const cat = document.querySelector('.sprite--cat');
  const vacant = document.querySelector('.sprite--vacant');
  const mushroom = document.querySelector('.sprite--mushroom');
  const mountain = document.querySelector('.sprite--mountain');
  const subway = document.querySelector('.sprite--subway');
  const cat2 = document.querySelector('.sprite--cat2');

function checkNear() {
  let a = friend.getBoundingClientRect();
  // 걷는 중엔 그림에 빈 공간이 많아서, 실제 캐릭터 몸 부분만 쓰기
  if (friend.classList.contains('is-walking')) {
    a = {
      left:   a.left + a.width * 0.347,
      right:  a.left + a.width * 0.637,
      top:    a.top + a.height * 0.174,
      bottom: a.top + a.height * 0.854
    };
  }
  const pad = 0; // 0 = 닿기만 하면 반응, 숫자 키우면 멀리서도 반응, 마이너스면 더 겹쳐야 반응
  [museum, cat, vacant, mushroom, mountain, cat2].forEach(function (el) {
    const b = el.getBoundingClientRect();
    const overlap = a.right > b.left - pad && a.left < b.right + pad &&
                    a.bottom > b.top - pad && a.top < b.bottom + pad;
    el.classList.toggle('is-near', overlap && !(window.isLockedSprite && window.isLockedSprite(el)));   // 차례 아닌 곳은 반응 안 함
  });
}
  const keys = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false, Shift: false };
  const SPEED = 10;          // 초당 이동 거리 (배경 1장 폭의 30%)
  const RUN = 1.8;           // Shift 누를 때 속도 배율 (1.8배)
  const EDGE = 10;          // 화면 가장자리에서 이만큼(px) 가까워지면 화면이 따라감
  let x = 0;                 // 시작 위치 기준 이동량(px)
  let y = 0;
  let last = performance.now();

    // ── 걷기 애니메이션 설정 ──
  const WALK_SRC = 'images/walk_cycle.png';       // 걷기 스프라이트 시트
  const IDLE_SRC = friend.getAttribute('src');    // 멈췄을 때 이미지 (images/friend.png)
  const WALK_FRAMES = 8;                          // 시트 안 프레임 수
  const WALK_FPS = 9;                             // 1초에 넘길 프레임 수 (클수록 빨리 걸음)
  let walkFrame = 0;                              // 지금 보여주는 칸 번호
  let walkTimer = 0;
  let walking = false;                            // 지금 걷는 중인지
  let facing = 1;                                 // 1 = 오른쪽, -1 = 왼쪽

  // 시트를 미리 불러오고, 한 칸의 가로세로 비율을 CSS에 알려주기
  const walkSheet = new Image();
  walkSheet.onload = function () {
    const ratio = (walkSheet.naturalWidth / WALK_FRAMES) / walkSheet.naturalHeight;
    friend.style.setProperty('--walk-ratio', ratio);
  };
  walkSheet.src = WALK_SRC;

  window.addEventListener('keydown', function (e) {
    if (e.key in keys) {
      keys[e.key] = true;
      e.preventDefault();    // 방향키로 페이지가 스크롤되는 것 방지
    }
  });

  window.addEventListener('keyup', function (e) {
    if (e.key in keys) keys[e.key] = false;
  });

  window.addEventListener('blur', function () {
    for (const k in keys) keys[k] = false;
  });

  // 거리에 도착할 때 friend를 시작 위치(subway 앞)로 되돌리기
  window.resetFriend = function () {
    x = 0;
    y = 0;
    facing = 1;
    stage.scrollLeft = 0;
  };

  // 장소에 들어갈 때 위치 저장 → 나올 때 그대로 되돌리기
  let savedSpot = null;
  window.saveFriend = function () {
    savedSpot = { x: x, y: y, facing: facing, scroll: stage.scrollLeft };
  };
  window.restoreFriend = function () {
    if (!savedSpot) return;
    x = savedSpot.x;
    y = savedSpot.y;
    facing = savedSpot.facing;
    stage.scrollLeft = savedSpot.scroll;
    savedSpot = null;
  };

  // ── 앞뒤 순서: friend 발이 요소 밑동보다 위면 뒤로, 아래면 앞으로 ──
  const depthItems = Array.from(world.querySelectorAll('.sprite:not(.sprite--friend):not(.sprite--vacant)'));   // vacant(구멍)는 밟아도 되니까 빼기
  function updateDepth() {
    depthItems.forEach(function (el) {
      el.style.zIndex = Math.round(el.offsetTop + el.offsetHeight);        // 요소의 밑동 높이
    });
    let feet = friend.offsetTop + y + friend.offsetHeight;                // friend 발 높이
    if (friend.classList.contains('is-walking')) {
      feet = friend.offsetTop + y + friend.offsetHeight * 0.854;          // 걷는 그림은 아래 빈칸 빼기
    }
    friend.style.zIndex = Math.round(feet);
  }

  // ── 벽: friend 발이 요소 밑동 선을 위아래로 넘어가지 못하게 ──
  function feetBox(yy) {
    const w = friend.offsetWidth;
    const h = friend.offsetHeight;
    const walkingNow = friend.classList.contains('is-walking');
    return {
      left:  friend.offsetLeft + x + w * (walkingNow ? 0.40 : 0.25),   // 발 왼쪽 끝
      right: friend.offsetLeft + x + w * (walkingNow ? 0.60 : 0.75),   // 발 오른쪽 끝
      feet:  friend.offsetTop + yy + h * (walkingNow ? 0.854 : 1)      // 발바닥 높이
    };
  }
  function crossesBase(fromY, toY) {
    const a = feetBox(fromY);    // 움직이기 전 발
    const b = feetBox(toY);      // 움직인 후 발
    return depthItems.some(function (el) {
      const base = el.offsetTop + el.offsetHeight;                          // 요소 밑동
      const overlapX = b.right > el.offsetLeft && b.left < el.offsetLeft + el.offsetWidth;
      if (!overlapX) return false;                                          // 요소 옆이면 통과
      return (a.feet < base) !== (b.feet < base);                           // 밑동 선을 넘으면 막기
    });
  }

  function loop(now) {
    const dt = (now - last) / 1000;
    last = now;

    const u = world.offsetWidth / (4 * 100);   // 배경 1장 폭의 1% (px)  // 배경 1장 폭의 1% (px)
    const boost = keys.Shift ? RUN : 1;          // Shift 누르면 RUN배, 아니면 1배
    const step = SPEED * boost * u * dt;

    // 페이지·시작 화면·까만 화면이 떠 있으면 friend는 멈춰 있기
    const paused = document.querySelector('.scene:not([hidden]), .intro:not([hidden])') ||
                   !document.getElementById('travel').hidden;
    if (paused) {
      for (const k in keys) keys[k] = false;   // 눌린 방향키 전부 무시
    }
    const prevY = y;                           // 움직이기 전 위아래 위치 기억
    if (keys.ArrowLeft)  x -= step;
    if (keys.ArrowRight) x += step;
    if (keys.ArrowUp)    y -= step;
    if (keys.ArrowDown)  y += step;

    // 맵 밖으로 나가지 않도록 제한
    const minX = -friend.offsetLeft;
    const maxX = world.offsetWidth - friend.offsetLeft - friend.offsetWidth;
    const minY = -friend.offsetTop;
    const maxY = world.offsetHeight - friend.offsetTop - friend.offsetHeight;
    x = Math.min(Math.max(x, minX), maxX);
    y = Math.min(Math.max(y, minY), maxY);
    if (crossesBase(prevY, y)) y = prevY;      // 요소 밑동을 뚫고 지나가려 하면 위아래 이동 막기

        // ── 방향 정하기 ──
    if (keys.ArrowRight && !keys.ArrowLeft) facing = 1;
    if (keys.ArrowLeft && !keys.ArrowRight) facing = -1;

    // ── 걷는 중이면 프레임 넘기기, 멈추면 원래 이미지로 ──
    const moving = keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown;
    if (moving) {
      if (!walking) {                       // 막 걷기 시작했을 때 한 번만
        walking = true;
        walkFrame = 0;
        walkTimer = 0;
        friend.src = WALK_SRC;
        friend.classList.add('is-walking');
      }
      walkTimer += dt;
      if (walkTimer >= 1 / (WALK_FPS * boost)) {      // 정해진 시간마다 다음 칸 (Shift면 더 자주)
        walkTimer -= 1 / (WALK_FPS * boost);
        walkFrame = (walkFrame + 1) % WALK_FRAMES;
      }
      // 시트에서 walkFrame번째 칸만 보이게 위치 이동
      friend.style.objectPosition = (walkFrame / (WALK_FRAMES - 1) * 100) + '% 0';
    } else if (walking) {                   // 막 멈췄을 때 한 번만
      walking = false;
      friend.src = IDLE_SRC;
      friend.classList.remove('is-walking');
      friend.style.objectPosition = '';
    }

    friend.style.transform = 'translate(' + x + 'px, ' + y + 'px) scaleX(' + facing + ')';

checkNear();
updateDepth();   // friend 앞뒤 순서 정하기

    // 캐릭터가 화면 가장자리에 닿으면 그때부터 화면이 따라감
    const left = friend.offsetLeft + x;
    const right = left + friend.offsetWidth;
    if (left - stage.scrollLeft < EDGE) {
      stage.scrollLeft = left - EDGE;
    } else if (right - stage.scrollLeft > stage.clientWidth - EDGE) {
      stage.scrollLeft = right - stage.clientWidth + EDGE;
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();

// ── 장면 열기/닫기 (museum, cat, subway) ──
(function () {
  var museum = document.querySelector(".sprite--museum");
  var cat = document.querySelector(".sprite--cat");
  var subway = document.querySelector(".sprite--subway");
  var sceneMuseum = document.getElementById("scene-museum");
  var sceneCat = document.getElementById("scene-cat");
  var sceneSubway = document.getElementById("scene-subway");
  var vacant = document.querySelector(".sprite--vacant");
  var sceneVacant = document.getElementById("scene-vacant");
  var mushroom = document.querySelector(".sprite--mushroom");
  var sceneMushroom = document.getElementById("scene-mushroom");
  var mountain = document.querySelector(".sprite--mountain");
  var sceneMountain = document.getElementById("scene-mountain");
  var cat2 = document.querySelector(".sprite--cat2");
  var sceneCat2 = document.getElementById("scene-cat2");
  var opened = null; // 지금 열려 있는 새 화면
  // ── 진행 순서: museum → cat → mushroom → mountain → vacant → cat2 ──
  var ORDER = [
    { scene: 'scene-museum',   sprite: museum,   id: 'museum',   button: 'museum_button.png' },
    { scene: 'scene-cat',      sprite: cat,      id: 'cat',      button: 'cat_button.png' },
    { scene: 'scene-mushroom', sprite: mushroom, id: 'mushroom', button: 'mushroom_button.png' },
    { scene: 'scene-mountain', sprite: mountain, id: 'mountain', button: 'mountain_button.png' },    { scene: 'scene-vacant',   sprite: vacant,   id: 'vacant',   button: 'vacant_button.png' },
    { scene: 'scene-cat2',     sprite: cat2,     id: 'cat2',     button: 'cat_button.png' }
  ];
  var step = 0;   // 지금 차례인 곳 (0 = museum)

  function orderIndex(key, value) {
    for (var i = 0; i < ORDER.length; i++) if (ORDER[i][key] === value) return i;
    return -1;
  }

  // 들어갈 수 있는지: 순서에 없는 곳은 항상 OK / 순서에 있으면 끝낸 곳 + 지금 차례만 OK
  function canEnter(sceneId) {
    var i = orderIndex('scene', sceneId);
    return i === -1 || i === step;   // 지금 차례인 곳만 OK (끝낸 곳은 이번 판에선 다시 못 들어감)
  }

  // 아직 차례가 아닌 곳인지 (기본 화면에서 초록 빛 안 나게)
  window.isLockedSprite = function (el) {
    var i = orderIndex('sprite', el);
    return i !== -1 && i !== step;   // 차례 아닌 곳(아직 안 된 곳 + 이미 끝낸 곳)은 반응 안 함
  };

  // 지금 차례인 곳 대화를 끝내고 나오면: grey → button 이미지, 앞의 선은 검정
  function completeStep(sceneId) {
    var i = orderIndex('scene', sceneId);
    if (i !== step) return;                                   // 이미 끝낸 곳이면 그대로
    document.getElementById('route-' + ORDER[i].id).src = 'images/' + ORDER[i].button;
    var line = document.getElementById('line-' + ORDER[i].id);
    if (line) line.classList.add('is-done');                  // museum은 앞에 선이 없음
    step++;
  }

  function openScene(scene) {
    if (!canEnter(scene.id)) return;                     // 차례 아닌 곳은 못 들어감
    if (window.saveFriend) window.saveFriend();         // 들어가기 전 위치 저장
    scene.hidden = false;
    opened = scene;
  }

  // 대화가 있는 화면들: 대화 끝나기 전엔 나가기 잠금
  var TALK_SCENES = ['scene-museum', 'scene-cat', 'scene-cat2', 'scene-vacant', 'scene-mushroom', 'scene-mountain'];

  function canExit() {
    if (TALK_SCENES.indexOf(opened.id) === -1) return true;   // 대화 없는 화면은 바로 나갈 수 있음
    return opened.querySelector('.btn--exit').classList.contains('is-ready');
  }

  // 대화 끝나면 실행: 나가기 버튼에 흰 드롭섀도우 + 활성화
  window.unlockExit = function () {
    if (opened) opened.querySelector('.btn--exit').classList.add('is-ready');
  };

  function closeScene() {
    if (!opened) return;
    if (!document.getElementById('travel').hidden) return;          // 까만 화면 중엔 못 나감
    var exitBtn = opened.querySelector('.btn--exit');
    var talking = TALK_SCENES.indexOf(opened.id) !== -1 && !exitBtn.classList.contains('is-ready');   // 대화가 아직 안 끝났는지
    if (!talking) completeStep(opened.id);                          // 대화를 끝내고 나와야 진행 표시 바뀜
    opened.dataset.paused = talking ? 'yes' : '';                   // 대화 도중에 나가면 '멈춤' 표시 → 다시 들어오면 이어서
    exitBtn.classList.remove('is-ready');                           // 다음에 들어오면 다시 잠금
    opened.hidden = true;
    opened = null;
    if (window.restoreFriend) window.restoreFriend();   // 들어갔던 위치로 되돌리기
  }
  var exitButtons = document.querySelectorAll(".scene .btn--exit");
  exitButtons.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      closeScene();
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.code === "Escape") { closeScene(); return; }
    if (e.code !== "Space") return;
    if (opened) { e.preventDefault(); return; }
    if (museum && museum.classList.contains("is-near")) {
      e.preventDefault();
      openScene(sceneMuseum);
    } else if (cat && cat.classList.contains("is-near")) {
      e.preventDefault();
      openScene(sceneCat);
    } else if (vacant && vacant.classList.contains("is-near")) {
      e.preventDefault();
      openScene(sceneVacant);
    } else if (mushroom && mushroom.classList.contains("is-near")) {
      e.preventDefault();
      openScene(sceneMushroom);
    } else if (mountain && mountain.classList.contains("is-near")) {
      e.preventDefault();
      openScene(sceneMountain);  
    } else if (cat2 && cat2.classList.contains("is-near")) {
      e.preventDefault();
      openScene(sceneCat2);
    }
  });
})();

// ── 시작 화면 넘기기 (하얀 화면 → front → subway → 기본 화면) ──
(function () {
  var intro = document.getElementById('screen-intro');
  var front = document.getElementById('screen-front');
  var subwayIntro = document.getElementById('screen-subway-intro');
  var screens = [intro, front, subwayIntro];

    // 이름 입력칸: 영어(와 띄어쓰기)만 입력되게
  var nameInput = document.getElementById('name-input');
  nameInput.addEventListener('input', function (e) {
    if (e.isComposing) return;                                         // 한글 조합 중에는 건드리지 않기
    var clean = nameInput.value.replace(/[^A-Za-z가-힣ㄱ-ㅎㅏ-ㅣ ]/g, '');
    if (clean !== nameInput.value) nameInput.value = clean;            // 지울 글자가 있을 때만 바꾸기
  });

  // target 화면만 보이고 나머지는 숨김 (null이면 전부 숨김 → 기본 화면)
  function show(target) {
    screens.forEach(function (s) { s.hidden = (s !== target); });
  }

  // 까만 화면: 첫 문구 → 3초 뒤 두 번째 문구 → 잠깐 뒤 부드럽게 사라짐
  var travel = document.getElementById('travel');
  var travelText = document.getElementById('travel-text');
  var TEXT_GAP = 3000;   // 첫 문구 → 두 번째 문구까지 (ms)
  var STAY = 2000;       // 두 번째 문구가 떠 있는 시간 (ms)
  var FADE = 1000;       // 사라지는 데 걸리는 시간 (CSS transition과 같게)

  function travelTo(firstText, secondText, next) {
    travel.classList.remove('is-fading');
    travel.hidden = false;
    travelText.textContent = firstText;
    setTimeout(function () {
      travelText.textContent = secondText;
      setTimeout(function () {
        if (next) next();                  // 까만 화면 뒤에서 다음 화면으로 바꿔두고
        travel.classList.add('is-fading'); // 까만 화면을 서서히 투명하게
        setTimeout(function () {
          travel.hidden = true;
          travel.classList.remove('is-fading');
        }, FADE);
      }, STAY);
    }, TEXT_GAP);
  }

    // 플레이 버튼 → 이름 입력 화면
  document.getElementById('btn-play').addEventListener('click', function () {
    show(front);
  });

  // 끝내기 버튼 → 지금 이 탭만 닫기
  document.getElementById('btn-quit').addEventListener('click', function () {
    window.close();                                  // 이 탭만 닫음 (다른 크롬 탭은 그대로)
    setTimeout(function () {                         // 크롬이 닫기를 막았을 때 대비
      if (!window.closed) location.replace('about:blank');   // 빈 화면으로 바꿔서 게임 종료
    }, 200);
  });

    // 이름 입력 후 엔터 → 이름 저장 후 지하철 화면
  window.addEventListener('keydown', function (e) {
    if (e.target !== nameInput || e.key !== 'Enter') return;
    var name = nameInput.value.trim();
    if (!name) return;                           // 이름이 비어 있으면 안 넘어감
    window.playerName = name;                    // 게임 내내 쓸 이름 저장
    show(subwayIntro);
    travelTo('집에서 나가는 중...', '지하철에 도착했다!');
  }, true);

  // 오른쪽 street 버튼 → 기본 화면
  document.getElementById('btn-to-street').addEventListener('click', function (e) {
    e.preventDefault();
    if (this.classList.contains('is-locked')) return;   // 대화 끝나기 전엔 안 눌림
    travelTo('반추역으로 가는 중...', '어지러운 반추역에 도착했습니다!', function () {
      show(null);
      if (window.resetFriend) window.resetFriend();   // friend를 subway 앞으로
    });
  });

    // 기본 화면 오른쪽 위 나가기 버튼 → 첫 화면으로
  document.querySelector('.hud .btn--exit').addEventListener('click', function (e) {
    e.preventDefault();                                  // 주소창 #exit 안 바뀌게
    show(intro);                                         // 첫 화면만 보이게
  });

  // 왼쪽 subway 버튼: 아직 기능 없음 (주소창 #이 바뀌지 않게만)
  document.getElementById('btn-subway-label').addEventListener('click', function (e) {
    e.preventDefault();
  });

  // 시작 화면이 떠 있는 동안엔 뒤에 있는 기본 화면이 키보드에 반응하지 않게 막기
  window.addEventListener('keydown', function (e) {
    var anyOpen = screens.some(function (s) { return !s.hidden; });
    if (anyOpen && !(e.code === 'Space' && !subwayIntro.hidden) && document.getElementById('screen-tutorial').hidden) e.stopImmediatePropagation();   // 지하철 화면 스페이스바는 boy 대화로 보내기 (튜토리얼 중엔 튜토리얼로)
  }, true);
})();

// ── vacant 화면: 까만 화면 → 강아지 대화 → 있어 / 없어 ──
(function () {
  var scene = document.getElementById('scene-vacant');
  var dog = document.getElementById('vacant-dog');
  var bigdog = document.getElementById('vacant-bigdog');
  var gift = document.getElementById('vacant-gift');
  var dim = document.getElementById('vacant-dim');
  var dialog = document.getElementById('vacant-dialog');
  var textEl = document.getElementById('vacant-text');
  var portrait = document.getElementById('vacant-portrait');
  var choices = document.getElementById('vacant-choices');
  var btnYes = document.getElementById('vacant-yes');
  var btnNo = document.getElementById('vacant-no');
  var cat2 = document.querySelector('.sprite--cat2');
  var travel = document.getElementById('travel');
  var travelText = document.getElementById('travel-text');

  var TYPE_SPEED = 70;   // 글자 하나 찍히는 간격 (ms)
  var AUTO = 800;        // '>' 문장: 다 찍힌 뒤 다음 문장까지 (ms)
  var BLACK = 3000;      // 까만 화면이 떠 있는 시간 (ms)
  var FADE = 1000;       // 까만 화면이 사라지는 시간 (CSS transition과 같게)

  var typingTimer = null, autoTimer = null, blackTimer = null, fadeTimer = null;
  var queue = [];
  var onDone = null;
  var waitSpace = false;
  var canClick = false;
  var blackOn = false;

  // 이름 뒤에 '이' / '가' 붙이기 (받침 있으면 '이')
  function iga(name) {
    var c = name.charCodeAt(name.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 ? '이' : '가';
    return /[aeiouy]$/i.test(name) ? '가' : '이';
  }

  // ── 대사 내용 ──
  // go: 'auto' = > (자동으로 다음), 'space' = 스페이스바 눌러야 다음, 'end' = 바로 다음으로
  // me: true = 내 대사 (friend 아이콘)
  // img: 이 대사에서 큰 강아지 그림 바뀜 / gift: 선물 상자 등장('show') · 사라짐('hide')
  var START = [
    { t: '이런 텅 빈 곳에 강아지라니.', go: 'auto', me: true },
    { t: '너, 누가 버리고 간 거니?', go: 'end', me: true }
  ];

  function talkLines() {
    var name = window.playerName || '';
    return [
      { t: '●◆◇◈◉◌▲△◎◑◅▻▼▽◁...', go: 'space', img: 'bigdog_hmm' },
      { t: '◈◉◇▲●◌◎△◑▼◅◆▻...', go: 'space' },
      { t: '▽◁◎◑●◆◈◇▲◌△◉▼...', go: 'space' },
      { t: '응? 뭐라고 하는거지...', go: 'auto', me: true },
      { t: '평범한 강아지가 아닌가.', go: 'space', me: true },
      { t: '아, 이제 됐다.', go: 'auto', img: 'bigdog_happy' },
      { t: '너 ' + name + iga(name) + ' 맞지?', go: 'auto' },
      { t: '고양이가 알려줬어.', go: 'auto' },
      { t: '나 너랑 갈 데가 있는데...', go: 'auto', img: 'bigdog_hmm' },
      { t: '시간 좀 있어?', go: 'space' }
    ];
  }

  var YES = [
    { t: '그래? 좋다. 이쪽으로...◇◈◉◌▲△◎◑...', go: 'space', img: 'bigdog_happy' },
    { t: '◎◑◆●◇▲◈△◌▼◉...', go: 'space' },
    { t: '◁▽◅▻◈◇●◆◎◑△▲...', go: 'space' },
    { t: '어? 뭐라고? 다시 얘기해줘.', go: 'space', me: true },
    { t: '이쪽에서 ◇◈◉◌▲△◎◑▲△◎▼▽◁...', go: 'auto' },
    { t: '도저히 통역이 안되네. 중요한 말인데...', go: 'auto', img: 'bigdog_hmm' },
    { t: '어쩔 수 없지. 다음에 다시 와. 통역기를 고쳐볼 테니까...', go: 'space' },
    { t: '알겠어. 그럼 가볼게.', go: 'space', me: true },
    { t: '잠깐만!', go: 'auto' },
    { t: '고양이가 전해준 것만 가져가.', go: 'space', img: 'bigdog_happy' },
    { t: '고마워. 이제 간다!', go: 'end', me: true }
  ];

  var NO = [
    { t: '아... 그럼 어쩔 수 없지.', go: 'auto', fill: 'start' },
    { t: '그래도 좋은 하루 보내.', go: 'auto' },
    { t: '고양이가 전해주라고 한 게 있어서 그것만 줄게.', go: 'auto' },
    { t: '아까 쓰다듬어준 게 고마웠다고 하더라고.', go: 'auto' },
    { t: '자.', go: 'space', gift: 'show' },
    { t: '고...마..워. 고마워 라고 써있네.', go: 'space', me: true, fill: 'end' },
    { t: '그럼 잘 가!', go: 'space', gift: 'hide' },
    { t: '안녕.', go: 'end', me: true }
  ];

  // 타자기 효과
  function typeText(text, done) {
    clearInterval(typingTimer);
    textEl.textContent = '';
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, TYPE_SPEED);
  }

  // 문장 묶음 재생
  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    if (line.img) { bigdog.src = 'images/' + line.img + '.png'; bigdog.hidden = false; }   // 큰 강아지 등장/표정 바꾸기
    if (line.gift === 'show') { gift.hidden = false; bigdog.hidden = true; }    // 편지 등장 + 큰 강아지 숨김
    if (line.gift === 'hide') { gift.hidden = true; bigdog.hidden = false; }    // 편지 사라짐 + 큰 강아지 다시 등장
    if (line.fill === 'start' && window.startEndFill) window.startEndFill();               // 100% 채우기 시작
    if (line.fill === 'end' && window.finishEndFill) window.finishEndFill(5000, window.gameOver);   // 100% 완성 → 5초 뒤 끝
    portrait.src = line.me ? 'images/friend_icon.png' : 'images/dog_icon.png';   // 내 대사면 friend 아이콘
    typeText(line.t, function () {
      if (line.go === 'auto') autoTimer = setTimeout(next, AUTO);
      else if (line.go === 'space') { waitSpace = true; addArrow(textEl); }
      else next();
    });
  }

  // 화면 들어오면: 까만 화면 → 부드럽게 사라지고 → 내 대사 → dog 빛남 + 클릭 가능
  function startScene() {
    blackOn = true;
    travel.classList.remove('is-fading');
    travel.hidden = false;
    travelText.textContent = '빨려 들어가는 중...';
    blackTimer = setTimeout(function () {
      travel.classList.add('is-fading');
      fadeTimer = setTimeout(function () {
        travel.hidden = true;
        travel.classList.remove('is-fading');
        blackOn = false;
        dialog.hidden = false;
        play(START, function () {
          dog.classList.add('is-glow');
          canClick = true;
        });
      }, FADE);
    }, BLACK);
  }

  // dog 클릭 → 큰 강아지 + 외계어 대화 → 어두워지고 선택지
  dog.addEventListener('click', function () {
    if (!canClick) return;
    canClick = false;
    dog.classList.remove('is-glow');
    play(talkLines(), function () {
      dim.classList.add('is-on');
      choices.hidden = false;
    });
  });

  // 있어! → 오른쪽 고양이(cat2)가 맵에 생김
  btnYes.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    cat2.hidden = false;
    document.getElementById('line-cat2').hidden = false;    // 진행 표시에 선 나타나기
    document.getElementById('route-cat2').hidden = false;   // 진행 표시에 cat2 grey 나타나기
    play(YES, window.unlockExit);
  });

  // 없어, 미안. → cat2는 안 생김
  btnNo.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(NO, window.unlockExit);
  });

  // 스페이스바 → 다음 대사
  document.addEventListener('keydown', function (e) {
    if (scene.hidden || e.code !== 'Space' || e.repeat) return;
    e.preventDefault();
    if (!waitSpace) return;
    waitSpace = false;
    next();
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(autoTimer);
    clearTimeout(blackTimer);
    clearTimeout(fadeTimer);
    if (blackOn) {
      travel.hidden = true;
      travel.classList.remove('is-fading');
      blackOn = false;
    }
    queue = [];
    onDone = null;
    waitSpace = false;
    canClick = false;
    dog.classList.remove('is-glow');
    bigdog.hidden = true;
    gift.hidden = true;
    dialog.hidden = true;
    portrait.src = 'images/friend_icon.png';   // 아이콘 처음으로
    choices.hidden = true;
    dim.classList.remove('is-on');
    textEl.textContent = '';
  }

  // ── 나가기 / 다시 들어오기 ──
  // 대화 도중에 나가면 그 자리에서 멈춰두고, 다시 들어오면 나가기 직전 대사부터 이어서
  // 대화를 다 끝내고 나갔으면 다음에 들어올 때 처음부터
  var current = null;     // 지금 나오고 있는 대사
  var entered = false;    // 이 화면 대화가 시작됐는지
  var origNext = next;
  next = function () { current = queue[0] || null; origNext(); };   // 대사가 넘어갈 때마다 지금 대사 기억

  new MutationObserver(function () {
    if (scene.hidden) {                                   // 나갈 때
      if (entered && scene.dataset.paused === 'yes') {    // 대화 도중이면: 멈추기만
        clearInterval(typingTimer);
        clearTimeout(autoTimer);
        waitSpace = false;
      } else {                                            // 대화 끝났으면: 처음 상태로
        reset();
        entered = false;
      }
      return;
    }
    if (entered) {                                        // 다시 들어올 때: 나가기 직전 대사부터
      if (current) { queue.unshift(current); next(); }
    } else {                                              // 처음 들어올 때
      reset();
      entered = true;
      startScene();
    }
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
})();

// ── mushroom 화면: 까만 화면 → 사장님 대화 → 메뉴 고르기 ──
(function () {
  var scene = document.getElementById('scene-mushroom');
  var woman = document.getElementById('mushroom-woman');
  var bigwoman = document.getElementById('mushroom-bigwoman');
  var menu = document.getElementById('mushroom-menu');
  var picks = document.getElementById('mushroom-picks');
  var bonus = document.getElementById('mushroom-bonus');
  var textEl = document.getElementById('mushroom-text');
  var btnKal = document.getElementById('pick-kalguksu');
  var btnShabu = document.getElementById('pick-shabu');
  var btnJorim = document.getElementById('pick-jorim');
  var travel = document.getElementById('travel');
  var travelText = document.getElementById('travel-text');

  var TYPE_SPEED = 70;   // 글자 하나 찍히는 간격 (ms)
  var AUTO = 800;        // '>' 문장: 다 찍힌 뒤 다음 문장까지 (ms)
  var BLACK = 3000;      // 까만 화면이 떠 있는 시간 (ms)
  var FADE = 1000;       // 까만 화면이 사라지는 시간 (CSS transition과 같게)

  var typingTimer = null, autoTimer = null, blackTimer = null, fadeTimer = null;
  var queue = [];
  var onDone = null;
  var waitSpace = false;
  var canClick = false;
  var blackOn = false;

  // ── 대사 내용 ──
  // t: 대사 / run: 대사 대신 할 일 (이미지 등장 등)
  // go: 'auto' = >, 'space' = 스페이스바, 'end' = 바로 다음으로
  var START = [
    { t: '저기… 사장님…', go: 'auto', me: true},
    { t: '앗. 안녕하세요.', go: 'end', me: true }
  ];

  var TALK = [
    { t: '안녕하세요! 도와드릴까요?', go: 'space', img: 'bigwoman_hand' },
    { t: '여기… 버섯 요리 전문점 아닌가요?', go: 'space', me: true },
    { t: '아… 네. 맞아요. 버섯 요리 좋죠…', go: 'space', img: 'bigwoman_hmm' },
      { t: '이상하네…', go: 'space', me: true },
    { t: '우리 집 메뉴를 볼래요?', go: 'auto', img: 'bigwoman_hand' },
    { run: function () { menu.hidden = false; picks.hidden = false; picks.classList.add('is-locked'); }, go: 'auto' },   // 메뉴판 + 선택지 등장 (아직 못 누름)
    { t: '뭘 고르겠어요?', go: 'end' }
  ];

  var KALGUKSU = [
    { t: '어머! 버섯 칼국수는 오늘의 요리라서 50% 할인된 가격에 드실 수 있어요!', go: 'auto', img: 'bigwoman_happy' },
    { t: '너무 좋은 선택이에요.', go: 'auto' },
    { t: '사람도 없는데 4인석에 앉아요~', go: 'space' },
    { t: '앗. 감사합니다!', go: 'auto', me: true },
    { t: '오늘은 참 운이 좋다.', go: 'end', me: true }
  ];

  var SHABU = [
    { t: '앗! 버섯 샤브샤브는 가장 인기 많은 메뉴예요.', go: 'auto', img: 'bigwoman_happy' },
    { t: '오늘 첫 손님이시니까 버섯을 두 배로 드릴게요.', go: 'end' },
    { run: function () { bonus.hidden = false; }, go: 'space' },  // 버섯 두 배 뽀잉
    { t: '헉. 정말 양이 많다… 다 먹을 수 있겠지?', go: 'end', me: true }
  ];

  function jorimLines() {
    var name = window.playerName || '';
    return [
      { t: '버섯 조림을 고르시다니…', go: 'auto', img: 'bigwoman_happy' },
      { t: '정말 감사해요!', go: 'auto' },
      { t: '이 녀석은 인기가 없어서 메뉴에서 빼야하나 고민했거든요.', go: 'auto', img: 'bigwoman_hmm' },
      { t: name + '씨가 찾아와주셔서 너무 기뻐요. 서비스로 버섯 된장국을 같이 드릴게요!', go: 'space', img: 'bigwoman_happy' },
      { t: '내 이름은 어떻게 아셨지… 뭐, 아무래도 좋아. 서비스니까 기분 좋다!', go: 'end', me: true }
    ];
  }

  // 타자기 효과
  function typeText(text, done) {
    clearInterval(typingTimer);
    textEl.textContent = '';
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, TYPE_SPEED);
  }

  // 문장 묶음 재생
  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    if (line.img) bigwoman.src = 'images/' + line.img + '.png';   // bigwoman 표정 바꾸기
    document.getElementById('mushroom-dialog').hidden = false;   // 대사 시작하면 대사창 보이기
    document.getElementById('mushroom-portrait').src = line.me ? 'images/friend_icon.png' : 'images/woman_icon.png';   // 내 대사면 friend, 아니면 woman
    if (line.run) { line.run(); after(line); return; }
    typeText(line.t, function () { after(line); });
  }

  function after(line) {
    if (line.go === 'auto') autoTimer = setTimeout(next, AUTO);
    else if (line.go === 'space') { waitSpace = true; addArrow(textEl); }
    else next();
  }

  // 화면 들어오면: 까만 화면 → 부드럽게 사라지고 → 대사 → woman 빛남 + 클릭 가능
  function startScene() {
    blackOn = true;
    travel.classList.remove('is-fading');
    travel.hidden = false;
    travelText.textContent = '들어가는 중…';
    blackTimer = setTimeout(function () {
      travel.classList.add('is-fading');
      fadeTimer = setTimeout(function () {
        travel.hidden = true;
        travel.classList.remove('is-fading');
        blackOn = false;
        play(START, function () {
          woman.classList.add('is-glow');
          canClick = true;
        });
      }, FADE);
    }, BLACK);
  }

  // woman 클릭 → bigwoman 등장 + 대화 → 메뉴판 → 선택지
  woman.addEventListener('click', function () {
    if (!canClick) return;
    canClick = false;
    woman.classList.remove('is-glow');
    bigwoman.hidden = false;
    play(TALK, function () { picks.hidden = false; picks.classList.remove('is-locked'); });   // '뭘 고르겠어요?' 끝나면 선택 가능
  });

  // 메뉴 고르면 메뉴판 닫고 대사
  function choose(lines) {
    picks.hidden = true; waitSpace = false; clearTimeout(autoTimer);   // 선택하면 진행 중이던 대사 멈춤
    menu.hidden = true;
    play(lines, window.unlockExit);
  }
  btnKal.addEventListener('click', function () { choose(KALGUKSU); });
  btnShabu.addEventListener('click', function () { choose(SHABU); });
  btnJorim.addEventListener('click', function () { choose(jorimLines()); });
  
  // 스페이스바 → 다음
  document.addEventListener('keydown', function (e) {
    if (scene.hidden || e.code !== 'Space' || e.repeat) return;
    e.preventDefault();
    if (!waitSpace) return;
    waitSpace = false;
    next();
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(autoTimer);
    clearTimeout(blackTimer);
    clearTimeout(fadeTimer);
    if (blackOn) {
      travel.hidden = true;
      travel.classList.remove('is-fading');
      blackOn = false;
    }
    queue = [];
    onDone = null;
    waitSpace = false;
    canClick = false;
    woman.classList.remove('is-glow');
    bigwoman.hidden = true;
    menu.hidden = true;
    picks.hidden = true;
    bonus.hidden = true;
    textEl.textContent = '';
    document.getElementById('mushroom-dialog').hidden = true;                      // 대사창 숨기기
    document.getElementById('mushroom-portrait').src = 'images/friend_icon.png';   // 아이콘 처음으로
  }

  // ── 나가기 / 다시 들어오기 ──
  // 대화 도중에 나가면 그 자리에서 멈춰두고, 다시 들어오면 나가기 직전 대사부터 이어서
  // 대화를 다 끝내고 나갔으면 다음에 들어올 때 처음부터
  var current = null;     // 지금 나오고 있는 대사
  var entered = false;    // 이 화면 대화가 시작됐는지
  var origNext = next;
  next = function () { current = queue[0] || null; origNext(); };   // 대사가 넘어갈 때마다 지금 대사 기억

  new MutationObserver(function () {
    if (scene.hidden) {                                   // 나갈 때
      if (entered && scene.dataset.paused === 'yes') {    // 대화 도중이면: 멈추기만
        clearInterval(typingTimer);
        clearTimeout(autoTimer);
        waitSpace = false;
      } else {                                            // 대화 끝났으면: 처음 상태로
        reset();
        entered = false;
      }
      return;
    }
    if (entered) {                                        // 다시 들어올 때: 나가기 직전 대사부터
      if (current) { queue.unshift(current); next(); }
    } else {                                              // 처음 들어올 때
      reset();
      entered = true;
      startScene();
    }
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
})();

// ── 초반 subway 화면: boy 대화 ──
(function () {
  var boy = document.getElementById('intro-boy');
  var bigboy = document.getElementById('intro-bigboy');
  var dim = document.getElementById('intro-dim');
  var dialog = document.getElementById('intro-dialog');
  var textEl = document.getElementById('intro-text');
  var choices = document.getElementById('intro-choices');
  var btnYes = document.getElementById('intro-yes');
  var btnNo = document.getElementById('intro-no');

  var TYPE_SPEED = 70;      // 글자 하나 찍히는 간격 (ms)
  var WAIT = 1000;          // 문장 다 찍힌 뒤 어두워지기까지 (ms)
  var typingTimer = null;
  var waitTimer = null;
  var started = false;
  var waiting = false;      // 스페이스바를 기다리는 중인지

  // 거리 버튼 잠그기 / 풀기
  var toStreet = document.getElementById('btn-to-street');
  function lockStreet() {
    toStreet.classList.add('is-locked');      // 못 누름
    toStreet.classList.remove('is-ready');    // 그림자 없음
  }
  function unlockStreet() {
    toStreet.classList.remove('is-locked');   // 누를 수 있음
    toStreet.classList.add('is-ready');       // 초록 그림자
  }
  lockStreet();                               // 처음엔 잠가두기

  // 타자기 효과
  function typeText(text, done) {
    clearInterval(typingTimer);
    textEl.textContent = '';
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, TYPE_SPEED);
  }

  // ── 대사 내용 ──
  // go: 'auto' = > (자동으로 다음), 'space' = 스페이스바 눌러야 다음, 'end' = 묶음 끝
  // bigboy: true = 이 대사에서 bigboy 등장
  var AUTO = 800;           // '>' 문장: 다 찍힌 뒤 다음 문장까지 (ms)

  function startLines() {
    var name = window.playerName || '';

    // 이 브라우저에서 처음 하는 건지 확인 (한 번 보면 브라우저에 기록이 남음)
    var visited = false;
    try { visited = localStorage.getItem('subwayVisited') === 'yes'; } catch (e) {}
    try { localStorage.setItem('subwayVisited', 'yes'); } catch (e) {}

    // 첫 번째 try
    if (!visited) {
      return [
        { t: '안녕하세요. 아침인데 기분이 좋아보이세요!', go: 'auto' },
        { t: '여기 앉으실래요?', go: 'space' }
      ];
    }

    // 두 번째 try부터 (기존 대사)
    return [
      { t: name + '님! 안녕하세요. 또 만났네요.', go: 'auto' },
      { t: '여기 앉으실래요?', go: 'space' }
    ];
  }

  var SIT = [
    { t: '헤헤. 가장 끝 자리를 양보할게요.', go: 'space', bigboy: true },
    { t: '앗. 고맙습니다.', go: 'auto', me: true },
    { t: '오늘은 정말 운이 좋은걸...', go: 'auto', me: true },
    { t: '하루가 이대로만 흘러갔으면 좋겠어.', go: 'space', me: true },
    { t: '그럼 오늘도 좋은 하루 보내세요!', go: 'end' }
  ];

  var REFUSE = [
    { t: '앗. 머쓱하네요.', go: 'space', bigboy: true },
    { t: '왜인지 자리가 많네. 근데 오늘은 기운이 넘쳐서 앉지 않아도 될 것 같다...', go: 'auto', me: true },
    { t: '그래서 그런지 오늘 계획한 일을 다 할 수 있을 것 같아!', go: 'space', me: true },
    { t: '전 여기서 내려요. 오늘도 좋은 하루 보내세요!', go: 'end' }
  ];

  var queue = [];           // 앞으로 나올 문장들
  var onDone = null;        // 문장 묶음이 다 끝나면 할 일

  // 문장 묶음 재생
  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    if (line.bigboy) bigboy.hidden = false;          // 이 대사에서 bigboy 등장
    document.getElementById('intro-portrait').src = line.me ? 'images/friend_icon.png' : 'images/boy_icon.png';   // 내 대사면 friend 아이콘
    typeText(line.t, function () {
      if (line.go === 'auto') waitTimer = setTimeout(next, AUTO);
      else if (line.go === 'space') { waiting = true; addArrow(textEl); }
      else next();
    });
  }

  // boy 클릭 → 대사창 등장 → 대사 → 스페이스바 → 어두워지고 선택지
  boy.addEventListener('click', function (e) {
    if (e.isTrusted) return;                  // 마우스 클릭은 무시 (스페이스바로만 대화 시작)
    if (started) return;
    started = true;
    boy.classList.add('is-clicked');          // 클릭 후엔 드롭섀도우 끄기
    dialog.hidden = false;
    play(startLines(), function () {
      dim.classList.add('is-on');
      choices.hidden = false;
    });
  });

  // 앉는다
  btnYes.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(SIT, unlockStreet);                 // 대사 다 끝나면 거리 버튼 풀기
  });

  // 거절한다
  btnNo.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(REFUSE, unlockStreet);              // 대사 다 끝나면 거리 버튼 풀기
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(waitTimer);
    started = false;
    waiting = false;
    bigboy.hidden = true;
    boy.classList.remove('is-big');
    boy.classList.remove('is-clicked');       // 처음 상태로 돌아가면 다시 빛나게
    dialog.hidden = true;
    document.getElementById('intro-portrait').src = 'images/friend_icon.png';   // 아이콘 처음으로
    choices.hidden = true;
    dim.classList.remove('is-on');
    textEl.textContent = '';
    lockStreet();                  // 거리 버튼 다시 잠그기
  }

  // 이 화면을 떠나면(street 버튼) 자동으로 초기화
  var screenSubway = document.getElementById('screen-subway-intro');
  var introWatcher = new MutationObserver(function () {
    if (screenSubway.hidden) reset();
  });
  introWatcher.observe(screenSubway, { attributes: true, attributeFilter: ['hidden'] });

  // 스페이스바 → 다음으로 (선택지 등장)
  window.addEventListener('keydown', function (e) {
    if (screenSubway.hidden || e.code !== 'Space' || !document.getElementById('screen-tutorial').hidden) return;
    e.preventDefault();
    e.stopImmediatePropagation();                              // 뒤에 있는 기본 화면은 반응 안 하게
    if (!document.getElementById('travel').hidden) return;     // 까만 화면 중에는 무시
    if (e.repeat || !waiting) return;
    waiting = false;
    next();                                                    // 다음 대사로
  }, true);
})();

// ── mountain 화면: 사람 시점처럼 둘러보기 ──
(function () {
  var scene = document.getElementById('scene-mountain');
  var img = document.getElementById('mountain-bg');
  var canvas = document.getElementById('mountain-view');
  var ctx = canvas.getContext('2d');

  var ZOOM = 1.15;        // 그림이 화면 높이의 몇 배로 보일지 (클수록 가까이)
  var PITCH = 0.06;       // 위아래로 고개 드는 정도
  var LOOK = 150;         // 둘러볼 수 있는 전체 범위 (도)

  var yaw = Math.PI;      // 바라보는 방향 (그림 가운데 = 원래 그림에서 시작)
  var pitch = 0;          // 지금 고개 든 정도
  var mx = 0, my = 0;     // 커서 위치 (-1 ~ 1, 가운데가 0)

  // 캔버스를 화면 크기에 맞추기
  function resize() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }
  window.addEventListener('resize', resize);
  resize();

  scene.addEventListener('mousemove', function (e) {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // 원통 안에서 바라본 모습 그리기: 화면을 가는 세로줄로 나눠, 줄마다 보는 각도의 그림을 가져옴
  function draw() {
    var W = canvas.width, H = canvas.height;
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var s = H * ZOOM / ih;                  // 그림 → 화면 배율
    var fs = (iw / (2 * Math.PI)) * s;      // 원통 반지름 (화면 픽셀)
    var half = Math.atan((W / 2) / fs);     // 화면 반쪽이 보는 각도

    // 그림 양 끝 이음새가 안 보이게 돌아가는 범위 제한
        var limit = Math.max(0, (LOOK * Math.PI / 180) / 2 - half);
    yaw = Math.PI + mx * limit;     // 커서 가로 위치 = 바라보는 방향

    ctx.clearRect(0, 0, W, H);
    var step = Math.max(1, Math.round((window.devicePixelRatio || 1) * 2));
    for (var x = 0; x < W; x += step) {
      var a = Math.atan((x + step / 2 - W / 2) / fs);   // 이 세로줄이 보는 각도
      var u = (yaw + a) / (2 * Math.PI) * iw;           // 그림에서 가져올 가로 위치
      var srcW = Math.max(1, step * Math.cos(a) * Math.cos(a) / s);
      var sx = Math.max(0, Math.min(iw - srcW, u - srcW / 2));
      var k = 1 / Math.cos(a);                          // 가장자리일수록 길게 = 원근감
      var h = ih * s * k;
      var top = H / 2 - h / 2 + pitch * H * k;
      ctx.drawImage(img, sx, 0, srcW, ih, x, top, step, h);
    }
  }

    function tick() {
    if (!scene.hidden && img.complete && img.naturalWidth) {
      pitch = -my * PITCH;          // 커서 세로 위치 = 고개 들고 숙이기
      draw();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/// ── cat 화면: 첫 번째 고양이 대화 ──
(function () {
  var scene = document.getElementById('scene-cat');
  var bigcat = document.getElementById('cat-big');
  var textEl = document.getElementById('cat-text');
  var portrait = document.getElementById('cat-portrait');
  var dim = document.getElementById('cat-dim');
  var choices = document.getElementById('cat-choices');
  var btnPet = document.getElementById('cat-pet');
  var btnNoPet = document.getElementById('cat-nopet');

  var TYPE_SPEED = 70;      // 글자 하나 찍히는 간격 (ms)
  var AUTO = 800;           // '>' 문장: 다 찍힌 뒤 다음 문장까지 (ms)
  var typingTimer = null;
  var waitTimer = null;
  var waiting = false;      // 스페이스바를 기다리는 중인지
  var openedAt = 0;         // 화면이 열린 시각

  // ── 대사 내용 ──
  // go: 'auto' = > (자동으로 다음), 'space' = 스페이스바 눌러야 다음, 'end' = 끝
  // me: true = 내 대사 (friend 아이콘)
  // img: 이 대사에서 큰 고양이 그림이 바뀜
  var START = [
    { t: '야옹.', go: 'space' },
    { t: '고양이다! 귀여워...', go: 'space', me: true },
    { t: '뭘 봐?', go: 'auto', img: 'bigcat_hmm' },
    { t: '쓰다듬지 않으려면 저리 가.', go: 'space' }
  ];

  var PET = [
    { t: '야옹 야옹 야옹 야옹 야옹 야옹 야옹 야옹', go: 'auto', img: 'bigcat_happy' },
    { t: '기분이다. 그루밍해줄게.', go: 'space' },
    { t: '앗. 축축해...', go: 'space', me: true },
    { t: '이제 됐어. 가도 좋아.', go: 'end', img: 'bigcat_come' }
  ];

  var NO_PET = [
    { t: '쓰다듬어! 빨리 쓰다듬어!', go: 'space', img: 'bigcat_angry' },
    { t: '이런, 화가 났네. 조금만 쓰다듬자.', go: 'space', me: true },
    { t: '야옹 야옹 야옹 야옹', go: 'space', img: 'bigcat_happy' },
    { t: '휴...', go: 'space', me: true },
    { t: '됐어. 이제 가.', go: 'end', img: 'bigcat_hmm' }
  ];

  // 타자기 효과
  function typeText(text, done) {
    clearInterval(typingTimer);
    textEl.textContent = '';
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, TYPE_SPEED);
  }

  var queue = [];           // 앞으로 나올 문장들
  var onDone = null;        // 문장 묶음이 다 끝나면 할 일

  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    if (line.img) {                                   // 큰 고양이 그림 바꾸기
      bigcat.src = 'images/' + line.img + '.png';
      bigcat.hidden = false;
    }
    document.getElementById('cat-dialog').hidden = false;   // 대사 시작하면 대사창 보이기
    portrait.src = line.me ? 'images/friend_icon.png' : 'images/cat_icon.png';   // 내 대사면 friend 아이콘
    typeText(line.t, function () {
      if (line.go === 'auto') waitTimer = setTimeout(next, AUTO);
      else if (line.go === 'space') { waiting = true; addArrow(textEl); }
      else next();
    });
  }

  // 쓰다듬는다
  btnPet.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(PET, window.unlockExit);
  });

  // 쓰다듬지 않는다
  btnNoPet.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(NO_PET, window.unlockExit);
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(waitTimer);
    waiting = false;
    queue = [];
    bigcat.hidden = true;
    choices.hidden = true;
    dim.classList.remove('is-on');
    textEl.textContent = '';
    document.getElementById('cat-dialog').hidden = true;   // 대사창 숨기기
    portrait.src = 'images/friend_icon.png';               // 아이콘 처음으로
  }

  // ── 나가기 / 다시 들어오기 ──
  // 대화 도중에 나가면 그 자리에서 멈춰두고, 다시 들어오면 나가기 직전 대사부터 이어서
  // 대화를 다 끝내고 나갔으면 다음에 들어올 때 처음부터
  var current = null;     // 지금 나오고 있는 대사
  var entered = false;    // 이 화면 대화가 시작됐는지
  var origNext = next;
  next = function () { current = queue[0] || null; origNext(); };   // 대사가 넘어갈 때마다 지금 대사 기억

  var catWatcher = new MutationObserver(function () {
    if (scene.hidden) {                                   // 나갈 때
      if (entered && scene.dataset.paused === 'yes') {    // 대화 도중이면: 멈추기만
        clearInterval(typingTimer);
        clearTimeout(waitTimer);
        waiting = false;
      } else {                                            // 대화 끝났으면: 처음 상태로
        reset();
        entered = false;
      }
      return;
    }
    openedAt = performance.now();
    if (entered) {                                        // 다시 들어올 때: 나가기 직전 대사부터
      if (current) { queue.unshift(current); next(); }
    } else {                                              // 처음 들어올 때
      reset();
      entered = true;
      play(START, function () {            // 첫 대사들 끝나면 어두워지고 선택지
        dim.classList.add('is-on');
        choices.hidden = false;
      });
    }
  });
  catWatcher.observe(scene, { attributes: true, attributeFilter: ['hidden'] });

  // 스페이스바 → 다음 대사
  document.addEventListener('keydown', function (e) {
    if (scene.hidden || e.code !== 'Space' || e.repeat) return;
    if (e.timeStamp < openedAt) return;   // 화면을 연 그 스페이스바는 무시
    e.preventDefault();
    if (!waiting) return;
    waiting = false;
    next();
  });
})();

// ── cat2 화면: 마지막 고양이 대화 (편지) ──
(function () {
  var scene = document.getElementById('scene-cat2');
  var smallcat = document.getElementById('cat2-small');
  var bigcat = document.getElementById('cat2-big');
  var letter = document.getElementById('cat2-letter');
  var dialog = document.getElementById('cat2-dialog');
  var textEl = document.getElementById('cat2-text');
  var portrait = document.getElementById('cat2-portrait');

  var TYPE_SPEED = 70;      // 글자 하나 찍히는 간격 (ms)
  var AUTO = 800;           // '>' 문장: 다 찍힌 뒤 다음 문장까지 (ms)
  var typingTimer = null, autoTimer = null;
  var queue = [];
  var onDone = null;
  var waitSpace = false;
  var canClick = false;
  var openedAt = 0;         // 화면이 열린 시각

  // ── 대사 내용 ──
  // go: 'auto' = > (자동으로 다음), 'space' = 스페이스바 눌러야 다음, 'end' = 바로 다음으로
  // me: true = 내 대사 (friend 아이콘)
  // img: 이 대사에서 큰 고양이 그림 바뀜 / letter: 편지 등장('show') · 사라짐('hide')
  var START = [
    { t: '어. 또 만났네.', go: 'end', me: true }
  ];

  var TALK = [
    { t: '너, 내가 준 거 받았지?', go: 'space', img: 'bigcat_hmm', fill: 'start' },
    { t: '응. 이거?', go: 'space', me: true },
    { t: '그거... 읽어봤어?', go: 'space' },
    { t: '아니, 아직. 받은지 얼마 안됐거든.', go: 'space', me: true },
    { t: '펼쳐봐.', go: 'space' },
    { t: '고..마.....워.', go: 'space', me: true, letter: 'show', fill: 'end' },
    { t: '흥.', go: 'space', letter: 'hide' },
    { t: '고마울 것 까지야. 잘 간직할게.', go: 'space', me: true },
    { t: '그러시던가...', go: 'space' },
    { t: '귀여운 편지네.', go: 'auto', me: true },
    { t: '하~암. 피곤하다.', go: 'auto', me: true },
    { t: '이제 슬슬 집에 가봐야겠어.', go: 'end', me: true }
  ];

  // 타자기 효과
  function typeText(text, done) {
    clearInterval(typingTimer);
    textEl.textContent = '';
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, TYPE_SPEED);
  }

  // 문장 묶음 재생
  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    if (line.img) { bigcat.src = 'images/' + line.img + '.png'; bigcat.hidden = false; }   // 큰 고양이 등장/표정 바꾸기
    if (line.letter === 'show') { letter.hidden = false; bigcat.hidden = true; }    // 편지 등장 + 큰 고양이 숨김
    if (line.letter === 'hide') { letter.hidden = true; bigcat.hidden = false; }    // 편지 사라짐 + 큰 고양이 다시 등장
    if (line.fill === 'start' && window.startEndFill) window.startEndFill();               // 100% 채우기 시작
    if (line.fill === 'end' && window.finishEndFill) window.finishEndFill(5000, window.gameOver);   // 100% 완성 → 5초 뒤 끝
    dialog.hidden = false;   // 대사 시작하면 대사창 보이기
    portrait.src = line.me ? 'images/friend_icon.png' : 'images/cat_icon.png';     // 내 대사면 friend 아이콘
    typeText(line.t, function () {
      if (line.go === 'auto') autoTimer = setTimeout(next, AUTO);
      else if (line.go === 'space') { waitSpace = true; addArrow(textEl); }
      else next();
    });
  }

  // 작은 고양이 클릭 → 빛 꺼지고 대화 시작
  smallcat.addEventListener('click', function () {
    if (!canClick) return;
    canClick = false;
    smallcat.classList.remove('is-glow');
    play(TALK, window.unlockExit);
  });

  // 스페이스바 → 다음 대사
  document.addEventListener('keydown', function (e) {
    if (scene.hidden || e.code !== 'Space' || e.repeat) return;
    if (e.timeStamp < openedAt) return;   // 화면을 연 그 스페이스바는 무시
    e.preventDefault();
    if (!waitSpace) return;
    waitSpace = false;
    next();
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(autoTimer);
    queue = [];
    onDone = null;
    waitSpace = false;
    canClick = false;
    smallcat.classList.remove('is-glow');
    bigcat.hidden = true;
    letter.hidden = true;
    textEl.textContent = '';
    dialog.hidden = true;                          // 대사창 숨기기
    portrait.src = 'images/friend_icon.png';       // 아이콘 처음으로
  }

  // ── 나가기 / 다시 들어오기 ──
  // 대화 도중에 나가면 그 자리에서 멈춰두고, 다시 들어오면 나가기 직전 대사부터 이어서
  // 대화를 다 끝내고 나갔으면 다음에 들어올 때 처음부터
  var current = null;     // 지금 나오고 있는 대사
  var entered = false;    // 이 화면 대화가 시작됐는지
  var origNext = next;
  next = function () { current = queue[0] || null; origNext(); };   // 대사가 넘어갈 때마다 지금 대사 기억

  new MutationObserver(function () {
    if (scene.hidden) {                                   // 나갈 때
      if (entered && scene.dataset.paused === 'yes') {    // 대화 도중이면: 멈추기만
        clearInterval(typingTimer);
        clearTimeout(autoTimer);
        waitSpace = false;
      } else {                                            // 대화 끝났으면: 처음 상태로
        reset();
        entered = false;
      }
      return;
    }
    openedAt = performance.now();
    if (entered) {                                        // 다시 들어올 때: 나가기 직전 대사부터
      if (current) { queue.unshift(current); next(); }
    } else {                                              // 처음 들어올 때
      reset();
      entered = true;
      play(START, function () {
        smallcat.classList.add('is-glow');
        canClick = true;
      });
    }
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
})();

// ── museum 화면: 아저씨 대화 ──
(function () {
  var scene = document.getElementById('scene-museum');
  var man = document.getElementById('museum-man');
  var bigman = document.getElementById('museum-bigman');     // 큰 아저씨 (표정 바뀜)
  var dim = document.getElementById('museum-dim');
  var box = document.getElementById('museum-text');          // 대사창 글자 칸
  var textEl = document.getElementById('museum-text-inner'); // 실제로 찍히는 글자
  var choices = document.getElementById('museum-choices');
  var btnSit = document.getElementById('museum-sit');
  var btnRefuse = document.getElementById('museum-refuse');

  var TYPE_SPEED = 70;   // 글자 하나 찍히는 간격 (ms, 작을수록 빠름)
  var FAST = 1.5;        // 빠른 대사는 몇 배 빠르게
  var AUTO = 800;        // '>' 문장: 다 찍힌 뒤 다음 문장까지 기다리는 시간 (ms)

  var typingTimer = null;
  var autoTimer = null;
  var queue = [];        // 앞으로 나올 문장들
  var onDone = null;     // 문장 묶음이 다 끝나면 할 일
  var waitSpace = false; // 스페이스바를 기다리는 중인지
  var canClick = false;  // 아저씨를 클릭할 수 있는지

  // ── 대사 내용 ──
  // go: 'auto' = 스페이스바 없이 다음 문장 (>)
  //     'space' = 스페이스바 눌러야 다음
  //     'end' = 이 묶음 끝 (바로 다음 단계로)
  //     fast: true = 1.5배 빠르게
  var START = [
    { t: '여기 참 멋지네.', go: 'auto', me: true },
    { t: '창이 엄청나게 크고 높다.', go: 'auto', me: true },
    { t: '근데 어느 쪽으로 가야 하지?', go: 'auto', me: true },
    { t: '저 분에게 물어보자.', go: 'auto', me: true },
    { t: '저기... 저기요.', go: 'end', me: true }
  ];

  var TALK = [
    { t: '오. 안녕하십니까.', go: 'space', big: 'happy' },
    { t: '네. 안녕하세요.', go: 'auto', me: true },
    { t: '1전시실이 어디 있는지 아시나요?', go: 'space', me: true },
    { t: '음... 그것보다 말이죠.', go: 'auto', big: 'hmm' },
    { t: '재미있는게 있거든요.', go: 'space' },
    { t: '네? 그게 뭔데요?', go: 'space', me: true },
    { t: '일단 여기 앉아봐요.', go: 'space', big: 'happy' }
  ];

  // 이름 뒤 '이요' / '요': 한글은 끝 글자 받침 있으면 '이요', 없으면 '요' / 영어는 a·e·i·o·u로 끝나면 '요', 나머지는 '이요'
  function iyo(name) {
    var c = name.charCodeAt(name.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 ? '이요' : '요';
    return /[aeiou]$/i.test(name) ? '요' : '이요';
  }

  function sitLines() {
    var name = window.playerName || '';
    return [
      { t: '하하, 고마워요.', go: 'auto' },
      { t: '이름이 어떻게 되세요?', go: 'space' },
      { t: name + iyo(name) + '.', go: 'space', me: true },
      { t: '아, ' + name + '씨. 아니글쎄...', go: 'auto', big: 'hand' },
      { t: '제가아까버섯칼국수를먹으러갔는데너무매워서큰일날뻔했지뭐예요아니그래서사장님한테컴플레인을걸까말까하다가너무피곤할것같기도하고사장님잘못은아니니까그냥걸어서걸어서걷다가여기까지온거예요그런데전시를하는지마는지사람도없고이상하게여기가다조용하고길거리에는고양이밖에없더라고요이상하죠하여튼그래서...', go: 'space', fast: true },
      { t: '아...네...', go: 'space', me: true },
      { t: name + '씨? 듣고 계세요?', go: 'space', big: 'hmm' },
      { t: '네... 근데 제가 지금 좀 바빠요. 하하.', go: 'space', me: true },
      { t: '앗. 제가 시간을 뺏었네요. 얼른 가세요!', go: 'space', big: 'happy' }
    ];
  }

  var REFUSE = [
    { t: '아, 이런 바쁘신가 봐요.', go: 'space', big: 'hmm' },
    { t: '네... 전시를 보러 와서요. 1전시실이 어딘지가 궁금해요.', go: 'space', me: true },
    { t: '아, 저쪽이에요!', go: 'space', big: 'hand' },
    { t: '감사합니다. 이만 가볼게요.', go: 'space', me: true },
    { t: '네, 안녕히 가세요.', go: 'space', big: 'happy' }
  ];

  // 타자기 효과 (대사창보다 길어지면 끝부분이 보이게 밀어줌)
  function typeText(text, speed, done) {
    clearInterval(typingTimer);
    box.style.justifyContent = '';
    var cs = getComputedStyle(box);
    var room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (textEl.offsetWidth > room) box.style.justifyContent = 'flex-end';
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, speed);
  }

  // 문장 묶음 재생
  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    document.getElementById('museum-dialog').hidden = false;   // 대사 시작하면 대사창 보이기
    document.getElementById('museum-portrait').src = line.me ? 'images/friend_icon.png' : 'images/man_icon.png';   // 내 대사면 friend, 아니면 man
    if (line.big) { bigman.src = 'images/bigman_' + line.big + '.png'; bigman.hidden = false; }   // 큰 아저씨 등장/표정 바꾸기
    typeText(line.t, line.fast ? TYPE_SPEED / FAST : TYPE_SPEED, function () {
      if (line.go === 'auto') autoTimer = setTimeout(next, AUTO);
      else if (line.go === 'space') { waitSpace = true; addArrow(textEl); }
      else next();
    });
  }

  // 대화 끝: 드롭섀도우 끄고 마지막 자막
  function finish(lastText) {
    man.classList.remove('is-glow');
    play([{ t: lastText, go: 'end', me: true }], window.unlockExit);
  }

  // 화면 들어오면 혼잣말 → 끝나면 아저씨 빛나고 클릭 가능
  function startScene() {
    play(START, function () {
      man.classList.add('is-glow');
      canClick = true;
    });
  }

  // 아저씨 클릭 → 대화 → 마지막에 스페이스바 → 선택지
  man.addEventListener('click', function () {
    if (!canClick) return;
    canClick = false;
    man.classList.remove('is-glow');          // 클릭하면 드롭섀도우 끄기
    play(TALK, function () {
      dim.classList.add('is-on');
      choices.hidden = false;
    });
  });

  // 앉는다
  btnSit.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(sitLines(), function () { finish('휴... 수다쟁이 아저씨네.'); });
  });

  // 거절한다
  btnRefuse.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(REFUSE, function () { finish('저쪽이구나. 그럼 가볼까...'); });
  });

  // 스페이스바 → 다음 문장
  document.addEventListener('keydown', function (e) {
    if (scene.hidden || e.code !== 'Space' || e.repeat) return;
    e.preventDefault();
    if (!waitSpace) return;
    waitSpace = false;
    next();
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(autoTimer);
    queue = [];
    onDone = null;
    waitSpace = false;
    canClick = false;
    man.classList.remove('is-glow');
    bigman.hidden = true;
    choices.hidden = true;
    dim.classList.remove('is-on');
    textEl.textContent = '';
    document.getElementById('museum-dialog').hidden = true;                          // 대사창 숨기기
    document.getElementById('museum-portrait').src = 'images/friend_icon.png';       // 아이콘 처음으로
    box.style.justifyContent = '';
  }

  // ── 나가기 / 다시 들어오기 ──
  // 대화 도중에 나가면 그 자리에서 멈춰두고, 다시 들어오면 나가기 직전 대사부터 이어서
  // 대화를 다 끝내고 나갔으면 다음에 들어올 때 처음부터
  var current = null;     // 지금 나오고 있는 대사
  var entered = false;    // 이 화면 대화가 시작됐는지
  var origNext = next;
  next = function () { current = queue[0] || null; origNext(); };   // 대사가 넘어갈 때마다 지금 대사 기억

  new MutationObserver(function () {
    if (scene.hidden) {                                   // 나갈 때
      if (entered && scene.dataset.paused === 'yes') {    // 대화 도중이면: 멈추기만
        clearInterval(typingTimer);
        clearTimeout(autoTimer);
        waitSpace = false;
      } else {                                            // 대화 끝났으면: 처음 상태로
        reset();
        entered = false;
      }
      return;
    }
    if (entered) {                                        // 다시 들어올 때: 나가기 직전 대사부터
      if (current) { queue.unshift(current); next(); }
    } else {                                              // 처음 들어올 때
      reset();
      entered = true;
      startScene();
    }
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
})();


// ── mountain 화면: 까만 화면 → 혼잣말 → 새 대화 ──
(function () {
  var scene = document.getElementById('scene-mountain');
  var bird = document.getElementById('mountain-bird');
  var pea = document.getElementById('mountain-pea');
  var dim = document.getElementById('mountain-dim');
  var textEl = document.getElementById('mountain-text');
  var choices = document.getElementById('mountain-choices');
  var btnYes = document.getElementById('mountain-yes');
  var btnNo = document.getElementById('mountain-no');
  var travel = document.getElementById('travel');
  var travelText = document.getElementById('travel-text');

  var TYPE_SPEED = 70;   // 글자 하나 찍히는 간격 (ms)
  var AUTO = 800;        // '>' 문장: 다 찍힌 뒤 다음 문장까지 (ms)
  var BLACK = 3000;      // 까만 화면이 떠 있는 시간 (ms)
  var FADE = 1000;       // 까만 화면이 사라지는 시간 (CSS transition과 같게)

  var typingTimer = null, autoTimer = null, blackTimer = null, fadeTimer = null;
  var queue = [];
  var onDone = null;
  var waitSpace = false;
  var canClick = false;
  var blackOn = false;   // 이 화면이 까만 화면을 띄운 상태인지

  // ── 새 (bird_fly 스프라이트 시트) ──
  var BIRD_FRAMES = 8;     // 시트 안 칸 수
  var BIRD_FPS = 9;        // 1초에 넘길 칸 수 (클수록 날갯짓 빨라짐)
  var birdFrame = 0;
  var birdTimer = null;

  // 새 등장 → 오른쪽 위에서 가운데로 날아옴 + 날갯짓 계속
  function birdFly() {
    bird.hidden = false;
    bird.offsetWidth;                    // 출발 위치를 먼저 보여주기 (이게 있어야 날아옴)
    bird.classList.add('is-flying');     // 가운데로 이동 시작
    clearInterval(birdTimer);
    birdTimer = setInterval(function () {
      birdFrame = (birdFrame + 1) % BIRD_FRAMES;
      bird.style.backgroundPosition = (birdFrame / (BIRD_FRAMES - 1) * 100) + '% 0';
    }, 1000 / BIRD_FPS);
  }

  // 새 빛나기 + 클릭 가능
  function birdGlow() {
    bird.classList.add('is-glow');
    canClick = true;
  }

  // 새가 왼쪽으로 날아가 사라짐 (날갯짓은 계속)
  function birdLeave() {
    bird.classList.add('is-leaving');
  }

  // 콩 떨어지기 (안착하면 새가 날아감)
  function peaDrop() {
    pea.hidden = false;
    pea.classList.add('is-dropping');
  }
  pea.addEventListener('animationend', function () {
    birdLeave();                           // 콩이 딱 안착하면 새 출발
  });

  // 콩이 왼쪽 아래로 흡수
  function peaTake() {
    pea.classList.add('is-absorbed');
  }

  // ── 대사 내용 ── (go: 'auto' = >, 'space' = 스페이스바, 'end' = 묶음 끝)
  var START = [
    { t: '와… 정상이다', go: 'auto', me: true },
    { t: '경치가 참 좋네.', go: 'auto', bird: 'fly', me: true },
    { t: '어? 저게 뭐지?', go: 'end', bird: 'glow', me: true }
  ];

  var TALK = [
    { t: '앗, 저번에 본 새 아니야.', go: 'space', me: true },
    { t: '어라. 너 지난번에 날 도와줬잖아?', go: 'auto' },
    { t: '전신주에서 구해준 거 너 맞지?', go: 'space' }
  ];

  var YES = [
    { t: '보답으로 이걸 두고 갈게.', go: 'space', pea: 'drop' },
    { t: '콩이구나.', go: 'auto', me: true },
    { t: '먹어도 되는걸까…', go: 'auto', me: true },
    { t: '집에 가져가야지.', go: 'auto', pea: 'take', me: true },
    { t: '이제 슬슬 내려가자.', go: 'end', me: true }
  ];

  var NO = [
    { t: '그래? 내가 잘못 봤나 보네.', go: 'space' },
    { t: '그런가봐.', go: 'space', me: true },
    { t: '그래. 그럼 난 간다.', go: 'auto', bird: 'leave' },
    { t: '뭐야 저 녀석…', go: 'end', me: true }
  ];

  // 타자기 효과
  function typeText(text, done) {
    clearInterval(typingTimer);
    textEl.textContent = '';
    var i = 0;
    typingTimer = setInterval(function () {
      i++;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typingTimer);
        if (done) done();
      }
    }, TYPE_SPEED);
  }

  // 문장 묶음 재생
  function play(lines, done) {
    queue = lines.slice();
    onDone = done;
    next();
  }

  function next() {
    var line = queue.shift();
    if (!line) { if (onDone) onDone(); return; }
    document.getElementById('mountain-dialog').hidden = false;   // 대사 시작하면 대사창 보이기
    document.getElementById('mountain-portrait').src = line.me ? 'images/friend_icon.png' : 'images/bird_icon.png';   // 내 대사면 friend, 아니면 bird
    if (line.bird === 'fly') birdFly();     // 이 대사에서 새 날아오기
    if (line.bird === 'glow') birdGlow();   // 이 대사에서 새 빛나고 클릭 가능
    if (line.bird === 'leave') birdLeave(); // 이 대사에서 새 왼쪽으로 날아감
    if (line.pea === 'drop') peaDrop();     // 이 대사에서 콩 떨어짐
    if (line.pea === 'take') peaTake();     // 이 대사에서 콩 흡수
    typeText(line.t, function () {
      if (line.go === 'auto') autoTimer = setTimeout(next, AUTO);
      else if (line.go === 'space') { waitSpace = true; addArrow(textEl); }
      else next();
    });
  }

  // 화면 들어오면: 까만 화면 → 부드럽게 사라지고 → 혼잣말 → 가운데 클릭 가능
  function startScene() {
    blackOn = true;
    travel.classList.remove('is-fading');
    travel.hidden = false;
    travelText.textContent = '산 오르는 중…';
    blackTimer = setTimeout(function () {
      travel.classList.add('is-fading');
      fadeTimer = setTimeout(function () {
        travel.hidden = true;
        travel.classList.remove('is-fading');
        blackOn = false;
        play(START, function () { canClick = true; });
      }, FADE);
    }, BLACK);
  }

  // 가운데 클릭 → 대화 → 스페이스바 → 선택지
  bird.addEventListener('click', function () {
    if (!canClick) return;
    canClick = false;
    bird.classList.remove('is-glow');      // 클릭하면 그림자 끄기
    play(TALK, function () {
      dim.classList.add('is-on');
      choices.hidden = false;
    });
  });

  // 맞아
  btnYes.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(YES, window.unlockExit);
  });

  // 아닌데…
  btnNo.addEventListener('click', function () {
    choices.hidden = true;
    dim.classList.remove('is-on');
    play(NO, window.unlockExit);
  });

  // 스페이스바 → 다음 문장
  document.addEventListener('keydown', function (e) {
    if (scene.hidden || e.code !== 'Space' || e.repeat) return;
    e.preventDefault();
    if (!waitSpace) return;
    waitSpace = false;
    next();
  });

  // 처음 상태로 되돌리기
  function reset() {
    clearInterval(typingTimer);
    clearTimeout(autoTimer);
    clearTimeout(blackTimer);
    clearTimeout(fadeTimer);
    if (blackOn) {                       // 까만 화면 도중에 나갔으면 까만 화면도 치우기
      travel.hidden = true;
      travel.classList.remove('is-fading');
      blackOn = false;
    }
    queue = [];
    onDone = null;
    waitSpace = false;
    canClick = false;
    choices.hidden = true;
    dim.classList.remove('is-on');
    textEl.textContent = '';
    document.getElementById('mountain-dialog').hidden = true;                        // 대사창 숨기기
    document.getElementById('mountain-portrait').src = 'images/friend_icon.png';     // 아이콘 처음으로
    clearInterval(birdTimer);                         // 날갯짓 멈춤
    birdFrame = 0;
    bird.hidden = true;                               // 새 숨기기
    bird.classList.remove('is-flying', 'is-glow');    // 출발 위치로, 그림자 끄기
    bird.style.backgroundPosition = '';
        bird.classList.remove('is-leaving');                     // 새 날아가기 취소
    pea.hidden = true;                                       // 콩 숨기기
    pea.classList.remove('is-dropping', 'is-absorbed');      // 콩 처음 상태로
  }

  // ── 나가기 / 다시 들어오기 ──
  // 대화 도중에 나가면 그 자리에서 멈춰두고, 다시 들어오면 나가기 직전 대사부터 이어서
  // 대화를 다 끝내고 나갔으면 다음에 들어올 때 처음부터
  var current = null;     // 지금 나오고 있는 대사
  var entered = false;    // 이 화면 대화가 시작됐는지
  var origNext = next;
  next = function () { current = queue[0] || null; origNext(); };   // 대사가 넘어갈 때마다 지금 대사 기억

  new MutationObserver(function () {
    if (scene.hidden) {                                   // 나갈 때
      if (entered && scene.dataset.paused === 'yes') {    // 대화 도중이면: 멈추기만
        clearInterval(typingTimer);
        clearTimeout(autoTimer);
        waitSpace = false;
      } else {                                            // 대화 끝났으면: 처음 상태로
        reset();
        entered = false;
      }
      return;
    }
    if (entered) {                                        // 다시 들어올 때: 나가기 직전 대사부터
      if (current) { queue.unshift(current); next(); }
    } else {                                              // 처음 들어올 때
      reset();
      entered = true;
      startScene();
    }
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
})();

// ── 배경음악(BGM): 시작~반추역 도착 = blippy-trance / 그 이후 = kawai-kitsune ──
(function () {
  var introBgm = new Audio('sounds/blippy-trance.mp3');   // 시작 화면 ~ 지하철 ~ 반추역 까만 화면
  var gameBgm  = new Audio('sounds/kawai-kitsune.mp3');   // 기본 화면 + 모든 페이지
  introBgm.loop = true;                                   // 끝나면 처음부터 반복
  gameBgm.loop = true;
  var current = null;                                     // 지금 틀어져 있는 음악
  var travel = document.getElementById('travel');
  var travelText = document.getElementById('travel-text');

  // 지금 어떤 음악이어야 하는지 정하기
  function pick() {
    var introOpen = document.querySelector('.intro:not([hidden])');                // 시작 화면들(첫 화면, 이름 입력, 지하철)
    var arriving = !travel.hidden && travelText.textContent === '도착했다!';       // 반추역 까만 화면이 사라지는 중
    return (introOpen || arriving) ? introBgm : gameBgm;
  }

  // 음악 바꾸기 / 틀기
  function update() {
    var want = pick();
    if (want !== current) {          // 음악이 바뀌어야 할 때만
      if (current) current.pause();  // 원래 음악 멈추고
      want.currentTime = 0;          // 새 음악은 처음부터
      current = want;
    }
    if (current.paused) current.play().catch(function () {});   // 아직 안 틀어졌으면 틀기
  }

  setInterval(update, 200);                       // 0.2초마다 지금 화면 확인
  window.addEventListener('click', update);       // 클릭하자마자 바로 소리 나게
  window.addEventListener('keydown', update);
})();


// ── 작은 이미지 ↔ 큰 이미지, 메뉴·편지가 겹치지 않게 (모든 대화 페이지) ──
(function () {
  // scene: 페이지 / small: 클릭하는 작은 이미지 / big: 큰 이미지 / covers: 위에 나오는 메뉴·편지 등
  var PAIRS = [
    { scene: 'scene-vacant',        small: 'vacant-dog',     big: 'vacant-bigdog',     covers: ['vacant-gift'] },
    { scene: 'scene-cat',           small: 'cat-small',      big: 'cat-big',           covers: [] },
    { scene: 'scene-cat2',          small: 'cat2-small',     big: 'cat2-big',          covers: ['cat2-letter'] },
    { scene: 'scene-mushroom',      small: 'mushroom-woman', big: 'mushroom-bigwoman', covers: ['mushroom-menu', 'mushroom-bonus'] },
    { scene: 'scene-museum',        small: 'museum-man',     big: 'museum-bigman',     covers: [] },
    { scene: 'screen-subway-intro', small: 'intro-boy',      big: 'intro-bigboy',      covers: [] }
  ];

  PAIRS.forEach(function (p) {
    var scene = document.getElementById(p.scene);
    var small = document.getElementById(p.small);
    var big = document.getElementById(p.big);
    var covers = p.covers.map(function (id) { return document.getElementById(id); });
    var bigBefore = false;   // 메뉴·편지가 나오기 직전에 큰 이미지가 보였는지

    function coverOn() {     // 메뉴·편지 중 하나라도 떠 있는지
      return covers.some(function (c) { return !c.hidden; });
    }

    var watcher = new MutationObserver(function (records) {
      records.forEach(function (r) {
        var wasShown = r.oldValue === null;     // 바뀌기 전에 보였는지
        var nowShown = !r.target.hidden;        // 지금 보이는지
        if (wasShown === nowShown) return;      // 실제로 바뀐 게 아니면 무시

        if (r.target === big) {
          if (nowShown) small.hidden = true;                 // 큰 이미지 등장 → 작은 이미지 사라짐
          else if (!coverOn()) small.hidden = false;         // 큰 이미지 사라짐 → 작은 이미지 다시 등장
        } else {
          if (nowShown) {                                    // 메뉴·편지 등장 → 큰 이미지 사라짐
            bigBefore = !big.hidden;
            big.hidden = true;
          } else if (!coverOn()) {                           // 메뉴·편지 사라짐
            if (bigBefore && !scene.hidden) big.hidden = false;   // 원래 큰 이미지가 있었으면 다시 등장
            else if (big.hidden) small.hidden = false;            // 아니면 작은 이미지 다시 등장
            bigBefore = false;
          }
        }
      });
    });

    var opts = { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true };
    watcher.observe(big, opts);
    covers.forEach(function (c) { watcher.observe(c, opts); });
  });
})();

// ── 튜토리얼 화면 (거리의 방법 버튼) ──
(function () {
  var tutorial = document.getElementById('screen-tutorial');

  // 튜토리얼 열릴 때 이름 넣기 (한글: 받침 있으면 '이', 없으면 '가' / 영어: a·e·i·o·u로 끝나면 '가', 나머지 '이')
  new MutationObserver(function () {
    if (tutorial.hidden) return;
    var name = window.playerName || '';
    var c = name.charCodeAt(name.length - 1);
    var ga = (c >= 0xAC00 && c <= 0xD7A3) ? ((c - 0xAC00) % 28 ? '이' : '가') : (/[aeiou]$/i.test(name) ? '가' : '이');
    tutorial.querySelectorAll('.tutorial-name').forEach(function (el) { el.textContent = name + ga; });
  }).observe(tutorial, { attributes: true, attributeFilter: ['hidden'] });
  // 방법 버튼 → 튜토리얼 열기
  document.getElementById('btn-how').addEventListener('click', function (e) {
    e.preventDefault();                       // 주소창 #how 안 바뀌게
    tutorial.hidden = false;
  });

  // 지하철 화면의 방법 버튼 → 같은 튜토리얼 열기
  document.getElementById('btn-how-subway').addEventListener('click', function (e) {
    e.preventDefault();
    tutorial.hidden = false;
  });

  // 튜토리얼의 나가기 버튼 → 거리로 돌아가기
  document.getElementById('btn-tutorial-back').addEventListener('click', function (e) {
    e.preventDefault();
    tutorial.hidden = true;
  });

  // 튜토리얼이 떠 있는 동안엔 뒤의 거리 화면이 키보드에 반응하지 않게 (ESC는 닫기)
  window.addEventListener('keydown', function (e) {
    if (tutorial.hidden) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') tutorial.hidden = true;
  }, true);
})();

// ── 지하철 화면: 방법 버튼이 두 번 반짝이면 'space bar를 눌러보세요' 안내 ──
(function () {
  var how = document.getElementById('btn-how-subway');
  var hint = document.getElementById('subway-hint');
  var travel = document.getElementById('travel');
  var WAIT = 2400;         // 반짝 두 번 = 1.2초 × 2 (ms)
  var since = 0;           // 방법이 보이게 반짝이기 시작한 시각
  var done = false;        // 스페이스바를 한 번 누르면 true → 다시 안 뜸
  var subway = document.getElementById('screen-subway-intro');

  function check(now) {
    if (subway.hidden) done = false;                                   // 지하철 화면을 떠나면 다음 판을 위해 되돌리기
    var on = !done && how.classList.contains('is-selected') && travel.hidden;   // 스페이스바를 아직 안 눌렀고, 방법이 선택돼 있고, 까만 화면이 없을 때
    if (!on) since = 0;
    else if (!since) since = now;
    hint.classList.toggle('is-on', on && now - since >= WAIT);
    requestAnimationFrame(check);
  }

  requestAnimationFrame(check);

    // 지하철 화면에서 스페이스바를 누르면 안내 글씨 사라짐 (그 뒤로는 다시 안 뜸)
  window.addEventListener('keyup', function (e) {
    if (e.code === 'Space' && !subway.hidden && travel.hidden) done = true;
  });
})();

// ── 산 화면: '커서를 움직여 경치를 둘러보세요' 안내 → 커서 움직이면 0.4초 뒤 사라짐 ──
(function () {
  var scene = document.getElementById('scene-mountain');
  var hint = document.getElementById('mountain-hint');
  var travel = document.getElementById('travel');
  var HIDE_AFTER = 400;    // 커서 움직인 뒤 사라지기까지 (ms)
  var done = false;        // 이번에 들어와서 커서를 움직였는지
  var hideTimer = null;

  // 산 화면에 들어올 때마다 다시 보이게 준비
  new MutationObserver(function () {
    if (!scene.hidden) { done = false; clearTimeout(hideTimer); hideTimer = null; }
  }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });

  // 까만 화면이 걷히고 아직 커서를 안 움직였으면 보이기
  function check() {
    hint.classList.toggle('is-on', !scene.hidden && travel.hidden && !done);
    requestAnimationFrame(check);
  }
  requestAnimationFrame(check);

  // 커서를 움직이면 0.4초 뒤 사라짐 (이번 방문 동안은 다시 안 뜸)
  window.addEventListener('mousemove', function () {
    if (scene.hidden || !travel.hidden || done || hideTimer) return;
    hideTimer = setTimeout(function () { done = true; hideTimer = null; }, HIDE_AFTER);
  });
})();