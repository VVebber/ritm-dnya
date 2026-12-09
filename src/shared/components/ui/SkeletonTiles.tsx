export function SkeletonTiles({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) =>
    <div className="panel skeleton-tile" key={index}><i /><i /><i /></div>);
}
