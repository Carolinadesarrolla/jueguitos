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
    Check,
    ChevronDown,
    ChevronUp,
    GraduationCap,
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
import {
    CAZAFONOS_GROUP_LABELS,
    CAZAFONOS_NAV_GROUPS,
    CAZAFONOS_NAV_UI,
    findCazafonosGroup,
    isCazafonosPlayableMode,
    type CazafonosMode,
    type CazafonosNavGroupId,
} from "@/lib/games/cazafonos-nav";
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
import { IPATranscriptionMode } from "@/components/ipa/IPATranscriptionMode";
import { IPALearningMode } from "@/components/ipa/IPALearningMode";

type ActiveMode = CazafonosMode;

const STORAGE_KEY = "practicas-afi-stats-v1";
const BRACKETS_KEY = "practicas-afi-brackets";
const HARD_MODES_KEY = "practicas-afi-hard-v1";
const SRS_KEY = "practicas-afi-srs-v1";
const DAILY_KEY = "practicas-afi-daily-v1";
const NAV_COLLAPSED_KEY = "practicas-afi-nav-collapsed";

const DEFAULT_HARD_MODES: Record<PlayableIPAMode, boolean> = {
    classifier: false,
    quiz: false,
    builder: false,
    diacritics: false,
};

export default function PracticasAFIClient() {
    const { activeStyle, themeStyle, setActiveGameName } = useGameConfig();
    const { gameLang } = useLanguage();
    const dict = IPA_I18N[gameLang] || IPA_I18N.es;
    const toolsDict = IPA_TOOLS_I18N[gameLang] || IPA_TOOLS_I18N.es;
    const groupLabels = CAZAFONOS_GROUP_LABELS[gameLang] || CAZAFONOS_GROUP_LABELS.es;
    const navUi = CAZAFONOS_NAV_UI[gameLang] || CAZAFONOS_NAV_UI.es;
    const isM3 = themeStyle === "material3";

    const [mounted, setMounted] = useState(false);
    const [mode, setMode] = useState<ActiveMode>("classifier");
    const [navCollapsed, setNavCollapsed] = useState(false);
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
            if (localStorage.getItem(NAV_COLLAPSED_KEY) === "true") {
                setNavCollapsed(true);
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
        setStatsScope(isCazafonosPlayableMode(mode) ? mode : "global");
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

    const toggleNavCollapsed = () => {
        setNavCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(NAV_COLLAPSED_KEY, String(next));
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
    const isCorePlayable = isCazafonosPlayableMode(mode);
    const hudStats = isCorePlayable ? stats.byMode[mode] : globalAgg;
    const hudAccuracy = hudStats.played > 0 ? Math.round((hudStats.correct / hudStats.played) * 100) : 0;
    const dueCount = useMemo(() => countDueItems(ALL_IPA_ITEMS, srs), [srs]);
    const todayCompleted = Boolean(dailyRecords[getDailyDateKey()]);
    const activeGroupId = findCazafonosGroup(mode);

    const getModeMeta = (id: ActiveMode): { label: string; icon: React.ReactNode; meta?: string } => {
        switch (id) {
            case "classifier":
                return { label: dict.modes.classifier, icon: <Layers className="h-4 w-4 shrink-0" /> };
            case "quiz":
                return { label: dict.modes.quiz, icon: <Sparkles className="h-4 w-4 shrink-0" /> };
            case "builder":
                return { label: dict.modes.builder, icon: <Crosshair className="h-4 w-4 shrink-0" /> };
            case "diacritics":
                return { label: dict.modes.diacritics, icon: <Sliders className="h-4 w-4 shrink-0" /> };
            case "review":
                return {
                    label: toolsDict.reviewTitle,
                    icon: <Repeat className="h-4 w-4 shrink-0" />,
                    meta: dueCount > 0 ? String(dueCount) : undefined,
                };
            case "exam":
                return {
                    label: toolsDict.examTitle,
                    icon: <Timer className="h-4 w-4 shrink-0" />,
                    meta: todayCompleted ? "✓" : undefined,
                };
            case "chart":
                return { label: dict.modes.chart, icon: <Table2 className="h-4 w-4 shrink-0" /> };
            case "keyboard":
                return { label: toolsDict.keyboardTitle, icon: <Keyboard className="h-4 w-4 shrink-0" /> };
            case "learning":
                return {
                    label: toolsDict.learningTitle,
                    icon: <GraduationCap className="h-4 w-4 shrink-0" />,
                };
            case "transcription":
                return {
                    label: toolsDict.transcriptionTitle,
                    icon: <BookOpen className="h-4 w-4 shrink-0" />,
                };
        }
    };

    const handleSelectGroup = (groupId: CazafonosNavGroupId) => {
        const group = CAZAFONOS_NAV_GROUPS.find((g) => g.id === groupId);
        if (group && group.items.length > 0 && findCazafonosGroup(mode) !== groupId) {
            setMode(group.items[0].id);
        }
    };

    const activeGroup = CAZAFONOS_NAV_GROUPS.find((g) => g.id === activeGroupId) || CAZAFONOS_NAV_GROUPS[0];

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

    const activeModeMeta = getModeMeta(mode);
    const collapseLabel = navCollapsed ? "Mostrar modos" : "Ocultar modos";

    return (
        <GameShell
            title={dict.title}
            subtitle={dict.subtitle}
            maxWidthClass="max-w-7xl"
            onHelp={() => setShowHelp(true)}
            onStats={handleOpenStats}
            onReset={!isCorePlayable ? undefined : () => setResetSignal((n) => n + 1)}
            helpLabel={dict.ui.helpTitle}
            statsLabel={dict.ui.mastery}
            resetLabel={dict.ui.playAgain}
            menuItems={menuItems}
            confettiRef={canvasRef}
            toast={toast}
        >
            {/* Collapsible Grouped Horizontal Material 3 Navigation Bar */}
            <nav
                aria-label={navUi.modesLabel}
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col rounded-3xl border overflow-hidden w-full"
            >
                {/* Compact Always-Visible Summary & Collapse Strip */}
                <div className="flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-5 py-2.5 min-h-[52px]">
                    <div className="flex items-center gap-2 min-w-0">
                        <span
                            style={{ color: activeStyle.accent }}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        >
                            {activeModeMeta.icon}
                        </span>
                        <div className="flex items-baseline gap-1.5 min-w-0 text-sm">
                            <span
                                style={{ color: activeStyle.textMuted }}
                                className="hidden sm:inline font-medium whitespace-nowrap"
                            >
                                {groupLabels[activeGroupId]}
                            </span>
                            <span
                                style={{ color: activeStyle.textMuted }}
                                className="hidden sm:inline"
                                aria-hidden="true"
                            >
                                ·
                            </span>
                            <span className="font-bold truncate">{activeModeMeta.label}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-auto">
                        <button
                            type="button"
                            onClick={handleOpenStats}
                            style={{ color: activeStyle.textMuted }}
                            className="hidden md:inline-flex items-center gap-2 text-xs font-medium tabular-nums cursor-pointer transition-opacity hover:opacity-80 whitespace-nowrap"
                        >
                            <BarChart2 className="h-3.5 w-3.5 shrink-0" style={{ color: activeStyle.accent }} />
                            <span>
                                {dict.ui.mastery}:{" "}
                                <strong style={{ color: activeStyle.text }}>{totalMastery}%</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                                {dict.ui.accuracy}:{" "}
                                <strong style={{ color: activeStyle.text }}>{hudAccuracy}%</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                                {!isCorePlayable ? dict.ui.maxStreak : dict.ui.streak}:{" "}
                                <strong style={{ color: activeStyle.accent }}>
                                    {!isCorePlayable ? hudStats.maxStreak : hudStats.streak}
                                </strong>
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={toggleNavCollapsed}
                            aria-expanded={!navCollapsed}
                            aria-controls="cazafonos-mode-nav"
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-full border px-2.5 sm:px-3.5 text-xs font-semibold cursor-pointer transition-colors hover:opacity-85 whitespace-nowrap shrink-0"
                        >
                            <span>{collapseLabel}</span>
                            {navCollapsed ? (
                                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                                <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Collapsible Mode Matrix (Desktop) & 2-Level Tabs (Mobile/Tablet) */}
                {!navCollapsed && (
                    <div
                        id="cazafonos-mode-nav"
                        style={{
                            borderColor: activeStyle.border,
                            backgroundColor: activeStyle.surfaceLow,
                        }}
                        className="border-t px-4 sm:px-5 py-3.5"
                    >
                        {/* Mobile & Tablet (< lg): Group Tabs + Scrollable Mode Buttons */}
                        <div className="flex flex-col gap-3 lg:hidden w-full">
                            <SegmentedControl<CazafonosNavGroupId>
                                variant="tabs"
                                fullWidth
                                size="sm"
                                ariaLabel={navUi.modesLabel}
                                value={activeGroupId}
                                onChange={handleSelectGroup}
                                options={CAZAFONOS_NAV_GROUPS.map((g) => ({
                                    value: g.id,
                                    label: groupLabels[g.id],
                                }))}
                            />

                            <div
                                role="tablist"
                                aria-label={groupLabels[activeGroupId]}
                                className="flex flex-wrap items-center gap-2"
                            >
                                {activeGroup.items.map((item) => {
                                    const info = getModeMeta(item.id);
                                    const active = mode === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() => setMode(item.id)}
                                            style={{
                                                backgroundColor: active ? activeStyle.accentSoft : activeStyle.card,
                                                borderColor: active ? (isM3 ? "transparent" : activeStyle.accent) : activeStyle.border,
                                                color: active ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                            }}
                                            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90"
                                        >
                                            {info.icon}
                                            <span>{info.label}</span>
                                            {info.meta && (
                                                <span className="opacity-75 tabular-nums">· {info.meta}</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Desktop (lg+): Horizontal 3-Group M3 Navigation Shelf */}
                        <div
                            className="hidden lg:grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.4fr)] lg:divide-x items-start"
                            style={{ borderColor: activeStyle.border }}
                        >
                            {CAZAFONOS_NAV_GROUPS.map((group, groupIdx) => (
                                <div
                                    key={group.id}
                                    style={{ borderColor: activeStyle.border }}
                                    className={`flex flex-col gap-2 min-w-0 ${
                                        groupIdx === 0
                                            ? "pr-5"
                                            : groupIdx === CAZAFONOS_NAV_GROUPS.length - 1
                                                ? "pl-5"
                                                : "px-5"
                                    }`}
                                >
                                    <span
                                        style={{ color: activeStyle.textMuted }}
                                        className="text-xs font-semibold px-1"
                                    >
                                        {groupLabels[group.id]}
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {group.items.map((item) => {
                                            const info = getModeMeta(item.id);
                                            const active = mode === item.id;
                                            return (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    aria-current={active ? "page" : undefined}
                                                    onClick={() => setMode(item.id)}
                                                    style={{
                                                        backgroundColor: active
                                                            ? activeStyle.accentSoft
                                                            : activeStyle.card,
                                                        borderColor: active
                                                            ? isM3
                                                                ? "transparent"
                                                                : activeStyle.accent
                                                            : activeStyle.border,
                                                        color: active
                                                            ? activeStyle.onAccentSoft
                                                            : activeStyle.text,
                                                    }}
                                                    className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs whitespace-nowrap cursor-pointer transition-colors hover:opacity-85 ${
                                                        active ? "font-bold" : "font-medium"
                                                    }`}
                                                >
                                                    <span
                                                        style={{
                                                            color: active
                                                                ? activeStyle.onAccentSoft
                                                                : activeStyle.textMuted,
                                                        }}
                                                        className="shrink-0"
                                                    >
                                                        {info.icon}
                                                    </span>
                                                    <span>{info.label}</span>
                                                    {info.meta && (
                                                        <span
                                                            style={{
                                                                color: active
                                                                    ? activeStyle.onAccentSoft
                                                                    : activeStyle.textMuted,
                                                            }}
                                                            className="text-[11px] font-semibold tabular-nums opacity-85"
                                                        >
                                                            {info.meta === "✓" ? (
                                                                <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                                                            ) : (
                                                                `· ${info.meta}`
                                                            )}
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </nav>

            {/* Full-Width Active Mode Content Stage */}
            <div className="flex flex-col gap-5 w-full min-w-0">
                {/* Compact Mobile Progress Strip */}
                <button
                    type="button"
                    onClick={handleOpenStats}
                    style={{
                        color: activeStyle.textMuted,
                        backgroundColor: activeStyle.surfaceMuted,
                    }}
                    className="flex md:hidden items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-medium tabular-nums cursor-pointer"
                >
                    <span className="inline-flex items-center gap-1.5">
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
                    </span>
                    <span>
                        {dict.ui.mastery}: <strong style={{ color: activeStyle.text }}>{totalMastery}%</strong>
                    </span>
                </button>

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

                    {mode === "learning" && (
                        <IPALearningMode
                            onOpenTranscription={() => setMode("transcription")}
                            onCopy={handleCopySymbol}
                        />
                    )}

                    {mode === "transcription" && (
                        <IPATranscriptionMode
                            toolsDict={toolsDict}
                            onOpenLearning={() => setMode("learning")}
                            onCopy={handleCopySymbol}
                        />
                    )}

                    {mode === "chart" && (
                        <div className="flex flex-col gap-6 w-full">
                            <div className="relative">
                                <Search
                                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
                                    style={{ color: activeStyle.textMuted }}
                                />
                                <input
                                    type="search"
                                    value={chartSearch}
                                    onChange={(e) => setChartSearch(e.target.value)}
                                    placeholder={dict.ui.chartSearchPlaceholder}
                                    aria-label={dict.ui.chartSearchPlaceholder}
                                    style={{
                                        backgroundColor: isM3 ? activeStyle.card : activeStyle.card,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                        boxShadow: activeStyle.elevationCard,
                                    }}
                                    className="w-full h-12 rounded-full border pl-11 pr-11 text-sm font-medium"
                                />
                                {chartSearch && (
                                    <button
                                        type="button"
                                        onClick={() => setChartSearch("")}
                                        aria-label={dict.ui.clearSelection}
                                        style={{ color: activeStyle.textMuted }}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full cursor-pointer hover:opacity-80"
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
                                        boxShadow: activeStyle.elevationCard,
                                    }}
                                    className="rounded-3xl border py-12 text-center text-sm font-medium"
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
                                        <h3 className="font-display text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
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
            </div>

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
                <div className="flex flex-col gap-4 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{dict.ui.helpIntro}</p>
                    <div
                        className="flex flex-col divide-y rounded-2xl border overflow-hidden"
                        style={{ borderColor: activeStyle.border }}
                    >
                        {dict.ui.helpItems.map((h) => (
                            <div
                                key={h.title}
                                className="flex flex-col gap-0.5 px-4 py-3"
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
                        className="mt-1 min-h-[44px] w-full rounded-full text-sm font-semibold cursor-pointer"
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
                        <span style={{ color: activeStyle.textMuted }} className="text-xs font-medium">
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
                                    borderColor: isM3 ? "transparent" : activeStyle.border,
                                    color: activeStyle.text,
                                }}
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold cursor-pointer"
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
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold cursor-pointer"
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
