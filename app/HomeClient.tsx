"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useGameConfig } from "@/components/GameConfigContext";
import { useLanguage } from "@/components/LanguageProvider";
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
    const { activeStyle, themeColor, setActiveGameName } = useGameConfig();
    const { gameLang, t: fullTranslations } = useLanguage();
    const t = fullTranslations.common;
    const isSoviet = themeColor === "soviet";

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
            className="flex-1 w-full px-3 sm:px-6 py-6 sm:py-10 transition-colors duration-200"
        >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:gap-8">
                {/* Clean Hero */}
                <section className="mx-auto max-w-2xl text-center animate-fade-in">
                    <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                        {t.titleLauncher}
                    </h1>
                    <p
                        style={{ color: activeStyle.textMuted }}
                        className="mt-2 text-sm sm:text-base font-normal leading-relaxed"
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

                {/* Search & Category Filters */}
                <section className="mx-auto flex w-full max-w-2xl flex-col gap-3">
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
                                backgroundColor: activeStyle.card,
                                color: activeStyle.text,
                                borderColor: activeStyle.border,
                            }}
                            className="w-full h-11 sm:h-12 rounded-2xl border pl-11 pr-11 text-sm font-semibold transition-colors"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label={CLEAR_SEARCH_LABEL[gameLang] || CLEAR_SEARCH_LABEL.es}
                                style={{ color: activeStyle.textMuted }}
                                className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl cursor-pointer hover:opacity-80"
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
                                        backgroundColor: isSelected ? activeStyle.accent : activeStyle.card,
                                        color: isSelected ? activeStyle.btnText : activeStyle.text,
                                        borderColor: isSelected ? activeStyle.accent : activeStyle.border,
                                    }}
                                    className="inline-flex min-h-[38px] shrink-0 items-center rounded-xl border px-3.5 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90"
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Games Grid */}
                {filteredGames.length > 0 ? (
                    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                        {filteredGames.map((game) => {
                            const IconComp = iconMap[game.icon] || Grid;
                            const gameName = game.name[gameLang] || game.name.es;
                            const gameDesc = game.description[gameLang] || game.description.es;
                            const gameCat = getCategoryName(game.categoryKey);

                            const cardInner = (
                                <article
                                    style={{
                                        backgroundColor: activeStyle.card,
                                        borderColor: activeStyle.border,
                                    }}
                                    className={`flex h-full min-h-[210px] sm:min-h-[228px] flex-col justify-between gap-4 rounded-3xl border p-5 sm:p-6 transition-all duration-200 ${
                                        game.playable
                                            ? "hover:-translate-y-0.5 hover:shadow-md cursor-pointer group"
                                            : "opacity-75 cursor-not-allowed"
                                    }`}
                                >
                                    <div className="flex flex-col gap-3.5">
                                        <div className="flex items-center justify-between gap-3">
                                            <div
                                                style={{
                                                    backgroundColor: game.playable
                                                        ? activeStyle.accentSoft
                                                        : activeStyle.surfaceMuted,
                                                    color: game.playable
                                                        ? activeStyle.accent
                                                        : activeStyle.textMuted,
                                                }}
                                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                                            >
                                                <IconComp className="h-5 w-5" />
                                            </div>
                                            <div
                                                style={{ color: activeStyle.textMuted }}
                                                className="text-right text-xs font-semibold flex items-center gap-1.5"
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
                                            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                                                {gameName}
                                            </h2>
                                            <p
                                                style={{ color: activeStyle.textMuted }}
                                                className="mt-1.5 text-xs sm:text-sm leading-relaxed line-clamp-3"
                                            >
                                                {gameDesc}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-1">
                                        {summaries[game.id] ? (
                                            <span
                                                style={{ color: activeStyle.textMuted }}
                                                className="text-xs font-semibold tabular-nums truncate"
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
                                                style={{ color: activeStyle.accent }}
                                                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold shrink-0"
                                            >
                                                <span>{t.playNow}</span>
                                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                                            </span>
                                        ) : (
                                            <span
                                                style={{ color: activeStyle.textMuted }}
                                                className="text-xs font-semibold"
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
                        }}
                        className="mx-auto w-full max-w-md rounded-3xl border px-6 py-12 text-center text-sm font-semibold"
                    >
                        {t.noGamesFound}
                    </div>
                )}
            </div>
        </div>
    );
}
