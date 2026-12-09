"use client";

import { asDate, longDate } from "../../shared/lib/dates";
import { affirmations, cards, predictions, type DayResult } from "./day-results";

const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];


interface EntertainmentProps {
  selected: string;
  person: { zodiac: string; sign: number } | null;
  result: DayResult;
  onPlay: (kind: keyof DayResult) => void;
  onOpenProfile: () => void;
}

export function Entertainment({ selected, person, result, onPlay, onOpenProfile }: EntertainmentProps) {
  const date = asDate(selected);
  const card = result.card === undefined ? undefined : cards[result.card];
  const dayIndex = 100_000 + Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return <section className="rituals" id="rituals">
    <div className="block-head"><div><h2>Развлечения</h2><p>{longDate.format(date)}</p></div></div>
    <div className="ritual-grid">
      <article className="panel ritual"><span className="icon mint" aria-hidden>✧</span><h3>Установка дня</h3>
        <p>{affirmations[dayIndex % affirmations.length]}</p></article>
      <article className="panel ritual"><span className="icon purple" aria-hidden>☾</span><h3>Гороскоп</h3>
        {person ? <><small>{person.zodiac}</small><p>{predictions[(dayIndex + person.sign) % predictions.length]}</p></>
          : <><p>Укажите дату рождения, чтобы увидеть прогноз для своего знака.</p><button className="quiet" onClick={onOpenProfile}>Открыть профиль</button></>}
      </article>
      <article className="panel ritual"><span className="icon pink" aria-hidden>✦</span><h3>Карта Таро</h3>
        <div aria-live="polite">{card ? <><strong>{card[0]}</strong><p>{card[1]}</p></> : <p>Одна карта на выбранный день.</p>}</div>
        {!card && <button className="quiet" onClick={() => onPlay("card")}>Вытянуть карту</button>}
      </article>
      <article className="panel ritual"><span className="icon blue" aria-hidden>⚄</span><h3>Кубик</h3>
        <div aria-live="polite">{result.dice ? <strong><span aria-hidden>{diceFaces[result.dice - 1]}</span> Выпало {result.dice}</strong> : null}
          <p>Бросайте сколько угодно. Сохраняется последний результат.</p></div>
        <button className="quiet" onClick={() => onPlay("dice")}>Бросить кубик</button>
      </article>
    </div>
  </section>;
}
