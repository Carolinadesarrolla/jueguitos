"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Check, Eye, ChevronRight, Flame } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { M3Switch } from "@/components/game/M3Switch";
import { CAZAFONOS_NAV_UI } from "@/lib/games/cazafonos-nav";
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
    const { activeStyle, themeStyle } = useGameConfig();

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

    const navUi = CAZAFONOS_NAV_UI[lang] || CAZAFONOS_NAV_UI.es;
    const isM3 = themeStyle === "material3";

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Single Structured Round Settings Panel */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="rounded-3xl border p-4 sm:p-5 flex flex-col gap-3"
            >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="flex flex-col gap-1.5 min-w-0">
                        <span
                            style={{ color: activeStyle.textMuted }}
                            className="text-[11px] font-bold uppercase tracking-wider px-0.5"
                        >
                            {navUi.configLabel}
                        </span>
                        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={dict.ui.typePrompt}>
                            {ALL_CLASSIFIER_CATEGORIES.map((cat) => {
                                const active = selectedScopes.includes(cat);
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => handleToggleScope(cat)}
                                        style={{
                                            backgroundColor: active ? activeStyle.accentSoft : "transparent",
                                            borderColor: active ? (isM3 ? "transparent" : activeStyle.accent) : activeStyle.border,
                                            color: active ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                        }}
                                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer transition-colors hover:opacity-90"
                                    >
                                        {active && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />}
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
                                    backgroundColor: allSelected ? activeStyle.surfaceHigh : "transparent",
                                    borderColor: activeStyle.border,
                                    color: allSelected ? activeStyle.text : activeStyle.textMuted,
                                }}
                                className="inline-flex h-8 items-center rounded-lg border px-2.5 text-xs font-semibold cursor-pointer transition-colors hover:opacity-85"
                            >
                                {dict.ui.filterAll}
                            </button>
                        </div>
                    </div>

                    <M3Switch
                        checked={hardMode}
                        onChange={onToggleHardMode}
                        label={dict.ui.hardMode}
                        icon={<Flame className="h-3.5 w-3.5 shrink-0" />}
                        tone="danger"
                    />
                </div>

                <div
                    style={{ borderColor: activeStyle.border, color: activeStyle.textMuted }}
                    className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t text-xs font-medium tabular-nums"
                >
                    <span>{dict.ui.symbolsCount(pool.length)}</span>
                    <div className="flex items-center gap-2.5">
                        <span
                            className="inline-flex items-center gap-1 w-24"
                            aria-hidden="true"
                        >
                            {Array.from({ length: maxAttempts }).map((_, i) => {
                                const remaining = i < attemptsLeft;
                                return (
                                    <span
                                        key={i}
                                        style={{
                                            backgroundColor: remaining
                                                ? attemptsLeft === 1
                                                    ? activeStyle.dangerText
                                                    : activeStyle.accent
                                                : activeStyle.surfaceHigh,
                                        }}
                                        className="h-1.5 flex-1 rounded-full transition-colors"
                                    />
                                );
                            })}
                        </span>
                        <span style={{ color: attemptsLeft === 1 ? activeStyle.dangerText : activeStyle.text }}>
                            {attemptsLeft === 1 ? dict.ui.attemptsSingle : dict.ui.attemptsLeft(attemptsLeft)}
                        </span>
                    </div>
                </div>

                {hardMode && (
                    <p style={{ color: activeStyle.dangerText }} className="text-xs font-medium">
                        {dict.ui.hardClassifierHint}
                    </p>
                )}
            </section>

            {/* Target Phone Hero Stage */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-2.5 rounded-3xl border py-6 sm:py-8 px-4 text-center"
            >
                <span className="font-ipa text-6xl sm:text-7xl font-medium tracking-wide leading-none">
                    {displaySymbol}
                </span>
                {hardMode && hardHint && status === "playing" && (
                    <span
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            color: activeStyle.text,
                        }}
                        className="mt-1 inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold tabular-nums"
                    >
                        {dict.ui.hardMatchedFields(hardHint.matched, hardHint.total)}
                    </span>
                )}
                {status !== "playing" && (
                    <span
                        className="mt-1 text-sm font-semibold"
                        style={{ color: status === "won" ? activeStyle.successText : activeStyle.textMuted }}
                    >
                        {getIPAFullName(target, dict, lang)}
                    </span>
                )}
            </section>

            {/* Step 1: Category selector (only when multiple categories are selected) */}
            {isMultiScope && (
                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.border,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="rounded-3xl border p-4 sm:p-5 flex flex-col gap-3"
                >
                    <h2 className="font-display text-sm font-bold" style={{ color: activeStyle.text }}>
                        {navUi.stepCategory}
                    </h2>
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
                                        backgroundColor: active ? activeStyle.accentSoft : activeStyle.surfaceMuted,
                                        borderColor: active ? activeStyle.accent : "transparent",
                                        color: active ? activeStyle.onAccentSoft : activeStyle.text,
                                    }}
                                    className="min-h-[44px] rounded-2xl border px-3 text-xs sm:text-sm font-semibold cursor-pointer transition-colors disabled:opacity-60"
                                >
                                    {dict.categories[cat]}
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Step 2: Single Cohesive Feature Selector Card (hairline dividers instead of nested cards) */}
            {selectedCat && (
                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.border,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="rounded-3xl border overflow-hidden"
                >
                    <div
                        className="px-4 sm:px-6 py-3.5 border-b"
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.surfaceLow }}
                    >
                        <h2 className="font-display text-sm font-bold" style={{ color: activeStyle.text }}>
                            {isMultiScope ? navUi.stepFeatures : dict.ui.attributesLabel}
                        </h2>
                    </div>

                    <div className="divide-y" style={{ borderColor: activeStyle.border }}>
                        {fields.map((field) => {
                            const st = validated[field.key];
                            return (
                                <div
                                    key={field.key}
                                    style={{
                                        borderColor: activeStyle.border,
                                        backgroundColor:
                                            st === true
                                                ? activeStyle.successBg
                                                : st === false
                                                    ? activeStyle.dangerBg
                                                    : "transparent",
                                    }}
                                    className={`px-4 sm:px-6 py-3 flex flex-col gap-2.5 transition-colors ${
                                        shakeKey === field.key ? "animate-shake" : ""
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                                        <span>{field.label}</span>
                                        {st === true && (
                                            <span style={{ color: activeStyle.successText }} className="text-xs font-bold">
                                                ✓ {dict.ui.correctLabel}
                                            </span>
                                        )}
                                        {st === false && (
                                            <span style={{ color: activeStyle.dangerText }} className="text-xs font-bold">
                                                ✕ {dict.ui.incorrectLabel}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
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
                                                            : isM3
                                                                ? "transparent"
                                                                : activeStyle.border,
                                                    }}
                                                    className="min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-medium cursor-pointer transition-colors hover:opacity-90 disabled:opacity-65"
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

                    <div
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.surfaceLow }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-4 sm:px-6 py-4 border-t"
                    >
                        {status === "playing" ? (
                            <>
                                <button
                                    type="button"
                                    onClick={handleReveal}
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold cursor-pointer hover:opacity-85"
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
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold cursor-pointer hover:opacity-90"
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
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold cursor-pointer hover:opacity-85"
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
                                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold cursor-pointer hover:opacity-90"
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
