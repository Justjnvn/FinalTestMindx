const COLS = 4;
const ROWS = 3;
const COLORS = [
  ['bg-green-100', 'text-green-500'],
  ['bg-red-100', 'text-red-500'],
  ['bg-blue-100', 'text-blue-500'],
  ['bg-purple-100', 'text-purple-500'],
  ['bg-yellow-100', 'text-yellow-500'],
  ['bg-pink-100', 'text-pink-500'],
  ['bg-indigo-100', 'text-indigo-500'],
  ['bg-gray-100', 'text-gray-500'],
  ['bg-emerald-100', 'text-emerald-500'],
  ['bg-amber-100', 'text-amber-500'],
  ['bg-lime-100', 'text-lime-500']
];

let board = [];
let playing = false;
let timerId = null;
let sec = 0;
let moves = 0;
let history = [];

const boardEl = document.querySelector('#board');
const timerEl = document.querySelector('#timer');
const moveCountEl = document.querySelector('#moveCount');
const timeLiveEl = document.querySelector('#timeLive');
const btnStart = document.querySelector('#btnStart');
const historyBody = document.querySelector('#historyBody');
const winToast = document.querySelector('#winToast');
const btnPlayAgain = document.querySelector('#btnPlayAgain');
const btnCloseWin = document.querySelector('#btnCloseWin');

function resetBoard() {
  const totalTiles = ROWS * COLS;
  board = [];
  for (let i = 1; i < totalTiles; i++) {
    board.push(i);
  }
  board.push(0); 
}

function render() {
  boardEl.innerHTML = '';
  for (let i = 0; i < board.length; i++) {
    const val = board[i];
    const tile = document.createElement('div');
    tile.className = 'tile shadow';
    
    if (val === 0) {
      tile.classList.add('tile--empty');
    } else {
      const colorIndex = (val - 1) % COLORS.length;
      const c = COLORS[colorIndex];
      tile.classList.add(c[0], c[1]);
      tile.textContent = val;
    }
    boardEl.appendChild(tile);
  }
}

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const ss = s % 60;
  let mStr = String(m).padStart(2, '0');
  let ssStr = String(ss).padStart(2, '0');
  return mStr + ':' + ssStr;
}

function startTimer() {
  stopTimer();
  sec = 0;
  timerEl.textContent = '00:00';
  timeLiveEl.textContent = '00:00';
  timerId = setInterval(function() {
    sec++;
    const t = fmtTime(sec);
    timerEl.textContent = t;
    timeLiveEl.textContent = t;
  }, 1000);
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function emptyIndex() {
  for (let i = 0; i < board.length; i++) {
    if (board[i] === 0) {
      return i;
    }
  }
}

function possibleMoves() {
  const idx = emptyIndex();
  const r = Math.floor(idx / COLS);
  const c = idx % COLS;
  const mv = [];
  if (c > 0) {
    mv.push('L');
  }
  if (c < COLS - 1) {
    mv.push('R');
  }
  if (r > 0) {
    mv.push('U');
  }
  if (r < ROWS - 1) {
    mv.push('D');
  }
  return mv;
}

function applyMove(dir, count) {
  const idx = emptyIndex();
  const r = Math.floor(idx / COLS);
  const c = idx % COLS;
  let swapIndex = -1;

  if (dir === 'L' && c > 0) {
    swapIndex = idx - 1;
  } else if (dir === 'R' && c < COLS - 1) {
    swapIndex = idx + 1;
  } else if (dir === 'U' && r > 0) {
    swapIndex = idx - COLS;
  } else if (dir === 'D' && r < ROWS - 1) {
    swapIndex = idx + COLS;
  }

  if (swapIndex !== -1) {
    const temp = board[idx];
    board[idx] = board[swapIndex];
    board[swapIndex] = temp;
    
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
    if (board[i] !== i + 1) {
      return false;
    }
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
  for (let i = 0; i < history.length; i++) {
    const h = history[i];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="px-3 py-2">${i + 1}</td>
      <td class="px-3 py-2">${h.steps}</td>
      <td class="px-3 py-2">${h.time}</td>
      <td class="px-3 py-2">${h.endAt.toLocaleString()}</td>
    `;
    historyBody.appendChild(tr);
  }
}

function resetGame() {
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

function startGame() {
  playing = true;
  btnStart.textContent = 'Kết thúc';
  resetBoard();
  shuffle(100);
  startTimer();
  render();
}

btnStart.addEventListener('click', function() {
  if (playing) {
    resetGame();
  } else {
    startGame();
  }
});

window.addEventListener('keydown', function(e) {
  if (!playing) return;
  const k = e.key.toLowerCase();
  let moved = false;
  if (k === 'a' || e.key === 'ArrowLeft') {
    moved = applyMove('L', true);
  } else if (k === 'd' || e.key === 'ArrowRight') {
    moved = applyMove('R', true);
  } else if (k === 'w' || e.key === 'ArrowUp') {
    moved = applyMove('U', true);
  } else if (k === 's' || e.key === 'ArrowDown') {
    moved = applyMove('D', true);
  }

  if (moved && isSolved()) {
    onWin();
  }
});

btnPlayAgain.addEventListener('click', function() {
  winToast.classList.add('hidden');
  winToast.classList.remove('flex');
  startGame();
});

btnCloseWin.addEventListener('click', function() {
  winToast.classList.add('hidden');
  winToast.classList.remove('flex');
});

resetBoard();
render();