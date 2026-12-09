import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { BookmarkIcon, PersonIcon, StudioIcon, ToolsIcon } from '../components/icons'
import { lastNewPath, saveNewPath } from '../lib/new-tab-memory'
import { useFaceCardSync } from '../store/face-card-sync'

const TABS = [
  { to: '/new', label: 'Guides', Icon: BookmarkIcon },
  { to: '/', label: 'Test', Icon: BookmarkIcon },
  { to: '/studio', label: 'Studio', Icon: StudioIcon },
  { to: '/tools', label: 'Tools', Icon: ToolsIcon },
  { to: '/vanity', label: 'Vanity', Icon: PersonIcon },
] as const

/** Which tab a path belongs to; module pages belong to the Guides tab (/new). */
function activeIndex(pathname: string): number {
  if (pathname.startsWith('/new')) return 0
  if (pathname.startsWith('/studio')) return 2
  if (pathname.startsWith('/tools')) return 3
  if (pathname.startsWith('/vanity')) return 4
  return 1
}

/** Signed-in frame: the page, and a frosted glass nav bar with a sliding glow line. */
export function AppShell() {
  const { pathname } = useLocation()
  const index = activeIndex(pathname)
  useFaceCardSync()

  useEffect(() => {
    if (pathname.startsWith('/new')) saveNewPath(pathname)
  }, [pathname])

  return (
    <div className="app-shell">
      <div className="app-content">
        <Outlet />
      </div>
      <nav
        className="tab-bar"
        aria-label="Main"
        style={{ '--tab-index': index } as React.CSSProperties}
      >
        <span className="tab-glow" aria-hidden="true" />
        {TABS.map(({ to, label, Icon }, i) => (
          <NavLink
            key={to}
            to={to === '/new' ? lastNewPath() : to}
            end={to === '/'}
            replace
            className="tab"
            draggable={false}
            aria-current={i === index ? 'page' : undefined}
          >
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
