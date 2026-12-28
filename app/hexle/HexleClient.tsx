"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Share2, Delete, CornerDownLeft, Eye, Palette, Flag } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { GameShell, GameMenuItem } from "@/components/game/GameShell";
import { GameModal } from "@/components/game/GameModal";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { StatTile, DistributionBar, ResetConfirmButton } from "@/components/game/StatsWidgets";
import { ToastState } from "@/components/game/Toast";
import { runConfetti } from "@/lib/confetti";
import { copyToClipboard } from "@/lib/clipboard";
import {
    HexleMode,
    HexleStats,
    HEX_CHARS,
    HEXLE_MAX_ATTEMPTS,
    createDefaultHexleStats,
    normalizeHexleStats,
    generateRandomHex,
    evaluateHexGuess,
    recordHexleResult,
    combineHexleStats,
    buildHexleShareText,
} from "@/lib/games/hexle";
import { notifyProgressUpdated } from "@/lib/games/cloud-sync";

const STORAGE_KEY = "colorle-game-stats";

const KEY_ROWS = [
    ["0", "1", "2", "3", "4", "5", "6", "7"],
    ["8", "9", "A", "B", "C", "D", "E", "F"],
];

const SUBMIT_LABEL: Record<string, string> = {
    es: "Enviar",
    de: "Prüfen",
    pl: "Sprawdź",
    ru: "Готово",
    pt: "Enviar",
    uk: "Готово",
    en: "Submit",
};

const CLOSE_LABEL: Record<string, string> = {
    es: "Cerrar",
    de: "Schließen",
    pl: "Zamknij",
    ru: "Закрыть",
    pt: "Fechar",
    uk: "Закрити",
    en: "Close",
};

const CANCEL_LABEL: Record<string, string> = {
    es: "Cancelar",
    de: "Abbrechen",
    pl: "Anuluj",
    ru: "Отмена",
    pt: "Cancelar",
    uk: "Скасувати",
    en: "Cancel",
};

const ENTER_HEX_LABEL: Record<string, string> = {
    es: "Introduce un código de 6 caracteres",
    de: "Gib einen 6-stelligen Hex-Code ein",
    pl: "Wpisz 6-znakowy kod heksadecymalny",
    ru: "Введите 6-значный шестнадцатеричный код",
    pt: "Introduz um código hexadecimal de 6 caracteres",
    uk: "Введіть 6-значний шістнадцятковий код",
    en: "Enter a 6-character hex code",
};

const MENU_COPY: Record<string, { livePreview: string; revealColor: string }> = {
    es: { livePreview: "Vista previa al escribir", revealColor: "Revelar color" },
    de: { livePreview: "Live-Vorschau beim Tippen", revealColor: "Farbe aufdecken" },
    pl: { livePreview: "Podgląd podczas pisania", revealColor: "Odkryj kolor" },
    ru: { livePreview: "Предпросмотр при вводе", revealColor: "Показать цвет" },
    pt: { livePreview: "Pré-visualização ao escrever", revealColor: "Revelar cor" },
    uk: { livePreview: "Попередній перегляд", revealColor: "Показати колір" },
    en: { livePreview: "Live preview while typing", revealColor: "Reveal color" },
};

export default function HexlePage() {
    const { activeStyle, setActiveGameName } = useGameConfig();
    const { t: fullTranslations, gameLang } = useLanguage();
    const t = fullTranslations.hexle;

    const [mounted, setMounted] = useState(false);
    const [gameMode, setGameMode] = useState<HexleMode>("normal");
    const [targetHex, setTargetHex] = useState("000000");
    const [guesses, setGuesses] = useState<string[]>([]);
    const [currentGuess, setCurrentGuess] = useState("");
    const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">("playing");
    const [shakeCurrent, setShakeCurrent] = useState(false);

    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [showResultModal, setShowResultModal] = useState(false);
    const [stats, setStats] = useState<HexleStats>(createDefaultHexleStats);
    const [statsTab, setStatsTab] = useState<"global" | HexleMode>("global");
    const [livePreview, setLivePreview] = useState(true);
    const [toast, setToast] = useState<ToastState | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stopConfettiRef = useRef<(() => void) | null>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((message: string, tone: ToastState["tone"] = "default") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, tone });
        toastTimerRef.current = setTimeout(() => setToast(null), 2400);
    }, []);

    const startNewGame = useCallback((mode?: HexleMode) => {
        stopConfettiRef.current?.();
        stopConfettiRef.current = null;
        if (mode) setGameMode(mode);
        setTargetHex(generateRandomHex());
        setGuesses([]);
        setCurrentGuess("");
        setGameStatus("playing");
        setShowResultModal(false);
        setShakeCurrent(false);
    }, []);

    useEffect(() => {
        setActiveGameName(gameMode === "easy" ? t.titleEagleEye : t.titleClassic);
        return () => setActiveGameName(null);
    }, [setActiveGameName, gameMode, t.titleClassic, t.titleEagleEye]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            if (raw) setStats(normalizeHexleStats(JSON.parse(raw)));
            if (localStorage.getItem("hexle-live-preview") === "false") {
                setLivePreview(false);
            }
        } catch {
            setStats(createDefaultHexleStats());
        }
        startNewGame("normal");
        setMounted(true);
        return () => {
            stopConfettiRef.current?.();
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, [startNewGame]);

    const persistStats = (next: HexleStats) => {
        setStats(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            notifyProgressUpdated("hexle");
        } catch {
            // ignore storage errors
        }
    };

    const submitGuess = useCallback(() => {
        if (gameStatus !== "playing") return;
        if (currentGuess.length !== 6) {
            setShakeCurrent(true);
            setTimeout(() => setShakeCurrent(false), 380);
            showToast(ENTER_HEX_LABEL[gameLang] || ENTER_HEX_LABEL.es, "warning");
            return;
        }

        const guess = currentGuess.toUpperCase();
        const nextGuesses = [...guesses, guess];
        setGuesses(nextGuesses);
        setCurrentGuess("");

        if (guess === targetHex) {
            setGameStatus("won");
            const nextStats = recordHexleResult(stats, gameMode, true, nextGuesses.length);
            persistStats(nextStats);
            stopConfettiRef.current = runConfetti(canvasRef.current);
            setTimeout(() => setShowResultModal(true), 450);
        } else if (nextGuesses.length >= HEXLE_MAX_ATTEMPTS) {
            setGameStatus("lost");
            const nextStats = recordHexleResult(stats, gameMode, false, nextGuesses.length);
            persistStats(nextStats);
            setTimeout(() => setShowResultModal(true), 450);
        }
    }, [currentGuess, gameMode, gameLang, gameStatus, guesses, showToast, stats, targetHex]);

    const handleChar = useCallback((char: string) => {
        if (gameStatus !== "playing") return;
        const upper = char.toUpperCase();
        if (!HEX_CHARS.includes(upper)) return;
        setCurrentGuess((prev) => (prev.length < 6 ? prev + upper : prev));
    }, [gameStatus]);

    const handleDelete = useCallback(() => {
        if (gameStatus !== "playing") return;
        setCurrentGuess((prev) => prev.slice(0, -1));
    }, [gameStatus]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (showHelp || showStats || showResultModal) return;
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.key === "Enter") {
                e.preventDefault();
                submitGuess();
            } else if (e.key === "Backspace") {
                e.preventDefault();
                handleDelete();
            } else if (/^[0-9a-fA-F]$/.test(e.key)) {
                e.preventDefault();
                handleChar(e.key);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [handleChar, handleDelete, showHelp, showResultModal, showStats, submitGuess]);

    const handleShare = async () => {
        const modeLabel = gameMode === "easy" ? t.modeLabelEagleEye : t.modeLabelClassic;
        const text = buildHexleShareText(
            gameMode === "easy" ? t.titleEagleEye : t.titleClassic,
            modeLabel,
            gameStatus === "won",
            guesses,
            targetHex
        );
        const ok = await copyToClipboard(text);
        showToast(ok ? t.copied : "No se pudo copiar", ok ? "success" : "danger");
    };

    const handleResetStats = () => {
        const fresh = createDefaultHexleStats();
        persistStats(fresh);
        showToast(t.statsResetBtn, "default");
    };

    const displayedStats = statsTab === "global" ? combineHexleStats(stats) : stats[statsTab];
    const winRate = displayedStats.played > 0 ? Math.round((displayedStats.won / displayedStats.played) * 100) : 0;
    const avgGuesses = displayedStats.won > 0 ? (displayedStats.totalGuesses / displayedStats.won).toFixed(1) : "—";
    const maxDist = Math.max(...displayedStats.guessesDistribution, 1);

    const latestGuess = guesses.length > 0 ? guesses[guesses.length - 1] : null;
    const closeLabel = CLOSE_LABEL[gameLang] || CLOSE_LABEL.es;
    const cancelLabel = CANCEL_LABEL[gameLang] || CANCEL_LABEL.es;
    const submitLabel = SUBMIT_LABEL[gameLang] || SUBMIT_LABEL.es;

    if (!mounted) {
        return (
            <div style={{ backgroundColor: activeStyle.bg }} className="flex-1 flex items-center justify-center py-20">
                <div
                    className="h-8 w-8 rounded-full border-4 border-t-transparent animate-spin"
                    style={{ borderColor: activeStyle.accent, borderTopColor: "transparent" }}
                />
            </div>
        );
    }

    const handleGiveUp = () => {
        if (gameStatus !== "playing") return;
        setGameStatus("lost");
        const nextStats = recordHexleResult(stats, gameMode, false, Math.max(guesses.length, 1));
        persistStats(nextStats);
        setShowResultModal(true);
    };

    const menuCopy = MENU_COPY[gameLang] || MENU_COPY.es;
    const menuItems: GameMenuItem[] = [
        {
            id: "live-preview",
            label: menuCopy.livePreview,
            icon: <Eye className="h-4 w-4" />,
            checked: livePreview,
            keepOpen: true,
            dividerBefore: true,
            onClick: () => {
                setLivePreview((prev) => {
                    const next = !prev;
                    try {
                        localStorage.setItem("hexle-live-preview", String(next));
                    } catch {
                        // ignore
                    }
                    return next;
                });
            },
        },
        {
            id: "share",
            label: t.share,
            icon: <Share2 className="h-4 w-4" />,
            disabled: gameStatus === "playing",
            onClick: handleShare,
        },
        {
            id: "reveal",
            label: menuCopy.revealColor,
            icon: <Flag className="h-4 w-4" />,
            tone: "danger",
            dividerBefore: true,
            disabled: gameStatus !== "playing",
            onClick: handleGiveUp,
        },
    ];

    return (
        <GameShell
            title={gameMode === "easy" ? t.titleEagleEye : t.titleClassic}
            subtitle={gameMode === "easy" ? t.subtitleEagleEye : t.subtitleClassic}
            maxWidthClass="max-w-5xl"
            onHelp={() => setShowHelp(true)}
            onStats={() => setShowStats(true)}
            onReset={() => startNewGame()}
            helpLabel={t.howToPlay}
            statsLabel={t.stats}
            resetLabel={t.reset}
            menuItems={menuItems}
            confettiRef={canvasRef}
            toast={toast}
            controls={
                <SegmentedControl<HexleMode>
                    ariaLabel="Modo de juego"
                    value={gameMode}
                    onChange={(mode) => {
                        if (mode !== gameMode) startNewGame(mode);
                    }}
                    variant="tabs"
                    fullWidth
                    options={[
                        { value: "normal", label: t.modeLabelClassic, icon: <Palette className="h-3.5 w-3.5" /> },
                        { value: "easy", label: t.modeLabelEagleEye, icon: <Eye className="h-3.5 w-3.5" /> },
                    ]}
                />
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-4 sm:gap-5 items-start">
                {/* Attempts Board */}
                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.border,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="order-2 lg:order-1 rounded-3xl border p-3.5 sm:p-5"
                >
                    <div className="mb-2 grid grid-cols-[repeat(6,minmax(0,1fr))_2.75rem] sm:grid-cols-[repeat(6,minmax(0,1fr))_3.25rem] gap-1.5 sm:gap-2 text-center text-[11px] font-bold uppercase tracking-wider">
                        <span className="col-span-2" style={{ color: activeStyle.dangerText }}>R</span>
                        <span className="col-span-2" style={{ color: activeStyle.successText }}>G</span>
                        <span className="col-span-2" style={{ color: activeStyle.infoText }}>B</span>
                        <span aria-hidden="true" />
                    </div>

                    <div className="flex flex-col gap-1.5 sm:gap-2">
                        {Array.from({ length: HEXLE_MAX_ATTEMPTS }).map((_, rowIndex) => {
                            const guess = guesses[rowIndex];
                            const isCurrent = rowIndex === guesses.length && gameStatus === "playing";
                            const feedback = guess ? evaluateHexGuess(guess, targetHex) : null;

                            return (
                                <div
                                    key={rowIndex}
                                    className={`grid grid-cols-[repeat(6,minmax(0,1fr))_2.75rem] sm:grid-cols-[repeat(6,minmax(0,1fr))_3.25rem] gap-1.5 sm:gap-2 items-center ${isCurrent && shakeCurrent ? "animate-shake" : ""}`}
                                >
                                    {Array.from({ length: 6 }).map((__, colIndex) => {
                                        const char = guess
                                            ? guess[colIndex]
                                            : isCurrent
                                                ? currentGuess[colIndex] || ""
                                                : "";
                                        const fb = feedback ? feedback[colIndex] : null;

                                        let bg = activeStyle.surfaceMuted;
                                        let border = activeStyle.border;
                                        let text = activeStyle.text;
                                        let arrow = "";

                                        if (fb) {
                                            if (fb.status === "exact") {
                                                bg = activeStyle.successBg;
                                                border = activeStyle.successBorder;
                                                text = activeStyle.successText;
                                                arrow = "✓";
                                            } else if (fb.status === "close-up" || fb.status === "close-down") {
                                                bg = activeStyle.warningBg;
                                                border = activeStyle.warningBorder;
                                                text = activeStyle.warningText;
                                                arrow = fb.diff > 0 ? "↑" : "↓";
                                            } else {
                                                bg = activeStyle.dangerBg;
                                                border = activeStyle.dangerBorder;
                                                text = activeStyle.dangerText;
                                                arrow = fb.diff > 0 ? "⇈" : "⇊";
                                            }
                                        } else if (isCurrent && char) {
                                            bg = activeStyle.card;
                                            border = activeStyle.accent;
                                        }

                                        return (
                                            <div
                                                key={colIndex}
                                                style={{
                                                    backgroundColor: bg,
                                                    borderColor: border,
                                                    color: text,
                                                }}
                                                className={`h-12 sm:h-[54px] w-full flex flex-col items-center justify-center rounded-xl border-2 font-mono font-bold leading-none select-none transition-colors ${fb ? "animate-fade-in" : ""}`}
                                            >
                                                <span className="text-sm sm:text-lg tabular-nums">{char}</span>
                                                {arrow && (
                                                    <span className="text-[11px] leading-none mt-0.5 font-sans font-bold">
                                                        {arrow}
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* Row color swatch */}
                                    <div
                                        style={{
                                            backgroundColor: guess
                                                ? `#${guess}`
                                                : livePreview && isCurrent && currentGuess.length === 6
                                                    ? `#${currentGuess}`
                                                    : activeStyle.surfaceMuted,
                                            borderColor: activeStyle.border,
                                        }}
                                        className="h-12 sm:h-[54px] w-full rounded-xl border-2"
                                        title={guess ? `#${guess}` : undefined}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Right Column: Color Swatches + Touch Hex Keyboard */}
                <div className="order-1 lg:order-2 flex flex-col gap-4">
                    {/* Color Preview Card */}
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border p-4 sm:p-5"
                    >
                        <div className={`grid gap-3 ${gameMode === "normal" ? "grid-cols-2" : "grid-cols-1"}`}>
                            <div className="flex flex-col gap-1.5">
                                <div className="flex items-center justify-between text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                    <span className="truncate">{t.targetColorLabel}</span>
                                    <span className="font-mono tabular-nums shrink-0 ml-1">
                                        {gameStatus === "playing" ? "#••••••" : `#${targetHex}`}
                                    </span>
                                </div>
                                <div
                                    style={{
                                        backgroundColor: `#${targetHex}`,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="h-24 sm:h-28 w-full rounded-2xl border shadow-inner transition-colors"
                                />
                            </div>

                            {gameMode === "normal" && (
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                        <span className="truncate">{t.latestGuessLabel}</span>
                                        <span className="font-mono tabular-nums shrink-0 ml-1">
                                            {latestGuess ? `#${latestGuess}` : "#—"}
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            backgroundColor: latestGuess ? `#${latestGuess}` : activeStyle.surfaceMuted,
                                            borderColor: activeStyle.border,
                                        }}
                                        className="h-24 sm:h-28 w-full rounded-2xl border shadow-inner transition-colors flex items-center justify-center"
                                    >
                                        {!latestGuess && (
                                            <span style={{ color: activeStyle.textMuted }} className="text-xs font-mono">
                                                #000000
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Touch-friendly Hex Keyboard */}
                    <section
                        aria-label="Teclado hexadecimal"
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="flex flex-col gap-2.5 rounded-3xl border p-3.5 sm:p-4"
                    >
                        <div className="flex flex-col gap-2">
                            {KEY_ROWS.map((row, rIdx) => (
                                <div key={rIdx} className="grid grid-cols-8 lg:grid-cols-4 gap-1.5 sm:gap-2">
                                    {row.map((ch) => {
                                        const isDisabled = gameStatus !== "playing";
                                        return (
                                            <button
                                                key={ch}
                                                type="button"
                                                disabled={isDisabled}
                                                onClick={() => handleChar(ch)}
                                                style={{
                                                    backgroundColor: isDisabled ? activeStyle.surfaceHigh : activeStyle.keyBg,
                                                    borderColor: isDisabled ? "transparent" : activeStyle.border,
                                                    color: isDisabled ? activeStyle.textMuted : activeStyle.text,
                                                }}
                                                className="min-h-[44px] sm:min-h-[46px] rounded-xl border font-mono text-sm sm:text-base font-bold cursor-pointer transition-colors hover:opacity-85 active:scale-95 disabled:cursor-not-allowed"
                                            >
                                                {ch}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                            {(() => {
                                const delDisabled = gameStatus !== "playing" || currentGuess.length === 0;
                                const subDisabled = gameStatus !== "playing" || currentGuess.length !== 6;
                                return (
                                    <>
                                        <button
                                            type="button"
                                            disabled={delDisabled}
                                            onClick={handleDelete}
                                            style={{
                                                backgroundColor: delDisabled ? activeStyle.surfaceHigh : activeStyle.surfaceMuted,
                                                borderColor: delDisabled ? "transparent" : activeStyle.border,
                                                color: delDisabled ? activeStyle.textMuted : activeStyle.text,
                                            }}
                                            className="col-span-1 min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border text-xs sm:text-sm font-bold cursor-pointer transition-colors hover:opacity-85 active:scale-95 disabled:cursor-not-allowed"
                                        >
                                            <Delete className="h-4 w-4" />
                                            <span>⌫</span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={subDisabled}
                                            onClick={submitGuess}
                                            style={{
                                                backgroundColor: subDisabled ? activeStyle.surfaceHigh : activeStyle.accent,
                                                borderColor: "transparent",
                                                color: subDisabled ? activeStyle.textMuted : activeStyle.btnText,
                                            }}
                                            className="col-span-2 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full border text-sm font-bold cursor-pointer transition-colors hover:opacity-90 active:scale-95 disabled:cursor-not-allowed"
                                        >
                                            <CornerDownLeft className="h-4 w-4" />
                                            <span>{submitLabel}</span>
                                        </button>
                                    </>
                                );
                            })()}
                        </div>
                    </section>
                </div>
            </div>

            {/* Help Modal */}
            <GameModal
                open={showHelp}
                onClose={() => setShowHelp(false)}
                title={t.helpTitle}
                closeLabel={closeLabel}
            >
                <div className="flex flex-col gap-4 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{t.helpIntro}</p>
                    <p className="font-semibold">{t.helpRGB}</p>
                    <div>
                        <h3 className="font-bold mb-2">{t.helpArrows}</h3>
                        <ul className="flex flex-col gap-2 text-xs sm:text-sm">
                            <li
                                style={{ backgroundColor: activeStyle.successBg, borderColor: activeStyle.successBorder, color: activeStyle.successText }}
                                className="rounded-xl border px-3 py-2 font-semibold"
                            >
                                ✓ — {t.helpArrowCheck}
                            </li>
                            <li
                                style={{ backgroundColor: activeStyle.warningBg, borderColor: activeStyle.warningBorder, color: activeStyle.warningText }}
                                className="rounded-xl border px-3 py-2 font-semibold"
                            >
                                ↑ — {t.helpArrowSingleUp}
                            </li>
                            <li
                                style={{ backgroundColor: activeStyle.warningBg, borderColor: activeStyle.warningBorder, color: activeStyle.warningText }}
                                className="rounded-xl border px-3 py-2 font-semibold"
                            >
                                ↓ — {t.helpArrowSingleDown}
                            </li>
                            <li
                                style={{ backgroundColor: activeStyle.dangerBg, borderColor: activeStyle.dangerBorder, color: activeStyle.dangerText }}
                                className="rounded-xl border px-3 py-2 font-semibold"
                            >
                                ⇈ — {t.helpArrowDoubleUp}
                            </li>
                            <li
                                style={{ backgroundColor: activeStyle.dangerBg, borderColor: activeStyle.dangerBorder, color: activeStyle.dangerText }}
                                className="rounded-xl border px-3 py-2 font-semibold"
                            >
                                ⇊ — {t.helpArrowDoubleDown}
                            </li>
                        </ul>
                    </div>
                    <p style={{ color: activeStyle.textMuted }} className="text-xs">{t.helpFooter}</p>
                </div>
            </GameModal>

            {/* Stats Modal */}
            <GameModal
                open={showStats}
                onClose={() => setShowStats(false)}
                title={t.stats}
                closeLabel={closeLabel}
            >
                <div className="flex flex-col gap-5">
                    <SegmentedControl<"global" | HexleMode>
                        ariaLabel="Filtrar estadísticas"
                        size="sm"
                        fullWidth
                        value={statsTab}
                        onChange={setStatsTab}
                        options={[
                            { value: "global", label: t.statsModeAll },
                            { value: "normal", label: t.statsModeClassic },
                            { value: "easy", label: t.statsModeEagle },
                        ]}
                    />

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <StatTile label={t.statsPlayed} value={displayedStats.played} />
                        <StatTile label={t.statsWinRate} value={`${winRate}%`} tone="accent" />
                        <StatTile label={t.statsCurrentStreak} value={displayedStats.currentStreak} />
                        <StatTile label={t.statsMaxStreak} value={displayedStats.maxStreak} />
                    </div>

                    <div className="flex items-center justify-between text-xs font-semibold px-1" style={{ color: activeStyle.textMuted }}>
                        <span>{t.statsAvgGuesses}</span>
                        <span className="font-bold tabular-nums" style={{ color: activeStyle.text }}>{avgGuesses}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: activeStyle.textMuted }}>
                            {t.statsDistribution}
                        </h3>
                        {displayedStats.guessesDistribution.map((count, idx) => (
                            <DistributionBar
                                key={idx}
                                label={String(idx + 1)}
                                count={count}
                                maxCount={maxDist}
                                highlight={gameStatus === "won" && guesses.length === idx + 1}
                            />
                        ))}
                    </div>

                    <div className="flex justify-center pt-2">
                        <ResetConfirmButton
                            label={t.statsResetBtn}
                            confirmLabel={t.statsResetConfirm}
                            cancelLabel={cancelLabel}
                            onConfirm={handleResetStats}
                        />
                    </div>
                </div>
            </GameModal>

            {/* Result Modal */}
            <GameModal
                open={showResultModal}
                onClose={() => setShowResultModal(false)}
                title={gameStatus === "won" ? t.winTitle : t.loseTitle}
                subtitle={gameStatus === "won" ? t.winDesc(guesses.length) : t.loseDesc}
                closeLabel={closeLabel}
            >
                <div className="flex flex-col items-center gap-4 text-center">
                    <div className="w-full flex flex-col items-center gap-2">
                        <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                            {t.secretColorWas}
                        </span>
                        <div
                            style={{ backgroundColor: `#${targetHex}`, borderColor: activeStyle.border }}
                            className="h-20 w-full rounded-2xl border-2 shadow-inner"
                        />
                        <span className="font-mono text-2xl font-bold tracking-wider tabular-nums">
                            #{targetHex}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
                        <button
                            type="button"
                            onClick={handleShare}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold cursor-pointer transition-opacity hover:opacity-85"
                        >
                            <Share2 className="h-4 w-4" />
                            <span>{t.share}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => startNewGame()}
                            style={{
                                backgroundColor: activeStyle.accent,
                                color: activeStyle.btnText,
                            }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-4 text-sm font-bold cursor-pointer transition-opacity hover:opacity-90"
                        >
                            <span>{t.playAgain}</span>
                        </button>
                    </div>
                </div>
            </GameModal>
        </GameShell>
    );
}
