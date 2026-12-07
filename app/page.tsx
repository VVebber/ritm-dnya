"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { affirmations, asDate, cards, dateKey, empty, predictions, profile, rank, storageKey, topics,
  type Data, type DayResult, type News, type Topic } from "./model";

const monthFormat = new Intl.DateTimeFormat("ru", { month: "long", year: "numeric" });
const shortDate = new Intl.DateTimeFormat("ru", { day: "numeric", month: "long" });
const longDate = new Intl.DateTimeFormat("ru", { weekday: "long", day: "numeric", month: "long" });
const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export default function Dashboard() {
  const [data, setData] = useState<Data>(empty);
  const [today, setToday] = useState("");
  const [selected, setSelected] = useState("");
  const [month, setMonth] = useState("");
  const [habit, setHabit] = useState("");
  const [birth, setBirth] = useState("");
  const [interests, setInterests] = useState<Topic[]>([]);
  const [birthError, setBirthError] = useState("");
  const [storageError, setStorageError] = useState("");
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState(false);
  const [limit, setLimit] = useState(6);
  const [filter, setFilter] = useState<Topic | "Все">("Все");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const key = dateKey(new Date());
    setToday(key);
    setSelected(key);
    setMonth(key.slice(0, 7));
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setData({ ...empty, ...JSON.parse(raw) });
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

  async function loadNews(signal?: AbortSignal) {
    setLoading(true);
    setFeedError(false);
    try {
      const response = await fetch("/api/news", { signal });
      if (!response.ok) throw new Error("News unavailable");
      setNews(await response.json());
    } catch {
      if (!signal?.aborted) setFeedError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void loadNews(controller.signal);
    return () => controller.abort();
  }, []);

  function openProfile() {
    setBirth(data.birth);
    setInterests(data.interests);
    setBirthError("");
    dialog.current?.showModal();
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (birth && !profile(birth, today)) {
      setBirthError("Укажите существующую дату с 1 января 1900 года по сегодня.");
      return;
    }
    setData(current => ({ ...current, birth, interests }));
    dialog.current?.close();
  }

  function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = habit.trim();
    if (!name) return;
    const id = crypto.randomUUID();
    setData(current => ({ ...current, habits: [...current.habits, { id, name, days: [] }] }));
    setHabit("");
  }

  function toggleHabit(id: string) {
    setData(current => ({ ...current, habits: current.habits.map(item => item.id !== id ? item : {
      ...item, days: item.days.includes(selected) ? item.days.filter(day => day !== selected) : [...item.days, selected],
    }) }));
  }

  function play(kind: keyof DayResult) {
    const value = kind === "card" ? Math.floor(Math.random() * cards.length) : Math.floor(Math.random() * 6) + 1;
    setData(current => {
      const previous = current.results[selected] ?? {};
      if (kind === "card" && previous.card !== undefined) return current;
      return { ...current, results: { ...current.results, [selected]: { ...previous, [kind]: value } } };
    });
  }

  function vote(url: string, topic: Topic, value: 1 | -1) {
    setData(current => {
      const votes = { ...current.votes };
      if (votes[url]?.value === value) delete votes[url];
      else votes[url] = { topic, value };
      return { ...current, votes };
    });
  }

  if (!today) return <main className="shell"><p role="status">Загружаем календарь…</p></main>;

  const date = asDate(selected);
  const monthDate = asDate(month + "-01");
  const year = monthDate.getFullYear();
  const monthIndex = monthDate.getMonth();
  const offset = (monthDate.getDay() + 6) % 7;
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const slots = Math.ceil((offset + count) / 7) * 7;
  const person = profile(data.birth, today);
  const complete = data.habits.filter(item => item.days.includes(selected)).length;
  const result = data.results[selected] ?? {};
  const card = result.card === undefined ? undefined : cards[result.card];
  const dayIndex = 100_000 + Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const { ranked, weights } = rank(news?.articles ?? [], data);
  const visible = ranked.filter(item => filter === "Все" || item.topic === filter);
  const voteCount = Object.keys(data.votes).length;

  function moveMonth(step: number) {
    setMonth(dateKey(new Date(year, monthIndex + step, 1)).slice(0, 7));
  }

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
        {person && <small className="pill">{person.zodiac} · {new Intl.NumberFormat("ru", { style: "unit", unit: "year", unitDisplay: "long" }).format(person.age)}</small>}
      </section>
      {storageError && <p className="notice" role="alert">{storageError}</p>}
      <div className="primary-grid" id="calendar">
        <section className="panel">
          <div className="section-head"><div className="section-title"><span className="icon mint" aria-hidden>▦</span><h2>Календарь</h2></div>
            <button className="quiet" onClick={() => { setSelected(today); setMonth(today.slice(0, 7)); }}>Сегодня</button>
          </div>
          <div className="month"><strong>{monthFormat.format(monthDate)}</strong><div className="arrows">
            <button aria-label="Предыдущий месяц" onClick={() => moveMonth(-1)}>‹</button>
            <button aria-label="Следующий месяц" onClick={() => moveMonth(1)}>›</button>
          </div></div>
          <div className="calendar-grid">{weekdays.map(day => <span className="weekday" key={day}>{day}</span>)}
            {Array.from({ length: slots }, (_, index) => {
              const day = new Date(year, monthIndex, index - offset + 1);
              const key = dateKey(day);
              const marked = data.habits.some(item => item.days.includes(key));
              return <button key={key} className={day.getMonth() === monthIndex ? "" : "outside"}
                aria-label={longDate.format(day)} aria-pressed={key === selected} aria-current={key === today ? "date" : undefined}
                onClick={() => { setSelected(key); setMonth(key.slice(0, 7)); }}>
                {day.getDate()}{marked && <i aria-hidden />}
              </button>;
            })}
          </div>
        </section>
        <section className="panel habits">
          <div className="section-head"><div className="section-title"><span className="icon blue" aria-hidden>✓</span><h2>Привычки</h2></div>
            <span className="pill">{shortDate.format(date)}</span>
          </div>
          <div className="progress-title"><span>Выполнено</span><strong>{complete} из {data.habits.length}</strong></div>
          <progress aria-label="Выполнено привычек" value={complete} max={data.habits.length || 1} />
          <div className="habit-list">
            {!data.habits.length && <div className="empty"><strong>Пока нет привычек</strong><p>Добавьте первую, чтобы отмечать её выполнение в календаре.</p></div>}
            {data.habits.map(item => <label className="habit" key={item.id}>
              <input type="checkbox" checked={item.days.includes(selected)} onChange={() => toggleHabit(item.id)} />
              <span>{item.name}</span>
            </label>)}
          </div>
          <form className="add-form" onSubmit={addHabit}>
            <input aria-label="Название привычки" placeholder="Например, читать 15 минут" maxLength={70} value={habit} onChange={event => setHabit(event.target.value)} required />
            <button className="solid" disabled={!habit.trim()}>Добавить</button>
          </form>
          {!!data.habits.length && <details className="history"><summary>История выполнения</summary>
            {data.habits.map(item => <div key={item.id}><strong>{item.name}</strong>
              <p>{[...item.days].sort().reverse().map(key => asDate(key).toLocaleDateString("ru")).join(", ") || "Пока нет отметок"}</p>
            </div>)}
          </details>}
        </section>
      </div>
      <section className="rituals" id="rituals">
        <div className="block-head"><div><h2>Развлечения</h2><p>{longDate.format(date)}</p></div></div>
        <div className="ritual-grid">
          <article className="panel ritual"><span className="icon mint" aria-hidden>✧</span><h3>Установка дня</h3>
            <p>{affirmations[dayIndex % affirmations.length]}</p></article>
          <article className="panel ritual"><span className="icon purple" aria-hidden>☾</span><h3>Гороскоп</h3>
            {person ? <><small>{person.zodiac}</small><p>{predictions[(dayIndex + person.sign) % predictions.length]}</p></>
              : <><p>Укажите дату рождения, чтобы увидеть прогноз для своего знака.</p><button className="quiet" onClick={openProfile}>Открыть профиль</button></>}
          </article>
          <article className="panel ritual"><span className="icon pink" aria-hidden>✦</span><h3>Карта Таро</h3>
            <div aria-live="polite">{card ? <><strong>{card[0]}</strong><p>{card[1]}</p></> : <p>Одна карта на выбранный день.</p>}</div>
            {!card && <button className="quiet" onClick={() => play("card")}>Вытянуть карту</button>}
          </article>
          <article className="panel ritual"><span className="icon blue" aria-hidden>⚄</span><h3>Кубик</h3>
            <div aria-live="polite">{result.dice ? <strong><span aria-hidden>{diceFaces[result.dice - 1]}</span> Выпало {result.dice}</strong> : null}
              <p>Бросайте сколько угодно. Сохраняется последний результат.</p></div>
            <button className="quiet" onClick={() => play("dice")}>Бросить кубик</button>
          </article>
        </div>
      </section>
      <section className="news" id="news">
        <div className="block-head"><div><h2>Ваша лента</h2><p>Новости по вашим интересам</p></div><button className="quiet" onClick={() => void loadNews()} disabled={loading}>↻ Обновить</button></div>
        <div className="news-tools">
          <div className="chips" aria-label="Категории новостей">{(["Все", ...topics] as const).map(topic =>
            <button key={topic} aria-pressed={filter === topic} onClick={() => { setFilter(topic); setLimit(6); }}>{topic}</button>)}</div>
          <details className="adapt"><summary>Как устроена подборка</summary>
            <p>За тему из профиля начисляется 3 балла. Каждая оценка меняет вес темы на 1 балл, а оценённой новости добавляет или убавляет ещё 2 балла. При равном счёте свежие новости идут первыми.</p>
            <p>Интересы: {data.interests.join(", ") || "не выбраны"}. Оценок: {voteCount}.</p>
            {voteCount > 0 && <p>Вес тем: {topics.map(topic => topic + " " + (weights[topic] > 0 ? "+" : "") + weights[topic]).join(" · ")}</p>}
            <button className="quiet" onClick={openProfile}>Изменить интересы</button>{" "}
            <button className="quiet" disabled={!voteCount} onClick={() => setData(current => ({ ...current, votes: {} }))}>Сбросить оценки</button>
          </details>
        </div>
        {loading && <p className="notice" role="status">Загружаем новости…</p>}
        {feedError && <p className="notice" role="alert">Не удалось загрузить ленту. Попробуйте обновить.</p>}
        {!loading && !!news?.unavailable.length && <p className="notice" role="status">Темы временно недоступны: {news.unavailable.join(", ")}.</p>}
        {!loading && !feedError && visible.length === 0 && <p className="notice">В этой подборке пока нет доступных новостей.</p>}
        <div className="news-grid">{visible.slice(0, limit).map(item =>
          <article className="panel news-item" key={item.url}>
            <div className="news-meta"><span className="pill">{item.topic}</span><span>{item.source} · {shortDate.format(new Date(item.date))}</span></div>
            <h3><a href={item.url} target="_blank" rel="noreferrer">{item.title} ↗</a></h3>
            <p>Баллы: {item.score} · {[
              item.interest && "интерес из профиля (+3)",
              item.weight !== 0 && ("вес темы " + (item.weight > 0 ? "+" : "") + item.weight),
              item.vote !== 0 && ("ваша оценка " + (item.vote === 1 ? "+2" : "−2")),
            ].filter(Boolean).join(" · ") || "свежесть публикации"}</p>
            <div className="chips"><button aria-pressed={item.vote === 1} onClick={() => vote(item.url, item.topic, 1)}>↑ Интересно</button>
              <button aria-pressed={item.vote === -1} onClick={() => vote(item.url, item.topic, -1)}>↓ Не интересно</button></div>
          </article>)}</div>
        {visible.length > limit && <button className="quiet more" onClick={() => setLimit(current => current + 6)}>Показать ещё</button>}
      </section>
    </main>
    <footer className="shell">Ритм дня</footer>
    <dialog ref={dialog} aria-labelledby="profile-title">
      <form onSubmit={saveProfile}>
        <div className="section-head"><h2 id="profile-title">Профиль</h2><button className="quiet" type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button></div>
        <label className="field">Дата рождения<input type="date" min="1900-01-01" max={today} value={birth} onChange={event => { setBirth(event.target.value); setBirthError(""); }} /></label>
        {birthError && <p role="alert">{birthError}</p>}
        <fieldset><legend>Интересы</legend><div className="chips">{topics.map(topic =>
          <button type="button" key={topic} aria-pressed={interests.includes(topic)}
            onClick={() => setInterests(current => current.includes(topic) ? current.filter(item => item !== topic) : [...current, topic])}>{topic}</button>)}</div></fieldset>
        <button className="solid">Сохранить</button>
      </form>
    </dialog>
  </>;
}
