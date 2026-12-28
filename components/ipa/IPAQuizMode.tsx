"use client";

import React, { useState, useCallback } from "react";
import { ChevronRight, Check, X, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import {
    getDisplaySymbol,
    type IPACategory,
    type IPAItem,
} from "@/lib/games/data/ipa";
import {
    buildSmartIPADistractors,
    getItemsForScope,
    type QuizScope,
} from "@/lib/games/ipa";
import { pickWeightedItem } from "@/lib/games/adaptive";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import { ToneContourSvg } from "./ToneContourSvg";

type Direction = "sym-to-name" | "name-to-sym" | "mixed";

interface IPAQuizModeProps {
    dict: IPALocaleDict;
    lang: GameLanguage;
    weights: Record<string, number>;
    showBrackets: boolean;
    hardMode: boolean;
    onToggleHardMode: () => void;
    onRecordAnswer: (itemId: string, correct: boolean, hard: boolean) => void;
    initialScope?: QuizScope;
    resetSignal: number;
}

export function IPAQuizMode({
    dict,
    lang,
    weights,
    showBrackets,
    hardMode,
    onToggleHardMode,
    onRecordAnswer,
    initialScope = "all",
}: IPAQuizModeProps) {
    const { activeStyle } = useGameConfig();
    const optionCount = hardMode ? 8 : 4;

    const [scope, setScope] = useState<QuizScope>(initialScope);
    const [direction, setDirection] = useState<Direction>("mixed");
    const [initialQuiz] = useState<{ target: IPAItem; options: IPAItem[]; dir: "sym-to-name" | "name-to-sym" }>(() => {
        const picked = pickWeightedItem(getItemsForScope(initialScope), weights);
        return {
            target: picked,
            options: buildSmartIPADistractors(picked, optionCount),
            dir: Math.random() < 0.5 ? "sym-to-name" : "name-to-sym",
        };
    });
    const [activeDir, setActiveDir] = useState<"sym-to-name" | "name-to-sym">(initialQuiz.dir);
    const [target, setTarget] = useState<IPAItem | null>(initialQuiz.target);
    const [options, setOptions] = useState<IPAItem[]>(initialQuiz.options);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [answered, setAnswered] = useState(false);

    const nextQuestion = useCallback(
        (nextScope: QuizScope = scope, nextDir: Direction = direction, excludeId?: string, count = optionCount) => {
            const pool = getItemsForScope(nextScope);
            const picked = pickWeightedItem(pool, weights, excludeId);
            const resolved: "sym-to-name" | "name-to-sym" =
                nextDir === "mixed"
                    ? Math.random() < 0.5
                        ? "sym-to-name"
                        : "name-to-sym"
                    : nextDir;
            setTarget(picked);
            setActiveDir(resolved);
            setOptions(buildSmartIPADistractors(picked, count));
            setSelectedId(null);
            setAnswered(false);
        },
        [direction, optionCount, scope, weights]
    );

    const handlePick = (opt: IPAItem) => {
        if (answered || !target) return;
        const ok = opt.id === target.id;
        setSelectedId(opt.id);
        setAnswered(true);
        onRecordAnswer(target.id, ok, hardMode);
    };

    if (!target) return null;

    const scopes: { value: QuizScope; label: string }[] = [
        { value: "all", label: dict.ui.filterAll },
        ...(
            [
                "pulmonic",
                "non_pulmonic",
                "vowel",
                "other",
                "diacritic",
                "suprasegmental",
                "tone",
            ] as IPACategory[]
        ).map((c) => ({
            value: c,
            label: dict.categoriesShort[c],
        })),
    ];

    const dirOptions: { value: Direction; label: string }[] = [
        { value: "sym-to-name", label: dict.ui.dirSymToName },
        { value: "name-to-sym", label: dict.ui.dirNameToSym },
        { value: "mixed", label: dict.ui.dirMixed },
    ];

    const rawSym = getDisplaySymbol(target);
    const isSegmental =
        target.category === "pulmonic" ||
        target.category === "non_pulmonic" ||
        target.category === "vowel" ||
        target.category === "other";
    const promptSymbol = showBrackets && isSegmental ? `[${rawSym}]` : rawSym;
    const targetName = getIPAFullName(target, dict, lang);
    const wasCorrect = answered && selectedId === target.id;

    return (
        <div className="flex flex-col gap-4 w-full">
            {/* Filters row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <SegmentedControl
                    options={scopes}
                    value={scope}
                    onChange={(next) => {
                        setScope(next);
                        nextQuestion(next, direction, target.id);
                    }}
                    ariaLabel={dict.ui.typePrompt}
                    size="sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                    <SegmentedControl
                        options={dirOptions}
                        value={direction}
                        onChange={(next) => {
                            setDirection(next);
                            nextQuestion(scope, next, target.id);
                        }}
                        ariaLabel={dict.ui.direction}
                        size="sm"
                    />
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
                </div>
            </div>

            {hardMode && (
                <p style={{ color: activeStyle.dangerText }} className="text-xs font-semibold -mt-1.5">
                    {dict.ui.hardQuizHint}
                </p>
            )}

            {/* Prompt Card */}
            <section
                style={{ backgroundColor: activeStyle.card, borderColor: activeStyle.border }}
                className="flex flex-col items-center justify-center gap-3 rounded-3xl border py-8 sm:py-10 px-5 text-center"
            >
                {(!hardMode || answered) && (
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                        {dict.categories[target.category]}
                    </span>
                )}

                {activeDir === "sym-to-name" ? (
                    <div className="flex items-center justify-center gap-4">
                        <span className="font-ipa text-6xl sm:text-7xl font-medium leading-none">
                            {promptSymbol}
                        </span>
                        {target.category === "tone" && (
                            <ToneContourSvg tone={target} size={46} className="opacity-85" />
                        )}
                    </div>
                ) : (
                    <p className="text-xl sm:text-2xl font-bold leading-snug max-w-md">
                        {targetName}
                    </p>
                )}

                {answered && (
                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold mt-1">
                        <span
                            style={{
                                color: wasCorrect ? activeStyle.successText : activeStyle.dangerText,
                            }}
                        >
                            {wasCorrect ? `✓ ${dict.ui.correctLabel}` : `✕ ${dict.ui.incorrectLabel}`}
                        </span>
                        {(target.category === "diacritic" || target.category === "suprasegmental") && (
                            <span style={{ color: activeStyle.textMuted }} className="font-ipa">
                                · {dict.ui.exampleLabel}: {target.example}
                            </span>
                        )}
                        {target.category === "tone" && target.bar && (
                            <span style={{ color: activeStyle.textMuted }} className="font-ipa">
                                · {target.display} {target.bar}
                            </span>
                        )}
                        <span style={{ color: activeStyle.textMuted }} className="tabular-nums">
                            · {target.codePoints}
                        </span>
                    </div>
                )}
            </section>

            {/* Options Grid */}
            <div
                className={`grid gap-2.5 ${
                    hardMode && activeDir === "name-to-sym"
                        ? "grid-cols-2 sm:grid-cols-4"
                        : "grid-cols-1 sm:grid-cols-2"
                }`}
            >
                {options.map((opt) => {
                    const isPicked = selectedId === opt.id;
                    const isRight = opt.id === target.id;
                    let bg = activeStyle.card;
                    let border = activeStyle.border;
                    let color = activeStyle.text;

                    if (answered) {
                        if (isRight) {
                            bg = activeStyle.successBg;
                            border = activeStyle.successBorder;
                            color = activeStyle.successText;
                        } else if (isPicked) {
                            bg = activeStyle.dangerBg;
                            border = activeStyle.dangerBorder;
                            color = activeStyle.dangerText;
                        }
                    }

                    const optRaw = getDisplaySymbol(opt);
                    const optLabel =
                        activeDir === "sym-to-name"
                            ? getIPAFullName(opt, dict, lang)
                            : showBrackets && isSegmental
                                ? `[${optRaw}]`
                                : optRaw;

                    return (
                        <button
                            key={opt.id}
                            type="button"
                            disabled={answered}
                            onClick={() => handlePick(opt)}
                            style={{ backgroundColor: bg, borderColor: border, color }}
                            className={`flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer hover:opacity-90 disabled:cursor-default ${
                                activeDir === "name-to-sym" ? "justify-center" : ""
                            }`}
                        >
                            {activeDir === "name-to-sym" ? (
                                <span className="flex items-center gap-3 font-ipa text-3xl font-medium">
                                    <span>{optLabel}</span>
                                    {opt.category === "tone" && (
                                        <ToneContourSvg tone={opt} size={28} />
                                    )}
                                </span>
                            ) : (
                                <span className="text-sm font-semibold leading-snug">{optLabel}</span>
                            )}
                            {answered && isRight && <Check className="h-4 w-4 shrink-0" />}
                            {answered && isPicked && !isRight && <X className="h-4 w-4 shrink-0" />}
                        </button>
                    );
                })}
            </div>

            {answered && (
                <button
                    type="button"
                    onClick={() => nextQuestion(scope, direction, target.id)}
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
