// GAME STATE
// Variables reference:
// https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/Variables

let gameState = null;
let gameStarted = false;
let paused = false;
let timer = null;


// LOAD SETTINGS FROM LAUNCHER
// sessionStorage:
// https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
// JSON.parse:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse
function loadSettings() {
  let data = JSON.parse(sessionStorage.getItem("mazeSettings"));

  if (!data) {
    alert("No settings found. Please go back to launcher.");
    return false;
  }

  gameState = {
    playerName: data.playerName,
    size: parseInt(data.mazeSize),
    difficulty: data.difficulty,
    theme: data.theme,

    lives: 3,
    steps: 0,
    score: 0,
    timeLeft: 60,
    bestScore: parseInt(localStorage.getItem("bestScore") || 0),

    maze: [],
    x: 0,
    y: 0
  };

  // parseInt reference:
  // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseInt

  if (gameState.difficulty === "easy") gameState.timeLeft = 90;
  if (gameState.difficulty === "medium") gameState.timeLeft = 60;
  if (gameState.difficulty === "hard") gameState.timeLeft = 40;

  if (gameState.difficulty === "easy") gameState.lives = 5;
  if (gameState.difficulty === "medium") gameState.lives = 3;
  if (gameState.difficulty === "hard") gameState.lives = 2;

  // DOM reference:
  // https://developer.mozilla.org/en-US/docs/Web/API/Document/getElementById
  document.getElementById("displayPlayer").textContent = gameState.playerName;
  document.getElementById("displayDifficulty").textContent = gameState.difficulty;
  document.getElementById("displayMazeSize").textContent =
    gameState.size + " x " + gameState.size;
  document.getElementById("displayTheme").textContent = gameState.theme;

  return true;
}


// UPDATE UI
// textContent reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent
function updateUI() {
  document.getElementById("displayLives").textContent = gameState.lives;
  document.getElementById("displaySteps").textContent = gameState.steps;
  document.getElementById("displayScore").textContent = gameState.score;
  document.getElementById("displayTimeLeft").textContent =
    gameState.timeLeft + " s";
  document.getElementById("displayBestScore").textContent =
    gameState.bestScore;
}


// GAME LOG SYSTEM (WITH TIME)
// Date reference:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date
function log(msg) {
  let logArea = document.getElementById("logArea");
  let div = document.createElement("div");

  let now = new Date();

  let time =
    now.getHours().toString().padStart(2, "0") + ":" +
    now.getMinutes().toString().padStart(2, "0") + ":" +
    now.getSeconds().toString().padStart(2, "0");

  div.textContent = `[${time}] ${msg}`;
  logArea.prepend(div);
}


// MAZE GENERATION
// Arrays reference:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array
// Math.random reference:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random
function generateMaze() {
  gameState.maze = [];

  for (let i = 0; i < gameState.size; i++) {
    let row = [];
    for (let j = 0; j < gameState.size; j++) {
      row.push("path");
    }
    gameState.maze.push(row);
  }

  gameState.maze[0][0] = "start";
  gameState.maze[gameState.size - 1][gameState.size - 1] = "exit";

  let obstacleCount = gameState.size * 2;
  if (gameState.difficulty === "medium") obstacleCount = gameState.size * 3;
  if (gameState.difficulty === "hard") obstacleCount = gameState.size * 4;

  // ================================
  // ADDED: trap scaling by difficulty
  // ================================
  let baseTrapChance = 0.2;

  if (gameState.difficulty === "medium") baseTrapChance = 0.35;
  if (gameState.difficulty === "hard") baseTrapChance = 0.55;

  for (let i = 0; i < obstacleCount; i++) {
    let x = Math.floor(Math.random() * gameState.size);
    let y = Math.floor(Math.random() * gameState.size);

    if (x === 0 && y === 0) continue;

    let type = Math.random();

    let isTrap = Math.random() < baseTrapChance;

    if (isTrap) {
      gameState.maze[x][y] = "trap";
    } else {
      gameState.maze[x][y] = "wall";
    }
  }
}


// DRAW MAZE
// createElement reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Document/createElement
// classList reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Element/classList
function drawMaze() {
  let board = document.getElementById("mazeBoard");

  board.innerHTML = "";
  board.className = "maze-board " + gameState.theme;
  board.style.gridTemplateColumns = `repeat(${gameState.size}, 30px)`;

  for (let i = 0; i < gameState.size; i++) {
    for (let j = 0; j < gameState.size; j++) {
      let cell = document.createElement("div");
      cell.classList.add("maze-cell");

      if (gameState.x === i && gameState.y === j) {
        cell.classList.add("player");
      } else {
        cell.classList.add(gameState.maze[i][j]);
      }

      board.appendChild(cell);
    }
  }
}


// START GAME
// setInterval reference:
// https://developer.mozilla.org/en-US/docs/Web/API/setInterval
document.getElementById("startBtn").onclick = function () {
  if (!loadSettings()) return;

  generateMaze();

  gameState.x = 0;
  gameState.y = 0;

  gameStarted = true;
  paused = false;

  updateUI();
  drawMaze();
  log("Game Started");

  clearInterval(timer);

  timer = setInterval(() => {
    if (!paused && gameStarted) {
      gameState.timeLeft--;
      updateUI();

      if (gameState.timeLeft <= 0) {
        clearInterval(timer);
        alert("Time Up!");
        gameStarted = false;
      }
    }
  }, 1000);
};


// PAUSE / RESUME
// Boolean reference:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean
document.getElementById("pauseBtn").onclick = function () {
  if (!gameStarted) return;

  paused = !paused;
  log(paused ? "Paused" : "Resumed");
};


// RESET GAME
// location.reload reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Location/reload
document.getElementById("resetBtn").onclick = function () {
  location.reload();
};


// SAVE GAME
// localStorage reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
// JSON.stringify reference:
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify
document.getElementById("saveBtn").onclick = function () {
  localStorage.setItem("savedGame", JSON.stringify(gameState));
  log("Game Saved");
};


// LOAD GAME
// localStorage.getItem reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Storage/getItem
document.getElementById("loadBtn").onclick = function () {
  let data = JSON.parse(localStorage.getItem("savedGame"));

  if (!data) {
    alert("No saved game found");
    return;
  }

  gameState = data;
  gameStarted = true;

  updateUI();
  drawMaze();
  log("Game Loaded");
};


// BACK TO SETTINGS
// https://developer.mozilla.org/en-US/docs/Web/API/Window/location
document.getElementById("backBtn").onclick = function () {
  window.location.href = "index.html";
};


// MOVEMENT
// KeyboardEvent reference:
// https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent
// addEventListener reference:
// https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener
document.addEventListener("keydown", function (e) {
  if (!gameStarted || paused) return;

  let x = gameState.x;
  let y = gameState.y;

  if (e.key === "ArrowUp") x--;
  if (e.key === "ArrowDown") x++;
  if (e.key === "ArrowLeft") y--;
  if (e.key === "ArrowRight") y++;

  if (x < 0 || y < 0 || x >= gameState.size || y >= gameState.size) {
    gameState.lives--;
    log("Boundary hit! -1 life");
    updateUI();
    return;
  }

  if (gameState.maze[x][y] === "wall") {
    log("Wall hit! Move blocked");
    return;
  }

  if (gameState.maze[x][y] === "trap") {
    gameState.lives--;
    log("Trap triggered! Life -1 (Lives left: " + gameState.lives + ")");
  }

  gameState.x = x;
  gameState.y = y;

  gameState.steps++;
  gameState.score++;

  updateUI();
  drawMaze();
  log("Moved");

  if (gameState.lives <= 0) {
    alert("Game Over!");
    gameStarted = false;
    clearInterval(timer);
    return;
  }

  if (x === gameState.size - 1 && y === gameState.size - 1) {
    alert("You've escaped :)");

    if (gameState.score > gameState.bestScore) {
      gameState.bestScore = gameState.score;
      localStorage.setItem("bestScore", gameState.bestScore);
    }

    gameState.x = 0;
    gameState.y = 0;

    generateMaze();
    drawMaze();
    updateUI();
    log("win");
  }
});