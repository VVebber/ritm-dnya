export const topics = ["Технологии", "Наука", "Культура", "Спорт", "Экономика"] as const;
export type Topic = typeof topics[number];
export type Article = { title: string; url: string; source: string; topic: Topic; date: string };
export type News = { articles: Article[]; unavailable: string[] };
export type Habit = { id: string; name: string; days: string[] };
export type DayResult = { card?: number; dice?: number };
export type Data = {
  birth: string;
  interests: Topic[];
  habits: Habit[];
  results: Record<string, DayResult>;
  votes: Partial<Record<string, { topic: Topic; value: 1 | -1 }>>;
};

export const empty: Data = { birth: "", interests: [], habits: [], results: {}, votes: {} };
export const storageKey = "ritm-dnya:v1";

export function dateKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(value => String(value).padStart(2, "0")).join("-");
}

export function asDate(key: string) {
  return new Date(key + "T12:00:00");
}

export function profile(birth: string, today: string) {
  const date = asDate(birth);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birth) || birth < "1900-01-01" || birth > today ||
      !Number.isFinite(date.getTime()) || dateKey(date) !== birth) return null;
  const age = Number(today.slice(0, 4)) - date.getFullYear() -
    Number(today.slice(5) < birth.slice(5));
  const zodiac = ["Козерог", "Водолей", "Рыбы", "Овен", "Телец", "Близнецы",
    "Рак", "Лев", "Дева", "Весы", "Скорпион", "Стрелец"];
  const cutoffs = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22];
  const month = date.getMonth();
  const sign = (month + Number(date.getDate() >= cutoffs[month])) % 12;
  return { age, zodiac: zodiac[sign], sign };
}

export function rank(articles: Article[], data: Data) {
  const weights = Object.fromEntries(topics.map(topic => [
    topic,
    Object.values(data.votes).filter(vote => vote?.topic === topic)
      .reduce((sum, vote) => sum + (vote?.value ?? 0), 0),
  ]));
  const ranked = articles.map(article => {
    const interest = data.interests.includes(article.topic);
    const weight = weights[article.topic];
    const vote = data.votes[article.url]?.value ?? 0;
    return { ...article, interest, weight, vote, score: Number(interest) * 3 + weight + vote * 2 };
  }).sort((a, b) => b.score - a.score || Date.parse(b.date) - Date.parse(a.date));
  return { weights, ranked };
}

export const affirmations = [
  "Мне достаточно сделать один маленький шаг.",
  "Я могу двигаться в своём темпе.",
  "Я оставляю время для того, что важно.",
  "Я замечаю прогресс, даже если он небольшой.",
  "У меня есть право на паузу.",
  "Сегодня я выбираю то, на что могу повлиять.",
];
export const predictions = [
  "Оставьте в расписании свободное окно. Оно пригодится для неожиданной идеи.",
  "Начните с дела, которое занимает всего несколько минут.",
  "Вернитесь к идее, которую недавно отложили. Возможно, теперь виден первый шаг.",
  "В разговоре сегодня пригодится один дополнительный вопрос.",
  "Попробуйте сменить привычный порядок дел и посмотрите, что изменится.",
  "Выделите время на занятие, которое помогает восстановить силы.",
];
export const cards = [
  ["Солнце", "Заметьте то, что приносит радость."],
  ["Звезда", "Дайте себе время помечтать о следующем шаге."],
  ["Маг", "Подумайте, какие ресурсы уже есть под рукой."],
  ["Сила", "Спокойствие тоже может быть проявлением силы."],
  ["Мир", "Оглянитесь на то, что удалось завершить."],
  ["Отшельник", "Найдите несколько минут для тишины."],
];
