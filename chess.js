
"use strict";

/* ==========================================
   TOOLORA AI - PREMIUM CHESS ARENA
   Chess Rules: chess.js 0.10.3
   Computer Engine: Stockfish 16
========================================== */

const $ = id => document.getElementById(id);

if (typeof Chess === "undefined") {
  throw new Error("chess.js library is not loaded. Check chess.html.");
}

/* ==========================================
   GAME STATE
========================================== */

const game = new Chess();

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

let stockfish = null;
let engineReady = false;
let engineFailed = false;
let searchStarted = false;

let engineWaitTimer = null;
let engineSearchTimer = null;

const FILES = ["a","b","c","d","e","f","g","h"];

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

/* ==========================================
   STOCKFISH ENGINE
========================================== */

function clearEngineTimers() {
  clearTimeout(engineWaitTimer);
  clearTimeout(engineSearchTimer);

  engineWaitTimer = null;
  engineSearchTimer = null;
}

function loadEngine() {
  clearEngineTimers();

  if (stockfish) {
    stockfish.terminate();
    stockfish = null;
  }

  engineReady = false;
  engineFailed = false;
  searchStarted = false;

  try {
    const workerScript = `
      importScripts(
        "https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish.js"
      );
    `;

    const blob = new Blob(
      [workerScript],
      {type:"application/javascript"}
    );

    const workerURL = URL.createObjectURL(blob);

    stockfish = new Worker(workerURL);

    URL.revokeObjectURL(workerURL);

    const currentWorker = stockfish;

    currentWorker.onmessage = event => {
      if (currentWorker !== stockfish) return;

      let message = event.data;

      if (typeof message !== "string") {
        message = message?.data ?? "";
      }

      message = String(message);

      if (message.includes("uciok")) {
        currentWorker.postMessage("isready");
        return;
      }

      if (message.includes("readyok")) {
        engineReady = true;
        clearTimeout(engineWaitTimer);

        if (thinking && !searchStarted) {
          startEngineSearch();
        }

        return;
      }

      if (message.startsWith("bestmove")) {
        handleEngineMove(message);
      }
    };

    currentWorker.onerror = error => {
      if (currentWorker !== stockfish) return;

      console.warn("Stockfish engine unavailable:",error);

      engineFailed = true;
      engineReady = false;
      searchStarted = false;

      clearEngineTimers();

      currentWorker.terminate();
      stockfish = null;

      if (thinking && !gameEnded) {
        fallbackMove();
      }
    };

    currentWorker.postMessage("uci");

  } catch (error) {
    console.warn("Stockfish initialization failed:",error);

    engineFailed = true;

    if (thinking) fallbackMove();
  }
}

/* ==========================================
   COMPUTER MOVE REQUEST
========================================== */

function requestComputerMove() {
  if (
    mode !== "computer" ||
    gameEnded ||
    game.game_over() ||
    !thinking ||
    game.turn() === humanColor
  ) {
    return;
  }

  if (engineFailed || !stockfish) {
    fallbackMove();
    return;
  }

  if (engineReady) {
    startEngineSearch();
    return;
  }

  clearTimeout(engineWaitTimer);

  engineWaitTimer = setTimeout(() => {
    if (!thinking || gameEnded || engineReady) return;

    console.warn("Stockfish initialization timeout.");

    engineFailed = true;

    if (stockfish) {
      stockfish.terminate();
      stockfish = null;
    }

    fallbackMove();

  },10000);
}

function startEngineSearch() {
  if (
    !thinking ||
    gameEnded ||
    !engineReady ||
    !stockfish ||
    searchStarted
  ) {
    return;
  }

  searchStarted = true;

  const depth = Number($("difficulty").value);

  try {
    stockfish.postMessage("ucinewgame");
    stockfish.postMessage("position fen " + game.fen());
    stockfish.postMessage("go depth " + depth);

    clearTimeout(engineSearchTimer);

    engineSearchTimer = setTimeout(() => {
      if (!thinking || !searchStarted) return;

      console.warn("Stockfish search timeout.");

      searchStarted = false;
      engineFailed = true;

      if (stockfish) {
        stockfish.terminate();
        stockfish = null;
      }

      fallbackMove();

    },30000);

  } catch (error) {
    console.warn("Stockfish search error:",error);

    searchStarted = false;
    engineFailed = true;
    fallbackMove();
  }
}

/* ==========================================
   HANDLE STOCKFISH RESPONSE
========================================== */

function handleEngineMove(message) {
  if (
    !thinking ||
    gameEnded ||
    mode !== "computer" ||
    !searchStarted
  ) {
    return;
  }

  clearTimeout(engineSearchTimer);

  searchStarted = false;

  const match = message.match(
    /bestmove\s+([a-h][1-8][a-h][1-8][qrbn]?)/
  );

  if (!match) {
    thinking = false;
    fallbackMove();
    return;
  }

  const uci = match[1];

  const moveObject = {
    from:uci.substring(0,2),
    to:uci.substring(2,4)
  };

  if (uci.length === 5) {
    moveObject.promotion = uci[4];
  }

  const result = game.move(moveObject);

  if (!result) {
    thinking = false;
    fallbackMove();
    return;
  }

  thinking = false;

  finishMove(result);
}

/* ==========================================
   FALLBACK AI
========================================== */

function evaluatePosition(chess) {
  if (chess.in_checkmate()) {
    return chess.turn() === "w" ? -100000 : 100000;
  }

  let score = 0;
  const board = chess.board();

  for (let r=0;r<8;r++) {
    for (let c=0;c<8;c++) {
      const piece = board[r][c];

      if (!piece) continue;

      const value = PIECE_VALUES[piece.type];

      const center =
        3.5 - Math.abs(3.5-c) -
        Math.abs(3.5-r);

      let bonus = 0;

      if (piece.type === "p") {
        bonus = (piece.color === "w" ? 6-r : r-1)*7;
      }

      if (piece.type === "n") bonus = center*8;
      if (piece.type === "b") bonus = center*4;

      score += (piece.color === "w" ? 1 : -1) *
        (value + bonus);
    }
  }

  return score;
}

function minimax(chess,depth,alpha,beta) {
  if (chess.game_over()) {
    return evaluatePosition(chess);
  }

  if (depth === 0) {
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

function fallbackMove() {
  if (
    !thinking ||
    gameEnded ||
    mode !== "computer" ||
    game.turn() === humanColor
  ) {
    return;
  }

  const moves = game.moves({verbose:true});

  if (!moves.length) {
    thinking = false;
    checkGameOver();
    updateUI();
    return;
  }

  const difficulty = Number($("difficulty").value);

  let chosen = null;

  // EASY: Random legal move.
  if (difficulty === 1) {
    chosen = moves[Math.floor(Math.random()*moves.length)];
  }

  // MEDIUM: One-ply evaluation.
  else if (difficulty === 5) {
    let bestScore = game.turn() === "w"
      ? -Infinity : Infinity;

    for (const move of moves) {
      const next = new Chess(game.fen());

      next.move({
        from:move.from,
        to:move.to,
        promotion:move.promotion || "q"
      });

      const score = evaluatePosition(next);

      if (
        game.turn() === "w"
          ? score > bestScore
          : score < bestScore
      ) {
        bestScore = score;
        chosen = move;
      }
    }
  }

  // HARD: Two-ply minimax with alpha-beta pruning.
  else {
    let bestScore = game.turn() === "w"
      ? -Infinity : Infinity;

    for (const move of moves) {
      const next = new Chess(game.fen());

      next.move({
        from:move.from,
        to:move.to,
        promotion:move.promotion || "q"
      });

      const score = minimax(
        next,1,-Infinity,Infinity
      );

      if (
        game.turn() === "w"
          ? score > bestScore
          : score < bestScore
      ) {
        bestScore = score;
        chosen = move;
      }
    }
  }

  if (!chosen) chosen = moves[0];

  const result = game.move({
    from:chosen.from,
    to:chosen.to,
    promotion:chosen.promotion || "q"
  });

  if (result) {
    thinking = false;
    finishMove(result);
  }
}

/* ==========================================
   BOARD RENDERING
========================================== */

function renderBoard() {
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

function renderCoordinates() {
  const ranks = flipped
    ? [1,2,3,4,5,6,7,8]
    : [8,7,6,5,4,3,2,1];

  const fileNames = flipped
    ? ["h","g","f","e","d","c","b","a"]
    : FILES;

  $("rankCoords").innerHTML =
    ranks.map(n => `<span>${n}</span>`).join("");

  $("fileCoords").innerHTML =
    fileNames.map(n => `<span>${n}</span>`).join("");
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

function makeMove(from,to,promotion) {
  if (gameEnded || thinking) return;

  let result;

  try {
    result = game.move({
      from,
      to,
      ...(promotion ? {promotion} : {})
    });
  } catch (error) {
    console.warn("Illegal move:",error);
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

      makeMove(
        pendingPromotion.from,
        pendingPromotion.to,
        type
      );
    });

    container.appendChild(button);
  });

  $("promotionModal").classList.add("show");
}

/* ==========================================
   FINISH MOVE AND AI TURN
========================================== */

function finishMove(move) {
  thinking = false;

  lastMove = {
    from:move.from,
    to:move.to
  };

  playSound(move.captured ? "capture" : "move");

  updateUI();

  if (checkGameOver()) return;

  if (
    mode === "computer" &&
    game.turn() !== humanColor
  ) {
    thinking = true;

    updateUI();

    setTimeout(() => {
      requestComputerMove();
    },250);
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
   GAME STATUS
========================================== */

function updateUI() {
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
      ? "YOUR TURN" : "WHITE";

  $("blackClock").textContent =
    turn==="b" && !gameEnded
      ? "YOUR TURN" : "BLACK";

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

  clearEngineTimers();

  let title = "GAME OVER";
  let message = "The game has ended.";
  let icon = "♟";

  if (game.in_checkmate()) {
    const winner = game.turn()==="w"
      ? "Black" : "White";

    title = winner.toUpperCase() + " WINS!";
    message = "Checkmate! " + winner +
      " wins the game.";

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
  },350);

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

  $("gameOverModal").classList.remove("show");

  gameEnded = false;
  selected = null;
  legalTargets = [];
  pendingPromotion = null;

  clearEngineTimers();

  // Undo the AI response and the previous human move.
  // If AI has just opened the game, undo only one move.
  const undoCount =
    mode === "computer" &&
    game.turn() === humanColor &&
    game.history().length >= 2
      ? 2 : 1;

  for (let i=0;i<undoCount;i++) {
    game.undo();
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
}

/* ==========================================
   RESTART
========================================== */

function resetGame() {
  clearEngineTimers();

  game.reset();

  selected = null;
  legalTargets = [];
  lastMove = null;
  pendingPromotion = null;

  thinking = false;
  gameEnded = false;

  $("promotionModal").classList.remove("show");
  $("restartModal").classList.remove("show");
  $("gameOverModal").classList.remove("show");

  $("whiteName").textContent =
    mode==="computer" && humanColor==="w"
      ? "You (White)" : "White Player";

  $("blackName").textContent =
    mode==="computer" && humanColor==="b"
      ? "You (Black)" : "Black Player";

  $("whiteLabel").textContent =
    mode==="computer" && humanColor==="w"
      ? "You play White" : "White side";

  $("blackLabel").textContent =
    mode==="computer" && humanColor==="b"
      ? "You play Black" : "Black side";

  // Restart the worker so old engine responses
  // cannot interfere with the new game.
  loadEngine();

  updateUI();

  if (mode==="computer" && humanColor==="b") {
    thinking = true;

    updateUI();

    setTimeout(requestComputerMove,300);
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
   BUTTON EVENTS
========================================== */

$("undoBtn").addEventListener("click",undoMove);

$("flipBtn").addEventListener("click",() => {
  flipped = !flipped;
  renderBoard();
});

$("soundBtn").addEventListener("click",() => {
  soundOn = !soundOn;

  $("soundBtn").textContent =
    soundOn ? "♫ Sound: ON" : "♫ Sound: OFF";
});

$("restartBtn").addEventListener("click",() => {
  $("restartModal").classList.add("show");
});

$("cancelRestart").addEventListener("click",() => {
  $("restartModal").classList.remove("show");
});

$("confirmRestart").addEventListener("click",resetGame);

$("playAgainBtn").addEventListener("click",resetGame);

$("newGameBtn").addEventListener("click",resetGame);

document.querySelectorAll(".mode-btn").forEach(button => {
  button.addEventListener("click",() => {
    mode = button.dataset.mode;

    document.querySelectorAll(".mode-btn").forEach(btn => {
      btn.classList.toggle("active",btn===button);
    });

    $("aiSettings").style.display =
      mode==="computer" ? "block" : "none";

    resetGame();
  });
});

$("colorSelect").addEventListener("change",event => {
  humanColor = event.target.value;
  resetGame();
});

/* ==========================================
   INITIALIZE
========================================== */

function initializeGame() {
  if (typeof Chess === "undefined") {
    $("gameStatus").textContent =
      "Chess library not loaded. Refresh the page.";

    return;
  }

  humanColor = $("colorSelect").value;

  $("aiSettings").style.display = "block";

  updateUI();
  loadEngine();
}

initializeGame();
