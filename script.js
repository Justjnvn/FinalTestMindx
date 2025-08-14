// ----- Cấu hình -----
const COLS = 4;
const ROWS = 3; // 12 ô (1..11 + ô đen)
const COLORS = [
  ['bg-green-100','text-green-500'],
  ['bg-red-100','text-red-500'],
  ['bg-blue-100','text-blue-500'],
  ['bg-purple-100','text-purple-500'],
  ['bg-yellow-100','text-yellow-500'],
  ['bg-pink-100','text-pink-500'],
  ['bg-indigo-100','text-indigo-500'],
  ['bg-gray-100','text-gray-500'],
  ['bg-emerald-100','text-emerald-500'],
  ['bg-amber-100','text-amber-500'],
  ['bg-lime-100','text-lime-500']
];

let board = [];          // 12 phần tử: 1..11 và 0 (0 là ô đen)
let playing = false;
let timerId = null;
let sec = 0;
let moves = 0;
let history = [];

const $ = (q) => document.querySelector(q);
const boardEl = $('#board');
const timerEl = $('#timer');
const moveCountEl = $('#moveCount');
const timeLiveEl = $('#timeLive');
const btnStart = $('#btnStart');
const historyBody = $('#historyBody');
const winToast = $('#winToast');
const btnPlayAgain = $('#btnPlayAgain');
const btnCloseWin = $('#btnCloseWin');

function resetBoard() {
  board = Array.from({ length: ROWS * COLS }, (_, i) =>
    (i < ROWS * COLS - 1 ? i + 1 : 0) // cuối là ô đen (0)
  );
}

function render() {
  boardEl.innerHTML = '';
  board.forEach((val) => {
    const tile = document.createElement('div');
    tile.className = 'tile shadow';
    if (val === 0) {
      tile.classList.add('tile--empty');
    } else {
      const c = COLORS[(val - 1) % COLORS.length];
      tile.classList.add(c[0], c[1]);
      tile.textContent = val;
    }
    boardEl.appendChild(tile);
  });
}

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
}

function startTimer() {
  stopTimer();
  sec = 0;
  timerEl.textContent = '00:00';
  timeLiveEl.textContent = '00:00';
  timerId = setInterval(() => {
    sec++;
    const t = fmtTime(sec);
    timerEl.textContent = t;
    timeLiveEl.textContent = t;
  }, 1000);
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

function emptyIndex() { return board.indexOf(0); }

function possibleMoves() {
  const idx = emptyIndex();
  const r = Math.floor(idx / COLS);
  const c = idx % COLS;
  const mv = [];
  if (c > 0) mv.push('L');           
  if (c < COLS - 1) mv.push('R');
  if (r > 0) mv.push('U');
  if (r < ROWS - 1) mv.push('D');
  return mv;
}

function applyMove(dir, count = false) {
  const idx = emptyIndex();
  const r = Math.floor(idx / COLS);
  const c = idx % COLS;
  let swap = null;
  if (dir === 'L' && c > 0) swap = idx - 1;
  if (dir === 'R' && c < COLS - 1) swap = idx + 1;
  if (dir === 'U' && r > 0) swap = idx - COLS;
  if (dir === 'D' && r < ROWS - 1) swap = idx + COLS;

  if (swap !== null) {
    [board[idx], board[swap]] = [board[swap], board[idx]];
    if (count) {
      moves++;
      moveCountEl.textContent = moves;
      boardEl.classList.remove('flash');
      void boardEl.offsetWidth; 
      boardEl.classList.add('flash');
    }
    render();
    return true;
  }
  return false;
}

function shuffle(times = 100) {
  for (let i = 0; i < times; i++) {
    const mv = possibleMoves();
    const d = mv[Math.floor(Math.random() * mv.length)];
    applyMove(d);
  }
  moves = 0;
  moveCountEl.textContent = '0';
}

function isSolved() {
  for (let i = 0; i < board.length - 1; i++) {
    if (board[i] !== i + 1) return false;
  }
  return board[board.length - 1] === 0;
}

function onWin() {
  playing = false;
  stopTimer();
  btnStart.textContent = 'Bắt đầu';

  history.push({ steps: moves, time: fmtTime(sec), endAt: new Date() });
  renderHistory();

  winToast.classList.remove('hidden');
  winToast.classList.add('flex');
}

function renderHistory() {
  historyBody.innerHTML = '';
  history.forEach((h, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="px-3 py-2">${i + 1}</td>
      <td class="px-3 py-2">${h.steps}</td>
      <td class="px-3 py-2">${h.time}</td>
      <td class="px-3 py-2">${h.endAt.toLocaleString()}</td>
    `;
    historyBody.appendChild(tr);
  });
}

btnStart.addEventListener('click', () => {
  if (!playing) {
    playing = true;
    btnStart.textContent = 'Kết thúc';
    resetBoard();
    shuffle(100);       
    startTimer();
    render();
  } else {
    playing = false;
    btnStart.textContent = 'Bắt đầu';
    stopTimer();
    resetBoard();
    moves = 0;
    moveCountEl.textContent = '0';
    timerEl.textContent = '00:00';
    timeLiveEl.textContent = '00:00';
    render();
  }
});

window.addEventListener('keydown', (e) => {
  if (!playing) return;
  const k = e.key.toLowerCase();
  let moved = false;
  if (k === 'a' || e.key === 'ArrowLeft')  moved = applyMove('L', true);
  if (k === 'd' || e.key === 'ArrowRight') moved = applyMove('R', true);
  if (k === 'w' || e.key === 'ArrowUp')    moved = applyMove('U', true);
  if (k === 's' || e.key === 'ArrowDown')  moved = applyMove('D', true);

  if (moved && isSolved()) onWin();
});

btnPlayAgain.addEventListener('click', () => {
  winToast.classList.add('hidden');
  winToast.classList.remove('flex');
  playing = true;
  btnStart.textContent = 'Kết thúc';
  resetBoard();
  shuffle(100);
  startTimer();
  render();
  moves = 0;
  moveCountEl.textContent = '0';
});

btnCloseWin.addEventListener('click', () => {
  winToast.classList.add('hidden');
  winToast.classList.remove('flex');
});

resetBoard();
render();
