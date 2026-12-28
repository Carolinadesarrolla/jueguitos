"use client";

import React, { useState, useRef, useEffect } from "react";
import { HelpCircle, BarChart2, RefreshCw, MoreVertical } from "lucide-react";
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
    toolbarExtra,
    controls,
    confettiRef,
    toast = null,
    children,
}: GameShellProps) {
    const { activeStyle, themeColor } = useGameConfig();
    const { gameLang } = useLanguage();
    const isSoviet = themeColor === "soviet";

    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!menuOpen) return;
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [menuOpen]);

    const hasOverflow = Boolean(onStats || toolbarExtra);
    const moreLabel = MORE_LABEL[gameLang] || MORE_LABEL.es;

    const actionButtonClass =
        "inline-flex h-10 w-10 sm:w-auto sm:px-3 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors hover:opacity-85 active:scale-95 shrink-0";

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

            <div className={`mx-auto flex w-full ${maxWidthClass} flex-col gap-4 sm:gap-5 px-3 sm:px-6 py-4 sm:py-6`}>
                {/* Unified Game Header Toolbar */}
                <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        {/* Row 1 on mobile: Title + Quick Actions only */}
                        <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:justify-start sm:min-w-0 sm:flex-1">
                            <div className="flex items-center gap-2 min-w-0 flex-1 sm:w-full">
                                {isSoviet && (
                                    <SovietStar
                                        className="h-4 w-4 shrink-0"
                                        style={{ color: activeStyle.accent }}
                                    />
                                )}
                                <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-tight truncate sm:whitespace-normal">
                                    {title}
                                </h1>
                            </div>

                            {subtitle && (
                                <p
                                    style={{ color: activeStyle.textMuted }}
                                    className="hidden sm:block mt-0.5 text-sm font-normal leading-snug"
                                >
                                    {subtitle}
                                </p>
                            )}

                            {/* Mobile Quick Actions (Help, Reset, Overflow dropdown for Stats/extra) */}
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
                                {hasOverflow && (
                                    <div className="relative" ref={menuRef}>
                                        <button
                                            type="button"
                                            onClick={() => setMenuOpen((prev) => !prev)}
                                            aria-label={moreLabel}
                                            title={moreLabel}
                                            aria-expanded={menuOpen}
                                            aria-haspopup="menu"
                                            style={{
                                                backgroundColor: menuOpen ? activeStyle.accentSoft : activeStyle.card,
                                                borderColor: menuOpen ? activeStyle.accent : activeStyle.border,
                                                color: menuOpen ? activeStyle.accent : activeStyle.text,
                                            }}
                                            className={actionButtonClass}
                                        >
                                            <MoreVertical className="h-4 w-4 shrink-0" />
                                        </button>

                                        {menuOpen && (
                                            <div
                                                role="menu"
                                                style={{
                                                    backgroundColor: activeStyle.card,
                                                    borderColor: activeStyle.border,
                                                    color: activeStyle.text,
                                                }}
                                                className="absolute right-0 mt-2 min-w-[180px] rounded-2xl border p-1.5 shadow-lg animate-scale-in z-50 flex flex-col gap-1"
                                            >
                                                {onStats && (
                                                    <button
                                                        type="button"
                                                        role="menuitem"
                                                        onClick={() => {
                                                            setMenuOpen(false);
                                                            onStats();
                                                        }}
                                                        style={{ color: activeStyle.text }}
                                                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold cursor-pointer transition-colors hover:opacity-80"
                                                    >
                                                        <BarChart2 className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                                        <span>{statsLabel}</span>
                                                    </button>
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

                        {/* Row 2 on mobile: Full-width Subtitle */}
                        {subtitle && (
                            <p
                                style={{ color: activeStyle.textMuted }}
                                className="sm:hidden text-xs font-normal leading-relaxed w-full"
                            >
                                {subtitle}
                            </p>
                        )}

                        {/* Desktop Full Actions Row */}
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
                            {onStats && (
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
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className={actionButtonClass}
                                >
                                    <RefreshCw className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                                    <span className="hidden md:inline">{resetLabel}</span>
                                </button>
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
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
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

