"use client";

import React from "react";
import { useGameConfig } from "@/components/GameConfigContext";
import {
    CORONAL_MERGED_MANNERS,
    IPA_MANNERS,
    IPA_PLACES,
    type IPAManner,
    type IPAPlace,
    type IPAPulmonicConsonant,
} from "@/lib/games/data/ipa";
import { getPulmonicCell, isCellShaded } from "@/lib/games/ipa";
import type { IPALocaleDict } from "@/lib/games/ipa-i18n";

interface IPAChartPulmonicProps {
    dict: IPALocaleDict;
    onSelect: (item: IPAPulmonicConsonant) => void;
    highlightCorrectId?: string | null;
    highlightWrongId?: string | null;
    selectedId?: string | null;
    matchedIds?: Set<string>;
    compact?: boolean;
    showLegend?: boolean;
    showTooltips?: boolean;
    hideLabels?: boolean;
}

export function IPAChartPulmonic({
    dict,
    onSelect,
    highlightCorrectId,
    highlightWrongId,
    selectedId,
    matchedIds,
    compact = false,
    showLegend = true,
    showTooltips = true,
    hideLabels = false,
}: IPAChartPulmonicProps) {
    const { activeStyle, themeMode } = useGameConfig();
    const shadedFill = themeMode === "dark" ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.11)";

    const renderButton = (item: IPAPulmonicConsonant) => {
        const isCorrect = highlightCorrectId === item.id;
        const isWrong = highlightWrongId === item.id;
        const isSelected = selectedId === item.id;
        const isDimmed = matchedIds && !matchedIds.has(item.id);

        let bg = "transparent";
        let color = activeStyle.text;
        let ring = "transparent";

        if (isCorrect) {
            bg = activeStyle.successBg;
            color = activeStyle.successText;
            ring = activeStyle.successBorder;
        } else if (isWrong) {
            bg = activeStyle.dangerBg;
            color = activeStyle.dangerText;
            ring = activeStyle.dangerBorder;
        } else if (isSelected) {
            bg = activeStyle.accentSoft;
            color = activeStyle.accent;
            ring = activeStyle.accent;
        }

        const fullLabel = `${item.symbol}: ${dict.manners[item.manner]} ${dict.places[item.place]} ${dict.voicing[item.voicing]}`;

        return (
            <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                aria-label={showTooltips ? fullLabel : item.symbol}
                title={showTooltips ? fullLabel : undefined}
                style={{
                    backgroundColor: bg,
                    color,
                    borderColor: ring !== "transparent" ? ring : "transparent",
                }}
                className={`font-ipa inline-flex items-center justify-center rounded-lg border transition-all cursor-pointer hover:opacity-80 focus-visible:outline-2 ${
                    compact
                        ? "h-8 min-w-[24px] px-1 text-base sm:text-lg"
                        : "h-9 min-w-[28px] px-1.5 text-lg sm:text-xl"
                } ${isDimmed ? "opacity-20" : "opacity-100"}`}
            >
                {item.symbol}
            </button>
        );
    };

    const renderCellContent = (manner: IPAManner, place: IPAPlace, isCoronalSpan = false) => {
        const cell = getPulmonicCell(manner, place);
        const fullShaded = isCellShaded(manner, place);
        const voicedShaded = !fullShaded && isCellShaded(manner, place, "voiced");

        if (fullShaded) {
            return (
                <div
                    className="h-full w-full min-h-[38px]"
                    style={{ backgroundColor: shadedFill }}
                    aria-hidden="true"
                />
            );
        }

        return (
            <div
                className={`grid grid-cols-2 items-center h-full min-h-[38px] ${
                    isCoronalSpan ? "px-1" : "px-0.5"
                }`}
            >
                <div className="flex items-center justify-center">
                    {cell.voiceless ? renderButton(cell.voiceless) : null}
                </div>
                <div
                    className="flex items-center justify-center h-full rounded-r-[4px]"
                    style={voicedShaded ? { backgroundColor: shadedFill } : undefined}
                >
                    {cell.voiced ? renderButton(cell.voiced) : null}
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-2.5 w-full">
            <div
                className="w-full overflow-x-auto rounded-2xl border"
                style={{
                    borderColor: activeStyle.border,
                    backgroundColor: activeStyle.card,
                }}
            >
                <table className="w-full border-collapse text-xs min-w-[780px]">
                    <thead>
                        <tr style={{ backgroundColor: activeStyle.surfaceMuted }}>
                            <th
                                style={{
                                    borderColor: activeStyle.border,
                                    color: activeStyle.textMuted,
                                }}
                                className="border-b border-r px-2.5 py-2.5 text-left font-bold whitespace-nowrap sticky left-0 z-10"
                            >
                                <span
                                    className="px-1 py-0.5 rounded"
                                    style={{ backgroundColor: activeStyle.surfaceMuted }}
                                >
                                    {dict.ui.pulmonicTitle}
                                </span>
                            </th>
                            {IPA_PLACES.map((place) => (
                                <th
                                    key={place}
                                    style={{
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className="border-b border-r last:border-r-0 px-1.5 py-2.5 text-center font-bold text-[11px] leading-tight whitespace-nowrap"
                                >
                                    {hideLabels ? "·" : dict.places[place]}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {IPA_MANNERS.map((manner) => {
                            const mergedCoronal = CORONAL_MERGED_MANNERS.includes(manner);
                            return (
                                <tr key={manner} className="group">
                                    <th
                                        scope="row"
                                        style={{
                                            borderColor: activeStyle.border,
                                            backgroundColor: activeStyle.surfaceMuted,
                                            color: activeStyle.text,
                                        }}
                                        className="border-b group-last:border-b-0 border-r px-2.5 py-1 text-left text-[11px] font-bold whitespace-nowrap sticky left-0 z-10"
                                    >
                                        {hideLabels ? "—" : dict.manners[manner]}
                                    </th>
                                    {IPA_PLACES.map((place) => {
                                        if (mergedCoronal && (place === "dental" || place === "postalveolar")) {
                                            return null;
                                        }
                                        if (mergedCoronal && place === "alveolar") {
                                            return (
                                                <td
                                                    key={place}
                                                    colSpan={3}
                                                    style={{ borderColor: activeStyle.border }}
                                                    className="border-b group-last:border-b-0 border-r p-0 align-middle"
                                                >
                                                    <div className="flex items-center justify-center h-full min-h-[38px]">
                                                        {renderCellContent(manner, "alveolar", true)}
                                                    </div>
                                                </td>
                                            );
                                        }
                                        return (
                                            <td
                                                key={place}
                                                style={{ borderColor: activeStyle.border }}
                                                className="border-b group-last:border-b-0 border-r last:border-r-0 p-0 align-middle"
                                            >
                                                {renderCellContent(manner, place)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {showLegend && !hideLabels && (
                <p
                    style={{ color: activeStyle.textMuted }}
                    className="text-xs leading-relaxed text-center px-2"
                >
                    {dict.notes.pulmonicLegend}
                </p>
            )}
        </div>
    );
}
