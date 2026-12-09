"use client";

import { use, useState } from "react";
import { shortDate } from "../../shared/lib/dates";
import { topics, type News, type Topic, type Votes, type VoteValue } from "../../shared/types/news";
import { fetchNews } from "./api/fetch-news";
import { NewsSkeleton } from "./NewsSkeleton";
import { NewsStatus } from "./NewsStatus";
import { rank } from "./rank";

interface NewsFeedProps {
  initialNews: Promise<News | null>;
  interests: Topic[];
  votes: Votes;
  onVote: (url: string, topic: Topic, value: VoteValue) => void;
  onResetVotes: () => void;
  onOpenProfile: () => void;
}

export function NewsFeed({ initialNews, interests, votes, onVote, onResetVotes, onOpenProfile }: NewsFeedProps) {
  const initial = use(initialNews);
  const [news, setNews] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [feedError, setFeedError] = useState(!initial);
  const [limit, setLimit] = useState(6);
  const [filter, setFilter] = useState<Topic | "Все">("Все");
  const { ranked, weights } = rank(news?.articles ?? [], interests, votes);
  const visible = ranked.filter(item => filter === "Все" || item.topic === filter);
  const voteCount = Object.keys(votes).length;

  async function loadNews() {
    setLoading(true);
    setFeedError(false);
    try {
      setNews(await fetchNews("/api/news"));
    } catch {
      setFeedError(true);
    } finally {
      setLoading(false);
    }
  }

  return <section className="news" id="news">
    <div className="block-head"><div><h2>Ваша лента</h2><p>Новости по вашим интересам</p></div><button className="quiet" onClick={() => void loadNews()} disabled={loading}>↻ Обновить</button></div>
    <div className="news-tools">
      <div className="chips" aria-label="Категории новостей">{(["Все", ...topics] as const).map(topic =>
        <button key={topic} aria-pressed={filter === topic} onClick={() => { setFilter(topic); setLimit(6); }}>{topic}</button>)}</div>
      <details className="adapt"><summary>Как устроена подборка</summary>
        <p>За тему из профиля начисляется 3 балла. Каждая оценка меняет вес темы на 1 балл, а оценённой новости добавляет или убавляет ещё 2 балла. При равном счёте свежие новости идут первыми.</p>
        <p>Интересы: {interests.join(", ") || "не выбраны"}. Оценок: {voteCount}.</p>
        {voteCount > 0 && <p>Вес тем: {topics.map(topic => topic + " " + (weights[topic] > 0 ? "+" : "") + weights[topic]).join(" · ")}</p>}
        <button className="quiet" onClick={onOpenProfile}>Изменить интересы</button>{" "}
        <button className="quiet" disabled={!voteCount} onClick={onResetVotes}>Сбросить оценки</button>
      </details>
    </div>
    {loading && !news && <NewsSkeleton />}
    {loading && news && <p className="notice" role="status">Обновляем новости…</p>}
    {!loading && <NewsStatus error={feedError} unavailable={news?.unavailable ?? []} empty={!visible.length} />}
    <div className="news-grid">{visible.slice(0, limit).map(item =>
      <article className="panel news-item" key={item.url}>
        <div className="news-meta"><span className="pill">{item.topic}</span><span>{item.source} · {shortDate.format(new Date(item.date))}</span></div>
        <h3><a href={item.url} target="_blank" rel="noreferrer">{item.title} ↗</a></h3>
        <p>Баллы: {item.score} · {[
          item.interest && "интерес из профиля (+3)",
          item.weight !== 0 && ("вес темы " + (item.weight > 0 ? "+" : "") + item.weight),
          item.vote !== 0 && ("ваша оценка " + (item.vote === 1 ? "+2" : "−2")),
        ].filter(Boolean).join(" · ") || "свежесть публикации"}</p>
        <div className="chips"><button aria-pressed={item.vote === 1} onClick={() => onVote(item.url, item.topic, 1)}>↑ Интересно</button>
          <button aria-pressed={item.vote === -1} onClick={() => onVote(item.url, item.topic, -1)}>↓ Не интересно</button></div>
      </article>)}</div>
    {visible.length > limit && <button className="quiet more" onClick={() => setLimit(current => current + 6)}>Показать ещё</button>}
  </section>;
}
