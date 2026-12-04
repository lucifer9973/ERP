export const spacing = {
  base: '4px',
  scale: {
    0: '0',
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
    20: '80px',
    24: '96px',
  },
  patterns: {
    inset: {
      sm: '8px 12px',
      md: '12px 16px',
      lg: '16px 24px',
    },
    stack: {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
    },
    inline: {
      sm: '8px',
      md: '16px',
      lg: '24px',
    },
  },
} as const;

export type SpacingScaleKey = keyof typeof spacing.scale;
export type InsetPatternKey = keyof typeof spacing.patterns.inset;
export type StackPatternKey = keyof typeof spacing.patterns.stack;
export type InlinePatternKey = keyof typeof spacing.patterns.inline;
