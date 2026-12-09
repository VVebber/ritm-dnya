"use client";

import { useState } from "react";
import { asDate, dateKey, longDate } from "../../shared/lib/dates";

const monthFormat = new Intl.DateTimeFormat("ru", { month: "long", year: "numeric" });
const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

interface CalendarProps {
  today: string;
  selected: string;
  markedDays: ReadonlySet<string>;
  onSelect: (date: string) => void;
}

export function Calendar({ today, selected, markedDays, onSelect }: CalendarProps) {
  const [month, setMonth] = useState(today.slice(0, 7));
  const monthDate = asDate(month + "-01");
  const year = monthDate.getFullYear();
  const monthIndex = monthDate.getMonth();
  const offset = (monthDate.getDay() + 6) % 7;
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const slots = Math.ceil((offset + count) / 7) * 7;
  function moveMonth(step: number) {
    setMonth(dateKey(new Date(year, monthIndex + step, 1)).slice(0, 7));
  }

  return <section className="panel">
  <div className="section-head"><div className="section-title"><span className="icon mint" aria-hidden>▦</span><h2>Календарь</h2></div>
    <button className="quiet" onClick={() => { onSelect(today); setMonth(today.slice(0, 7)); }}>Сегодня</button>
  </div>
  <div className="month"><strong>{monthFormat.format(monthDate)}</strong><div className="arrows">
    <button aria-label="Предыдущий месяц" onClick={() => moveMonth(-1)}>‹</button>
    <button aria-label="Следующий месяц" onClick={() => moveMonth(1)}>›</button>
  </div></div>
  <div className="calendar-grid">{weekdays.map(day => <span className="weekday" key={day}>{day}</span>)}
    {Array.from({ length: slots }, (_, index) => {
      const day = new Date(year, monthIndex, index - offset + 1);
      const key = dateKey(day);
      const marked = markedDays.has(key);
      return <button key={key} className={day.getMonth() === monthIndex ? "" : "outside"}
          aria-label={longDate.format(day)} aria-pressed={key === selected} aria-current={key === today ? "date" : undefined}
          onClick={() => { onSelect(key); setMonth(key.slice(0, 7)); }}>
          {day.getDate()}{marked && <i aria-hidden />}
        </button>;
      })}
    </div>
  </section>;
}
