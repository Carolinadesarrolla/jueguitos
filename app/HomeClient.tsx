"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
import { getPortalGameIconColors } from "@/lib/theme/tokens";
import { SovietRule, SovietStar } from "@/components/SovietSymbols";
import { gamesList } from "@/lib/games";
import { readPortalGameSummaries, type PortalGameSummary } from "@/lib/games/portal-progress";
import { CLOUD_HYDRATED_EVENT } from "@/lib/games/cloud-sync";
import {
    Search,
    X,
    Palette,
    Brain,
    Type,
    Grid,
    Castle,
    Flame,
    ArrowRight,
    Lock,
    Globe,
    Check,
    AudioLines,
    BookOpen,
    Languages,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<React.ComponentProps<"svg">>> = {
    Palette,
    Brain,
    Type,
    Grid,
    Castle,
    Globe,
    Sparkles: Flame,
};

const gameIconById: Record<string, React.ComponentType<React.ComponentProps<"svg">>> = {
    cazafonos: AudioLines,
    ruso: BookOpen,
    arabe: Languages,
};

const CLEAR_SEARCH_LABEL: Record<string, string> = {
    es: "Limpiar búsqueda",
    de: "Suche löschen",
    pl: "Wyczyść wyszukiwanie",
    ru: "Очистить поиск",
    pt: "Limpar pesquisa",
    uk: "Очистити пошук",
    en: "Clear search",
};

const CATEGORIES_LABEL: Record<string, string> = {
    es: "Categorías",
    de: "Kategorien",
    pl: "Kategorie",
    ru: "Категории",
    pt: "Categorias",
    uk: "Категорії",
    en: "Categories",
};

export default function GameLauncherPage() {
    const { activeStyle, themeColor, themeMode, themeStyle, setActiveGameName } = useGameConfig();
    const { gameLang, t: fullTranslations } = useLanguage();
    const t = fullTranslations.common;
    const isSoviet = themeColor === "soviet";
    const isM3 = themeStyle === "material3";

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [summaries, setSummaries] = useState<Record<string, PortalGameSummary>>({});

    useEffect(() => {
        setActiveGameName(null);
    }, [setActiveGameName]);

    useEffect(() => {
        const refresh = () => setSummaries(readPortalGameSummaries(gameLang));
        const timer = window.setTimeout(refresh, 0);
        window.addEventListener("storage", refresh);
        window.addEventListener(CLOUD_HYDRATED_EVENT, refresh);
        return () => {
            window.clearTimeout(timer);
            window.removeEventListener("storage", refresh);
            window.removeEventListener(CLOUD_HYDRATED_EVENT, refresh);
        };
    }, [gameLang]);

    const getCategoryName = (categoryKey: string): string => {
        const mapping: Record<string, string> = {
            categoryColor: t.categoryColor,
            categoryWord: t.categoryWord,
            categoryMemory: t.categoryMemory,
            categoryLogic: t.categoryLogic,
            categoryStrategy: t.categoryStrategy,
            categoryPuzzle: t.categoryPuzzle,
            categoryGeografia: t.categoryGeografia,
        };
        return mapping[categoryKey] || categoryKey;
    };

    const categories = ["all", ...Array.from(new Set(gamesList.map((g) => g.categoryKey)))];

    const filteredGames = gamesList.filter((game) => {
        if (selectedCategory !== "all" && game.categoryKey !== selectedCategory) {
            return false;
        }
        const term = searchQuery.trim().toLowerCase();
        if (!term) return true;
        const name = game.name[gameLang]?.toLowerCase() || "";
        const description = game.description[gameLang]?.toLowerCase() || "";
        const categoryTranslated = getCategoryName(game.categoryKey).toLowerCase();
        return (
            name.includes(term) ||
            description.includes(term) ||
            categoryTranslated.includes(term)
        );
    });

    return (
        <div
            style={{
                backgroundColor: activeStyle.bg,
                color: activeStyle.text,
            }}
            className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 transition-colors duration-200"
        >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-7 sm:gap-9">
                {/* Hero */}
                <section className="mx-auto max-w-2xl text-center animate-fade-in">
                    <h1
                        className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight"
                        style={{ textWrap: "balance" }}
                    >
                        {t.titleLauncher}
                    </h1>
                    <p
                        style={{ color: activeStyle.textMuted }}
                        className="mt-2.5 text-sm sm:text-base font-normal leading-relaxed"
                    >
                        {t.subtitleLauncher}
                    </p>
                    {isSoviet && (
                        <SovietRule
                            crimson={activeStyle.accent}
                            gold={activeStyle.gold || "#D4A017"}
                            className="mt-4"
                        />
                    )}
                </section>

                {/* Material 3 Search Bar & Unified Category Filter Chips */}
                <section className="mx-auto flex w-full max-w-2xl flex-col gap-4">
                    <div className="relative">
                        <Search
                            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2"
                            style={{ color: activeStyle.textMuted }}
                        />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t.searchPlaceholder}
                            aria-label={t.searchPlaceholder}
                            style={{
                                backgroundColor: isM3 ? activeStyle.surfaceMuted : activeStyle.card,
                                color: activeStyle.text,
                                borderColor: isM3 ? "transparent" : activeStyle.border,
                            }}
                            className="w-full h-12 rounded-full border pl-11 pr-11 text-sm font-medium transition-colors"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label={CLEAR_SEARCH_LABEL[gameLang] || CLEAR_SEARCH_LABEL.es}
                                style={{ color: activeStyle.textMuted }}
                                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer hover:opacity-80"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div
                        role="tablist"
                        aria-label={CATEGORIES_LABEL[gameLang] || CATEGORIES_LABEL.es}
                        className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto scrollbar-none pb-1"
                    >
                        {categories.map((catKey) => {
                            const isSelected = selectedCategory === catKey;
                            const label = catKey === "all" ? t.categoryAll : getCategoryName(catKey);
                            return (
                                <button
                                    key={catKey}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => setSelectedCategory(catKey)}
                                    style={{
                                        backgroundColor: isSelected
                                            ? activeStyle.accentSoft
                                            : activeStyle.card,
                                        color: isSelected
                                            ? activeStyle.onAccentSoft
                                            : activeStyle.textMuted,
                                        borderColor: isSelected
                                            ? isM3
                                                ? "transparent"
                                                : activeStyle.accent
                                            : activeStyle.border,
                                    }}
                                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90"
                                >
                                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />}
                                    <span>{label}</span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Games Grid */}
                {filteredGames.length > 0 ? (
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                        {filteredGames.map((game) => {
                            const IconComp = gameIconById[game.id] || iconMap[game.icon] || Grid;
                            const gameName = game.name[gameLang] || game.name.es;
                            const gameDesc = game.description[gameLang] || game.description.es;
                            const gameCat = getCategoryName(game.categoryKey);
                            const iconTone = getPortalGameIconColors(game.id, themeMode, themeStyle, activeStyle);

                            const cardInner = (
                                <article
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                        boxShadow: activeStyle.elevationCard,
                                    }}
                                    className={`flex h-full min-h-[218px] flex-col justify-between gap-5 rounded-3xl border p-5 sm:p-6 transition-all duration-200 ${
                                        game.playable
                                            ? "hover:-translate-y-0.5 hover:shadow-md cursor-pointer group"
                                            : "opacity-75 cursor-not-allowed"
                                    }`}
                                >
                                    <div className="flex flex-col gap-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div
                                                style={{
                                                    backgroundColor: game.playable
                                                        ? iconTone.bg
                                                        : activeStyle.surfaceMuted,
                                                    color: game.playable
                                                        ? iconTone.fg
                                                        : activeStyle.textMuted,
                                                }}
                                                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                                            >
                                                <IconComp className="h-5 w-5" />
                                            </div>
                                            <div
                                                style={{ color: activeStyle.textMuted }}
                                                className="text-right text-xs font-medium flex items-center gap-1.5 pt-1"
                                            >
                                                <span>{gameCat}</span>
                                                {!game.playable && (
                                                    <>
                                                        {isSoviet ? (
                                                            <SovietStar
                                                                className="h-2.5 w-2.5 shrink-0"
                                                                style={{ color: activeStyle.gold || activeStyle.accent }}
                                                            />
                                                        ) : (
                                                            <span aria-hidden="true">·</span>
                                                        )}
                                                        <span className="inline-flex items-center gap-1">
                                                            <Lock className="h-3 w-3" />
                                                            {t.comingSoon}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight">
                                                {gameName}
                                            </h2>
                                            <p
                                                style={{ color: activeStyle.textMuted }}
                                                className="mt-1.5 text-xs sm:text-sm leading-relaxed"
                                            >
                                                {gameDesc}
                                            </p>
                                        </div>
                                    </div>

                                    <div
                                        style={{ borderColor: activeStyle.border }}
                                        className="flex items-center justify-between gap-3 pt-3.5 border-t"
                                    >
                                        {summaries[game.id] ? (
                                            <span
                                                style={{ color: activeStyle.textMuted }}
                                                className="text-xs font-medium tabular-nums truncate"
                                            >
                                                {summaries[game.id].label}
                                            </span>
                                        ) : isSoviet && game.playable ? (
                                            <SovietStar
                                                className="h-3 w-3 shrink-0 opacity-75"
                                                style={{ color: activeStyle.gold || activeStyle.accent }}
                                            />
                                        ) : (
                                            <span />
                                        )}
                                        {game.playable ? (
                                            <span
                                                style={{
                                                    backgroundColor: activeStyle.accentSoft,
                                                    color: activeStyle.onAccentSoft,
                                                }}
                                                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shrink-0 transition-opacity group-hover:opacity-90"
                                            >
                                                <span>{t.playNow}</span>
                                                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                            </span>
                                        ) : (
                                            <span
                                                style={{ color: activeStyle.textMuted }}
                                                className="text-xs font-medium"
                                            >
                                                {t.comingSoon}
                                            </span>
                                        )}
                                    </div>
                                </article>
                            );

                            return game.playable ? (
                                <Link
                                    key={game.id}
                                    href={game.path}
                                    className="block h-full rounded-3xl focus-visible:outline-offset-2"
                                >
                                    {cardInner}
                                </Link>
                            ) : (
                                <div key={game.id} className="block h-full">
                                    {cardInner}
                                </div>
                            );
                        })}
                    </section>
                ) : (
                    <div
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            color: activeStyle.textMuted,
                            boxShadow: activeStyle.elevationCard,
                        }}
                        className="mx-auto w-full max-w-md rounded-3xl border px-6 py-12 text-center text-sm font-medium"
                    >
                        {t.noGamesFound}
                    </div>
                )}
            </div>
        </div>
    );
}
