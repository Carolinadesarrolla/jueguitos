"use client";

import React from "react";
import { useGameConfig } from "@/components/GameConfigContext";
import {
    DIACRITICS,
    SUPRASEGMENTALS,
    TONES,
    type IPADiacritic,
    type IPASuprasegmental,
    type IPATone,
} from "@/lib/games/data/ipa";
import type { IPALocaleDict } from "@/lib/games/ipa-i18n";
import { IPASymbol } from "./IPASymbol";
import { ToneContourSvg } from "./ToneContourSvg";

interface IPAChartMarksProps {
    dict: IPALocaleDict;
    onSelect: (item: IPADiacritic | IPASuprasegmental | IPATone) => void;
    matchedIds?: Set<string>;
}

export function IPAChartMarks({ dict, onSelect, matchedIds }: IPAChartMarksProps) {
    const { activeStyle } = useGameConfig();

    const levelTones = TONES.filter((t) => t.toneGroup === "level");
    const contourTones = TONES.filter((t) => t.toneGroup === "contour");

    const isVisible = (id: string) => !matchedIds || matchedIds.has(id);

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Diacritics — exact 31 entries from 2020 IPA PDF */}
            <div className="flex flex-col gap-2.5">
                <h3 className="text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
                    {dict.ui.diacriticsTitle} ({DIACRITICS.length})
                </h3>
                <div
                    className="rounded-2xl border p-3 sm:p-4"
                    style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.card }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                        {DIACRITICS.map((d) => {
                            const name = dict.diacriticNames[d.labelKey] || d.labelKey;
                            const dimmed = !isVisible(d.id);
                            return (
                                <button
                                    key={d.id}
                                    type="button"
                                    onClick={() => onSelect(d)}
                                    style={{
                                        borderColor: activeStyle.border,
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                    }}
                                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-opacity cursor-pointer hover:opacity-80 ${
                                        dimmed ? "opacity-25" : "opacity-100"
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="font-ipa text-xl w-8 h-7 inline-flex items-center justify-center shrink-0">
                                            <IPASymbol item={d} />
                                        </span>
                                        <span className="text-xs font-semibold leading-snug">
                                            {name}
                                        </span>
                                    </div>
                                    <span
                                        className="font-ipa text-sm font-medium shrink-0"
                                        style={{ color: activeStyle.textMuted }}
                                    >
                                        {d.example}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p
                        style={{ color: activeStyle.textMuted, borderColor: activeStyle.border }}
                        className="mt-3 pt-2.5 border-t text-xs text-center font-ipa"
                    >
                        {dict.notes.diacriticTopNote}
                    </p>
                </div>
            </div>

            {/* Suprasegmentals & Tones split row */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-5">
                {/* Suprasegmentals — exact 9 entries */}
                <div className="flex flex-col gap-2.5">
                    <h3 className="text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
                        {dict.ui.suprasegmentalsTitle} ({SUPRASEGMENTALS.length})
                    </h3>
                    <div
                        className="rounded-2xl border p-3 flex flex-col gap-1.5 h-full"
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.card }}
                    >
                        {SUPRASEGMENTALS.map((s) => {
                            const name = dict.suprasegmentalNames[s.labelKey] || s.labelKey;
                            const dimmed = !isVisible(s.id);
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => onSelect(s)}
                                    style={{
                                        borderColor: activeStyle.border,
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                    }}
                                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-opacity cursor-pointer hover:opacity-80 ${
                                        dimmed ? "opacity-25" : "opacity-100"
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="font-ipa text-xl w-8 h-7 inline-flex items-center justify-center shrink-0">
                                            <IPASymbol item={s} />
                                        </span>
                                        <span className="text-xs font-semibold leading-snug">
                                            {name}
                                        </span>
                                    </div>
                                    <span
                                        className="font-ipa text-sm shrink-0"
                                        style={{ color: activeStyle.textMuted }}
                                    >
                                        {s.example}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tones & Word Accents — exact 14 entries */}
                <div className="flex flex-col gap-2.5">
                    <h3 className="text-sm font-bold tracking-tight" style={{ color: activeStyle.text }}>
                        {dict.ui.tonesTitle} ({TONES.length})
                    </h3>
                    <div
                        className="rounded-2xl border p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 h-full"
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.card }}
                    >
                        <div className="flex flex-col gap-1.5">
                            <span
                                className="text-[11px] font-bold px-1"
                                style={{ color: activeStyle.textMuted }}
                            >
                                {dict.ui.levelTitle}
                            </span>
                            {levelTones.map((t) => {
                                const name = dict.toneNames[t.labelKey] || t.labelKey;
                                const dimmed = !isVisible(t.id);
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => onSelect(t)}
                                        style={{
                                            borderColor: activeStyle.border,
                                            backgroundColor: activeStyle.surfaceMuted,
                                            color: activeStyle.text,
                                        }}
                                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-opacity cursor-pointer hover:opacity-80 ${
                                            dimmed ? "opacity-25" : "opacity-100"
                                        }`}
                                    >
                                        <span className="font-ipa text-lg w-6 text-center shrink-0">
                                            {t.display}
                                        </span>
                                        <ToneContourSvg tone={t} size={22} className="shrink-0 opacity-85" />
                                        <span className="text-xs font-semibold leading-tight">
                                            {name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <span
                                className="text-[11px] font-bold px-1"
                                style={{ color: activeStyle.textMuted }}
                            >
                                {dict.ui.contourTitle}
                            </span>
                            {contourTones.map((t) => {
                                const name = dict.toneNames[t.labelKey] || t.labelKey;
                                const dimmed = !isVisible(t.id);
                                return (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => onSelect(t)}
                                        style={{
                                            borderColor: activeStyle.border,
                                            backgroundColor: activeStyle.surfaceMuted,
                                            color: activeStyle.text,
                                        }}
                                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-opacity cursor-pointer hover:opacity-80 ${
                                            dimmed ? "opacity-25" : "opacity-100"
                                        }`}
                                    >
                                        <span className="font-ipa text-lg w-6 text-center shrink-0">
                                            {t.display}
                                        </span>
                                        <ToneContourSvg tone={t} size={22} className="shrink-0 opacity-85" />
                                        <span className="text-xs font-semibold leading-tight">
                                            {name}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
