"use client";

import React, { useMemo, useState } from "react";
import {
    ArrowLeftRight,
    BookOpen,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    Copy,
    Delete,
    Eye,
    HelpCircle,
    Info,
    RotateCcw,
    X,
} from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import {
    MINIMAL_PAIRS_BANK,
    TRANSCRIPTION_BANK,
    TRANSCRIPTION_MODE_STATUS,
    evaluateMinimalPairContrast,
    evaluateUSALTranscription,
    type MinimalPairEntry,
    type TranscriptionMode,
    type USALPracticeCategory,
    type USALTranscriptionEvaluation,
} from "@/lib/games/ipa-transcription";
import {
    appendIPAToken,
    applyMarkToLastCluster,
    removeLastCluster,
} from "@/lib/games/ipa-keyboard";
import { USAL_KEYBOARD_GROUPS } from "@/lib/games/data/usal-phonetics";
import type { IPAToolsDict } from "@/lib/games/ipa-tools-i18n";

interface IPATranscriptionModeProps {
    toolsDict: IPAToolsDict;
    onOpenLearning: () => void;
    onCopy: (text: string) => void;
}

type SubMode = "words" | "pairs";
type FilterCategory = "all" | USALPracticeCategory;

function buildContrastOptions(target: MinimalPairEntry, allPairs: MinimalPairEntry[]): [string, string][] {
    const targetKey = `${target.contrastItemIds[0]}|${target.contrastItemIds[1]}`;
    const pool: [string, string][] = [target.contrastItemIds];
    const seen = new Set<string>([targetKey]);

    // Deterministic rotation based on entry index so options never flicker
    const idx = Math.max(0, allPairs.findIndex((p) => p.id === target.id));
    for (let step = 1; step < allPairs.length && pool.length < 4; step++) {
        const cand = allPairs[(idx + step * 3) % allPairs.length];
        const key = `${cand.contrastItemIds[0]}|${cand.contrastItemIds[1]}`;
        if (!seen.has(key)) {
            seen.add(key);
            pool.push(cand.contrastItemIds);
        }
    }

    // Deterministic position of target option
    const shift = idx % pool.length;
    return pool.map((_, i) => pool[(i + shift) % pool.length]);
}

function formatPairLabel(ids: [string, string]): string {
    return `[${ids[0]}] / [${ids[1]}]`;
}

export function IPATranscriptionMode({
    toolsDict,
    onOpenLearning,
    onCopy,
}: IPATranscriptionModeProps) {
    const { activeStyle, themeStyle } = useGameConfig();
    const isM3 = themeStyle === "material3";

    const [subMode, setSubMode] = useState<SubMode>("words");
    const [txMode, setTxMode] = useState<TranscriptionMode>("narrow");
    const [showEssentialRules, setShowEssentialRules] = useState(true);

    // Words & Phrases state
    const [category, setCategory] = useState<FilterCategory>("all");
    const [wordIndex, setWordIndex] = useState(0);
    const [answer, setAnswer] = useState("");
    const [evaluation, setEvaluation] = useState<USALTranscriptionEvaluation | null>(null);
    const [showHint, setShowHint] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const [kbGroupId, setKbGroupId] = useState<"vowels" | "consonants" | "diacritics" | "prosody">("vowels");
    const [wordScore, setWordScore] = useState({ tried: 0, exact: 0 });

    // Minimal Pairs state
    const [pairIndex, setPairIndex] = useState(0);
    const [selectedPair, setSelectedPair] = useState<[string, string] | null>(null);
    const [pairCorrect, setPairCorrect] = useState<boolean | null>(null);
    const [pairScore, setPairScore] = useState({ tried: 0, correct: 0 });

    const filteredWords = useMemo(() => {
        if (category === "all") return TRANSCRIPTION_BANK;
        return TRANSCRIPTION_BANK.filter((e) => e.category === category);
    }, [category]);

    const safeWordIndex = filteredWords.length > 0 ? wordIndex % filteredWords.length : 0;
    const currentWord = filteredWords[safeWordIndex];

    const currentPair = MINIMAL_PAIRS_BANK[pairIndex % MINIMAL_PAIRS_BANK.length];
    const contrastOptions = useMemo(
        () => buildContrastOptions(currentPair, MINIMAL_PAIRS_BANK),
        [currentPair]
    );

    const activeKbGroup = USAL_KEYBOARD_GROUPS.find((g) => g.id === kbGroupId) ?? USAL_KEYBOARD_GROUPS[0];

    const resetWordTurn = (nextIdx: number) => {
        setWordIndex(nextIdx);
        setAnswer("");
        setEvaluation(null);
        setShowHint(false);
        setRevealed(false);
    };

    const handleCategoryChange = (next: FilterCategory) => {
        setCategory(next);
        resetWordTurn(0);
    };

    const handleCheckWord = () => {
        if (!currentWord || !answer.trim()) return;
        const result = evaluateUSALTranscription(currentWord, answer, txMode);
        setEvaluation(result);
        setWordScore((prev) => ({
            tried: prev.tried + 1,
            exact: prev.exact + (result.exactMatch ? 1 : 0),
        }));
    };

    const handleRevealWord = () => {
        if (!currentWord) return;
        const target = txMode === "narrow" && currentWord.narrow ? currentWord.narrow : currentWord.broad;
        setRevealed(true);
        setAnswer(target);
        setEvaluation(evaluateUSALTranscription(currentWord, target, txMode));
    };

    const handleInsertKey = (token: string, isMark?: boolean) => {
        setEvaluation(null);
        if (isMark) {
            setAnswer((prev) => applyMarkToLastCluster(prev, token));
        } else {
            setAnswer((prev) => appendIPAToken(prev, token));
        }
    };

    const handleBackspace = () => {
        setEvaluation(null);
        setAnswer((prev) => removeLastCluster(prev));
    };

    const handleSelectPairOption = (option: [string, string]) => {
        if (pairCorrect !== null) return;
        const ok = evaluateMinimalPairContrast(currentPair, option);
        setSelectedPair(option);
        setPairCorrect(ok);
        setPairScore((prev) => ({
            tried: prev.tried + 1,
            correct: prev.correct + (ok ? 1 : 0),
        }));
    };

    const handleNextPair = (delta: number) => {
        const next = (pairIndex + delta + MINIMAL_PAIRS_BANK.length) % MINIMAL_PAIRS_BANK.length;
        setPairIndex(next);
        setSelectedPair(null);
        setPairCorrect(null);
    };

    const subOptions: { value: SubMode; label: string; shortLabel: string; icon: React.ReactNode }[] = [
        { value: "words", label: toolsDict.txWordMode, shortLabel: "Transcripción", icon: <BookOpen className="h-4 w-4" /> },
        { value: "pairs", label: "Pares mínimos y contrastes", shortLabel: "Pares mínimos", icon: <ArrowLeftRight className="h-4 w-4" /> },
    ];

    const txOptions: { value: TranscriptionMode; label: string }[] = [
        { value: "narrow", label: "Estrecha USAL [ ]" },
        { value: "broad", label: "Simplificada / /" },
    ];

    const catOptions: { value: FilterCategory; label: string }[] = [
        { value: "all", label: `Todas (${TRANSCRIPTION_BANK.length})` },
        { value: "vowels", label: "Vocales (18)" },
        { value: "consonants", label: "Consonantes (12)" },
        { value: "phonosyntax", label: "Fonosintaxis (6)" },
    ];

    return (
        <div className="flex flex-col gap-5 w-full min-w-0" data-status={TRANSCRIPTION_MODE_STATUS}>
            {/* Essential USAL Notice Banner (what you need to know) */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="rounded-3xl border overflow-hidden"
            >
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                    <button
                        type="button"
                        onClick={() => setShowEssentialRules((v) => !v)}
                        className="flex items-center gap-2 text-left text-sm font-bold cursor-pointer"
                        aria-expanded={showEssentialRules}
                    >
                        <Info className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                        <span>Lo que hay que saber: convenciones de la Universidad de Salamanca</span>
                        {showEssentialRules ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>

                    <button
                        type="button"
                        onClick={onOpenLearning}
                        style={{
                            backgroundColor: activeStyle.accentSoft,
                            color: activeStyle.onAccentSoft,
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold cursor-pointer whitespace-nowrap hover:opacity-90"
                    >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Abrir Aprendizaje</span>
                    </button>
                </div>

                {showEssentialRules && (
                    <div
                        style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.surfaceLow }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-t px-5 py-4 text-xs leading-relaxed"
                    >
                        <div>
                            <div className="font-bold">Acento y formato</div>
                            <p style={{ color: activeStyle.textMuted }} className="mt-0.5">
                                Sin mayúsculas ni puntuación. El acento del grupo se marca con tilde aguda (<span className="font-ipa">á é í ó ú</span>), no con <span className="font-ipa">[ˈ]</span>.
                            </p>
                        </div>
                        <div>
                            <div className="font-bold">Aproximantes y fricativas</div>
                            <p style={{ color: activeStyle.textMuted }} className="mt-0.5">
                                <span className="font-ipa">[β, ð, ɣ]</span> son aproximantes (sin <span className="font-ipa">◌̞</span>). <span className="font-ipa">[θ̬]</span> se usa para z + sonora y <span className="font-ipa">[j]</span> es aproximante.
                            </p>
                        </div>
                        <div>
                            <div className="font-bold">Diacríticos y vocales</div>
                            <p style={{ color: activeStyle.textMuted }} className="mt-0.5">
                                Interdental con punto (<span className="font-ipa">ṇ ḷ ṭ</span>); dental con puente (<span className="font-ipa">n̪ l̪ s̪ z̪</span>). Nasalización clara (<span className="font-ipa">ã ẽ ĩ õ ũ</span>); sin <span className="font-ipa">[ɔ]</span> ni relajadas.
                            </p>
                        </div>
                        <div>
                            <div className="font-bold">Pausas y enlace</div>
                            <p style={{ color: activeStyle.textMuted }} className="mt-0.5">
                                Resilabificación con <span className="font-ipa whitespace-nowrap">—</span>, sinalefa con <span className="font-ipa whitespace-nowrap">‿</span>, pausas <span className="font-ipa whitespace-nowrap">| · || · |||</span>. Sin entonación de momento.
                            </p>
                        </div>
                    </div>
                )}
            </section>

            {/* Sub-Mode Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <SegmentedControl<SubMode>
                    options={subOptions}
                    value={subMode}
                    onChange={setSubMode}
                    ariaLabel={toolsDict.transcriptionTitle}
                    size="sm"
                    variant="tabs"
                />
                {subMode === "words" && (
                    <SegmentedControl<TranscriptionMode>
                        options={txOptions}
                        value={txMode}
                        onChange={(m) => {
                            setTxMode(m);
                            setEvaluation(null);
                            setRevealed(false);
                        }}
                        ariaLabel="Nivel de transcripción"
                        size="sm"
                        variant="segmented"
                        showCheck={false}
                    />
                )}
            </div>

            {/* SUB-MODE 1: TRANSCRIPCIÓN DE PALABRAS Y FRASES */}
            {subMode === "words" && currentWord && (
                <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                            {catOptions.map((opt) => {
                                const active = category === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => handleCategoryChange(opt.value)}
                                        style={{
                                            backgroundColor: active ? activeStyle.accentSoft : activeStyle.card,
                                            color: active ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                            borderColor: active ? (isM3 ? "transparent" : activeStyle.accent) : activeStyle.border,
                                        }}
                                        className="h-9 shrink-0 rounded-full border px-3.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                    >
                                        {opt.label}
                                    </button>
                                );
                            })}
                        </div>
                        <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold tabular-nums">
                            {safeWordIndex + 1}/{filteredWords.length} · Aciertos: {wordScore.exact}/{wordScore.tried}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_430px] gap-5 items-start">
                        <section
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                boxShadow: activeStyle.elevationCard,
                            }}
                            className="flex flex-col gap-4 rounded-3xl border p-5 sm:p-6"
                        >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex flex-col gap-1">
                                <span style={{ color: activeStyle.textMuted }} className="text-xs font-medium">
                                    {currentWord.sourceDoc}
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                    {currentWord.orthography}
                                </h2>
                            </div>

                            <div className="flex items-center gap-2">
                                {currentWord.hint && (
                                    <button
                                        type="button"
                                        onClick={() => setShowHint((v) => !v)}
                                        style={{
                                            backgroundColor: activeStyle.surfaceMuted,
                                            color: activeStyle.text,
                                            borderColor: activeStyle.border,
                                        }}
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold cursor-pointer"
                                    >
                                        <HelpCircle className="h-3.5 w-3.5" />
                                        <span>{showHint ? "Ocultar pista" : "Ver pista"}</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => resetWordTurn((safeWordIndex - 1 + filteredWords.length) % filteredWords.length)}
                                    aria-label="Palabra anterior"
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => resetWordTurn((safeWordIndex + 1) % filteredWords.length)}
                                    aria-label="Siguiente palabra"
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {showHint && currentWord.hint && (
                            <div
                                style={{
                                    backgroundColor: activeStyle.infoBg,
                                    color: activeStyle.infoText,
                                }}
                                className="rounded-2xl px-4 py-2.5 text-xs sm:text-sm"
                            >
                                <strong>Pista:</strong> {currentWord.hint}
                            </div>
                        )}

                        {/* Input Field */}
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    value={answer}
                                    onChange={(e) => {
                                        setAnswer(e.target.value);
                                        setEvaluation(null);
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleCheckWord();
                                    }}
                                    placeholder={
                                        txMode === "narrow"
                                            ? "Escribe o usa el teclado USAL (sin corchetes)…"
                                            : "Escribe la transcripción simplificada…"
                                    }
                                    aria-label="Transcripción fonética"
                                    style={{
                                        backgroundColor: activeStyle.surfaceLow,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="font-ipa h-12 w-full rounded-2xl border px-4 pr-20 text-xl"
                                />
                                {answer && (
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={handleBackspace}
                                            aria-label="Borrar último símbolo"
                                            style={{ color: activeStyle.textMuted }}
                                            className="p-1.5 rounded-full cursor-pointer hover:opacity-80"
                                        >
                                            <Delete className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setAnswer("");
                                                setEvaluation(null);
                                            }}
                                            aria-label="Limpiar respuesta"
                                            style={{ color: activeStyle.textMuted }}
                                            className="p-1.5 rounded-full cursor-pointer hover:opacity-80"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={handleCheckWord}
                                disabled={!answer.trim()}
                                style={{
                                    backgroundColor: !answer.trim() ? activeStyle.surfaceHigh : activeStyle.accent,
                                    color: !answer.trim() ? activeStyle.textMuted : activeStyle.btnText,
                                }}
                                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-bold cursor-pointer disabled:cursor-not-allowed transition-colors"
                            >
                                <Check className="h-4 w-4" />
                                <span>Comprobar</span>
                            </button>
                        </div>

                        {/* Secondary action bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleRevealWord}
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 font-semibold cursor-pointer"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Mostrar solución</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => resetWordTurn((safeWordIndex + 1) % filteredWords.length)}
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        color: activeStyle.text,
                                        borderColor: activeStyle.border,
                                    }}
                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 font-semibold cursor-pointer"
                                >
                                    <span>Siguiente</span>
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                            {answer && (
                                <button
                                    type="button"
                                    onClick={() => onCopy(txMode === "narrow" ? `[${answer}]` : `/${answer}/`)}
                                    style={{ color: activeStyle.textMuted }}
                                    className="inline-flex items-center gap-1 font-semibold cursor-pointer hover:opacity-80"
                                >
                                    <Copy className="h-3.5 w-3.5" />
                                    <span>Copiar</span>
                                </button>
                            )}
                        </div>

                        {/* Evaluation Feedback */}
                        {evaluation && (
                            <div
                                style={{
                                    backgroundColor: evaluation.exactMatch ? activeStyle.successBg : activeStyle.warningBg,
                                    color: evaluation.exactMatch ? activeStyle.successText : activeStyle.warningText,
                                    borderColor: evaluation.exactMatch ? activeStyle.successBorder : activeStyle.warningBorder,
                                }}
                                className="flex flex-col gap-3 rounded-2xl border p-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 font-bold text-sm">
                                        {evaluation.exactMatch ? (
                                            <Check className="h-4 w-4" strokeWidth={2.75} />
                                        ) : (
                                            <X className="h-4 w-4" strokeWidth={2.75} />
                                        )}
                                        <span>
                                            {revealed
                                                ? "Solución oficial USAL"
                                                : evaluation.exactMatch
                                                    ? evaluation.usedAlternative
                                                        ? "Correcto (variante admitida por la USAL)"
                                                        : "Exacto según las normas USAL"
                                                    : `Precisión: ${evaluation.accuracy}% — revisa los símbolos marcados`}
                                        </span>
                                    </div>
                                    <span className="font-ipa text-base font-bold">
                                        {txMode === "narrow" ? `[${evaluation.matchedTarget}]` : `/${evaluation.matchedTarget}/`}
                                    </span>
                                </div>

                                {!evaluation.exactMatch && (
                                    <div className="flex flex-wrap gap-1.5" aria-label="Comparación símbolo a símbolo">
                                        {evaluation.tokens.map((tok, i) => (
                                            <div
                                                key={`${i}-${tok.expected ?? ""}-${tok.actual ?? ""}`}
                                                style={{
                                                    backgroundColor:
                                                        tok.status === "match"
                                                            ? activeStyle.successBg
                                                            : activeStyle.dangerBg,
                                                    color:
                                                        tok.status === "match"
                                                            ? activeStyle.successText
                                                            : activeStyle.dangerText,
                                                    borderColor:
                                                        tok.status === "match"
                                                            ? activeStyle.successBorder
                                                            : activeStyle.dangerBorder,
                                                }}
                                                className="flex flex-col items-center rounded-xl border px-2 py-1 text-center min-w-[34px]"
                                            >
                                                <span className="font-ipa text-base leading-tight">
                                                    {tok.actual ?? "∅"}
                                                </span>
                                                {tok.status !== "match" && (
                                                    <span className="font-ipa text-[10px] opacity-90 leading-tight">
                                                        → {tok.expected ?? "∅"}
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {currentWord.acceptAlternatives && currentWord.acceptAlternatives.length > 0 && txMode === "narrow" && (
                                    <div className="text-xs">
                                        <strong>Otras variantes aceptadas:</strong>{" "}
                                        <span className="font-ipa">
                                            {currentWord.acceptAlternatives.map((alt) => `[${alt}]`).join(" · ")}
                                        </span>
                                    </div>
                                )}

                                {currentWord.usalNote && (
                                    <div className="text-xs leading-relaxed opacity-95">
                                        <strong>Regla aplicada:</strong> {currentWord.usalNote}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                        {/* Integrated USAL+AFI Quick Keyboard */}
                        <section
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                boxShadow: activeStyle.elevationCard,
                            }}
                            className="flex flex-col gap-3 rounded-3xl border p-4 sm:p-5"
                        >
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {USAL_KEYBOARD_GROUPS.map((g) => {
                                    const active = g.id === kbGroupId;
                                    return (
                                        <button
                                            key={g.id}
                                            type="button"
                                            onClick={() => setKbGroupId(g.id)}
                                            style={{
                                                backgroundColor: active ? activeStyle.accentSoft : activeStyle.surfaceMuted,
                                                color: active ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                            }}
                                            className="h-8 shrink-0 rounded-full px-3 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                        >
                                            {g.label}
                                        </button>
                                    );
                                })}
                            </div>
                            <span style={{ color: activeStyle.textMuted }} className="text-[11px]">
                                {activeKbGroup.hint}
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {activeKbGroup.keys.map((k) => (
                                <button
                                    key={`${activeKbGroup.id}-${k.label}`}
                                    type="button"
                                    onClick={() => handleInsertKey(k.token, k.isMark)}
                                    style={{
                                        backgroundColor: activeStyle.surfaceMuted,
                                        borderColor: activeStyle.border,
                                        color: activeStyle.text,
                                    }}
                                    className="font-ipa inline-flex min-h-[40px] min-w-[42px] items-center justify-center rounded-xl border px-2.5 text-base font-medium cursor-pointer transition-opacity hover:opacity-80 active:scale-95"
                                >
                                    {k.label}
                                </button>
                            ))}
                        </div>
                        </section>
                    </div>
                </div>
            )}

            {/* SUB-MODE 2: PARES MÍNIMOS Y CONTRASTES ALOFÓNICOS */}
            {subMode === "pairs" && currentPair && (
                <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
                    <div
                        style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }}
                        className="rounded-2xl border px-4 py-3 text-xs leading-relaxed"
                    >
                        <strong style={{ color: activeStyle.text }}>Nota metodológica:</strong>{" "}
                        <span style={{ color: activeStyle.textMuted }}>
                            Estos ejercicios trabajan <strong>oposiciones alofónicas contextuales</strong> del español estándar (además de las vibrantes <span className="font-ipa">[ɾ]/[r]</span>) siguiendo la convención de la Universidad de Salamanca.
                        </span>
                    </div>

                    <section
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="flex flex-col gap-5 rounded-3xl border p-5 sm:p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span style={{ color: activeStyle.textMuted }}>
                                {currentPair.category} · {currentPair.isAllophonicContrast ? "Contraste alofónico" : "Contraste fonológico"} · {currentPair.sourceDoc}
                            </span>
                            <span className="font-semibold tabular-nums" style={{ color: activeStyle.accent }}>
                                {pairIndex + 1}/{MINIMAL_PAIRS_BANK.length} · Aciertos: {pairScore.correct}/{pairScore.tried}
                            </span>
                        </div>

                        <div className="text-center">
                            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                                ¿Qué par de fonos contrasta entre estos dos ejemplos?
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div
                                style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-5 text-center"
                            >
                                <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                                    Ejemplo A
                                </span>
                                <span className="text-2xl font-bold">{currentPair.wordA}</span>
                                <span className="font-ipa text-lg" style={{ color: pairCorrect !== null ? activeStyle.accent : activeStyle.textMuted }}>
                                    {pairCorrect !== null ? `[${currentPair.ipaA}]` : "[ ••••• ]"}
                                </span>
                            </div>

                            <div
                                style={{ backgroundColor: activeStyle.surfaceLow, borderColor: activeStyle.border }}
                                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-5 text-center"
                            >
                                <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                                    Ejemplo B
                                </span>
                                <span className="text-2xl font-bold">{currentPair.wordB}</span>
                                <span className="font-ipa text-lg" style={{ color: pairCorrect !== null ? activeStyle.accent : activeStyle.textMuted }}>
                                    {pairCorrect !== null ? `[${currentPair.ipaB}]` : "[ ••••• ]"}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {contrastOptions.map((opt) => {
                                const isTarget =
                                    opt[0] === currentPair.contrastItemIds[0] &&
                                    opt[1] === currentPair.contrastItemIds[1];
                                const isPicked =
                                    selectedPair !== null &&
                                    opt[0] === selectedPair[0] &&
                                    opt[1] === selectedPair[1];

                                let bg = activeStyle.surfaceMuted;
                                let fg = activeStyle.text;
                                let bd = activeStyle.border;
                                if (pairCorrect !== null) {
                                    if (isTarget) {
                                        bg = activeStyle.successBg;
                                        fg = activeStyle.successText;
                                        bd = activeStyle.successBorder;
                                    } else if (isPicked && !pairCorrect) {
                                        bg = activeStyle.dangerBg;
                                        fg = activeStyle.dangerText;
                                        bd = activeStyle.dangerBorder;
                                    }
                                }

                                return (
                                    <button
                                        key={`${opt[0]}-${opt[1]}`}
                                        type="button"
                                        disabled={pairCorrect !== null}
                                        onClick={() => handleSelectPairOption(opt)}
                                        style={{ backgroundColor: bg, color: fg, borderColor: bd }}
                                        className="font-ipa flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border px-4 text-lg font-medium cursor-pointer disabled:cursor-default transition-opacity hover:opacity-90"
                                    >
                                        <span>{formatPairLabel(opt)}</span>
                                        {pairCorrect !== null && isTarget && <Check className="h-4 w-4" />}
                                        {pairCorrect !== null && isPicked && !pairCorrect && <X className="h-4 w-4" />}
                                    </button>
                                );
                            })}
                        </div>

                        {pairCorrect !== null && (
                            <div
                                style={{
                                    backgroundColor: pairCorrect ? activeStyle.successBg : activeStyle.dangerBg,
                                    color: pairCorrect ? activeStyle.successText : activeStyle.dangerText,
                                    borderColor: pairCorrect ? activeStyle.successBorder : activeStyle.dangerBorder,
                                }}
                                className="flex flex-col gap-1.5 rounded-2xl border p-4 text-xs sm:text-sm"
                            >
                                <div className="font-bold">
                                    {pairCorrect
                                        ? `Correcto: ${formatPairLabel(currentPair.contrastItemIds)}`
                                        : `Respuesta correcta: ${formatPairLabel(currentPair.contrastItemIds)}`}
                                </div>
                                {currentPair.featureNote?.es && (
                                    <p className="leading-relaxed opacity-95">{currentPair.featureNote.es}</p>
                                )}
                            </div>
                        )}

                        <div
                            style={{ borderColor: activeStyle.border }}
                            className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t"
                        >
                            <button
                                type="button"
                                onClick={() => handleNextPair(-1)}
                                style={{
                                    backgroundColor: activeStyle.surfaceMuted,
                                    color: activeStyle.text,
                                    borderColor: activeStyle.border,
                                }}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-xs font-semibold cursor-pointer"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Anterior</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setPairScore({ tried: 0, correct: 0 });
                                    setPairIndex(0);
                                    setSelectedPair(null);
                                    setPairCorrect(null);
                                }}
                                style={{ color: activeStyle.textMuted }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer hover:opacity-80"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>Reiniciar</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => handleNextPair(1)}
                                style={{
                                    backgroundColor: activeStyle.accent,
                                    color: activeStyle.btnText,
                                }}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold cursor-pointer"
                            >
                                <span>Siguiente</span>
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
