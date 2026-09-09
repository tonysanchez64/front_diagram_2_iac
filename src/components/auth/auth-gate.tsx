import { useEffect, useRef, useState, type PropsWithChildren } from 'react'
import { RefreshCw, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react'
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
  const [authFailure, setAuthFailure] = useState<string | null>(null)
  const loginStarted = useRef(false)
  const { accessToken, isAuthenticated, signIn, signOut } = session

  if (isAuthenticated && accessToken) {
    configureAuthorization({
      getAccessToken: () => accessToken,
      onUnauthorized: (reason) => {
        setAuthFailure(
          reason
            ? `Backend returned 401: "${reason}".`
            : 'The backend rejected your authorization token (401 Unauthorized).',
        )
      },
    })
  } else if (!isAuthenticated) {
    configureAuthorization(null)
  }

  useEffect(() => {
    if (
      authFailure ||
      session.isLoading ||
      session.activeNavigator ||
      session.error ||
      session.isAuthenticated ||
      loginStarted.current
    ) {
      return
    }

    loginStarted.current = true
    void session.signIn().catch(() => {
      loginStarted.current = false
    })
  }, [session, authFailure])

  if (authFailure) {
    return (
      <AuthFrame>
        <div className="auth-mark auth-mark-danger">
          <ShieldAlert size={24} />
        </div>
        <h1 className="text-xl font-semibold text-text-primary">Backend Authorization Failed</h1>
        <p className="max-w-md text-center text-sm text-text-secondary leading-relaxed">
          {authFailure}
        </p>
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => {
              setAuthFailure(null)
              void signOut().then(() => signIn())
            }}
            className="primary-button"
          >
            <RefreshCw size={14} />
            Re-authenticate with Zitadel
          </button>
        </div>
      </AuthFrame>
    )
  }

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
    return (
      <AuthFrame>
        <div className="auth-spinner" />
        <p className="text-sm text-text-secondary">Redirecting to login…</p>
      </AuthFrame>
    )
  }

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
