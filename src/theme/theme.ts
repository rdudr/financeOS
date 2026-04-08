export const theme = {
  colors: {
    background: '#0a0a0c', // Deep black
    surface: 'rgba(25, 25, 28, 0.65)', // Glassmorphism base
    border: 'rgba(255, 255, 255, 0.1)',
    primary: '#00F0FF', // Accented Electric Blue
    text: '#FFFFFF',
    textSecondary: '#A0A0A0',
    icon: '#FFFFFF',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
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
