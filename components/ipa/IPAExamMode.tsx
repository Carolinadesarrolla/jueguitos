"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Timer, Play, Share2, Check, X, RotateCcw, Flame, BookmarkPlus } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { M3Switch } from "@/components/game/M3Switch";
import type { IPACategory } from "@/lib/games/data/ipa";
import {
    computeExamSummary,
    formatDailyShareText,
    formatElapsedTime,
    generateDailyChallenge,
    generateExamQuestions,
    getDailyDateKey,
    type DailyChallengeRecord,
    type ExamAnswerRecord,
    type ExamQuestion,
} from "@/lib/games/ipa-exam";
import type { GameLanguage } from "@/components/LanguageProvider";
import { getIPAFullName, type IPALocaleDict } from "@/lib/games/ipa-i18n";
import type { IPAToolsDict } from "@/lib/games/ipa-tools-i18n";
import { IPASymbol } from "./IPASymbol";
import { ToneContourSvg } from "./ToneContourSvg";

type ExamTab = "daily" | "custom";
type ExamPhase = "setup" | "running" | "summary";

interface IPAExamModeProps {
    dict: IPALocaleDict;
    toolsDict: IPAToolsDict;
    lang: GameLanguage;
    showBrackets: boolean;
    dailyRecords: Record<string, DailyChallengeRecord>;
    onCompleteDaily: (record: DailyChallengeRecord) => void;
    onQueueMissedForReview: (itemIds: string[]) => void;
    onRecordQuizAnswer: (itemId: string, correct: boolean, hard: boolean) => void;
    onCopy: (text: string) => void;
}

const SECTION_ORDER: IPACategory[] = [
    "pulmonic",
    "non_pulmonic",
    "vowel",
    "other",
    "diacritic",
    "suprasegmental",
    "tone",
];

export function IPAExamMode({
    dict,
    toolsDict,
    lang,
    showBrackets,
    dailyRecords,
    onCompleteDaily,
    onQueueMissedForReview,
    onRecordQuizAnswer,
    onCopy,
}: IPAExamModeProps) {
    const { activeStyle } = useGameConfig();

    const todayKey = useMemo(() => getDailyDateKey(), []);
    const todayRecord = dailyRecords[todayKey];

    const [tab, setTab] = useState<ExamTab>("daily");
    const [phase, setPhase] = useState<ExamPhase>("setup");
    const [length, setLength] = useState<10 | 20 | 30>(10);
    const [timed, setTimed] = useState(true);
    const [hard, setHard] = useState(false);

    const [questions, setQuestions] = useState<ExamQuestion[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [answers, setAnswers] = useState<ExamAnswerRecord[]>([]);
    const [elapsed, setElapsed] = useState(0);
    const [pickedId, setPickedId] = useState<string | null>(null);
    const [queuedMissed, setQueuedMissed] = useState(false);
    const [completedAt, setCompletedAt] = useState<number>(0);

    useEffect(() => {
        if (phase !== "running" || (!timed && tab === "custom")) return;
        const timer = setInterval(() => setElapsed((s) => s + 1), 1000);
        return () => clearInterval(timer);
    }, [phase, timed, tab]);

    const handleStart = () => {
        const qs =
            tab === "daily"
                ? generateDailyChallenge(todayKey, hard)
                : generateExamQuestions({ count: length, hard });
        setQuestions(qs);
        setCurrentIdx(0);
        setAnswers([]);
        setElapsed(0);
        setPickedId(null);
        setQueuedMissed(false);
        setPhase("running");
    };

    const handlePick = (optId: string) => {
        if (pickedId) return;
        const q = questions[currentIdx];
        if (!q) return;
        const correct = optId === q.item.id;
        setPickedId(optId);
        onRecordQuizAnswer(q.item.id, correct, hard);

        const nextAnswers: ExamAnswerRecord[] = [
            ...answers,
            { itemId: q.item.id, category: q.item.category, selectedId: optId, correct },
        ];
        setAnswers(nextAnswers);

        window.setTimeout(() => {
            if (currentIdx + 1 >= questions.length) {
                const now = Date.now();
                setCompletedAt(now);
                setPhase("summary");
                if (tab === "daily") {
                    const summary = computeExamSummary(nextAnswers, elapsed);
                    onCompleteDaily({
                        dateKey: todayKey,
                        correct: summary.correct,
                        total: summary.total,
                        elapsedSeconds: elapsed,
                        hard,
                        completedAt: now,
                    });
                }
            } else {
                setCurrentIdx((i) => i + 1);
                setPickedId(null);
            }
        }, 420);
    };

    const summary = useMemo(
        () => computeExamSummary(answers, elapsed),
        [answers, elapsed]
    );

    const tabs: { value: ExamTab; label: string }[] = [
        { value: "daily", label: toolsDict.examDailyTab },
        { value: "custom", label: toolsDict.examCustomTab },
    ];

    const lengthOptions: { value: "10" | "20" | "30"; label: string }[] = [
        { value: "10", label: "10" },
        { value: "20", label: "20" },
        { value: "30", label: "30" },
    ];

    if (phase === "setup") {
        return (
            <div className="flex flex-col gap-5 w-full">
                <div
                    style={{ borderColor: activeStyle.border }}
                    className="flex items-end justify-between gap-3 border-b"
                >
                    <div className="flex-1 min-w-0">
                        <SegmentedControl
                            options={tabs}
                            value={tab}
                            onChange={setTab}
                            ariaLabel={toolsDict.examTitle}
                            size="sm"
                            variant="tabs"
                            hideBorder
                        />
                    </div>
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold tabular-nums pb-2.5 shrink-0">
                        {todayKey}
                    </span>
                </div>

                <section
                    style={{
                        backgroundColor: activeStyle.card,
                        borderColor: activeStyle.border,
                        boxShadow: activeStyle.elevationCard,
                    }}
                    className="flex flex-col items-center gap-5 rounded-3xl border py-9 px-6 text-center"
                >
                    <div
                        style={{ backgroundColor: activeStyle.accentSoft, color: activeStyle.onAccentSoft }}
                        className="inline-flex h-14 w-14 items-center justify-center rounded-2xl"
                    >
                        <Timer className="h-7 w-7" />
                    </div>
                    <div className="flex flex-col gap-1 max-w-md">
                        <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                            {tab === "daily" ? toolsDict.examDailyTab : toolsDict.examCustomTab}
                        </h2>
                        <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm leading-relaxed">
                            {toolsDict.examSubtitle}
                        </p>
                    </div>

                    {tab === "daily" && todayRecord && (
                        <div
                            style={{
                                backgroundColor: activeStyle.successBg,
                                borderColor: activeStyle.successBorder,
                                color: activeStyle.successText,
                            }}
                            className="rounded-xl border px-4 py-2 text-xs font-bold tabular-nums"
                        >
                            ✓ {toolsDict.examDailyDone}: {todayRecord.correct}/{todayRecord.total} ·{" "}
                            {formatElapsedTime(todayRecord.elapsedSeconds)}
                        </div>
                    )}

                    <div
                        style={{
                            backgroundColor: activeStyle.surfaceLow,
                            borderColor: activeStyle.border,
                        }}
                        className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border px-4 py-3.5 w-full max-w-lg"
                    >
                        {tab === "custom" && (
                            <div className="flex items-center gap-2">
                                <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                                    {toolsDict.examLengthLabel}
                                </span>
                                <SegmentedControl
                                    options={lengthOptions}
                                    value={String(length) as "10" | "20" | "30"}
                                    onChange={(v) => setLength(Number(v) as 10 | 20 | 30)}
                                    ariaLabel={toolsDict.examLengthLabel}
                                    size="sm"
                                    variant="segmented"
                                />
                            </div>
                        )}

                        {tab === "custom" && (
                            <M3Switch
                                checked={timed}
                                onChange={() => setTimed((v) => !v)}
                                label={toolsDict.examTimerLabel}
                                icon={<Timer className="h-3.5 w-3.5" />}
                                tone="accent"
                            />
                        )}

                        <M3Switch
                            checked={hard}
                            onChange={() => setHard((v) => !v)}
                            label={toolsDict.examHardLabel}
                            icon={<Flame className="h-3.5 w-3.5" />}
                            tone="danger"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={handleStart}
                        style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                        className="mt-1 inline-flex min-h-[48px] min-w-[220px] items-center justify-center gap-2 rounded-full px-7 text-sm font-bold cursor-pointer hover:opacity-90 transition-opacity"
                    >
                        <Play className="h-4 w-4" />
                        <span>{toolsDict.examStartBtn}</span>
                    </button>
                </section>
            </div>
        );
    }

    if (phase === "summary") {
        const shareText = formatDailyShareText(
            `${dict.title} (${tab === "daily" ? toolsDict.examDailyTab : toolsDict.examCustomTab})`,
            {
                dateKey: todayKey,
                correct: summary.correct,
                total: summary.total,
                elapsedSeconds: summary.elapsedSeconds,
                hard,
                completedAt,
            },
            answers,
            dict.ui.hardMode
        );

        return (
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col gap-5 rounded-3xl border p-6"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg sm:text-xl font-bold">{toolsDict.examSummaryTitle}</h2>
                    <span className="text-xs font-semibold tabular-nums" style={{ color: activeStyle.textMuted }}>
                        {formatElapsedTime(summary.elapsedSeconds)}
                    </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div
                        className="rounded-2xl border py-3 px-2"
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                    >
                        <div className="text-2xl font-bold tabular-nums" style={{ color: activeStyle.accent }}>
                            {summary.correct}/{summary.total}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: activeStyle.textMuted }}>
                            {toolsDict.examScoreLabel}
                        </div>
                    </div>
                    <div
                        className="rounded-2xl border py-3 px-2"
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                    >
                        <div className="text-2xl font-bold tabular-nums" style={{ color: activeStyle.successText }}>
                            {summary.accuracy}%
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: activeStyle.textMuted }}>
                            {dict.ui.accuracy}
                        </div>
                    </div>
                    <div
                        className="rounded-2xl border py-3 px-2"
                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }}
                    >
                        <div className="text-2xl font-bold tabular-nums">
                            {formatElapsedTime(summary.elapsedSeconds)}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: activeStyle.textMuted }}>
                            {toolsDict.examTimeLabel}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <h3 className="text-xs font-bold" style={{ color: activeStyle.textMuted }}>
                        {toolsDict.examBySection}
                    </h3>
                    <div className="flex flex-col gap-1.5">
                        {SECTION_ORDER.map((cat) => {
                            const entry = summary.byCategory[cat];
                            if (entry.total === 0) return null;
                            const pct = Math.round((entry.correct / entry.total) * 100);
                            return (
                                <div key={cat} className="flex items-center gap-3 text-xs">
                                    <span className="w-36 shrink-0 font-semibold">{dict.categories[cat]}</span>
                                    <div
                                        className="flex-1 h-2.5 rounded-full overflow-hidden"
                                        style={{ backgroundColor: activeStyle.surfaceMuted }}
                                    >
                                        <div
                                            className="h-full rounded-full"
                                            style={{ width: `${pct}%`, backgroundColor: activeStyle.accent }}
                                        />
                                    </div>
                                    <span className="w-12 text-right font-bold tabular-nums">
                                        {entry.correct}/{entry.total}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {summary.missedIds.length > 0 && (
                        <button
                            type="button"
                            disabled={queuedMissed}
                            onClick={() => {
                                onQueueMissedForReview(summary.missedIds);
                                setQueuedMissed(true);
                            }}
                            style={{
                                backgroundColor: activeStyle.warningBg,
                                borderColor: activeStyle.warningBorder,
                                color: activeStyle.warningText,
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-xs font-bold cursor-pointer disabled:opacity-60"
                        >
                            <BookmarkPlus className="h-4 w-4" />
                            <span>
                                {queuedMissed ? `✓ (${summary.missedIds.length})` : `${toolsDict.examReviewMissedBtn} (${summary.missedIds.length})`}
                            </span>
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => onCopy(shareText)}
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            borderColor: activeStyle.border,
                            color: activeStyle.text,
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-xs font-bold cursor-pointer hover:opacity-85"
                    >
                        <Share2 className="h-4 w-4" />
                        <span>{toolsDict.examShareBtn}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setPhase("setup")}
                        style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-xs font-bold cursor-pointer hover:opacity-90"
                    >
                        <RotateCcw className="h-4 w-4" />
                        <span>{toolsDict.examNewBtn}</span>
                    </button>
                </div>
            </section>
        );
    }

    const q = questions[currentIdx];
    if (!q) return null;

    return (
        <div className="flex flex-col gap-4 w-full">
            <div className="flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
                <span style={{ color: activeStyle.textMuted }}>
                    {dict.ui.questionOf} {currentIdx + 1} / {questions.length}
                </span>
                {(timed || tab === "daily") && (
                    <span className="inline-flex items-center gap-1" style={{ color: activeStyle.accent }}>
                        <Timer className="h-3.5 w-3.5" />
                        {formatElapsedTime(elapsed)}
                    </span>
                )}
            </div>

            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: activeStyle.surfaceMuted }}>
                <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                        width: `${((currentIdx + (pickedId ? 1 : 0)) / questions.length) * 100}%`,
                        backgroundColor: activeStyle.accent,
                    }}
                />
            </div>

            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center gap-3 rounded-3xl border py-9 px-5 text-center"
            >
                {q.direction === "sym-to-name" ? (
                    <div className="flex items-center justify-center gap-4">
                        <span className="font-ipa text-6xl sm:text-7xl font-medium leading-none inline-flex items-center justify-center">
                            <IPASymbol item={q.item} brackets={showBrackets} />
                        </span>
                        {q.item.category === "tone" && (
                            <ToneContourSvg tone={q.item} size={44} className="opacity-85" />
                        )}
                    </div>
                ) : (
                    <p className="text-lg sm:text-2xl font-bold leading-snug max-w-lg">
                        {getIPAFullName(q.item, dict, lang)}
                    </p>
                )}
            </section>

            <div
                className={`grid gap-2.5 ${
                    q.direction === "name-to-sym"
                        ? hard
                            ? "grid-cols-2 sm:grid-cols-4"
                            : "grid-cols-2"
                        : hard
                          ? "grid-cols-1 sm:grid-cols-2"
                          : "grid-cols-1 sm:grid-cols-2"
                }`}
            >
                {q.options.map((opt) => {
                    const isPicked = pickedId === opt.id;
                    const isRight = opt.id === q.item.id;
                    let bg = activeStyle.card;
                    let border = activeStyle.border;
                    let color = activeStyle.text;

                    if (pickedId) {
                        if (isRight) {
                            bg = activeStyle.successBg;
                            border = activeStyle.successBorder;
                            color = activeStyle.successText;
                        } else if (isPicked) {
                            bg = activeStyle.dangerBg;
                            border = activeStyle.dangerBorder;
                            color = activeStyle.dangerText;
                        }
                    }

                    return (
                        <button
                            key={opt.id}
                            type="button"
                            disabled={Boolean(pickedId)}
                            onClick={() => handlePick(opt.id)}
                            style={{ backgroundColor: bg, borderColor: border, color }}
                            className={`flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 transition-colors cursor-pointer hover:opacity-90 disabled:cursor-default ${
                                q.direction === "name-to-sym" ? "font-ipa text-2xl sm:text-3xl" : "text-sm font-semibold text-left justify-between"
                            }`}
                        >
                            <span className="inline-flex items-center justify-center">
                                {q.direction === "name-to-sym" ? (
                                    <IPASymbol item={opt} />
                                ) : (
                                    getIPAFullName(opt, dict, lang)
                                )}
                            </span>
                            {pickedId && isRight && <Check className="h-4 w-4 shrink-0" />}
                            {pickedId && isPicked && !isRight && <X className="h-4 w-4 shrink-0" />}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
