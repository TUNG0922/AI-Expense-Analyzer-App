import { useState, type FormEvent } from 'react'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import LockRounded from '@mui/icons-material/LockRounded'
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded'
import VisibilityRounded from '@mui/icons-material/VisibilityRounded'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import axios from 'axios'
import { api, type ApiError, type AuthResponse } from '../api/client'
import BrandLogo from '../branding/BrandLogo'

type Mode = 'login' | 'register'
type Props = { onAuthenticated: (response: AuthResponse) => void }
type Fields = { name: string; email: string; password: string }

const initialFields: Fields = { name: '', email: '', password: '' }
const benefits = ['Smart expense categorisation', 'Clear monthly spending trends', 'Insights based on verified data']

export default function AuthPage({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [fields, setFields] = useState(initialFields)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const changeMode = (next: Mode) => {
    setMode(next)
    setError('')
    setFieldErrors({})
    setShowPassword(false)
  }

  const update = (field: keyof Fields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: '' }))
  }

  const validate = () => {
    const errors: Record<string, string> = {}
    if (mode === 'register' && !fields.name.trim()) errors.name = 'Enter your name'
    if (!/^\S+@\S+\.\S+$/.test(fields.email.trim())) errors.email = 'Enter a valid email address'
    if (fields.password.length < 8) errors.password = 'Use at least 8 characters'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setError('')
    try {
      const payload = mode === 'register'
        ? { name: fields.name.trim(), email: fields.email.trim(), password: fields.password }
        : { email: fields.email.trim(), password: fields.password }
      const response = await api.post<AuthResponse>(`/auth/${mode}`, payload)
      onAuthenticated(response.data)
    } catch (requestError) {
      if (axios.isAxiosError<ApiError>(requestError)) {
        setError(requestError.response?.data?.message ?? 'We could not connect to the server. Check that the backend is running and try again.')
        setFieldErrors(requestError.response?.data?.details ?? {})
      } else setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(480px, 1.08fr) minmax(480px, .92fr)' }, bgcolor: '#f8fafc' }}>
      <Box sx={{ display: { xs: 'none', lg: 'flex' }, position: 'relative', overflow: 'hidden', p: { lg: 7, xl: 9 }, color: 'white', flexDirection: 'column', justifyContent: 'space-between', background: 'linear-gradient(145deg, #0f2744 0%, #123d70 58%, #155e9d 100%)' }}>
        <Box sx={{ position: 'absolute', width: 440, height: 440, borderRadius: '50%', bgcolor: 'rgba(56,189,248,.14)', filter: 'blur(2px)', top: -180, right: -130 }} />
        <Box sx={{ position: 'absolute', width: 340, height: 340, borderRadius: '50%', bgcolor: 'rgba(99,102,241,.2)', bottom: -160, left: -80 }} />
        <Box sx={{ position: 'relative' }}><BrandLogo inverse /></Box>

        <Stack spacing={4} sx={{ position: 'relative', maxWidth: 590 }}>
          <Box>
            <Typography variant="h2" sx={{ fontWeight: 850, letterSpacing: '-0.055em', lineHeight: 1.04, mb: 3 }}>
              Make every ringgit easier to understand.
            </Typography>
            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,.72)', lineHeight: 1.65, maxWidth: 520 }}>
              A calmer, smarter way to track expenses, stay on budget, and understand your monthly habits.
            </Typography>
          </Box>
          <Stack spacing={1.8}>
            {benefits.map((benefit) => (
              <Stack key={benefit} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <CheckCircleRounded sx={{ color: '#7dd3fc', fontSize: 21 }} />
                <Typography sx={{ color: 'rgba(255,255,255,.86)', fontWeight: 600 }}>{benefit}</Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
        <Typography variant="body2" sx={{ position: 'relative', color: 'rgba(255,255,255,.55)' }}>Private by design. Your financial data stays under your control.</Typography>
      </Box>

      <Box sx={{ position: 'relative', display: 'flex', alignItems: 'center', background: 'radial-gradient(circle at 90% 0%, #dbeafe 0, transparent 30%), #f8fafc' }}>
        <Container maxWidth="sm" sx={{ py: { xs: 3, sm: 6 }, px: { xs: 2, sm: 4 } }}>
          <Box sx={{ display: { xs: 'block', lg: 'none' }, mb: 3 }}><BrandLogo /></Box>
          <Paper elevation={0} sx={{ width: '100%', p: { xs: 3, sm: 5 }, border: '1px solid', borderColor: 'rgba(226,232,240,.9)', boxShadow: '0 24px 70px rgba(15,23,42,.09)' }}>
            <Stack spacing={3}>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Box sx={{ width: 48, height: 48, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 3, bgcolor: '#eff6ff', color: 'primary.main' }}><LockRounded /></Box>
                <Box>
                  <Typography component="h1" variant="h4" sx={{ fontWeight: 850, letterSpacing: '-0.035em' }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</Typography>
                  <Typography color="text.secondary" sx={{ mt: .5 }}>{mode === 'login' ? 'Sign in to view your financial dashboard.' : 'It only takes a moment to get started.'}</Typography>
                </Box>
              </Stack>

              <Stack direction="row" sx={{ p: .6, bgcolor: '#f1f5f9', borderRadius: 2.5 }}>
                {(['login', 'register'] as const).map((item) => (
                  <Button key={item} fullWidth onClick={() => changeMode(item)} variant={mode === item ? 'contained' : 'text'} disableElevation sx={{ minHeight: 42, color: mode === item ? 'white' : 'text.secondary' }}>
                    {item === 'login' ? 'Log in' : 'Create account'}
                  </Button>
                ))}
              </Stack>

              {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}

              <Box component="form" onSubmit={(event) => void submit(event)} noValidate>
                <Stack spacing={2.25}>
                  {mode === 'register' && <TextField label="Full name" placeholder="e.g. Alex Tan" autoComplete="name" value={fields.name} onChange={(event) => update('name', event.target.value)} error={Boolean(fieldErrors.name)} helperText={fieldErrors.name} autoFocus />}
                  <TextField label="Email address" placeholder="you@example.com" type="email" autoComplete="email" value={fields.email} onChange={(event) => update('email', event.target.value)} error={Boolean(fieldErrors.email)} helperText={fieldErrors.email} autoFocus={mode === 'login'} />
                  <TextField
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={fields.password}
                    onChange={(event) => update('password', event.target.value)}
                    error={Boolean(fieldErrors.password)}
                    helperText={fieldErrors.password || (mode === 'register' ? 'Use 8–72 characters' : '')}
                    slotProps={{ input: { endAdornment: <InputAdornment position="end"><IconButton edge="end" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <VisibilityOffRounded /> : <VisibilityRounded />}</IconButton></InputAdornment> } }}
                  />
                  <Button type="submit" size="large" variant="contained" disabled={submitting} sx={{ minHeight: 50, fontSize: '1rem', mt: .5 }}>
                    {submitting ? <CircularProgress size={22} color="inherit" /> : mode === 'login' ? 'Log in securely' : 'Create my account'}
                  </Button>
                </Stack>
              </Box>

              <Divider><Typography variant="caption" color="text.secondary">SECURE ACCESS</Typography></Divider>
              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', lineHeight: 1.6 }}>
                Your password is encrypted and never displayed or shared.
              </Typography>
            </Stack>
          </Paper>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2.5, textAlign: 'center' }}>© 2026 AI-ExpTracker · Personal expense intelligence</Typography>
        </Container>
      </Box>
    </Box>
  )
}
