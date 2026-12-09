"use client";

import { Suspense, useState } from "react";
import { Calendar } from "../features/calendar";
import { Entertainment, playForDay } from "../features/entertainment";
import { Habits, toggleHabitDay } from "../features/habits";
import { NewsFeed, NewsSkeleton, toggleVote } from "../features/news";
import { ProfileDialog, profile } from "../features/profile";
import { asDate, longDate } from "../shared/lib/dates";
import type { News } from "../shared/types/news";
import { DashboardSkeleton } from "./skeleton";
import { useDashboardStorage } from "./use-dashboard-storage";

const ageFormat = new Intl.NumberFormat("ru", { style: "unit", unit: "year", unitDisplay: "long" });

export function Dashboard({ initialNews }: { initialNews: Promise<News | null> }) {
  const { today, selected, setSelected, data, setData, storageError } = useDashboardStorage();
  const [isProfileOpen, setProfileOpen] = useState(false);

  if (!today) return <DashboardSkeleton />;

  const person = profile(data.birth, today);
  const markedDays = new Set(data.habits.flatMap(habit => habit.days));
  const openProfile = () => setProfileOpen(true);

  return <>
    <header className="top"><div className="shell top-inner">
      <a className="brand" href="#" aria-label="Ритм дня, начало страницы"><span className="brand-mark" aria-hidden>✦</span>Ритм<span>дня</span></a>
      <nav aria-label="Разделы"><a href="#calendar">Календарь</a><a href="#rituals">Развлечения</a><a href="#news">Новости</a></nav>
      <button className="profile" onClick={openProfile}><span aria-hidden>◉</span> Профиль</button>
    </div></header>
    <main className="shell">
      <section className="hero" aria-labelledby="main-title">
        <div className="orbit" aria-hidden><i /><i /><i /><b>✧</b><span>✦</span></div>
        <p className="eyebrow"><span className="live-dot" /> {longDate.format(asDate(today))}</p>
        <h1 id="main-title">Мой ритм<span>.</span></h1>
        <p>Планы, привычки и новости в одном месте.</p>
        {person && <small className="pill">{person.zodiac} · {ageFormat.format(person.age)}</small>}
      </section>
      {storageError && <p className="notice" role="alert">{storageError}</p>}
      <div className="primary-grid" id="calendar">
        <Calendar today={today} selected={selected} markedDays={markedDays} onSelect={setSelected} />
        <Habits habits={data.habits} selected={selected}
          onAdd={habit => setData(current => ({ ...current, habits: [...current.habits, habit] }))}
          onToggle={id => setData(current => ({ ...current, habits: toggleHabitDay(current.habits, id, selected) }))} />
      </div>
      <Entertainment selected={selected} person={person} result={data.results[selected] ?? {}}
        onOpenProfile={openProfile}
        onPlay={kind => {
          const random = Math.random();
          setData(current => ({
            ...current,
            results: { ...current.results, [selected]: playForDay(current.results[selected] ?? {}, kind, random) },
          }));
        }} />
      <Suspense fallback={<section className="news" id="news"><NewsSkeleton /></section>}>
        <NewsFeed initialNews={initialNews} interests={data.interests} votes={data.votes}
          onVote={(url, topic, value) => setData(current => ({ ...current, votes: toggleVote(current.votes, url, topic, value) }))}
          onResetVotes={() => setData(current => ({ ...current, votes: {} }))}
          onOpenProfile={openProfile} />
      </Suspense>
    </main>
    <footer className="shell">Ритм дня</footer>
    {isProfileOpen && <ProfileDialog today={today} value={data}
      onSave={value => setData(current => ({ ...current, ...value }))}
      onClose={() => setProfileOpen(false)} />}
  </>;
}
