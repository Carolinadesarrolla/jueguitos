export type HexleMode = "normal" | "easy";

export interface HexleModeStats {
    played: number;
    won: number;
    currentStreak: number;
    maxStreak: number;
    guessesDistribution: number[];
    totalGuesses: number;
}

export interface HexleStats {
    normal: HexleModeStats;
    easy: HexleModeStats;
}

export type DigitEvaluation = "exact" | "close-up" | "close-down" | "far-up" | "far-down";

export interface HexDigitFeedback {
    char: string;
    status: DigitEvaluation;
    diff: number; // target - guess
}

export const HEX_CHARS = "0123456789ABCDEF";
export const HEXLE_MAX_ATTEMPTS = 6;

export function createDefaultHexleModeStats(): HexleModeStats {
    return {
        played: 0,
        won: 0,
        currentStreak: 0,
        maxStreak: 0,
        guessesDistribution: [0, 0, 0, 0, 0, 0],
        totalGuesses: 0,
    };
}

export function createDefaultHexleStats(): HexleStats {
    return {
        normal: createDefaultHexleModeStats(),
        easy: createDefaultHexleModeStats(),
    };
}

export function normalizeHexleStats(raw: unknown): HexleStats {
    const def = createDefaultHexleStats();
    if (!raw || typeof raw !== "object") return def;
    const obj = raw as Partial<Record<HexleMode, Partial<HexleModeStats>>>;
    for (const mode of ["normal", "easy"] as const) {
        const m = obj[mode];
        if (!m || typeof m !== "object") continue;
        const dist = Array.isArray(m.guessesDistribution) && m.guessesDistribution.length === 6
            ? m.guessesDistribution.map((n) => (typeof n === "number" && n >= 0 ? n : 0))
            : [...def[mode].guessesDistribution];
        def[mode] = {
            played: typeof m.played === "number" ? m.played : 0,
            won: typeof m.won === "number" ? m.won : 0,
            currentStreak: typeof m.currentStreak === "number" ? m.currentStreak : 0,
            maxStreak: typeof m.maxStreak === "number" ? m.maxStreak : 0,
            guessesDistribution: dist,
            totalGuesses: typeof m.totalGuesses === "number" ? m.totalGuesses : 0,
        };
    }
    return def;
}

export function generateRandomHex(rng: () => number = Math.random): string {
    let hex = "";
    for (let i = 0; i < 6; i++) {
        hex += HEX_CHARS[Math.floor(rng() * 16)];
    }
    return hex;
}

export function evaluateHexGuess(guess: string, target: string): HexDigitFeedback[] {
    const g = guess.toUpperCase();
    const t = target.toUpperCase();
    const result: HexDigitFeedback[] = [];

    for (let i = 0; i < 6; i++) {
        const gc = g[i] ?? "0";
        const tc = t[i] ?? "0";
        const gv = parseInt(gc, 16);
        const tv = parseInt(tc, 16);
        const diff = tv - gv;
        const absDiff = Math.abs(diff);

        let status: DigitEvaluation;
        if (diff === 0) status = "exact";
        else if (absDiff <= 2) status = diff > 0 ? "close-up" : "close-down";
        else status = diff > 0 ? "far-up" : "far-down";

        result.push({ char: gc, status, diff });
    }
    return result;
}

export function recordHexleResult(
    stats: HexleStats,
    mode: HexleMode,
    won: boolean,
    attempts: number
): HexleStats {
    const prev = stats[mode];
    const dist = [...prev.guessesDistribution];
    if (won && attempts >= 1 && attempts <= dist.length) {
        dist[attempts - 1] += 1;
    }
    const currentStreak = won ? prev.currentStreak + 1 : 0;
    return {
        ...stats,
        [mode]: {
            played: prev.played + 1,
            won: won ? prev.won + 1 : prev.won,
            currentStreak,
            maxStreak: Math.max(prev.maxStreak, currentStreak),
            guessesDistribution: dist,
            totalGuesses: prev.totalGuesses + attempts,
        },
    };
}

export function combineHexleStats(stats: HexleStats): HexleModeStats {
    const n = stats.normal;
    const e = stats.easy;
    return {
        played: n.played + e.played,
        won: n.won + e.won,
        currentStreak: Math.max(n.currentStreak, e.currentStreak),
        maxStreak: Math.max(n.maxStreak, e.maxStreak),
        guessesDistribution: n.guessesDistribution.map((val, i) => val + e.guessesDistribution[i]),
        totalGuesses: n.totalGuesses + e.totalGuesses,
    };
}

export function hexDistance(hexA: string, hexB: string): number {
    const a = hexA.replace("#", "").toUpperCase();
    const b = hexB.replace("#", "").toUpperCase();
    const rDiff = parseInt(a.slice(0, 2), 16) - parseInt(b.slice(0, 2), 16);
    const gDiff = parseInt(a.slice(2, 4), 16) - parseInt(b.slice(2, 4), 16);
    const bDiff = parseInt(a.slice(4, 6), 16) - parseInt(b.slice(4, 6), 16);
    return Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
}

export function buildHexleShareText(
    title: string,
    modeLabel: string,
    won: boolean,
    guesses: string[],
    target: string
): string {
    const score = won ? `${guesses.length}/${HEXLE_MAX_ATTEMPTS}` : `X/${HEXLE_MAX_ATTEMPTS}`;
    const rows = guesses.map((g) => {
        return evaluateHexGuess(g, target)
            .map((d) => {
                if (d.status === "exact") return "🟩";
                if (d.status === "close-up" || d.status === "close-down") return "🟨";
                return d.diff > 0 ? "⬆️" : "⬇️";
            })
            .join("");
    });
    return `${title} (${modeLabel}) ${score}\n\n${rows.join("\n")}`;
}
