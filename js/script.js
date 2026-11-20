(function () {
  const world = document.querySelector('.world');
  const stage = document.querySelector('.stage');   // ← 이 줄 추가
  const friend = document.querySelector('.sprite--friend');
  const museum = document.querySelector('.sprite--museum');
    const cat = document.querySelector('.sprite--cat');

function checkNear() {
  const a = friend.getBoundingClientRect();
  const pad = -30; // 작을수록 가까이 가야 반응
  [museum, cat].forEach(function (el) {
    const b = el.getBoundingClientRect();
    const overlap = a.right > b.left - pad && a.left < b.right + pad &&
                    a.bottom > b.top - pad && a.top < b.bottom + pad;
    el.classList.toggle('is-near', overlap);
  });
}
  const keys = { ArrowLeft: false, ArrowRight: false, ArrowUp: false, ArrowDown: false };
  const SPEED = 30;          // 초당 이동 거리 (배경 1장 폭의 30%)
  const EDGE = 100;          // 화면 가장자리에서 이만큼(px) 가까워지면 화면이 따라감
  let x = 0;                 // 시작 위치 기준 이동량(px)
  let y = 0;
  let last = performance.now();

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

  function loop(now) {
    const dt = (now - last) / 1000;
    last = now;

    const u = world.offsetWidth / (8 * 100);   // 배경 1장 폭의 1% (px)
    const step = SPEED * u * dt;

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

    friend.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
friend.style.transform = 'translate(' + x + 'px, ' + y + 'px)';

checkNear();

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