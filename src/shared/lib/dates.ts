export function dateKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(value => String(value).padStart(2, "0")).join("-");
}

export function asDate(key: string) {
  return new Date(key + "T12:00:00");
}

export const shortDate = new Intl.DateTimeFormat("ru", { day: "numeric", month: "long" });
export const longDate = new Intl.DateTimeFormat("ru", { weekday: "long", day: "numeric", month: "long" });
