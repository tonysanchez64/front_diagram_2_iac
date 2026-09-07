import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/ibm-plex-sans'
import './index.css'
import App from './App'
import { ThemeProvider } from '@/components/shared/theme-provider'
import { ToastContainer } from '@/components/shared/toast-container'
import { AppAuthProvider } from '@/auth/app-auth-provider'
import { AuthGate } from '@/components/auth/auth-gate'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <AppAuthProvider>
        <AuthGate>
          <App />
          <ToastContainer />
        </AuthGate>
      </AppAuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
