export const theme = {
  colors: {
    background: '#0a0a0c', // Deep black glassmorphism base
    backgroundAlt: '#0f172a',
    surface: 'rgba(25, 25, 28, 0.65)',
    surfaceStrong: 'rgba(35, 35, 40, 0.85)',
    border: 'rgba(255, 255, 255, 0.1)',
    text: '#FFFFFF',
    textSecondary: '#A0A0A0', 
    muted: 'rgba(255, 255, 255, 0.5)',
    icon: '#FFFFFF',
    primary: '#00F0FF',
    accent: '#00F0FF', // Accented Electric Blue (legacy compatibility)
    accentStrong: '#00D0FF',
    danger: '#ff7d7d',
    warning: '#ffd166',
    success: '#7cf28e',
    cardGlow: 'rgba(0, 240, 255, 0.15)',
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 22,
    xl: 28,
  },
  radius: {
    sm: 14,
    md: 20,
    lg: 28,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    round: 9999,
  },
  typography: {
    h1: { fontSize: 24, fontWeight: '700' as const, color: '#FFFFFF' },
    h2: { fontSize: 20, fontWeight: '600' as const, color: '#FFFFFF' },
    body: { fontSize: 16, fontWeight: '400' as const, color: '#FFFFFF' },
    caption: { fontSize: 14, fontWeight: '400' as const, color: '#A0A0A0' },
  }
};
