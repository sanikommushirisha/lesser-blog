/** Placeholder with the shape of a blog-grid PostCard, while posts load. */
export function PostCardSkeleton() {
  return (
    <li className="animate-pulse" aria-hidden="true">
      <div className="aspect-[13/10] w-full rounded-[20px] bg-muted" />
      <div className="mt-[clamp(24px,3.125vw,60px)] h-6 w-48 max-w-full rounded-full bg-muted" />
      <div className="mt-3 h-6 w-11/12 rounded-md bg-muted" />
      <div className="mt-2 h-6 w-2/3 rounded-md bg-muted" />
      <div className="mt-4 h-4 w-full rounded-md bg-muted" />
      <div className="mt-1.5 h-4 w-5/6 rounded-md bg-muted" />
    </li>
  )
}
