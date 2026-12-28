"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
    Layers,
    Sparkles,
    Crosshair,
    Sliders,
    Table2,
    Search,
    X,
    Share2,
    Brackets,
    BarChart2,
    Keyboard,
    Repeat,
    Timer,
    BookOpen,
} from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { GameShell, GameMenuItem } from "@/components/game/GameShell";
import { GameModal } from "@/components/game/GameModal";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { ToastState } from "@/components/game/Toast";
import { runConfetti } from "@/lib/confetti";
import { copyToClipboard } from "@/lib/clipboard";
import {
    ALL_IPA_ITEMS,
    getDisplaySymbol,
    type IPACategory,
    type IPAItem,
} from "@/lib/games/data/ipa";
import {
    MAX_CLASSIFIER_ATTEMPTS,
    aggregateIPAStats,
    createDefaultIPAStats,
    migrateIPAStats,
    recordIPAModeResult,
    resetIPAStatsScope,
    type ClassifierCategory,
    type IPAStats,
    type PlayableIPAMode,
    type QuizScope,
} from "@/lib/games/ipa";
import { computeMasteryPercent, updateWeight } from "@/lib/games/adaptive";
import { CLOUD_HYDRATED_EVENT, notifyProgressUpdated } from "@/lib/games/cloud-sync";
import {
    countDueItems,
    createSRSCard,
    reviewSRSCard,
    sanitizeSRSMap,
    type SRSMap,
    type SRSQuality,
} from "@/lib/games/ipa-srs";
import { getDailyDateKey, type DailyChallengeRecord } from "@/lib/games/ipa-exam";
import { IPA_I18N, getIPAFullName } from "@/lib/games/ipa-i18n";
import { IPA_TOOLS_I18N } from "@/lib/games/ipa-tools-i18n";
import { IPAClassifierMode } from "@/components/ipa/IPAClassifierMode";
import { IPAQuizMode } from "@/components/ipa/IPAQuizMode";
import { IPABuilderMode } from "@/components/ipa/IPABuilderMode";
import { IPADiacriticsMode } from "@/components/ipa/IPADiacriticsMode";
import { IPAChartPulmonic } from "@/components/ipa/IPAChartPulmonic";
import { IPAVowelTrapezoid } from "@/components/ipa/IPAVowelTrapezoid";
import { IPAChartNonPulmonic } from "@/components/ipa/IPAChartNonPulmonic";
import { IPAChartMarks } from "@/components/ipa/IPAChartMarks";
import { IPASymbolModal } from "@/components/ipa/IPASymbolModal";
import { IPAStatsModal, type StatsScope } from "@/components/ipa/IPAStatsModal";
import { IPAKeyboardView } from "@/components/ipa/IPAKeyboardView";
import { IPAReviewMode } from "@/components/ipa/IPAReviewMode";
import { IPAExamMode } from "@/components/ipa/IPAExamMode";
import { IPATranscriptionPlaceholder } from "@/components/ipa/IPATranscriptionPlaceholder";

type CoreMode = "classifier" | "quiz" | "builder" | "diacritics" | "chart";
type ActiveMode = CoreMode | "review" | "exam" | "keyboard" | "transcription";

const STORAGE_KEY = "practicas-afi-stats-v1";
const BRACKETS_KEY = "practicas-afi-brackets";
const HARD_MODES_KEY = "practicas-afi-hard-v1";
const SRS_KEY = "practicas-afi-srs-v1";
const DAILY_KEY = "practicas-afi-daily-v1";

const DEFAULT_HARD_MODES: Record<PlayableIPAMode, boolean> = {
    classifier: false,
    quiz: false,
    builder: false,
    diacritics: false,
};

export default function PracticasAFIClient() {
    const { activeStyle, setActiveGameName } = useGameConfig();
    const { gameLang } = useLanguage();
    const dict = IPA_I18N[gameLang] || IPA_I18N.es;
    const toolsDict = IPA_TOOLS_I18N[gameLang] || IPA_TOOLS_I18N.es;

    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState<ActiveMode>("classifier");
    const [stats, setStats] = useState<IPAStats>(createDefaultIPAStats);
    const [srs, setSrs] = useState<SRSMap>({});
    const [dailyRecords, setDailyRecords] = useState<Record<string, DailyChallengeRecord>>({});
    const [hardModes, setHardModes] = useState<Record<PlayableIPAMode, boolean>>(DEFAULT_HARD_MODES);
    const [showBrackets, setShowBrackets] = useState(true);
    const [resetSignal, setResetSignal] = useState(0);

    // Quick-jump scopes when user clicks "Practice this section" in Chart Explorer
    const [classifierInitialScopes, setClassifierInitialScopes] = useState<ClassifierCategory[]>(["pulmonic"]);
    const [quizInitialScope, setQuizInitialScope] = useState<QuizScope>("all");

    // Explorer search & inspection
    const [chartSearch, setChartSearch] = useState("");
    const [inspectedItem, setInspectedItem] = useState<IPAItem | null>(null);

    // Modals & notifications
    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [statsScope, setStatsScope] = useState<StatsScope>("global");
    const [roundModal, setRoundModal] = useState<{
        won: boolean;
        attempts: number;
        maxAttempts: number;
        target: IPAItem;
        hard: boolean;
    } | null>(null);
    const [toast, setToast] = useState<ToastState | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stopConfettiRef = useRef<(() => void) | null>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const showToast = useCallback((message: string, tone: ToastState["tone"] = "default") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, tone });
        toastTimerRef.current = setTimeout(() => setToast(null), 2400);
    }, []);

    useEffect(() => {
        setActiveGameName(dict.title);
        return () => setActiveGameName(null);
    }, [setActiveGameName, dict.title]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as unknown;
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setStats(migrateIPAStats(parsed));
            }
            if (localStorage.getItem(BRACKETS_KEY) === "false") {
                setShowBrackets(false);
            }
            const rawHard = localStorage.getItem(HARD_MODES_KEY);
            if (rawHard) {
                const parsedHard = JSON.parse(rawHard) as Partial<Record<PlayableIPAMode, boolean>>;
                setHardModes({
                    classifier: Boolean(parsedHard.classifier),
                    quiz: Boolean(parsedHard.quiz),
                    builder: Boolean(parsedHard.builder),
                    diacritics: Boolean(parsedHard.diacritics),
                });
            }
            const rawSrs = localStorage.getItem(SRS_KEY);
            if (rawSrs) {
                setSrs(sanitizeSRSMap(JSON.parse(rawSrs) as unknown));
            }
            const rawDaily = localStorage.getItem(DAILY_KEY);
            if (rawDaily) {
                const parsedDaily = JSON.parse(rawDaily) as Record<string, DailyChallengeRecord>;
                if (parsedDaily && typeof parsedDaily === "object") {
                    setDailyRecords(parsedDaily);
                }
            }
        } catch {
            // ignore corrupted storage
        }
        setMounted(true);

        const handleCloudHydrated = () => {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) setStats(migrateIPAStats(JSON.parse(raw)));
                const rawSrs = localStorage.getItem(SRS_KEY);
                if (rawSrs) setSrs(sanitizeSRSMap(JSON.parse(rawSrs)));
                const rawDaily = localStorage.getItem(DAILY_KEY);
                if (rawDaily) setDailyRecords(JSON.parse(rawDaily));
            } catch {
                // ignore corrupted storage
            }
        };
        window.addEventListener(CLOUD_HYDRATED_EVENT, handleCloudHydrated);

        return () => {
            window.removeEventListener(CLOUD_HYDRATED_EVENT, handleCloudHydrated);
            stopConfettiRef.current?.();
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    const persistStats = useCallback((next: IPAStats) => {
        setStats(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            notifyProgressUpdated("cazafonos");
        } catch {
            // ignore quota errors
        }
    }, []);

    const toggleHardMode = useCallback((targetMode: PlayableIPAMode) => {
        setHardModes((prev) => {
            const next = { ...prev, [targetMode]: !prev[targetMode] };
            try {
                localStorage.setItem(HARD_MODES_KEY, JSON.stringify(next));
            } catch {
                // ignore
            }
            return next;
        });
        if (targetMode !== "builder") {
            setResetSignal((n) => n + 1);
        }
    }, []);

    const handleRateSRSCard = useCallback((itemId: string, quality: SRSQuality) => {
        setSrs((prev) => {
            const next = { ...prev, [itemId]: reviewSRSCard(prev[itemId], quality) };
            try {
                localStorage.setItem(SRS_KEY, JSON.stringify(next));
                notifyProgressUpdated("cazafonos");
            } catch {
                // ignore
            }
            return next;
        });
    }, []);

    const handleCompleteDaily = useCallback((record: DailyChallengeRecord) => {
        setDailyRecords((prev) => {
            const next = { ...prev, [record.dateKey]: record };
            try {
                localStorage.setItem(DAILY_KEY, JSON.stringify(next));
                notifyProgressUpdated("cazafonos");
            } catch {
                // ignore
            }
            return next;
        });
    }, []);

    const handleQueueMissedForReview = useCallback((itemIds: string[]) => {
        const now = Date.now();
        setSrs((prev) => {
            const next = { ...prev };
            for (const id of itemIds) {
                next[id] = { ...(prev[id] ?? createSRSCard(now)), dueAt: now, lastReviewedAt: now };
            }
            try {
                localStorage.setItem(SRS_KEY, JSON.stringify(next));
                notifyProgressUpdated("cazafonos");
            } catch {
                // ignore
            }
            return next;
        });
        showToast(toolsDict.reviewTitle, "success");
    }, [showToast, toolsDict.reviewTitle]);

    const handleRecordModeAnswer = useCallback(
        (targetMode: PlayableIPAMode, itemId: string, correct: boolean, hard: boolean, attempts = 1) => {
            setStats((prev) => {
                const next = recordIPAModeResult(prev, targetMode, itemId, correct, {
                    hard,
                    attempts,
                    weightUpdater: updateWeight,
                });
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
                } catch {
                    // ignore
                }
                const nextStreak = next.byMode[targetMode].streak;
                if (correct && (targetMode === "classifier" || (nextStreak > 0 && nextStreak % 10 === 0))) {
                    stopConfettiRef.current = runConfetti(canvasRef.current);
                }
                return next;
            });
            setSrs((prev) => {
                const next = {
                    ...prev,
                    [itemId]: reviewSRSCard(prev[itemId], correct ? "good" : "again"),
                };
                try {
                    localStorage.setItem(SRS_KEY, JSON.stringify(next));
                    notifyProgressUpdated("cazafonos");
                } catch {
                    // ignore
                }
                return next;
            });
        },
        []
    );

    const handleCopySymbol = async (symbol: string) => {
        const ok = await copyToClipboard(symbol);
        showToast(ok ? dict.ui.copied : dict.ui.copyFail, ok ? "success" : "danger");
    };

    const handleShareStats = async () => {
        const agg = aggregateIPAStats(stats.byMode);
        const acc = agg.played > 0 ? Math.round((agg.correct / agg.played) * 100) : 0;
        const mastery = computeMasteryPercent(ALL_IPA_ITEMS, stats.weights);
        const text = `${dict.title}\n${dict.ui.played}: ${agg.played} · ${dict.ui.accuracy}: ${acc}%\n${dict.ui.maxStreak}: ${agg.maxStreak} · ${dict.ui.mastery}: ${mastery}%`;
        const ok = await copyToClipboard(text);
        showToast(ok ? dict.ui.copied : dict.ui.copyFail, ok ? "success" : "danger");
    };

    const handleResetStatsScope = (scope: StatsScope) => {
        persistStats(resetIPAStatsScope(stats, scope));
        showToast(dict.ui.resetStats, "default");
    };

    const handleOpenStats = () => {
        const isPlayable =
            mode === "classifier" || mode === "quiz" || mode === "builder" || mode === "diacritics";
        setStatsScope(isPlayable ? mode : "global");
        setShowStats(true);
    };

    const handlePracticeFromChart = (cat: IPACategory) => {
        if (cat === "diacritic" || cat === "suprasegmental" || cat === "tone") {
            setMode("diacritics");
            setResetSignal((n) => n + 1);
            return;
        }
        if (cat === "pulmonic" || cat === "non_pulmonic" || cat === "vowel" || cat === "other") {
            setQuizInitialScope(cat);
            setClassifierInitialScopes([cat]);
            setMode("quiz");
            setResetSignal((n) => n + 1);
            return;
        }
        setQuizInitialScope("all");
        setMode("quiz");
        setResetSignal((n) => n + 1);
    };

    const toggleBrackets = () => {
        setShowBrackets((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(BRACKETS_KEY, String(next));
            } catch {
                // ignore
            }
            return next;
        });
    };

    const matchedChartIds = useMemo(() => {
        const q = chartSearch.trim().toLowerCase();
        if (!q) return undefined;
        const set = new Set<string>();
        for (const item of ALL_IPA_ITEMS) {
            const sym = getDisplaySymbol(item).toLowerCase();
            const name = getIPAFullName(item, dict, gameLang).toLowerCase();
            const cp = item.codePoints.toLowerCase();
            const catName = dict.categories[item.category].toLowerCase();
            const ex =
                item.category === "diacritic" || item.category === "suprasegmental"
                    ? item.example.toLowerCase()
                    : "";
            if (sym.includes(q) || name.includes(q) || cp.includes(q) || catName.includes(q) || ex.includes(q)) {
                set.add(item.id);
            }
        }
        return set;
    }, [chartSearch, dict, gameLang]);

    const totalMastery = useMemo(() => computeMasteryPercent(ALL_IPA_ITEMS, stats.weights), [stats.weights]);
    const globalAgg = useMemo(() => aggregateIPAStats(stats.byMode), [stats.byMode]);
    const isCorePlayable =
        mode === "classifier" || mode === "quiz" || mode === "builder" || mode === "diacritics";
    const hudStats = isCorePlayable ? stats.byMode[mode] : globalAgg;
    const hudAccuracy = hudStats.played > 0 ? Math.round((hudStats.correct / hudStats.played) * 100) : 0;
    const dueCount = useMemo(() => countDueItems(ALL_IPA_ITEMS, srs), [srs]);
    const todayCompleted = Boolean(dailyRecords[getDailyDateKey()]);

    const modeOptions: { value: CoreMode; label: string; icon: React.ReactNode }[] = [
        { value: "classifier", label: dict.modes.classifier, icon: <Layers className="h-3.5 w-3.5" /> },
        { value: "quiz", label: dict.modes.quiz, icon: <Sparkles className="h-3.5 w-3.5" /> },
        { value: "builder", label: dict.modes.builder, icon: <Crosshair className="h-3.5 w-3.5" /> },
        { value: "diacritics", label: dict.modes.diacritics, icon: <Sliders className="h-3.5 w-3.5" /> },
        { value: "chart", label: dict.modes.chart, icon: <Table2 className="h-3.5 w-3.5" /> },
    ];

    const isCoreMode = isCorePlayable || mode === "chart";
    const coreTabValue: CoreMode | null = isCoreMode ? mode : null;

    const menuItems: GameMenuItem[] = [
        {
            id: "brackets",
            label: dict.ui.bracketsToggle,
            icon: <Brackets className="h-4 w-4" />,
            checked: showBrackets,
            keepOpen: true,
            onClick: toggleBrackets,
        },
        {
            id: "share",
            label: dict.ui.share,
            icon: <Share2 className="h-4 w-4" />,
            dividerBefore: true,
            onClick: handleShareStats,
        },
    ];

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

    return (
        <GameShell
            title={dict.title}
            subtitle={dict.subtitle}
            maxWidthClass="max-w-5xl"
            onHelp={() => setShowHelp(true)}
            onStats={handleOpenStats}
            onReset={!isCorePlayable ? undefined : () => setResetSignal((n) => n + 1)}
            helpLabel={dict.ui.helpTitle}
            statsLabel={dict.ui.mastery}
            resetLabel={dict.ui.playAgain}
            menuItems={menuItems}
            confettiRef={canvasRef}
            toast={toast}
            controls={
                <div className="flex flex-col gap-2.5 w-full">
                    <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center justify-between gap-2.5 w-full">
                        <SegmentedControl
                            options={modeOptions}
                            value={coreTabValue}
                            onChange={(next) => setMode(next)}
                            ariaLabel={dict.title}
                            size="sm"
                        />
                        <button
                            type="button"
                            onClick={handleOpenStats}
                            aria-label={dict.ui.mastery}
                            className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold tabular-nums shrink-0 cursor-pointer transition-colors hover:opacity-85 active:scale-[0.99]"
                            style={{
                                color: activeStyle.textMuted,
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                            }}
                        >
                            <BarChart2 className="h-3.5 w-3.5 shrink-0" style={{ color: activeStyle.accent }} />
                            <span>
                                {dict.ui.accuracy}: <strong style={{ color: activeStyle.text }}>{hudAccuracy}%</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                                {!isCorePlayable ? dict.ui.maxStreak : dict.ui.streak}:{" "}
                                <strong style={{ color: activeStyle.accent }}>
                                    {!isCorePlayable ? hudStats.maxStreak : hudStats.streak}
                                </strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                                {dict.ui.mastery}: <strong style={{ color: activeStyle.text }}>{totalMastery}%</strong>
                            </span>
                        </button>
                    </div>

                    {/* Secondary study tools strip */}
                    <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
                        {[
                            {
                                id: "review" as const,
                                label: dueCount > 0 ? `${toolsDict.reviewTitle} · ${dueCount}` : toolsDict.reviewTitle,
                                icon: <Repeat className="h-3.5 w-3.5 shrink-0" />,
                            },
                            {
                                id: "exam" as const,
                                label: todayCompleted ? `${toolsDict.examTitle} · ✓` : toolsDict.examTitle,
                                icon: <Timer className="h-3.5 w-3.5 shrink-0" />,
                            },
                            {
                                id: "keyboard" as const,
                                label: toolsDict.keyboardTitle,
                                icon: <Keyboard className="h-3.5 w-3.5 shrink-0" />,
                            },
                            {
                                id: "transcription" as const,
                                label: `${toolsDict.transcriptionTitle} · ${toolsDict.comingSoon}`,
                                icon: <BookOpen className="h-3.5 w-3.5 shrink-0" />,
                            },
                        ].map((tool) => {
                            const active = mode === tool.id;
                            return (
                                <button
                                    key={tool.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setMode(tool.id)}
                                    style={{
                                        backgroundColor: active ? activeStyle.accentSoft : activeStyle.card,
                                        borderColor: active ? activeStyle.accent : activeStyle.border,
                                        color: active ? activeStyle.accent : activeStyle.textMuted,
                                    }}
                                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors hover:opacity-85"
                                >
                                    {tool.icon}
                                    <span>{tool.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            }
        >
            {/* Mode Views */}
            {mode === "classifier" && (
                <IPAClassifierMode
                    key={`classifier-${resetSignal}-${classifierInitialScopes.join(",")}-${hardModes.classifier}`}
                    dict={dict}
                    lang={gameLang}
                    weights={stats.weights}
                    showBrackets={showBrackets}
                    hardMode={hardModes.classifier}
                    onToggleHardMode={() => toggleHardMode("classifier")}
                    onRecordRound={(id, won, attempts, hard) =>
                        handleRecordModeAnswer("classifier", id, won, hard, attempts)
                    }
                    onToast={showToast}
                    onRoundCompleteModal={(payload) => setRoundModal(payload)}
                    resetSignal={resetSignal}
                    initialScopes={classifierInitialScopes}
                />
            )}

            {mode === "quiz" && (
                <IPAQuizMode
                    key={`quiz-${resetSignal}-${quizInitialScope}-${hardModes.quiz}`}
                    dict={dict}
                    lang={gameLang}
                    weights={stats.weights}
                    showBrackets={showBrackets}
                    hardMode={hardModes.quiz}
                    onToggleHardMode={() => toggleHardMode("quiz")}
                    onRecordAnswer={(id, ok, hard) => handleRecordModeAnswer("quiz", id, ok, hard)}
                    initialScope={quizInitialScope}
                    resetSignal={resetSignal}
                />
            )}

            {mode === "builder" && (
                <IPABuilderMode
                    key={`builder-${resetSignal}`}
                    dict={dict}
                    lang={gameLang}
                    weights={stats.weights}
                    hardMode={hardModes.builder}
                    onToggleHardMode={() => toggleHardMode("builder")}
                    onRecordAnswer={(id, ok, hard) => handleRecordModeAnswer("builder", id, ok, hard)}
                    resetSignal={resetSignal}
                />
            )}

            {mode === "diacritics" && (
                <IPADiacriticsMode
                    key={`diacritics-${resetSignal}-${hardModes.diacritics}`}
                    dict={dict}
                    lang={gameLang}
                    weights={stats.weights}
                    hardMode={hardModes.diacritics}
                    onToggleHardMode={() => toggleHardMode("diacritics")}
                    onRecordAnswer={(id, ok, hard) => handleRecordModeAnswer("diacritics", id, ok, hard)}
                    resetSignal={resetSignal}
                />
            )}

            {mode === "review" && (
                <IPAReviewMode
                    dict={dict}
                    toolsDict={toolsDict}
                    lang={gameLang}
                    srs={srs}
                    itemStats={stats.itemStats}
                    showBrackets={showBrackets}
                    onRateCard={handleRateSRSCard}
                />
            )}

            {mode === "exam" && (
                <IPAExamMode
                    dict={dict}
                    toolsDict={toolsDict}
                    lang={gameLang}
                    showBrackets={showBrackets}
                    dailyRecords={dailyRecords}
                    onCompleteDaily={handleCompleteDaily}
                    onQueueMissedForReview={handleQueueMissedForReview}
                    onRecordQuizAnswer={(id, ok, hard) => handleRecordModeAnswer("quiz", id, ok, hard)}
                    onCopy={handleCopySymbol}
                />
            )}

            {mode === "keyboard" && (
                <IPAKeyboardView
                    dict={dict}
                    toolsDict={toolsDict}
                    lang={gameLang}
                    onCopy={handleCopySymbol}
                />
            )}

            {mode === "transcription" && (
                <IPATranscriptionPlaceholder toolsDict={toolsDict} />
            )}

            {mode === "chart" && (
                <div className="flex flex-col gap-6 w-full">
                    {/* Search bar across all 165 IPA 2020 items */}
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                            style={{ color: activeStyle.textMuted }}
                        />
                        <input
                            type="search"
                            value={chartSearch}
                            onChange={(e) => setChartSearch(e.target.value)}
                            placeholder={dict.ui.chartSearchPlaceholder}
                            aria-label={dict.ui.chartSearchPlaceholder}
                            style={{
                                backgroundColor: activeStyle.card,
                                color: activeStyle.text,
                                borderColor: activeStyle.border,
                            }}
                            className="w-full h-11 rounded-2xl border pl-10 pr-10 text-sm font-semibold"
                        />
                        {chartSearch && (
                            <button
                                type="button"
                                onClick={() => setChartSearch("")}
                                aria-label={dict.ui.clearSelection}
                                style={{ color: activeStyle.textMuted }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl cursor-pointer hover:opacity-80"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {matchedChartIds && matchedChartIds.size === 0 ? (
                        <div
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                color: activeStyle.textMuted,
                            }}
                            className="rounded-2xl border py-10 text-center text-sm font-semibold"
                        >
                            {dict.ui.noResults}
                        </div>
                    ) : (
                        <>
                            <IPAChartPulmonic
                                dict={dict}
                                onSelect={(item) => setInspectedItem(item)}
                                matchedIds={matchedChartIds}
                                showTooltips
                            />

                            <div className="flex flex-col gap-2.5">
                                <h3 className="text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
                                    {dict.ui.vowelsTitle} (28)
                                </h3>
                                <IPAVowelTrapezoid
                                    dict={dict}
                                    onSelect={(item) => setInspectedItem(item)}
                                    matchedIds={matchedChartIds}
                                    showTooltips
                                />
                            </div>

                            <IPAChartNonPulmonic
                                dict={dict}
                                onSelect={(item) => setInspectedItem(item)}
                                matchedIds={matchedChartIds}
                            />

                            <IPAChartMarks
                                dict={dict}
                                onSelect={(item) => setInspectedItem(item)}
                                matchedIds={matchedChartIds}
                            />
                        </>
                    )}
                </div>
            )}

            {/* Symbol Detail Modal */}
            <IPASymbolModal
                item={inspectedItem}
                dict={dict}
                lang={gameLang}
                weights={stats.weights}
                onClose={() => setInspectedItem(null)}
                onCopy={handleCopySymbol}
                onPracticeCategory={handlePracticeFromChart}
            />

            {/* Help Modal */}
            <GameModal
                open={showHelp}
                onClose={() => setShowHelp(false)}
                title={dict.ui.helpTitle}
                closeLabel={dict.ui.btnClose}
            >
                <div className="flex flex-col gap-3.5 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{dict.ui.helpIntro}</p>
                    <div className="flex flex-col divide-y rounded-2xl border" style={{ borderColor: activeStyle.border }}>
                        {dict.ui.helpItems.map((h) => (
                            <div
                                key={h.title}
                                className="flex flex-col gap-0.5 px-3.5 py-2.5"
                                style={{ borderColor: activeStyle.border }}
                            >
                                <span className="text-xs sm:text-sm font-bold">{h.title}</span>
                                <span style={{ color: activeStyle.textMuted }} className="text-xs leading-relaxed">
                                    {h.desc}
                                </span>
                            </div>
                        ))}
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowHelp(false)}
                        style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                        className="mt-1 min-h-[44px] w-full rounded-xl text-sm font-bold cursor-pointer"
                    >
                        {dict.ui.btnUnderstood}
                    </button>
                </div>
            </GameModal>

            {/* Advanced Per-mode & Global Stats Modal */}
            <IPAStatsModal
                open={showStats}
                onClose={() => setShowStats(false)}
                statsScope={statsScope}
                onScopeChange={setStatsScope}
                stats={stats}
                dict={dict}
                lang={gameLang}
                onResetScope={handleResetStatsScope}
            />

            {/* Classifier Round Result Modal */}
            <GameModal
                open={Boolean(roundModal)}
                onClose={() => setRoundModal(null)}
                title={roundModal?.won ? dict.ui.winTitle : dict.ui.loseTitle}
                subtitle={
                    roundModal
                        ? roundModal.won
                            ? dict.ui.winDesc(roundModal.attempts)
                            : dict.ui.loseDescCount(roundModal.maxAttempts ?? MAX_CLASSIFIER_ATTEMPTS)
                        : undefined
                }
                closeLabel={dict.ui.btnClose}
            >
                {roundModal && (
                    <div className="flex flex-col items-center gap-4 text-center">
                        <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                            {dict.ui.solutionWas}
                        </span>
                        <span className="font-ipa text-6xl font-medium">
                            {showBrackets
                                ? `[${getDisplaySymbol(roundModal.target)}]`
                                : getDisplaySymbol(roundModal.target)}
                        </span>
                        <span className="text-sm font-bold">
                            {getIPAFullName(roundModal.target, dict, gameLang)}
                        </span>
                        <span style={{ color: activeStyle.textMuted }} className="text-xs tabular-nums">
                            {roundModal.target.codePoints}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-1">
                            <button
                                type="button"
                                onClick={() => handleCopySymbol(getDisplaySymbol(roundModal.target))}
                                style={{
                                    backgroundColor: activeStyle.surfaceMuted,
                                    borderColor: activeStyle.border,
                                    color: activeStyle.text,
                                }}
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold cursor-pointer"
                            >
                                <span>{dict.ui.copySymbol}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setRoundModal(null);
                                    setResetSignal((n) => n + 1);
                                }}
                                style={{
                                    backgroundColor: activeStyle.accent,
                                    color: activeStyle.btnText,
                                }}
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold cursor-pointer"
                            >
                                <span>{dict.ui.playAgain}</span>
                            </button>
                        </div>
                    </div>
                )}
            </GameModal>
        </GameShell>
    );
}
