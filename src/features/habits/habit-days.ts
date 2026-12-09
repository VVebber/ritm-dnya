export type Habit = { id: string; name: string; days: string[] };

export function toggleHabitDay(habits: Habit[], id: string, selected: string) {
  return habits.map(item => item.id !== id ? item : {
    ...item,
    days: item.days.includes(selected) ? item.days.filter(day => day !== selected) : [...item.days, selected],
  });
}
