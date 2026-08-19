import { Box, Stack, Typography } from '@mui/material'

type Props = {
  inverse?: boolean
  compact?: boolean
}

export default function BrandLogo({ inverse = false, compact = false }: Props) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }} aria-label="AI-ExpTracker">
      <Box
        sx={{
          width: compact ? 36 : 42,
          height: compact ? 36 : 42,
          display: 'grid',
          placeItems: 'center',
          borderRadius: compact ? 2 : 2.5,
          color: 'white',
          background: 'linear-gradient(145deg, #38bdf8, #2563eb 58%, #4338ca)',
          boxShadow: inverse ? '0 10px 28px rgba(15, 23, 42, .3)' : '0 8px 22px rgba(37, 99, 235, .24)',
        }}
      >
        <svg width={compact ? 23 : 27} height={compact ? 23 : 27} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5 21.5V16M11 21.5V11M17 21.5V7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M4.5 22H22.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".72" />
          <path d="M21.5 5.2L22.35 7.15L24.3 8L22.35 8.85L21.5 10.8L20.65 8.85L18.7 8L20.65 7.15L21.5 5.2Z" fill="currentColor" />
        </svg>
      </Box>
      <Typography
        component="span"
        sx={{
          fontWeight: 850,
          fontSize: compact ? '1rem' : '1.12rem',
          letterSpacing: '-0.035em',
          color: inverse ? 'white' : 'text.primary',
        }}
      >
        AI-ExpTracker
      </Typography>
    </Stack>
  )
}
