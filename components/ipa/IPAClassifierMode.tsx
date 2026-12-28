"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Check, Eye, ChevronRight, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import {
    IPA_BACKNESS,
    IPA_HEIGHTS,
    IPA_MANNERS,
    IPA_PLACES,
    getDisplaySymbol,
    type IPACategory,
    type IPAItem,
} from "@/lib/games/data/ipa";
import {
    ALL_CLASSIFIER_CATEGORIES,
    MAX_CLASSIFIER_ATTEMPTS,
    MAX_CLASSIFIER_ATTEMPTS_HARD,
    evaluateClassifierGuess,
    getAllowedNonPulmonicPlaces,
    getClassifierExpectedFields,
    getClassifierPoolForScopes,
    type ClassifierCategory,
} from "@/lib/games/ipa";
import { pickWeightedItem } from "@/lib/games/adaptive";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";

interface IPAClassifierModeProps {
    dict: IPALocaleDict;
    lang: GameLanguage;
    weights: Record<string, number>;
    showBrackets: boolean;
    hardMode: boolean;
    onToggleHardMode: () => void;
    onRecordRound: (itemId: string, won: boolean, attempts: number, hard: boolean) => void;
    onToast: (message: string, tone?: "default" | "success" | "warning" | "danger") => void;
    onRoundCompleteModal: (payload: {
        won: boolean;
        attempts: number;
        maxAttempts: number;
        target: IPAItem;
        hard: boolean;
    }) => void;
    resetSignal: number;
    initialScopes?: ClassifierCategory[];
}

export function IPAClassifierMode({
    dict,
    lang,
    weights,
    showBrackets,
    hardMode,
    onToggleHardMode,
    onRecordRound,
    onToast,
    onRoundCompleteModal,
    initialScopes = ["pulmonic"],
}: IPAClassifierModeProps) {
    const { activeStyle } = useGameConfig();

    const safeInitial = initialScopes.length > 0 ? initialScopes : (["pulmonic"] as ClassifierCategory[]);
    const [selectedScopes, setSelectedScopes] = useState<ClassifierCategory[]>(safeInitial);
    const [target, setTarget] = useState<IPAItem | null>(() =>
        pickWeightedItem(getClassifierPoolForScopes(safeInitial), weights)
    );
    const [selectedCat, setSelectedCat] = useState<IPACategory | null>(
        safeInitial.length === 1 ? safeInitial[0] : null
    );
    const [selections, setSelections] = useState<Record<string, string>>({});
    const [validated, setValidated] = useState<Record<string, boolean>>({});
    const [hardHint, setHardHint] = useState<{ matched: number; total: number } | null>(null);
    const [attempts, setAttempts] = useState(0);
    const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
    const [shakeKey, setShakeKey] = useState<string | null>(null);

    const maxAttempts = hardMode ? MAX_CLASSIFIER_ATTEMPTS_HARD : MAX_CLASSIFIER_ATTEMPTS;
    const pool = useMemo(() => getClassifierPoolForScopes(selectedScopes), [selectedScopes]);
    const isMultiScope = selectedScopes.length > 1;
    const allSelected = selectedScopes.length === ALL_CLASSIFIER_CATEGORIES.length;

    const startRound = useCallback(
        (nextScopes: ClassifierCategory[] = selectedScopes, excludeId?: string) => {
            const nextPool = getClassifierPoolForScopes(nextScopes);
            const picked = pickWeightedItem(nextPool, weights, excludeId);
            setTarget(picked);
            setSelectedCat(nextScopes.length === 1 ? nextScopes[0] : null);
            setSelections({});
            setValidated({});
            setHardHint(null);
            setAttempts(0);
            setStatus("playing");
        },
        [selectedScopes, weights]
    );

    const handleToggleScope = (cat: ClassifierCategory) => {
        const exists = selectedScopes.includes(cat);
        if (exists && selectedScopes.length === 1) {
            onToast(dict.ui.keepOneCategory, "warning");
            return;
        }
        const next = exists
            ? selectedScopes.filter((c) => c !== cat)
            : ALL_CLASSIFIER_CATEGORIES.filter((c) => c === cat || selectedScopes.includes(c));
        setSelectedScopes(next);
        startRound(next, target?.id);
    };

    const handleSelectAll = () => {
        if (allSelected) return;
        const next = [...ALL_CLASSIFIER_CATEGORIES];
        setSelectedScopes(next);
        startRound(next, target?.id);
    };

    const handleCategorySelect = (cat: IPACategory) => {
        if (status !== "playing") return;
        setSelectedCat(cat);
        setSelections({});
        setValidated({});
        setHardHint(null);
    };

    const handleFieldSelect = (key: string, val: string) => {
        if (status !== "playing" || (!hardMode && validated[key] === true)) return;
        setSelections((prev) => {
            const next = { ...prev, [key]: val };
            if (key === "subtype") {
                delete next.placeKey;
                if (val === "implosive") next.voicing = "voiced";
                else next.voicing = "voiceless";
            }
            return next;
        });
    };

    const handleCheck = () => {
        if (status !== "playing" || !target || !selectedCat) {
            if (status === "playing" && !selectedCat) {
                onToast(dict.ui.typePrompt, "warning");
            }
            return;
        }

        if (selectedCat !== target.category) {
            const nextAttempts = attempts + 1;
            setAttempts(nextAttempts);
            setHardHint(null);
            onToast(dict.ui.wrongType, "danger");
            if (nextAttempts >= maxAttempts) {
                setStatus("lost");
                onRecordRound(target.id, false, nextAttempts, hardMode);
                onRoundCompleteModal({ won: false, attempts: nextAttempts, maxAttempts, target, hard: hardMode });
            }
            return;
        }

        const expected = getClassifierExpectedFields(target);
        const missingKey = Object.keys(expected).find((k) => !selections[k]);
        if (missingKey) {
            onToast(dict.ui.selectRequired, "warning");
            setShakeKey(missingKey);
            setTimeout(() => setShakeKey(null), 400);
            return;
        }

        const evalRes = evaluateClassifierGuess(target, selectedCat, selections);
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);

        if (evalRes.allCorrect) {
            setValidated(evalRes.fieldResults);
            setHardHint(null);
            setStatus("won");
            onRecordRound(target.id, true, nextAttempts, hardMode);
            setTimeout(
                () => onRoundCompleteModal({ won: true, attempts: nextAttempts, maxAttempts, target, hard: hardMode }),
                380
            );
            return;
        }

        if (hardMode) {
            // Hard Mode: report only how many features match, never which ones
            setValidated({});
            setHardHint({ matched: evalRes.matchedCount, total: evalRes.totalCount });
        } else {
            setValidated(evalRes.fieldResults);
            setHardHint(null);
        }

        if (nextAttempts >= maxAttempts) {
            setStatus("lost");
            setValidated(evalRes.fieldResults);
            onRecordRound(target.id, false, nextAttempts, hardMode);
            setTimeout(
                () => onRoundCompleteModal({ won: false, attempts: nextAttempts, maxAttempts, target, hard: hardMode }),
                380
            );
        }
    };

    const handleReveal = () => {
        if (status !== "playing" || !target) return;
        const expected = getClassifierExpectedFields(target);
        const allTrue: Record<string, boolean> = {};
        Object.keys(expected).forEach((k) => {
            allTrue[k] = true;
        });
        setSelectedCat(target.category);
        setSelections(expected);
        setValidated(allTrue);
        setHardHint(null);
        setStatus("lost");
        onRecordRound(target.id, false, attempts + 1, hardMode);
        onRoundCompleteModal({ won: false, attempts: attempts + 1, maxAttempts, target, hard: hardMode });
    };

    if (!target) return null;

    const attemptsLeft = Math.max(0, maxAttempts - attempts);
    const rawSymbol = getDisplaySymbol(target);
    const displaySymbol = showBrackets ? `[${rawSymbol}]` : rawSymbol;

    const getFieldDefs = (cat: IPACategory): { key: string; label: string; options: { value: string; label: string }[] }[] => {
        if (cat === "pulmonic") {
            return [
                {
                    key: "place",
                    label: dict.ui.placeLabel,
                    options: IPA_PLACES.map((p) => ({ value: p, label: dict.places[p] })),
                },
                {
                    key: "manner",
                    label: dict.ui.mannerLabel,
                    options: IPA_MANNERS.map((m) => ({ value: m, label: dict.manners[m] })),
                },
                {
                    key: "voicing",
                    label: dict.ui.voicingLabel,
                    options: [
                        { value: "voiceless", label: dict.voicing.voiceless },
                        { value: "voiced", label: dict.voicing.voiced },
                    ],
                },
            ];
        }
        if (cat === "non_pulmonic") {
            const sub = selections.subtype || "";
            const places = sub ? getAllowedNonPulmonicPlaces(sub) : Array.from(new Set(Object.keys(dict.nonPulmonicPlaces)));
            return [
                {
                    key: "subtype",
                    label: dict.ui.subtypeLabel,
                    options: [
                        { value: "click", label: dict.nonPulmonicClasses.click },
                        { value: "implosive", label: dict.nonPulmonicClasses.implosive },
                        { value: "ejective", label: dict.nonPulmonicClasses.ejective },
                    ],
                },
                {
                    key: "placeKey",
                    label: dict.ui.placeLabel,
                    options: places.map((p) => ({ value: p, label: dict.nonPulmonicPlaces[p] || p })),
                },
                {
                    key: "voicing",
                    label: dict.ui.voicingLabel,
                    options: [
                        { value: "voiceless", label: dict.voicing.voiceless },
                        { value: "voiced", label: dict.voicing.voiced },
                    ],
                },
            ];
        }
        if (cat === "vowel") {
            return [
                {
                    key: "height",
                    label: dict.ui.heightLabel,
                    options: IPA_HEIGHTS.map((h) => ({ value: h, label: dict.heights[h] })),
                },
                {
                    key: "backness",
                    label: dict.ui.backnessLabel,
                    options: IPA_BACKNESS.map((b) => ({ value: b, label: dict.backness[b] })),
                },
                {
                    key: "rounding",
                    label: dict.ui.roundingLabel,
                    options: [
                        { value: "unrounded", label: dict.rounding.unrounded },
                        { value: "rounded", label: dict.rounding.rounded },
                    ],
                },
            ];
        }
        return [
            {
                key: "placeGroup",
                label: dict.ui.placeLabel,
                options: Object.entries(dict.otherPlaces).map(([k, v]) => ({ value: k, label: v })),
            },
            {
                key: "mannerGroup",
                label: dict.ui.mannerLabel,
                options: Object.entries(dict.otherManners).map(([k, v]) => ({ value: k, label: v })),
            },
            {
                key: "voicing",
                label: dict.ui.voicingLabel,
                options: [
                    { value: "voiceless", label: dict.voicing.voiceless },
                    { value: "voiced", label: dict.voicing.voiced },
                ],
            },
        ];
    };

    const fields = selectedCat ? getFieldDefs(selectedCat) : [];

    return (
        <div className="flex flex-col gap-4 w-full">
            {/* Multi-select scope bar + Hard mode toggle + attempts */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={dict.ui.typePrompt}>
                    {ALL_CLASSIFIER_CATEGORIES.map((cat) => {
                        const active = selectedScopes.includes(cat);
                        return (
                            <button
                                key={cat}
                                type="button"
                                aria-pressed={active}
                                onClick={() => handleToggleScope(cat)}
                                style={{
                                    backgroundColor: active ? activeStyle.accent : activeStyle.surfaceMuted,
                                    borderColor: active ? activeStyle.accent : activeStyle.border,
                                    color: active ? activeStyle.btnText : activeStyle.textMuted,
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold cursor-pointer transition-colors hover:opacity-90"
                            >
                                {active && <Check className="h-3 w-3 shrink-0" />}
                                <span className="hidden sm:inline">{dict.categories[cat]}</span>
                                <span className="sm:hidden">{dict.categoriesShort[cat]}</span>
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        onClick={handleSelectAll}
                        aria-pressed={allSelected}
                        style={{
                            backgroundColor: allSelected ? activeStyle.card : "transparent",
                            borderColor: activeStyle.border,
                            color: allSelected ? activeStyle.text : activeStyle.textMuted,
                        }}
                        className="inline-flex min-h-[34px] items-center rounded-xl border px-2.5 py-1 text-xs font-bold cursor-pointer transition-colors hover:opacity-85"
                    >
                        {dict.ui.filterAll}
                    </button>
                </div>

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
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold cursor-pointer transition-colors hover:opacity-90"
                    >
                        <Flame className="h-3.5 w-3.5 shrink-0" />
                        <span>{dict.ui.hardMode}</span>
                    </button>
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold tabular-nums whitespace-nowrap">
                        {dict.ui.symbolsCount(pool.length)} ·{" "}
                        <strong style={{ color: attemptsLeft === 1 ? activeStyle.dangerText : activeStyle.text }}>
                            {attemptsLeft === 1 ? dict.ui.attemptsSingle : dict.ui.attemptsLeft(attemptsLeft)}
                        </strong>
                    </span>
                </div>
            </div>

            {hardMode && (
                <p style={{ color: activeStyle.dangerText }} className="text-xs font-semibold -mt-1.5">
                    {dict.ui.hardClassifierHint}
                </p>
            )}

            {/* Target Phone Card */}
            <section
                style={{ backgroundColor: activeStyle.card, borderColor: activeStyle.border }}
                className="flex flex-col items-center justify-center gap-2 rounded-3xl border py-8 sm:py-10 px-4 text-center"
            >
                <span className="font-ipa text-6xl sm:text-7xl font-medium tracking-wide leading-none">
                    {displaySymbol}
                </span>
                {hardMode && hardHint && status === "playing" && (
                    <span
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            borderColor: activeStyle.border,
                            color: activeStyle.text,
                        }}
                        className="mt-2 inline-flex items-center rounded-xl border px-3 py-1 text-xs font-bold tabular-nums"
                    >
                        {dict.ui.hardMatchedFields(hardHint.matched, hardHint.total)}
                    </span>
                )}
                {status !== "playing" && (
                    <span
                        className="mt-2 text-xs sm:text-sm font-bold"
                        style={{ color: status === "won" ? activeStyle.successText : activeStyle.textMuted }}
                    >
                        {getIPAFullName(target, dict, lang)}
                    </span>
                )}
            </section>

            {/* Category selector (only when multiple categories are selected) */}
            {isMultiScope && (
                <section className="flex flex-col gap-2">
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-bold">
                        {dict.ui.typePrompt}
                    </span>
                    <div
                        className={`grid gap-2 ${
                            selectedScopes.length === 2
                                ? "grid-cols-2"
                                : selectedScopes.length === 3
                                    ? "grid-cols-3"
                                    : "grid-cols-2 sm:grid-cols-4"
                        }`}
                    >
                        {selectedScopes.map((cat) => {
                            const active = selectedCat === cat;
                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    disabled={status !== "playing"}
                                    onClick={() => handleCategorySelect(cat)}
                                    style={{
                                        backgroundColor: active ? activeStyle.accent : activeStyle.card,
                                        borderColor: active ? activeStyle.accent : activeStyle.border,
                                        color: active ? activeStyle.btnText : activeStyle.text,
                                    }}
                                    className="min-h-[44px] rounded-2xl border px-3 text-xs sm:text-sm font-bold cursor-pointer transition-colors disabled:opacity-60"
                                >
                                    {dict.categories[cat]}
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Feature selectors */}
            {selectedCat && (
                <section className="flex flex-col gap-3">
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-bold">
                        {dict.ui.attributesLabel}
                    </span>
                    <div className="grid grid-cols-1 gap-3">
                        {fields.map((field) => {
                            const st = validated[field.key];
                            return (
                                <div
                                    key={field.key}
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor:
                                            st === true
                                                ? activeStyle.successBorder
                                                : st === false
                                                    ? activeStyle.dangerBorder
                                                    : activeStyle.border,
                                    }}
                                    className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col gap-2.5 ${
                                        shakeKey === field.key ? "animate-shake" : ""
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                                        <span>{field.label}</span>
                                        {st === true && (
                                            <span style={{ color: activeStyle.successText }}>
                                                ✓ {dict.ui.correctLabel}
                                            </span>
                                        )}
                                        {st === false && (
                                            <span style={{ color: activeStyle.dangerText }}>
                                                ✕ {dict.ui.incorrectLabel}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {field.options.map((opt) => {
                                            const picked = selections[field.key] === opt.value;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    disabled={(!hardMode && st === true) || status !== "playing"}
                                                    onClick={() => handleFieldSelect(field.key, opt.value)}
                                                    style={{
                                                        backgroundColor: picked
                                                            ? activeStyle.accent
                                                            : activeStyle.surfaceMuted,
                                                        color: picked ? activeStyle.btnText : activeStyle.text,
                                                        borderColor: picked
                                                            ? activeStyle.accent
                                                            : activeStyle.border,
                                                    }}
                                                    className="min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors hover:opacity-90 disabled:opacity-65"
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
                        {status === "playing" ? (
                            <>
                                <button
                                    type="button"
                                    onClick={handleReveal}
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-bold cursor-pointer hover:opacity-85"
                                >
                                    <Eye className="h-4 w-4" />
                                    <span>{dict.ui.revealBtn}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCheck}
                                    style={{
                                        backgroundColor: activeStyle.accent,
                                        color: activeStyle.btnText,
                                    }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold cursor-pointer hover:opacity-90"
                                >
                                    <Check className="h-4 w-4" />
                                    <span>{dict.ui.checkBtn}</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() =>
                                        onRoundCompleteModal({
                                            won: status === "won",
                                            attempts,
                                            maxAttempts,
                                            target,
                                            hard: hardMode,
                                        })
                                    }
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-bold cursor-pointer hover:opacity-85"
                                >
                                    <span>{dict.ui.viewResultBtn}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => startRound(selectedScopes, target.id)}
                                    style={{
                                        backgroundColor: activeStyle.accent,
                                        color: activeStyle.btnText,
                                    }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold cursor-pointer hover:opacity-90"
                                >
                                    <span>{dict.ui.nextBtn}</span>
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </>
                        )}
                    </div>
                </section>
            )}
        </div>
    );
}
