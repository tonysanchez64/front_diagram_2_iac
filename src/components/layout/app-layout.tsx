import { Outlet, NavLink } from 'react-router-dom'
import { motion } from 'motion/react'
import { LayoutDashboard, FolderKanban, Settings, Sun, Moon } from 'lucide-react'
import { useThemeStore } from '@/stores/theme-store'

export function AppLayout() {
  const { theme, toggle } = useThemeStore()

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 bg-surface-secondary border-r border-border flex flex-col">
        <div className="p-6 border-b border-border">
          <h1 className="text-lg font-semibold text-text-primary tracking-tight">
            diagram<span className="text-accent">2</span>IaC
          </h1>
          <p className="text-xs text-text-muted mt-1">Draw. Validate. Deploy.</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem to="/" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <NavItem to="/projects" icon={<FolderKanban size={18} />} label="Projects" />
          <NavItem to="/settings" icon={<Settings size={18} />} label="Settings" />
        </nav>

        <div className="p-4 border-t border-border space-y-3">
          <button
            onClick={toggle}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-surface-tertiary transition-colors"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <p className="text-xs text-text-muted px-3">v0.1.0 — Beta</p>
        </div>
      </aside>

      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        className="flex-1 overflow-auto bg-surface"
      >
        <Outlet />
      </motion.main>
    </div>
  )
}

function NavItem({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-accent-muted text-accent-hover font-medium'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface-tertiary'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  )
}
