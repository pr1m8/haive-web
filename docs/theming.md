# Staidium Theme System Documentation

The Staidium platform includes a powerful and flexible theming system that allows for customization of the application's appearance, including color schemes, typography, and UI elements.

## Overview

The theme system provides:

- Light/dark mode switching
- Predefined theme packs (Midnight, Forest, Royal, etc.)
- Typography customization (font family, size)
- Border radius customization

## Using Themes

### Theme Menu Component

The simplest way to allow users to change themes is to include the `EnhancedThemeMenu` component:

```tsx
import { EnhancedThemeMenu } from "@/components/theme";

function MyComponent() {
  return (
    <div>
      <EnhancedThemeMenu />
      {/* Your other components */}
    </div>
  );
}
```

This provides a dropdown menu with options for:
- Light/dark/system mode
- Theme selection
- Typography settings

### Programmatic Theme Control

For programmatic control of themes, use the `useEnhancedTheme` hook:

```tsx
import { useEnhancedTheme } from "@/components/enhanced-theme-provider";
import { useTheme } from "next-themes";

function ThemeController() {
  const { theme: colorMode, setTheme } = useTheme();
  const { 
    theme: enhancedTheme, 
    setThemePack, 
    setColor, 
    setMode,
    setRadius 
  } = useEnhancedTheme();

  // Set light/dark mode
  const setLightMode = () => {
    setTheme("light");
    setMode("light");
  };

  // Apply a theme pack
  const applyMidnightTheme = () => {
    setThemePack("midnight");
  };

  // Set border radius
  const setRoundedCorners = () => {
    setRadius("large");
  };

  return (
    <div>
      <button onClick={setLightMode}>Light Mode</button>
      <button onClick={applyMidnightTheme}>Midnight Theme</button>
      <button onClick={setRoundedCorners}>Rounded Corners</button>
      
      <div>Current theme: {enhancedTheme.themePack}</div>
      <div>Current mode: {colorMode}</div>
    </div>
  );
}
```

## Available Theme Packs

The application includes several predefined theme packs:

- **Default**: Standard blue Shadcn UI theme
- **Burgundy**: Warm professional theme with burgundy and amber tones
- **Midnight**: Dark midnight blue theme
- **Forest**: Dark forest green theme with earthy tones
- **Royal**: Deep purple theme with a royal aesthetic
- **Amber Glow**: Warm amber theme with golden highlights
- **Rose Noir**: Dark rose theme with elegant noir styling
- **Graphite**: Professional slate grey theme
- **Monochrome**: Classic black and white theme
- **Nord**: Cool blue-grey theme inspired by Nordic landscapes
- **Synthwave**: Retro 80s-inspired purple and blue neon theme
- **Cyberpunk**: High contrast yellow and blue futuristic theme

## Theme API Reference

### useEnhancedTheme Hook

```tsx
const { 
  theme,           // Current theme state
  setThemePack,    // Function to set theme pack (e.g., "midnight", "forest")
  setColor,        // Function to set primary color
  setMode,         // Function to set mode ("light", "dark", "system")
  setRadius        // Function to set border radius ("none", "small", "medium", "large", "full")
} = useEnhancedTheme();
```

### Theme State Properties

The `theme` object from `useEnhancedTheme()` includes:

```tsx
{
  themePack: string,  // Current theme pack name
  color: string,      // Primary color
  mode: string,       // "light", "dark", or "system"
  radius: string      // Border radius setting
}
```

## Creating Custom Themes

To create a custom theme, add it to the `themes.ts` file:

```tsx
export const myCustomTheme: ThemeDefinition = {
  name: "My Custom Theme",
  className: "theme-my-custom",
  description: "Description of your custom theme",
  light: {
    // Light mode colors
    background: "0 0% 100%",
    foreground: "224 71.4% 4.1%",
    primary: "221 83% 53%",
    // Add all required color properties...
  },
  dark: {
    // Dark mode colors
    background: "224 71.4% 4.1%",
    foreground: "210 40% 98%",
    primary: "221 83% 53%",
    // Add all required color properties...
  }
};

// Don't forget to add your theme to the themes array
export const themes: ThemeDefinition[] = [
  // Existing themes...
  myCustomTheme
];
```

## Best Practices

1. **Use Theme Variables**: Always use theme CSS variables in your styles instead of hardcoded colors:
   ```css
   /* Good */
   .myComponent {
     background-color: hsl(var(--background));
     color: hsl(var(--foreground));
   }

   /* Bad */
   .myComponent {
     background-color: #1e293b;
     color: #f8fafc;
   }
   ```

2. **Test All Themes**: When developing new UI components, test them with different themes to ensure they look good in all color schemes.

3. **Component Style Guidelines**:
   - Use `bg-background` and `text-foreground` for base containers
   - Use `bg-card` and `text-card-foreground` for card elements
   - Use `border-border` for borders
   - Use `bg-primary` and `text-primary-foreground` for primary actions

## Troubleshooting

- **Theme Not Applying**: Make sure you're using the theme CSS variables or utility classes in your components.
- **Custom Theme Not Showing**: Ensure you've added your custom theme to the `themes` array.
- **Theme Shows Incorrectly**: Check that all required color properties are defined in your theme definition. 