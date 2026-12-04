export const colors = {
  brand: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
    950: '#172554',
  },
  // Stakeholder Role Colors from Figma (Canvas 229:1146 "UI")
  role: {
    student: '#8963F4', // Vibrant Iris Purple
    studentBg: 'rgba(137, 99, 244, 0.1)',
    teacher: '#CC6069', // Coral Rose
    teacherBg: 'rgba(204, 96, 105, 0.1)',
    parent: '#4ABDAC', // Fresh Ocean Teal
    parentBg: 'rgba(74, 189, 172, 0.1)',
    admin: '#4D69BD', // Executive Slate Royal Blue
    adminBg: 'rgba(77, 105, 189, 0.1)',
    warden: '#2563EB', // Cobalt Blue
    wardenBg: 'rgba(37, 99, 235, 0.1)',
    gate: '#DC2626', // Crimson Security Red
    gateBg: 'rgba(220, 38, 38, 0.1)',
  },
  success: {
    50: '#f0fdf4',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
  },
  warning: {
    50: '#fffbeb',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
  },
  error: {
    50: '#fef2f2',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
  },
  info: {
    50: '#ecfeff',
    500: '#06b6d4',
    600: '#0891b2',
  },
  neutral: {
    0: '#ffffff',
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0a0a0a',
  },
} as const;

export type ColorScale = typeof colors.brand;
export type ColorName = keyof typeof colors;
