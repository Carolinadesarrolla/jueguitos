"use client";

import React, { useMemo, useState } from "react";
import {
    Check,
    Eye,
    EyeOff,
    Search,
    ArrowRight,
    AlertTriangle,
    X,
} from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import {
    USAL_ATONAL_WORDS,
    USAL_COMPLEMENTARY_RULES,
    USAL_CONSONANT_SERIES,
    USAL_GRAPHEME_RULES,
    USAL_GUIDE_STEPS,
    USAL_NASALIZATION_RULE,
    USAL_RELAXED_VOWELS_NOTE,
    USAL_TRANSCRIPTION_CRITERIA,
    USAL_VOWEL_COMBINATIONS,
    USAL_VOWEL_PRACTICE_LIST,
    USAL_VOWEL_RULES,
    USAL_VS_IPA_DIFFS,
    type USALConsonantRow,
} from "@/lib/games/data/usal-phonetics";

type LearningTab = "guide" | "vowels" | "consonants" | "graphemes" | "compare" | "rules";
type ConsonantFilter = "all" | USALConsonantRow["series"];

interface IPALearningModeProps {
    onOpenTranscription: () => void;
    onCopy: (text: string) => void;
}

const SERIES_META: Record<USALConsonantRow["series"], { label: string }> = {
    nasal: { label: "Nasales" },
    oclusiva: { label: "Oclusivas" },
    fricativa: { label: "Fricativas" },
    aproximante: { label: "Aproximantes" },
    africada: { label: "Africadas" },
    vibrante: { label: "Vibrantes" },
    lateral: { label: "Laterales" },
};

const SERIES_ORDER: USALConsonantRow["series"][] = [
    "nasal",
    "oclusiva",
    "fricativa",
    "aproximante",
    "africada",
    "vibrante",
    "lateral",
];

export function IPALearningMode({ onOpenTranscription }: IPALearningModeProps) {
    const { activeStyle, themeStyle } = useGameConfig();
    const isM3 = themeStyle === "material3";

    const [tab, setTab] = useState<LearningTab>("guide");
    const [activeStep, setActiveStep] = useState<number>(1);
    const [completedSteps, setCompletedSteps] = useState<number[]>([]);
    const [showPracticeSolutions, setShowPracticeSolutions] = useState(false);

    const [consonantFilter, setConsonantFilter] = useState<ConsonantFilter>("all");
    const [consonantSearch, setConsonantSearch] = useState("");
    const [onlyAfiDiffs, setOnlyAfiDiffs] = useState(false);

    const [graphemeSearch, setGraphemeSearch] = useState("");

    const toggleStepDone = (stepNum: number) => {
        setCompletedSteps((prev) =>
            prev.includes(stepNum) ? prev.filter((n) => n !== stepNum) : [...prev, stepNum]
        );
    };

    const filteredConsonants = useMemo(() => {
        const q = consonantSearch.trim().toLowerCase();
        return USAL_CONSONANT_SERIES.filter((row) => {
            if (consonantFilter !== "all" && row.series !== consonantFilter) return false;
            if (onlyAfiDiffs && !row.afiDiff) return false;
            if (!q) return true;
            return (
                row.phone.toLowerCase().includes(q) ||
                row.place.toLowerCase().includes(q) ||
                row.voicing.toLowerCase().includes(q) ||
                row.examples.toLowerCase().includes(q) ||
                (row.context || "").toLowerCase().includes(q) ||
                (row.afiDiff || "").toLowerCase().includes(q)
            );
        });
    }, [consonantFilter, consonantSearch, onlyAfiDiffs]);

    const filteredGraphemes = useMemo(() => {
        const q = graphemeSearch.trim().toLowerCase();
        if (!q) return USAL_GRAPHEME_RULES;
        return USAL_GRAPHEME_RULES.filter(
            (r) =>
                r.grapheme.toLowerCase().includes(q) ||
                r.context.toLowerCase().includes(q) ||
                r.phone.toLowerCase().includes(q) ||
                r.description.toLowerCase().includes(q) ||
                r.examples.some((ex) => ex.toLowerCase().includes(q))
        );
    }, [graphemeSearch]);

    const tabOptions: { value: LearningTab; label: string; shortLabel: string }[] = [
        { value: "guide", label: "Guía (6 pasos)", shortLabel: "Guía" },
        { value: "vowels", label: "Vocales", shortLabel: "Vocales" },
        { value: "consonants", label: "Consonantes", shortLabel: "Cons." },
        { value: "graphemes", label: "Grafías", shortLabel: "Grafías" },
        { value: "compare", label: "USAL vs. AFI", shortLabel: "vs. AFI" },
        { value: "rules", label: "Normas", shortLabel: "Normas" },
    ];

    const currentGuideStep = USAL_GUIDE_STEPS.find((s) => s.step === activeStep) ?? USAL_GUIDE_STEPS[0];

    return (
        <div className="flex flex-col gap-5 w-full min-w-0">
            {/* Compact Header Banner */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border p-5 sm:p-6"
            >
                <div className="flex flex-col gap-1 min-w-0">
                    <span
                        style={{ color: activeStyle.textMuted }}
                        className="text-xs font-medium"
                    >
                        Universidad de Salamanca · Convención fonética
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ textWrap: "balance" }}>
                        Aprendizaje de la transcripción fonética
                    </h2>
                    <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm leading-relaxed max-w-3xl">
                        Guía paso a paso, tablas completas de fonos vocálicos y consonánticos, correspondencias con grafías, normas complementarias y comparativa frente al AFI oficial (2020).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onOpenTranscription}
                    style={{
                        backgroundColor: activeStyle.accent,
                        color: activeStyle.btnText,
                    }}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold whitespace-nowrap cursor-pointer transition-opacity hover:opacity-90"
                >
                    <span>Practicar transcripción</span>
                    <ArrowRight className="h-4 w-4" />
                </button>
            </section>

            {/* Module Tabs */}
            <SegmentedControl<LearningTab>
                options={tabOptions}
                value={tab}
                onChange={setTab}
                ariaLabel="Secciones de aprendizaje USAL"
                variant="tabs"
                size="sm"
                fullWidth
            />

            {/* TAB 1: GUÍA PASO A PASO */}
            {tab === "guide" && (
                <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-5 items-start">
                    <nav
                        aria-label="Pasos de transcripción"
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="flex flex-col gap-1.5 rounded-3xl border p-3"
                    >
                        <div className="flex items-center justify-between px-2.5 pb-1.5 text-xs">
                            <span className="font-semibold" style={{ color: activeStyle.textMuted }}>
                                Ruta en 6 pasos
                            </span>
                            <span className="font-bold tabular-nums" style={{ color: activeStyle.accent }}>
                                {completedSteps.length}/{USAL_GUIDE_STEPS.length}
                            </span>
                        </div>
                        {USAL_GUIDE_STEPS.map((s) => {
                            const selected = s.step === activeStep;
                            const done = completedSteps.includes(s.step);
                            return (
                                <button
                                    key={s.step}
                                    type="button"
                                    onClick={() => setActiveStep(s.step)}
                                    style={{
                                        backgroundColor: selected ? activeStyle.accentSoft : "transparent",
                                        color: selected ? activeStyle.onAccentSoft : activeStyle.text,
                                    }}
                                    className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm cursor-pointer transition-colors hover:opacity-85"
                                >
                                    <span
                                        style={{
                                            backgroundColor: done
                                                ? activeStyle.successBg
                                                : selected
                                                    ? activeStyle.card
                                                    : activeStyle.surfaceMuted,
                                            color: done
                                                ? activeStyle.successText
                                                : selected
                                                    ? activeStyle.accent
                                                    : activeStyle.textMuted,
                                        }}
                                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums"
                                    >
                                        {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.75} /> : s.step}
                                    </span>
                                    <span className={selected ? "font-bold leading-snug" : "font-medium leading-snug"}>
                                        {s.title}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    <article
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="flex flex-col gap-5 rounded-3xl border p-5 sm:p-6"
                    >
                        <div className="flex flex-col gap-1">
                            <span style={{ color: activeStyle.textMuted }} className="text-xs font-medium">
                                Paso {currentGuideStep.step} de {USAL_GUIDE_STEPS.length} · {currentGuideStep.ruleRef}
                            </span>
                            <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                                {currentGuideStep.step}. {currentGuideStep.title}
                            </h3>
                            <p style={{ color: activeStyle.textMuted }} className="text-sm leading-relaxed max-w-3xl">
                                {currentGuideStep.summary}
                            </p>
                        </div>

                        <div
                            style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border p-4"
                        >
                            <div className="flex flex-col gap-1">
                                <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                                    Texto / entrada
                                </span>
                                <span className="text-sm font-medium">{currentGuideStep.before}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span style={{ color: activeStyle.accent }} className="text-xs font-semibold">
                                    Resultado USAL
                                </span>
                                <span className="font-ipa text-lg font-medium">{currentGuideStep.after}</span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <span className="text-xs font-bold" style={{ color: activeStyle.textMuted }}>
                                Lista de comprobación
                            </span>
                            <ul className="flex flex-col divide-y" style={{ borderColor: activeStyle.border }}>
                                {currentGuideStep.checklist.map((item) => (
                                    <li
                                        key={item}
                                        style={{ borderColor: activeStyle.border }}
                                        className="flex items-start gap-2.5 py-2.5 text-sm"
                                    >
                                        <Check className="h-4 w-4 shrink-0 mt-0.5" style={{ color: activeStyle.accent }} />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div
                            style={{ borderColor: activeStyle.border }}
                            className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t"
                        >
                            <button
                                type="button"
                                onClick={() => toggleStepDone(currentGuideStep.step)}
                                style={{
                                    backgroundColor: completedSteps.includes(currentGuideStep.step)
                                        ? activeStyle.successBg
                                        : activeStyle.surfaceMuted,
                                    color: completedSteps.includes(currentGuideStep.step)
                                        ? activeStyle.successText
                                        : activeStyle.text,
                                    borderColor: completedSteps.includes(currentGuideStep.step)
                                        ? activeStyle.successBorder
                                        : activeStyle.border,
                                }}
                                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 text-xs font-bold cursor-pointer"
                            >
                                <Check className="h-3.5 w-3.5" />
                                <span>
                                    {completedSteps.includes(currentGuideStep.step)
                                        ? "Paso completado"
                                        : "Marcar como comprendido"}
                                </span>
                            </button>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={activeStep <= 1}
                                    onClick={() => setActiveStep((s) => Math.max(1, s - 1))}
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="min-h-[42px] rounded-full border px-4 text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                                >
                                    Anterior
                                </button>
                                {activeStep < USAL_GUIDE_STEPS.length ? (
                                    <button
                                        type="button"
                                        onClick={() => setActiveStep((s) => Math.min(USAL_GUIDE_STEPS.length, s + 1))}
                                        style={{
                                            backgroundColor: activeStyle.accent,
                                            color: activeStyle.btnText,
                                        }}
                                        className="min-h-[42px] rounded-full px-5 text-xs font-semibold cursor-pointer"
                                    >
                                        Siguiente paso
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={onOpenTranscription}
                                        style={{
                                            backgroundColor: activeStyle.accent,
                                            color: activeStyle.btnText,
                                        }}
                                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold cursor-pointer"
                                    >
                                        <span>Ir a práctica</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </article>
                </div>
            )}

            {/* TAB 2: VOCALES Y COMBINACIONES */}
            {tab === "vowels" && (
                <div className="flex flex-col gap-5">
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        <div className="px-5 py-4 border-b" style={{ borderColor: activeStyle.border }}>
                            <h3 className="text-base sm:text-lg font-bold">Distribución contextual de los fonos vocálicos</h3>
                            <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm mt-1">
                                Criterio práctico de la USAL: solo se adoptan las coincidencias entre Tomás Navarro Tomás (articulatorio) y Álvarez González (1981, acústico).
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="border-b text-xs">
                                        <th className="px-4 py-3 font-bold">Fonema</th>
                                        <th className="px-4 py-3 font-bold">Fono</th>
                                        <th className="px-4 py-3 font-bold">Denominación y contexto</th>
                                        <th className="px-4 py-3 font-bold">Ejemplos</th>
                                        <th className="px-4 py-3 font-bold">Nota frente al AFI</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {USAL_VOWEL_RULES.flatMap((group) =>
                                        group.allophones.map((allo, idx) => (
                                            <tr
                                                key={`${group.phoneme}-${allo.phone}`}
                                                style={{ borderColor: activeStyle.border }}
                                                className="border-b last:border-b-0 align-top"
                                            >
                                                {idx === 0 && (
                                                    <td
                                                        rowSpan={group.allophones.length}
                                                        className="px-4 py-3 font-ipa font-bold whitespace-nowrap"
                                                        style={{ backgroundColor: activeStyle.surfaceLow }}
                                                    >
                                                        <div>{group.phoneme}</div>
                                                        <div style={{ color: activeStyle.textMuted }} className="text-xs font-sans font-normal mt-0.5">
                                                            grafía {group.graphemes}
                                                        </div>
                                                    </td>
                                                )}
                                                <td className="px-4 py-3 font-ipa text-lg font-medium whitespace-nowrap" style={{ color: activeStyle.accent }}>
                                                    {allo.phone}
                                                </td>
                                                <td className="px-4 py-3 min-w-[240px]">
                                                    <div className="font-semibold text-xs sm:text-sm">{allo.label}</div>
                                                    <div style={{ color: activeStyle.textMuted }} className="text-xs mt-0.5 leading-relaxed">
                                                        {allo.context}
                                                    </div>
                                                    {idx === 0 && group.methodNote && (
                                                        <div style={{ color: activeStyle.warningText, backgroundColor: activeStyle.warningBg }} className="mt-2 rounded-xl px-3 py-2 text-xs leading-relaxed">
                                                            {group.methodNote}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs sm:text-sm min-w-[180px]">
                                                    {allo.examples.join(", ")}
                                                </td>
                                                <td className="px-4 py-3 text-xs min-w-[220px]" style={{ color: activeStyle.textMuted }}>
                                                    {allo.afiNote ?? "Coincide con el AFI"}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Nasalización y relajación */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <section
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                boxShadow: activeStyle.elevationCard,
                            }}
                            className="flex flex-col gap-3 rounded-3xl border p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <h3 className="text-base font-bold">Nasalización vocálica</h3>
                                <span className="font-ipa text-sm font-semibold" style={{ color: activeStyle.accent }}>
                                    {USAL_NASALIZATION_RULE.symbols.join(" ")}
                                </span>
                            </div>
                            <div className="flex flex-col gap-2.5 text-xs sm:text-sm">
                                {USAL_NASALIZATION_RULE.contexts.map((ctx) => (
                                    <div key={ctx.title} style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="rounded-2xl border p-3">
                                        <div className="font-semibold">{ctx.title}</div>
                                        <div style={{ color: activeStyle.textMuted }} className="font-mono text-[11px] mt-0.5">{ctx.formula}</div>
                                        <div className="mt-1">Ej.: {ctx.examples.join(", ")}</div>
                                    </div>
                                ))}
                                <div className="pt-1 flex flex-col gap-1.5">
                                    <span className="text-xs font-bold" style={{ color: activeStyle.dangerText }}>
                                        Cuándo NO se nasaliza:
                                    </span>
                                    {USAL_NASALIZATION_RULE.counterExamples.map((ce) => (
                                        <div key={ce.reason} style={{ color: activeStyle.textMuted }} className="text-xs leading-relaxed">
                                            <strong style={{ color: activeStyle.text }}>{ce.words.join(", ")}:</strong> {ce.reason}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        <section
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                boxShadow: activeStyle.elevationCard,
                            }}
                            className="flex flex-col gap-3 rounded-3xl border p-5"
                        >
                            <h3 className="text-base font-bold">Vocales relajadas (omitidas)</h3>
                            <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm leading-relaxed">
                                {USAL_RELAXED_VOWELS_NOTE.text}
                            </p>
                            <div
                                style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }}
                                className="flex items-center justify-between gap-2 rounded-2xl border px-4 py-3"
                            >
                                <span className="text-xs font-semibold" style={{ color: activeStyle.textMuted }}>
                                    Signos de los que se prescinde:
                                </span>
                                <span className="font-ipa text-lg">
                                    {USAL_RELAXED_VOWELS_NOTE.omittedSymbols.join("  ")}
                                </span>
                            </div>
                        </section>
                    </div>

                    {/* Combinaciones de vocales */}
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        <div className="px-5 py-4 border-b" style={{ borderColor: activeStyle.border }}>
                            <h3 className="text-base sm:text-lg font-bold">Combinaciones de vocales en español</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="border-b text-xs">
                                        <th className="px-4 py-3 font-bold">Silabación</th>
                                        <th className="px-4 py-3 font-bold">Plano</th>
                                        <th className="px-4 py-3 font-bold">Fenómeno</th>
                                        <th className="px-4 py-3 font-bold">Definición</th>
                                        <th className="px-4 py-3 font-bold">Ejemplos</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {USAL_VOWEL_COMBINATIONS.map((c) => (
                                        <tr key={c.name} style={{ borderColor: activeStyle.border }} className="border-b last:border-b-0 align-top">
                                            <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap">
                                                {c.syllabicity === "bisilabica" ? "Bisilábica" : "Monosilábica"}
                                            </td>
                                            <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: activeStyle.textMuted }}>
                                                {c.plane === "lengua" ? "De lengua" : "De habla"}
                                            </td>
                                            <td className="px-4 py-3 font-bold whitespace-nowrap" style={{ color: activeStyle.accent }}>
                                                {c.name}
                                            </td>
                                            <td className="px-4 py-3 text-xs sm:text-sm min-w-[260px]">
                                                {c.definition}
                                            </td>
                                            <td className="px-4 py-3 text-xs sm:text-sm min-w-[180px] italic">
                                                {c.examples.join(", ")}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* 18 Practice Words */}
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b" style={{ borderColor: activeStyle.border }}>
                            <div>
                                <h3 className="text-base sm:text-lg font-bold">18 palabras de práctica vocálica</h3>
                                <p style={{ color: activeStyle.textMuted }} className="text-xs">
                                    Autoevalúate ocultando o revelando la transcripción USAL completa.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPracticeSolutions((v) => !v)}
                                style={{
                                    backgroundColor: activeStyle.surfaceMuted,
                                    color: activeStyle.text,
                                    borderColor: activeStyle.border,
                                }}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold cursor-pointer"
                            >
                                {showPracticeSolutions ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                <span>{showPracticeSolutions ? "Ocultar soluciones" : "Mostrar soluciones"}</span>
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px" style={{ backgroundColor: activeStyle.border }}>
                            {USAL_VOWEL_PRACTICE_LIST.map((item) => (
                                <div
                                    key={item.orthography}
                                    style={{ backgroundColor: activeStyle.card }}
                                    className="flex flex-col gap-1 px-4 py-3"
                                >
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="font-bold text-sm">{item.orthography}</span>
                                        {showPracticeSolutions ? (
                                            <span className="font-ipa text-sm font-medium" style={{ color: activeStyle.accent }}>
                                                [{item.transcription}]
                                            </span>
                                        ) : (
                                            <span style={{ color: activeStyle.textMuted }} className="text-xs">
                                                •••••
                                            </span>
                                        )}
                                    </div>
                                    <span style={{ color: activeStyle.textMuted }} className="text-[11px] leading-snug">
                                        {item.focus}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {/* TAB 3: CONSONANTES */}
            {tab === "consonants" && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="relative flex-1 max-w-md">
                            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: activeStyle.textMuted }} />
                            <input
                                type="search"
                                value={consonantSearch}
                                onChange={(e) => setConsonantSearch(e.target.value)}
                                placeholder="Buscar por fono, lugar o ejemplo (ej. juzgar, [θ̬])…"
                                aria-label="Buscar consonantes USAL"
                                style={{
                                    backgroundColor: activeStyle.card,
                                    color: activeStyle.text,
                                    borderColor: activeStyle.border,
                                }}
                                className="h-11 w-full rounded-full border pl-10 pr-9 text-sm"
                            />
                            {consonantSearch && (
                                <button
                                    type="button"
                                    onClick={() => setConsonantSearch("")}
                                    aria-label="Limpiar búsqueda"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full cursor-pointer"
                                    style={{ color: activeStyle.textMuted }}
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setOnlyAfiDiffs((v) => !v)}
                            style={{
                                backgroundColor: onlyAfiDiffs ? activeStyle.accentSoft : activeStyle.card,
                                color: onlyAfiDiffs ? activeStyle.onAccentSoft : activeStyle.text,
                                borderColor: onlyAfiDiffs ? (isM3 ? "transparent" : activeStyle.accent) : activeStyle.border,
                            }}
                            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                            <AlertTriangle className="h-3.5 w-3.5" />
                            <span>Solo diferencias con el AFI</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                        <button
                            type="button"
                            onClick={() => setConsonantFilter("all")}
                            style={{
                                backgroundColor: consonantFilter === "all" ? activeStyle.accentSoft : activeStyle.card,
                                color: consonantFilter === "all" ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                borderColor: consonantFilter === "all" ? "transparent" : activeStyle.border,
                            }}
                            className="h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                            Todas ({USAL_CONSONANT_SERIES.length})
                        </button>
                        {SERIES_ORDER.map((s) => {
                            const active = consonantFilter === s;
                            return (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setConsonantFilter(s)}
                                    style={{
                                        backgroundColor: active ? activeStyle.accentSoft : activeStyle.card,
                                        color: active ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                        borderColor: active ? "transparent" : activeStyle.border,
                                    }}
                                    className="h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                >
                                    {SERIES_META[s].label}
                                </button>
                            );
                        })}
                    </div>

                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        {filteredConsonants.length === 0 ? (
                            <div className="py-12 text-center text-sm" style={{ color: activeStyle.textMuted }}>
                                No hay consonantes que coincidan con el filtro actual.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                                    <thead>
                                        <tr style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="border-b text-xs">
                                            <th className="px-4 py-3 font-bold">Articulación</th>
                                            <th className="px-3 py-3 font-bold text-center">Fono</th>
                                            <th className="px-4 py-3 font-bold">Contexto</th>
                                            <th className="px-4 py-3 font-bold">Ejemplos</th>
                                            <th className="px-4 py-3 font-bold">Nota frente al AFI</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredConsonants.map((row) => (
                                            <tr key={row.id} style={{ borderColor: activeStyle.border }} className="border-b last:border-b-0 align-top">
                                                <td className="px-4 py-3 whitespace-nowrap">
                                                    <div className="font-semibold text-xs sm:text-sm">{row.place} · {row.voicing}</div>
                                                    <div style={{ color: activeStyle.textMuted }} className="text-[11px] mt-0.5">
                                                        {SERIES_META[row.series].label}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-3 font-ipa text-lg font-medium whitespace-nowrap text-center" style={{ color: activeStyle.accent }}>
                                                    {row.phone}
                                                </td>
                                                <td className="px-4 py-3 text-xs sm:text-sm min-w-[220px] leading-relaxed" style={{ color: activeStyle.textMuted }}>
                                                    {row.context ?? "—"}
                                                </td>
                                                <td className="px-4 py-3 text-xs sm:text-sm min-w-[200px] leading-relaxed italic">
                                                    {row.examples}
                                                </td>
                                                <td className="px-4 py-3 text-xs min-w-[220px] max-w-[300px]">
                                                    {row.afiDiff ? (
                                                        <div style={{ color: activeStyle.infoText, backgroundColor: activeStyle.infoBg }} className="rounded-xl px-3 py-1.5 leading-snug">
                                                            {row.afiDiff}
                                                        </div>
                                                    ) : (
                                                        <span style={{ color: activeStyle.textMuted }}>Equivalente</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            )}

            {/* TAB 4: GRAFÍA → FONO */}
            {tab === "graphemes" && (
                <div className="flex flex-col gap-4">
                    <div className="relative max-w-md">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: activeStyle.textMuted }} />
                        <input
                            type="search"
                            value={graphemeSearch}
                            onChange={(e) => setGraphemeSearch(e.target.value)}
                            placeholder="Buscar grafía, regla o palabra (ej. abs, -ado, reloj)…"
                            aria-label="Buscar reglas de grafía a fono"
                            style={{
                                backgroundColor: activeStyle.card,
                                color: activeStyle.text,
                                borderColor: activeStyle.border,
                            }}
                            className="h-11 w-full rounded-full border pl-10 pr-9 text-sm"
                        />
                        {graphemeSearch && (
                            <button
                                type="button"
                                onClick={() => setGraphemeSearch("")}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full cursor-pointer"
                                style={{ color: activeStyle.textMuted }}
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        {filteredGraphemes.length === 0 ? (
                            <div className="py-12 text-center text-sm" style={{ color: activeStyle.textMuted }}>
                                No se encontraron reglas para «{graphemeSearch}».
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm border-collapse">
                                    <thead>
                                        <tr style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="border-b text-xs">
                                            <th className="px-4 py-3 font-bold">Grafía</th>
                                            <th className="px-4 py-3 font-bold">Contexto</th>
                                            <th className="px-4 py-3 font-bold">Fono(s)</th>
                                            <th className="px-4 py-3 font-bold">Descripción</th>
                                            <th className="px-4 py-3 font-bold">Ejemplos</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredGraphemes.map((r) => (
                                            <tr key={r.id} style={{ borderColor: activeStyle.border }} className="border-b last:border-b-0 align-top">
                                                <td className="px-4 py-3 font-bold whitespace-nowrap">{r.grapheme}</td>
                                                <td className="px-4 py-3 text-xs sm:text-sm min-w-[200px]" style={{ color: activeStyle.textMuted }}>
                                                    {r.context}
                                                </td>
                                                <td className="px-4 py-3 font-ipa text-base font-medium whitespace-nowrap" style={{ color: activeStyle.accent }}>
                                                    {r.phone}
                                                </td>
                                                <td className="px-4 py-3 text-xs sm:text-sm min-w-[220px]">
                                                    <div>{r.description}</div>
                                                    {r.afiDiff && (
                                                        <div style={{ color: activeStyle.infoText }} className="mt-1 text-xs font-medium">
                                                            {r.afiDiff}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs sm:text-sm min-w-[200px] italic">
                                                    {r.examples.join(", ")}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            )}

            {/* TAB 5: USAL VS AFI */}
            {tab === "compare" && (
                <div className="flex flex-col gap-5">
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        <div className="px-5 py-4 border-b" style={{ borderColor: activeStyle.border }}>
                            <h3 className="text-base sm:text-lg font-bold">Diferencias entre la convención de la USAL y la tabla oficial del AFI (2020)</h3>
                            <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm mt-1">
                                Conocer estos puntos evita errores al pasar entre el estándar internacional del AFI y la transcripción fonética del español según la Universidad de Salamanca.
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="border-b text-xs">
                                        <th className="px-4 py-3 font-bold">Ámbito</th>
                                        <th className="px-4 py-3 font-bold">Convención USAL</th>
                                        <th className="px-4 py-3 font-bold">Tabla AFI (2020)</th>
                                        <th className="px-4 py-3 font-bold">Qué debes saber</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {USAL_VS_IPA_DIFFS.map((d) => (
                                        <tr key={d.id} style={{ borderColor: activeStyle.border }} className="border-b last:border-b-0 align-top">
                                            <td className="px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: activeStyle.textMuted }}>
                                                {d.category}
                                            </td>
                                            <td className="px-4 py-3 min-w-[200px]">
                                                <div className="font-ipa text-base font-bold" style={{ color: activeStyle.accent }}>{d.usalSymbol}</div>
                                                <div className="text-xs mt-0.5 leading-relaxed">{d.usalMeaning}</div>
                                            </td>
                                            <td className="px-4 py-3 min-w-[200px]">
                                                <div className="font-ipa text-base font-bold">{d.ipaSymbol}</div>
                                                <div style={{ color: activeStyle.textMuted }} className="text-xs mt-0.5 leading-relaxed">{d.ipaMeaning}</div>
                                            </td>
                                            <td className="px-4 py-3 text-xs sm:text-sm min-w-[250px]">
                                                <div>{d.impact}</div>
                                                {d.example && (
                                                    <div className="font-ipa text-xs mt-1" style={{ color: activeStyle.textMuted }}>
                                                        Ej.: {d.example}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="flex flex-col gap-3">
                        <div className="px-1">
                            <h3 className="text-base sm:text-lg font-bold">Criterios prácticos de transcripción USAL</h3>
                            <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm mt-0.5">
                                Precisiones clave para mantener coherencia en la transcripción fonética estrecha.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {USAL_TRANSCRIPTION_CRITERIA.map((crit) => (
                                <article
                                    key={crit.id}
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        boxShadow: activeStyle.elevationCard,
                                    }}
                                    className="flex flex-col gap-1.5 rounded-3xl border p-5"
                                >
                                    <h4 className="text-sm font-bold">{crit.title}</h4>
                                    <span style={{ color: activeStyle.accent }} className="text-xs font-semibold">
                                        {crit.summary}
                                    </span>
                                    <p style={{ color: activeStyle.textMuted }} className="text-xs leading-relaxed mt-1">
                                        {crit.detail}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {/* TAB 6: NORMAS COMPLEMENTARIAS Y PALABRAS ÁTONAS */}
            {tab === "rules" && (
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] gap-5 items-start">
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        <div className="px-5 py-4 border-b" style={{ borderColor: activeStyle.border }}>
                            <h3 className="text-base sm:text-lg font-bold">Normas complementarias para la transcripción fonética</h3>
                        </div>
                        <div className="flex flex-col divide-y" style={{ borderColor: activeStyle.border }}>
                            {USAL_COMPLEMENTARY_RULES.map((rule) => (
                                <div key={rule.number} style={{ borderColor: activeStyle.border }} className="flex flex-col gap-1.5 px-5 py-4">
                                    <div className="font-bold text-sm sm:text-base">
                                        {rule.number}. {rule.title}
                                    </div>
                                    <p style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm leading-relaxed">
                                        {rule.summary}
                                    </p>
                                    <div className="flex flex-col gap-0.5 pt-1">
                                        {rule.examples.map((ex) => (
                                            <span key={ex} className="font-ipa text-xs sm:text-sm" style={{ color: activeStyle.accent }}>
                                                {ex}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Palabras átonas */}
                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="rounded-3xl border overflow-hidden"
                    >
                        <div className="px-5 py-4 border-b" style={{ borderColor: activeStyle.border }}>
                            <h3 className="text-base sm:text-lg font-bold">Palabras átonas (clíticos sin acento gráfico)</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead>
                                    <tr style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }} className="border-b text-xs">
                                        <th className="px-4 py-3 font-bold">#</th>
                                        <th className="px-4 py-3 font-bold">Categoría</th>
                                        <th className="px-4 py-3 font-bold">Formas</th>
                                        <th className="px-4 py-3 font-bold">Excepción tónica</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {USAL_ATONAL_WORDS.map((w) => (
                                        <tr key={w.number} style={{ borderColor: activeStyle.border }} className="border-b last:border-b-0 align-top">
                                            <td className="px-4 py-3 text-xs tabular-nums" style={{ color: activeStyle.textMuted }}>{w.number}</td>
                                            <td className="px-4 py-3 font-semibold text-xs sm:text-sm whitespace-nowrap">{w.category}</td>
                                            <td className="px-4 py-3 text-xs sm:text-sm">{w.items}</td>
                                            <td className="px-4 py-3 text-xs" style={{ color: w.exception ? activeStyle.accent : activeStyle.textMuted }}>
                                                {w.exception ?? "—"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
