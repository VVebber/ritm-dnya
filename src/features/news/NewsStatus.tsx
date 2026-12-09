export function NewsStatus({ error, unavailable, empty }: {
  error: boolean;
  unavailable: string[];
  empty: boolean;
}) {
  if (error) return <p className="notice" role="alert">Не удалось загрузить ленту. Попробуйте обновить.</p>;
  return <>
    {unavailable.length > 0 && <p className="notice" role="status">Темы временно недоступны: {unavailable.join(", ")}.</p>}
    {empty && <p className="notice">В этой подборке пока нет доступных новостей.</p>}
  </>;
}
