"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { 
  Moon, 
  Sun, 
  Laptop, 
  Palette, 
  Check, 
  Type, 
  Sliders 
} from "lucide-react";
import { Button } from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@haive/ui"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"
import { Slider } from "@haive/ui"
import { Label } from "@haive/ui"
import { themes, ThemeDefinition, ThemeColors, ChartColors } from "@haive/ui";
import { useEnhancedTheme, ThemePack } from "@haive/ui/theme";

// Map theme class names to theme pack names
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

interface ThemePreviewCardProps {
  theme: ThemeDefinition;
  active: boolean;
  onClick: () => void;
}

function ThemePreviewCard({ theme, active, onClick }: ThemePreviewCardProps) {
  // We'll preview both light and dark versions of each theme
  const lightModeColors = theme.light || {} as ThemeColors & ChartColors;
  const darkModeColors = theme.dark || {} as ThemeColors & ChartColors;
  
  // Create theme colors for preview
  const lightThemeColors = {
    primary: lightModeColors.primary || 'hsl(221, 83%, 53%)',
    secondary: lightModeColors.secondary || 'hsl(210, 40%, 96%)',
    background: lightModeColors.background || 'hsl(0, 0%, 100%)',
    text: lightModeColors.foreground || 'hsl(222.2, 47.4%, 11.2%)',
    border: lightModeColors.border || 'hsl(214.3, 31.8%, 91.4%)',
  };

  const darkThemeColors = {
    primary: darkModeColors.primary || 'hsl(217, 91%, 60%)',
    secondary: darkModeColors.secondary || 'hsl(215, 25%, 27%)',
    background: darkModeColors.background || 'hsl(224, 71%, 4%)',
    text: darkModeColors.foreground || 'hsl(213, 31%, 91%)',
    border: darkModeColors.border || 'hsl(216, 34%, 17%)',
  };

  return (
    <button 
      onClick={onClick}
      className={`relative w-full p-3 rounded-lg transition-all ${
        active ? 'ring-2 ring-primary border-primary' : 'hover:bg-accent/50 border border-border'
      }`}
    >
      <div className="text-sm font-semibold mb-2">{theme.name}</div>
      
      {/* Theme color swatches */}
      <div className="flex gap-1 mb-3">
        <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: lightThemeColors.primary }} />
        <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: darkThemeColors.primary }} />
        <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: lightThemeColors.secondary }} />
        <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: darkThemeColors.background }} />
      </div>
      
      {/* Preview of theme in both modes */}
      <div className="flex gap-2">
        {/* Light mode preview */}
        <div 
          className="flex-1 h-10 rounded-md flex items-center justify-center text-xs p-1"
          style={{ 
            backgroundColor: lightThemeColors.background,
            color: lightThemeColors.text,
            border: `1px solid ${lightThemeColors.border}`
          }}
        >
          <span className="px-2 py-1 rounded-sm" style={{ backgroundColor: lightThemeColors.primary, color: 'white' }}>
            Light
          </span>
        </div>
        
        {/* Dark mode preview */}
        <div 
          className="flex-1 h-10 rounded-md flex items-center justify-center text-xs p-1"
          style={{ 
            backgroundColor: darkThemeColors.background,
            color: darkThemeColors.text,
            border: `1px solid ${darkThemeColors.border}`
          }}
        >
          <span className="px-2 py-1 rounded-sm" style={{ backgroundColor: darkThemeColors.primary, color: 'white' }}>
            Dark
          </span>
        </div>
      </div>
      
      {active && <Check className="absolute bottom-2 right-2 h-4 w-4 text-primary" />}
    </button>
  );
}

export function EnhancedThemeMenu() {
  const { theme: colorMode, setTheme } = useTheme();
  const { theme: enhancedTheme, setThemePack, setColor, setMode, setRadius } = useEnhancedTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("mode");
  const [fontSize, setFontSize] = useState(16);
  const [fontFamily, setFontFamily] = useState("system");

  // Only show the UI once mounted on the client
  useEffect(() => {
    setMounted(true);
  }, []);

  // Apply font settings
  useEffect(() => {
    if (!mounted) return;
    
    document.documentElement.style.setProperty("--font-size-base", `${fontSize}px`);
    
    let fontFamilyValue = "";
    switch (fontFamily) {
      case "system":
        fontFamilyValue = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        break;
      case "sans":
        fontFamilyValue = "Inter, 'Helvetica Neue', Arial, sans-serif";
        break;
      case "serif":
        fontFamilyValue = "Georgia, Cambria, 'Times New Roman', serif";
        break;
      case "mono":
        fontFamilyValue = "Menlo, Monaco, 'Courier New', monospace";
        break;
    }
    
    if (fontFamilyValue) {
      document.documentElement.style.setProperty("--font-family-base", fontFamilyValue);
    }
  }, [fontSize, fontFamily, mounted]);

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
          <span className="sr-only">Open theme settings</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center">
          <Palette className="h-4 w-4 mr-2" />
          Theme Settings
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator />
        
        <Tabs defaultValue="mode" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-3 mb-2">
            <TabsTrigger value="mode" className="text-xs">
              <Sun className="h-3.5 w-3.5 mr-1" /> Mode
            </TabsTrigger>
            <TabsTrigger value="theme" className="text-xs">
              <Palette className="h-3.5 w-3.5 mr-1" /> Theme
            </TabsTrigger>
            <TabsTrigger value="typography" className="text-xs">
              <Type className="h-3.5 w-3.5 mr-1" /> Font
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="mode" className="p-1">
            <div className="grid grid-cols-3 gap-1">
              <Button
                variant={colorMode === "light" ? "default" : "outline"}
                size="sm"
                onClick={() => handleModeChange("light")}
                className="h-20 flex flex-col gap-1 items-center justify-center"
              >
                <Sun className="h-6 w-6" />
                <span className="text-xs">Light</span>
              </Button>
              <Button
                variant={colorMode === "dark" ? "default" : "outline"}
                size="sm"
                onClick={() => handleModeChange("dark")}
                className="h-20 flex flex-col gap-1 items-center justify-center"
              >
                <Moon className="h-6 w-6" />
                <span className="text-xs">Dark</span>
              </Button>
              <Button
                variant={colorMode === "system" ? "default" : "outline"}
                size="sm"
                onClick={() => handleModeChange("system")}
                className="h-20 flex flex-col gap-1 items-center justify-center"
              >
                <Laptop className="h-6 w-6" />
                <span className="text-xs">Auto</span>
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="theme" className="max-h-[300px] overflow-y-auto">
            <div className="grid grid-cols-2 gap-2 p-1">
              {themes.map((theme) => (
                <ThemePreviewCard 
                  key={theme.name}
                  theme={theme}
                  active={isThemeActive(theme.className)}
                  onClick={() => applyTheme(theme.className)}
                />
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="typography" className="space-y-4 p-2">
            <div>
              <Label className="text-xs mb-1.5 block">Font Family</Label>
              <Select value={fontFamily} onValueChange={setFontFamily}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="System UI" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System UI</SelectItem>
                  <SelectItem value="sans">Sans-serif</SelectItem>
                  <SelectItem value="serif">Serif</SelectItem>
                  <SelectItem value="mono">Monospace</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <div className="flex justify-between mb-1.5">
                <Label className="text-xs">Font Size</Label>
                <span className="text-xs text-muted-foreground">{fontSize}px</span>
              </div>
              <Slider 
                min={12} 
                max={20} 
                step={1} 
                value={[fontSize]}
                onValueChange={(value) => setFontSize(value[0])}
              />
            </div>
            
            <div>
              <Label className="text-xs mb-1.5 block">Border Radius</Label>
              <Select value={enhancedTheme.radius} onValueChange={setRadius}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Medium" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                  <SelectItem value="full">Full</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>
        </Tabs>
        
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