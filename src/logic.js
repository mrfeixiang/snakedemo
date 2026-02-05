export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createGame({ rows = 20, cols = 20, rng = Math.random } = {}) {
  const start = {
    rows,
    cols,
    rng,
    snake: [
      { x: Math.floor(cols / 2), y: Math.floor(rows / 2) },
      { x: Math.floor(cols / 2) - 1, y: Math.floor(rows / 2) },
    ],
    direction: "right",
    nextDirection: "right",
    food: null,
    score: 0,
    alive: true,
  };

  return placeFood(start);
}

export function setDirection(state, dir) {
  if (!DIRECTIONS[dir]) return state;
  if (state.snake.length > 1 && OPPOSITE[dir] === state.direction) {
    return state;
  }

  return { ...state, nextDirection: dir };
}

export function tick(state) {
  if (!state.alive) return state;

  const direction = state.nextDirection;
  const head = state.snake[0];
  const move = DIRECTIONS[direction];
  const nextHead = { x: head.x + move.x, y: head.y + move.y };

  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.cols ||
    nextHead.y >= state.rows;
  if (hitWall) {
    return { ...state, alive: false, direction };
  }

  const hitSelf = state.snake.some(
    (segment, index) => index > 0 && segment.x === nextHead.x && segment.y === nextHead.y
  );
  if (hitSelf) {
    return { ...state, alive: false, direction };
  }

  let grew = false;
  let nextSnake = [nextHead, ...state.snake];
  if (state.food && nextHead.x === state.food.x && nextHead.y === state.food.y) {
    grew = true;
  } else {
    nextSnake = nextSnake.slice(0, -1);
  }

  let nextState = {
    ...state,
    snake: nextSnake,
    direction,
    nextDirection: direction,
    score: grew ? state.score + 1 : state.score,
  };

  if (grew) {
    nextState = placeFood(nextState);
  }

  return nextState;
}

export function reset(state) {
  return createGame({ rows: state.rows, cols: state.cols, rng: state.rng });
}

export function placeFood(state) {
  const taken = new Set(state.snake.map((seg) => `${seg.x},${seg.y}`));
  const open = [];

  for (let y = 0; y < state.rows; y += 1) {
    for (let x = 0; x < state.cols; x += 1) {
      if (!taken.has(`${x},${y}`)) {
        open.push({ x, y });
      }
    }
  }

  if (open.length === 0) {
    return { ...state, food: null, alive: false };
  }

  const index = Math.floor(state.rng() * open.length);
  return { ...state, food: open[index] };
}
