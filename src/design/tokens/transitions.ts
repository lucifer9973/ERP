export const transitions = {
  duration: {
    instant: '0ms',
    fast: '100ms',
    normal: '200ms',
    slow: '300ms',
    slower: '500ms',
  },
  easing: {
    linear: 'linear',
    out: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    in: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  patterns: {
    hover: 'all 100ms ease-out',
    focus: 'all 100ms ease-out',
    modal: 'all 200ms ease-in-out',
    drawer: 'transform 200ms ease-out, opacity 200ms ease-in-out',
    dropdown: 'transform 200ms ease-out, opacity 200ms ease-in-out',
    accordion: 'height 300ms ease-in-out, opacity 200ms ease-in-out',
    toast: 'transform 200ms ease-out, opacity 200ms ease-in-out',
  },
} as const;

export type DurationKey = keyof typeof transitions.duration;
export type EasingKey = keyof typeof transitions.easing;
export type TransitionPatternKey = keyof typeof transitions.patterns;
