"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { PastelTheme, ThemeMode } from "./LanguageProvider";
import {
    type ThemeConfig,
    type ThemeStyle,
    themeStyles,
    material3ThemeStyles,
    pastelThemeStyles,
    getThemeConfig,
} from "@/lib/theme/tokens";

export type { ThemeConfig, ThemeStyle };
export { themeStyles, material3ThemeStyles, pastelThemeStyles };

export interface GameConfigContextType {
    themeColor: PastelTheme;
    setThemeColor: (color: PastelTheme) => void;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    themeStyle: ThemeStyle;
    setThemeStyle: (style: ThemeStyle) => void;
    activeStyle: ThemeConfig;
    activeGameName: string | null;
    setActiveGameName: (name: string | null) => void;
}

const GameConfigContext = createContext<GameConfigContextType | undefined>(undefined);

function applyThemeToDocument(style: ThemeConfig, mode: ThemeMode, themeStyle: ThemeStyle) {
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.dataset.themeStyle = themeStyle;
    root.style.colorScheme = mode;
    root.style.setProperty("--background", style.bg);
    root.style.setProperty("--foreground", style.text);
    root.style.setProperty("--jg-bg", style.bg);
    root.style.setProperty("--jg-card", style.card);
    root.style.setProperty("--jg-surface-low", style.surfaceLow);
    root.style.setProperty("--jg-surface-muted", style.surfaceMuted);
    root.style.setProperty("--jg-surface-high", style.surfaceHigh);
    root.style.setProperty("--jg-text", style.text);
    root.style.setProperty("--jg-text-muted", style.textMuted);
    root.style.setProperty("--jg-border", style.border);
    root.style.setProperty("--jg-outline", style.outline);
    root.style.setProperty("--jg-key-bg", style.keyBg);
    root.style.setProperty("--jg-key-hover", style.keyHover);
    root.style.setProperty("--jg-accent", style.accent);
    root.style.setProperty("--jg-accent-soft", style.accentSoft);
    root.style.setProperty("--jg-on-accent-soft", style.onAccentSoft);
    root.style.setProperty("--jg-btn-text", style.btnText);
    root.style.setProperty("--jg-gold", style.gold || "#D4A017");
    root.style.setProperty("--jg-elevation-card", style.elevationCard);
    root.style.setProperty("--jg-success-bg", style.successBg);
    root.style.setProperty("--jg-success-border", style.successBorder);
    root.style.setProperty("--jg-success-text", style.successText);
    root.style.setProperty("--jg-warning-bg", style.warningBg);
    root.style.setProperty("--jg-warning-border", style.warningBorder);
    root.style.setProperty("--jg-warning-text", style.warningText);
    root.style.setProperty("--jg-danger-bg", style.dangerBg);
    root.style.setProperty("--jg-danger-border", style.dangerBorder);
    root.style.setProperty("--jg-danger-text", style.dangerText);
    root.style.setProperty("--jg-info-bg", style.infoBg);
    root.style.setProperty("--jg-info-border", style.infoBorder);
    root.style.setProperty("--jg-info-text", style.infoText);
}

export function GameConfigProvider({ children }: { children: React.ReactNode }) {
    const [themeColor, setThemeColorState] = useState<PastelTheme>("pink");
    const [themeMode, setThemeModeState] = useState<ThemeMode>("light");
    const [themeStyle, setThemeStyleState] = useState<ThemeStyle>("material3");
    const [activeGameName, setActiveGameName] = useState<string | null>(null);

    useEffect(() => {
        const savedColor = localStorage.getItem("juegitos-theme-color") as PastelTheme;
        if (savedColor && pastelThemeStyles[savedColor]) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setThemeColorState(savedColor);
        }
        const savedMode = localStorage.getItem("juegitos-theme-mode") as ThemeMode;
        if (savedMode === "light" || savedMode === "dark") {
            setThemeModeState(savedMode);
        }
        const savedStyle = localStorage.getItem("juegitos-theme-style") as ThemeStyle;
        if (savedStyle === "material3" || savedStyle === "pastel") {
            setThemeStyleState(savedStyle);
        }
    }, []);

    const activeStyle = getThemeConfig(themeColor, themeMode, themeStyle);

    useEffect(() => {
        applyThemeToDocument(activeStyle, themeMode, themeStyle);
    }, [activeStyle, themeMode, themeStyle]);

    const setThemeColor = (color: PastelTheme) => {
        setThemeColorState(color);
        localStorage.setItem("juegitos-theme-color", color);
    };

    const setThemeMode = (mode: ThemeMode) => {
        setThemeModeState(mode);
        localStorage.setItem("juegitos-theme-mode", mode);
    };

    const setThemeStyle = (style: ThemeStyle) => {
        setThemeStyleState(style);
        localStorage.setItem("juegitos-theme-style", style);
    };

    return (
        <GameConfigContext.Provider
            value={{
                themeColor,
                setThemeColor,
                themeMode,
                setThemeMode,
                themeStyle,
                setThemeStyle,
                activeStyle,
                activeGameName,
                setActiveGameName,
            }}
        >
            {children}
        </GameConfigContext.Provider>
    );
}

export function useGameConfig() {
    const context = useContext(GameConfigContext);
    if (!context) {
        throw new Error("useGameConfig must be used within a GameConfigProvider");
    }
    return context;
}
