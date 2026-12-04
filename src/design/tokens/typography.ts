export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'].join(', '),
    mono: ['JetBrains Mono', 'Fira Code', 'monospace'].join(', '),
  },
  fontSize: {
    display: { size: '3rem', lineHeight: '1.1', weight: 700 },
    h1: { size: '2.25rem', lineHeight: '1.2', weight: 700 },
    h2: { size: '1.875rem', lineHeight: '1.3', weight: 600 },
    h3: { size: '1.5rem', lineHeight: '1.4', weight: 600 },
    h4: { size: '1.25rem', lineHeight: '1.4', weight: 600 },
    lg: { size: '1.125rem', lineHeight: '1.5', weight: 400 },
    base: { size: '1rem', lineHeight: '1.5', weight: 400 },
    sm: { size: '0.875rem', lineHeight: '1.5', weight: 400 },
    xs: { size: '0.75rem', lineHeight: '1.5', weight: 400 },
    'mono-sm': { size: '0.8125rem', lineHeight: '1.6', weight: 400 },
    'mono-base': { size: '0.9375rem', lineHeight: '1.6', weight: 400 },
  },
  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export type FontSizeKey = keyof typeof typography.fontSize;
export type FontWeightKey = keyof typeof typography.fontWeight;
