import { createGame, setDirection, tick, reset } from "./logic.js";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const pauseBtn = document.getElementById("pause");
const dpad = document.querySelectorAll("[data-dir]");

const stateConfig = {
  rows: 20,
  cols: 20,
};

let state = createGame(stateConfig);
let paused = false;
let lastTime = 0;
const tickMs = 140;
let accumulator = 0;

function drawGrid() {
  const cellW = canvas.width / state.cols;
  const cellH = canvas.height / state.rows;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#e3dfd7";
  ctx.lineWidth = 1;

  for (let x = 0; x <= state.cols; x += 1) {
    ctx.beginPath();
    ctx.moveTo(x * cellW, 0);
    ctx.lineTo(x * cellW, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y <= state.rows; y += 1) {
    ctx.beginPath();
    ctx.moveTo(0, y * cellH);
    ctx.lineTo(canvas.width, y * cellH);
    ctx.stroke();
  }
}

function drawSnake() {
  const cellW = canvas.width / state.cols;
  const cellH = canvas.height / state.rows;

  ctx.fillStyle = "#1b1b1b";
  state.snake.forEach((seg, index) => {
    const inset = index === 0 ? 1 : 3;
    ctx.fillRect(
      seg.x * cellW + inset,
      seg.y * cellH + inset,
      cellW - inset * 2,
      cellH - inset * 2
    );
  });
}

function drawFood() {
  if (!state.food) return;
  const cellW = canvas.width / state.cols;
  const cellH = canvas.height / state.rows;

  ctx.fillStyle = "#c13b2a";
  ctx.beginPath();
  ctx.arc(
    state.food.x * cellW + cellW / 2,
    state.food.y * cellH + cellH / 2,
    Math.min(cellW, cellH) / 3,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function render() {
  drawGrid();
  drawFood();
  drawSnake();

  scoreEl.textContent = `Score: ${state.score}`;
  if (!state.alive) {
    statusEl.textContent = "Game over";
  } else if (paused) {
    statusEl.textContent = "Paused";
  } else {
    statusEl.textContent = "Running";
  }
}

function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const delta = timestamp - lastTime;
  lastTime = timestamp;

  if (!paused && state.alive) {
    accumulator += delta;
    while (accumulator >= tickMs) {
      state = tick(state);
      accumulator -= tickMs;
    }
  }

  render();
  requestAnimationFrame(loop);
}

function handleDirection(dir) {
  state = setDirection(state, dir);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowup" || key === "w") handleDirection("up");
  if (key === "arrowdown" || key === "s") handleDirection("down");
  if (key === "arrowleft" || key === "a") handleDirection("left");
  if (key === "arrowright" || key === "d") handleDirection("right");
  if (key === " ") {
    paused = !paused;
  }
});

restartBtn.addEventListener("click", () => {
  state = reset(state);
  paused = false;
});

pauseBtn.addEventListener("click", () => {
  paused = !paused;
});

for (const button of dpad) {
  button.addEventListener("click", () => {
    const dir = button.getAttribute("data-dir");
    handleDirection(dir);
  });
}

render();
requestAnimationFrame(loop);
