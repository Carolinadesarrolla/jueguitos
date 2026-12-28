"use client";

import React, { useState } from "react";
import { BookOpen, ArrowLeftRight } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import {
    TRANSCRIPTION_MODE_STATUS,
    type TranscriptionMode,
} from "@/lib/games/ipa-transcription";
import type { IPAToolsDict } from "@/lib/games/ipa-tools-i18n";

interface IPATranscriptionPlaceholderProps {
    toolsDict: IPAToolsDict;
}

export function IPATranscriptionPlaceholder({
    toolsDict,
}: IPATranscriptionPlaceholderProps) {
    const { activeStyle } = useGameConfig();
    const [subMode, setSubMode] = useState<"words" | "pairs">("words");
    const [txMode, setTxMode] = useState<TranscriptionMode>("broad");

    const subOptions: { value: "words" | "pairs"; label: string }[] = [
        { value: "words", label: toolsDict.txWordMode },
        { value: "pairs", label: toolsDict.txPairsMode },
    ];

    const txOptions: { value: TranscriptionMode; label: string }[] = [
        { value: "broad", label: toolsDict.txBroadLabel },
        { value: "narrow", label: toolsDict.txNarrowLabel },
    ];

    return (
        <div className="flex flex-col gap-5 w-full" data-status={TRANSCRIPTION_MODE_STATUS}>
            <div className="flex flex-col gap-3">
                <SegmentedControl
                    options={subOptions}
                    value={subMode}
                    onChange={setSubMode}
                    ariaLabel={toolsDict.transcriptionTitle}
                    size="sm"
                    variant="tabs"
                />
                {subMode === "words" && (
                    <div className="flex items-center">
                        <SegmentedControl
                            options={txOptions}
                            value={txMode}
                            onChange={setTxMode}
                            ariaLabel={toolsDict.txWordMode}
                            size="sm"
                            variant="segmented"
                        />
                    </div>
                )}
            </div>

            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-3.5 rounded-3xl border py-12 px-6 text-center"
            >
                <div
                    style={{ backgroundColor: activeStyle.accentSoft, color: activeStyle.onAccentSoft }}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl"
                >
                    {subMode === "words" ? (
                        <BookOpen className="h-6 w-6" />
                    ) : (
                        <ArrowLeftRight className="h-6 w-6" />
                    )}
                </div>

                <div className="flex flex-col gap-1.5 max-w-md">
                    <span
                        style={{ color: activeStyle.accent }}
                        className="text-xs font-bold tracking-wide"
                    >
                        {toolsDict.comingSoon}
                    </span>
                    <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                        {toolsDict.txSoonHeading}
                    </h2>
                    <p
                        style={{ color: activeStyle.textMuted }}
                        className="text-xs sm:text-sm leading-relaxed"
                    >
                        {toolsDict.txSoonBody}
                    </p>
                </div>

                <span
                    style={{ color: activeStyle.textMuted }}
                    className="text-xs font-semibold pt-1"
                >
                    {toolsDict.txReadyNote}
                </span>
            </section>
        </div>
    );
}
