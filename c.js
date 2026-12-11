var cv = document.getElementById('c');
var ctx = cv.getContext('2d');
var N = 18;                 // board size (18x18)
var S = cv.width / N;       // ek box ko size

var scoreEl = document.getElementById('score');
var bestEl = document.getElementById('best');
var msg = document.getElementById('msg');
var msgText = document.getElementById('msgText');
var startBtn = document.getElementById('start');

var DIRS = {
  up: [0, -1], down: [0, 1],
  left: [-1, 0], right: [1, 0]
};

var snake, dir, next, food, score, timer;
var best = 0, running = false;

// best score load
try { best = parseInt(localStorage.getItem('snakeBest'), 10) || 0; } catch (e) {}
bestEl.textContent = best;

function css(v) {
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
}

function placeFood() {
  var free = [];
  for (var x = 0; x < N; x++) {
    for (var y = 0; y < N; y++) {
      var taken = snake.some(function (s) { return s.x === x && s.y === y; });
      if (!taken) free.push({ x: x, y: y });
    }
  }
  food = free[Math.floor(Math.random() * free.length)];
}

function reset() {
  snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
  dir = DIRS.right;
  next = dir;
  score = 0;
  scoreEl.textContent = 0;
  placeFood();
  draw();
}

function setDir(name) {
  var d = DIRS[name];
  if (!d || !running) return;
  if (d[0] === -dir[0] && d[1] === -dir[1]) return; // ulto jana mildaina
  next = d;
}

function tick() {
  dir = next;
  var h = { x: snake[0].x + dir[0], y: snake[0].y + dir[1] };

  var hitWall = h.x < 0 || h.y < 0 || h.x >= N || h.y >= N;
  var hitSelf = snake.some(function (s, i) {
    return i < snake.length - 1 && s.x === h.x && s.y === h.y;
  });
  if (hitWall || hitSelf) return gameOver();

  snake.unshift(h);

  if (h.x === food.x && h.y === food.y) {
    score++;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);

  // khana
  ctx.fillStyle = css('--food');
  ctx.beginPath();
  ctx.arc(food.x * S + S / 2, food.y * S + S / 2, S * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // sarpa
  snake.forEach(function (s, i) {
    ctx.fillStyle = i === 0 ? css('--head') : css('--snake');
    ctx.beginPath();
    ctx.roundRect(s.x * S + 1, s.y * S + 1, S - 2, S - 2, 3);
    ctx.fill();
  });
}

function start() {
  reset();
  running = true;
  msg.classList.add('hide');
  clearInterval(timer);
  timer = setInterval(tick, 130);   // kam = tez
}

function gameOver() {
  running = false;
  clearInterval(timer);
  if (score > best) {
    best = score;
    bestEl.textContent = best;
    try { localStorage.setItem('snakeBest', best); } catch (e) {}
  }
  msgText.textContent = 'Game over. Score: ' + score;
  startBtn.textContent = 'Feri khelnus';
  msg.classList.remove('hide');
}

startBtn.addEventListener('click', start);

// Keyboard
document.addEventListener('keydown', function (e) {
  var m = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right'
  };
  if (m[e.key]) { e.preventDefault(); setDir(m[e.key]); }
});

// On-screen buttons
document.querySelectorAll('.pad button').forEach(function (b) {
  b.addEventListener('click', function () { setDir(b.dataset.d); });
});

// Swipe (mobile)
var sx, sy;
cv.addEventListener('touchstart', function (e) {
  sx = e.touches[0].clientX;
  sy = e.touches[0].clientY;
}, { passive: true });

cv.addEventListener('touchend', function (e) {
  var dx = e.changedTouches[0].clientX - sx;
  var dy = e.changedTouches[0].clientY - sy;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 'right' : 'left');
  else setDir(dy > 0 ? 'down' : 'up');
}, { passive: true });

reset();

