export const colors = {
    pitch: '#090B0A',
    graphite: '#141816',
    elevated: '#202622',
    hover: '#252D27',
    lime: '#B7F34A',
    limeHover: '#C8FF69',
    limeMuted: '#34451F',
    ink: '#F3F5F2',
    secondary: '#A7B0A9',
    muted: '#858D87',
    success: '#36C98F',
    danger: '#F05252',
    warning: '#F2B84B',
    line: '#303A31',
    lineStrong: '#424A44',
} as const;

export const fonts = {
    display: "'Space Grotesk Variable', 'Space Grotesk', system-ui, sans-serif",
    sans: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
} as const;

export const radii = {
    xs: 2,
    sm: 4,
    md: 8,
    lg: 14,
} as const;

export const touch = {
    min: 44,
    primary: 48,
} as const;

export const motion = {
    press: 0.14,
    ui: 0.2,
    modal: 0.22,
    data: 0.4,
} as const;

export const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
