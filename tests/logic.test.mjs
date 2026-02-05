import assert from "node:assert/strict";
import { createGame, setDirection, tick } from "../src/logic.js";

function fixedRng(values) {
  let i = 0;
  return () => {
    const value = values[i % values.length];
    i += 1;
    return value;
  };
}

// Movement advances the head and tail.
{
  const state = createGame({ rows: 5, cols: 5, rng: fixedRng([0]) });
  const next = tick(state);
  assert.equal(next.snake[0].x, state.snake[0].x + 1);
  assert.equal(next.snake[0].y, state.snake[0].y);
  assert.equal(next.snake.length, state.snake.length);
}

// Prevent reversing into itself.
{
  let state = createGame({ rows: 5, cols: 5, rng: fixedRng([0]) });
  state = setDirection(state, "left");
  const next = tick(state);
  assert.equal(next.direction, "right");
}

// Wall collision ends the game.
{
  let state = createGame({ rows: 3, cols: 3, rng: fixedRng([0]) });
  state = { ...state, snake: [{ x: 2, y: 1 }] };
  const next = tick(state);
  assert.equal(next.alive, false);
}

// Eating food grows the snake and increases score.
{
  let state = createGame({ rows: 5, cols: 5, rng: fixedRng([0]) });
  const head = state.snake[0];
  state = { ...state, food: { x: head.x + 1, y: head.y } };
  const next = tick(state);
  assert.equal(next.snake.length, state.snake.length + 1);
  assert.equal(next.score, state.score + 1);
}

// Food never spawns on the snake.
{
  const rng = fixedRng([0]);
  const state = createGame({ rows: 3, cols: 3, rng });
  const positions = new Set(state.snake.map((seg) => `${seg.x},${seg.y}`));
  assert.ok(!positions.has(`${state.food.x},${state.food.y}`));
}

console.log("All logic tests passed.");
