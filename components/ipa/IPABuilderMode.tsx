"use client";

import React, { useState, useCallback } from "react";
import { ChevronRight, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import {
    NON_PULMONIC_CONSONANTS,
    PULMONIC_CONSONANTS,
    VOWELS,
    type IPAItem,
} from "@/lib/games/data/ipa";
import { pickWeightedItem } from "@/lib/games/adaptive";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import { IPAChartPulmonic } from "./IPAChartPulmonic";
import { IPAVowelTrapezoid } from "./IPAVowelTrapezoid";
import { IPAChartNonPulmonic } from "./IPAChartNonPulmonic";

type BuilderScope = "pulmonic" | "vowel" | "non_pulmonic";

interface IPABuilderModeProps {
    dict: IPALocaleDict;
    lang: GameLanguage;
    weights: Record<string, number>;
    hardMode: boolean;
    onToggleHardMode: () => void;
    onRecordAnswer: (itemId: string, correct: boolean, hard: boolean) => void;
    resetSignal: number;
}

export function IPABuilderMode({
    dict,
    lang,
    weights,
    hardMode,
    onToggleHardMode,
    onRecordAnswer,
}: IPABuilderModeProps) {
    const { activeStyle } = useGameConfig();

    const poolFor = (s: BuilderScope): IPAItem[] => {
        if (s === "pulmonic") return PULMONIC_CONSONANTS;
        if (s === "vowel") return VOWELS;
        return NON_PULMONIC_CONSONANTS;
    };

    const [scope, setScope] = useState<BuilderScope>("pulmonic");
    const [target, setTarget] = useState<IPAItem | null>(() =>
        pickWeightedItem(PULMONIC_CONSONANTS, weights)
    );
    const [pickedId, setPickedId] = useState<string | null>(null);
    const [answered, setAnswered] = useState(false);

    const nextRound = useCallback(
        (nextScope: BuilderScope = scope, excludeId?: string) => {
            const picked = pickWeightedItem(poolFor(nextScope), weights, excludeId);
            setTarget(picked);
            setPickedId(null);
            setAnswered(false);
        },
        [scope, weights]
    );

    const handleSelectOnChart = (item: IPAItem) => {
        if (answered || !target) return;
        const ok = item.id === target.id;
        setPickedId(item.id);
        setAnswered(true);
        onRecordAnswer(target.id, ok, hardMode);
    };

    if (!target) return null;

    const scopes: { value: BuilderScope; label: string }[] = [
        { value: "pulmonic", label: dict.categories.pulmonic },
        { value: "vowel", label: dict.categories.vowel },
        { value: "non_pulmonic", label: dict.categories.non_pulmonic },
    ];

    const wasCorrect = answered && pickedId === target.id;
    const targetName = getIPAFullName(target, dict, lang);

    return (
        <div className="flex flex-col gap-4 w-full">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <SegmentedControl
                    options={scopes}
                    value={scope}
                    onChange={(next) => {
                        setScope(next);
                        nextRound(next, target.id);
                    }}
                    ariaLabel={dict.ui.builderPrompt}
                    size="sm"
                />
                <div className="flex items-center gap-2.5">
                    <button
                        type="button"
                        onClick={onToggleHardMode}
                        aria-pressed={hardMode}
                        style={{
                            backgroundColor: hardMode ? activeStyle.dangerBg : activeStyle.surfaceMuted,
                            borderColor: hardMode ? activeStyle.dangerBorder : activeStyle.border,
                            color: hardMode ? activeStyle.dangerText : activeStyle.textMuted,
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-2xl border px-3 text-xs font-bold cursor-pointer transition-colors hover:opacity-90"
                    >
                        <Flame className="h-3.5 w-3.5 shrink-0" />
                        <span>{dict.ui.hardMode}</span>
                    </button>
                    <span style={{ color: activeStyle.textMuted }} className="hidden sm:inline text-xs font-semibold">
                        {dict.ui.builderPrompt}
                    </span>
                </div>
            </div>

            {hardMode && (
                <p style={{ color: activeStyle.dangerText }} className="text-xs font-semibold -mt-1.5">
                    {dict.ui.hardBuilderHint}
                </p>
            )}

            {/* Target Description Card */}
            <section
                style={{ backgroundColor: activeStyle.card, borderColor: activeStyle.border }}
                className="flex flex-col items-center justify-center gap-2 rounded-3xl border py-5 px-5 text-center"
            >
                {(!hardMode || answered) && (
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                        {dict.categories[target.category]}
                    </span>
                )}
                <p className="text-lg sm:text-2xl font-bold leading-snug">{targetName}</p>
                {answered ? (
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-bold mt-1">
                        <span
                            style={{
                                color: wasCorrect ? activeStyle.successText : activeStyle.dangerText,
                            }}
                        >
                            {wasCorrect ? `✓ ${dict.ui.correctLabel}` : `✕ ${dict.ui.incorrectLabel}`}
                        </span>
                        <span style={{ color: activeStyle.textMuted }}>·</span>
                        <span className="font-ipa text-lg">
                            [
                            {target.category === "pulmonic" ||
                            target.category === "non_pulmonic" ||
                            target.category === "vowel" ||
                            target.category === "other"
                                ? target.symbol
                                : ""}
                            ]
                        </span>
                    </div>
                ) : (
                    !hardMode && (
                        <span style={{ color: activeStyle.textMuted }} className="text-xs">
                            {dict.ui.builderHint}
                        </span>
                    )
                )}
            </section>

            {/* Interactive Chart (no hover tooltips so answers are never spoiled!) */}
            {scope === "pulmonic" && (
                <IPAChartPulmonic
                    dict={dict}
                    onSelect={handleSelectOnChart}
                    highlightCorrectId={answered ? target.id : null}
                    highlightWrongId={answered && !wasCorrect ? pickedId : null}
                    compact
                    showTooltips={answered}
                    hideLabels={hardMode && !answered}
                />
            )}

            {scope === "vowel" && (
                <IPAVowelTrapezoid
                    dict={dict}
                    onSelect={handleSelectOnChart}
                    highlightCorrectId={answered ? target.id : null}
                    highlightWrongId={answered && !wasCorrect ? pickedId : null}
                    showTooltips={answered}
                    hideLabels={hardMode && !answered}
                />
            )}

            {scope === "non_pulmonic" && (
                <IPAChartNonPulmonic
                    dict={dict}
                    onSelect={handleSelectOnChart}
                    highlightCorrectId={answered ? target.id : null}
                    highlightWrongId={answered && !wasCorrect ? pickedId : null}
                    showOther={false}
                    hideLabels={hardMode && !answered}
                />
            )}

            {answered && (
                <button
                    type="button"
                    onClick={() => nextRound(scope, target.id)}
                    style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold cursor-pointer hover:opacity-90"
                >
                    <span>{dict.ui.nextBtn}</span>
                    <ChevronRight className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
