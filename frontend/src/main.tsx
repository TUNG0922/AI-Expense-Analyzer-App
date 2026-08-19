import React from 'react'
import ReactDOM from 'react-dom/client'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import App from './App'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4f46e5', dark: '#3730a3', light: '#e0e7ff' },
    secondary: { main: '#06b6d4', dark: '#0e7490', light: '#cffafe' },
    success: { main: '#16a34a' },
    warning: { main: '#f59e0b' },
    background: { default: '#f4f7ff', paper: '#ffffff' },
    text: { primary: '#172033', secondary: '#667085' },
    divider: '#e6eaf0',
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 11, boxShadow: 'none', transition: 'transform .2s ease, box-shadow .2s ease' }, contained: { backgroundImage: 'linear-gradient(135deg, #4f46e5, #2563eb)', boxShadow: '0 8px 20px rgba(79,70,229,.22)', '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 12px 26px rgba(79,70,229,.3)' } } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 20, borderColor: 'rgba(148,163,184,.22)', boxShadow: '0 8px 30px rgba(30,41,59,.055)' } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
    MuiLinearProgress: { styleOverrides: { root: { backgroundColor: '#e9eef8' } } },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>,
)
