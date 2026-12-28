"use client";

import React, { useState, useMemo } from "react";
import { Copy, Delete, Undo2, Trash2, Space } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import {
    DIACRITICS,
    NON_PULMONIC_CONSONANTS,
    OTHER_SYMBOLS,
    PULMONIC_CONSONANTS,
    SUPRASEGMENTALS,
    TONES,
    VOWELS,
    type IPACategory,
    type IPAItem,
} from "@/lib/games/data/ipa";
import {
    appendIPAToken,
    applyMarkToLastCluster,
    removeLastCluster,
    wrapTranscription,
    type WrapperMode,
} from "@/lib/games/ipa-keyboard";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import type { IPAToolsDict } from "@/lib/games/ipa-tools-i18n";
import { IPASymbol } from "./IPASymbol";
import { ToneContourSvg } from "./ToneContourSvg";

interface IPAKeyboardViewProps {
    dict: IPALocaleDict;
    toolsDict: IPAToolsDict;
    lang: GameLanguage;
    onCopy: (text: string) => void;
}

const GROUP_ORDER: IPACategory[] = [
    "pulmonic",
    "vowel",
    "non_pulmonic",
    "other",
    "diacritic",
    "suprasegmental",
    "tone",
];

function itemsForCategory(cat: IPACategory): IPAItem[] {
    switch (cat) {
        case "pulmonic":
            return PULMONIC_CONSONANTS;
        case "non_pulmonic":
            return NON_PULMONIC_CONSONANTS;
        case "vowel":
            return VOWELS;
        case "other":
            return OTHER_SYMBOLS;
        case "diacritic":
            return DIACRITICS;
        case "suprasegmental":
            return SUPRASEGMENTALS;
        case "tone":
            return TONES;
    }
}

export function IPAKeyboardView({ dict, toolsDict, lang, onCopy }: IPAKeyboardViewProps) {
    const { activeStyle } = useGameConfig();

    const [text, setText] = useState("");
    const [history, setHistory] = useState<string[]>([]);
    const [wrapper, setWrapper] = useState<WrapperMode>("brackets");
    const [category, setCategory] = useState<IPACategory>("pulmonic");

    const pushText = (next: string) => {
        if (next === text) return;
        setHistory((prev) => [...prev.slice(-29), text]);
        setText(next);
    };

    const handleInsertItem = (item: IPAItem) => {
        if (item.category === "diacritic" || (item.category === "suprasegmental" && item.usesPlaceholder)) {
            pushText(applyMarkToLastCluster(text, item.mark));
            return;
        }
        if (item.category === "suprasegmental" || item.category === "tone") {
            pushText(appendIPAToken(text, item.mark));
            return;
        }
        pushText(appendIPAToken(text, item.symbol));
    };

    const handleUndo = () => {
        if (history.length === 0) return;
        const prev = history[history.length - 1];
        setHistory((h) => h.slice(0, -1));
        setText(prev);
    };

    const handleBackspace = () => {
        if (!text) return;
        pushText(removeLastCluster(text));
    };

    const handleSpace = () => {
        pushText(appendIPAToken(text, " "));
    };

    const handleClear = () => {
        if (!text) return;
        pushText("");
    };

    const formattedOutput = wrapTranscription(text, wrapper);

    const visibleItems = useMemo(() => itemsForCategory(category), [category]);

    const categoryTabs = GROUP_ORDER.map((cat) => ({
        value: cat,
        label: dict.categoriesShort[cat],
    }));

    const wrapperOptions: { value: WrapperMode; label: string }[] = [
        { value: "none", label: toolsDict.kbWrapNone },
        { value: "brackets", label: toolsDict.kbWrapBrackets },
        { value: "slashes", label: toolsDict.kbWrapSlashes },
    ];

    return (
        <div className="flex flex-col gap-4 w-full">
            {/* Live Composition Stage */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col gap-3.5 rounded-3xl border p-4 sm:p-5"
            >
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                        <h2 className="text-base sm:text-lg font-bold tracking-tight">
                            {toolsDict.keyboardTitle}
                        </h2>
                        <p style={{ color: activeStyle.textMuted }} className="text-xs">
                            {toolsDict.kbHint}
                        </p>
                    </div>
                    <SegmentedControl
                        options={wrapperOptions}
                        value={wrapper}
                        onChange={setWrapper}
                        ariaLabel={toolsDict.keyboardTitle}
                        size="sm"
                        variant="segmented"
                        showCheck={false}
                    />
                </div>

                <div
                    style={{
                        backgroundColor: activeStyle.surfaceLow,
                        borderColor: activeStyle.border,
                    }}
                    className="flex min-h-[96px] items-center justify-center rounded-2xl border px-4 py-4 overflow-x-auto"
                >
                    {text ? (
                        <span className="font-ipa text-3xl sm:text-5xl font-medium tracking-wide whitespace-pre">
                            {formattedOutput}
                        </span>
                    ) : (
                        <span style={{ color: activeStyle.textMuted }} className="text-sm text-center">
                            {toolsDict.kbPlaceholder}
                        </span>
                    )}
                </div>

                <div
                    style={{ borderColor: activeStyle.border }}
                    className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t"
                >
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={handleUndo}
                            disabled={history.length === 0}
                            style={{
                                backgroundColor: history.length === 0 ? activeStyle.surfaceHigh : activeStyle.surfaceMuted,
                                borderColor: history.length === 0 ? "transparent" : activeStyle.border,
                                color: history.length === 0 ? activeStyle.textMuted : activeStyle.text,
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed hover:opacity-85 disabled:hover:opacity-100"
                        >
                            <Undo2 className="h-3.5 w-3.5" />
                            <span>{toolsDict.kbUndo}</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleSpace}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold cursor-pointer hover:opacity-85"
                        >
                            <Space className="h-3.5 w-3.5" />
                            <span>{toolsDict.kbSpace}</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleBackspace}
                            disabled={!text}
                            style={{
                                backgroundColor: !text ? activeStyle.surfaceHigh : activeStyle.surfaceMuted,
                                borderColor: !text ? "transparent" : activeStyle.border,
                                color: !text ? activeStyle.textMuted : activeStyle.text,
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed hover:opacity-85 disabled:hover:opacity-100"
                        >
                            <Delete className="h-3.5 w-3.5" />
                            <span>{toolsDict.kbBackspace}</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            disabled={!text}
                            style={{
                                backgroundColor: !text ? activeStyle.surfaceHigh : activeStyle.surfaceMuted,
                                borderColor: !text ? "transparent" : activeStyle.border,
                                color: !text ? activeStyle.textMuted : activeStyle.dangerText,
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed hover:opacity-85 disabled:hover:opacity-100"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>{toolsDict.kbClear}</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => text && onCopy(formattedOutput)}
                        disabled={!text}
                        style={{
                            backgroundColor: !text ? activeStyle.surfaceHigh : activeStyle.accent,
                            color: !text ? activeStyle.textMuted : activeStyle.btnText,
                        }}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-5 text-xs font-bold cursor-pointer disabled:cursor-not-allowed hover:opacity-90 disabled:hover:opacity-100"
                    >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{toolsDict.kbCopy}</span>
                    </button>
                </div>
            </section>

            {/* Symbol Palette Tabs */}
            <div className="overflow-x-auto scrollbar-none pb-0.5">
                <SegmentedControl
                    options={categoryTabs}
                    value={category}
                    onChange={setCategory}
                    ariaLabel={toolsDict.keyboardTitle}
                    size="sm"
                    variant="tabs"
                />
            </div>

            {/* Key Grid */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="rounded-3xl border p-3.5 sm:p-5"
            >
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                    {visibleItems.map((item) => {
                        const fullName = getIPAFullName(item, dict, lang);
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => handleInsertItem(item)}
                                title={fullName}
                                aria-label={fullName}
                                style={{
                                    backgroundColor: activeStyle.surfaceMuted,
                                    borderColor: activeStyle.border,
                                    color: activeStyle.text,
                                }}
                                className="flex flex-col items-center justify-center min-h-[48px] rounded-xl border p-1.5 cursor-pointer transition-all hover:scale-105 hover:opacity-90 active:scale-95"
                            >
                                <span className="font-ipa text-xl sm:text-2xl leading-none font-medium inline-flex items-center justify-center">
                                    <IPASymbol item={item} />
                                </span>
                                {item.category === "tone" && (
                                    <ToneContourSvg tone={item} size={14} className="opacity-70 mt-0.5" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
