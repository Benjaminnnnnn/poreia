import assert from "node:assert/strict";
import { test } from "node:test";
import { moveStop } from "./moveStop";

test("moving lunch preserves the stop, day notes, and manual ordering", () => {
  const stop = (time: string) => ({
    id: time,
    time,
    location: "Kyoto",
    description: "Visit",
  });
  const lunch = { ...stop("12:30"), costEstimate: 2500 };
  const morning = stop("08:30"),
    tea = stop("15:30");
  const first = {
    day: 1,
    theme: "Lanes",
    notes: "Pack lightly",
    activities: [lunch],
  };
  const last = { day: 3, theme: "Gion", activities: [morning, tea] };
  const [from, to] = moveStop([first, last], first, lunch, 1);
  assert.deepEqual(from, { ...first, activities: [] });
  assert.deepEqual(to.activities, [morning, lunch, tea]);
  assert.deepEqual(last.activities, [morning, tea]);
  const manual = { ...last, activities: [tea, morning] };
  assert.deepEqual(moveStop([first, manual], first, lunch, 1)[1].activities, [
    tea,
    morning,
    lunch,
  ]);
});
