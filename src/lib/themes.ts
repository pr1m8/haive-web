/**
 * Theme definitions for the application
 */

export interface ThemeColors {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  radius: string;
}

export interface ChartColors {
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
}

export interface ThemeDefinition {
  name: string;
  className: string;
  description: string;
  light?: ThemeColors & ChartColors;
  dark?: ThemeColors & ChartColors;
}

/**
 * Burgundy theme - A warm, professional theme with burgundy primary and amber secondary colors
 */
export const burgundyTheme: ThemeDefinition = {
  name: "Burgundy",
  className: "theme-burgundy",
  description: "Warm, professional theme with burgundy and amber tones",
  light: {
    background: "0 0% 93%",
    foreground: "0 0% 5%",
    card: "0 0% 89%",
    cardForeground: "0 0% 5%",
    popover: "0 0% 89%",
    popoverForeground: "0 0% 5%",
    primary: "4 56% 35%",
    primaryForeground: "0 0% 95%",
    secondary: "34 56% 35%",
    secondaryForeground: "0 0% 100%",
    muted: "0 0% 77%",
    mutedForeground: "0 0% 30%",
    accent: "334 56% 40%",
    accentForeground: "0 0% 100%",
    destructive: "12 94% 58%",
    destructiveForeground: "0 0% 0%",
    border: "0 0% 82%",
    input: "0 0% 82%",
    ring: "354 56% 27%",
    radius: "0.25rem",
    chart1: "4 56% 30%",
    chart2: "154 56% 30%",
    chart3: "214 56% 30%",
    chart4: "334 56% 30%",
    chart5: "34 56% 30%",
  },
  dark: {
    background: "0 0% 8%",
    foreground: "0 0% 95%",
    card: "0 0% 17%",
    cardForeground: "0 0% 95%",
    popover: "0 0% 17%",
    popoverForeground: "0 0% 95%",
    primary: "4 56% 23%",
    primaryForeground: "0 0% 95%",
    secondary: "35 56% 25%",
    secondaryForeground: "0 0% 95%",
    muted: "0 0% 34%",
    mutedForeground: "0 0% 70%",
    accent: "334 56% 22%",
    accentForeground: "0 0% 95%",
    destructive: "12 94% 45%",
    destructiveForeground: "0 0% 100%",
    border: "0 0% 34%",
    input: "0 0% 37%",
    ring: "354 56% 27%",
    radius: "0.25rem",
    chart1: "4 56% 30%",
    chart2: "154 56% 30%",
    chart3: "214 56% 30%",
    chart4: "334 56% 30%",
    chart5: "34 56% 30%",
  },
};

/**
 * Default blue theme that comes with Shadcn UI
 */
export const defaultTheme: ThemeDefinition = {
  name: "Default",
  className: "",
  description: "Default blue Shadcn UI theme",
  light: {
    background: "0 0% 100%",
    foreground: "224 71.4% 4.1%",
    card: "0 0% 100%",
    cardForeground: "224 71.4% 4.1%",
    popover: "0 0% 100%",
    popoverForeground: "224 71.4% 4.1%",
    primary: "221 83% 53%",
    primaryForeground: "210 40% 98%",
    secondary: "210 40% 96.1%",
    secondaryForeground: "222.2 47.4% 11.2%",
    muted: "210 40% 96.1%",
    mutedForeground: "215.4 16.3% 46.9%",
    accent: "210 40% 96.1%",
    accentForeground: "222.2 47.4% 11.2%",
    destructive: "0 84.2% 60.2%",
    destructiveForeground: "210 40% 98%",
    border: "214.3 31.8% 91.4%",
    input: "214.3 31.8% 91.4%",
    ring: "221 83% 53%",
    radius: "0.5rem",
    chart1: "221 83% 53%",
    chart2: "142 71% 45%",
    chart3: "217 91% 60%",
    chart4: "41 88% 64%",
    chart5: "316 73% 52%",
  },
  dark: {
    background: "224 71.4% 4.1%",
    foreground: "210 40% 98%",
    card: "224 71.4% 4.1%",
    cardForeground: "210 40% 98%",
    popover: "224 71.4% 4.1%",
    popoverForeground: "210 40% 98%",
    primary: "221 83% 53%",
    primaryForeground: "210 40% 98%",
    secondary: "215 27.9% 16.9%",
    secondaryForeground: "210 40% 98%",
    muted: "215 27.9% 16.9%",
    mutedForeground: "217.9 10.6% 64.9%",
    accent: "215 27.9% 16.9%",
    accentForeground: "210 40% 98%",
    destructive: "0 62.8% 30.6%",
    destructiveForeground: "210 40% 98%",
    border: "215 27.9% 16.9%",
    input: "215 27.9% 16.9%",
    ring: "221 83% 53%",
    radius: "0.5rem",
    chart1: "221 83% 53%",
    chart2: "142 71% 45%",
    chart3: "217 91% 60%",
    chart4: "41 88% 64%",
    chart5: "316 73% 52%",
  },
};

// Theme pack definitions (referencing CSS classes)
export const midnightTheme: ThemeDefinition = {
  name: "Midnight",
  className: "theme-pack-midnight",
  description: "Dark midnight blue theme for night use",
};

export const forestTheme: ThemeDefinition = {
  name: "Forest",
  className: "theme-pack-forest",
  description: "Dark forest green theme with earthy tones",
};

export const royalTheme: ThemeDefinition = {
  name: "Royal",
  className: "theme-pack-royal",
  description: "Deep purple theme with a royal aesthetic",
};

export const amberGlowTheme: ThemeDefinition = {
  name: "Amber Glow",
  className: "theme-pack-amber-glow",
  description: "Warm amber theme with golden highlights",
};

export const roseNoirTheme: ThemeDefinition = {
  name: "Rose Noir",
  className: "theme-pack-rose-noir",
  description: "Dark rose theme with elegant noir styling",
};

export const graphiteTheme: ThemeDefinition = {
  name: "Graphite",
  className: "theme-pack-graphite",
  description: "Professional slate grey theme",
};

export const monochromeTheme: ThemeDefinition = {
  name: "Monochrome",
  className: "theme-pack-monochrome",
  description: "Classic black and white theme",
};

export const nordTheme: ThemeDefinition = {
  name: "Nord",
  className: "theme-pack-nord",
  description: "Cool blue-grey theme inspired by Nordic landscapes",
};

export const synthwaveTheme: ThemeDefinition = {
  name: "Synthwave",
  className: "theme-pack-synthwave",
  description: "Retro 80s-inspired purple and blue neon theme",
};

export const cyberpunkTheme: ThemeDefinition = {
  name: "Cyberpunk",
  className: "theme-pack-cyberpunk",
  description: "High contrast yellow and blue futuristic theme",
};

/**
 * List of all available themes
 */
export const themes: ThemeDefinition[] = [
  defaultTheme,
  burgundyTheme,
  midnightTheme,
  forestTheme,
  royalTheme,
  amberGlowTheme,
  roseNoirTheme,
  graphiteTheme,
  monochromeTheme,
  nordTheme,
  synthwaveTheme,
  cyberpunkTheme,
];

/**
 * Function to convert a theme to CSS variables
 */
export function themeToCssVariables(
  theme: ThemeColors & ChartColors,
): Record<string, string> {
  return {
    "--background": theme.background,
    "--foreground": theme.foreground,
    "--card": theme.card,
    "--card-foreground": theme.cardForeground,
    "--popover": theme.popover,
    "--popover-foreground": theme.popoverForeground,
    "--primary": theme.primary,
    "--primary-foreground": theme.primaryForeground,
    "--secondary": theme.secondary,
    "--secondary-foreground": theme.secondaryForeground,
    "--muted": theme.muted,
    "--muted-foreground": theme.mutedForeground,
    "--accent": theme.accent,
    "--accent-foreground": theme.accentForeground,
    "--destructive": theme.destructive,
    "--destructive-foreground": theme.destructiveForeground,
    "--border": theme.border,
    "--input": theme.input,
    "--ring": theme.ring,
    "--radius": theme.radius,
    "--chart-1": theme.chart1,
    "--chart-2": theme.chart2,
    "--chart-3": theme.chart3,
    "--chart-4": theme.chart4,
    "--chart-5": theme.chart5,
  };
}
