"use client";

import React from "react";
import { Copy, Play } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { GameModal } from "@/components/game/GameModal";
import type { GameLanguage } from "@/components/LanguageProvider";
import type { IPACategory, IPAItem } from "@/lib/games/data/ipa";
import { getArticulatoryNote, getSymbolExamples } from "@/lib/games/data/ipa-notes";
import { computeItemMastery } from "@/lib/games/adaptive";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import { IPA_TOOLS_I18N } from "@/lib/games/ipa-tools-i18n";
import { IPASymbol } from "./IPASymbol";
import { ToneContourSvg } from "./ToneContourSvg";

interface IPASymbolModalProps {
    item: IPAItem | null;
    dict: IPALocaleDict;
    lang: GameLanguage;
    weights: Record<string, number>;
    onClose: () => void;
    onCopy: (symbol: string) => void;
    onPracticeCategory: (cat: IPACategory) => void;
}

export function IPASymbolModal({
    item,
    dict,
    lang,
    weights,
    onClose,
    onCopy,
    onPracticeCategory,
}: IPASymbolModalProps) {
    const { activeStyle } = useGameConfig();
    if (!item) return null;

    const fullName = getIPAFullName(item, dict, lang);
    const toolsDict = IPA_TOOLS_I18N[lang] || IPA_TOOLS_I18N.es;
    const masteryPct = computeItemMastery(weights[item.id]);
    const articNote = getArticulatoryNote(item, lang);
    const langExamples = getSymbolExamples(item);

    const rows: { label: string; value: string }[] = [
        { label: dict.ui.typePrompt, value: dict.categories[item.category] },
        { label: dict.ui.codePoint, value: item.codePoints },
    ];

    if (item.category === "pulmonic") {
        rows.push(
            { label: dict.ui.placeLabel, value: dict.places[item.place] },
            { label: dict.ui.mannerLabel, value: dict.manners[item.manner] },
            { label: dict.ui.voicingLabel, value: dict.voicing[item.voicing] }
        );
    } else if (item.category === "non_pulmonic") {
        rows.push(
            { label: dict.ui.subtypeLabel, value: dict.nonPulmonicClasses[item.subtype] },
            { label: dict.ui.placeLabel, value: dict.nonPulmonicPlaces[item.placeKey] || item.placeKey },
            { label: dict.ui.voicingLabel, value: dict.voicing[item.voicing] }
        );
    } else if (item.category === "vowel") {
        rows.push(
            { label: dict.ui.heightLabel, value: dict.heights[item.height] },
            { label: dict.ui.backnessLabel, value: dict.backness[item.backness] },
            { label: dict.ui.roundingLabel, value: dict.rounding[item.rounding] }
        );
    } else if (item.category === "other") {
        rows.push(
            { label: dict.ui.placeLabel, value: dict.otherPlaces[item.placeGroup] || item.placeGroup },
            { label: dict.ui.mannerLabel, value: dict.otherManners[item.mannerGroup] || item.mannerGroup },
            { label: dict.ui.voicingLabel, value: dict.voicing[item.voicing] }
        );
    } else if (item.category === "diacritic") {
        rows.push(
            { label: dict.ui.subtypeLabel, value: dict.diacriticGroups[item.group] },
            { label: dict.ui.exampleLabel, value: item.example }
        );
        if (item.noteKey) {
            rows.push({
                label: toolsDict.noteLabel,
                value: dict.notes[item.noteKey as keyof typeof dict.notes] || "",
            });
        }
    } else if (item.category === "suprasegmental") {
        rows.push({ label: dict.ui.exampleLabel, value: item.example });
    } else if (item.category === "tone") {
        rows.push({ label: dict.ui.subtypeLabel, value: dict.toneGroups[item.toneGroup] });
        if (item.bar) {
            rows.push({ label: dict.ui.exampleLabel, value: `${item.display}  ${item.bar}` });
        }
    }

    const copyValue =
        item.category === "pulmonic" ||
        item.category === "non_pulmonic" ||
        item.category === "other" ||
        item.category === "vowel"
            ? item.symbol
            : item.mark;

    return (
        <GameModal
            open={Boolean(item)}
            onClose={onClose}
            title={dict.ui.symbolDetails}
            closeLabel={dict.ui.btnClose}
        >
            <div className="flex flex-col items-center gap-3">
                <div
                    className="flex items-center justify-center gap-4 w-full rounded-2xl border py-4 px-4"
                    style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.surfaceMuted }}
                >
                    <span className="font-ipa text-5xl font-medium leading-none inline-flex items-center justify-center">
                        <IPASymbol item={item} />
                    </span>
                    {item.category === "tone" && (
                        <ToneContourSvg tone={item} size={42} className="opacity-90" />
                    )}
                </div>

                <p className="text-center text-base font-bold leading-snug">{fullName}</p>

                <div
                    className="w-full rounded-2xl border divide-y text-sm"
                    style={{ borderColor: activeStyle.border }}
                >
                    {rows.map((r) => (
                        <div
                            key={r.label}
                            className="flex items-center justify-between gap-4 px-3.5 py-2"
                            style={{ borderColor: activeStyle.border }}
                        >
                            <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                                {r.label}
                            </span>
                            <span className="font-ipa text-xs sm:text-sm font-bold text-right tabular-nums">
                                {r.value}
                            </span>
                        </div>
                    ))}
                    <div
                        className="flex items-center justify-between gap-4 px-3.5 py-2"
                        style={{ borderColor: activeStyle.border }}
                    >
                        <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                            {dict.ui.masteryLabel}
                        </span>
                        <span className="text-xs font-bold tabular-nums">{masteryPct}%</span>
                    </div>
                </div>

                {articNote && (
                    <div
                        className="w-full rounded-2xl border px-3.5 py-2.5 text-left"
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.surfaceMuted }}
                    >
                        <span
                            className="block text-[11px] font-bold mb-0.5"
                            style={{ color: activeStyle.textMuted }}
                        >
                            {toolsDict.articulationLabel}
                        </span>
                        <p className="text-xs sm:text-[13px] leading-snug">{articNote}</p>
                    </div>
                )}

                {langExamples.length > 0 && (
                    <div className="w-full flex flex-col gap-1.5 text-left">
                        <span
                            className="text-[11px] font-bold"
                            style={{ color: activeStyle.textMuted }}
                        >
                            {toolsDict.examplesByLangLabel}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {langExamples.map((ex) => (
                                <div
                                    key={`${ex.lang}-${ex.word}`}
                                    className="flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-xs"
                                    style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.card }}
                                >
                                    <span className="flex items-center gap-2 min-w-0">
                                        <span
                                            className="font-bold text-[11px] shrink-0"
                                            style={{ color: activeStyle.accent }}
                                        >
                                            {ex.lang}
                                        </span>
                                        <span className="font-semibold truncate">{ex.word}</span>
                                    </span>
                                    <span
                                        className="font-ipa text-xs shrink-0"
                                        style={{ color: activeStyle.textMuted }}
                                    >
                                        {ex.ipa}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-1">
                    <button
                        type="button"
                        onClick={() => onCopy(copyValue)}
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            borderColor: activeStyle.border,
                            color: activeStyle.text,
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs sm:text-sm font-bold cursor-pointer hover:opacity-85"
                    >
                        <Copy className="h-4 w-4" />
                        <span>{dict.ui.copySymbol}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            onPracticeCategory(item.category);
                        }}
                        style={{
                            backgroundColor: activeStyle.accent,
                            color: activeStyle.btnText,
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold cursor-pointer hover:opacity-90"
                    >
                        <Play className="h-4 w-4" />
                        <span>{dict.ui.practiceSection}</span>
                    </button>
                </div>
            </div>
        </GameModal>
    );
}
