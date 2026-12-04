export const breakpoints = {
  xs: '375px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

export const breakpointValues = {
  xs: 375,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export const grid = {
  columns: 12,
  gap: '16px',
  maxWidth: '1400px',
  contentMaxWidth: '1200px',
} as const;

export type BreakpointKey = keyof typeof breakpoints;
