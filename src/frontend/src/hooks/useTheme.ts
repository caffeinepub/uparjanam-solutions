import { useEffect, useState } from "react";

export type AccentColor =
  | "blue"
  | "indigo"
  | "violet"
  | "emerald"
  | "amber"
  | "rose"
  | "cyan"
  | "teal"
  | "orange"
  | "pink";

export type ThemeMode = "light" | "dark";

export type SidebarGradient =
  | "navy"
  | "forest"
  | "purple"
  | "charcoal"
  | "ocean";

const ACCENT_KEY = "uparjanam_accent_color";
const MODE_KEY = "uparjanam_theme_mode";
const SIDEBAR_GRADIENT_KEY = "uparjanam_sidebar_gradient";

const SIDEBAR_GRADIENTS: Record<SidebarGradient, string> = {
  navy: "linear-gradient(180deg, #0B1F33 0%, #142C45 50%, #1E3A57 100%)",
  forest: "linear-gradient(180deg, #0D2818 0%, #1A4731 50%, #1E5C3E 100%)",
  purple: "linear-gradient(180deg, #1A0B2E 0%, #2D1B5E 50%, #3D2475 100%)",
  charcoal: "linear-gradient(180deg, #1A1A1A 0%, #2D2D2D 50%, #3D3D3D 100%)",
  ocean: "linear-gradient(180deg, #0A2447 0%, #0E3A6B 50%, #1565C0 100%)",
};

export function getSidebarGradientCSS(gradient: SidebarGradient): string {
  return SIDEBAR_GRADIENTS[gradient];
}

function applyTheme(accent: AccentColor, mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  if (accent === "blue") {
    root.removeAttribute("data-accent");
  } else {
    root.setAttribute("data-accent", accent);
  }
}

export function useTheme() {
  const [accent, setAccentState] = useState<AccentColor>(() => {
    return (localStorage.getItem(ACCENT_KEY) as AccentColor) || "blue";
  });
  const [mode, setModeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem(MODE_KEY) as ThemeMode) || "light";
  });
  const [sidebarGradient, setSidebarGradientState] = useState<SidebarGradient>(
    () => {
      return (
        (localStorage.getItem(SIDEBAR_GRADIENT_KEY) as SidebarGradient) ||
        "navy"
      );
    },
  );

  useEffect(() => {
    applyTheme(accent, mode);
  }, [accent, mode]);

  const setAccent = (color: AccentColor) => {
    localStorage.setItem(ACCENT_KEY, color);
    setAccentState(color);
  };

  const setMode = (m: ThemeMode) => {
    localStorage.setItem(MODE_KEY, m);
    setModeState(m);
  };

  const setSidebarGradient = (g: SidebarGradient) => {
    localStorage.setItem(SIDEBAR_GRADIENT_KEY, g);
    setSidebarGradientState(g);
  };

  return {
    accent,
    mode,
    setAccent,
    setMode,
    sidebarGradient,
    setSidebarGradient,
  };
}
