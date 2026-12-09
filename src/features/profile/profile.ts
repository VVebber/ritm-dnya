import { asDate, dateKey } from "../../shared/lib/dates";
import type { Topic } from "../../shared/types/news";

export type Profile = { birth: string; interests: Topic[] };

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
