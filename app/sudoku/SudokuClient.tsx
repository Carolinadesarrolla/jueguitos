"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Clock, Pencil, Lightbulb, Eraser, Share2, Pause, Play, AlertTriangle, RotateCcw } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { GameShell, GameMenuItem } from "@/components/game/GameShell";
import { GameModal } from "@/components/game/GameModal";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { StatTile, ResetConfirmButton } from "@/components/game/StatsWidgets";
import { ToastState } from "@/components/game/Toast";
import { runConfetti } from "@/lib/confetti";
import { copyToClipboard } from "@/lib/clipboard";
import {
    SudokuDifficulty,
    SudokuStats,
    SUDOKU_DIFFICULTY_KEYS,
    SUDOKU_PRESETS,
    createDefaultSudokuStats,
    normalizeSudokuStats,
    generateSudokuBoard,
    isBoardSolved,
    computeConflictSet,
    formatTime,
    recordSudokuWin,
} from "@/lib/games/sudoku";
import { notifyProgressUpdated } from "@/lib/games/cloud-sync";

const STORAGE_KEY = "sudoku-game-stats";
const MAX_HINTS = 3;

const ERASE_LABEL: Record<string, string> = {
    es: "Borrar",
    de: "Löschen",
    pl: "Usuń",
    ru: "Стереть",
    pt: "Apagar",
    uk: "Стерти",
    en: "Erase",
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

const MENU_COPY: Record<string, { conflicts: string; clearBoard: string; pause: string; resume: string }> = {
    es: { conflicts: "Resaltar errores", clearBoard: "Limpiar mis números", pause: "Pausar", resume: "Reanudar" },
    de: { conflicts: "Fehler hervorheben", clearBoard: "Eigene Zahlen löschen", pause: "Pausieren", resume: "Fortsetzen" },
    pl: { conflicts: "Podświetlaj błędy", clearBoard: "Wyczyść moje liczby", pause: "Pauza", resume: "Wznów" },
    ru: { conflicts: "Подсвечивать ошибки", clearBoard: "Очистить мои цифры", pause: "Пауза", resume: "Продолжить" },
    pt: { conflicts: "Destacar erros", clearBoard: "Limpar os meus números", pause: "Pausar", resume: "Retomar" },
    uk: { conflicts: "Підсвічувати помилки", clearBoard: "Очистити мої цифри", pause: "Пауза", resume: "Продовжити" },
    en: { conflicts: "Highlight mistakes", clearBoard: "Clear my entries", pause: "Pause", resume: "Resume" },
};

const createEmptyNotes = (): number[][][] =>
    Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => []));

export default function SudokuPage() {
    const { activeStyle, setActiveGameName } = useGameConfig();
    const { t: fullTranslations, gameLang } = useLanguage();
    const t = fullTranslations.sudoku;

    const [mounted, setMounted] = useState(false);
    const [difficulty, setDifficulty] = useState<SudokuDifficulty>("facil");
    const [initialGrid, setInitialGrid] = useState<number[][]>([]);
    const [solutionGrid, setSolutionGrid] = useState<number[][]>([]);
    const [currentGrid, setCurrentGrid] = useState<number[][]>([]);
    const [notesGrid, setNotesGrid] = useState<number[][][]>(createEmptyNotes);
    const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
    const [notesMode, setNotesMode] = useState(false);
    const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
    const [timeElapsed, setTimeElapsed] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isWon, setIsWon] = useState(false);
    const [showConflicts, setShowConflicts] = useState(true);

    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [showResultModal, setShowResultModal] = useState(false);
    const [stats, setStats] = useState<SudokuStats>(createDefaultSudokuStats);
    const [statsTab, setStatsTab] = useState<SudokuDifficulty>("facil");
    const [toast, setToast] = useState<ToastState | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stopConfettiRef = useRef<(() => void) | null>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const winRecordedRef = useRef(false);

    const showToast = useCallback((message: string, tone: ToastState["tone"] = "default") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, tone });
        toastTimerRef.current = setTimeout(() => setToast(null), 2400);
    }, []);

    const startNewGame = useCallback((nextDiff?: SudokuDifficulty) => {
        stopConfettiRef.current?.();
        stopConfettiRef.current = null;
        winRecordedRef.current = false;
        const diff = nextDiff ?? difficulty;
        setDifficulty(diff);
        const { puzzle, solution } = generateSudokuBoard(SUDOKU_PRESETS[diff].clues);
        setInitialGrid(puzzle.map((r) => [...r]));
        setCurrentGrid(puzzle.map((r) => [...r]));
        setSolutionGrid(solution);
        setNotesGrid(createEmptyNotes());
        setSelectedCell(null);
        setNotesMode(false);
        setHintsLeft(MAX_HINTS);
        setTimeElapsed(0);
        setIsPaused(false);
        setIsWon(false);
        setShowResultModal(false);
    }, [difficulty]);

    useEffect(() => {
        setActiveGameName(t.title);
        return () => setActiveGameName(null);
    }, [setActiveGameName, t.title]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            if (raw) setStats(normalizeSudokuStats(JSON.parse(raw)));
            if (localStorage.getItem("sudoku-show-conflicts") === "false") {
                setShowConflicts(false);
            }
        } catch {
            setStats(createDefaultSudokuStats());
        }
        startNewGame("facil");
        setMounted(true);
        return () => {
            stopConfettiRef.current?.();
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (!mounted || isWon || isPaused || showHelp || showStats) return;
        const interval = setInterval(() => setTimeElapsed((prev) => prev + 1), 1000);
        return () => clearInterval(interval);
    }, [isPaused, isWon, mounted, showHelp, showStats]);

    const persistStats = (next: SudokuStats) => {
        setStats(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            notifyProgressUpdated("sudoku");
        } catch {
            // ignore
        }
    };

    const handleWin = useCallback(() => {
        if (winRecordedRef.current) return;
        winRecordedRef.current = true;
        setIsWon(true);
        const updated = recordSudokuWin(stats, difficulty, timeElapsed);
        persistStats(updated);
        stopConfettiRef.current = runConfetti(canvasRef.current);
        setTimeout(() => setShowResultModal(true), 400);
    }, [difficulty, stats, timeElapsed]);

    const conflicts = useMemo(() => {
        if (!showConflicts || currentGrid.length !== 9) return new Set<string>();
        return computeConflictSet(currentGrid);
    }, [currentGrid, showConflicts]);

    const completedNumbers = useMemo(() => {
        const done = new Set<number>();
        if (currentGrid.length !== 9 || solutionGrid.length !== 9) return done;
        for (let n = 1; n <= 9; n++) {
            let count = 0;
            for (let r = 0; r < 9; r++) {
                for (let c = 0; c < 9; c++) {
                    if (currentGrid[r][c] === n && solutionGrid[r][c] === n) count++;
                }
            }
            if (count === 9) done.add(n);
        }
        return done;
    }, [currentGrid, solutionGrid]);

    const applyNumberInput = useCallback((num: number) => {
        if (!selectedCell || isWon || isPaused) return;
        const { r, c } = selectedCell;
        if (initialGrid[r]?.[c] !== 0) return;

        if (notesMode && num !== 0) {
            setNotesGrid((prev) => {
                const next = prev.map((row) => row.map((cell) => [...cell]));
                const arr = next[r][c];
                const idx = arr.indexOf(num);
                if (idx >= 0) arr.splice(idx, 1);
                else {
                    arr.push(num);
                    arr.sort((a, b) => a - b);
                }
                return next;
            });
            return;
        }

        const nextGrid = currentGrid.map((row) => [...row]);
        nextGrid[r][c] = num;
        setCurrentGrid(nextGrid);

        if (num !== 0) {
            setNotesGrid((prev) => {
                const next = prev.map((row) => row.map((cell) => [...cell]));
                next[r][c] = [];
                return next;
            });
        }

        if (isBoardSolved(nextGrid, solutionGrid)) {
            handleWin();
        }
    }, [currentGrid, handleWin, initialGrid, isPaused, isWon, notesMode, selectedCell, solutionGrid]);

    const useHint = useCallback(() => {
        if (isWon || isPaused || hintsLeft <= 0) return;
        const target =
            selectedCell && currentGrid[selectedCell.r]?.[selectedCell.c] !== solutionGrid[selectedCell.r]?.[selectedCell.c]
                ? selectedCell
                : (() => {
                    const empties: { r: number; c: number }[] = [];
                    for (let r = 0; r < 9; r++) {
                        for (let c = 0; c < 9; c++) {
                            if (currentGrid[r][c] !== solutionGrid[r][c]) empties.push({ r, c });
                        }
                    }
                    return empties.length > 0 ? empties[Math.floor(Math.random() * empties.length)] : null;
                })();

        if (!target) return;
        const nextGrid = currentGrid.map((row) => [...row]);
        nextGrid[target.r][target.c] = solutionGrid[target.r][target.c];
        setCurrentGrid(nextGrid);
        setSelectedCell(target);
        setHintsLeft((h) => h - 1);
        setNotesGrid((prev) => {
            const next = prev.map((row) => row.map((cell) => [...cell]));
            next[target.r][target.c] = [];
            return next;
        });

        if (isBoardSolved(nextGrid, solutionGrid)) {
            handleWin();
        }
    }, [currentGrid, handleWin, hintsLeft, isPaused, isWon, selectedCell, solutionGrid]);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (showHelp || showStats || showResultModal || isPaused || isWon) return;
            if (e.key >= "1" && e.key <= "9") {
                e.preventDefault();
                applyNumberInput(Number(e.key));
            } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
                e.preventDefault();
                applyNumberInput(0);
            } else if (selectedCell) {
                if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSelectedCell({ r: (selectedCell.r + 8) % 9, c: selectedCell.c });
                } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSelectedCell({ r: (selectedCell.r + 1) % 9, c: selectedCell.c });
                } else if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    setSelectedCell({ r: selectedCell.r, c: (selectedCell.c + 8) % 9 });
                } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    setSelectedCell({ r: selectedCell.r, c: (selectedCell.c + 1) % 9 });
                }
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [applyNumberInput, isPaused, isWon, selectedCell, showHelp, showResultModal, showStats]);

    const handleShare = async () => {
        const diffName = t[SUDOKU_PRESETS[difficulty].nameKey];
        const ok = await copyToClipboard(`${t.title} — ${diffName}\n${t.timeSpent}: ${formatTime(timeElapsed)}`);
        showToast(ok ? t.copied : "No se pudo copiar", ok ? "success" : "danger");
    };

    const handleResetStats = () => {
        persistStats(createDefaultSudokuStats());
        showToast(t.statsResetBtn, "default");
    };

    const selectedValue = selectedCell ? currentGrid[selectedCell.r]?.[selectedCell.c] ?? 0 : 0;
    const activeStats = stats[statsTab];
    const winRate = activeStats.played > 0 ? Math.round((activeStats.won / activeStats.played) * 100) : 0;
    const avgTime = activeStats.won > 0 ? formatTime(Math.round(activeStats.totalTime / activeStats.won)) : "—";
    const eraseLabel = ERASE_LABEL[gameLang] || ERASE_LABEL.es;
    const closeLabel = CLOSE_LABEL[gameLang] || CLOSE_LABEL.es;
    const cancelLabel = CANCEL_LABEL[gameLang] || CANCEL_LABEL.es;

    if (!mounted || currentGrid.length !== 9) {
        return (
            <div style={{ backgroundColor: activeStyle.bg }} className="flex-1 flex items-center justify-center py-20">
                <div
                    className="h-8 w-8 rounded-full border-4 border-t-transparent animate-spin"
                    style={{ borderColor: activeStyle.accent, borderTopColor: "transparent" }}
                />
            </div>
        );
    }

    const menuCopy = MENU_COPY[gameLang] || MENU_COPY.es;

    const handleClearUserEntries = () => {
        if (isWon || initialGrid.length !== 9) return;
        setCurrentGrid(initialGrid.map((row) => [...row]));
        setNotesGrid(createEmptyNotes());
        showToast(menuCopy.clearBoard, "default");
    };

    const menuItems: GameMenuItem[] = [
        {
            id: "toggle-conflicts",
            label: menuCopy.conflicts,
            icon: <AlertTriangle className="h-4 w-4" />,
            checked: showConflicts,
            keepOpen: true,
            dividerBefore: true,
            onClick: () => {
                setShowConflicts((prev) => {
                    const next = !prev;
                    try {
                        localStorage.setItem("sudoku-show-conflicts", String(next));
                    } catch {
                        // ignore
                    }
                    return next;
                });
            },
        },
        {
            id: "pause",
            label: isPaused ? menuCopy.resume : menuCopy.pause,
            icon: isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />,
            disabled: isWon,
            onClick: () => setIsPaused((p) => !p),
        },
        {
            id: "hint",
            label: `${t.hintsLabel} (${hintsLeft})`,
            icon: <Lightbulb className="h-4 w-4" />,
            disabled: isWon || isPaused || hintsLeft <= 0,
            onClick: useHint,
        },
        {
            id: "share",
            label: t.share,
            icon: <Share2 className="h-4 w-4" />,
            dividerBefore: true,
            onClick: handleShare,
        },
        {
            id: "clear-entries",
            label: menuCopy.clearBoard,
            icon: <RotateCcw className="h-4 w-4" />,
            tone: "danger",
            disabled: isWon || isPaused,
            onClick: handleClearUserEntries,
        },
    ];

    return (
        <GameShell
            title={t.title}
            subtitle={t.subtitle}
            maxWidthClass="max-w-4xl"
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
                <div
                    style={{ borderColor: activeStyle.border }}
                    className="flex w-full flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 sm:border-b"
                >
                    <div
                        style={{ borderColor: activeStyle.border }}
                        className="flex-1 min-w-0 border-b sm:border-b-0"
                    >
                        <SegmentedControl<SudokuDifficulty>
                            ariaLabel={t.difficultyLabel}
                            size="sm"
                            variant="tabs"
                            hideBorder
                            value={difficulty}
                            onChange={(d) => {
                                if (d !== difficulty) startNewGame(d);
                            }}
                            options={SUDOKU_DIFFICULTY_KEYS.map((key) => ({
                                value: key,
                                label: t[SUDOKU_PRESETS[key].nameKey],
                            }))}
                        />
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-center pb-1 sm:pb-0 shrink-0">
                        <span
                            style={{ color: activeStyle.text }}
                            className="inline-flex items-center gap-1.5 text-sm font-bold font-mono tabular-nums"
                        >
                            <Clock className="h-4 w-4" style={{ color: activeStyle.accent }} />
                            {formatTime(timeElapsed)}
                        </span>
                        <button
                            type="button"
                            disabled={isWon}
                            onClick={() => setIsPaused((p) => !p)}
                            aria-label={isPaused ? "Reanudar" : "Pausar"}
                            style={{
                                backgroundColor: isWon ? activeStyle.surfaceHigh : activeStyle.card,
                                borderColor: isWon ? "transparent" : activeStyle.border,
                                color: isWon ? activeStyle.textMuted : activeStyle.text,
                            }}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer disabled:cursor-not-allowed"
                        >
                            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] gap-5 lg:gap-6 items-start justify-center mx-auto w-full">
                {/* 9x9 Accessible Board */}
                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.text,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="relative mx-auto w-full max-w-[480px] aspect-square rounded-2xl border-2 p-0.5 sm:p-1 overflow-hidden"
                >
                    {isPaused && (
                        <div
                            style={{ backgroundColor: activeStyle.card }}
                            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3"
                        >
                            <span className="font-mono text-2xl font-bold tabular-nums">{formatTime(timeElapsed)}</span>
                            <button
                                type="button"
                                onClick={() => setIsPaused(false)}
                                style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-bold cursor-pointer"
                            >
                                <Play className="h-4 w-4" />
                                <span>Continuar</span>
                            </button>
                        </div>
                    )}

                    <div className="grid h-full w-full grid-cols-9 grid-rows-9">
                        {currentGrid.map((row, r) =>
                            row.map((val, c) => {
                                const isInitial = initialGrid[r][c] !== 0;
                                const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                                const isPeer =
                                    !!selectedCell &&
                                    !isSelected &&
                                    (selectedCell.r === r ||
                                        selectedCell.c === c ||
                                        (Math.floor(selectedCell.r / 3) === Math.floor(r / 3) &&
                                            Math.floor(selectedCell.c / 3) === Math.floor(c / 3)));
                                const isSameNum = selectedValue !== 0 && val === selectedValue && !isSelected;
                                const isConflict = conflicts.has(`${r}-${c}`);
                                const notes = notesGrid[r][c];

                                let bg = "transparent";
                                let text = isInitial ? activeStyle.text : activeStyle.accent;

                                if (isSelected) {
                                    bg = activeStyle.accentSoft;
                                } else if (isConflict) {
                                    bg = activeStyle.dangerBg;
                                    text = activeStyle.dangerText;
                                } else if (isSameNum) {
                                    bg = activeStyle.accentSoft;
                                } else if (isPeer) {
                                    bg = activeStyle.surfaceMuted;
                                }

                                const thickRight = c === 2 || c === 5;
                                const thickBottom = r === 2 || r === 5;

                                return (
                                    <button
                                        key={`${r}-${c}`}
                                        type="button"
                                        onClick={() => setSelectedCell({ r, c })}
                                        aria-label={`Fila ${r + 1}, columna ${c + 1}${val ? `, valor ${val}` : ", vacía"}`}
                                        style={{
                                            backgroundColor: bg,
                                            color: text,
                                            borderRightColor: thickRight ? activeStyle.text : activeStyle.border,
                                            borderBottomColor: thickBottom ? activeStyle.text : activeStyle.border,
                                            outline: isSelected ? `2px solid ${activeStyle.accent}` : undefined,
                                            outlineOffset: isSelected ? "-2px" : undefined,
                                        }}
                                        className={`relative flex items-center justify-center p-0 cursor-pointer select-none transition-colors ${
                                            c < 8 ? (thickRight ? "border-r-2" : "border-r") : ""
                                        } ${
                                            r < 8 ? (thickBottom ? "border-b-2" : "border-b") : ""
                                        }`}
                                    >
                                        {val !== 0 ? (
                                            <span className={`font-mono text-base sm:text-xl leading-none tabular-nums ${isInitial ? "font-bold" : "font-semibold"}`}>
                                                {val}
                                            </span>
                                        ) : notes.length > 0 ? (
                                            <div className="grid h-full w-full grid-cols-3 grid-rows-3 p-[1px] sm:p-0.5 text-[7px] sm:text-[9px] leading-none font-mono" style={{ color: activeStyle.textMuted }}>
                                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                                    <span key={n} className="flex items-center justify-center">
                                                        {notes.includes(n) ? n : ""}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : null}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* Action Tools + Balanced Numpad */}
                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.border,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="mx-auto flex w-full max-w-[480px] lg:max-w-none flex-col gap-3.5 rounded-3xl border p-4 sm:p-5"
                >
                    <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
                        <button
                            type="button"
                            onClick={() => setNotesMode((m) => !m)}
                            aria-pressed={notesMode}
                            style={{
                                backgroundColor: notesMode ? activeStyle.accent : activeStyle.surfaceMuted,
                                borderColor: notesMode ? activeStyle.accent : "transparent",
                                color: notesMode ? activeStyle.btnText : activeStyle.text,
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                        >
                            <Pencil className="h-4 w-4 shrink-0" />
                            <span className="truncate">{t.notesLabel}</span>
                        </button>

                        {(() => {
                            const hintDisabled = isWon || isPaused || hintsLeft <= 0;
                            const eraseDisabled = isWon || isPaused || !selectedCell;
                            return (
                                <>
                                    <button
                                        type="button"
                                        disabled={hintDisabled}
                                        onClick={useHint}
                                        style={{
                                            backgroundColor: hintDisabled ? activeStyle.surfaceHigh : activeStyle.surfaceMuted,
                                            borderColor: "transparent",
                                            color: hintDisabled ? activeStyle.textMuted : activeStyle.text,
                                        }}
                                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors hover:opacity-85 disabled:cursor-not-allowed"
                                    >
                                        <Lightbulb className="h-4 w-4 shrink-0" style={{ color: hintDisabled ? activeStyle.textMuted : activeStyle.accent }} />
                                        <span className="truncate tabular-nums">{t.hintsLabel} ({hintsLeft})</span>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={eraseDisabled}
                                        onClick={() => applyNumberInput(0)}
                                        style={{
                                            backgroundColor: eraseDisabled ? activeStyle.surfaceHigh : activeStyle.surfaceMuted,
                                            borderColor: "transparent",
                                            color: eraseDisabled ? activeStyle.textMuted : activeStyle.text,
                                        }}
                                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors hover:opacity-85 disabled:cursor-not-allowed"
                                    >
                                        <Eraser className="h-4 w-4 shrink-0" />
                                        <span className="truncate">{eraseLabel}</span>
                                    </button>
                                </>
                            );
                        })()}
                    </div>

                    <div className="h-px w-full hidden lg:block" style={{ backgroundColor: activeStyle.border }} />

                    {/* 3x3 on mobile & lg desktop panel, 9-in-a-row on sm/md stacked */}
                    <div className="grid grid-cols-3 sm:grid-cols-9 lg:grid-cols-3 gap-2">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                            const done = completedNumbers.has(num);
                            const isDisabled = isWon || isPaused;
                            return (
                                <button
                                    key={num}
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => applyNumberInput(num)}
                                    style={{
                                        backgroundColor: isDisabled || done ? activeStyle.surfaceHigh : activeStyle.keyBg,
                                        borderColor: done || isDisabled ? "transparent" : activeStyle.border,
                                        color: done || isDisabled ? activeStyle.textMuted : activeStyle.text,
                                    }}
                                    className="min-h-[48px] lg:min-h-[58px] rounded-2xl border font-mono text-lg sm:text-xl font-bold cursor-pointer transition-colors hover:opacity-85 active:scale-95 disabled:cursor-not-allowed tabular-nums"
                                >
                                    {num}
                                </button>
                            );
                        })}
                    </div>
                </section>
            </div>

            {/* Help Modal */}
            <GameModal
                open={showHelp}
                onClose={() => setShowHelp(false)}
                title={t.helpTitle}
                closeLabel={closeLabel}
            >
                <div className="flex flex-col gap-3 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{t.helpIntro}</p>
                    <p>{t.helpOriginal}</p>
                    <p>{t.helpAnotation}</p>
                    <p>{t.helpHints}</p>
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
                    <SegmentedControl<SudokuDifficulty>
                        ariaLabel={t.difficultyLabel}
                        size="sm"
                        value={statsTab}
                        onChange={setStatsTab}
                        options={SUDOKU_DIFFICULTY_KEYS.map((key) => ({
                            value: key,
                            label: t[SUDOKU_PRESETS[key].nameKey],
                        }))}
                    />

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <StatTile label={t.statsPlayed} value={activeStats.played} />
                        <StatTile label={t.statsWon} value={activeStats.won} tone="success" />
                        <StatTile label={t.statsWinRate} value={`${winRate}%`} tone="accent" />
                        <StatTile label={t.statsMaxStreak} value={activeStats.maxStreak} />
                    </div>

                    <div
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                        className="grid grid-cols-2 gap-3 rounded-2xl border p-4 text-center"
                    >
                        <div>
                            <div style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">{t.bestTime}</div>
                            <div className="mt-1 font-mono text-lg font-bold tabular-nums">
                                {activeStats.bestTime !== null ? formatTime(activeStats.bestTime) : "—"}
                            </div>
                        </div>
                        <div>
                            <div style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">{t.avgTime}</div>
                            <div className="mt-1 font-mono text-lg font-bold tabular-nums">{avgTime}</div>
                        </div>
                    </div>

                    {activeStats.won === 0 && (
                        <p style={{ color: activeStyle.textMuted }} className="text-center text-xs font-semibold">
                            {t.statsNoData}
                        </p>
                    )}

                    <div className="flex justify-center pt-1">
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
                title={t.winTitle}
                subtitle={t.winDesc(t[SUDOKU_PRESETS[difficulty].nameKey])}
                closeLabel={closeLabel}
            >
                <div className="flex flex-col items-center gap-4 text-center">
                    <div
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                        className="w-full rounded-2xl border p-4"
                    >
                        <div style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                            {t[SUDOKU_PRESETS[difficulty].nameKey]} · {t.timeSpent}
                        </div>
                        <div className="mt-1 font-mono text-3xl font-bold tabular-nums">
                            {formatTime(timeElapsed)}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                        <button
                            type="button"
                            onClick={handleShare}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold cursor-pointer hover:opacity-85"
                        >
                            <Share2 className="h-4 w-4" />
                            <span>{t.share}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => startNewGame()}
                            style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-4 text-sm font-bold cursor-pointer hover:opacity-90"
                        >
                            <span>{t.playAgain}</span>
                        </button>
                    </div>
                </div>
            </GameModal>
        </GameShell>
    );
}