import { createContext, useContext } from 'react'

export interface AppSession {
  isLoading: boolean
  isAuthenticated: boolean
  activeNavigator?: string
  error?: Error
  accessToken: string | null
  profile: {
    sub?: string
    name?: string
    preferred_username?: string
    email?: string
  }
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

export const AppSessionContext = createContext<AppSession | null>(null)

export function useAppSession(): AppSession {
  const session = useContext(AppSessionContext)
  if (!session) {
    throw new Error('useAppSession must be used within AppAuthProvider')
  }
  return session
}
