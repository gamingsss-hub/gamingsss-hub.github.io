
const COLORS = ["red", "green", "yellow", "blue"];

const COLOR_NAMES = {
  red: "Red Player",
  green: "Green Player",
  yellow: "Yellow Player",
  blue: "Blue Player"
};

const COLOR_HEX = {
  red: "#ed485a",
  green: "#25c982",
  yellow: "#f4c344",
  blue: "#458df7"
};

// 52-cell shared track, clockwise.
const TRACK = [
  [6,1],[6,2],[6,3],[6,4],[6,5],
  [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],
  [0,7],[0,8],
  [1,8],[2,8],[3,8],[4,8],[5,8],
  [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
  [7,14],[8,14],
  [8,13],[8,12],[8,11],[8,10],[8,9],
  [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
  [14,7],[14,6],
  [13,6],[12,6],[11,6],[10,6],[9,6],
  [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
  [7,0],[6,0]
];

const STARTS = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39
};

const SAFE_CELLS = [0,8,13,21,26,34,39,47];

const HOME_PATHS = {
  red: [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
  green: [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
  yellow: [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
  blue: [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]
};

let players = [];
let turn = 0;
let diceValue = 0;
let rolling = false;
let soundOn = true;
let gameOver = false;
let mode = "classic";

const $ = id => document.getElementById(id);

function toast(message) {
  const box = $("toast");
  box.textContent = message;
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 2300);
}

function sound(type) {
  if (!soundOn) return;

  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const frequencies = {
      click: 420,
      dice: 620,
      move: 520,
      capture: 260,
      win: 880
    };

    oscillator.frequency.value = frequencies[type] || 450;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.2);
    oscillator.onended = () => ctx.close();
  } catch (error) {
    console.warn("Audio unavailable", error);
  }
}

function activeColors() {
  const count = Number($("playerCount").value);
  return COLORS.slice(0, count);
}

function createPlayers() {
  players = activeColors().map(color => ({
    color,
    tokens: [-1,-1,-1,-1]
  }));

  if (mode === "team" && players.length !== 4) {
    mode = "classic";
    $("gameMode").value = "classic";
    toast("Team mode requires 4 players.");
  }

  turn = 0;
  diceValue = 0;
  gameOver = false;
}

function buildBoard() {
  const board = $("board");

  board.querySelectorAll(".cell,.token").forEach(el => el.remove());

  const cells = new Map();

  TRACK.forEach((position, index) => {
    const [r,c] = position;
    const key = `${r}-${c}`;

    if (!cells.has(key)) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.style.gridRow = r + 1;
      cell.style.gridColumn = c + 1;

      if (SAFE_CELLS.includes(index)) cell.classList.add("safe-cell");

      cells.set(key, cell);
      board.appendChild(cell);
    }
  });

  Object.entries(HOME_PATHS).forEach(([color,path]) => {
    path.forEach(([r,c]) => {
      const key = `${r}-${c}`;
      if (cells.has(key)) return;

      const cell = document.createElement("div");
      cell.className = `cell home-cell ${color}`;
      cell.style.gridRow = r + 1;
      cell.style.gridColumn = c + 1;
      cells.set(key,cell);
      board.appendChild(cell);
    });
  });

  TRACK.forEach(([r,c], index) => {
    const cell = cells.get(`${r}-${c}`);
    if (cell) {
      cell.dataset.track = index;
      cell.title = SAFE_CELLS.includes(index) ? "Safe cell" : "Track";
    }
  });

  Object.entries(HOME_PATHS).forEach(([color,path]) => {
    path.forEach(([r,c], index) => {
      const cell = cells.get(`${r}-${c}`);
      if (cell) {
        cell.dataset.home = color;
        cell.dataset.homeStep = index;
      }
    });
  });

  Object.entries({
    red:[1,1],green:[1,11],yellow:[11,11],blue:[11,1]
  }).forEach(([color,[r,c]]) => {
    const base = board.querySelector(`.${color}-base`);
    if (!base) return;

    base.innerHTML = `<div class="base-inner" data-base="${color}">
      <span>${COLOR_NAMES[color]}</span>
      <div class="base-slots">
        ${[0,1,2,3].map(i => `<button class="base-token ${color}" data-color="${color}" data-token="${i}" aria-label="${color} token ${i+1}"></button>`).join("")}
      </div>
    </div>`;
  });
}

function getGlobalPosition(color, progress) {
  return (STARTS[color] + progress) % 52;
}

function renderTokens() {
  document.querySelectorAll(".board-token").forEach(el => el.remove());

  players.forEach(player => {
    player.tokens.forEach((progress,index) => {
      const token = document.createElement("button");
      token.className = `board-token ${player.color}`;
      token.dataset.color = player.color;
      token.dataset.token = index;
      token.textContent = "●";
      token.title = `${COLOR_NAMES[player.color]} token ${index+1}`;

      if (progress === -1) {
        const base = document.querySelector(`.base-slots .base-token[data-color="${player.color}"][data-token="${index}"]`);
        if (base) {
          base.classList.add("occupied");
          base.onclick = () => selectToken(player.color,index);
        }
        return;
      }

      if (progress >= 57) return;

      let position;

      if (progress >= 52) {
        position = HOME_PATHS[player.color][progress - 52];
      } else {
        const trackIndex = getGlobalPosition(player.color,progress);
        position = TRACK[trackIndex];
      }

      const [r,c] = position;
      token.style.gridRow = r + 1;
      token.style.gridColumn = c + 1;
      token.onclick = () => selectToken(player.color,index);

      const currentPlayer = players[turn];
      const canMove = currentPlayer &&
        currentPlayer.color === player.color &&
        getLegalTokens().includes(index);

      if (canMove && diceValue > 0) token.classList.add("movable");

      $("board").appendChild(token);
    });
  });

  document.querySelectorAll(".base-token").forEach(el => {
    const color = el.dataset.color;
    const index = Number(el.dataset.token);
    const player = players.find(p => p.color === color);
    el.classList.toggle("occupied", player && player.tokens[index] === -1);
  });
}

function getLegalTokens() {
  if (!diceValue || !players[turn]) return [];

  return players[turn].tokens
    .map((progress,index) => ({progress,index}))
    .filter(({progress}) => {
      if (progress === -1) return diceValue === 6;
      if (progress >= 57) return false;
      return progress + diceValue <= 57;
    })
    .map(item => item.index);
}

function selectToken(color,index) {
  if (gameOver || rolling) return;

  if (players[turn].color !== color) {
    toast("Wait for your turn!");
    return;
  }

  if (!getLegalTokens().includes(index)) {
    toast("This token cannot move right now.");
    return;
  }

  moveToken(color,index);
}

async function moveToken(color,index) {
  const player = players.find(p => p.color === color);
  if (!player) return;

  let progress = player.tokens[index];

  if (progress === -1) {
    if (diceValue !== 6) return;
    progress = 0;
  } else {
    progress += diceValue;
  }

  player.tokens[index] = progress;
  sound("move");

  if (progress < 52) {
    const global = getGlobalPosition(color,progress);

    if (!SAFE_CELLS.includes(global)) {
      players.forEach(other => {
        if (other.color === color) return;

        other.tokens.forEach((otherProgress,otherIndex) => {
          if (otherProgress < 0 || otherProgress >= 52) return;

          if (getGlobalPosition(other.color,otherProgress) === global) {
            other.tokens[otherIndex] = -1;
            sound("capture");
            toast(`${COLOR_NAMES[color]} captured a token!`);
          }
        });
      });
    }
  }

  renderTokens();

  if (player.tokens.every(value => value >= 57)) {
    gameOver = true;
    $("turnName").textContent = `${COLOR_NAMES[color]} WINS!`;
    $("turnMessage").textContent = "🏆 Match completed!";
    $("rollBtn").disabled = true;
    sound("win");
    toast(`${COLOR_NAMES[color]} wins the match!`);
    return;
  }

  const extraTurn = diceValue === 6;
  diceValue = 0;

  if (!extraTurn) nextTurn();
  else toast("You rolled a 6! Roll again.");

  updateUI();
}

function nextTurn() {
  turn = (turn + 1) % players.length;
}

function updateUI() {
  const player = players[turn];
  if (!player) return;

  $("turnName").textContent = COLOR_NAMES[player.color];
  $("turnName").style.color = COLOR_HEX[player.color];
  $("turnMessage").textContent = diceValue
    ? `You rolled ${diceValue}. Select a highlighted token.`
    : "Roll the dice to begin!";

  $("rollBtn").disabled = rolling || gameOver || diceValue > 0;

  $("players").innerHTML = players.map((p,index) => `
    <div class="player ${index === turn ? "active" : ""}">
      <span class="player-dot" style="background:${COLOR_HEX[p.color]}"></span>
      ${COLOR_NAMES[p.color]}
      <br><small>${p.tokens.filter(v => v >= 57).length}/4 home</small>
    </div>
  `).join("");

  renderTokens();
}

async function rollDice() {
  if (rolling || gameOver || diceValue > 0) return;

  rolling = true;
  $("rollBtn").disabled = true;
  const dice = $("dice");
  const faces = ["⚀","⚁","⚂","⚃","⚄","⚅"];

  sound("dice");
  dice.classList.add("dice-rolling");

  for (let i=0;i<9;i++) {
    dice.textContent = faces[Math.floor(Math.random()*6)];
    await new Promise(resolve => setTimeout(resolve,65));
  }

  diceValue = Math.floor(Math.random()*6)+1;
  dice.textContent = faces[diceValue-1];
  dice.classList.remove("dice-rolling");

  rolling = false;

  const legal = getLegalTokens();

  if (!legal.length) {
    toast("No legal move. Turn passed.");
    diceValue = 0;
    nextTurn();
  } else if (legal.length === 1) {
    $("turnMessage").textContent = "One token can move. Select it!";
  } else {
    $("turnMessage").textContent = `You rolled ${diceValue}. Choose a token!`;
  }

  updateUI();
}

function startGame() {
  mode = $("gameMode").value;

  if (mode === "team" && Number($("playerCount").value) !== 4) {
    toast("Choose 4 players for 2 vs 2 mode.");
    return;
  }

  createPlayers();
  buildBoard();

  $("setupPanel").hidden = true;
  $("gameLayout").hidden = false;
  $("rollBtn").disabled = false;
  $("dice").textContent = "🎲";

  updateUI();
  toast(mode === "team" ? "Team match started!" : "Ludo match started!");
}

function resetGame() {
  $("gameLayout").hidden = true;
  $("setupPanel").hidden = false;
  $("rollBtn").disabled = false;
  $("dice").textContent = "🎲";
  createPlayers();
}

$("startBtn").addEventListener("click",startGame);
$("rollBtn").addEventListener("click",rollDice);
$("newGameBtn").addEventListener("click",resetGame);

$("homeBtn").addEventListener("click",() => {
  window.location.href = "../index.html";
});

$("soundBtn").addEventListener("click",() => {
  soundOn = !soundOn;
  $("soundBtn").textContent = soundOn ? "🔊 Sound ON" : "🔇 Sound OFF";
  if (soundOn) sound("click");
});

$("gameMode").addEventListener("change",() => {
  if ($("gameMode").value === "team") {
    $("playerCount").value = "4";
  }
});

$("playerCount").addEventListener("change",() => {
  if (Number($("playerCount").value) !== 4) {
    $("gameMode").value = "classic";
  }
});

createPlayers();
