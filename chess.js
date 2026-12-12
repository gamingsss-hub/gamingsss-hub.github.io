
const game = new Chess();

const $ = id => document.getElementById(id);

const START_TIME = 30;

const SYMBOLS = {
  w: { K:"♔", Q:"♕", R:"♖", B:"♗", N:"♘", P:"♙" },
  b: { K:"♚", Q:"♛", R:"♜", B:"♝", N:"♞", P:"♟" }
};

let mode = "ai";
let playerColor = "w";
let depth = 2;
let selected = null;
let legalMoves = [];
let flipped = false;
let deadline = 0;
let timer = null;
let lastTick = -1;
let audioContext = null;
let aiThinking = false;
let gameToken = 0;
let lastMove = null;
let pendingPromotion = null;

// Firebase configuration: replace these values with your own.
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_FIREBASE_APP_ID"
};

let firebaseReady = false;
let currentUid = null;
let roomRef = null;
let roomCode = "";
let roomColor = null;
let roomListener = null;
let syncing = false;

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2500);
}

// Sound engine
function sound(freq, duration=.1, type="sine", volume=.04) {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();

    if(audioContext.state === "suspended") audioContext.resume();

    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.type = type;
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      .001,
      audioContext.currentTime + duration
    );

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.start();
    osc.stop(audioContext.currentTime + duration);
  } catch(e) {}
}

function moveSound(capture=false) {
  sound(capture ? 300 : 520, .1, "triangle");
}

function tickSound() {
  sound(880, .07, "square", .025);
}

function timeoutSound() {
  sound(180, .35, "sawtooth");
}

// Render board
function renderBoard() {
  const board = $("chessBoard");
  board.innerHTML = "";

  const ranks = flipped
    ? [1,2,3,4,5,6,7,8]
    : [8,7,6,5,4,3,2,1];

  const files = flipped
    ? ["h","g","f","e","d","c","b","a"]
    : ["a","b","c","d","e","f","g","h"];

  ranks.forEach((rank, row) => {
    files.forEach((file, col) => {

      const square = file + rank;
      const piece = game.get(square);

      const btn = document.createElement("button");

      btn.className =
        "square " + ((row + col) % 2 === 0 ? "light" : "dark");

      if(selected === square) btn.classList.add("selected");

      if(lastMove && (lastMove.from === square || lastMove.to === square)) {
        btn.classList.add("last-move");
      }

      if(legalMoves.some(m => m.to === square)) {
        btn.classList.add("legal");
        if(piece) btn.classList.add("capture");
      }

      if(piece) {
        const span = document.createElement("span");
        span.className = "piece " + (piece.color === "w" ? "white" : "black");
        span.textContent = SYMBOLS[piece.color][piece.type];
        btn.appendChild(span);
      }

      btn.addEventListener("click", () => squareClick(square));

      board.appendChild(btn);
    });
  });

  renderHistory();
  renderStatus();
  updateLabels();
}

function renderHistory() {
  const list = $("moveList");
  const moves = game.history();

  $("moveCount").textContent = Math.ceil(moves.length / 2) + " MOVES";

  list.innerHTML = "";

  if(!moves.length) {
    list.innerHTML = '<p class="empty-moves">Your moves will appear here.</p>';
    return;
  }

  for(let i=0; i<moves.length; i+=2) {
    const row = document.createElement("div");
    row.className = "move-row";

    const no = document.createElement("span");
    no.className = "move-no";
    no.textContent = (Math.floor(i/2)+1) + ".";

    const white = document.createElement("span");
    white.textContent = moves[i] || "";

    const black = document.createElement("span");
    black.textContent = moves[i+1] || "";

    row.append(no, white, black);
    list.appendChild(row);
  }

  list.scrollTop = list.scrollHeight;
}

function updateLabels() {
  if(mode === "ai") {
    $("topName").textContent = playerColor === "w" ? "Computer" : "You";
    $("bottomName").textContent = playerColor === "w" ? "You" : "Computer";
    $("topAvatar").textContent = playerColor === "w" ? "♟" : "♙";
    $("bottomAvatar").textContent = playerColor === "w" ? "♙" : "♟";
    $("topSub").textContent = playerColor === "w" ? "Black pieces" : "White pieces";
    $("bottomSub").textContent = playerColor === "w" ? "White pieces" : "Black pieces";
  } else {
    $("topName").textContent = "Opponent";
    $("bottomName").textContent = "You";
  }
}

function renderStatus() {
  let message = "";

  if(game.in_checkmate()) {
    message = "Checkmate!";
  } else if(game.in_stalemate()) {
    message = "Draw — stalemate.";
  } else if(game.in_draw()) {
    message = "Game drawn.";
  } else {
    message = (game.turn() === "w" ? "White" : "Black") + " to move";
    if(game.in_check()) message += " — Check!";
  }

  $("statusTitle").textContent = game.game_over()
    ? "Game Over"
    : "Chess Arena";

  $("statusText").textContent = message;

  if(game.game_over()) stopTimer();
}

// Click square
function squareClick(square) {
  if(game.game_over() || aiThinking || syncing) return;

  if(mode === "ai" && game.turn() !== playerColor) return;

  if(mode === "online" && roomColor !== game.turn()) {
    toast("Wait for your turn.");
    return;
  }

  const piece = game.get(square);

  if(selected) {
    const options = legalMoves.filter(m => m.to === square);

    if(options.length) {
      if(options.some(m => m.flags.includes("p"))) {
        showPromotion(options);
      } else {
        commitMove({from:selected, to:square});
      }
      return;
    }
  }

  if(piece && piece.color === game.turn()) {
    selected = square;
    legalMoves = game.moves({square, verbose:true});
  } else {
    selected = null;
    legalMoves = [];
  }

  renderBoard();
}

// Pawn promotion
function showPromotion(options) {
  pendingPromotion = options;

  const choices = $("promotionChoices");
  choices.innerHTML = "";

  options.forEach(move => {
    const btn = document.createElement("button");

    btn.textContent = SYMBOLS[game.turn()][move.promotion.toUpperCase()];

    btn.onclick = () => {
      $("promotionModal").classList.add("hidden");
      commitMove({
        from: move.from,
        to: move.to,
        promotion: move.promotion
      });
    };

    choices.appendChild(btn);
  });

  $("promotionModal").classList.remove("hidden");
}

// Make move
function commitMove(move, remote=false) {
  const target = game.get(move.to);

  const result = game.move(move);
  if(!result) return;

  lastMove = {from:result.from, to:result.to};

  selected = null;
  legalMoves = [];

  moveSound(!!target || result.flags.includes("e"));

  resetTimer();
  renderBoard();

  if(!remote && mode === "online") {
    publishRoomState();
  }

  if(game.game_over()) {
    stopTimer();
    toast("Game finished!");
    return;
  }

  if(mode === "ai" && game.turn() !== playerColor) {
    scheduleAI();
  }
}

// Accurate timer: uses actual elapsed time, not interval count.
function resetTimer() {
  clearInterval(timer);

  deadline = Date.now() + START_TIME * 1000;
  lastTick = -1;

  timer = setInterval(updateTimer, 100);

  updateTimer();
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
  deadline = 0;
}

function updateTimer() {
  if(!deadline || game.game_over()) return;

  const remaining = Math.max(0, deadline - Date.now());
  const seconds = Math.ceil(remaining / 1000);

  const active = game.turn() === "b" ? $("topClock") : $("bottomClock");
  const inactive = game.turn() === "b" ? $("bottomClock") : $("topClock");

  active.textContent = "00:" + String(seconds).padStart(2,"0");
  inactive.textContent = "00:30";

  active.classList.toggle("low-time", seconds <= 10);
  inactive.classList.remove("low-time");

  $("timerBar").style.width =
    (remaining / (START_TIME * 1000) * 100) + "%";

  if(seconds <= 10 && seconds > 0 && seconds !== lastTick) {
    lastTick = seconds;
    tickSound();
  }

  if(remaining <= 0) {
    stopTimer();
    timeoutSound();
    automaticMove();
  }
}

// Time out = random legal move
function automaticMove() {
  if(game.game_over()) return;

  if(mode === "online" && roomColor !== game.turn()) {
    toast("Opponent's clock expired. Waiting for room update.");
    return;
  }

  const moves = game.moves({verbose:true});

  if(!moves.length) return;

  const move = moves[Math.floor(Math.random() * moves.length)];

  commitMove({
    from:move.from,
    to:move.to,
    promotion:move.promotion
  });

  toast("Time up! Automatic move played.");
}

// Basic local chess AI with minimax and alpha-beta pruning
const VALUES = {
  p:100,
  n:320,
  b:335,
  r:500,
  q:900,
  k:20000
};

function evaluate(position) {
  let score = 0;
  const board = position.board();

  for(let r=0; r<8; r++) {
    for(let c=0; c<8; c++) {
      const p = board[r][c];
      if(!p) continue;

      const sign = p.color === "w" ? 1 : -1;
      const center = 3.5 -
        (Math.abs(3.5-r) + Math.abs(3.5-c)) / 2;

      score += sign * (VALUES[p.type] + center * 5);
    }
  }

  return score;
}

function minimax(position, depthLeft, alpha, beta, maximizing) {
  if(depthLeft === 0 || position.game_over()) {
    if(position.in_checkmate()) {
      return maximizing ? -100000 : 100000;
    }
    return evaluate(position);
  }

  const moves = position.moves({verbose:true});

  if(maximizing) {
    let best = -Infinity;

    for(const move of moves) {
      position.move({
        from:move.from,
        to:move.to,
        promotion:move.promotion
      });

      best = Math.max(
        best,
        minimax(position, depthLeft-1, alpha, beta, false)
      );

      position.undo();

      alpha = Math.max(alpha, best);
      if(beta <= alpha) break;
    }

    return best;
  }

  let best = Infinity;

  for(const move of moves) {
    position.move({
      from:move.from,
      to:move.to,
      promotion:move.promotion
    });

    best = Math.min(
      best,
      minimax(position, depthLeft-1, alpha, beta, true)
    );

    position.undo();

    beta = Math.min(beta, best);
    if(beta <= alpha) break;
  }

  return best;
}

function chooseAIMove(level) {
  const moves = game.moves({verbose:true});

  if(!moves.length) return null;

  const maximizing = game.turn() === "w";

  let bestScore = maximizing ? -Infinity : Infinity;
  let bestMoves = [];

  for(const move of moves) {
    const clone = new Chess(game.fen());

    clone.move({
      from:move.from,
      to:move.to,
      promotion:move.promotion
    });

    const score = minimax(
      clone,
      level-1,
      -Infinity,
      Infinity,
      !maximizing
    );

    if(
      (maximizing && score > bestScore) ||
      (!maximizing && score < bestScore)
    ) {
      bestScore = score;
      bestMoves = [move];
    } else if(score === bestScore) {
      bestMoves.push(move);
    }
  }

  const pick = bestMoves[Math.floor(Math.random()*bestMoves.length)];

  return {
    from:pick.from,
    to:pick.to,
    promotion:pick.promotion
  };
}

function scheduleAI() {
  aiThinking = true;

  $("statusText").textContent = "Computer is thinking...";

  const token = gameToken;

  setTimeout(() => {
    if(token !== gameToken || mode !== "ai" || game.game_over()) {
      aiThinking = false;
      return;
    }

    const move = chooseAIMove(depth);

    aiThinking = false;

    if(move) commitMove(move);
  }, 250);
}

// New game
function newGame() {
  gameToken++;

  stopTimer();

  game.reset();

  selected = null;
  legalMoves = [];
  lastMove = null;
  aiThinking = false;

  if(mode === "ai") {
    playerColor = $("playerColor").value;
    depth = Number($("difficulty").value);
    flipped = playerColor === "b";
  }

  renderBoard();
  resetTimer();

  if(mode === "ai" && playerColor === "b") {
    scheduleAI();
  }
}

// Mode switch
function setMode(next) {
  if(mode === "online" && next !== "online") {
    leaveRoom();
  }

  mode = next;

  document.querySelectorAll(".mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });

  $("aiPanel").classList.toggle("hidden", mode !== "ai");
  $("onlinePanel").classList.toggle("hidden", mode !== "online");

  newGame();
}

// Firebase
function initFirebase() {
  if(!window.firebase || firebaseConfig.apiKey.startsWith("YOUR_")) {
    $("onlineHelp").textContent =
      "Add Firebase configuration in chess.js to enable online rooms.";
    return;
  }

  try {
    if(!firebase.apps.length) firebase.initializeApp(firebaseConfig);

    firebaseReady = true;

    firebase.auth().signInAnonymously()
      .then(credential => {
        currentUid = credential.user.uid;
      })
      .catch(error => toast(error.message));

  } catch(error) {
    toast("Firebase initialization failed.");
  }
}

function randomCode() {
  return Math.random().toString(36).slice(2,8).toUpperCase();
}

async function createRoom() {
  if(!firebaseReady) {
    toast("Firebase configuration missing.");
    return;
  }

  if(!currentUid) {
    toast("Connecting. Please try again.");
    return;
  }

  leaveRoom();

  game.reset();

  roomColor = "w";
  roomCode = randomCode();

  roomRef = firebase.database().ref("chessRooms/" + roomCode);

  try {
    await roomRef.set({
      white:currentUid,
      black:"",
      pgn:"",
      fen:game.fen(),
      status:"waiting"
    });

    $("roomCodeText").textContent = roomCode;
    $("roomResult").classList.remove("hidden");

    attachRoomListener();
    renderBoard();
    resetTimer();

    toast("Room created!");
  } catch(error) {
    toast("Could not create room.");
  }
}

async function joinRoom() {
  if(!firebaseReady || !currentUid) {
    toast("Firebase is not ready.");
    return;
  }

  const code = $("joinCode").value.trim().toUpperCase();

  if(!/^[A-Z0-9]{6}$/.test(code)) {
    toast("Enter a valid six-character code.");
    return;
  }

  leaveRoom();

  roomCode = code;
  roomRef = firebase.database().ref("chessRooms/" + code);

  try {
    const result = await roomRef.transaction(data => {
      if(!data || data.status !== "waiting" || data.black) return;

      data.black = currentUid;
      data.status = "playing";

      return data;
    });

    if(!result.committed) {
      toast("Room not found or already full.");
      roomRef = null;
      return;
    }

    roomColor = "b";
    flipped = true;

    attachRoomListener();
    renderBoard();
    resetTimer();

    toast("Joined room!");
  } catch(error) {
    toast("Could not join room.");
  }
}

function attachRoomListener() {
  if(!roomRef) return;

  if(roomListener) roomRef.off("value", roomListener);

  roomListener = snapshot => {
    const data = snapshot.val();

    if(!data) return;

    if(data.pgn !== undefined && data.pgn !== game.pgn()) {
      syncing = true;

      if(data.pgn) game.load_pgn(data.pgn);
      else game.reset();

      lastMove = game.history({verbose:true}).slice(-1)[0] || null;

      syncing = false;

      renderBoard();
      resetTimer();
    }
  };

  roomRef.on("value", roomListener);
}

async function publishRoomState() {
  if(!roomRef || !roomColor) return;

  try {
    await roomRef.update({
      pgn:game.pgn(),
      fen:game.fen(),
      turn:game.turn(),
      status:game.game_over() ? "finished" : "playing"
    });
  } catch(error) {
    toast("Move sync failed.");
  }
}

function leaveRoom() {
  if(roomRef && roomListener) {
    roomRef.off("value", roomListener);
  }

  roomRef = null;
  roomListener = null;
  roomCode = "";
  roomColor = null;
  $("roomResult").classList.add("hidden");
}

// Undo
function undoMove() {
  if(mode !== "ai" || !game.history().length) return;

  game.undo();

  if(game.history().length && game.turn() !== playerColor) {
    game.undo();
  }

  lastMove = game.history({verbose:true}).slice(-1)[0] || null;

  renderBoard();
  resetTimer();
}

// Event listeners
document.addEventListener("DOMContentLoaded", () => {

  $("difficulty").addEventListener("change", () => {
    depth = Number($("difficulty").value);
  });

  $("playerColor").addEventListener("change", newGame);

  document.querySelectorAll(".mode-btn").forEach(btn => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  $("newGameBtn").addEventListener("click", newGame);

  $("undoBtn").addEventListener("click", undoMove);

  $("flipBtn").addEventListener("click", () => {
    flipped = !flipped;
    renderBoard();
  });

  $("createRoomBtn").addEventListener("click", createRoom);

  $("joinRoomBtn").addEventListener("click", joinRoom);

  $("copyCodeBtn").addEventListener("click", async () => {
    if(!roomCode) return;

    try {
      await navigator.clipboard.writeText(roomCode);
      toast("Room code copied!");
    } catch(error) {
      toast("Copy failed.");
    }
  });

  $("promotionModal").addEventListener("click", event => {
    if(event.target.id === "promotionModal") {
      $("promotionModal").classList.add("hidden");
    }
  });

  initFirebase();

  renderBoard();
  resetTimer();
});
