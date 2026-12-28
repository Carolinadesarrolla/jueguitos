"use client";

import React from "react";
import { useGameConfig } from "@/components/GameConfigContext";
import { VOWELS, type IPAVowel } from "@/lib/games/data/ipa";
import type { IPALocaleDict } from "@/lib/games/ipa-i18n";

interface IPAVowelTrapezoidProps {
    dict: IPALocaleDict;
    onSelect: (vowel: IPAVowel) => void;
    highlightCorrectId?: string | null;
    highlightWrongId?: string | null;
    selectedId?: string | null;
    matchedIds?: Set<string>;
    showLegend?: boolean;
    showTooltips?: boolean;
    hideLabels?: boolean;
}

/** Authentic 2020 IPA vowel trapezoid with clean spacing, compact glyphs, and optional blindfold mode */
export function IPAVowelTrapezoid({
    dict,
    onSelect,
    highlightCorrectId,
    highlightWrongId,
    selectedId,
    matchedIds,
    showLegend = true,
    showTooltips = true,
    hideLabels = false,
}: IPAVowelTrapezoidProps) {
    const { activeStyle } = useGameConfig();

    const getOffsetX = (vowel: IPAVowel): number => {
        if (vowel.pairSide === "left") return -22;
        if (vowel.pairSide === "right") return 22;
        return 0;
    };

    // Unique dot locations matching PDF coordinates
    const dotLocations = Array.from(
        new Map(
            VOWELS.filter((v) => v.pairSide === "left" || v.pairSide === "right").map((v) => [
                `${v.x},${v.y}`,
                { x: v.x, y: v.y },
            ])
        ).values()
    );

    const rowLabels = [
        { y: 44, label: dict.heights.close },
        { y: 128, label: dict.heights.close_mid },
        { y: 212, label: dict.heights.open_mid },
        { y: 296, label: dict.heights.open },
    ];

    // Expanded viewBox: left margin for height labels when visible, symmetric padding when hidden
    const vbMinX = hideLabels ? 20 : -76;
    const vbWidth = hideLabels ? 490 : 586;
    const vbHeight = 340;

    return (
        <div className="flex flex-col gap-2.5 w-full">
            <div
                className="w-full overflow-x-auto rounded-2xl border p-3 sm:p-5"
                style={{
                    borderColor: activeStyle.border,
                    backgroundColor: activeStyle.card,
                }}
            >
                <div
                    className={`relative mx-auto w-full min-w-[420px] ${hideLabels ? "max-w-[560px]" : "max-w-[680px]"}`}
                    style={{ aspectRatio: `${vbWidth} / ${vbHeight}` }}
                >
                    {/* Structural SVG trapezoid matching the 2020 IPA PDF */}
                    <svg
                        viewBox={`${vbMinX} 0 ${vbWidth} ${vbHeight}`}
                        className="absolute inset-0 h-full w-full pointer-events-none"
                        aria-hidden="true"
                    >
                        {/* Backness column headers */}
                        {!hideLabels && (
                            <>
                                <text x="80" y="18" textAnchor="middle" fill={activeStyle.text} fontSize="13" fontWeight="700">
                                    {dict.backness.front}
                                </text>
                                <text x="265" y="18" textAnchor="middle" fill={activeStyle.text} fontSize="13" fontWeight="700">
                                    {dict.backness.central}
                                </text>
                                <text x="450" y="18" textAnchor="middle" fill={activeStyle.text} fontSize="13" fontWeight="700">
                                    {dict.backness.back}
                                </text>
                            </>
                        )}

                        {/* Trapezoid outline & internal grid */}
                        <g stroke={activeStyle.border} strokeWidth="1.75" fill="none">
                            {/* Outer quad */}
                            <polygon points="80,44 450,44 450,296 220,296" />
                            {/* Central vertical line */}
                            <line x1="265" y1="44" x2="335" y2="296" />
                            {/* Horizontal height lines */}
                            <line x1="127" y1="128" x2="450" y2="128" />
                            <line x1="173" y1="212" x2="450" y2="212" />
                        </g>

                        {/* Crisp small dots between paired vowels */}
                        {dotLocations.map((d) => (
                            <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="2.6" fill={activeStyle.textMuted} />
                        ))}

                        {/* Height labels along left edge */}
                        {!hideLabels &&
                            rowLabels.map((r) => (
                                <text
                                    key={r.y}
                                    x={26}
                                    y={r.y + 4}
                                    textAnchor="end"
                                    fill={activeStyle.textMuted}
                                    fontSize="11.5"
                                    fontWeight="700"
                                >
                                    {r.label}
                                </text>
                            ))}
                    </svg>

                    {/* Compact borderless glyph buttons positioned over SVG coordinates */}
                    {VOWELS.map((v) => {
                        const px = ((v.x + getOffsetX(v) - vbMinX) / vbWidth) * 100;
                        const py = (v.y / vbHeight) * 100;
                        const isCorrect = highlightCorrectId === v.id;
                        const isWrong = highlightWrongId === v.id;
                        const isSelected = selectedId === v.id;
                        const isDimmed = matchedIds && !matchedIds.has(v.id);
                        const isMatchedHighlight = matchedIds && matchedIds.has(v.id);
                        const hasState = isCorrect || isWrong || isSelected || isMatchedHighlight;

                        let bg = activeStyle.card;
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
                        } else if (isMatchedHighlight) {
                            bg = activeStyle.accentSoft;
                            color = activeStyle.text;
                            border = activeStyle.accent;
                        }

                        const fullLabel = `${v.symbol}: ${dict.heights[v.height]} ${dict.backness[v.backness]} ${dict.rounding[v.rounding]}`;

                        return (
                            <button
                                key={v.id}
                                type="button"
                                onClick={() => onSelect(v)}
                                aria-label={showTooltips ? fullLabel : v.symbol}
                                title={showTooltips ? fullLabel : undefined}
                                style={{
                                    left: `${px}%`,
                                    top: `${py}%`,
                                    backgroundColor: bg,
                                    color,
                                    borderColor: border,
                                }}
                                className={`font-ipa absolute -translate-x-1/2 -translate-y-1/2 inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full text-base sm:text-[19px] leading-none font-medium cursor-pointer transition-all hover:scale-110 hover:ring-1 hover:ring-current/30 focus-visible:outline-2 ${
                                    hasState ? "border shadow-xs" : "border border-transparent"
                                } ${isDimmed ? "opacity-20" : "opacity-100"}`}
                            >
                                {v.symbol}
                            </button>
                        );
                    })}
                </div>
            </div>
            {showLegend && !hideLabels && (
                <p
                    style={{ color: activeStyle.textMuted }}
                    className="text-xs leading-relaxed text-center px-2"
                >
                    {dict.notes.vowelLegend}
                </p>
            )}
        </div>
    );
}
