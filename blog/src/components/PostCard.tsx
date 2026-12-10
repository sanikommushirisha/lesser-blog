import { Link } from 'react-router-dom'
import { imageUrl, altText, readTime, formatDate, cardImage, type PostListItem } from '../lib/sanity'
import { parseYouTubeUrl } from '../lib/youtube'
import { VideoBadge } from './VideoBadge'

/*
 * Blog cards, from the Figma "Blog" frame (Desktop - 8, 1920px wide).
 * Titles use the display face (Parafina Trial Bold S); the sizes below are the
 * Figma sizes at 1920px, scaled down fluidly with the viewport width:
 *   card title    32px / 64px   ->  24px / 36px on a phone
 *   featured      48px / 80px   ->  30px / 44px on a phone
 */

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary'
const CARD_TITLE =
  'font-parafina text-[clamp(24px,1.667vw,32px)] leading-[clamp(36px,3.333vw,64px)]'
const FEATURED_TITLE =
  'font-parafina text-[clamp(30px,2.5vw,48px)] leading-[clamp(44px,4.167vw,80px)]'

/** The post's topic, as a soft green pill. */
function TopicChip({ post }: { post: PostListItem }) {
  if (!post.category) return null
  return (
    <span className="rounded-full bg-[#ecfffc] px-4 py-1 text-xs font-extrabold text-[#167c6e] lg:px-[calc(20*var(--fx))] lg:text-sm lg:leading-6">
      {post.category.title}
    </span>
  )
}

/** "Tax planning  7 min read  Nov 27, 2026": the small meta row above a title. */
function MetaRow({ post }: { post: PostListItem }) {
  return (
    <div className="flex flex-wrap items-center gap-x-[clamp(12px,1.04vw,20px)] gap-y-2 text-sm font-bold text-[#61717d] lg:text-base lg:leading-8">
      <TopicChip post={post} />
      <span>{readTime(post.wordCount)}</span>
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
    </div>
  )
}

/**
 * A guide in the blog grid. `hidden` keeps it in the HTML (so crawlers still
 * follow the link) while "Show more" has not revealed it yet.
 */
export function PostCard({ post, hidden = false }: { post: PostListItem; hidden?: boolean }) {
  const image = cardImage(post)
  const cover = imageUrl(image, 960, 640)
  const hasVideo = Boolean(parseYouTubeUrl(post.featuredVideo))

  return (
    <li hidden={hidden}>
      <Link to={`/${post.slug}`} className={`group flex h-full flex-col rounded-[calc(20*var(--fx))] ${focusRing}`}>
        <div className="relative overflow-hidden rounded-[calc(20*var(--fx))]">
          {cover ? (
            <img
              src={cover}
              alt={altText(image?.alt, post.slug)}
              width={600}
              height={400}
              loading="lazy"
              className="aspect-[13/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="aspect-[13/10] w-full bg-secondary" aria-hidden="true" />
          )}
          {hasVideo && <VideoBadge />}
        </div>
        <div className="mt-[clamp(24px,3.125vw,60px)] flex flex-1 flex-col gap-[clamp(12px,1.25vw,24px)]">
          <MetaRow post={post} />
          <h3 className={`line-clamp-3 !text-black transition-colors group-hover:!text-primary ${CARD_TITLE}`}>
            {post.title}
          </h3>
          {post.excerpt && (
            <p className="line-clamp-3 text-base font-medium leading-8 text-[#1d2826] xl:text-lg xl:leading-9">
              {post.excerpt}
            </p>
          )}
        </div>
      </Link>
    </li>
  )
}

/**
 * The newest guide, large beside its image above the grid. Its image is the
 * page's largest element on desktop, so it loads eagerly with high priority.
 */
export function FeaturedPostCard({ post }: { post: PostListItem }) {
  const image = cardImage(post)
  const cover = imageUrl(image, 1200, 1120)

  return (
    <Link
      to={`/${post.slug}`}
      className={`group grid gap-[clamp(26px,3.125vw,60px)] rounded-[calc(20*var(--fx))] lg:grid-cols-2 lg:items-center ${focusRing}`}
    >
      <div className="relative overflow-hidden rounded-[calc(20*var(--fx))]">
        {cover ? (
          <img
            src={cover}
            alt={altText(image?.alt, post.slug)}
            width={1200}
            height={1120}
            fetchPriority="high"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] lg:aspect-[810/754]"
          />
        ) : (
          <div className="aspect-[4/3] w-full bg-secondary lg:aspect-[810/754]" aria-hidden="true" />
        )}
      </div>
      <div className="flex max-w-[calc(754*var(--fx))] flex-col gap-[clamp(16px,1.667vw,32px)]">
        <MetaRow post={post} />
        <h2 className={`!text-black transition-colors group-hover:!text-primary ${FEATURED_TITLE}`}>{post.title}</h2>
        {post.excerpt && (
          <p className="line-clamp-4 text-base font-medium leading-8 text-[#1d2826] xl:text-lg xl:leading-9">
            {post.excerpt}
          </p>
        )}
      </div>
    </Link>
  )
}
