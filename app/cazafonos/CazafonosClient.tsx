"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Share2, Check, Eye, RotateCcw } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { GameShell, GameMenuItem } from "@/components/game/GameShell";
import { GameModal } from "@/components/game/GameModal";
import { StatTile, DistributionBar, ResetConfirmButton } from "@/components/game/StatsWidgets";
import { ToastState } from "@/components/game/Toast";
import { runConfetti } from "@/lib/confetti";
import { copyToClipboard } from "@/lib/clipboard";
import fonoDatabaseRaw from "./fonos.json";
import attributesDataRaw from "./attributes.json";

interface Consonante {
    fono: string;
    tipo: "Consonante";
    mecanismo_corriente_aire: string;
    estado_glotis_fonacion: string;
    accion_velo_paladar: string;
    punto_articulacion: string;
    modo_articulacion: string;
}

interface Vocal {
    fono: string;
    tipo: "Vocal";
    mecanismo_corriente_aire: string;
    modo_articulacion_abertura: string;
    punto_articulacion_localizacion: string;
    accion_labios_redondeamiento: string;
    accion_velo_paladar_nasalizacion: string;
    estado_cuerdas_vocales_fonacion: string;
}

interface FonoDatabase {
    consonantes: Consonante[];
    vocales: Vocal[];
}

interface AttributeConfig {
    label: string;
    options: { label: string; value: string }[];
}

interface GameStats {
    played: number;
    won: number;
    currentStreak: number;
    maxStreak: number;
    guessesDistribution: number[];
}

const fonoDatabase = fonoDatabaseRaw as FonoDatabase;
const CONSONANTE_ATTRIBUTES = attributesDataRaw.consonantes as Record<string, AttributeConfig>;
const VOCAL_ATTRIBUTES = attributesDataRaw.vocales as Record<string, AttributeConfig>;
const MAX_ATTEMPTS = 6;

const createDefaultStats = (): GameStats => ({
    played: 0,
    won: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessesDistribution: [0, 0, 0, 0, 0, 0],
});

const CLEAR_SELECTION_LABEL: Record<string, string> = {
    es: "Limpiar selección",
    de: "Auswahl löschen",
    pl: "Wyczyść wybór",
    ru: "Сбросить выбор",
    pt: "Limpar seleção",
    uk: "Очистити вибір",
    en: "Clear selection",
};

export default function CazafonosPage() {
    const { activeStyle, setActiveGameName } = useGameConfig();
    const { t: fullTranslations, gameLang } = useLanguage();
    const t = fullTranslations.cazafonos;

    const playableFonos = useRef<Array<Consonante | Vocal>>([
        ...fonoDatabase.consonantes.filter((c) => c.fono.replace(/[\[\]\s]/g, "") !== ""),
        ...fonoDatabase.vocales.filter((v) => v.fono.replace(/[\[\]\s]/g, "") !== ""),
    ]).current;

    const [mounted, setMounted] = useState(false);
    const [targetFono, setTargetFono] = useState<Consonante | Vocal | null>(null);
    const [attempts, setAttempts] = useState(0);
    const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">("playing");
    const [selectedTipo, setSelectedTipo] = useState<"Consonante" | "Vocal" | null>(null);
    const [selections, setSelections] = useState<Record<string, string>>({});
    const [validated, setValidated] = useState<Record<string, boolean>>({});
    const [shakeKey, setShakeKey] = useState<string | null>(null);

    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [showResultModal, setShowResultModal] = useState(false);
    const [stats, setStats] = useState<GameStats>(createDefaultStats);
    const [toast, setToast] = useState<ToastState | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stopConfettiRef = useRef<(() => void) | null>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((message: string, tone: ToastState["tone"] = "default") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, tone });
        toastTimerRef.current = setTimeout(() => setToast(null), 2600);
    }, []);

    const startNewRound = useCallback(() => {
        stopConfettiRef.current?.();
        stopConfettiRef.current = null;
        if (playableFonos.length === 0) return;
        setTargetFono(playableFonos[Math.floor(Math.random() * playableFonos.length)]);
        setAttempts(0);
        setGameStatus("playing");
        setSelectedTipo(null);
        setSelections({});
        setValidated({});
        setShowResultModal(false);
    }, [playableFonos]);

    useEffect(() => {
        setActiveGameName(t.title);
        return () => setActiveGameName(null);
    }, [setActiveGameName, t.title]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem("cazafonos-stats");
            // eslint-disable-next-line react-hooks/set-state-in-effect
            if (raw) setStats(JSON.parse(raw));
        } catch {
            setStats(createDefaultStats());
        }
        startNewRound();
        setMounted(true);
        return () => {
            stopConfettiRef.current?.();
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, [startNewRound]);

    const updateStats = (status: "won" | "lost", finalAttempts: number) => {
        const next: GameStats = {
            ...stats,
            played: stats.played + 1,
            won: status === "won" ? stats.won + 1 : stats.won,
            currentStreak: status === "won" ? stats.currentStreak + 1 : 0,
            maxStreak: status === "won" ? Math.max(stats.maxStreak, stats.currentStreak + 1) : stats.maxStreak,
            guessesDistribution: [...stats.guessesDistribution],
        };
        if (status === "won" && finalAttempts >= 1 && finalAttempts <= 6) {
            next.guessesDistribution[finalAttempts - 1] += 1;
        }
        setStats(next);
        try {
            localStorage.setItem("cazafonos-stats", JSON.stringify(next));
        } catch {
            // ignore
        }
    };

    const handleSelectTipo = (tipo: "Consonante" | "Vocal") => {
        if (gameStatus !== "playing") return;
        setSelectedTipo(tipo);
        const initial: Record<string, string> = {};
        const attrs = tipo === "Consonante" ? CONSONANTE_ATTRIBUTES : VOCAL_ATTRIBUTES;
        Object.entries(attrs).forEach(([k, cfg]) => {
            if (cfg.options.length === 1) initial[k] = cfg.options[0].value;
        });
        setSelections(initial);
        setValidated({});
    };

    const handleCheck = () => {
        if (gameStatus !== "playing" || !targetFono || !selectedTipo) return;

        if (selectedTipo !== targetFono.tipo) {
            const nextAttempts = attempts + 1;
            setAttempts(nextAttempts);
            showToast(selectedTipo === "Consonante" ? t.incorrectTypeConsonante : t.incorrectTypeVocal, "danger");
            if (nextAttempts >= MAX_ATTEMPTS) {
                setGameStatus("lost");
                updateStats("lost", nextAttempts);
                setShowResultModal(true);
            }
            return;
        }

        const attrs = selectedTipo === "Consonante" ? CONSONANTE_ATTRIBUTES : VOCAL_ATTRIBUTES;
        const keys = Object.keys(attrs);
        const missing = keys.find((k) => !selections[k]);
        if (missing) {
            showToast(t.selectRequired, "warning");
            setShakeKey(missing);
            setTimeout(() => setShakeKey(null), 400);
            return;
        }

        const targetRec = targetFono as unknown as Record<string, string>;
        const nextVal: Record<string, boolean> = { ...validated };
        let allCorrect = true;
        keys.forEach((k) => {
            const ok = selections[k] === targetRec[k];
            nextVal[k] = ok;
            if (!ok) allCorrect = false;
        });
        setValidated(nextVal);

        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (allCorrect) {
            setGameStatus("won");
            updateStats("won", nextAttempts);
            stopConfettiRef.current = runConfetti(canvasRef.current);
            setTimeout(() => setShowResultModal(true), 450);
        } else if (nextAttempts >= MAX_ATTEMPTS) {
            setGameStatus("lost");
            updateStats("lost", nextAttempts);
            setTimeout(() => setShowResultModal(true), 450);
        }
    };

    const handleReveal = () => {
        if (gameStatus !== "playing" || !targetFono) return;
        const attrs = targetFono.tipo === "Consonante" ? CONSONANTE_ATTRIBUTES : VOCAL_ATTRIBUTES;
        const targetRec = targetFono as unknown as Record<string, string>;
        const nextSel: Record<string, string> = {};
        const nextVal: Record<string, boolean> = {};
        Object.keys(attrs).forEach((k) => {
            nextSel[k] = targetRec[k];
            nextVal[k] = true;
        });
        setSelectedTipo(targetFono.tipo);
        setSelections(nextSel);
        setValidated(nextVal);
        setGameStatus("lost");
        updateStats("lost", attempts + 1);
        setShowResultModal(true);
    };

    const handleShare = async () => {
        if (!targetFono) return;
        const ok = await copyToClipboard(`Cazafonos AFI ${attempts}/${MAX_ATTEMPTS}\n${targetFono.fono}`);
        showToast(ok ? t.copied : "No se pudo copiar", ok ? "success" : "danger");
    };

    const handleResetStats = () => {
        const def = createDefaultStats();
        setStats(def);
        localStorage.setItem("cazafonos-stats", JSON.stringify(def));
        showToast(t.statsResetBtn, "default");
    };

    const attrs = selectedTipo === "Consonante" ? CONSONANTE_ATTRIBUTES : selectedTipo === "Vocal" ? VOCAL_ATTRIBUTES : null;
    const attemptsLeft = MAX_ATTEMPTS - attempts;
    const winRate = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
    const maxDist = Math.max(...stats.guessesDistribution, 1);

    if (!mounted || !targetFono) {
        return (
            <div style={{ backgroundColor: activeStyle.bg }} className="flex-1 flex items-center justify-center py-20">
                <div
                    className="h-8 w-8 rounded-full border-4 border-t-transparent animate-spin"
                    style={{ borderColor: activeStyle.accent, borderTopColor: "transparent" }}
                />
            </div>
        );
    }

    const handleClearSelection = () => {
        if (gameStatus !== "playing") return;
        setSelections((prev) => {
            const kept: Record<string, string> = {};
            Object.entries(prev).forEach(([k, v]) => {
                if (validated[k] === true) kept[k] = v;
            });
            return kept;
        });
    };

    const menuItems: GameMenuItem[] = [
        {
            id: "clear-selection",
            label: CLEAR_SELECTION_LABEL[gameLang] || CLEAR_SELECTION_LABEL.es,
            icon: <RotateCcw className="h-4 w-4" />,
            dividerBefore: true,
            disabled: gameStatus !== "playing" || Object.keys(selections).length === 0,
            onClick: handleClearSelection,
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
            label: t.revealBtn,
            icon: <Eye className="h-4 w-4" />,
            tone: "danger",
            dividerBefore: true,
            disabled: gameStatus !== "playing",
            onClick: handleReveal,
        },
    ];

    return (
        <GameShell
            title={t.title}
            subtitle={t.subtitle}
            maxWidthClass="max-w-3xl"
            onHelp={() => setShowHelp(true)}
            onStats={() => setShowStats(true)}
            onReset={startNewRound}
            helpLabel={t.howToPlay}
            statsLabel={t.stats}
            resetLabel={t.reset}
            menuItems={menuItems}
            confettiRef={canvasRef}
            toast={toast}
            controls={
                <span style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm font-semibold tabular-nums">
                    {attemptsLeft === 1 ? t.attemptsSingle : t.attemptsLeft(attemptsLeft)}
                </span>
            }
        >
            {/* Target Phone Card */}
            <section
                style={{ backgroundColor: activeStyle.card, borderColor: activeStyle.border }}
                className="flex flex-col items-center justify-center rounded-3xl border py-8 px-4 text-center shadow-xs"
            >
                <span className="text-5xl sm:text-7xl font-bold font-mono">{targetFono.fono}</span>
            </section>

            {/* Type selector */}
            <section className="flex flex-col gap-2">
                <span style={{ color: activeStyle.textMuted }} className="text-xs font-bold uppercase tracking-wider">
                    {t.typePrompt}
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                    {(["Consonante", "Vocal"] as const).map((tipo) => {
                        const active = selectedTipo === tipo;
                        return (
                            <button
                                key={tipo}
                                type="button"
                                disabled={gameStatus !== "playing"}
                                onClick={() => handleSelectTipo(tipo)}
                                style={{
                                    backgroundColor: active ? activeStyle.accent : activeStyle.card,
                                    borderColor: active ? activeStyle.accent : activeStyle.border,
                                    color: active ? activeStyle.btnText : activeStyle.text,
                                }}
                                className="min-h-[48px] rounded-2xl border-2 px-4 text-sm font-bold cursor-pointer transition-colors disabled:opacity-60"
                            >
                                {tipo === "Consonante" ? t.consonante : t.vocal}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Attributes grid */}
            {attrs && (
                <section className="flex flex-col gap-3">
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-bold uppercase tracking-wider">
                        {t.attributesLabel}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {Object.entries(attrs).map(([key, cfg]) => {
                            const status = validated[key];
                            const valLabel = t.labels[key as keyof typeof t.labels] || cfg.label;
                            return (
                                <div
                                    key={key}
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor:
                                            status === true
                                                ? activeStyle.successBorder
                                                : status === false
                                                    ? activeStyle.dangerBorder
                                                    : activeStyle.border,
                                    }}
                                    className={`rounded-2xl border-2 p-3.5 flex flex-col gap-2.5 ${shakeKey === key ? "animate-shake" : ""}`}
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                        <span>{valLabel}</span>
                                        {status === true && (
                                            <span style={{ color: activeStyle.successText }}>{t.correctLabel}</span>
                                        )}
                                        {status === false && (
                                            <span style={{ color: activeStyle.dangerText }}>{t.incorrectLabel}</span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {cfg.options.map((opt) => {
                                            const picked = selections[key] === opt.value;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    disabled={status === true || gameStatus !== "playing"}
                                                    onClick={() => setSelections((prev) => ({ ...prev, [key]: opt.value }))}
                                                    style={{
                                                        backgroundColor: picked ? activeStyle.accent : activeStyle.surfaceMuted,
                                                        color: picked ? activeStyle.btnText : activeStyle.text,
                                                        borderColor: picked ? activeStyle.accent : activeStyle.border,
                                                    }}
                                                    className="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60"
                                                >
                                                    {opt.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {gameStatus === "playing" ? (
                            <>
                                <button
                                    type="button"
                                    onClick={handleReveal}
                                    style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.text }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-bold cursor-pointer hover:opacity-85"
                                >
                                    <Eye className="h-4 w-4" />
                                    <span>{t.revealBtn}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCheck}
                                    style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold cursor-pointer hover:opacity-90"
                                >
                                    <Check className="h-4 w-4" />
                                    <span>{t.checkBtn}</span>
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowResultModal(true)}
                                style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                                className="sm:col-span-2 min-h-[46px] rounded-2xl px-4 text-sm font-bold cursor-pointer"
                            >
                                {t.viewResultBtn}
                            </button>
                        )}
                    </div>
                </section>
            )}

            {/* Help Modal */}
            <GameModal open={showHelp} onClose={() => setShowHelp(false)} title={t.helpTitle} closeLabel={t.btnClose}>
                <div className="flex flex-col gap-3 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{t.helpIntro}</p>
                    <ol className="list-decimal pl-5 flex flex-col gap-1.5 text-xs sm:text-sm">
                        {t.helpSteps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                        ))}
                    </ol>
                    <button
                        type="button"
                        onClick={() => setShowHelp(false)}
                        style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                        className="mt-2 min-h-[44px] w-full rounded-xl text-sm font-bold cursor-pointer"
                    >
                        {t.btnUnderstood}
                    </button>
                </div>
            </GameModal>

            {/* Stats Modal */}
            <GameModal open={showStats} onClose={() => setShowStats(false)} title={t.stats} closeLabel={t.btnClose}>
                <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <StatTile label={t.statsPlayed} value={stats.played} />
                        <StatTile label={t.statsWon} value={stats.won} tone="success" />
                        <StatTile label={t.statsWinRate} value={`${winRate}%`} tone="accent" />
                        <StatTile label={t.statsCurrentStreak} value={stats.currentStreak} />
                    </div>
                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: activeStyle.textMuted }}>
                            {t.statsDistribution}
                        </h3>
                        {stats.guessesDistribution.map((count, i) => (
                            <DistributionBar key={i} label={String(i + 1)} count={count} maxCount={maxDist} />
                        ))}
                    </div>
                    {stats.played === 0 && (
                        <p style={{ color: activeStyle.textMuted }} className="text-center text-xs font-semibold">{t.statsNoData}</p>
                    )}
                    <div className="flex justify-center">
                        <ResetConfirmButton
                            label={t.statsResetBtn}
                            confirmLabel={t.statsResetConfirm}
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
                subtitle={gameStatus === "won" ? t.winDesc(attempts) : t.loseDesc}
                closeLabel={t.btnClose}
            >
                <div className="flex flex-col items-center gap-4 text-center">
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">{t.solutionWas}</span>
                    <span className="font-mono text-5xl font-bold">{targetFono.fono}</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-1">
                        <button
                            type="button"
                            onClick={handleShare}
                            style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.text }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold cursor-pointer"
                        >
                            <Share2 className="h-4 w-4" />
                            <span>{t.share}</span>
                        </button>
                        <button
                            type="button"
                            onClick={startNewRound}
                            style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold cursor-pointer"
                        >
                            <span>{t.playAgain}</span>
                        </button>
                    </div>
                </div>
            </GameModal>
        </GameShell>
    );
}
