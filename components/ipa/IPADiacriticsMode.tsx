"use client";

import React, { useState, useCallback } from "react";
import { ChevronRight, Check, X, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { M3Switch } from "@/components/game/M3Switch";
import {
    DIACRITICS,
    type IPADiacritic,
    type IPAItem,
} from "@/lib/games/data/ipa";
import {
    applyDiacritic,
    buildSmartIPADistractors,
    checkDiacriticApplication,
    getDiacriticLabPool,
    type DiacriticScope,
} from "@/lib/games/ipa";
import { pickWeightedItem } from "@/lib/games/adaptive";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import { IPASymbol } from "./IPASymbol";
import { ToneContourSvg } from "./ToneContourSvg";

type SubMode = "identify" | "apply";

interface IPADiacriticsModeProps {
    dict: IPALocaleDict;
    lang: GameLanguage;
    weights: Record<string, number>;
    hardMode: boolean;
    onToggleHardMode: () => void;
    onRecordAnswer: (itemId: string, correct: boolean, hard: boolean) => void;
    resetSignal: number;
}

export function IPADiacriticsMode({
    dict,
    lang,
    weights,
    hardMode,
    onToggleHardMode,
    onRecordAnswer,
}: IPADiacriticsModeProps) {
    const { activeStyle } = useGameConfig();

    const applyCount = hardMode ? 20 : 12;
    const identifyCount = hardMode ? 8 : 4;

    const [subMode, setSubMode] = useState<SubMode>("apply");
    const [scope, setScope] = useState<DiacriticScope>("all");
    const [initialPair] = useState<{ target: IPAItem; options: IPAItem[] }>(() => {
        const picked = pickWeightedItem(DIACRITICS, weights);
        return {
            target: picked,
            options: buildSmartIPADistractors(picked, applyCount),
        };
    });
    const [target, setTarget] = useState<IPAItem | null>(initialPair.target);
    const [options, setOptions] = useState<IPAItem[]>(initialPair.options);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [answered, setAnswered] = useState(false);

    const nextRound = useCallback(
        (nextSub: SubMode = subMode, nextScope: DiacriticScope = scope, excludeId?: string) => {
            if (nextSub === "apply") {
                const picked = pickWeightedItem(DIACRITICS, weights, excludeId);
                setTarget(picked);
                setOptions(buildSmartIPADistractors(picked, applyCount));
            } else {
                const pool = getDiacriticLabPool(nextScope);
                const picked = pickWeightedItem(pool, weights, excludeId);
                setTarget(picked);
                setOptions(buildSmartIPADistractors(picked, identifyCount));
            }
            setSelectedId(null);
            setAnswered(false);
        },
        [applyCount, identifyCount, scope, subMode, weights]
    );

    const handlePickIdentify = (opt: IPAItem) => {
        if (answered || !target) return;
        const ok = opt.id === target.id;
        setSelectedId(opt.id);
        setAnswered(true);
        onRecordAnswer(target.id, ok, hardMode);
    };

    const handlePickApply = (opt: IPADiacritic) => {
        if (answered || !target || target.category !== "diacritic") return;
        const ok = checkDiacriticApplication(target.builderBase, opt, target);
        setSelectedId(opt.id);
        setAnswered(true);
        onRecordAnswer(target.id, ok, hardMode);
    };

    if (!target) return null;

    const subOptions: { value: SubMode; label: string }[] = [
        { value: "apply", label: dict.ui.subApply },
        { value: "identify", label: dict.ui.subIdentify },
    ];

    const scopeOptions: { value: DiacriticScope; label: string }[] = [
        { value: "all", label: dict.ui.filterAll },
        { value: "diacritic", label: dict.categoriesShort.diacritic },
        { value: "suprasegmental", label: dict.categoriesShort.suprasegmental },
        { value: "tone", label: dict.categoriesShort.tone },
    ];

    const selectedDiacritic =
        subMode === "apply" && selectedId
            ? (options.find((o) => o.id === selectedId) as IPADiacritic | undefined)
            : undefined;

    const previewGlyph =
        subMode === "apply" && target.category === "diacritic"
            ? selectedDiacritic
                ? applyDiacritic(target.builderBase, selectedDiacritic)
                : target.builderBase
            : null;

    const targetName = getIPAFullName(target, dict, lang);
    const wasCorrect =
        answered &&
        (subMode === "apply" && target.category === "diacritic" && selectedDiacritic
            ? checkDiacriticApplication(target.builderBase, selectedDiacritic, target)
            : selectedId === target.id);

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Primary sub-mode tabs */}
            <div className="flex flex-col gap-3">
                <SegmentedControl
                    options={subOptions}
                    value={subMode}
                    onChange={(next) => {
                        setSubMode(next);
                        nextRound(next, scope, target.id);
                    }}
                    ariaLabel={dict.ui.diacriticsTitle}
                    size="sm"
                    variant="tabs"
                />

                {/* Round Settings Card */}
                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.border,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="flex flex-col gap-3 rounded-3xl border p-4"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        {subMode === "identify" ? (
                            <div className="overflow-x-auto scrollbar-none pb-0.5">
                                <SegmentedControl
                                    options={scopeOptions}
                                    value={scope}
                                    onChange={(next) => {
                                        setScope(next);
                                        nextRound(subMode, next, target.id);
                                    }}
                                    ariaLabel={dict.ui.typePrompt}
                                    size="sm"
                                    variant="segmented"
                                    showCheck={false}
                                />
                            </div>
                        ) : (
                            <span style={{ color: activeStyle.textMuted }} className="text-xs font-medium">
                                {dict.ui.diacriticsTitle}
                            </span>
                        )}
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
                            {dict.ui.hardDiacriticsHint}
                        </p>
                    )}
                </section>
            </div>

            {/* Interactive Stage Card */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-3xl border py-6 sm:py-7 px-5 text-center"
            >
                {(!hardMode || answered) && (
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                        {target.category === "diacritic"
                            ? `${dict.categories.diacritic} · ${dict.diacriticGroups[target.group]}`
                            : dict.categories[target.category]}
                    </span>
                )}

                {subMode === "apply" && target.category === "diacritic" ? (
                    <>
                        <p className="text-sm sm:text-base font-bold max-w-md">
                            {dict.ui.applyPrompt(target.builderBase, targetName)}
                        </p>
                        <div
                            className="flex items-center justify-center min-h-[96px] min-w-[120px] rounded-2xl border px-6 py-4"
                            style={{
                                borderColor: answered
                                    ? wasCorrect
                                        ? activeStyle.successBorder
                                        : activeStyle.dangerBorder
                                    : activeStyle.border,
                                backgroundColor: answered
                                    ? wasCorrect
                                        ? activeStyle.successBg
                                        : activeStyle.dangerBg
                                    : activeStyle.surfaceMuted,
                            }}
                        >
                            <span className="font-ipa text-6xl font-medium leading-none">
                                [{previewGlyph}]
                            </span>
                        </div>
                        {answered && (
                            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
                                <span
                                    style={{
                                        color: wasCorrect ? activeStyle.successText : activeStyle.dangerText,
                                    }}
                                >
                                    {wasCorrect ? (
                                        `✓ ${dict.ui.correctLabel}`
                                    ) : (
                                        <span className="inline-flex items-center gap-1">
                                            <span>{`✕ ${dict.ui.incorrectLabel} → [${target.builderResult}] (`}</span>
                                            <IPASymbol item={target} className="text-base" />
                                            <span>)</span>
                                        </span>
                                    )}
                                </span>
                                <span style={{ color: activeStyle.textMuted }} className="font-ipa">
                                    · {dict.ui.exampleLabel}: {target.example}
                                </span>
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <div className="flex items-center justify-center gap-4">
                            <span className="font-ipa text-6xl sm:text-7xl font-medium leading-none inline-flex items-center justify-center">
                                <IPASymbol item={target} />
                            </span>
                            {target.category === "tone" && (
                                <ToneContourSvg tone={target} size={46} className="opacity-85" />
                            )}
                        </div>
                        {(!hardMode || answered) &&
                            (target.category === "diacritic" || target.category === "suprasegmental") && (
                                <span style={{ color: activeStyle.textMuted }} className="font-ipa text-sm">
                                    {dict.ui.exampleLabel}: {target.example}
                                </span>
                            )}
                        {answered && (
                            <span
                                className="text-xs font-bold"
                                style={{
                                    color: wasCorrect ? activeStyle.successText : activeStyle.dangerText,
                                }}
                            >
                                {wasCorrect ? `✓ ${dict.ui.correctLabel}` : `✕ ${dict.ui.incorrectLabel}`}
                            </span>
                        )}
                    </>
                )}
            </section>

            {/* Interactive Controls */}
            {subMode === "apply" && target.category === "diacritic" ? (
                <div
                    className={`grid gap-2 ${
                        hardMode
                            ? "grid-cols-4 sm:grid-cols-5 md:grid-cols-5"
                            : "grid-cols-3 sm:grid-cols-4 md:grid-cols-6"
                    }`}
                >
                    {(options as IPADiacritic[]).map((opt) => {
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
                                onClick={() => handlePickApply(opt)}
                                aria-label={answered ? dict.diacriticNames[opt.labelKey] || opt.codePoints : opt.codePoints}
                                title={answered ? dict.diacriticNames[opt.labelKey] : undefined}
                                style={{ backgroundColor: bg, borderColor: border, color }}
                                className="flex flex-col items-center justify-center gap-0.5 min-h-[68px] rounded-2xl border p-2 transition-colors cursor-pointer hover:opacity-85 disabled:cursor-default"
                            >
                                <span className="font-ipa text-3xl leading-none inline-flex items-center justify-center">
                                    <IPASymbol item={opt} />
                                </span>
                                {answered && (
                                    <span className="text-[10px] font-semibold leading-tight text-center truncate w-full px-1">
                                        {dict.diacriticNames[opt.labelKey]}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                                onClick={() => handlePickIdentify(opt)}
                                style={{ backgroundColor: bg, borderColor: border, color }}
                                className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors cursor-pointer hover:opacity-90 disabled:cursor-default"
                            >
                                <span className="text-sm font-semibold leading-snug">
                                    {getIPAFullName(opt, dict, lang)}
                                </span>
                                {answered && isRight && <Check className="h-4 w-4 shrink-0" />}
                                {answered && isPicked && !isRight && <X className="h-4 w-4 shrink-0" />}
                            </button>
                        );
                    })}
                </div>
            )}

            {answered && (
                <button
                    type="button"
                    onClick={() => nextRound(subMode, scope, target.id)}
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
