import type { PropsWithChildren } from 'react'
import { LogIn, ShieldCheck, Wrench } from 'lucide-react'
import { isZitadelConfigured } from '@/auth/auth-config'
import { useAppSession } from '@/auth/app-session'
import { configureAuthorization } from '@/api/http-client'
import { isMockApiEnabled } from '@/config/runtime'

export function AuthGate({ children }: PropsWithChildren) {
  if (!isZitadelConfigured && !isMockApiEnabled) {
    configureAuthorization(null)
    return <AuthSetupRequired />
  }

  return <ConfiguredAuthGate>{children}</ConfiguredAuthGate>
}

function ConfiguredAuthGate({ children }: PropsWithChildren) {
  const session = useAppSession()

  if (session.isLoading || session.activeNavigator) {
    return (
      <AuthFrame>
        <div className="auth-spinner" />
        <p className="text-sm text-text-secondary">Restoring your secure session…</p>
      </AuthFrame>
    )
  }

  if (session.error) {
    return (
      <AuthFrame>
        <div className="auth-mark auth-mark-danger">
          <ShieldCheck size={24} />
        </div>
        <h1 className="text-xl font-semibold text-text-primary">Sign-in could not be completed</h1>
        <p className="max-w-md text-center text-sm text-text-secondary">
          {session.error.message}
        </p>
        <button
          onClick={() => void session.signIn()}
          className="primary-button"
        >
          Try again
        </button>
      </AuthFrame>
    )
  }

  if (!session.isAuthenticated) {
    configureAuthorization(null)
    return (
      <AuthFrame>
        <div className="auth-mark">
          <ShieldCheck size={24} />
        </div>
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-text-primary">
            Infrastructure work starts here
          </h1>
          <p className="max-w-md text-sm leading-6 text-text-secondary">
            Sign in with your administrator account to open projects, targets, and deployment history.
          </p>
        </div>
        <button
          onClick={() => void session.signIn()}
          className="primary-button"
        >
          <LogIn size={16} />
          Sign in with Zitadel
        </button>
      </AuthFrame>
    )
  }

  configureAuthorization({
    getAccessToken: () => session.accessToken,
    onUnauthorized: () => {
      void session.signIn()
    },
  })

  return children
}

function AuthSetupRequired() {
  return (
    <AuthFrame>
      <div className="auth-mark">
        <Wrench size={24} />
      </div>
      <div className="space-y-2 text-center">
        <h1 className="text-xl font-semibold text-text-primary">Zitadel configuration required</h1>
        <p className="max-w-lg text-sm leading-6 text-text-secondary">
          Add <code>VITE_ZITADEL_AUTHORITY</code> and <code>VITE_ZITADEL_CLIENT_ID</code> to
          your local environment, then restart the frontend.
        </p>
      </div>
    </AuthFrame>
  )
}

function AuthFrame({ children }: PropsWithChildren) {
  return (
    <main className="min-h-svh bg-surface px-6 py-12 grid place-items-center">
      <div className="auth-panel">{children}</div>
    </main>
  )
}
