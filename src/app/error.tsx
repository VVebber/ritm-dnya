"use client";

export default function DashboardError({ reset }: { reset: () => void }) {
  return <main className="shell">
    <section className="panel route-error" role="alert">
      <h1>Не удалось открыть календарь</h1>
      <button className="solid" onClick={reset}>Попробовать снова</button>
    </section>
  </main>;
}
