
"use strict";

const boardEl = document.getElementById("board");
const trayEl = document.getElementById("pieceTray");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("bestScore");
const overlay = document.getElementById("gameOverlay");
const finalScoreEl = document.getElementById("finalScore");

const SIZE = 10;
const BEST_KEY = "toolora_block_puzzle_best";

let board = [];
let pieces = [];
let score = 0;
let best = Number(localStorage.getItem(BEST_KEY)) || 0;
let selectedPiece = -1;
let soundOn = true;
let audioContext = null;
let drag = null;

const SHAPES = [
  [[0,0]],
  [[0,0],[0,1]],
  [[0,0],[1,0]],
  [[0,0],[0,1],[0,2]],
  [[0,0],[1,0],[2,0]],
  [[0,0],[0,1],[1,0],[1,1]],
  [[0,0],[0,1],[0,2],[1,0]],
  [[0,0],[1,0],[2,0],[2,1]],
  [[0,0],[0,1],[0,2],[1,1]],
  [[0,0],[1,0],[1,1],[2,1]],
  [[0,1],[1,0],[1,1],[1,2]],
  [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[0,1],[0,2],[0,3]],
  [[0,0],[1,0],[2,0],[3,0],[4,0]],
  [[0,0],[0,1],[0,2],[0,3],[0,4]],
  [[0,0],[1,0],[2,0],[2,1],[2,2]],
  [[0,0],[0,1],[1,1],[1,2]]
];

function makeBoard() {
  board = Array.from({length: SIZE}, () => Array(SIZE).fill(0));
}

function randomPiece() {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return {
    shape: shape.map(([r,c]) => [r,c]),
    used: false
  };
}

function makePieces() {
  pieces = [randomPiece(), randomPiece(), randomPiece()];
  selectedPiece = -1;
  renderTray();
}

function renderBoard(preview = null) {
  boardEl.innerHTML = "";

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;
      cell.setAttribute("role", "gridcell");

      if (board[r][c]) cell.classList.add("filled");

      if (preview && preview.cells.some(([pr,pc]) => pr === r && pc === c)) {
        cell.classList.add(preview.valid ? "preview-valid" : "preview-invalid");
      }

      boardEl.appendChild(cell);
    }
  }
}

function renderTray() {
  trayEl.innerHTML = "";

  pieces.forEach((piece, index) => {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = "piece-slot";
    slot.setAttribute("aria-label", `Select block ${index + 1}`);

    if (piece.used) slot.classList.add("used");
    if (selectedPiece === index) slot.classList.add("selected");

    if (!piece.used) {
      const maxR = Math.max(...piece.shape.map(p => p[0])) + 1;
      const maxC = Math.max(...piece.shape.map(p => p[1])) + 1;

      const grid = document.createElement("div");
      grid.className = "piece-grid";
      grid.style.gridTemplateColumns = `repeat(${maxC}, auto)`;
      grid.style.gridTemplateRows = `repeat(${maxR}, auto)`;

      for (let r = 0; r < maxR; r++) {
        for (let c = 0; c < maxC; c++) {
          const block = document.createElement("div");
          block.className = "piece-block";

          if (!piece.shape.some(([pr,pc]) => pr === r && pc === c)) {
            block.style.visibility = "hidden";
          }

          grid.appendChild(block);
        }
      }

      slot.appendChild(grid);
    }

    slot.addEventListener("click", () => {
      if (piece.used || overlay.classList.contains("hidden") === false) return;
      selectedPiece = selectedPiece === index ? -1 : index;
      renderTray();
      renderBoard();
    });

    slot.addEventListener("pointerdown", event => {
      if (piece.used) return;
      drag = { index };
      slot.setPointerCapture?.(event.pointerId);
    });

    slot.addEventListener("pointerup", event => {
      if (!drag || drag.index !== index) return;

      const target = document.elementFromPoint(event.clientX, event.clientY);
      const cell = target?.closest(".cell");

      if (cell) {
        placePiece(index, Number(cell.dataset.row), Number(cell.dataset.col));
      }

      drag = null;
    });

    trayEl.appendChild(slot);
  });
}

function canPlace(shape, row, col) {
  return shape.every(([r,c]) => {
    const nr = row + r;
    const nc = col + c;

    return nr >= 0 && nr < SIZE &&
           nc >= 0 && nc < SIZE &&
           board[nr][nc] === 0;
  });
}

function getPlacementCells(shape, row, col) {
  return shape.map(([r,c]) => [row+r, col+c]);
}

function placePiece(index, row, col) {
  const piece = pieces[index];

  if (!piece || piece.used || !canPlace(piece.shape, row, col)) {
    playSound(150, 0.08);
    return false;
  }

  piece.shape.forEach(([r,c]) => {
    board[row+r][col+c] = 1;
  });

  piece.used = true;
  selectedPiece = -1;

  score += piece.shape.length;

  const cleared = clearLines();
  score += cleared * 10;

  updateScore();
  playSound(520, 0.08);

  if (pieces.every(p => p.used)) {
    makePieces();
  } else {
    renderTray();
  }

  renderBoard();

  if (isGameOver()) {
    showGameOver();
  }

  return true;
}

function clearLines() {
  const fullRows = [];
  const fullCols = [];

  for (let r = 0; r < SIZE; r++) {
    if (board[r].every(cell => cell === 1)) fullRows.push(r);
  }

  for (let c = 0; c < SIZE; c++) {
    if (board.every(row => row[c] === 1)) fullCols.push(c);
  }

  fullRows.forEach(r => {
    for (let c = 0; c < SIZE; c++) board[r][c] = 0;
  });

  fullCols.forEach(c => {
    for (let r = 0; r < SIZE; r++) board[r][c] = 0;
  });

  return fullRows.length + fullCols.length;
}

function isGameOver() {
  const available = pieces.filter(p => !p.used);

  return available.every(piece => {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (canPlace(piece.shape, r, c)) return false;
      }
    }
    return true;
  });
}

function showGameOver() {
  finalScoreEl.textContent = score;
  overlay.classList.remove("hidden");
  playSound(180, 0.3);
}

function updateScore() {
  scoreEl.textContent = score;

  if (score > best) {
    best = score;
    localStorage.setItem(BEST_KEY, best);
  }

  bestEl.textContent = best;
}

function playSound(frequency, duration) {
  if (!soundOn) return;

  try {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();

    if (audioContext.state === "suspended") audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.value = 0.07;

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    // Sound is optional; gameplay continues without it.
  }
}

function resetGame() {
  score = 0;
  makeBoard();
  makePieces();
  overlay.classList.add("hidden");
  updateScore();
  renderBoard();
}

function showPreview(row, col) {
  if (selectedPiece < 0) return;

  const piece = pieces[selectedPiece];
  if (!piece || piece.used) return;

  const cells = getPlacementCells(piece.shape, row, col);
  const valid = canPlace(piece.shape, row, col);

  renderBoard({cells, valid});
}

boardEl.addEventListener("click", event => {
  const cell = event.target.closest(".cell");
  if (!cell || selectedPiece < 0) return;

  placePiece(
    selectedPiece,
    Number(cell.dataset.row),
    Number(cell.dataset.col)
  );
});

boardEl.addEventListener("pointermove", event => {
  if (selectedPiece < 0) return;

  const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest(".cell");
  if (!cell) return;

  showPreview(Number(cell.dataset.row), Number(cell.dataset.col));
});

boardEl.addEventListener("pointerleave", () => renderBoard());

document.getElementById("restartBtn").addEventListener("click", resetGame);
document.getElementById("playAgainBtn").addEventListener("click", resetGame);

document.getElementById("soundBtn").addEventListener("click", event => {
  soundOn = !soundOn;
  event.currentTarget.textContent = soundOn ? "🔊" : "🔇";
  if (soundOn) playSound(500, 0.1);
});

document.getElementById("fullscreenBtn").addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    alert("Fullscreen is not supported by this browser.");
  }
});

bestEl.textContent = best;
resetGame();
