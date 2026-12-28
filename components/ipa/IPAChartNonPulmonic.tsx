"use client";

import React from "react";
import { useGameConfig } from "@/components/GameConfigContext";
import {
    AFFRICATE_LIGATURE_EXAMPLES,
    EJECTIVE_MARK_EXAMPLE,
    NON_PULMONIC_CONSONANTS,
    OTHER_SYMBOLS,
    type IPANonPulmonicConsonant,
    type IPAOtherSymbol,
} from "@/lib/games/data/ipa";
import type { IPALocaleDict } from "@/lib/games/ipa-i18n";

interface IPAChartNonPulmonicProps {
    dict: IPALocaleDict;
    onSelect: (item: IPANonPulmonicConsonant | IPAOtherSymbol) => void;
    highlightCorrectId?: string | null;
    highlightWrongId?: string | null;
    selectedId?: string | null;
    matchedIds?: Set<string>;
    showOther?: boolean;
    hideLabels?: boolean;
}

export function IPAChartNonPulmonic({
    dict,
    onSelect,
    highlightCorrectId,
    highlightWrongId,
    selectedId,
    matchedIds,
    showOther = true,
    hideLabels = false,
}: IPAChartNonPulmonicProps) {
    const { activeStyle } = useGameConfig();

    const clicks = NON_PULMONIC_CONSONANTS.filter((c) => c.subtype === "click");
    const implosives = NON_PULMONIC_CONSONANTS.filter((c) => c.subtype === "implosive");
    const ejectives = NON_PULMONIC_CONSONANTS.filter((c) => c.subtype === "ejective");

    const rowStyle = (item: IPANonPulmonicConsonant | IPAOtherSymbol) => {
        const isCorrect = highlightCorrectId === item.id;
        const isWrong = highlightWrongId === item.id;
        const isSelected = selectedId === item.id;
        const isDimmed = matchedIds && !matchedIds.has(item.id);

        let bg = "transparent";
        let color = activeStyle.text;
        let border = "transparent";

        if (isCorrect) {
            bg = activeStyle.successBg;
            color = activeStyle.successText;
            border = activeStyle.successBorder;
        } else if (isWrong) {
            bg = activeStyle.dangerBg;
            color = activeStyle.dangerText;
            border = activeStyle.dangerBorder;
        } else if (isSelected) {
            bg = activeStyle.accentSoft;
            color = activeStyle.accent;
            border = activeStyle.accent;
        }

        return {
            style: { backgroundColor: bg, color, borderColor: border },
            dimmed: Boolean(isDimmed),
        };
    };

    const renderGroup = (title: string, items: IPANonPulmonicConsonant[], ejectiveHeader = false) => (
        <div
            className="flex flex-col rounded-2xl border overflow-hidden"
            style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.card }}
        >
            <div
                style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.text }}
                className="border-b px-3 py-2 text-xs font-bold text-center"
            >
                {hideLabels ? "—" : title}
            </div>
            <div
                className={
                    hideLabels
                        ? "flex flex-wrap items-center justify-center gap-1.5 p-2.5"
                        : "flex flex-col divide-y p-1.5 gap-0.5"
                }
                style={{ borderColor: activeStyle.border }}
            >
                {ejectiveHeader && !hideLabels && (
                    <div className="flex items-center gap-3 px-2.5 py-1.5 text-xs" style={{ color: activeStyle.textMuted }}>
                        <span className="font-ipa text-lg font-bold w-8 text-center" style={{ color: activeStyle.text }}>
                            {EJECTIVE_MARK_EXAMPLE}
                        </span>
                        <span>{dict.notes.ejectiveExamples}</span>
                    </div>
                )}
                {items.map((item) => {
                    const st = rowStyle(item);
                    const placeLabel = dict.nonPulmonicPlaces[item.placeKey] || item.placeKey;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSelect(item)}
                            aria-label={hideLabels ? item.symbol : `${item.symbol}: ${placeLabel}`}
                            style={st.style}
                            className={`flex items-center rounded-xl border transition-colors cursor-pointer hover:opacity-85 ${
                                hideLabels
                                    ? "justify-center h-11 w-11 p-0"
                                    : "gap-3 px-2.5 py-2 text-left"
                            } ${st.dimmed ? "opacity-25" : "opacity-100"}`}
                        >
                            <span className="font-ipa text-xl font-medium w-8 text-center shrink-0">
                                {item.symbol}
                            </span>
                            {!hideLabels && <span className="text-xs font-semibold">{placeLabel}</span>}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-5 w-full">
            <div className="flex flex-col gap-2.5">
                <h3 className="text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
                    {dict.ui.nonPulmonicTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {renderGroup(dict.ui.clicksTitle, clicks)}
                    {renderGroup(dict.ui.implosivesTitle, implosives)}
                    {renderGroup(dict.ui.ejectivesTitle, ejectives, true)}
                </div>
            </div>

            {showOther && (
                <div className="flex flex-col gap-2.5">
                    <h3 className="text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
                        {dict.ui.otherTitle}
                    </h3>
                    <div
                        className="rounded-2xl border p-3 sm:p-4"
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.card }}
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {OTHER_SYMBOLS.map((item) => {
                                const st = rowStyle(item);
                                const name = dict.otherNames[item.labelKey] || item.labelKey;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => onSelect(item)}
                                        style={st.style}
                                        className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer hover:opacity-85 ${
                                            st.dimmed ? "opacity-25" : "opacity-100"
                                        }`}
                                    >
                                        <span className="font-ipa text-xl w-8 text-center shrink-0">
                                            {item.symbol}
                                        </span>
                                        <span className="text-xs font-semibold leading-snug">{name}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div
                            className="mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
                            style={{ borderColor: activeStyle.border, color: activeStyle.textMuted }}
                        >
                            <span>{dict.notes.affricateNote}</span>
                            <div className="flex items-center gap-3 font-ipa text-lg font-medium" style={{ color: activeStyle.text }}>
                                {AFFRICATE_LIGATURE_EXAMPLES.map((ex) => (
                                    <span key={ex.symbol} title={ex.codePoints}>
                                        {ex.symbol}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
