import { aggregateIPAStats, migrateIPAStats } from "./ipa";
import type { GameLanguage } from "@/components/LanguageProvider";

export interface PortalGameSummary {
    played: number;
    label: string;
}

const LABELS: Record<GameLanguage, { played: string; acc: string; wins: string; streak: string }> = {
    es: { played: "Partidas", acc: "Precisión", wins: "Victorias", streak: "Racha" },
    en: { played: "Played", acc: "Accuracy", wins: "Wins", streak: "Streak" },
    de: { played: "Spiele", acc: "Genauigkeit", wins: "Siege", streak: "Serie" },
    pl: { played: "Gry", acc: "Celność", wins: "Wygrane", streak: "Seria" },
    pt: { played: "Jogos", acc: "Precisão", wins: "Vitórias", streak: "Série" },
    ru: { played: "Игр", acc: "Точность", wins: "Побед", streak: "Серия" },
    uk: { played: "Ігор", acc: "Точність", wins: "Перемог", streak: "Серія" },
};

/** Reads compact local progress summaries for Jueguitos launcher cards (safe on client only). */
export function readPortalGameSummaries(lang: GameLanguage): Record<string, PortalGameSummary> {
    if (typeof window === "undefined") return {};
    const l = LABELS[lang] || LABELS.es;
    const out: Record<string, PortalGameSummary> = {};

    try {
        const ipaRaw = window.localStorage.getItem("practicas-afi-stats-v1");
        if (ipaRaw) {
            const agg = aggregateIPAStats(migrateIPAStats(JSON.parse(ipaRaw)).byMode);
            if (agg.played > 0) {
                const acc = Math.round((agg.correct / agg.played) * 100);
                out.cazafonos = {
                    played: agg.played,
                    label: `${l.acc}: ${acc}% · ${l.streak}: ${agg.maxStreak}`,
                };
            }
        }
    } catch {
        // ignore
    }

    const readJson = (key: string): Record<string, unknown> | null => {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
        } catch {
            return null;
        }
    };

    const hexle = readJson("colorle-game-stats");
    if (hexle && typeof hexle.played === "number" && hexle.played > 0) {
        const won = typeof hexle.won === "number" ? hexle.won : 0;
        out.hexle = { played: hexle.played, label: `${l.wins}: ${won}/${hexle.played}` };
    }

    const banderadle = readJson("banderadle-game-stats");
    if (banderadle && typeof banderadle.played === "number" && banderadle.played > 0) {
        const won = typeof banderadle.won === "number" ? banderadle.won : 0;
        out.banderadle = { played: banderadle.played, label: `${l.wins}: ${won}/${banderadle.played}` };
    }

    const sudoku = readJson("sudoku-game-stats");
    if (sudoku && typeof sudoku.won === "number" && sudoku.won > 0) {
        out.sudoku = { played: sudoku.won, label: `${l.wins}: ${sudoku.won}` };
    }

    for (const [id, prefix] of [
        ["ruso", "ruso"],
        ["arabe", "arabe"],
    ] as const) {
        try {
            const played = parseInt(window.localStorage.getItem(`${prefix}-played`) || "0", 10) || 0;
            const correct = parseInt(window.localStorage.getItem(`${prefix}-correct`) || "0", 10) || 0;
            if (played > 0) {
                const acc = Math.round((correct / played) * 100);
                out[id] = { played, label: `${l.acc}: ${acc}% · ${l.played}: ${played}` };
            }
        } catch {
            // ignore
        }
    }

    return out;
}
