import {
  useMemo,
  type PropsWithChildren,
} from 'react'
import { AuthProvider } from 'react-oidc-context'
import { useAuth } from 'react-oidc-context'
import { isMockApiEnabled } from '@/config/runtime'
import {
  AppSessionContext,
  type AppSession,
} from '@/auth/app-session'
import { isZitadelConfigured, zitadelConfig } from './auth-config'

export function AppAuthProvider({ children }: PropsWithChildren) {
  if (isMockApiEnabled) {
    return (
      <AppSessionContext.Provider
        value={{
          isLoading: false,
          isAuthenticated: true,
          accessToken: 'demo-access-token',
          profile: {
            sub: 'demo-admin',
            name: 'Antonio Sánchez',
            preferred_username: 'admin',
            email: 'admin@diagram2iac.local',
          },
          signIn: async () => undefined,
          signOut: async () => undefined,
        }}
      >
        {children}
      </AppSessionContext.Provider>
    )
  }

  if (!isZitadelConfigured) {
    return (
      <AppSessionContext.Provider
        value={{
          isLoading: false,
          isAuthenticated: false,
          accessToken: null,
          profile: {},
          signIn: async () => undefined,
          signOut: async () => undefined,
        }}
      >
        {children}
      </AppSessionContext.Provider>
    )
  }

  return (
    <AuthProvider
      authority={zitadelConfig.authority}
      client_id={zitadelConfig.clientId}
      redirect_uri={zitadelConfig.redirectUri}
      post_logout_redirect_uri={zitadelConfig.postLogoutRedirectUri}
      scope={zitadelConfig.scope}
      response_type="code"
      automaticSilentRenew
      loadUserInfo
      onSigninCallback={() => {
        window.history.replaceState({}, document.title, '/')
      }}
    >
      <OidcSessionBridge>{children}</OidcSessionBridge>
    </AuthProvider>
  )
}

function OidcSessionBridge({ children }: PropsWithChildren) {
  const auth = useAuth()
  const session = useMemo<AppSession>(
    () => ({
      isLoading: auth.isLoading,
      isAuthenticated: auth.isAuthenticated,
      activeNavigator: auth.activeNavigator,
      error: auth.error,
      accessToken: (auth.user?.access_token || auth.user?.id_token) ?? null,
      profile: {
        sub: stringClaim(auth.user?.profile.sub),
        name: stringClaim(auth.user?.profile.name),
        preferred_username: stringClaim(auth.user?.profile.preferred_username),
        email: stringClaim(auth.user?.profile.email),
      },
      signIn: async () => {
        await auth.signinRedirect()
      },
      signOut: async () => {
        await auth.signoutRedirect()
      },
    }),
    [auth],
  )

  return (
    <AppSessionContext.Provider value={session}>
      {children}
    </AppSessionContext.Provider>
  )
}

function stringClaim(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}
