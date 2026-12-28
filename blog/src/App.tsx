import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Outlet, useLocation, useMatch, useParams } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import { SitePopups } from '../../shared/popups/site-popups'
import { openChatSoon } from '../../shared/intercom-chat'
import { ErrorBoundary } from './components/ErrorBoundary'
import { BlogList } from './pages/BlogList'
import { BlogPost } from './pages/BlogPost'
import { WatchPage } from './pages/WatchPage'
import { RenewalWatchPage } from './pages/RenewalWatchPage'

const StudioPage = lazy(() => import('./pages/StudioPage'))

function SiteLayout() {
  // The blog list runs into the footer by design; articles and videos keep a gap.
  const archive = useMatch('/') !== null
  // The router's paths start after /blog; the pop-ups go by the full path on lesser.tax.
  const { pathname } = useLocation()
  // Posts open the chat themselves, with their title typed in (lib/intercom.ts).
  const isPost = /^\/(?!videos\/|r\/)[^/]+\/?$/.test(pathname)
  useEffect(() => {
    if (!isPost) return openChatSoon()
  }, [isPost, pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      {/* Every blog page uses the marketing site's Figma navbar and footer. */}
      <Nav archive />
      <div id="main" className="flex-1">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </div>
      <Footer spaced={!archive} />
      <SitePopups path={`/blog${pathname}`} />
    </div>
  )
}

// Key by slug so navigating between posts remounts with fresh state
function PostRoute() {
  const { slug } = useParams<{ slug: string }>()
  return <BlogPost key={slug} />
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/studio/*"
        element={
          <Suspense fallback={<p className="p-8 text-muted-foreground">Loading Studio…</p>}>
            <StudioPage />
          </Suspense>
        }
      />
      <Route element={<SiteLayout />}>
        <Route path="/" element={<BlogList />} />
        <Route path="/videos/:vslug" element={<WatchPage />} />
        <Route path="/r/:combo" element={<RenewalWatchPage />} />
        <Route path="/:slug" element={<PostRoute />} />
      </Route>
    </Routes>
  )
}
