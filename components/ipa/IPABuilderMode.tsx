"use client";

import React, { useState, useCallback } from "react";
import { ChevronRight, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { M3Switch } from "@/components/game/M3Switch";
import {
    NON_PULMONIC_CONSONANTS,
    PULMONIC_CONSONANTS,
    VOWELS,
    getDisplaySymbol,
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
        <div className="flex flex-col gap-5 w-full">
            {/* Structured Round Settings Card */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col gap-3 rounded-3xl border p-4 sm:p-5"
            >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="overflow-x-auto scrollbar-none pb-0.5">
                        <SegmentedControl
                            options={scopes}
                            value={scope}
                            onChange={(next) => {
                                setScope(next);
                                nextRound(next, target.id);
                            }}
                            ariaLabel={dict.ui.builderPrompt}
                            size="sm"
                            variant="segmented"
                            showCheck={false}
                        />
                    </div>
                    <M3Switch
                        checked={hardMode}
                        onChange={onToggleHardMode}
                        label={dict.ui.hardMode}
                        icon={<Flame className="h-3.5 w-3.5 shrink-0" />}
                        tone="danger"
                    />
                </div>

                {hardMode ? (
                    <p
                        style={{
                            color: activeStyle.dangerText,
                            backgroundColor: activeStyle.dangerBg,
                            borderColor: activeStyle.dangerBorder,
                        }}
                        className="rounded-xl border px-3 py-2 text-xs font-semibold"
                    >
                        {dict.ui.hardBuilderHint}
                    </p>
                ) : (
                    <p style={{ color: activeStyle.textMuted }} className="text-xs font-medium">
                        {dict.ui.builderPrompt}
                    </p>
                )}
            </section>

            {/* Target Description Card */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-2 rounded-3xl border py-6 px-5 text-center"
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
                            [{getDisplaySymbol(target)}]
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
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
                >
                    <span>{dict.ui.nextBtn}</span>
                    <ChevronRight className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
