"use client";

import { useEffect, useState } from "react";
import type { DayResult } from "../features/entertainment";
import type { Habit } from "../features/habits";
import type { Profile } from "../features/profile";
import { dateKey } from "../shared/lib/dates";
import type { Votes } from "../shared/types/news";

type StoredDashboard = Profile & {
  habits: Habit[];
  results: Record<string, DayResult>;
  votes: Votes;
};

const storageKey = "ritm-dnya:v1";
const defaults: StoredDashboard = { birth: "", interests: [], habits: [], results: {}, votes: {} };

export function useDashboardStorage() {
  const [data, setData] = useState(defaults);
  const [today, setToday] = useState("");
  const [selected, setSelected] = useState("");
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    const key = dateKey(new Date());
    setToday(key);
    setSelected(key);
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setData({ ...defaults, ...JSON.parse(raw) });
    } catch {
      setStorageError("Не удалось прочитать сохранённые данные.");
    }
  }, []);

  useEffect(() => {
    if (!today) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      setStorageError("Браузер заблокировал сохранение данных.");
    }
  }, [data, today]);

  return { today, selected, setSelected, data, setData, storageError };
}
