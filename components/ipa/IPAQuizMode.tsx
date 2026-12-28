"use client";

import React, { useState, useCallback } from "react";
import { ChevronRight, Check, X, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { M3Switch } from "@/components/game/M3Switch";
import {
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
import { IPASymbol } from "./IPASymbol";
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

    const targetName = getIPAFullName(target, dict, lang);
    const wasCorrect = answered && selectedId === target.id;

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
                <div className="flex flex-col gap-1.5">
                    <span
                        style={{ color: activeStyle.textMuted }}
                        className="text-[11px] font-bold uppercase tracking-wider px-0.5"
                    >
                        {dict.ui.typePrompt}
                    </span>
                    <div className="overflow-x-auto scrollbar-none pb-0.5">
                        <SegmentedControl
                            options={scopes}
                            value={scope}
                            onChange={(next) => {
                                setScope(next);
                                nextQuestion(next, direction, target.id);
                            }}
                            ariaLabel={dict.ui.typePrompt}
                            size="sm"
                            variant="segmented"
                            showCheck={false}
                        />
                    </div>
                </div>

                <div
                    style={{ borderColor: activeStyle.border }}
                    className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-3 border-t"
                >
                    <div className="flex flex-col gap-1.5">
                        <span
                            style={{ color: activeStyle.textMuted }}
                            className="text-[11px] font-bold uppercase tracking-wider px-0.5"
                        >
                            {dict.ui.direction}
                        </span>
                        <SegmentedControl
                            options={dirOptions}
                            value={direction}
                            onChange={(next) => {
                                setDirection(next);
                                nextQuestion(scope, next, target.id);
                            }}
                            ariaLabel={dict.ui.direction}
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

                {hardMode && (
                    <p
                        style={{
                            color: activeStyle.dangerText,
                            backgroundColor: activeStyle.dangerBg,
                            borderColor: activeStyle.dangerBorder,
                        }}
                        className="rounded-xl border px-3 py-2 text-xs font-semibold"
                    >
                        {dict.ui.hardQuizHint}
                    </p>
                )}
            </section>

            {/* Prompt Card */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-3xl border py-7 sm:py-8 px-5 text-center"
            >
                {(!hardMode || answered) && (
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                        {dict.categories[target.category]}
                    </span>
                )}

                {activeDir === "sym-to-name" ? (
                    <div className="flex items-center justify-center gap-4">
                        <span className="font-ipa text-6xl sm:text-7xl font-medium leading-none inline-flex items-center justify-center">
                            <IPASymbol item={target} brackets={showBrackets} />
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
                                <span className="inline-flex items-center gap-3 font-ipa text-3xl font-medium">
                                    <IPASymbol item={opt} brackets={showBrackets} />
                                    {opt.category === "tone" && (
                                        <ToneContourSvg tone={opt} size={28} />
                                    )}
                                </span>
                            ) : (
                                <span className="text-sm font-semibold leading-snug">
                                    {getIPAFullName(opt, dict, lang)}
                                </span>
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
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
                >
                    <span>{dict.ui.nextBtn}</span>
                    <ChevronRight className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}
