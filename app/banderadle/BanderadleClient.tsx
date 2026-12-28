"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Share2, Search, Globe, Flag, Check, X, Lightbulb, Eye } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { GameShell, GameMenuItem } from "@/components/game/GameShell";
import { GameModal } from "@/components/game/GameModal";
import { SegmentedControl } from "@/components/game/SegmentedControl";
import { StatTile, DistributionBar, ResetConfirmButton } from "@/components/game/StatsWidgets";
import { ToastState } from "@/components/game/Toast";
import { runConfetti } from "@/lib/confetti";
import { copyToClipboard } from "@/lib/clipboard";
import countriesData from "@/public/paises.json";
import {
    Country,
    BanderadleMode,
    BanderadleStats,
    BANDERADLE_MAX_ATTEMPTS,
    createDefaultBanderadleStats,
    normalizeBanderadleStats,
    normalizeString,
    calculateDistance,
    calculateBearingArrow,
    isNeighbor,
    getCountryDisplayName,
    recordBanderadleResult,
    combineBanderadleStats,
} from "@/lib/games/banderadle";
import { notifyProgressUpdated } from "@/lib/games/cloud-sync";

const STORAGE_KEY = "banderadle-game-stats";
const MOSAIC_TOTAL = 6;

const CANCEL_LABEL: Record<string, string> = {
    es: "Cancelar",
    de: "Abbrechen",
    pl: "Anuluj",
    ru: "Отмена",
    pt: "Cancelar",
    uk: "Скасувати",
    en: "Cancel",
};

const PLACEHOLDER_FALLBACK: Record<string, string> = {
    es: "Escribe un país...",
    de: "Land eingeben...",
    pl: "Wpisz kraj...",
    ru: "Введите страну...",
    pt: "Escreva um país...",
    uk: "Введіть країну...",
    en: "Type a country...",
};

const MENU_COPY: Record<string, { revealPiece: string; revealCountry: string }> = {
    es: { revealPiece: "Revelar 1 pieza", revealCountry: "Revelar país" },
    de: { revealPiece: "1 Teil aufdecken", revealCountry: "Land aufdecken" },
    pl: { revealPiece: "Odsłoń 1 kawałek", revealCountry: "Odkryj kraj" },
    ru: { revealPiece: "Открыть 1 часть", revealCountry: "Показать страну" },
    pt: { revealPiece: "Revelar 1 peça", revealCountry: "Revelar país" },
    uk: { revealPiece: "Відкрити 1 частину", revealCountry: "Показати країну" },
    en: { revealPiece: "Reveal 1 piece", revealCountry: "Reveal country" },
};

export default function BanderadlePage() {
    const { activeStyle, setActiveGameName } = useGameConfig();
    const { t: fullTranslations, gameLang } = useLanguage();
    const t = fullTranslations.banderadle;

    const allCountries = countriesData as Country[];

    const [mounted, setMounted] = useState(false);
    const [gameMode, setGameMode] = useState<BanderadleMode>("normal");
    const [targetCountry, setTargetCountry] = useState<Country | null>(null);
    const [guesses, setGuesses] = useState<Country[]>([]);
    const [query, setQuery] = useState("");
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
    const [gameStatus, setGameStatus] = useState<"playing" | "won" | "lost">("playing");
    const [revealedPieces, setRevealedPieces] = useState<number[]>([]);
    const [shakeInput, setShakeInput] = useState(false);

    const [showHelp, setShowHelp] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [showResultModal, setShowResultModal] = useState(false);
    const [stats, setStats] = useState<BanderadleStats>(createDefaultBanderadleStats);
    const [statsTab, setStatsTab] = useState<"global" | BanderadleMode>("global");
    const [toast, setToast] = useState<ToastState | null>(null);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const stopConfettiRef = useRef<(() => void) | null>(null);
    const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const autocompleteRef = useRef<HTMLDivElement | null>(null);

    const showToast = useCallback((message: string, tone: ToastState["tone"] = "default") => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, tone });
        toastTimerRef.current = setTimeout(() => setToast(null), 2400);
    }, []);

    const startNewGame = useCallback((mode?: BanderadleMode) => {
        stopConfettiRef.current?.();
        stopConfettiRef.current = null;
        if (mode) setGameMode(mode);
        const picked = allCountries[Math.floor(Math.random() * allCountries.length)];
        setTargetCountry(picked);
        setGuesses([]);
        setQuery("");
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
        setGameStatus("playing");
        setRevealedPieces([]);
        setShowResultModal(false);
    }, [allCountries]);

    useEffect(() => {
        setActiveGameName(gameMode === "easy" ? t.titleEasy : t.titleNormal);
        return () => setActiveGameName(null);
    }, [setActiveGameName, gameMode, t.titleEasy, t.titleNormal]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            if (raw) setStats(normalizeBanderadleStats(JSON.parse(raw)));
        } catch {
            setStats(createDefaultBanderadleStats());
        }
        startNewGame("normal");
        setMounted(true);
        return () => {
            stopConfettiRef.current?.();
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, [startNewGame]);

    useEffect(() => {
        function handleOutside(e: MouseEvent) {
            if (autocompleteRef.current && !autocompleteRef.current.contains(e.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const persistStats = (next: BanderadleStats) => {
        setStats(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            notifyProgressUpdated("banderadle");
        } catch {
            // ignore
        }
    };

    const getContinentName = (continent: string) =>
        t.continentNames[continent as keyof typeof t.continentNames] || continent;

    const suggestions = useMemo(() => {
        const norm = normalizeString(query);
        if (!norm) return [];
        const guessedIds = new Set(guesses.map((g) => g.id));
        return allCountries
            .filter((c) => !guessedIds.has(c.id))
            .filter((c) => {
                const display = normalizeString(getCountryDisplayName(c, gameLang));
                const esName = normalizeString(c.nombre);
                return display.includes(norm) || esName.includes(norm);
            })
            .slice(0, 8);
    }, [allCountries, gameLang, guesses, query]);

    const submitCountry = (country: Country) => {
        if (!targetCountry || gameStatus !== "playing") return;
        if (guesses.some((g) => g.id === country.id)) return;

        const nextGuesses = [...guesses, country];
        setGuesses(nextGuesses);
        setQuery("");
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);

        if (country.id === targetCountry.id) {
            setGameStatus("won");
            setRevealedPieces([0, 1, 2, 3, 4, 5]);
            persistStats(recordBanderadleResult(stats, gameMode, true, nextGuesses.length));
            stopConfettiRef.current = runConfetti(canvasRef.current);
            setTimeout(() => setShowResultModal(true), 450);
            return;
        }

        // Reveal a random hidden mosaic piece
        setRevealedPieces((prev) => {
            const hidden = Array.from({ length: MOSAIC_TOTAL }, (_, i) => i).filter((i) => !prev.includes(i));
            if (hidden.length === 0) return prev;
            const pick = hidden[Math.floor(Math.random() * hidden.length)];
            return [...prev, pick];
        });

        if (nextGuesses.length >= BANDERADLE_MAX_ATTEMPTS) {
            setGameStatus("lost");
            setRevealedPieces([0, 1, 2, 3, 4, 5]);
            persistStats(recordBanderadleResult(stats, gameMode, false, nextGuesses.length));
            setTimeout(() => setShowResultModal(true), 450);
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedSuggestionIndex >= 0 && suggestions[selectedSuggestionIndex]) {
            submitCountry(suggestions[selectedSuggestionIndex]);
            return;
        }
        const norm = normalizeString(query);
        const exact = allCountries.find(
            (c) =>
                normalizeString(getCountryDisplayName(c, gameLang)) === norm ||
                normalizeString(c.nombre) === norm
        );
        if (exact && !guesses.some((g) => g.id === exact.id)) {
            submitCountry(exact);
            return;
        }
        if (suggestions.length > 0) {
            submitCountry(suggestions[0]);
            return;
        }
        setShakeInput(true);
        setTimeout(() => setShakeInput(false), 380);
    };

    const handleShare = async () => {
        if (!targetCountry) return;
        const modeLabel = gameMode === "easy" ? t.modeLabelEasy : t.modeLabelNormal;
        const score = gameStatus === "won" ? `${guesses.length}/${BANDERADLE_MAX_ATTEMPTS}` : `X/${BANDERADLE_MAX_ATTEMPTS}`;
        const lines = guesses.map((g) => {
            const sameCont = g.continente === targetCountry.continente ? "🟩" : "🟥";
            const neighbor = isNeighbor(g, targetCountry) ? "🟩" : "🟥";
            const dist = g.id === targetCountry.id ? "🎯" : calculateBearingArrow(g.latitud, g.longitud, targetCountry.latitud, targetCountry.longitud);
            return `${sameCont}${neighbor} ${dist}`;
        });
        const ok = await copyToClipboard(`${gameMode === "easy" ? t.titleEasy : t.titleNormal} (${modeLabel}) ${score}\n\n${lines.join("\n")}`);
        showToast(ok ? t.copied : "No se pudo copiar", ok ? "success" : "danger");
    };

    const handleResetStats = () => {
        persistStats(createDefaultBanderadleStats());
        showToast(t.statsResetBtn, "default");
    };

    const displayedStats = statsTab === "global" ? combineBanderadleStats(stats) : stats[statsTab];
    const winRate = displayedStats.played > 0 ? Math.round((displayedStats.won / displayedStats.played) * 100) : 0;
    const maxDist = Math.max(...displayedStats.guessesDistribution, 1);
    const placeholder = t.placeholderGuess || PLACEHOLDER_FALLBACK[gameLang] || PLACEHOLDER_FALLBACK.es;
    const cancelLabel = CANCEL_LABEL[gameLang] || CANCEL_LABEL.es;
    const showFullFlag = gameMode === "easy" || gameStatus !== "playing";

    if (!mounted || !targetCountry) {
        return (
            <div style={{ backgroundColor: activeStyle.bg }} className="flex-1 flex items-center justify-center py-20">
                <div
                    className="h-8 w-8 rounded-full border-4 border-t-transparent animate-spin"
                    style={{ borderColor: activeStyle.accent, borderTopColor: "transparent" }}
                />
            </div>
        );
    }

    const handleRevealPiece = () => {
        if (gameStatus !== "playing" || gameMode === "easy") return;
        setRevealedPieces((prev) => {
            const hidden = Array.from({ length: MOSAIC_TOTAL }, (_, i) => i).filter((i) => !prev.includes(i));
            if (hidden.length === 0) return prev;
            const pick = hidden[Math.floor(Math.random() * hidden.length)];
            return [...prev, pick];
        });
    };

    const handleGiveUp = () => {
        if (gameStatus !== "playing" || !targetCountry) return;
        setGameStatus("lost");
        setRevealedPieces([0, 1, 2, 3, 4, 5]);
        persistStats(recordBanderadleResult(stats, gameMode, false, Math.max(guesses.length, 1)));
        setShowResultModal(true);
    };

    const menuCopy = MENU_COPY[gameLang] || MENU_COPY.es;
    const menuItems: GameMenuItem[] = [
        {
            id: "reveal-piece",
            label: menuCopy.revealPiece,
            icon: <Lightbulb className="h-4 w-4" />,
            dividerBefore: true,
            disabled: showFullFlag || revealedPieces.length >= MOSAIC_TOTAL,
            onClick: handleRevealPiece,
        },
        {
            id: "share",
            label: t.share,
            icon: <Share2 className="h-4 w-4" />,
            disabled: gameStatus === "playing",
            onClick: handleShare,
        },
        {
            id: "reveal-country",
            label: menuCopy.revealCountry,
            icon: <Eye className="h-4 w-4" />,
            tone: "danger",
            dividerBefore: true,
            disabled: gameStatus !== "playing",
            onClick: handleGiveUp,
        },
    ];

    return (
        <GameShell
            title={gameMode === "easy" ? t.titleEasy : t.titleNormal}
            subtitle={gameMode === "easy" ? t.subtitleEasy : t.subtitleNormal}
            maxWidthClass="max-w-4xl"
            onHelp={() => setShowHelp(true)}
            onStats={() => setShowStats(true)}
            onReset={() => startNewGame()}
            helpLabel={t.howToPlay}
            statsLabel={t.stats}
            resetLabel={t.reset}
            menuItems={menuItems}
            confettiRef={canvasRef}
            toast={toast}
            controls={
                <div
                    style={{ borderColor: activeStyle.border }}
                    className="flex w-full items-center justify-between gap-3 border-b"
                >
                    <div className="flex-1 min-w-0">
                        <SegmentedControl<BanderadleMode>
                            ariaLabel="Modo de juego"
                            value={gameMode}
                            onChange={(m) => {
                                if (m !== gameMode) startNewGame(m);
                            }}
                            variant="tabs"
                            hideBorder
                            options={[
                                { value: "normal", label: t.modeLabelNormal, icon: <Globe className="h-3.5 w-3.5" /> },
                                { value: "easy", label: t.modeLabelEasy, icon: <Flag className="h-3.5 w-3.5" /> },
                            ]}
                        />
                    </div>
                    <span style={{ color: activeStyle.textMuted }} className="text-xs sm:text-sm font-semibold tabular-nums shrink-0 pr-1">
                        {guesses.length} / {BANDERADLE_MAX_ATTEMPTS}
                    </span>
                </div>
            }
        >
            {/* Flag Display Card */}
            <section
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    boxShadow: activeStyle.elevationCard,
                }}
                className="flex flex-col items-center justify-center rounded-3xl border p-5 sm:p-7"
            >
                <div
                    style={{ borderColor: activeStyle.border, backgroundColor: activeStyle.surfaceMuted }}
                    className="relative aspect-[3/2] w-full max-w-[320px] sm:max-w-[360px] overflow-hidden rounded-2xl border-2 shadow-sm"
                >
                    <img
                        src={targetCountry.rutaBandera}
                        alt=""
                        className="h-full w-full object-cover"
                    />
                    {!showFullFlag && (
                        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-2">
                            {Array.from({ length: MOSAIC_TOTAL }).map((_, idx) => {
                                const revealed = revealedPieces.includes(idx);
                                return (
                                    <div
                                        key={idx}
                                        style={{
                                            backgroundColor: revealed ? "transparent" : activeStyle.surfaceMuted,
                                            borderColor: activeStyle.border,
                                        }}
                                        className={`flex items-center justify-center border transition-opacity duration-300 ${revealed ? "opacity-0" : "opacity-100"}`}
                                    >
                                        <span style={{ color: activeStyle.textMuted }} className="text-sm font-bold">
                                            ?
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Search Input */}
            <section ref={autocompleteRef} className="relative z-20 mx-auto w-full max-w-xl">
                <form
                    onSubmit={handleFormSubmit}
                    className={`flex gap-2 ${shakeInput ? "animate-shake" : ""}`}
                >
                    <div className="relative flex-1 min-w-0">
                        <Search
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                            style={{ color: activeStyle.textMuted }}
                        />
                        <input
                            type="text"
                            value={query}
                            disabled={gameStatus !== "playing"}
                            onFocus={() => setShowSuggestions(true)}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setShowSuggestions(true);
                                setSelectedSuggestionIndex(-1);
                            }}
                            onKeyDown={(e) => {
                                if (!showSuggestions || suggestions.length === 0) return;
                                if (e.key === "ArrowDown") {
                                    e.preventDefault();
                                    setSelectedSuggestionIndex((prev) => (prev + 1) % suggestions.length);
                                } else if (e.key === "ArrowUp") {
                                    e.preventDefault();
                                    setSelectedSuggestionIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
                                } else if (e.key === "Escape") {
                                    setShowSuggestions(false);
                                }
                            }}
                            placeholder={placeholder}
                            style={{
                                backgroundColor: activeStyle.card,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                                boxShadow: activeStyle.elevationCard,
                            }}
                            className="w-full h-12 rounded-full border pl-10 pr-4 text-sm font-semibold disabled:opacity-50"
                        />
                    </div>
                    {(() => {
                        const submitDisabled = gameStatus !== "playing" || !query.trim();
                        return (
                            <button
                                type="submit"
                                disabled={submitDisabled}
                                style={{
                                    backgroundColor: submitDisabled ? activeStyle.surfaceHigh : activeStyle.accent,
                                    color: submitDisabled ? activeStyle.textMuted : activeStyle.btnText,
                                }}
                                className="h-12 shrink-0 rounded-full px-5 sm:px-6 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90 disabled:cursor-not-allowed"
                            >
                                {t.btnSend}
                            </button>
                        );
                    })()}
                </form>

                {showSuggestions && suggestions.length > 0 && gameStatus === "playing" && (
                    <ul
                        role="listbox"
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                        }}
                        className="absolute left-0 right-0 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-2xl border p-1.5 shadow-xl"
                    >
                        {suggestions.map((country, idx) => {
                            const selected = idx === selectedSuggestionIndex;
                            return (
                                <li key={country.id}>
                                    <button
                                        type="button"
                                        onClick={() => submitCountry(country)}
                                        style={{
                                            backgroundColor: selected ? activeStyle.accentSoft : "transparent",
                                            color: activeStyle.text,
                                        }}
                                        className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold cursor-pointer hover:opacity-85"
                                    >
                                        <img
                                            src={country.rutaBandera}
                                            alt=""
                                            className="h-4 w-6 rounded-[2px] border border-black/15 object-cover shrink-0"
                                        />
                                        <span className="truncate">{getCountryDisplayName(country, gameLang)}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            {/* Guesses History — Cards on mobile, Table on md+ */}
            {guesses.length > 0 && (
                <section className="flex flex-col gap-3">
                    {/* Mobile stacked cards */}
                    <div className="flex flex-col gap-2.5 md:hidden">
                        {[...guesses].reverse().map((g) => {
                            const isExact = g.id === targetCountry.id;
                            const sameCont = g.continente === targetCountry.continente;
                            const areaDiff = g.superficie - targetCountry.superficie;
                            const neighbor = isNeighbor(g, targetCountry);
                            const dist = calculateDistance(g.latitud, g.longitud, targetCountry.latitud, targetCountry.longitud);
                            const arrow = isExact ? "✓" : calculateBearingArrow(g.latitud, g.longitud, targetCountry.latitud, targetCountry.longitud);

                            const cellTone = (ok: boolean, warn = false) =>
                                ok
                                    ? { backgroundColor: activeStyle.successBg, borderColor: activeStyle.successBorder, color: activeStyle.successText }
                                    : warn
                                        ? { backgroundColor: activeStyle.warningBg, borderColor: activeStyle.warningBorder, color: activeStyle.warningText }
                                        : { backgroundColor: activeStyle.dangerBg, borderColor: activeStyle.dangerBorder, color: activeStyle.dangerText };

                            return (
                                <div
                                    key={g.id}
                                    style={{ backgroundColor: activeStyle.card, borderColor: activeStyle.border }}
                                    className="rounded-2xl border p-3.5 animate-fade-up flex flex-col gap-2.5"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <img
                                            src={g.rutaBandera}
                                            alt=""
                                            className="h-5 w-7 rounded-[3px] border border-black/15 object-cover shrink-0"
                                        />
                                        <span className="font-bold text-sm truncate">
                                            {getCountryDisplayName(g, gameLang)}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                                        <div style={cellTone(sameCont)} className="rounded-xl border px-2.5 py-2">
                                            <div className="text-[10px] uppercase opacity-75">{t.colContinente}</div>
                                            <div className="truncate">{getContinentName(g.continente)}</div>
                                        </div>
                                        <div style={cellTone(isExact, !isExact)} className="rounded-xl border px-2.5 py-2">
                                            <div className="text-[10px] uppercase opacity-75">{t.colSuperficie}</div>
                                            <div>
                                                {isExact
                                                    ? t.valCoincide
                                                    : areaDiff > 0
                                                        ? `↓ ${t.valMenor}`
                                                        : `↑ ${t.valMayor}`}
                                            </div>
                                        </div>
                                        <div style={cellTone(neighbor || isExact)} className="rounded-xl border px-2.5 py-2">
                                            <div className="text-[10px] uppercase opacity-75">{t.colFronterizo}</div>
                                            <div className="inline-flex items-center gap-1">
                                                {neighbor || isExact ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                                                <span>{neighbor || isExact ? t.valSi : t.valNo}</span>
                                            </div>
                                        </div>
                                        <div style={cellTone(isExact, !isExact && dist < 2500)} className="rounded-xl border px-2.5 py-2">
                                            <div className="text-[10px] uppercase opacity-75">{t.colDistancia}</div>
                                            <div className="tabular-nums">
                                                {isExact ? "0 km" : `${dist.toLocaleString()} km ${arrow}`}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop crisp table */}
                    <div
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="hidden md:block overflow-hidden rounded-3xl border"
                    >
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr
                                        style={{
                                            backgroundColor: activeStyle.surfaceMuted,
                                            borderColor: activeStyle.border,
                                            color: activeStyle.textMuted,
                                        }}
                                        className="border-b text-xs font-bold uppercase tracking-wider"
                                    >
                                        <th className="px-4 py-3 text-left">{t.colPais}</th>
                                        <th className="px-3 py-3 text-center">{t.colContinente}</th>
                                        <th className="px-3 py-3 text-center">{t.colSuperficie}</th>
                                        <th className="px-3 py-3 text-center">{t.colFronterizo}</th>
                                        <th className="px-3 py-3 text-center">{t.colDistancia}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...guesses].reverse().map((g) => {
                                        const isExact = g.id === targetCountry.id;
                                        const sameCont = g.continente === targetCountry.continente;
                                        const areaDiff = g.superficie - targetCountry.superficie;
                                        const neighbor = isNeighbor(g, targetCountry);
                                        const dist = calculateDistance(g.latitud, g.longitud, targetCountry.latitud, targetCountry.longitud);
                                        const arrow = isExact ? "✓" : calculateBearingArrow(g.latitud, g.longitud, targetCountry.latitud, targetCountry.longitud);

                                        return (
                                            <tr
                                                key={g.id}
                                                style={{ borderColor: activeStyle.border }}
                                                className="border-b last:border-b-0 animate-fade-in"
                                            >
                                                <td className="px-4 py-3 font-bold">
                                                    <div className="flex items-center gap-2.5">
                                                        <img
                                                            src={g.rutaBandera}
                                                            alt=""
                                                            className="h-4.5 w-6.5 rounded-[2px] border border-black/15 object-cover shrink-0"
                                                        />
                                                        <span>{getCountryDisplayName(g, gameLang)}</span>
                                                    </div>
                                                </td>
                                                <td className="px-2 py-2.5 text-center">
                                                    <span
                                                        style={{
                                                            backgroundColor: sameCont ? activeStyle.successBg : activeStyle.dangerBg,
                                                            borderColor: sameCont ? activeStyle.successBorder : activeStyle.dangerBorder,
                                                            color: sameCont ? activeStyle.successText : activeStyle.dangerText,
                                                        }}
                                                        className="inline-block rounded-xl border px-2.5 py-1 text-xs font-bold"
                                                    >
                                                        {getContinentName(g.continente)}
                                                    </span>
                                                </td>
                                                <td className="px-2 py-2.5 text-center">
                                                    <span
                                                        style={{
                                                            backgroundColor: isExact ? activeStyle.successBg : activeStyle.warningBg,
                                                            borderColor: isExact ? activeStyle.successBorder : activeStyle.warningBorder,
                                                            color: isExact ? activeStyle.successText : activeStyle.warningText,
                                                        }}
                                                        className="inline-block rounded-xl border px-2.5 py-1 text-xs font-bold whitespace-nowrap"
                                                    >
                                                        {isExact ? t.valCoincide : areaDiff > 0 ? `↓ ${t.valMenor}` : `↑ ${t.valMayor}`}
                                                    </span>
                                                </td>
                                                <td className="px-2 py-2.5 text-center">
                                                    <span
                                                        style={{
                                                            backgroundColor: neighbor || isExact ? activeStyle.successBg : activeStyle.dangerBg,
                                                            borderColor: neighbor || isExact ? activeStyle.successBorder : activeStyle.dangerBorder,
                                                            color: neighbor || isExact ? activeStyle.successText : activeStyle.dangerText,
                                                        }}
                                                        className="inline-block rounded-xl border px-2.5 py-1 text-xs font-bold"
                                                    >
                                                        {neighbor || isExact ? t.valSi : t.valNo}
                                                    </span>
                                                </td>
                                                <td className="px-2 py-2.5 text-center">
                                                    <span
                                                        style={{
                                                            backgroundColor: isExact
                                                                ? activeStyle.successBg
                                                                : dist < 2500
                                                                    ? activeStyle.warningBg
                                                                    : activeStyle.surfaceMuted,
                                                            borderColor: isExact
                                                                ? activeStyle.successBorder
                                                                : dist < 2500
                                                                    ? activeStyle.warningBorder
                                                                    : activeStyle.border,
                                                            color: isExact
                                                                ? activeStyle.successText
                                                                : dist < 2500
                                                                    ? activeStyle.warningText
                                                                    : activeStyle.text,
                                                        }}
                                                        className="inline-block rounded-xl border px-2.5 py-1 text-xs font-bold tabular-nums whitespace-nowrap"
                                                    >
                                                        {isExact ? "0 km ✓" : `${dist.toLocaleString()} km ${arrow}`}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            )}

            {/* Help Modal */}
            <GameModal
                open={showHelp}
                onClose={() => setShowHelp(false)}
                title={t.helpTitle}
                closeLabel={t.btnClose}
            >
                <div className="flex flex-col gap-4 text-sm leading-relaxed">
                    <p style={{ color: activeStyle.textMuted }}>{t.helpIntro(allCountries.length)}</p>
                    <p className="text-xs sm:text-sm font-semibold">{t.helpEasyMode}</p>
                    <div>
                        <h3 className="font-bold mb-2">{t.helpTableTitle}</h3>
                        <ul className="flex flex-col gap-2 text-xs sm:text-sm">
                            <li><strong>{t.colContinente}:</strong> {t.helpContinente}</li>
                            <li><strong>{t.colSuperficie}:</strong> {t.helpSuperficie}</li>
                            <li><strong>{t.colFronterizo}:</strong> {t.helpFronterizo}</li>
                            <li><strong>{t.colDistancia}:</strong> {t.helpDistancia}</li>
                        </ul>
                    </div>
                    <p style={{ color: activeStyle.textMuted }} className="text-xs">{t.helpFooter}</p>
                    <button
                        type="button"
                        onClick={() => setShowHelp(false)}
                        style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                        className="mt-1 min-h-[46px] w-full rounded-full text-sm font-bold cursor-pointer hover:opacity-90"
                    >
                        {t.btnUnderstood}
                    </button>
                </div>
            </GameModal>

            {/* Stats Modal */}
            <GameModal
                open={showStats}
                onClose={() => setShowStats(false)}
                title={t.stats}
                closeLabel={t.btnClose}
            >
                <div className="flex flex-col gap-5">
                    <SegmentedControl<"global" | BanderadleMode>
                        ariaLabel="Filtrar estadísticas"
                        size="sm"
                        fullWidth
                        value={statsTab}
                        onChange={setStatsTab}
                        options={[
                            { value: "global", label: t.statsModeAll },
                            { value: "normal", label: t.statsModeNormal },
                            { value: "easy", label: t.statsModeEasy },
                        ]}
                    />

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <StatTile label={t.statsPlayed} value={displayedStats.played} />
                        <StatTile label={t.statsWinRate} value={`${winRate}%`} tone="accent" />
                        <StatTile label={t.statsCurrentStreak} value={displayedStats.currentStreak} />
                        <StatTile label={t.statsMaxStreak} value={displayedStats.maxStreak} />
                    </div>

                    <div className="flex flex-col gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: activeStyle.textMuted }}>
                            {t.statsDistribution}
                        </h3>
                        {displayedStats.guessesDistribution.map((count, idx) => (
                            <DistributionBar
                                key={idx}
                                label={String(idx + 1)}
                                count={count}
                                maxCount={maxDist}
                                highlight={gameStatus === "won" && guesses.length === idx + 1}
                            />
                        ))}
                    </div>

                    <div className="flex justify-center pt-2">
                        <ResetConfirmButton
                            label={t.statsResetBtn}
                            confirmLabel={t.statsResetConfirm}
                            cancelLabel={cancelLabel}
                            onConfirm={handleResetStats}
                        />
                    </div>
                </div>
            </GameModal>

            {/* Result Modal */}
            <GameModal
                open={showResultModal}
                onClose={() => setShowResultModal(false)}
                title={gameStatus === "won" ? t.winTitle : t.loseTitle}
                subtitle={gameStatus === "won" ? t.winDesc(guesses.length) : t.loseDesc}
                closeLabel={t.btnClose}
            >
                <div className="flex flex-col items-center gap-4 text-center">
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                        {t.secretCountryWas}
                    </span>
                    <img
                        src={targetCountry.rutaBandera}
                        alt=""
                        style={{ borderColor: activeStyle.border }}
                        className="h-24 w-36 rounded-2xl border-2 object-cover shadow-sm"
                    />
                    <span className="text-xl font-bold">
                        {getCountryDisplayName(targetCountry, gameLang)}
                    </span>
                    <span style={{ color: activeStyle.textMuted }} className="text-xs font-semibold">
                        {getContinentName(targetCountry.continente)} · {targetCountry.superficie.toLocaleString()} km²
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full pt-2">
                        <button
                            type="button"
                            onClick={handleShare}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border px-4 text-sm font-bold cursor-pointer hover:opacity-85"
                        >
                            <Share2 className="h-4 w-4" />
                            <span>{t.share}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => startNewGame()}
                            style={{ backgroundColor: activeStyle.accent, color: activeStyle.btnText }}
                            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-4 text-sm font-bold cursor-pointer hover:opacity-90"
                        >
                            <span>{t.playAgain}</span>
                        </button>
                    </div>
                </div>
            </GameModal>
        </GameShell>
    );
}