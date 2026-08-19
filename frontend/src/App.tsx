import { useEffect, useState } from 'react'
import { Box, CircularProgress, Typography } from '@mui/material'
import AuthPage from './auth/AuthPage'
import Dashboard from './dashboard/Dashboard'
import { api, authorization, type AuthResponse, type User } from './api/client'

const TOKEN_KEY = 'expense-analyzer-token'

type Session = { token: string; user: User }

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [storedToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [restoring, setRestoring] = useState(Boolean(storedToken))

  useEffect(() => {
    let active = true
    const token = storedToken
    if (!token) return () => { active = false }

    api.get<User>('/users/me', { headers: authorization(token) })
      .then((response) => {
        if (active) setSession({ token, user: response.data })
      })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => {
        if (active) setRestoring(false)
      })

    return () => { active = false }
  }, [storedToken])

  const authenticated = (response: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, response.accessToken)
    setSession({ token: response.accessToken, user: response.user })
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    setSession(null)
  }

  if (restoring) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <Box sx={{ textAlign: 'center' }}><CircularProgress /><Typography color="text.secondary" sx={{ mt: 2 }}>Restoring your session�</Typography></Box>
      </Box>
    )
  }

  return session ? <Dashboard user={session.user} token={session.token} onLogout={logout} /> : <AuthPage onAuthenticated={authenticated} />
}
