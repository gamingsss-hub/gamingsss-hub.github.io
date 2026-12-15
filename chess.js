
"use strict";

/* ==========================================
   TOOLORA AI - CHESS ARENA
   Chess Rules: chess.js 0.10.3
========================================== */

const $ = id => document.getElementById(id);

const boardEl = $("board");

const pieceNames = {
  w: "White",
  b: "Black"
};

const PIECES = {
  wk:"♔", wq:"♕", wr:"♖", wb:"♗", wn:"♘", wp:"♙",
  bk:"♚", bq:"♛", br:"♜", bb:"♝", bn:"♞", bp:"♟"
};

const PIECE_VALUES = {
  p:100,
  n:320,
  b:330,
  r:500,
  q:900,
  k:20000
};

const FILES = ["a","b","c","d","e","f","g","h"];

let game = null;

let mode = "computer";
let humanColor = "w";
let flipped = false;

let selected = null;
let legalTargets = [];
let lastMove = null;

let thinking = false;
let gameEnded = false;
let pendingPromotion = null;

let soundOn = true;
let audioContext = null;

let aiTimer = null;
let gameToken = 0;

/* ==========================================
   LIBRARY CHECK
========================================== */

function initializeGame() {

  if (typeof Chess === "undefined") {
    $("gameStatus").textContent =
      "Chess library failed to load. Check your internet connection and refresh.";

    boardEl.innerHTML =
      '<div class="library-error">Chess library could not load.</div>';

    return;
  }

  game = new Chess();

  humanColor = $("colorSelect").value;

  updatePlayerNames();
  updateUI();

  if (mode === "computer" && humanColor === "b") {
    startComputerTurn();
  }
}

/* ==========================================
   BOARD RENDERING
========================================== */

function renderBoard() {

  if (!game || !boardEl) return;

  boardEl.innerHTML = "";

  const position = game.board();

  const rows = flipped
    ? [7,6,5,4,3,2,1,0]
    : [0,1,2,3,4,5,6,7];

  const cols = flipped
    ? [7,6,5,4,3,2,1,0]
    : [0,1,2,3,4,5,6,7];

  rows.forEach((r,visualRow) => {

    cols.forEach((c,visualCol) => {

      const squareName = FILES[c] + (8-r);
      const piece = position[r][c];

      const square = document.createElement("button");

      square.type = "button";

      square.className = "square " +
        ((r+c)%2===0 ? "light" : "dark");

      square.dataset.square = squareName;

      square.setAttribute("role","gridcell");

      square.setAttribute(
        "aria-label",
        squareName + (piece
          ? " " + piece.color + " " + piece.type
          : " empty")
      );

      if (selected === squareName) {
        square.classList.add("selected");
      }

      if (
        lastMove &&
        (
          lastMove.from === squareName ||
          lastMove.to === squareName
        )
      ) {
        square.classList.add("last-move");
      }

      if (
        game.in_check() &&
        piece &&
        piece.type === "k" &&
        piece.color === game.turn()
      ) {
        square.classList.add("in-check");
      }

      if (piece) {

        const span = document.createElement("span");

        span.className = "piece " +
          (piece.color === "w" ? "white" : "black");

        span.textContent =
          PIECES[piece.color + piece.type];

        square.appendChild(span);
      }

      if (legalTargets.includes(squareName)) {

        const marker = document.createElement("span");

        marker.className = piece
          ? "capture-hint"
          : "move-dot";

        square.appendChild(marker);
      }

      if (visualCol === 0) {

        const rank = document.createElement("span");

        rank.className = "coord rank-coord";
        rank.textContent = 8-r;

        square.appendChild(rank);
      }

      if (visualRow === 7) {

        const file = document.createElement("span");

        file.className = "coord file-coord";
        file.textContent = FILES[c];

        square.appendChild(file);
      }

      square.addEventListener("click",() => {
        handleSquareClick(squareName);
      });

      boardEl.appendChild(square);

    });

  });

  renderCoordinates();
}

/* ==========================================
   BOARD COORDINATES
========================================== */

function renderCoordinates() {

  const ranks = flipped
    ? [1,2,3,4,5,6,7,8]
    : [8,7,6,5,4,3,2,1];

  const files = flipped
    ? ["h","g","f","e","d","c","b","a"]
    : FILES;

  $("rankCoords").innerHTML =
    ranks.map(n => `<span>${n}</span>`).join("");

  $("fileCoords").innerHTML =
    files.map(n => `<span>${n}</span>`).join("");
}

/* ==========================================
   PLAYER INPUT
========================================== */

function isHumanTurn() {

  return mode === "human" ||
    game.turn() === humanColor;

}

function handleSquareClick(squareName) {

  if (
    !game ||
    gameEnded ||
    thinking ||
    pendingPromotion ||
    !isHumanTurn()
  ) {
    return;
  }

  const piece = game.get(squareName);

  if (selected) {

    const available = game.moves({
      square:selected,
      verbose:true
    });

    const targetMoves = available.filter(
      move => move.to === squareName
    );

    if (targetMoves.length) {

      const promotionMove = targetMoves.find(
        move => move.promotion
      );

      if (promotionMove) {
        showPromotion(selected,squareName);
        return;
      }

      makeMove(selected,squareName);
      return;
    }

  }

  if (piece && piece.color === game.turn()) {

    selected = squareName;

    legalTargets = game.moves({
      square:selected,
      verbose:true
    }).map(move => move.to);

  } else {

    selected = null;
    legalTargets = [];

  }

  renderBoard();
}

/* ==========================================
   MAKE MOVE
========================================== */

function makeMove(from,to,promotion) {

  if (!game || gameEnded || thinking) return;

  let result;

  try {

    result = game.move({
      from,
      to,
      promotion:promotion || "q"
    });

  } catch (error) {

    console.warn("Move error:",error);
    return;

  }

  if (!result) return;

  pendingPromotion = null;
  selected = null;
  legalTargets = [];

  $("promotionModal").classList.remove("show");

  finishMove(result);
}

/* ==========================================
   PAWN PROMOTION
========================================== */

function showPromotion(from,to) {

  pendingPromotion = {from,to};

  const color = game.turn();

  const choices = ["q","r","b","n"];

  const container = $("promotionOptions");

  container.innerHTML = "";

  choices.forEach(type => {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = PIECES[color+type];
    button.title = type.toUpperCase();

    button.addEventListener("click",() => {

      if (!pendingPromotion) return;

      const move = pendingPromotion;

      makeMove(move.from,move.to,type);

    });

    container.appendChild(button);

  });

  $("promotionModal").classList.add("show");
}

/* ==========================================
   COMPUTER AI EVALUATION
========================================== */

function evaluatePosition(chess) {

  if (chess.in_checkmate()) {
    return chess.turn() === "w"
      ? -100000
      : 100000;
  }

  if (chess.in_draw()) return 0;

  let score = 0;

  const board = chess.board();

  for (let r=0;r<8;r++) {

    for (let c=0;c<8;c++) {

      const piece = board[r][c];

      if (!piece) continue;

      const value = PIECE_VALUES[piece.type];

      const center =
        3.5 -
        Math.abs(3.5-c) -
        Math.abs(3.5-r);

      let bonus = 0;

      if (piece.type === "p") {
        bonus =
          (piece.color === "w" ? 6-r : r-1)*7;
      }

      if (piece.type === "n") {
        bonus = center*8;
      }

      if (piece.type === "b") {
        bonus = center*4;
      }

      score +=
        (piece.color === "w" ? 1 : -1) *
        (value + bonus);

    }

  }

  return score;
}

/* ==========================================
   MINIMAX AI
========================================== */

function minimax(chess,depth,alpha,beta) {

  if (chess.game_over() || depth === 0) {
    return evaluatePosition(chess);
  }

  const moves = chess.moves({verbose:true});

  if (chess.turn() === "w") {

    let best = -Infinity;

    for (const move of moves) {

      const next = new Chess(chess.fen());

      next.move({
        from:move.from,
        to:move.to,
        promotion:move.promotion || "q"
      });

      best = Math.max(
        best,
        minimax(next,depth-1,alpha,beta)
      );

      alpha = Math.max(alpha,best);

      if (beta <= alpha) break;

    }

    return best;

  }

  let best = Infinity;

  for (const move of moves) {

    const next = new Chess(chess.fen());

    next.move({
      from:move.from,
      to:move.to,
      promotion:move.promotion || "q"
    });

    best = Math.min(
      best,
      minimax(next,depth-1,alpha,beta)
    );

    beta = Math.min(beta,best);

    if (beta <= alpha) break;

  }

  return best;
}

/* ==========================================
   COMPUTER MOVE
========================================== */

function chooseComputerMove() {

  const moves = game.moves({verbose:true});

  if (!moves.length) return null;

  const difficulty = Number($("difficulty").value);

  // Easy: Random legal move
  if (difficulty === 1) {

    return moves[
      Math.floor(Math.random()*moves.length)
    ];

  }

  // Medium: Evaluate each possible move
  // Hard: Search one additional reply layer

  let chosen = null;

  let bestScore = game.turn() === "w"
    ? -Infinity
    : Infinity;

  const searchDepth = difficulty === 3 ? 2 : 1;

  for (const move of moves) {

    const next = new Chess(game.fen());

    next.move({
      from:move.from,
      to:move.to,
      promotion:move.promotion || "q"
    });

    const score = minimax(
      next,
      searchDepth,
      -Infinity,
      Infinity
    );

    const better =
      game.turn() === "w"
        ? score > bestScore
        : score < bestScore;

    if (better) {
      bestScore = score;
      chosen = move;
    }

  }

  return chosen || moves[0];
}

function startComputerTurn() {

  if (
    mode !== "computer" ||
    gameEnded ||
    game.game_over() ||
    game.turn() === humanColor
  ) {
    return;
  }

  thinking = true;

  updateUI();

  const currentToken = gameToken;

  aiTimer = setTimeout(() => {

    if (
      currentToken !== gameToken ||
      !thinking ||
      gameEnded
    ) {
      return;
    }

    const move = chooseComputerMove();

    if (!move) {
      thinking = false;
      checkGameOver();
      updateUI();
      return;
    }

    const result = game.move({
      from:move.from,
      to:move.to,
      promotion:move.promotion || "q"
    });

    thinking = false;

    if (result) {
      finishMove(result);
    } else {
      updateUI();
    }

  },350);

}

/* ==========================================
   FINISH MOVE
========================================== */

function finishMove(move) {

  thinking = false;

  lastMove = {
    from:move.from,
    to:move.to
  };

  selected = null;
  legalTargets = [];

  playSound(move.captured ? "capture" : "move");

  updateUI();

  if (checkGameOver()) return;

  if (
    mode === "computer" &&
    game.turn() !== humanColor
  ) {
    startComputerTurn();
  }

}

/* ==========================================
   MOVE HISTORY
========================================== */

function renderHistory() {

  const history = game.history();

  const container = $("moveList");

  if (!history.length) {

    container.innerHTML =
      '<div class="empty-history">Your moves will appear here.</div>';

    return;
  }

  let html = "";

  for (let i=0;i<history.length;i+=2) {

    const white = history[i] || "";
    const black = history[i+1] || "";

    html += `
      <div class="move-row">
        <span class="move-number">${Math.floor(i/2)+1}.</span>

        <span class="san ${i===history.length-1?"latest":""}">
          ${white}
        </span>

        <span class="san ${i+1===history.length-1?"latest":""}">
          ${black}
        </span>
      </div>
    `;

  }

  container.innerHTML = html;

  container.scrollTop = container.scrollHeight;
}

/* ==========================================
   UPDATE UI
========================================== */

function updateUI() {

  if (!game) return;

  renderBoard();
  renderHistory();

  const turn = game.turn();
  const check = game.in_check();

  if (thinking) {

    $("gameStatus").textContent =
      "Computer is thinking...";

  } else if (check) {

    $("gameStatus").textContent =
      pieceNames[turn] + " is in check!";

  } else {

    $("gameStatus").textContent =
      pieceNames[turn] + " to move";

  }

  $("checkStatus").textContent =
    check ? "CHECK!" : "";

  $("statusDot").style.background =
    check ? "#ff596d" : "#20c997";

  $("whitePlayer").classList.toggle(
    "active-player",
    turn==="w" && !gameEnded
  );

  $("blackPlayer").classList.toggle(
    "active-player",
    turn==="b" && !gameEnded
  );

  $("whiteClock").textContent =
    turn==="w" && !gameEnded
      ? "YOUR TURN"
      : "WHITE";

  $("blackClock").textContent =
    turn==="b" && !gameEnded
      ? "YOUR TURN"
      : "BLACK";

  $("undoBtn").disabled =
    game.history().length===0 || thinking;

  $("moveCount").textContent =
    game.history().length + " MOVES";
}

/* ==========================================
   GAME OVER
========================================== */

function checkGameOver() {

  if (!game.game_over()) {
    gameEnded = false;
    return false;
  }

  gameEnded = true;
  thinking = false;

  clearTimeout(aiTimer);

  let title = "GAME OVER";
  let message = "The game has ended.";
  let icon = "♟";

  if (game.in_checkmate()) {

    const winner = game.turn()==="w"
      ? "Black"
      : "White";

    title = winner.toUpperCase() + " WINS!";

    message =
      "Checkmate! " + winner + " wins the game.";

    icon = "♛";

  } else if (game.in_stalemate()) {

    title = "STALEMATE";
    message = "The game ended in a draw.";

  } else if (game.in_threefold_repetition()) {

    title = "DRAW";
    message = "Threefold repetition.";

  } else if (game.insufficient_material()) {

    title = "DRAW";
    message = "Insufficient material.";

  } else if (game.in_draw()) {

    title = "DRAW";
    message = "The game ended in a draw.";

  }

  $("resultIcon").textContent = icon;
  $("resultTitle").textContent = title;
  $("resultText").textContent = message;

  updateUI();

  setTimeout(() => {
    $("gameOverModal").classList.add("show");
  },300);

  return true;
}

/* ==========================================
   UNDO
========================================== */

function undoMove() {

  if (
    thinking ||
    game.history().length===0
  ) {
    return;
  }

  clearTimeout(aiTimer);

  gameToken++;

  $("gameOverModal").classList.remove("show");

  gameEnded = false;

  selected = null;
  legalTargets = [];
  pendingPromotion = null;

  $("promotionModal").classList.remove("show");

  let undoCount = 1;

  if (
    mode === "computer" &&
    game.history().length >= 2
  ) {
    undoCount = 2;
  }

  for (let i=0;i<undoCount;i++) {
    if (!game.undo()) break;
  }

  const history = game.history({verbose:true});

  lastMove = null;

  if (history.length) {

    const previous = history[history.length-1];

    lastMove = {
      from:previous.from,
      to:previous.to
    };

  }

  updateUI();

  // If the player undoes after an AI opening,
  // the game returns to the player's turn.
  if (
    mode === "computer" &&
    game.turn() !== humanColor
  ) {
    startComputerTurn();
  }

}

/* ==========================================
   PLAYER NAMES
========================================== */

function updatePlayerNames() {

  $("whiteName").textContent =
    mode==="computer" && humanColor==="w"
      ? "You (White)"
      : mode==="computer"
        ? "Computer (White)"
        : "White Player";

  $("blackName").textContent =
    mode==="computer" && humanColor==="b"
      ? "You (Black)"
      : mode==="computer"
        ? "Computer (Black)"
        : "Black Player";

  $("whiteLabel").textContent =
    mode==="computer" && humanColor==="w"
      ? "You play White"
      : "White side";

  $("blackLabel").textContent =
    mode==="computer" && humanColor==="b"
      ? "You play Black"
      : "Black side";
}

/* ==========================================
   RESET GAME
========================================== */

function resetGame() {

  clearTimeout(aiTimer);

  gameToken++;

  if (!game) return;

  game.reset();

  selected = null;
  legalTargets = [];
  lastMove = null;

  thinking = false;
  gameEnded = false;
  pendingPromotion = null;

  $("promotionModal").classList.remove("show");
  $("restartModal").classList.remove("show");
  $("gameOverModal").classList.remove("show");

  humanColor = $("colorSelect").value;

  updatePlayerNames();

  updateUI();

  if (
    mode === "computer" &&
    humanColor === "b"
  ) {
    startComputerTurn();
  }

}

/* ==========================================
   SOUND
========================================== */

function playSound(type) {

  if (!soundOn) return;

  try {

    const AudioCtx =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AudioCtx) return;

    if (!audioContext) {
      audioContext = new AudioCtx();
    }

    if (audioContext.state==="suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();

    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const now = audioContext.currentTime;

    const frequency =
      type==="capture" ? 240 : 420;

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
      frequency,now
    );

    oscillator.frequency.exponentialRampToValueAtTime(
      frequency*.55,now+.09
    );

    gain.gain.setValueAtTime(.07,now);

    gain.gain.exponentialRampToValueAtTime(
      .001,now+.13
    );

    oscillator.start(now);
    oscillator.stop(now+.14);

  } catch (error) {

    console.warn("Sound unavailable:",error);

  }

}

/* ==========================================
   FULLSCREEN
========================================== */

async function toggleFullscreen() {

  const frame = $("boardFrame");

  try {

    if (!document.fullscreenElement) {

      if (frame.requestFullscreen) {
        await frame.requestFullscreen();
      } else if (frame.webkitRequestFullscreen) {
        frame.webkitRequestFullscreen();
      }

    } else {

      if (document.exitFullscreen) {
        await document.exitFullscreen();
      }

    }

  } catch (error) {

    console.warn("Fullscreen unavailable:",error);

    $("gameStatus").textContent =
      "Fullscreen is not supported by this browser.";

  }

}

function updateFullscreenButton() {

  $("fullscreenBtn").textContent =
    document.fullscreenElement
      ? "✕ Exit Fullscreen"
      : "⛶ Fullscreen";

}

/* ==========================================
   BUTTON EVENTS
========================================== */

$("undoBtn").addEventListener("click",undoMove);

$("flipBtn").addEventListener("click",() => {

  flipped = !flipped;

  renderBoard();

});

$("fullscreenBtn").addEventListener(
  "click",
  toggleFullscreen
);

document.addEventListener(
  "fullscreenchange",
  updateFullscreenButton
);

$("soundBtn").addEventListener("click",() => {

  soundOn = !soundOn;

  $("soundBtn").textContent =
    soundOn
      ? "♫ Sound: ON"
      : "♫ Sound: OFF";

});

$("restartBtn").addEventListener("click",() => {

  $("restartModal").classList.add("show");

});

$("cancelRestart").addEventListener("click",() => {

  $("restartModal").classList.remove("show");

});

$("confirmRestart").addEventListener(
  "click",
  resetGame
);

$("playAgainBtn").addEventListener(
  "click",
  resetGame
);

$("newGameBtn").addEventListener(
  "click",
  resetGame
);

/* ==========================================
   GAME MODE
========================================== */

document.querySelectorAll(".mode-btn").forEach(button => {

  button.addEventListener("click",() => {

    mode = button.dataset.mode;

    document.querySelectorAll(".mode-btn").forEach(btn => {

      btn.classList.toggle(
        "active",
        btn === button
      );

    });

    $("aiSettings").style.display =
      mode === "computer"
        ? "block"
        : "none";

    resetGame();

  });

});

/* ==========================================
   COLOR SELECTION
========================================== */

$("colorSelect").addEventListener("change",() => {

  humanColor = $("colorSelect").value;

  resetGame();

});

/* ==========================================
   DIFFICULTY
========================================== */

$("difficulty").addEventListener("change",() => {

  // New difficulty applies to the next computer move.

});

/* ==========================================
   INITIALIZE
========================================== */

initializeGame();
