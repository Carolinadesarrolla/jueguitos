"use client";

import React, { useState, useRef, useEffect } from "react";
import { HelpCircle, BarChart2, RefreshCw, MoreVertical, Check } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { SovietStar } from "@/components/SovietSymbols";
import { Toast, ToastState } from "./Toast";

const MORE_LABEL: Record<string, string> = {
    es: "Más opciones",
    de: "Weitere Optionen",
    pl: "Więcej opcji",
    ru: "Ещё",
    pt: "Mais opções",
    uk: "Більше",
    en: "More options",
};

export interface GameMenuItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
    checked?: boolean;
    keepOpen?: boolean;
    tone?: "default" | "accent" | "danger";
    dividerBefore?: boolean;
}

interface GameShellProps {
    title: string;
    subtitle?: string;
    maxWidthClass?: string;
    onHelp?: () => void;
    onStats?: () => void;
    onReset?: () => void;
    helpLabel?: string;
    statsLabel?: string;
    resetLabel?: string;
    menuItems?: GameMenuItem[];
    toolbarExtra?: React.ReactNode;
    controls?: React.ReactNode;
    confettiRef?: React.RefObject<HTMLCanvasElement | null>;
    toast?: ToastState | null;
    children: React.ReactNode;
}

export function GameShell({
    title,
    subtitle,
    maxWidthClass = "max-w-3xl",
    onHelp,
    onStats,
    onReset,
    helpLabel = "Ayuda",
    statsLabel = "Estadísticas",
    resetLabel = "Reiniciar",
    menuItems = [],
    toolbarExtra,
    controls,
    confettiRef,
    toast = null,
    children,
}: GameShellProps) {
    const { activeStyle, themeColor, themeStyle } = useGameConfig();
    const { gameLang } = useLanguage();
    const isSoviet = themeColor === "soviet";
    const isM3 = themeStyle === "material3";

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [desktopMenuOpen, setDesktopMenuOpen] = useState(false);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const desktopMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mobileMenuOpen && !desktopMenuOpen) return;
        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;
            if (mobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
                setMobileMenuOpen(false);
            }
            if (desktopMenuOpen && desktopMenuRef.current && !desktopMenuRef.current.contains(target)) {
                setDesktopMenuOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setMobileMenuOpen(false);
                setDesktopMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [mobileMenuOpen, desktopMenuOpen]);

    const hasMobileOverflow = Boolean(onStats || menuItems.length > 0 || toolbarExtra);
    const hasDesktopOverflow = menuItems.length > 0;
    const moreLabel = MORE_LABEL[gameLang] || MORE_LABEL.es;

    const actionButtonClass = `inline-flex h-10 w-10 sm:w-auto sm:px-3.5 items-center justify-center gap-1.5 ${
        isM3 ? "rounded-full" : "rounded-xl"
    } border text-xs font-semibold cursor-pointer transition-colors hover:opacity-90 active:scale-95 shrink-0 whitespace-nowrap`;

    const renderMenuItem = (item: GameMenuItem, closeMenu: () => void) => {
        const isToggle = typeof item.checked === "boolean";
        const iconColor =
            item.tone === "danger"
                ? activeStyle.dangerText
                : activeStyle.accent;
        const textColor = item.tone === "danger" ? activeStyle.dangerText : activeStyle.text;

        return (
            <React.Fragment key={item.id}>
                {item.dividerBefore && (
                    <div className="my-1 h-px w-full" style={{ backgroundColor: activeStyle.border }} />
                )}
                <button
                    type="button"
                    role={isToggle ? "menuitemcheckbox" : "menuitem"}
                    aria-checked={isToggle ? item.checked : undefined}
                    disabled={item.disabled}
                    onClick={() => {
                        item.onClick();
                        if (!item.keepOpen) closeMenu();
                    }}
                    style={{
                        color: textColor,
                        backgroundColor: item.checked ? activeStyle.accentSoft : "transparent",
                    }}
                    className="flex w-full items-center justify-between gap-2.5 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold cursor-pointer transition-colors hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <span className="flex items-center gap-2.5 min-w-0">
                        <span className="shrink-0" style={{ color: iconColor }}>
                            {item.icon}
                        </span>
                        <span className="leading-snug">{item.label}</span>
                    </span>
                    {isToggle && (
                        <span
                            aria-hidden="true"
                            style={{
                                backgroundColor: item.checked ? activeStyle.accent : activeStyle.surfaceMuted,
                                borderColor: item.checked ? activeStyle.accent : activeStyle.border,
                                color: activeStyle.btnText,
                            }}
                            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition-colors"
                        >
                            {item.checked && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                    )}
                </button>
            </React.Fragment>
        );
    };

    return (
        <div
            style={{
                backgroundColor: activeStyle.bg,
                color: activeStyle.text,
            }}
            className="relative flex-1 w-full transition-colors duration-200"
        >
            {confettiRef && (
                <canvas
                    ref={confettiRef}
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-40 h-full w-full"
                />
            )}

            <Toast toast={toast} />

            <div className={`mx-auto flex w-full ${maxWidthClass} flex-col gap-4 sm:gap-5 px-3.5 sm:px-6 py-4 sm:py-6`}>
                {/* Unified Game Header Toolbar */}
                <div className="flex flex-col gap-3 sm:gap-3.5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:justify-start sm:min-w-0 sm:flex-1">
                            <div className="flex items-center gap-2 min-w-0 flex-1 sm:w-full">
                                {isSoviet && (
                                    <SovietStar
                                        className="h-4 w-4 shrink-0"
                                        style={{ color: activeStyle.accent }}
                                    />
                                )}
                                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-tight truncate sm:whitespace-normal">
                                    {title}
                                </h1>
                            </div>

                            {subtitle && (
                                <p
                                    style={{ color: activeStyle.textMuted }}
                                    className="hidden sm:block mt-0.5 text-sm font-normal leading-relaxed max-w-2xl"
                                >
                                    {subtitle}
                                </p>
                            )}

                            {/* Mobile Quick Actions */}
                            <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                                {onHelp && (
                                    <button
                                        type="button"
                                        onClick={onHelp}
                                        aria-label={helpLabel}
                                        title={helpLabel}
                                        style={{
                                            backgroundColor: activeStyle.card,
                                            borderColor: activeStyle.border,
                                            color: activeStyle.text,
                                        }}
                                        className={actionButtonClass}
                                    >
                                        <HelpCircle className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                    </button>
                                )}
                                {onReset && (
                                    <button
                                        type="button"
                                        onClick={onReset}
                                        aria-label={resetLabel}
                                        title={resetLabel}
                                        style={{
                                            backgroundColor: activeStyle.card,
                                            borderColor: activeStyle.border,
                                            color: activeStyle.text,
                                        }}
                                        className={actionButtonClass}
                                    >
                                        <RefreshCw className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                    </button>
                                )}
                                {hasMobileOverflow && (
                                    <div className="relative" ref={mobileMenuRef}>
                                        <button
                                            type="button"
                                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                                            aria-label={moreLabel}
                                            title={moreLabel}
                                            aria-expanded={mobileMenuOpen}
                                            aria-haspopup="menu"
                                            style={{
                                                backgroundColor: mobileMenuOpen ? activeStyle.accentSoft : activeStyle.card,
                                                borderColor: mobileMenuOpen ? activeStyle.accent : activeStyle.border,
                                                color: mobileMenuOpen ? activeStyle.onAccentSoft : activeStyle.text,
                                            }}
                                            className={actionButtonClass}
                                        >
                                            <MoreVertical className="h-4 w-4 shrink-0" />
                                        </button>

                                        {mobileMenuOpen && (
                                            <div
                                                role="menu"
                                                style={{
                                                    backgroundColor: activeStyle.card,
                                                    borderColor: activeStyle.border,
                                                    color: activeStyle.text,
                                                }}
                                                className="absolute right-0 mt-2 min-w-[232px] max-w-[85vw] rounded-3xl border p-2 shadow-xl animate-scale-in z-50 flex flex-col gap-0.5"
                                            >
                                                {onStats && (
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={() => {
                                                            setMobileMenuOpen(false);
                                                            onStats();
                                                        }}
                                                        style={{ color: activeStyle.text }}
                                                        className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold cursor-pointer transition-colors hover:opacity-80"
                                                    >
                                                        <BarChart2 className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                                        <span>{statsLabel}</span>
                                                    </button>
                                                )}
                                                {menuItems.map((item) =>
                                                    renderMenuItem(item, () => setMobileMenuOpen(false))
                                                )}
                                                {toolbarExtra && (
                                                    <div className="px-1.5 py-1 flex flex-col gap-1.5">
                                                        {toolbarExtra}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {subtitle && (
                            <p
                                style={{ color: activeStyle.textMuted }}
                                className="sm:hidden text-xs font-normal leading-relaxed w-full"
                            >
                                {subtitle}
                            </p>
                        )}

                        {/* Desktop Actions Row */}
                        <div className="hidden sm:flex items-center gap-2 shrink-0">
                            {toolbarExtra}
                            {onHelp && (
                                <button
                                    type="button"
                                    onClick={onHelp}
                                    aria-label={helpLabel}
                                    title={helpLabel}
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className={actionButtonClass}
                                >
                                    <HelpCircle className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                    <span className="hidden md:inline">{helpLabel}</span>
                                </button>
                            )}
                            {onStats && !hasDesktopOverflow && (
                                <button
                                    type="button"
                                    onClick={onStats}
                                    aria-label={statsLabel}
                                    title={statsLabel}
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className={actionButtonClass}
                                >
                                    <BarChart2 className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                    <span className="hidden md:inline">{statsLabel}</span>
                                </button>
                            )}
                            {onReset && (
                                <button
                                    type="button"
                                    onClick={onReset}
                                    aria-label={resetLabel}
                                    title={resetLabel}
                                    style={{
                                        backgroundColor: activeStyle.accentSoft,
                                        borderColor: isM3 ? "transparent" : activeStyle.border,
                                        color: activeStyle.onAccentSoft,
                                    }}
                                    className={actionButtonClass}
                                >
                                    <RefreshCw className="h-4 w-4 shrink-0" />
                                    <span className="hidden md:inline">{resetLabel}</span>
                                </button>
                            )}
                            {hasDesktopOverflow && (
                                <div className="relative" ref={desktopMenuRef}>
                                    <button
                                        type="button"
                                        onClick={() => setDesktopMenuOpen((prev) => !prev)}
                                        aria-label={moreLabel}
                                        title={moreLabel}
                                        aria-expanded={desktopMenuOpen}
                                        aria-haspopup="menu"
                                        style={{
                                            backgroundColor: desktopMenuOpen ? activeStyle.accentSoft : activeStyle.card,
                                            borderColor: desktopMenuOpen ? activeStyle.accent : activeStyle.border,
                                            color: desktopMenuOpen ? activeStyle.onAccentSoft : activeStyle.text,
                                        }}
                                        className={`inline-flex h-10 w-10 items-center justify-center ${
                                            isM3 ? "rounded-full" : "rounded-xl"
                                        } border text-xs font-semibold cursor-pointer transition-colors hover:opacity-90 active:scale-95 shrink-0`}
                                    >
                                        <MoreVertical className="h-4 w-4 shrink-0" />
                                    </button>

                                    {desktopMenuOpen && (
                                        <div
                                            role="menu"
                                            style={{
                                                backgroundColor: activeStyle.card,
                                                borderColor: activeStyle.border,
                                                color: activeStyle.text,
                                                boxShadow: isM3
                                                    ? "0 8px 24px rgba(25, 28, 34, 0.14), 0 2px 6px rgba(25, 28, 34, 0.08)"
                                                    : "0 10px 25px rgba(0, 0, 0, 0.12)",
                                            }}
                                            className="absolute right-0 mt-2 min-w-[244px] rounded-3xl border p-2 animate-scale-in z-50 flex flex-col gap-0.5"
                                        >
                                            {onStats && (
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setDesktopMenuOpen(false);
                                                        onStats();
                                                    }}
                                                    style={{ color: activeStyle.text }}
                                                    className="flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold cursor-pointer transition-colors hover:opacity-80"
                                                >
                                                    <BarChart2 className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                                    <span>{statsLabel}</span>
                                                </button>
                                            )}
                                            {menuItems.map((item) =>
                                                renderMenuItem(item, () => setDesktopMenuOpen(false))
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {isSoviet && (
                        <div
                            aria-hidden="true"
                            className="h-[2px] w-full rounded-full"
                            style={{
                                background: `linear-gradient(to right, ${activeStyle.accent} 0%, ${activeStyle.gold || "#D4A017"} 45%, transparent 100%)`,
                                opacity: 0.7,
                            }}
                        />
                    )}

                    {controls && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            {controls}
                        </div>
                    )}
                </div>

                {/* Main Game Content */}
                <div className="flex w-full flex-col gap-4 sm:gap-5 min-w-0">
                    {children}
                </div>
            </div>
        </div>
    );
}
