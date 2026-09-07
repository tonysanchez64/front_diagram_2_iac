import { Moon, ShieldCheck, Sun } from 'lucide-react'
import { useAuth } from 'react-oidc-context'
import { useThemeStore } from '@/stores/theme-store'

export function SettingsPage() {
  const auth = useAuth()
  const { theme, toggle } = useThemeStore()
  const profile = auth.user?.profile

  return (
    <div className="page-shell max-w-4xl">
      <div className="page-heading">
        <h1>Settings</h1>
        <p>Account and interface preferences for this browser.</p>
      </div>

      <div className="space-y-4">
        <section className="settings-section">
          <div>
            <h2>Appearance</h2>
            <p>Choose the theme used across the dashboard and diagram editor.</p>
          </div>
          <button onClick={toggle} className="secondary-button">
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            Switch to {theme === 'dark' ? 'light' : 'dark'} mode
          </button>
        </section>

        <section className="settings-section items-start">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <ShieldCheck size={17} className="text-success" />
              <h2>Administrator account</h2>
            </div>
            <p>Your identity and session are managed by Zitadel.</p>
          </div>
          <dl className="w-full max-w-sm space-y-3 text-sm">
            <ProfileRow label="Name" value={claim(profile?.name) ?? 'Not provided'} />
            <ProfileRow label="Email" value={claim(profile?.email) ?? 'Not provided'} />
            <ProfileRow label="Subject" value={claim(profile?.sub) ?? 'Not provided'} mono />
          </dl>
        </section>

        <section className="settings-section">
          <div>
            <h2>Application</h2>
            <p>The frontend only exposes functionality supported by the connected Go API.</p>
          </div>
          <span className="rounded-md border border-border px-2.5 py-1 font-mono text-xs text-text-secondary">
            v0.1.0
          </span>
        </section>
      </div>
    </div>
  )
}

function ProfileRow({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-border pb-3 last:border-0 last:pb-0">
      <dt className="text-text-muted">{label}</dt>
      <dd className={`break-all text-right text-text-primary ${mono ? 'font-mono text-xs' : ''}`}>
        {value}
      </dd>
    </div>
  )
}

function claim(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}
