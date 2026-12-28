"use client";

import React, { useMemo } from "react";
import { Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { GameModal } from "@/components/game/GameModal";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { StatTile, DistributionBar, ResetConfirmButton } from "@/components/game/StatsWidgets";
import {
    ALL_IPA_ITEMS,
    getDisplaySymbol,
    type IPACategory,
} from "@/lib/games/data/ipa";
import {
    PLAYABLE_IPA_MODES,
    aggregateIPAStats,
    getItemsForScope,
    type IPAStats,
    type PlayableIPAMode,
} from "@/lib/games/ipa";
import { computeMasteryPercent } from "@/lib/games/adaptive";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";

export type StatsScope = "global" | PlayableIPAMode;

const ALL_CATEGORIES: IPACategory[] = [
    "pulmonic",
    "non_pulmonic",
    "vowel",
    "other",
    "diacritic",
    "suprasegmental",
    "tone",
];

interface IPAStatsModalProps {
    open: boolean;
    onClose: () => void;
    statsScope: StatsScope;
    onScopeChange: (scope: StatsScope) => void;
    stats: IPAStats;
    dict: IPALocaleDict;
    lang: GameLanguage;
    onResetScope: (scope: StatsScope) => void;
}

export function IPAStatsModal({
    open,
    onClose,
    statsScope,
    onScopeChange,
    stats,
    dict,
    lang,
    onResetScope,
}: IPAStatsModalProps) {
    const { activeStyle } = useGameConfig();

    const globalAgg = useMemo(() => aggregateIPAStats(stats.byMode), [stats.byMode]);
    const activeData = statsScope === "global" ? globalAgg : stats.byMode[statsScope];
    const totalMastery = useMemo(() => computeMasteryPercent(ALL_IPA_ITEMS, stats.weights), [stats.weights]);

    const accuracy = activeData.played > 0 ? Math.round((activeData.correct / activeData.played) * 100) : 0;
    const hardAccuracy =
        activeData.hardPlayed > 0 ? Math.round((activeData.hardCorrect / activeData.hardPlayed) * 100) : 0;
    const maxDist = Math.max(...activeData.classifierDistribution, 1);

    const avgClassifierAttempts = useMemo(() => {
        const src = statsScope === "classifier" ? stats.byMode.classifier : stats.byMode.classifier;
        if (src.played === 0) return "—";
        return (src.totalAttempts / src.played).toFixed(1);
    }, [stats.byMode.classifier, statsScope]);

    const weakItems = useMemo(() => {
        return Object.entries(stats.itemStats)
            .filter(([, perf]) => perf.attempts >= 1 && perf.correct < perf.attempts)
            .map(([id, perf]) => {
                const item = ALL_IPA_ITEMS.find((i) => i.id === id);
                if (!item) return null;
                const acc = Math.round((perf.correct / perf.attempts) * 100);
                return { item, acc, attempts: perf.attempts, wrong: perf.attempts - perf.correct };
            })
            .filter((x): x is NonNullable<typeof x> => Boolean(x))
            .sort((a, b) => a.acc - b.acc || b.wrong - a.wrong)
            .slice(0, 6);
    }, [stats.itemStats]);

    const tabOptions: { value: StatsScope; label: string }[] = [
        { value: "global", label: dict.ui.statsGlobal },
        { value: "classifier", label: dict.modes.classifier },
        { value: "quiz", label: dict.modes.quiz },
        { value: "builder", label: dict.modes.builder },
        { value: "diacritics", label: dict.modes.diacritics },
    ];

    const scopeLabel = statsScope === "global" ? dict.title : dict.modes[statsScope];

    return (
        <GameModal
            open={open}
            onClose={onClose}
            title={dict.ui.mastery}
            closeLabel={dict.ui.btnClose}
        >
            <div className="flex flex-col gap-5">
                {/* Per-mode / Global selector */}
                <SegmentedControl
                    options={tabOptions}
                    value={statsScope}
                    onChange={onScopeChange}
                    ariaLabel={dict.ui.mastery}
                    size="sm"
                    fullWidth
                />

                {/* Core stat tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <StatTile label={dict.ui.played} value={activeData.played} />
                    <StatTile label={dict.ui.accuracy} value={`${accuracy}%`} tone="success" />
                    <StatTile
                        label={statsScope === "global" ? dict.ui.statsBestActiveStreak : dict.ui.streak}
                        value={activeData.streak}
                        tone="accent"
                    />
                    <StatTile label={dict.ui.maxStreak} value={activeData.maxStreak} />
                </div>

                {/* Secondary breakdown row */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                    <div
                        className="flex flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-center"
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                    >
                        <span style={{ color: activeStyle.textMuted }} className="text-[11px] font-semibold leading-tight">
                            {dict.ui.statsCorrectIncorrect}
                        </span>
                        <span className="text-sm font-bold tabular-nums leading-tight">
                            <span style={{ color: activeStyle.successText }}>{activeData.correct}</span>
                            <span style={{ color: activeStyle.textMuted }}> / </span>
                            <span style={{ color: activeStyle.dangerText }}>{activeData.incorrect}</span>
                        </span>
                    </div>

                    <div
                        className="flex flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-center"
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                    >
                        <span
                            style={{ color: activeStyle.textMuted }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold leading-tight"
                        >
                            <Flame className="h-3 w-3 shrink-0" style={{ color: activeStyle.dangerText }} />
                            <span>{dict.ui.statsHardMode}</span>
                        </span>
                        <span className="text-sm font-bold tabular-nums leading-tight">
                            {activeData.hardPlayed > 0
                                ? `${hardAccuracy}% (${activeData.hardCorrect}/${activeData.hardPlayed})`
                                : "—"}
                        </span>
                    </div>

                    {statsScope === "classifier" || statsScope === "global" ? (
                        <div
                            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-center"
                            style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                        >
                            <span style={{ color: activeStyle.textMuted }} className="text-[11px] font-semibold leading-tight">
                                {dict.ui.statsAvgAttempts}
                            </span>
                            <span className="text-sm font-bold tabular-nums leading-tight">{avgClassifierAttempts}</span>
                        </div>
                    ) : (
                        <div
                            className="flex flex-col items-center justify-center gap-0.5 rounded-xl border px-2 py-2.5 text-center"
                            style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                        >
                            <span style={{ color: activeStyle.textMuted }} className="text-[11px] font-semibold leading-tight">
                                {dict.ui.mastery}
                            </span>
                            <span className="text-sm font-bold tabular-nums leading-tight">{totalMastery}%</span>
                        </div>
                    )}
                </div>

                {/* Global: side-by-side breakdown per mode */}
                {statsScope === "global" && (
                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-bold" style={{ color: activeStyle.textMuted }}>
                            {dict.ui.statsByMode}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {PLAYABLE_IPA_MODES.map((m) => {
                                const md = stats.byMode[m];
                                const acc = md.played > 0 ? Math.round((md.correct / md.played) * 100) : 0;
                                const hAcc = md.hardPlayed > 0 ? Math.round((md.hardCorrect / md.hardPlayed) * 100) : null;
                                return (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => onScopeChange(m)}
                                        style={{
                                            backgroundColor: activeStyle.card,
                                            borderColor: activeStyle.border,
                                            color: activeStyle.text,
                                        }}
                                        className="flex flex-col gap-1 rounded-2xl border p-3 text-left transition-colors cursor-pointer hover:opacity-85"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold">{dict.modes[m]}</span>
                                            <span
                                                className="text-xs font-bold tabular-nums"
                                                style={{ color: md.played > 0 ? activeStyle.accent : activeStyle.textMuted }}
                                            >
                                                {md.played > 0 ? `${acc}%` : "—"}
                                            </span>
                                        </div>
                                        <div
                                            className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-semibold tabular-nums"
                                            style={{ color: activeStyle.textMuted }}
                                        >
                                            <span>{dict.ui.played}: {md.played}</span>
                                            <span>{dict.ui.streak}: {md.streak}</span>
                                            <span>{dict.ui.maxStreak}: {md.maxStreak}</span>
                                            {hAcc !== null && (
                                                <span style={{ color: activeStyle.dangerText }}>
                                                    {dict.ui.hardMode}: {hAcc}%
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Classifier attempt distribution */}
                {(statsScope === "classifier" || (statsScope === "global" && stats.byMode.classifier.played > 0)) && (
                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-bold" style={{ color: activeStyle.textMuted }}>
                            {dict.ui.distribution}
                        </h3>
                        {stats.byMode.classifier.classifierDistribution.map((count, i) => (
                            <DistributionBar key={i} label={String(i + 1)} count={count} maxCount={maxDist} />
                        ))}
                    </div>
                )}

                {/* Per-section IPA 2020 mastery */}
                {statsScope === "global" && (
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-bold" style={{ color: activeStyle.textMuted }}>
                                {dict.ui.statsBySection} (165)
                            </h3>
                            <span className="text-xs font-bold tabular-nums">{totalMastery}%</span>
                        </div>
                        <div className="flex flex-col gap-2">
                            {ALL_CATEGORIES.map((cat) => {
                                const items = getItemsForScope(cat);
                                const pct = computeMasteryPercent(items, stats.weights);
                                return (
                                    <div key={cat} className="flex items-center gap-3 text-xs">
                                        <span className="w-36 shrink-0 font-semibold">
                                            {dict.categories[cat]}
                                        </span>
                                        <div
                                            className="flex-1 h-2.5 rounded-full overflow-hidden"
                                            style={{ backgroundColor: activeStyle.surfaceMuted }}
                                        >
                                            <div
                                                className="h-full rounded-full transition-all duration-300"
                                                style={{ width: `${pct}%`, backgroundColor: activeStyle.accent }}
                                            />
                                        </div>
                                        <span className="w-9 text-right font-bold tabular-nums">{pct}%</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Weakest symbols to review */}
                {statsScope === "global" && weakItems.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-bold" style={{ color: activeStyle.textMuted }}>
                            {dict.ui.statsWeakItems}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {weakItems.map(({ item, acc, attempts }) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-xs"
                                    style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="font-ipa text-lg font-medium shrink-0 w-7 text-center">
                                            {getDisplaySymbol(item)}
                                        </span>
                                        <span className="truncate font-semibold">
                                            {getIPAFullName(item, dict, lang)}
                                        </span>
                                    </div>
                                    <span
                                        className="shrink-0 font-bold tabular-nums"
                                        style={{ color: activeStyle.dangerText }}
                                    >
                                        {acc}% ({attempts})
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeData.played === 0 && (
                    <p style={{ color: activeStyle.textMuted }} className="text-center text-xs font-semibold">
                        {dict.ui.noData}
                    </p>
                )}

                <div className="flex items-center justify-center gap-2.5">
                    <ResetConfirmButton
                        label={`${dict.ui.resetStats} (${scopeLabel})`}
                        confirmLabel={
                            statsScope === "global"
                                ? dict.ui.resetConfirm
                                : dict.ui.statsResetModeConfirm(scopeLabel)
                        }
                        onConfirm={() => onResetScope(statsScope)}
                    />
                </div>
            </div>
        </GameModal>
    );
}
