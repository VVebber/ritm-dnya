"use client";

import { useState, type FormEvent } from "react";
import { asDate, shortDate } from "../../shared/lib/dates";
import type { Habit } from "./habit-days";

interface HabitsProps {
  habits: Habit[];
  selected: string;
  onAdd: (habit: Habit) => void;
  onToggle: (id: string) => void;
}

export function Habits({ habits, selected, onAdd, onToggle }: HabitsProps) {
  const [habit, setHabit] = useState("");
  const date = asDate(selected);
  const complete = habits.filter(item => item.days.includes(selected)).length;

  function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = habit.trim();
    if (!name) return;
    onAdd({ id: crypto.randomUUID(), name, days: [] });
    setHabit("");
  }

  return <section className="panel habits">
    <div className="section-head"><div className="section-title"><span className="icon blue" aria-hidden>✓</span><h2>Привычки</h2></div>
      <span className="pill">{shortDate.format(date)}</span>
    </div>
    <div className="progress-title"><span>Выполнено</span><strong>{complete} из {habits.length}</strong></div>
    <progress aria-label="Выполнено привычек" value={complete} max={habits.length || 1} />
    <div className="habit-list">
      {!habits.length && <div className="empty"><strong>Пока нет привычек</strong><p>Добавьте первую, чтобы отмечать её выполнение в календаре.</p></div>}
      {habits.map(item => <label className="habit" key={item.id}>
        <input type="checkbox" checked={item.days.includes(selected)} onChange={() => onToggle(item.id)} />
        <span>{item.name}</span>
      </label>)}
    </div>
    <form className="add-form" onSubmit={addHabit}>
      <input aria-label="Название привычки" placeholder="Например, читать 15 минут" maxLength={70} value={habit} onChange={event => setHabit(event.target.value)} required />
      <button className="solid" disabled={!habit.trim()}>Добавить</button>
    </form>
    {!!habits.length && <details className="history"><summary>История выполнения</summary>
      {habits.map(item => <div key={item.id}><strong>{item.name}</strong>
        <p>{[...item.days].sort().reverse().map(key => asDate(key).toLocaleDateString("ru")).join(", ") || "Пока нет отметок"}</p>
      </div>)}
    </details>}
  </section>;
}
