"use client";

import { Button } from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@haive/ui"
import { useTheme } from "next-themes";
import { Moon, Sun, Laptop, Palette } from "lucide-react";
import { themes, ThemeDefinition } from "@haive/ui";
import { useEffect, useState } from "react";
import { useEnhancedTheme, ThemePack } from "@haive/ui/theme";

// Map our theme class names to the actual theme pack names
const mapThemeToThemePack = (className: string): ThemePack | null => {
  if (!className || className === "") return null;
  
  // Handle special case for burgundy
  if (className === "theme-burgundy") return "burgundy" as ThemePack;
  
  // Handle theme packs (theme-pack-midnight, theme-pack-forest, etc.)
  if (className.startsWith("theme-pack-")) {
    const packName = className.substring(11); // Remove "theme-pack-" prefix
    return packName as ThemePack;
  }
  
  // Handle regular themes (theme-blue, theme-green, etc.)
  if (className.startsWith("theme-")) {
    return className.substring(6) as ThemePack;
  }
  
  // For any other case, just return the class name as is
  return className as ThemePack;
};

export function ThemeMenu() {
  const { theme: colorMode, setTheme } = useTheme();
  const { theme: enhancedTheme, setThemePack, setColor, setMode } = useEnhancedTheme();
  const [mounted, setMounted] = useState(false);

  // Only show the UI once mounted on the client
  useEffect(() => {
    setMounted(true);
  }, []);

  // Helper function to apply a theme
  const applyTheme = (themeClassName: string) => {
    // Find the selected theme definition
    const selectedTheme = themes.find((t) => t.className === themeClassName);
    
    if (!selectedTheme) return;
    
    // Convert our theme class name to theme pack name
    const themePack = mapThemeToThemePack(themeClassName);
    
    if (themePack) {
      // Apply the theme pack
      setThemePack(themePack);
      console.log(`Setting theme pack to: ${themePack}`);
    } else {
      // For the default theme
      setColor("blue");
      setThemePack("none");
      console.log("Setting default blue theme");
    }
  };

  // Set light/dark mode
  const handleModeChange = (mode: "light" | "dark" | "system") => {
    setTheme(mode);
    setMode(mode);
  };

  // Helper to check if a theme is active
  const isThemeActive = (className: string): boolean => {
    if (!className) {
      // Default theme is active when no theme pack is set
      return enhancedTheme.themePack === "none";
    }
    
    // Check if this theme pack is active
    const themePack = mapThemeToThemePack(className);
    return enhancedTheme.themePack === themePack;
  };

  if (!mounted) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-secondary">
          <Palette className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-3 pt-2 pb-1">
          <h4 className="font-medium text-sm mb-2">Appearance</h4>
          <div className="grid grid-cols-3 gap-1">
            <Button
              variant={colorMode === "light" ? "default" : "outline"}
              size="sm"
              onClick={() => handleModeChange("light")}
              className="h-8 px-0 w-full"
            >
              <Sun className="h-4 w-4 mr-1" />
              <span className="text-xs">Light</span>
            </Button>
            <Button
              variant={colorMode === "dark" ? "default" : "outline"}
              size="sm"
              onClick={() => handleModeChange("dark")}
              className="h-8 px-0 w-full"
            >
              <Moon className="h-4 w-4 mr-1" />
              <span className="text-xs">Dark</span>
            </Button>
            <Button
              variant={colorMode === "system" ? "default" : "outline"}
              size="sm"
              onClick={() => handleModeChange("system")}
              className="h-8 px-0 w-full"
            >
              <Laptop className="h-4 w-4 mr-1" />
              <span className="text-xs">Auto</span>
            </Button>
          </div>
        </div>
        
        <DropdownMenuSeparator className="my-1" />
        
        <div className="px-3 pt-1 pb-2">
          <h4 className="font-medium text-sm mb-2">Color Theme</h4>
          <div className="gap-1 flex flex-col">
            {themes.map((theme) => (
              <div 
                key={theme.name}
                className={`py-1.5 px-2 cursor-pointer rounded-md hover:bg-accent ${
                  isThemeActive(theme.className) ? "bg-accent/50" : ""
                }`}
                onClick={() => applyTheme(theme.className)}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <div className="flex space-x-0.5">
                      <div className="h-3 w-3 rounded-sm bg-primary" />
                      <div className="h-3 w-3 rounded-sm bg-secondary" />
                      <div className="h-3 w-3 rounded-sm bg-accent" />
                    </div>
                    <span className="text-sm">{theme.name}</span>
                  </div>
                  {isThemeActive(theme.className) && (
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {enhancedTheme.themePack && enhancedTheme.themePack !== "none" && (
          <div className="px-3 py-2 bg-muted/50 rounded-b-md text-xs text-muted-foreground">
            {themes.find((t) => mapThemeToThemePack(t.className) === enhancedTheme.themePack)?.description || 
             "Custom theme applied"}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 