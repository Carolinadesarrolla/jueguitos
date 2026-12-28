"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Share2, BookOpen, Keyboard, Check, X, ChevronRight, ArrowRightLeft, Type, Eye } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { GameShell, GameMenuItem } from "@/components/game/GameShell";
import { GameModal } from "@/components/game/GameModal";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { StatTile, ResetConfirmButton } from "@/components/game/StatsWidgets";
import { ToastState } from "@/components/game/Toast";
import { runConfetti } from "@/lib/confetti";
import { copyToClipboard } from "@/lib/clipboard";
import {
    russianAlphabet,
    russianWords,
    russianKeyboardRows,
    RussianLetterItem,
    RussianWordItem,
} from "@/lib/games/data/ruso";
import {
    pickWeightedItem,
    updateWeight,
    computeMasteryPercent,
    buildMultipleChoiceOptions,
    normalizeAnswer,
} from "@/lib/games/adaptive";
import { notifyProgressUpdated } from "@/lib/games/cloud-sync";

type GameMode = "letras" | "palabras";
type DirectionMode = "cyr-to-lat" | "lat-to-cyr" | "mixto";
type InputMethod = "opciones" | "escritura";

const UI_COPY: Record<string, { share: string; cancel: string; answer: string; copied: string; copyFail: string; backspace: string; space: string; findChar: string; recommended: string; newRound: string; standardFont: string; showMeaning: string }> = {
    es: { share: "Compartir", cancel: "Cancelar", answer: "Respuesta", copied: "Estadísticas copiadas", copyFail: "No se pudo copiar", backspace: "Borrar", space: "Espacio", findChar: "Encuentra la letra:", recommended: "Rec. 40%", newRound: "Siguiente", standardFont: "Fuente estándar (Playfair Display)", showMeaning: "Mostrar significado (palabras)" },
    de: { share: "Teilen", cancel: "Abbrechen", answer: "Antwort", copied: "Statistiken kopiert", copyFail: "Kopieren fehlgeschlagen", backspace: "Löschen", space: "Leer", findChar: "Finde den Buchstaben:", recommended: "Empf. 40%", newRound: "Weiter", standardFont: "Standardschrift (Playfair Display)", showMeaning: "Bedeutung anzeigen (Wörter)" },
    pl: { share: "Udostępnij", cancel: "Anuluj", answer: "Odpowiedź", copied: "Skopiowano statystyki", copyFail: "Nie udało się skopiować", backspace: "Usuń", space: "Spacja", findChar: "Znajdź literę:", recommended: "Zal. 40%", newRound: "Dalej", standardFont: "Standardowa czcionka (Playfair Display)", showMeaning: "Pokaż znaczenie (słowa)" },
    ru: { share: "Поделиться", cancel: "Отмена", answer: "Ответ", copied: "Статистика скопирована", copyFail: "Не удалось скопировать", backspace: "Стереть", space: "Пробел", findChar: "Найди букву:", recommended: "Рек. 40%", newRound: "Далее", standardFont: "Стандартный шрифт (Playfair Display)", showMeaning: "Показывать перевод (слова)" },
    pt: { share: "Partilhar", cancel: "Cancelar", answer: "Resposta", copied: "Estatísticas copiadas", copyFail: "Falha ao copiar", backspace: "Apagar", space: "Espaço", findChar: "Encontra a letra:", recommended: "Rec. 40%", newRound: "Próximo", standardFont: "Fonte padrão (Playfair Display)", showMeaning: "Mostrar significado (palavras)" },
    uk: { share: "Поділитися", cancel: "Скасувати", answer: "Відповідь", copied: "Статистику скопійовано", copyFail: "Не вдалося скопіювати", backspace: "Стерти", space: "Пробіл", findChar: "Знайди літеру:", recommended: "Рек. 40%", newRound: "Далі", standardFont: "Стандартний шрифт (Playfair Display)", showMeaning: "Показувати значення (слова)" },
    en: { share: "Share", cancel: "Cancel", answer: "Answer", copied: "Stats copied", copyFail: "Could not copy", backspace: "Backspace", space: "Space", findChar: "Find the letter:", recommended: "Rec. 40%", newRound: "Next", standardFont: "Standard font (Playfair Display)", showMeaning: "Show meaning (words)" },
};

function getPromptFontClass(text: string): string {
    if (text.length > 14) return "text-xl sm:text-3xl md:text-4xl";
    if (text.length > 8) return "text-2xl sm:text-4xl md:text-5xl";
    return "text-4xl sm:text-6xl";
}

export default function RusoGamePage() {
    const { activeStyle, setActiveGameName } = useGameConfig();
    const { gameLang, t: centralT } = useLanguage();
    const t = centralT.ruso;
    const ui = UI_COPY[gameLang] || UI_COPY.es;

    const [mounted, setMounted] = useState(false);
    const [gameMode, setGameMode] = useState<GameMode>("letras");
    const [direction, setDirection] = useState<DirectionMode>("cyr-to-lat");
    const [inputMethod, setInputMethod] = useState<InputMethod>("opciones");
    const [useStandardPreviewFont, setUseStandardPreviewFont] = useState(false);
    const [showWordMeaning, setShowWordMeaning] = useState(true);

    const [played, setPlayed] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [incorrectCount, setIncorrectCount] = useState(0);
    const [streak, setStreak] = useState(0);
    const [maxStreak, setMaxStreak] = useState(0);
    const [letterWeights, setLetterWeights] = useState<Record<string, number>>({});
    const [wordWeights, setWordWeights] = useState<Record<string, number>>({});

    const [currentLetter, setCurrentLetter] = useState<RussianLetterItem | null>(null);
    const [currentWord, setCurrentWord] = useState<RussianWordItem | null>(null);
    const [activeDirection, setActiveDirection] = useState<"cyr-to-lat" | "lat-to-cyr">("cyr-to-lat");
    const [options, setOptions] = useState<(RussianLetterItem | RussianWordItem)[]>([]);
    const [typedValue, setTypedValue] = useState("");
    const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
    const [answered, setAnswered] = useState(false);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [toast, setToast] = useState<ToastState | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stopConfettiRef = useRef<(() => void) | null>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const showToast = useCallback((message: string, tone: ToastState["tone"] = "default") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, tone });
        toastTimerRef.current = setTimeout(() => setToast(null), 2400);
    }, []);

    useEffect(() => {
        setActiveGameName(t.title);
        return () => setActiveGameName(null);
    }, [setActiveGameName, t.title]);

    useEffect(() => {
        try {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setPlayed(parseInt(localStorage.getItem("ruso-played") || "0", 10) || 0);
            setCorrectCount(parseInt(localStorage.getItem("ruso-correct") || "0", 10) || 0);
            setIncorrectCount(parseInt(localStorage.getItem("ruso-incorrect") || "0", 10) || 0);
            setStreak(parseInt(localStorage.getItem("ruso-streak") || "0", 10) || 0);
            setMaxStreak(parseInt(localStorage.getItem("ruso-maxstreak") || "0", 10) || 0);
            const lw = localStorage.getItem("ruso-letter-weights");
            if (lw) setLetterWeights(JSON.parse(lw));
            const ww = localStorage.getItem("ruso-word-weights");
            if (ww) setWordWeights(JSON.parse(ww));
            if (localStorage.getItem("ruso-standard-preview-font") === "true") {
                setUseStandardPreviewFont(true);
            }
            if (localStorage.getItem("ruso-show-word-meaning") === "false") {
                setShowWordMeaning(false);
            }
        } catch {
            // ignore
        }
        setMounted(true);
        return () => {
            stopConfettiRef.current?.();
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    const mastery = useMemo(() => computeMasteryPercent(russianAlphabet, letterWeights), [letterWeights]);
    const wordMastery = useMemo(() => computeMasteryPercent(russianWords, wordWeights), [wordWeights]);

    const generateQuestion = useCallback(
        (mode = gameMode, dir = direction, lw = letterWeights, ww = wordWeights) => {
            stopConfettiRef.current?.();
            const resolvedDir: "cyr-to-lat" | "lat-to-cyr" =
                dir === "mixto" ? (Math.random() < 0.5 ? "cyr-to-lat" : "lat-to-cyr") : dir;
            setActiveDirection(resolvedDir);
            setTypedValue("");
            setSelectedOptionId(null);
            setAnswered(false);
            setIsCorrect(null);

            if (mode === "letras") {
                const picked = pickWeightedItem(russianAlphabet, lw, currentLetter?.id);
                setCurrentLetter(picked);
                setCurrentWord(null);
                setOptions(buildMultipleChoiceOptions(russianAlphabet, picked, 4));
            } else {
                const picked = pickWeightedItem(russianWords, ww, currentWord?.id);
                setCurrentWord(picked);
                setCurrentLetter(null);
                setOptions(buildMultipleChoiceOptions(russianWords, picked, 4));
            }
        },
        [currentLetter?.id, currentWord?.id, direction, gameMode, letterWeights, wordWeights]
    );

    useEffect(() => {
        if (mounted && !currentLetter && !currentWord) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            generateQuestion("letras", direction, letterWeights, wordWeights);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mounted]);

    const recordAnswer = (id: string, ok: boolean) => {
        const nextPlayed = played + 1;
        const nextCorrect = ok ? correctCount + 1 : correctCount;
        const nextIncorrect = ok ? incorrectCount : incorrectCount + 1;
        const nextStreak = ok ? streak + 1 : 0;
        const nextMaxStreak = Math.max(maxStreak, nextStreak);

        setPlayed(nextPlayed);
        setCorrectCount(nextCorrect);
        setIncorrectCount(nextIncorrect);
        setStreak(nextStreak);
        setMaxStreak(nextMaxStreak);

        localStorage.setItem("ruso-played", String(nextPlayed));
        localStorage.setItem("ruso-correct", String(nextCorrect));
        localStorage.setItem("ruso-incorrect", String(nextIncorrect));
        localStorage.setItem("ruso-streak", String(nextStreak));
        localStorage.setItem("ruso-maxstreak", String(nextMaxStreak));

        if (gameMode === "letras") {
            const nextW = updateWeight(letterWeights, id, ok);
            setLetterWeights(nextW);
            localStorage.setItem("ruso-letter-weights", JSON.stringify(nextW));
        } else {
            const nextW = updateWeight(wordWeights, id, ok);
            setWordWeights(nextW);
            localStorage.setItem("ruso-word-weights", JSON.stringify(nextW));
        }
        notifyProgressUpdated("ruso");

        if (ok && nextStreak > 0 && nextStreak % 10 === 0) {
            stopConfettiRef.current = runConfetti(canvasRef.current);
        }
    };

    const handleSelectOption = (optionId: string) => {
        if (answered) return;
        const target = gameMode === "letras" ? currentLetter : currentWord;
        if (!target) return;

        const ok = optionId === target.id;
        setSelectedOptionId(optionId);
        setAnswered(true);
        setIsCorrect(ok);
        recordAnswer(target.id, ok);
    };

    const handleCheckTyped = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (answered || !typedValue.trim()) return;
        const target = gameMode === "letras" ? currentLetter : currentWord;
        if (!target) return;

        const inputNorm = normalizeAnswer(typedValue);
        let ok = false;
        if (gameMode === "letras" && currentLetter) {
            const expected = activeDirection === "cyr-to-lat" ? currentLetter.latin : currentLetter.cirilicLower;
            ok = inputNorm === normalizeAnswer(expected) || (activeDirection === "lat-to-cyr" && inputNorm === normalizeAnswer(currentLetter.cirilicUpper));
        } else if (gameMode === "palabras" && currentWord) {
            const expected = activeDirection === "cyr-to-lat" ? currentWord.latin : currentWord.word;
            ok = inputNorm === normalizeAnswer(expected);
        }

        setAnswered(true);
        setIsCorrect(ok);
        recordAnswer(target.id, ok);
    };

    const handleResetStats = () => {
        setPlayed(0);
        setCorrectCount(0);
        setIncorrectCount(0);
        setStreak(0);
        setMaxStreak(0);
        setLetterWeights({});
        setWordWeights({});
        ["ruso-played", "ruso-correct", "ruso-incorrect", "ruso-streak", "ruso-maxstreak", "ruso-letter-weights", "ruso-word-weights"].forEach((k) =>
            localStorage.removeItem(k)
        );
        showToast(t.statsResetBtn, "default");
    };

    const handleShare = async () => {
        const rate = played > 0 ? Math.round((correctCount / played) * 100) : 0;
        const text = `${t.title}\n${t.statsPlayed}: ${played} · ${t.statsWinRate}: ${rate}%\n${t.streak}: ${streak} · ${t.maxStreak}: ${maxStreak}\n${t.mastery}: ${mastery}%`;
        const ok = await copyToClipboard(text);
        showToast(ok ? ui.copied : ui.copyFail, ok ? "success" : "danger");
    };

    const targetItem = gameMode === "letras" ? currentLetter : currentWord;
    const promptText = useMemo(() => {
        if (gameMode === "letras" && currentLetter) {
            return activeDirection === "cyr-to-lat" ? currentLetter.char : currentLetter.latin;
        }
        if (gameMode === "palabras" && currentWord) {
            return activeDirection === "cyr-to-lat" ? currentWord.word : currentWord.latin;
        }
        return "";
    }, [activeDirection, currentLetter, currentWord, gameMode]);

    const expectedAnswerLabel = useMemo(() => {
        if (gameMode === "letras" && currentLetter) {
            return activeDirection === "cyr-to-lat" ? currentLetter.latin : currentLetter.char;
        }
        if (gameMode === "palabras" && currentWord) {
            return activeDirection === "cyr-to-lat" ? currentWord.latin : currentWord.word;
        }
        return "";
    }, [activeDirection, currentLetter, currentWord, gameMode]);

    const winRate = played > 0 ? Math.round((correctCount / played) * 100) : 0;

    if (!mounted || !targetItem) {
        return (
            <div style={{ backgroundColor: activeStyle.bg }} className="flex-1 flex items-center justify-center py-20">
                <div
                    className="h-8 w-8 rounded-full border-4 border-t-transparent animate-spin"
                    style={{ borderColor: activeStyle.accent, borderTopColor: "transparent" }}
                />
            </div>
        );
    }

    const menuItems: GameMenuItem[] = [
        {
            id: "standard-font",
            label: ui.standardFont,
            icon: <Type className="h-4 w-4" />,
            checked: useStandardPreviewFont,
            keepOpen: true,
            dividerBefore: true,
            onClick: () => {
                setUseStandardPreviewFont((prev) => {
                    const next = !prev;
                    try {
                        localStorage.setItem("ruso-standard-preview-font", String(next));
                    } catch {
                        // ignore
                    }
                    return next;
                });
            },
        },
        {
            id: "show-meaning",
            label: ui.showMeaning,
            icon: <Eye className="h-4 w-4" />,
            checked: showWordMeaning,
            keepOpen: true,
            onClick: () => {
                setShowWordMeaning((prev) => {
                    const next = !prev;
                    try {
                        localStorage.setItem("ruso-show-word-meaning", String(next));
                    } catch {
                        // ignore
                    }
                    return next;
                });
            },
        },
        {
            id: "share",
            label: ui.share,
            icon: <Share2 className="h-4 w-4" />,
            dividerBefore: true,
            onClick: handleShare,
        },
    ];

    return (
        <GameShell
            title={t.title}
            subtitle={t.subtitle}
            maxWidthClass="max-w-4xl"
            onHelp={() => setShowHelp(true)}
            onStats={() => setShowStats(true)}
            onReset={() => generateQuestion()}
            helpLabel={t.howToPlay}
            statsLabel={t.stats}
            resetLabel={ui.newRound}
            menuItems={menuItems}
            confettiRef={canvasRef}
            toast={toast}
            controls={
                <div className="flex w-full flex-col gap-3.5">
                    <div
                        style={{ borderColor: activeStyle.border }}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 sm:border-b"
                    >
                        <div
                            style={{ borderColor: activeStyle.border }}
                            className="flex-1 min-w-0 border-b sm:border-b-0"
                        >
                            <SegmentedControl<GameMode>
                                ariaLabel="Modo"
                                variant="tabs"
                                hideBorder
                                value={gameMode}
                                onChange={(m) => {
                                    setGameMode(m);
                                    generateQuestion(m, direction, letterWeights, wordWeights);
                                }}
                                options={[
                                    { value: "letras", label: t.lettersMode, icon: <BookOpen className="h-3.5 w-3.5" /> },
                                    {
                                        value: "palabras",
                                        label: t.wordsMode,
                                        badge: mastery < 40 ? ui.recommended : undefined,
                                    },
                                ]}
                            />
                        </div>

                        <div style={{ color: activeStyle.textMuted }} className="flex items-center justify-end gap-3 text-xs sm:text-sm font-semibold tabular-nums shrink-0 pr-1">
                            <span>{t.mastery}: <strong style={{ color: activeStyle.accent }}>{gameMode === "letras" ? mastery : wordMastery}%</strong></span>
                            <span aria-hidden="true">·</span>
                            <span>{t.streak}: <strong style={{ color: activeStyle.text }}>{streak}</strong></span>
                        </div>
                    </div>

                    <div
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] gap-3.5 rounded-3xl border p-3.5 sm:p-4"
                    >
                        <div className="flex flex-col gap-1.5 min-w-0">
                            <span
                                style={{ color: activeStyle.textMuted }}
                                className="text-[11px] font-bold uppercase tracking-wider px-0.5"
                            >
                                {t.direction}
                            </span>
                            <SegmentedControl<DirectionMode>
                                ariaLabel={t.direction}
                                size="sm"
                                variant="segmented"
                                showCheck={false}
                                fullWidth
                                value={direction}
                                onChange={(d) => {
                                    setDirection(d);
                                    generateQuestion(gameMode, d, letterWeights, wordWeights);
                                }}
                                options={[
                                    { value: "cyr-to-lat", label: t.cyrToLat, icon: <ArrowRightLeft className="h-3 w-3" /> },
                                    { value: "lat-to-cyr", label: t.latToCyr },
                                    { value: "mixto", label: t.mixed },
                                ]}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5 min-w-0">
                            <span
                                style={{ color: activeStyle.textMuted }}
                                className="text-[11px] font-bold uppercase tracking-wider px-0.5"
                            >
                                {t.inputMethod}
                            </span>
                            <SegmentedControl<InputMethod>
                                ariaLabel={t.inputMethod}
                                size="sm"
                                variant="segmented"
                                showCheck={false}
                                fullWidth
                                value={inputMethod}
                                onChange={(m) => {
                                    setInputMethod(m);
                                    setTypedValue("");
                                    setAnswered(false);
                                    setIsCorrect(null);
                                }}
                                options={[
                                    { value: "opciones", label: t.options },
                                    { value: "escritura", label: t.writing, icon: <Keyboard className="h-3 w-3" /> },
                                ]}
                            />
                        </div>
                    </div>
                </div>
            }
        >
            {/* Main Flashcard */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center rounded-3xl border p-6 sm:p-9 text-center min-h-[195px] sm:min-h-[225px]"
            >
                <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold mb-3">
                    {activeDirection === "cyr-to-lat" ? t.cyrToLat : ui.findChar}
                </span>

                <div
                    className={`font-bold tracking-wide break-words max-w-full ${getPromptFontClass(promptText)} ${
                        useStandardPreviewFont && activeDirection === "cyr-to-lat" ? "font-ruso-playfair" : ""
                    }`}
                >
                    {promptText}
                </div>

                {gameMode === "palabras" && currentWord && (showWordMeaning || answered) && (
                    <p style={{ color: activeStyle.textMuted }} className="mt-3 text-xs sm:text-sm font-medium">
                        {t.meaning}: <span className="font-bold" style={{ color: activeStyle.text }}>{currentWord.meanings[gameLang] || currentWord.meanings.es}</span>
                    </p>
                )}

                {answered && (
                    <div
                        style={{
                            backgroundColor: isCorrect ? activeStyle.successBg : activeStyle.dangerBg,
                            borderColor: isCorrect ? activeStyle.successBorder : activeStyle.dangerBorder,
                            color: isCorrect ? activeStyle.successText : activeStyle.dangerText,
                        }}
                        className="mt-5 w-full max-w-md rounded-2xl border px-4 py-3 text-sm font-bold flex items-center justify-center gap-2 animate-fade-in"
                    >
                        {isCorrect ? <Check className="h-4 w-4 shrink-0" /> : <X className="h-4 w-4 shrink-0" />}
                        <span>
                            {isCorrect ? t.correct : `${t.incorrect} · ${ui.answer}: ${expectedAnswerLabel}`}
                        </span>
                    </div>
                )}
            </section>

            {/* Answer Controls */}
            {inputMethod === "opciones" ? (
                <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {options.map((opt) => {
                        const isLetter = gameMode === "letras";
                        const label = isLetter
                            ? activeDirection === "cyr-to-lat"
                                ? (opt as RussianLetterItem).latin
                                : (opt as RussianLetterItem).char
                            : activeDirection === "cyr-to-lat"
                                ? (opt as RussianWordItem).latin
                                : (opt as RussianWordItem).word;

                        const isTarget = opt.id === targetItem.id;
                        const isChosen = opt.id === selectedOptionId;

                        let bg = activeStyle.card;
                        let border = activeStyle.border;
                        let text = activeStyle.text;

                        if (answered) {
                            if (isTarget) {
                                bg = activeStyle.successBg;
                                border = activeStyle.successBorder;
                                text = activeStyle.successText;
                            } else if (isChosen && !isTarget) {
                                bg = activeStyle.dangerBg;
                                border = activeStyle.dangerBorder;
                                text = activeStyle.dangerText;
                            }
                        }

                        return (
                            <button
                                key={opt.id}
                                type="button"
                                disabled={answered}
                                onClick={() => handleSelectOption(opt.id)}
                                style={{ backgroundColor: bg, borderColor: border, color: text }}
                                className="min-h-[56px] rounded-2xl border-2 px-4 py-3 text-base sm:text-lg font-bold break-words cursor-pointer transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-default"
                            >
                                {label}
                            </button>
                        );
                    })}
                </section>
            ) : (
                <section className="flex flex-col gap-3">
                    <form onSubmit={handleCheckTyped} className="flex gap-2">
                        <input
                            ref={inputRef}
                            type="text"
                            value={typedValue}
                            disabled={answered}
                            onChange={(e) => setTypedValue(e.target.value)}
                            placeholder={activeDirection === "cyr-to-lat" ? t.placeholderWrite : t.placeholderWriteCyr}
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="flex-1 min-w-0 h-12 rounded-full border px-5 text-sm sm:text-base font-semibold disabled:opacity-50"
                        />
                        {(() => {
                            const checkDisabled = answered || !typedValue.trim();
                            return (
                                <button
                                    type="submit"
                                    disabled={checkDisabled}
                                    style={{
                                        backgroundColor: checkDisabled ? activeStyle.surfaceHigh : activeStyle.accent,
                                        color: checkDisabled ? activeStyle.textMuted : activeStyle.btnText,
                                    }}
                                    className="h-12 shrink-0 rounded-full px-5 sm:px-6 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors disabled:cursor-not-allowed"
                                >
                                    {t.check}
                                </button>
                            );
                        })()}
                    </form>

                    {activeDirection === "lat-to-cyr" && (
                        <div
                            style={{ backgroundColor: activeStyle.card, borderColor: activeStyle.border }}
                            className="rounded-2xl border p-2.5 sm:p-3 flex flex-col gap-1.5"
                        >
                            <span style={{ color: activeStyle.textMuted }} className="text-[11px] font-bold uppercase tracking-wider px-1">
                                {t.keyboardTitle}
                            </span>
                            {russianKeyboardRows.map((row, idx) => (
                                <div key={idx} className="flex flex-wrap justify-center gap-1 sm:gap-1.5">
                                    {row.map((ch) => (
                                        <button
                                            key={ch}
                                            type="button"
                                            disabled={answered}
                                            onClick={() => setTypedValue((prev) => prev + ch)}
                                            style={{
                                                backgroundColor: activeStyle.keyBg,
                                                borderColor: activeStyle.border,
                                                color: activeStyle.text,
                                            }}
                                            className="min-w-[30px] sm:min-w-[38px] min-h-[40px] sm:min-h-[42px] px-1.5 rounded-lg border text-sm sm:text-base font-bold cursor-pointer hover:opacity-85 active:scale-95 disabled:opacity-40"
                                        >
                                            {ch}
                                        </button>
                                    ))}
                                </div>
                            ))}
                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                                {gameMode === "palabras" && (
                                    <button
                                        type="button"
                                        disabled={answered}
                                        onClick={() => setTypedValue((prev) => prev + " ")}
                                        style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.text }}
                                        className="min-h-[40px] rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-40"
                                    >
                                        {ui.space}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={answered || typedValue.length === 0}
                                    onClick={() => setTypedValue((prev) => prev.slice(0, -1))}
                                    style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.text }}
                                    className={`min-h-[40px] rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-40 ${gameMode === "letras" ? "col-span-2" : ""}`}
                                >
                                    ⌫ {ui.backspace}
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {answered && (
                <div className="flex justify-center">
                    <button
                        type="button"
                        onClick={() => generateQuestion()}
                        style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                        className="inline-flex min-h-[48px] w-full sm:w-auto sm:min-w-[220px] items-center justify-center gap-2 rounded-full px-7 text-sm font-bold cursor-pointer transition-opacity hover:opacity-90"
                    >
                        <span>{t.next}</span>
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* Help Modal with scrollable Cyrillic table */}
            <GameModal open={showHelp} onClose={() => setShowHelp(false)} title={t.helpTitle} maxWidthClass="max-w-2xl" closeLabel={t.btnClose}>
                <div className="flex flex-col gap-4 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{t.helpDesc1}</p>
                    <p>{t.helpDesc2}</p>
                    <p>{t.helpDesc3}</p>

                    <div style={{ borderColor: activeStyle.border }} className="overflow-x-auto rounded-2xl border">
                        <table className="w-full min-w-[360px] border-collapse text-xs sm:text-sm">
                            <thead>
                                <tr style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.textMuted }} className="border-b font-bold">
                                    <th className="px-3 py-2.5 text-left">{t.colcirilic}</th>
                                    <th className="px-3 py-2.5 text-left">{t.colTranslit}</th>
                                    <th className="px-3 py-2.5 text-left">{t.colSound}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {russianAlphabet.map((letter) => (
                                    <tr key={letter.id} style={{ borderColor: activeStyle.border }} className="border-b last:border-b-0">
                                        <td className="px-3 py-2 text-base font-bold">{letter.char}</td>
                                        <td className="px-3 py-2 font-mono font-bold" style={{ color: activeStyle.accent }}>{letter.latin}</td>
                                        <td className="px-3 py-2" style={{ color: activeStyle.textMuted }}>
                                            {t.alphabetTips[letter.id as keyof typeof t.alphabetTips] || ""}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </GameModal>

            {/* Stats Modal */}
            <GameModal open={showStats} onClose={() => setShowStats(false)} title={t.stats} closeLabel={t.btnClose}>
                <div className="flex flex-col gap-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <StatTile label={t.statsPlayed} value={played} />
                        <StatTile label={t.statsWinRate} value={`${winRate}%`} tone="accent" />
                        <StatTile label={t.statsCorrect} value={correctCount} tone="success" />
                        <StatTile label={t.statsIncorrect} value={incorrectCount} tone="danger" />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <StatTile label={t.streak} value={streak} />
                        <StatTile label={t.maxStreak} value={maxStreak} />
                    </div>

                    <div style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border }} className="rounded-2xl border p-4">
                        <div className="flex items-center justify-between text-xs font-bold mb-2">
                            <span>{t.mastery}</span>
                            <span className="tabular-nums" style={{ color: activeStyle.accent }}>{mastery}%</span>
                        </div>
                        <div style={{ backgroundColor: activeStyle.card }} className="h-2.5 w-full rounded-full overflow-hidden">
                            <div style={{ width: `${mastery}%`, backgroundColor: activeStyle.accent }} className="h-full rounded-full transition-all duration-300" />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                            type="button"
                            onClick={handleShare}
                            style={{ backgroundColor: activeStyle.surfaceMuted, borderColor: activeStyle.border, color: activeStyle.text }}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 text-xs font-bold cursor-pointer hover:opacity-85"
                        >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>{ui.share}</span>
                        </button>
                        <ResetConfirmButton
                            label={t.statsResetBtn}
                            confirmLabel={t.statsResetConfirm}
                            cancelLabel={ui.cancel}
                            onConfirm={handleResetStats}
                        />
                    </div>
                </div>
            </GameModal>
        </GameShell>
    );
}
