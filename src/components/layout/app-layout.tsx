import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
} from 'lucide-react'
import { useAppSession } from '@/auth/app-session'
import { isMockApiEnabled } from '@/config/runtime'
import { useThemeStore } from '@/stores/theme-store'
import { useProjectStore } from '@/stores/project-store'

export function AppLayout() {
  const { theme, toggle } = useThemeStore()
  const loadProjects = useProjectStore((state) => state.loadProjects)
  const session = useAppSession()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    void loadProjects()
  }, [loadProjects])

  const displayName =
    session.profile.name ??
    session.profile.preferred_username ??
    'Administrator'
  const email = session.profile.email

  return (
    <div className="flex h-svh overflow-hidden bg-surface">
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-30 icon-button border border-border bg-surface-secondary md:hidden"
        title="Open navigation"
      >
        <Menu size={18} />
      </button>

      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/55 md:hidden"
        />
      )}

      <aside
        className={`app-sidebar ${mobileOpen ? 'app-sidebar-open' : ''}`}
      >
        <div className="flex items-start justify-between border-b border-border px-5 py-5">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-[-0.03em] text-text-primary">
                diagram<span className="text-accent">2</span>IaC
              </h1>
              {isMockApiEnabled && (
                <span className="rounded-full border border-warning/30 bg-warning-muted px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-warning">
                  Demo
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-text-muted">Design → validate → deploy</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <NavItem
            to="/"
            icon={<LayoutDashboard size={17} />}
            label="Overview"
            end
            onNavigate={() => setMobileOpen(false)}
          />
          <NavItem
            to="/projects"
            icon={<FolderKanban size={17} />}
            label="Projects"
            onNavigate={() => setMobileOpen(false)}
          />
          <NavItem
            to="/targets"
            icon={<KeyRound size={17} />}
            label="Targets"
            onNavigate={() => setMobileOpen(false)}
          />
          <NavItem
            to="/settings"
            icon={<Settings size={17} />}
            label="Settings"
            onNavigate={() => setMobileOpen(false)}
          />
        </nav>

        <div className="border-t border-border p-3">
          <div className="mb-2 flex items-center gap-3 rounded-lg px-2 py-2">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent-muted text-xs font-semibold text-accent">
              {initials(displayName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-text-primary">{displayName}</p>
              {email && <p className="truncate text-[10px] text-text-muted">{email}</p>}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button onClick={toggle} className="sidebar-action">
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <button
              onClick={() => void session.signOut()}
              disabled={isMockApiEnabled}
              title={isMockApiEnabled ? 'Sign out is disabled in demo mode' : 'Sign out'}
              className="sidebar-action"
            >
              <LogOut size={14} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="min-w-0 flex-1 overflow-auto bg-surface"
      >
        <Outlet />
      </motion.main>
    </div>
  )
}

function NavItem({
  to,
  icon,
  label,
  end = false,
  onNavigate,
}: {
  to: string
  icon: React.ReactNode
  label: string
  end?: boolean
  onNavigate: () => void
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `sidebar-link ${
          isActive
            ? 'bg-accent-muted text-accent font-medium'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface-tertiary'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  )
}

function initials(value: string): string {
  return value
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}
