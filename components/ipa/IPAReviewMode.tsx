"use client";

import React, { useState, useMemo } from "react";
import { RotateCcw, Eye, CheckCircle2 } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { ALL_IPA_ITEMS, type IPAItem } from "@/lib/games/data/ipa";
import { getArticulatoryNote, getSymbolExamples } from "@/lib/games/data/ipa-notes";
import {
    buildReviewQueue,
    formatSRSInterval,
    reviewSRSCard,
    type SRSMap,
    type SRSQuality,
} from "@/lib/games/ipa-srs";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import type { IPAToolsDict } from "@/lib/games/ipa-tools-i18n";
import { IPASymbol } from "./IPASymbol";
import { ToneContourSvg } from "./ToneContourSvg";

interface IPAReviewModeProps {
    dict: IPALocaleDict;
    toolsDict: IPAToolsDict;
    lang: GameLanguage;
    srs: SRSMap;
    itemStats: Record<string, { attempts: number; correct: number }>;
    showBrackets: boolean;
    onRateCard: (itemId: string, quality: SRSQuality) => void;
}

export function IPAReviewMode({
    dict,
    toolsDict,
    lang,
    srs,
    itemStats,
    showBrackets,
    onRateCard,
}: IPAReviewModeProps) {
    const { activeStyle } = useGameConfig();

    const [sessionSeed, setSessionSeed] = useState(0);
    const [queueIds, setQueueIds] = useState<string[]>(() =>
        buildReviewQueue(ALL_IPA_ITEMS, srs, itemStats, 12).map((i) => i.id)
    );
    const [index, setIndex] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [reviewedCount, setReviewedCount] = useState(0);

    const itemMap = useMemo(
        () => new Map<string, IPAItem>(ALL_IPA_ITEMS.map((i) => [i.id, i])),
        []
    );

    const currentItem = queueIds[index] ? itemMap.get(queueIds[index]) ?? null : null;
    const isFinished = queueIds.length > 0 && index >= queueIds.length;

    const handleRestart = () => {
        const nextIds = buildReviewQueue(ALL_IPA_ITEMS, srs, itemStats, 12).map((i) => i.id);
        setQueueIds(nextIds);
        setIndex(0);
        setRevealed(false);
        setReviewedCount(0);
        setSessionSeed((s) => s + 1);
    };

    const handleGrade = (quality: SRSQuality) => {
        if (!currentItem) return;
        onRateCard(currentItem.id, quality);
        setReviewedCount((c) => c + 1);
        setRevealed(false);
        setIndex((i) => i + 1);
    };

    if (queueIds.length === 0) {
        return (
            <section
                key={`empty-${sessionSeed}`}
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-3xl border py-12 px-6 text-center"
            >
                <CheckCircle2 className="h-9 w-9" style={{ color: activeStyle.successText }} />
                <h2 className="text-lg font-bold">{toolsDict.reviewEmptyTitle}</h2>
                <p style={{ color: activeStyle.textMuted }} className="text-sm max-w-md leading-relaxed">
                    {toolsDict.reviewEmptyDesc}
                </p>
                <button
                    type="button"
                    onClick={handleRestart}
                    style={{
                        backgroundColor: activeStyle.surfaceMuted,
                        borderColor: activeStyle.border,
                        color: activeStyle.text,
                    }}
                    className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 text-xs font-bold cursor-pointer hover:opacity-85"
                >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{toolsDict.reviewStartAgain}</span>
                </button>
            </section>
        );
    }

    if (isFinished) {
        return (
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-3xl border py-12 px-6 text-center"
            >
                <CheckCircle2 className="h-9 w-9" style={{ color: activeStyle.successText }} />
                <h2 className="text-lg font-bold">{toolsDict.reviewDoneTitle}</h2>
                <p style={{ color: activeStyle.textMuted }} className="text-sm max-w-md leading-relaxed">
                    {toolsDict.reviewDoneDesc(reviewedCount)}
                </p>
                <button
                    type="button"
                    onClick={handleRestart}
                    style={{
                        backgroundColor: activeStyle.accent,
                        color: activeStyle.btnText,
                    }}
                    className="mt-1 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 text-sm font-bold cursor-pointer hover:opacity-90"
                >
                    <RotateCcw className="h-4 w-4" />
                    <span>{toolsDict.reviewStartAgain}</span>
                </button>
            </section>
        );
    }

    if (!currentItem) return null;

    const fullName = getIPAFullName(currentItem, dict, lang);
    const articNote = getArticulatoryNote(currentItem, lang);
    const examples = getSymbolExamples(currentItem);
    const existingCard = srs[currentItem.id];

    const previewButtons: { quality: SRSQuality; label: string; color: string; bg: string; border: string }[] = [
        {
            quality: "again",
            label: toolsDict.reviewAgain,
            color: activeStyle.dangerText,
            bg: activeStyle.dangerBg,
            border: activeStyle.dangerBorder,
        },
        {
            quality: "hard",
            label: toolsDict.reviewHard,
            color: activeStyle.warningText,
            bg: activeStyle.warningBg,
            border: activeStyle.warningBorder,
        },
        {
            quality: "good",
            label: toolsDict.reviewGood,
            color: activeStyle.successText,
            bg: activeStyle.successBg,
            border: activeStyle.successBorder,
        },
        {
            quality: "easy",
            label: toolsDict.reviewEasy,
            color: activeStyle.accent,
            bg: activeStyle.accentSoft,
            border: activeStyle.accent,
        },
    ];

    return (
        <div className="flex flex-col gap-4 w-full">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold tabular-nums" style={{ color: activeStyle.textMuted }}>
                <span>{toolsDict.reviewTitle}</span>
                <span>
                    {index + 1} / {queueIds.length}
                </span>
            </div>

            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-4 rounded-3xl border py-10 px-6 text-center"
            >
                <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                    {dict.categories[currentItem.category]}
                </span>

                <div className="flex items-center justify-center gap-4">
                    <span className="font-ipa text-7xl font-medium leading-none inline-flex items-center justify-center">
                        <IPASymbol item={currentItem} brackets={showBrackets} />
                    </span>
                    {currentItem.category === "tone" && (
                        <ToneContourSvg tone={currentItem} size={46} className="opacity-85" />
                    )}
                </div>

                {revealed && (
                    <div className="flex flex-col items-center gap-3 w-full max-w-lg pt-2 border-t" style={{ borderColor: activeStyle.border }}>
                        <p className="text-lg font-bold pt-2">{fullName}</p>
                        {articNote && (
                            <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm leading-relaxed">
                                {articNote}
                            </p>
                        )}
                        {examples.length > 0 && (
                            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
                                {examples.map((ex) => (
                                    <span key={`${ex.lang}-${ex.word}`} className="inline-flex items-center gap-1.5">
                                        <strong style={{ color: activeStyle.accent }}>{ex.lang}</strong>
                                        <span>{ex.word}</span>
                                        <span className="font-ipa" style={{ color: activeStyle.textMuted }}>
                                            {ex.ipa}
                                        </span>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>

            {!revealed ? (
                <button
                    type="button"
                    onClick={() => setRevealed(true)}
                    style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
                >
                    <Eye className="h-4 w-4" />
                    <span>{toolsDict.reviewShowAnswer}</span>
                </button>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {previewButtons.map((btn) => {
                        const preview = reviewSRSCard(existingCard, btn.quality);
                        return (
                            <button
                                key={btn.quality}
                                type="button"
                                onClick={() => handleGrade(btn.quality)}
                                style={{
                                    backgroundColor: btn.bg,
                                    borderColor: btn.border,
                                    color: btn.color,
                                }}
                                className="flex flex-col items-center justify-center gap-0.5 min-h-[58px] rounded-2xl border px-3 py-2 cursor-pointer transition-transform hover:scale-[1.02] active:scale-95"
                            >
                                <span className="text-sm font-bold">{btn.label}</span>
                                <span className="text-[11px] font-semibold opacity-80 tabular-nums">
                                    {formatSRSInterval(preview.intervalDays, lang)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
