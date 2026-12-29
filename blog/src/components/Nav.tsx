import { useEffect, useRef, useState } from 'react'
import { NAV_GROUPS, isActive, type NavItem } from '../../../shared/nav-links'
import archiveLogo from '../../../client/public/images/lesser-logo.webp?url'

/**
 * Same navigation bar as the marketing site (client/src/components/shared-navbar.tsx):
 * same logo, menus, links and buttons. The blog is a separate app on its own
 * React and Tailwind versions, so the markup lives here while the menu links
 * come from shared/nav-links.ts. Icons are inline because the blog does not
 * depend on the marketing site's icon packages.
 *
 * Plain <a> tags: every link except /blog is outside the blog's router.
 */

const SIGN_UP = 'https://lesser.tax/app/auth/sign-up'
// Returning clients go straight to the login screen, not sign-up.
const LOGIN = 'https://lesser.tax/app/auth/login'
const WHATSAPP = 'https://wa.me/12098842051'

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function Right({ open = false }: { open?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-90' : ''}`}
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function ItemText({ item, compact = false, active = false }: { item: NavItem; compact?: boolean; active?: boolean }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className={`text-sm font-medium text-foreground transition-colors duration-200 group-hover/item:text-primary ${active ? '!text-[#07695c] !font-bold' : ''}`}>{item.name}</span>
      {!compact && <span className="text-xs leading-snug text-muted-foreground">{item.description}</span>}
    </span>
  )
}

const ITEM =
  'group/item flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left transition-all duration-200 hover:bg-primary/5'

/** One dropdown row. A row with its own list opens it to the right on hover or keyboard focus. */
function MenuItem({ item, last, here }: { item: NavItem; last: boolean; here: string }) {
  const link = (i: NavItem, compact = false) => (
    <a key={i.name} href={i.href} aria-current={isActive(i, here) ? 'page' : undefined} className={`${ITEM} ${isActive(i, here) ? 'bg-[#ecfff5]' : ''}`}>
      <ItemText item={i} compact={compact} active={isActive(i, here)} />
    </a>
  )
  if (!item.items) return link(item)
  const compact = item.items.length > 4
  const Row = item.href ? 'a' : 'button'
  return (
    <div className="group/sub relative">
      <Row {...(item.href ? { href: item.href } : { type: 'button' as const })} aria-haspopup="true" className={`${ITEM} group-hover/sub:bg-primary/5 ${isActive(item, here) ? 'bg-[#ecfff5]' : ''}`}>
        <ItemText item={item} active={isActive(item, here)} />
        <Right />
      </Row>
      <div
        className={`invisible absolute left-full pl-3 opacity-0 transition-all duration-200 group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100 ${last ? '-bottom-1.5' : '-top-1.5'}`}
      >
        <div className="min-w-[260px] rounded-xl border border-border/60 bg-white p-1.5 shadow-xl shadow-black/10">{item.items.map((i) => link(i, compact))}</div>
      </div>
    </div>
  )
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}

function WhatsApp() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

const mobileLink =
  'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-all duration-300 hover:bg-primary/5 hover:text-foreground'

export function Nav({ archive = false }: { archive?: boolean }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileGroup, setMobileGroup] = useState<string | null>(null)
  // The current page, for the green highlight. Read after render so the
  // prerendered HTML and the first browser render match.
  const [here, setHere] = useState('')
  useEffect(() => {
    const read = () => setHere(window.location.pathname + window.location.hash)
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  })
  const [mobileSub, setMobileSub] = useState<string | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [scrolled, setScrolled] = useState(false)

  // Same as the marketing site's bar: translucent and blurred all the time, with
  // the soft shadow once the page has scrolled under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const enter = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
    setOpenMenu(label)
  }
  const leave = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpenMenu(null), 150)
  }

  return (
    <header className={`sticky top-0 z-50 ${archive ? `bg-white/90 backdrop-blur-xl backdrop-saturate-[1.8] transition-shadow duration-500 ${scrolled ? 'shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.03)]' : ''}` : 'border-b border-black/5 bg-white/90 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_4px_12px_rgba(0,0,0,0.03)] backdrop-blur-xl backdrop-saturate-[1.8]'}`}>
      <nav aria-label="Main" className={`flex items-center justify-between gap-4 ${archive ? 'blog-archive-container h-[84px] lg:h-[max(64px,calc(100*var(--fx)))]' : 'mx-auto h-16 max-w-7xl px-6'}`}>
        <a href="/" className="flex-shrink-0" aria-label="Lesser Tax home">
          <img
            src={archive ? archiveLogo : `${import.meta.env.BASE_URL}logo.png`}
            alt="Lesser Tax"
            width={archive ? 512 : 237}
            height={archive ? 121 : 103}
            className={archive ? 'h-auto w-[96px] min-[360px]:w-[112px] lg:w-[max(96px,calc(120*var(--fx)))]' : 'h-[52px] w-auto'}
          />
        </a>

        <div className={`hidden items-center ${archive ? 'lg:flex' : 'md:flex'}`}>
          <div className={`flex items-center gap-1 ${archive ? '' : 'rounded-full border border-border/50 bg-muted/40 px-1.5 py-1'}`}>
            {NAV_GROUPS.map((group) => {
              const open = openMenu === group.label
              if (group.href) {
                const active = isActive({ name: group.label, description: '', href: group.href }, here)
                return (
                  <a
                    key={group.label}
                    href={group.href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-full text-sm transition-colors ${archive
                      ? `px-3 py-2 font-bold ${active ? 'bg-[#ecfff5] text-[#07695c]' : 'text-black hover:bg-muted'}`
                      : `px-4 py-1.5 font-medium ${active ? 'bg-[#ecfff5] text-[#07695c]' : 'text-muted-foreground hover:text-foreground'}`
                    }`}
                  >
                    {group.label}
                  </a>
                )
              }
              return (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => enter(group.label)}
                  onMouseLeave={leave}
                  onFocus={() => enter(group.label)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) leave()
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    className={`flex items-center gap-1 rounded-full text-sm transition-colors ${archive
                      ? `px-3 py-2 font-bold ${open || group.items.some((i) => isActive(i, here)) ? 'bg-[#ecfff5] text-[#07695c]' : 'text-black hover:bg-muted'}`
                      : `px-4 py-1.5 font-medium ${open || group.items.some((i) => isActive(i, here)) ? 'bg-[#ecfff5] text-[#07695c] shadow-sm' : 'text-muted-foreground hover:text-foreground'}`
                    }`}
                  >
                    {group.label}
                    <Chevron open={open} />
                  </button>
                  <div
                    className={`absolute left-1/2 top-full -translate-x-1/2 pt-2 transition-all duration-200 ${
                      open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
                    }`}
                  >
                    <div className="min-w-[260px] rounded-xl border border-border/60 bg-white p-1.5 shadow-xl shadow-black/10">
                      {group.items.map((item, i) => (
                        <MenuItem key={item.name} item={item} last={i === group.items.length - 1} here={here} />
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className={`hidden h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-all duration-300 hover:bg-muted/50 hover:text-foreground ${archive ? '' : 'sm:inline-flex'}`}
          >
            <WhatsApp />
          </a>
          <a
            href={LOGIN}
            className={`hidden items-center rounded-full px-4 py-2 text-sm font-semibold text-foreground/80 transition-all duration-300 hover:bg-muted/50 hover:text-primary ${archive ? '' : 'sm:inline-flex'}`}
          >
            Login
          </a>
          <a
            href={SIGN_UP}
            className={`items-center gap-2 rounded-full text-sm whitespace-nowrap text-white transition-colors ${archive
              ? 'inline-flex h-11 max-[359px]:[&_svg]:hidden bg-black px-4 font-extrabold hover:bg-[#25312f] lg:h-[max(40px,calc(52*var(--fx)))] lg:px-[max(24px,calc(40*var(--fx)))]'
              : 'hidden bg-primary px-5 py-2 font-semibold transition-all duration-300 hover:scale-[1.03] hover:shadow-lg hover:shadow-primary/25 active:scale-[0.98] sm:inline-flex'}`}
          >
            {archive ? 'Get started' : 'Get Started'}
            <Arrow />
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${archive ? 'text-black hover:bg-muted/60 lg:hidden' : 'border border-border/50 bg-muted/30 md:hidden'}`}
          >
            <span className={`flex flex-col items-center justify-center gap-[4px] ${archive ? 'w-6' : 'w-4'}`}>
              <span className={`block w-full origin-center rounded-full bg-current transition-all duration-300 ${archive ? `h-[3px] ${mobileOpen ? 'translate-y-[7px] rotate-45' : ''}` : `h-[1.5px] ${mobileOpen ? 'translate-y-[5.5px] rotate-45' : ''}`}`} />
              <span className={`block w-full rounded-full bg-current transition-all duration-300 ${archive ? 'h-[3px]' : 'h-[1.5px]'} ${mobileOpen ? 'scale-x-0 opacity-0' : ''}`} />
              <span className={`block w-full origin-center rounded-full bg-current transition-all duration-300 ${archive ? `h-[3px] ${mobileOpen ? '-translate-y-[7px] -rotate-45' : ''}` : `h-[1.5px] ${mobileOpen ? '-translate-y-[5.5px] -rotate-45' : ''}`}`} />
            </span>
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className={`absolute inset-x-0 top-full overflow-y-auto px-4 pb-3 ${archive ? 'max-h-[calc(100dvh-84px)] lg:hidden' : 'max-h-[calc(100dvh-4rem)] md:hidden'}`}>
          <div className="overflow-hidden rounded-2xl border border-border/30 bg-white shadow-xl shadow-black/5">
            <div className="flex flex-col gap-0.5 p-4">
              {NAV_GROUPS.map((group) => {
                const expanded = mobileGroup === group.label
                if (group.href) {
                  return (
                    <a key={group.label} href={group.href} className={mobileLink}>
                      <span className="h-1 w-1 rounded-full bg-primary/40" />
                      {group.label}
                    </a>
                  )
                }
                return (
                  <div key={group.label}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setMobileGroup(expanded ? null : group.label)}
                      className={`${mobileLink} justify-between`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="h-1 w-1 rounded-full bg-primary/40" />
                        {group.label}
                      </span>
                      <Chevron open={expanded} />
                    </button>
                    {expanded && (
                      <div className="flex flex-col gap-0.5 pb-2 pl-8 pr-4">
                        {group.items.map((item) => {
                          const link = (i: NavItem) => (
                            <a key={i.name} href={i.href} aria-current={isActive(i, here) ? 'page' : undefined} className={`flex flex-col gap-0.5 rounded-lg px-3 py-2.5 transition-all duration-200 hover:bg-primary/5 ${isActive(i, here) ? 'bg-[#ecfff5]' : ''}`}>
                              <span className={`text-sm font-medium ${isActive(i, here) ? 'text-[#07695c]' : 'text-foreground'}`}>{i.name}</span>
                              <span className="text-[11px] leading-snug text-muted-foreground">{i.description}</span>
                            </a>
                          )
                          if (!item.items) return link(item)
                          const open = mobileSub === item.name
                          return (
                            <div key={item.name}>
                              <button
                                type="button"
                                aria-expanded={open}
                                onClick={() => setMobileSub(open ? null : item.name)}
                                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-primary/5"
                              >
                                <ItemText item={item} active={isActive(item, here)} />
                                <Right open={open} />
                              </button>
                              {open && <div className="flex flex-col gap-0.5 pl-4">{item.items.map(link)}</div>}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
              <div className="mx-4 my-2 h-px bg-border/50" />
              <div className="flex flex-col gap-2 px-2 pb-1 pt-1">
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-border/50 px-4 py-2.5 text-sm font-medium text-muted-foreground"
                >
                  <WhatsApp />
                  Connect on WhatsApp
                </a>
                <a href={LOGIN} className="flex items-center justify-center gap-2 rounded-xl border border-primary/30 px-4 py-2.5 text-sm font-semibold text-primary">
                  Login
                </a>
                {!archive && (
                  <a href={SIGN_UP} className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white">
                    Get Started
                    <Arrow />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
