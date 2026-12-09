import { SkeletonTiles } from "../shared/components/ui/SkeletonTiles";

export function DashboardSkeleton() {
  return <main className="shell" aria-busy="true">
    <span className="visually-hidden" role="status">Загружаем календарь…</span>
    <div aria-hidden="true">
      <div className="hero skeleton-tile"><i /><i /><i /></div>
      <div className="primary-grid"><SkeletonTiles count={2} /></div>
    </div>
  </main>;
}
