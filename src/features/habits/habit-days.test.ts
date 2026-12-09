import assert from "node:assert/strict";
import { test } from "node:test";
import { toggleHabitDay } from "./habit-days";

test("toggling a habit affects only the selected date", () => {
  const habits = [{ id: "read", name: "Читать", days: ["2026-12-06"] }];
  const marked = toggleHabitDay(habits, "read", "2026-12-07");
  assert.deepEqual(marked[0].days, ["2026-12-06", "2026-12-07"]);
  assert.deepEqual(toggleHabitDay(marked, "read", "2026-12-07"), habits);
});
