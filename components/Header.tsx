"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGameConfig } from "./GameConfigContext";
import { getThemeConfig } from "@/lib/theme/tokens";
import { useLanguage, PastelTheme, GameLanguage, themeNames } from "./LanguageProvider";
import { Sun, Moon, Globe, Palette, Check, ChevronDown, Gamepad2, SlidersHorizontal, ArrowLeft, Layers } from "lucide-react";
import { SovietRibbon, HammerAndSickle, SovietSwatch } from "./SovietSymbols";
import { AccountButton } from "./AccountButton";

const LANGUAGES: { code: GameLanguage; name: string; flag: string; isSvg?: boolean }[] = [
    { code: "es", name: "Español", flag: "/assets/banderas/es.svg", isSvg: true },
    { code: "de", name: "Deutsch", flag: "/assets/banderas/de.svg", isSvg: true },
    { code: "pl", name: "Polski", flag: "/assets/banderas/pl.svg", isSvg: true },
    { code: "ru", name: "Русский", flag: "/assets/banderas/ru.svg", isSvg: true },
    { code: "pt", name: "Português", flag: "/assets/banderas/pt.svg", isSvg: true },
    { code: "uk", name: "Українська", flag: "/assets/banderas/ua.svg", isSvg: true },
    { code: "en", name: "English", flag: "/assets/banderas/gb.svg", isSvg: true },
];

const THEMES: PastelTheme[] = ["pink", "blue", "yellow", "green", "violet", "orange", "mint", "coral", "lavender", "gray"];

const LABELS: Record<
    GameLanguage,
    {
        themes: string;
        styleLabel: string;
        styleM3: string;
        styleM3Short: string;
        stylePastel: string;
        languages: string;
        settings: string;
        home: string;
        mode: string;
    }
> = {
    es: { themes: "Color de acento", styleLabel: "Estilo visual", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Pastel", languages: "Idioma", settings: "Ajustes", home: "Inicio", mode: "Cambiar modo claro/oscuro" },
    de: { themes: "Akzentfarbe", styleLabel: "Designstil", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Pastell", languages: "Sprache", settings: "Einstellungen", home: "Start", mode: "Hell-/Dunkelmodus wechseln" },
    pl: { themes: "Kolor akcentu", styleLabel: "Styl wizualny", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Pastel", languages: "Język", settings: "Ustawienia", home: "Start", mode: "Przełącz tryb jasny/ciemny" },
    ru: { themes: "Акцентный цвет", styleLabel: "Стиль оформления", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Пастель", languages: "Язык", settings: "Настройки", home: "Главная", mode: "Переключить светлую/тёмную тему" },
    pt: { themes: "Cor de destaque", styleLabel: "Estilo visual", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Pastel", languages: "Idioma", settings: "Definições", home: "Início", mode: "Alternar modo claro/escuro" },
    uk: { themes: "Акцентний колір", styleLabel: "Стиль оформлення", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Пастель", languages: "Мова", settings: "Налаштування", home: "Головна", mode: "Перемкнути світлу/темну тему" },
    en: { themes: "Accent color", styleLabel: "Visual style", styleM3: "Material 3", styleM3Short: "M3", stylePastel: "Pastel", languages: "Language", settings: "Settings", home: "Home", mode: "Toggle light/dark mode" },
};

export default function Header() {
    const pathname = usePathname();
    const {
        themeColor,
        setThemeColor,
        themeMode,
        setThemeMode,
        themeStyle,
        setThemeStyle,
        activeStyle,
        activeGameName,
    } = useGameConfig();
    const { gameLang, setGameLang, t } = useLanguage();

    const [showLangMenu, setShowLangMenu] = useState(false);
    const [showColorMenu, setShowColorMenu] = useState(false);
    const [showMobileSettings, setShowMobileSettings] = useState(false);

    const langMenuRef = useRef<HTMLDivElement>(null);
    const colorMenuRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
                setShowLangMenu(false);
            }
            if (colorMenuRef.current && !colorMenuRef.current.contains(event.target as Node)) {
                setShowColorMenu(false);
            }
            if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
                setShowMobileSettings(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setShowLangMenu(false);
                setShowColorMenu(false);
                setShowMobileSettings(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    if (pathname === "/lava") {
        return null;
    }

    const isHome = pathname === "/";
    const isSoviet = themeColor === "soviet";
    const isM3 = themeStyle === "material3";
    const currentLangObj = LANGUAGES.find((l) => l.code === gameLang) || LANGUAGES[0];
    const lbl = LABELS[gameLang] || LABELS.es;

    const renderStyleSwitch = (compact = false) => (
        <div
            role="group"
            aria-label={lbl.styleLabel}
            style={{
                backgroundColor: activeStyle.surfaceMuted,
                borderColor: activeStyle.border,
            }}
            className={`inline-flex items-center rounded-full border p-0.5 ${compact ? "h-10" : "w-full h-10"}`}
        >
            <button
                type="button"
                aria-pressed={isM3}
                onClick={() => setThemeStyle("material3")}
                style={{
                    backgroundColor: isM3 ? activeStyle.accentSoft : "transparent",
                    color: isM3 ? activeStyle.onAccentSoft : activeStyle.textMuted,
                }}
                className={`inline-flex h-full items-center justify-center rounded-full px-3 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${compact ? "" : "flex-1"}`}
            >
                {compact ? (
                    <>
                        <span className="hidden xl:inline">{lbl.styleM3}</span>
                        <span className="xl:hidden font-ui-sans font-bold tracking-tight">{lbl.styleM3Short}</span>
                    </>
                ) : (
                    lbl.styleM3
                )}
            </button>
            <button
                type="button"
                aria-pressed={!isM3}
                onClick={() => setThemeStyle("pastel")}
                style={{
                    backgroundColor: !isM3 ? activeStyle.accentSoft : "transparent",
                    color: !isM3 ? activeStyle.onAccentSoft : activeStyle.textMuted,
                }}
                className={`inline-flex h-full items-center justify-center rounded-full px-3 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${compact ? "" : "flex-1"}`}
            >
                {lbl.stylePastel}
            </button>
        </div>
    );

    return (
        <header
            style={{
                backgroundColor: isM3 ? activeStyle.surfaceLow : activeStyle.card,
                borderColor: activeStyle.border,
                color: activeStyle.text,
            }}
            className="sticky top-0 z-40 w-full border-b transition-colors duration-200"
        >
            {isSoviet && (
                <SovietRibbon
                    position="top"
                    crimson={activeStyle.accent}
                    gold={activeStyle.gold || "#D4A017"}
                />
            )}
            <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-3 px-3 sm:px-6">
                {/* Zone 1: Brand & Breadcrumb */}
                <div className="flex items-center gap-2 min-w-0">
                    {!isHome && (
                        <Link
                            href="/"
                            aria-label={lbl.home}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                color: activeStyle.text,
                            }}
                            className="inline-flex sm:hidden h-10 w-10 shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-80"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    )}

                    <Link
                        href="/"
                        style={{ color: activeStyle.text }}
                        className="font-display inline-flex items-center gap-2 font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0 min-h-[40px]"
                    >
                        {isSoviet ? (
                            <span
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl shrink-0"
                                style={{ backgroundColor: activeStyle.accentSoft, color: activeStyle.accent }}
                            >
                                <HammerAndSickle className="h-4 w-4" />
                            </span>
                        ) : (
                            <span
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl shrink-0"
                                style={{ backgroundColor: activeStyle.accentSoft, color: activeStyle.onAccentSoft }}
                            >
                                <Gamepad2 className="h-4 w-4" />
                            </span>
                        )}
                        <span>{t.common.titleLauncher}</span>
                    </Link>

                    {!isHome && activeGameName && (
                        <>
                            <span
                                style={{ color: activeStyle.outline }}
                                className="hidden sm:inline select-none text-base font-light opacity-50"
                                aria-hidden="true"
                            >
                                /
                            </span>
                            <span
                                style={{ color: activeStyle.textMuted }}
                                className="hidden sm:inline truncate max-w-[200px] text-sm font-medium whitespace-nowrap"
                                title={activeGameName}
                            >
                                {activeGameName}
                            </span>
                        </>
                    )}
                </div>

                {/* Zone 2: Controls */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Quick Desktop Material 3 / Pastel Switch */}
                    <div className="hidden lg:flex items-center">
                        {renderStyleSwitch(true)}
                    </div>

                    {/* Desktop Theme Picker */}
                    <div className="relative hidden md:block" ref={colorMenuRef}>
                        <button
                            type="button"
                            onClick={() => {
                                setShowColorMenu((prev) => !prev);
                                setShowLangMenu(false);
                            }}
                            style={{
                                borderColor: activeStyle.border,
                                backgroundColor: activeStyle.card,
                                color: activeStyle.text,
                            }}
                            className="inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90"
                            aria-label={lbl.themes}
                            aria-expanded={showColorMenu}
                        >
                            {isSoviet ? (
                                <SovietSwatch className="h-4 w-4" />
                            ) : (
                                <span
                                    style={{ backgroundColor: activeStyle.accent }}
                                    className="h-3.5 w-3.5 rounded-full border border-black/15 shrink-0"
                                />
                            )}
                            <span>{themeNames[gameLang][themeColor]}</span>
                            <ChevronDown className={`h-3.5 w-3.5 opacity-60 transition-transform ${showColorMenu ? "rotate-180" : ""}`} />
                        </button>

                        {showColorMenu && (
                            <div
                                style={{
                                    backgroundColor: activeStyle.card,
                                    borderColor: activeStyle.border,
                                    color: activeStyle.text,
                                    boxShadow: isM3
                                        ? "0 8px 24px rgba(25, 28, 34, 0.14), 0 2px 6px rgba(25, 28, 34, 0.08)"
                                        : "0 10px 25px rgba(0, 0, 0, 0.12)",
                                }}
                                className="absolute right-0 mt-2 w-64 rounded-3xl border p-4 animate-scale-in z-50 flex flex-col gap-3.5"
                            >
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-1.5 px-0.5 text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                        <Layers className="h-3.5 w-3.5" />
                                        <span>{lbl.styleLabel}</span>
                                    </div>
                                    {renderStyleSwitch(false)}
                                </div>

                                <div className="h-px w-full" style={{ backgroundColor: activeStyle.border }} />

                                <div className="flex flex-col gap-2.5">
                                    <div className="flex items-center gap-1.5 px-0.5 text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                        <Palette className="h-3.5 w-3.5" />
                                        <span>{lbl.themes}</span>
                                    </div>
                                    <div className="grid grid-cols-5 gap-2">
                                        {THEMES.map((col) => {
                                            const colAccent = getThemeConfig(col, themeMode, themeStyle).accent;
                                            const isSelected = themeColor === col;
                                            return (
                                                <button
                                                    key={col}
                                                    type="button"
                                                    onClick={() => {
                                                        setThemeColor(col);
                                                        setShowColorMenu(false);
                                                    }}
                                                    style={{ backgroundColor: colAccent }}
                                                    title={themeNames[gameLang][col]}
                                                    aria-label={themeNames[gameLang][col]}
                                                    aria-pressed={isSelected}
                                                    className={`relative flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-transform hover:scale-105 ${isSelected ? "border-black/40 ring-2 ring-offset-2" : "border-black/15"}`}
                                                >
                                                    {isSelected && <Check className="h-4 w-4 text-white drop-shadow-sm" strokeWidth={3} />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setThemeColor("soviet");
                                            setShowColorMenu(false);
                                        }}
                                        aria-label={themeNames[gameLang].soviet}
                                        aria-pressed={isSoviet}
                                        style={{
                                            backgroundColor: isSoviet ? activeStyle.accentSoft : activeStyle.surfaceMuted,
                                            color: isSoviet ? activeStyle.onAccentSoft : activeStyle.text,
                                            borderColor: isSoviet ? activeStyle.gold || activeStyle.accent : "transparent",
                                        }}
                                        className="flex w-full items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors hover:opacity-85"
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <SovietSwatch className="h-5 w-5" />
                                            <span>{themeNames[gameLang].soviet}</span>
                                        </span>
                                        {isSoviet && <Check className="h-4 w-4 shrink-0" />}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Desktop Language Picker */}
                    <div className="relative hidden md:block" ref={langMenuRef}>
                        <button
                            type="button"
                            onClick={() => {
                                setShowLangMenu((prev) => !prev);
                                setShowColorMenu(false);
                            }}
                            style={{
                                borderColor: activeStyle.border,
                                backgroundColor: activeStyle.card,
                                color: activeStyle.text,
                            }}
                            className="inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90"
                            aria-label={lbl.languages}
                            aria-expanded={showLangMenu}
                        >
                            {currentLangObj.isSvg ? (
                                <img
                                    src={currentLangObj.flag}
                                    alt=""
                                    className="h-3.5 w-5 rounded-[2px] border border-black/10 object-cover shrink-0"
                                />
                            ) : (
                                <span className="text-sm leading-none">{currentLangObj.flag}</span>
                            )}
                            <span className="uppercase">{currentLangObj.code}</span>
                            <ChevronDown className={`h-3.5 w-3.5 opacity-60 transition-transform ${showLangMenu ? "rotate-180" : ""}`} />
                        </button>

                        {showLangMenu && (
                            <div
                                style={{
                                    backgroundColor: activeStyle.card,
                                    borderColor: activeStyle.border,
                                    color: activeStyle.text,
                                    boxShadow: isM3
                                        ? "0 8px 24px rgba(25, 28, 34, 0.14), 0 2px 6px rgba(25, 28, 34, 0.08)"
                                        : "0 10px 25px rgba(0, 0, 0, 0.12)",
                                }}
                                className="absolute right-0 mt-2 min-w-[184px] overflow-hidden rounded-3xl border p-1.5 animate-scale-in z-50"
                            >
                                {LANGUAGES.map((lang) => {
                                    const isSelected = gameLang === lang.code;
                                    return (
                                        <button
                                            key={lang.code}
                                            type="button"
                                            onClick={() => {
                                                setGameLang(lang.code);
                                                setShowLangMenu(false);
                                            }}
                                            style={{
                                                backgroundColor: isSelected ? activeStyle.accentSoft : "transparent",
                                                color: isSelected ? activeStyle.onAccentSoft : activeStyle.text,
                                            }}
                                            className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold cursor-pointer transition-colors hover:opacity-80"
                                        >
                                            <span className="flex items-center gap-2.5">
                                                {lang.isSvg ? (
                                                    <img src={lang.flag} alt="" className="h-3.5 w-5 rounded-[2px] border border-black/10 object-cover shrink-0" />
                                                ) : (
                                                    <span className="text-base leading-none">{lang.flag}</span>
                                                )}
                                                <span>{lang.name}</span>
                                            </span>
                                            {isSelected && <Check className="h-4 w-4 shrink-0" />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Mobile Unified Settings */}
                    <div className="relative md:hidden" ref={mobileMenuRef}>
                        <button
                            type="button"
                            onClick={() => {
                                setShowMobileSettings((prev) => !prev);
                                setShowColorMenu(false);
                                setShowLangMenu(false);
                            }}
                            style={{
                                borderColor: showMobileSettings ? activeStyle.accent : activeStyle.border,
                                backgroundColor: showMobileSettings ? activeStyle.accentSoft : activeStyle.card,
                                color: showMobileSettings ? activeStyle.onAccentSoft : activeStyle.text,
                            }}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer transition-colors"
                            aria-label={lbl.settings}
                            aria-expanded={showMobileSettings}
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                        </button>

                        {showMobileSettings && (
                            <div
                                style={{
                                    backgroundColor: activeStyle.card,
                                    borderColor: activeStyle.border,
                                    color: activeStyle.text,
                                }}
                                className="fixed left-3 right-3 top-16 z-50 mx-auto max-w-sm rounded-3xl border p-4 shadow-xl animate-scale-in flex flex-col gap-4"
                            >
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                        <Layers className="h-3.5 w-3.5" />
                                        <span>{lbl.styleLabel}</span>
                                    </div>
                                    {renderStyleSwitch(false)}
                                </div>

                                <div className="h-px w-full" style={{ backgroundColor: activeStyle.border }} />

                                <div className="flex flex-col gap-2.5">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                        <Palette className="h-3.5 w-3.5" />
                                        <span>{lbl.themes}</span>
                                    </div>
                                    <div className="grid grid-cols-5 gap-2.5 justify-items-center">
                                        {THEMES.map((col) => {
                                            const colAccent = getThemeConfig(col, themeMode, themeStyle).accent;
                                            const isSelected = themeColor === col;
                                            return (
                                                <button
                                                    key={col}
                                                    type="button"
                                                    onClick={() => setThemeColor(col)}
                                                    style={{ backgroundColor: colAccent }}
                                                    aria-label={themeNames[gameLang][col]}
                                                    aria-pressed={isSelected}
                                                    className={`relative flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer transition-transform active:scale-95 ${isSelected ? "border-black/40 ring-2 ring-offset-2" : "border-black/15"}`}
                                                >
                                                    {isSelected && <Check className="h-4 w-4 text-white drop-shadow-sm" strokeWidth={3} />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setThemeColor("soviet")}
                                        aria-label={themeNames[gameLang].soviet}
                                        aria-pressed={isSoviet}
                                        style={{
                                            backgroundColor: isSoviet ? activeStyle.accentSoft : activeStyle.surfaceMuted,
                                            color: isSoviet ? activeStyle.onAccentSoft : activeStyle.text,
                                            borderColor: isSoviet ? activeStyle.gold || activeStyle.accent : "transparent",
                                        }}
                                        className="flex min-h-[44px] w-full items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors"
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <SovietSwatch className="h-6 w-6" />
                                            <span>{themeNames[gameLang].soviet}</span>
                                        </span>
                                        {isSoviet && <Check className="h-4 w-4 shrink-0" />}
                                    </button>
                                </div>

                                <div className="h-px w-full" style={{ backgroundColor: activeStyle.border }} />

                                <div className="flex flex-col gap-2.5">
                                    <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                        <Globe className="h-3.5 w-3.5" />
                                        <span>{lbl.languages}</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {LANGUAGES.map((lang) => {
                                            const isSelected = gameLang === lang.code;
                                            return (
                                                <button
                                                    key={lang.code}
                                                    type="button"
                                                    onClick={() => {
                                                        setGameLang(lang.code);
                                                        setShowMobileSettings(false);
                                                    }}
                                                    style={{
                                                        backgroundColor: isSelected ? activeStyle.accentSoft : activeStyle.surfaceMuted,
                                                        color: isSelected ? activeStyle.onAccentSoft : activeStyle.text,
                                                    }}
                                                    className="flex min-h-[44px] items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold cursor-pointer transition-colors text-left"
                                                >
                                                    {lang.isSvg ? (
                                                        <img src={lang.flag} alt="" className="h-3 w-4.5 rounded-[2px] border border-black/10 object-cover shrink-0" />
                                                    ) : (
                                                        <span className="text-base leading-none shrink-0">{lang.flag}</span>
                                                    )}
                                                    <span className="truncate">{lang.name}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Light/Dark Mode Toggle */}
                    <button
                        type="button"
                        onClick={() => setThemeMode(themeMode === "light" ? "dark" : "light")}
                        style={{
                            borderColor: activeStyle.border,
                            backgroundColor: activeStyle.card,
                            color: activeStyle.text,
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer transition-colors hover:opacity-90"
                        aria-label={lbl.mode}
                        title={lbl.mode}
                    >
                        {themeMode === "light" ? (
                            <Moon className="h-4 w-4" />
                        ) : (
                            <Sun className="h-4 w-4" style={{ color: activeStyle.accent }} />
                        )}
                    </button>

                    <AccountButton />
                </div>
            </div>
        </header>
    );
}
