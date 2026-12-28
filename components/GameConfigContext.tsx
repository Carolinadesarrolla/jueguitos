"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { PastelTheme, ThemeMode } from "./LanguageProvider";

export interface ThemeConfig {
    bg: string;
    card: string;
    surfaceMuted: string;
    text: string;
    textMuted: string;
    border: string;
    keyBg: string;
    keyHover: string;
    accent: string;
    accentSoft: string;
    btnText: string;
    gold?: string;
    successBg: string;
    successBorder: string;
    successText: string;
    warningBg: string;
    warningBorder: string;
    warningText: string;
    dangerBg: string;
    dangerBorder: string;
    dangerText: string;
    infoBg: string;
    infoBorder: string;
    infoText: string;
}

const LIGHT_SEMANTIC = {
    successBg: "#E6F6EC",
    successBorder: "#7AC898",
    successText: "#14532D",
    warningBg: "#FEF6E0",
    warningBorder: "#E5BD59",
    warningText: "#6B4C00",
    dangerBg: "#FDECEC",
    dangerBorder: "#E69595",
    dangerText: "#8A1C1C",
    infoBg: "#EBF3FE",
    infoBorder: "#90B9EC",
    infoText: "#17427A",
};

const DARK_SEMANTIC = {
    successBg: "#132E1E",
    successBorder: "#2E7D4F",
    successText: "#A6F0C1",
    warningBg: "#33280E",
    warningBorder: "#9A7420",
    warningText: "#FCD980",
    dangerBg: "#381619",
    dangerBorder: "#9B3B43",
    dangerText: "#FCA5A5",
    infoBg: "#14263D",
    infoBorder: "#3464A1",
    infoText: "#A8CCF8",
};

export const themeStyles: Record<PastelTheme, Record<ThemeMode, ThemeConfig>> = {
    pink: {
        light: {
            bg: "#FFF2F6",
            card: "#FFFFFF",
            surfaceMuted: "#FCE5ED",
            text: "#431322",
            textMuted: "#7A4C5D",
            border: "#F0C3D2",
            keyBg: "#FCE3EC",
            keyHover: "#F7CAD9",
            accent: "#D94689",
            accentSoft: "rgba(217, 70, 137, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#231218",
            card: "#321C25",
            surfaceMuted: "#2B1720",
            text: "#FBEBF0",
            textMuted: "#C7A3B2",
            border: "#533240",
            keyBg: "#3E232E",
            keyHover: "#563241",
            accent: "#FF85B3",
            accentSoft: "rgba(255, 133, 179, 0.16)",
            btnText: "#231018",
            ...DARK_SEMANTIC,
        },
    },
    blue: {
        light: {
            bg: "#ECF4FE",
            card: "#FFFFFF",
            surfaceMuted: "#DCEAFF",
            text: "#0B2440",
            textMuted: "#476582",
            border: "#B7D2F5",
            keyBg: "#DCEBFF",
            keyHover: "#C2DCFF",
            accent: "#256DD6",
            accentSoft: "rgba(37, 109, 214, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#0E1A28",
            card: "#16273B",
            surfaceMuted: "#122133",
            text: "#E8F2FF",
            textMuted: "#9AB4CE",
            border: "#2A4566",
            keyBg: "#1D324C",
            keyHover: "#2B4A6F",
            accent: "#6EA8FF",
            accentSoft: "rgba(110, 168, 255, 0.16)",
            btnText: "#0A1420",
            ...DARK_SEMANTIC,
        },
    },
    yellow: {
        light: {
            bg: "#FDF9E7",
            card: "#FFFFFF",
            surfaceMuted: "#F6ECC6",
            text: "#3F3300",
            textMuted: "#79682B",
            border: "#E8D796",
            keyBg: "#F7EECC",
            keyHover: "#EFE09F",
            accent: "#C29A00",
            accentSoft: "rgba(194, 154, 0, 0.13)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#1F1B0D",
            card: "#2E2915",
            surfaceMuted: "#262211",
            text: "#FBF6DF",
            textMuted: "#C7BC8E",
            border: "#4F4624",
            keyBg: "#39331B",
            keyHover: "#504726",
            accent: "#F4CE42",
            accentSoft: "rgba(244, 206, 66, 0.16)",
            btnText: "#1C180A",
            ...DARK_SEMANTIC,
        },
    },
    green: {
        light: {
            bg: "#EDF7F0",
            card: "#FFFFFF",
            surfaceMuted: "#D9EFE0",
            text: "#0E3619",
            textMuted: "#476E51",
            border: "#B7DFC3",
            keyBg: "#DBEFE1",
            keyHover: "#C0E4CB",
            accent: "#247A42",
            accentSoft: "rgba(36, 122, 66, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#0F2014",
            card: "#193020",
            surfaceMuted: "#14281A",
            text: "#E8F7EC",
            textMuted: "#9EC6A9",
            border: "#2B5136",
            keyBg: "#213D29",
            keyHover: "#2F563A",
            accent: "#5ED185",
            accentSoft: "rgba(94, 209, 133, 0.16)",
            btnText: "#0A1A0F",
            ...DARK_SEMANTIC,
        },
    },
    violet: {
        light: {
            bg: "#F4EFFC",
            card: "#FFFFFF",
            surfaceMuted: "#E7DCF8",
            text: "#2A124A",
            textMuted: "#654B87",
            border: "#D4C2EE",
            keyBg: "#E9DFFA",
            keyHover: "#D9C7F5",
            accent: "#7B34C9",
            accentSoft: "rgba(123, 52, 201, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#191026",
            card: "#261A38",
            surfaceMuted: "#201530",
            text: "#F3ECFD",
            textMuted: "#B9A3D4",
            border: "#442E63",
            keyBg: "#312147",
            keyHover: "#463066",
            accent: "#B888FF",
            accentSoft: "rgba(184, 136, 255, 0.16)",
            btnText: "#150B22",
            ...DARK_SEMANTIC,
        },
    },
    orange: {
        light: {
            bg: "#FDF3EB",
            card: "#FFFFFF",
            surfaceMuted: "#F8E3D0",
            text: "#452309",
            textMuted: "#82522E",
            border: "#ECC8A8",
            keyBg: "#F8E4D2",
            keyHover: "#F2CFAF",
            accent: "#C9620A",
            accentSoft: "rgba(201, 98, 10, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#24170E",
            card: "#342215",
            surfaceMuted: "#2C1D12",
            text: "#FBF0E6",
            textMuted: "#CCAC91",
            border: "#573C27",
            keyBg: "#3F2B1C",
            keyHover: "#5A3D28",
            accent: "#FFA44D",
            accentSoft: "rgba(255, 164, 77, 0.16)",
            btnText: "#1F1208",
            ...DARK_SEMANTIC,
        },
    },
    mint: {
        light: {
            bg: "#ECFAF3",
            card: "#FFFFFF",
            surfaceMuted: "#D6F2E4",
            text: "#093B25",
            textMuted: "#397057",
            border: "#B0DFC8",
            keyBg: "#D7F3E6",
            keyHover: "#BBE7D2",
            accent: "#1C8256",
            accentSoft: "rgba(28, 130, 86, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#0D1F18",
            card: "#162E24",
            surfaceMuted: "#12261E",
            text: "#E8FAF1",
            textMuted: "#98C8B4",
            border: "#254E3E",
            keyBg: "#1D3B2F",
            keyHover: "#2A5443",
            accent: "#47E3A4",
            accentSoft: "rgba(71, 227, 164, 0.16)",
            btnText: "#091A13",
            ...DARK_SEMANTIC,
        },
    },
    coral: {
        light: {
            bg: "#FDF2F0",
            card: "#FFFFFF",
            surfaceMuted: "#F9E0DC",
            text: "#451A17",
            textMuted: "#844B47",
            border: "#EDC0BA",
            keyBg: "#F9E2DE",
            keyHover: "#F2C7C0",
            accent: "#D14E38",
            accentSoft: "rgba(209, 78, 56, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#241413",
            card: "#341F1D",
            surfaceMuted: "#2C1A18",
            text: "#FBECE9",
            textMuted: "#CEA09B",
            border: "#573430",
            keyBg: "#402623",
            keyHover: "#5A3632",
            accent: "#FF8474",
            accentSoft: "rgba(255, 132, 116, 0.16)",
            btnText: "#200D0B",
            ...DARK_SEMANTIC,
        },
    },
    lavender: {
        light: {
            bg: "#F8F2FC",
            card: "#FFFFFF",
            surfaceMuted: "#EDE0F6",
            text: "#311547",
            textMuted: "#6C4E85",
            border: "#DAC4EC",
            keyBg: "#EEE1F8",
            keyHover: "#E0C9F2",
            accent: "#9C3DB8",
            accentSoft: "rgba(156, 61, 184, 0.12)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#1B1124",
            card: "#291B36",
            surfaceMuted: "#22162E",
            text: "#F6EFFB",
            textMuted: "#C2ABD4",
            border: "#48305E",
            keyBg: "#342244",
            keyHover: "#4B3162",
            accent: "#DC8BF5",
            accentSoft: "rgba(220, 139, 245, 0.16)",
            btnText: "#170B20",
            ...DARK_SEMANTIC,
        },
    },
    gray: {
        light: {
            bg: "#F4F5F7",
            card: "#FFFFFF",
            surfaceMuted: "#E7E9ED",
            text: "#1F2329",
            textMuted: "#5A6270",
            border: "#D5DAE0",
            keyBg: "#E9ECF0",
            keyHover: "#D7DCE3",
            accent: "#4B5563",
            accentSoft: "rgba(75, 85, 99, 0.11)",
            btnText: "#FFFFFF",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#16181C",
            card: "#22252B",
            surfaceMuted: "#1C1F24",
            text: "#F2F4F7",
            textMuted: "#A6AFBD",
            border: "#383E47",
            keyBg: "#2C3038",
            keyHover: "#3C424D",
            accent: "#A8B1BF",
            accentSoft: "rgba(168, 177, 191, 0.16)",
            btnText: "#16181C",
            ...DARK_SEMANTIC,
        },
    },
    soviet: {
        light: {
            bg: "#F6EFE4",
            card: "#FFFDF9",
            surfaceMuted: "#ECE0CE",
            text: "#241313",
            textMuted: "#6B4C44",
            border: "#D4BEA2",
            keyBg: "#EFE3D0",
            keyHover: "#E3CDAE",
            accent: "#A61C1C",
            accentSoft: "rgba(166, 28, 28, 0.10)",
            btnText: "#FFF8EB",
            gold: "#C89512",
            ...LIGHT_SEMANTIC,
        },
        dark: {
            bg: "#191111",
            card: "#251919",
            surfaceMuted: "#1F1414",
            text: "#F5ECE0",
            textMuted: "#C8AE9B",
            border: "#53322E",
            keyBg: "#312120",
            keyHover: "#452C2A",
            accent: "#CC2B25",
            accentSoft: "rgba(204, 43, 37, 0.18)",
            btnText: "#FFF8EB",
            gold: "#E4B944",
            ...DARK_SEMANTIC,
        },
    },
};

export interface GameConfigContextType {
    themeColor: PastelTheme;
    setThemeColor: (color: PastelTheme) => void;
    themeMode: ThemeMode;
    setThemeMode: (mode: ThemeMode) => void;
    activeStyle: ThemeConfig;
    activeGameName: string | null;
    setActiveGameName: (name: string | null) => void;
}

const GameConfigContext = createContext<GameConfigContextType | undefined>(undefined);

function applyThemeToDocument(style: ThemeConfig, mode: ThemeMode) {
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
    root.style.setProperty("--background", style.bg);
    root.style.setProperty("--foreground", style.text);
    root.style.setProperty("--jg-bg", style.bg);
    root.style.setProperty("--jg-card", style.card);
    root.style.setProperty("--jg-surface-muted", style.surfaceMuted);
    root.style.setProperty("--jg-text", style.text);
    root.style.setProperty("--jg-text-muted", style.textMuted);
    root.style.setProperty("--jg-border", style.border);
    root.style.setProperty("--jg-key-bg", style.keyBg);
    root.style.setProperty("--jg-key-hover", style.keyHover);
    root.style.setProperty("--jg-accent", style.accent);
    root.style.setProperty("--jg-accent-soft", style.accentSoft);
    root.style.setProperty("--jg-btn-text", style.btnText);
    root.style.setProperty("--jg-gold", style.gold || "#D4A017");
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
    const [activeGameName, setActiveGameName] = useState<string | null>(null);

    useEffect(() => {
        const savedColor = localStorage.getItem("juegitos-theme-color") as PastelTheme;
        if (savedColor && themeStyles[savedColor]) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setThemeColorState(savedColor);
        }
        const savedMode = localStorage.getItem("juegitos-theme-mode") as ThemeMode;
        if (savedMode === "light" || savedMode === "dark") {
            setThemeModeState(savedMode);
        }
    }, []);

    const activeStyle = themeStyles[themeColor][themeMode];

    useEffect(() => {
        applyThemeToDocument(activeStyle, themeMode);
    }, [activeStyle, themeMode]);

    const setThemeColor = (color: PastelTheme) => {
        setThemeColorState(color);
        localStorage.setItem("juegitos-theme-color", color);
    };

    const setThemeMode = (mode: ThemeMode) => {
        setThemeModeState(mode);
        localStorage.setItem("juegitos-theme-mode", mode);
    };

    return (
        <GameConfigContext.Provider
            value={{
                themeColor,
                setThemeColor,
                themeMode,
                setThemeMode,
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
