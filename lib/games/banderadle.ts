export type BanderadleMode = "normal" | "easy";

export interface Country {
    id: string;
    nombre: string;
    continente: string;
    superficie: number;
    rutaBandera: string;
    fronteras: string[];
    latitud: number;
    longitud: number;
    translations?: {
        de?: string;
        pl?: string;
        ru?: string;
        pt?: string;
        en?: string;
        uk?: string;
    };
}

export interface BanderadleModeStats {
    played: number;
    won: number;
    currentStreak: number;
    maxStreak: number;
    guessesDistribution: number[];
    totalGuesses: number;
}

export interface BanderadleStats {
    normal: BanderadleModeStats;
    easy: BanderadleModeStats;
}

export const BANDERADLE_MAX_ATTEMPTS = 7;

export function createDefaultBanderadleModeStats(): BanderadleModeStats {
    return {
        played: 0,
        won: 0,
        currentStreak: 0,
        maxStreak: 0,
        guessesDistribution: [0, 0, 0, 0, 0, 0, 0],
        totalGuesses: 0,
    };
}

export function createDefaultBanderadleStats(): BanderadleStats {
    return {
        normal: createDefaultBanderadleModeStats(),
        easy: createDefaultBanderadleModeStats(),
    };
}

export function normalizeBanderadleStats(raw: unknown): BanderadleStats {
    const def = createDefaultBanderadleStats();
    if (!raw || typeof raw !== "object") return def;
    const obj = raw as Partial<Record<BanderadleMode, Partial<BanderadleModeStats>>>;
    for (const mode of ["normal", "easy"] as const) {
        const m = obj[mode];
        if (!m || typeof m !== "object") continue;
        const dist = Array.isArray(m.guessesDistribution) && m.guessesDistribution.length === 7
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

export function normalizeString(str: string): string {
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

export function calculateBearingArrow(lat1: number, lon1: number, lat2: number, lon2: number): string {
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const lat1Rad = (lat1 * Math.PI) / 180;
    const lat2Rad = (lat2 * Math.PI) / 180;
    const y = Math.sin(dLon) * Math.cos(lat2Rad);
    const x =
        Math.cos(lat1Rad) * Math.sin(lat2Rad) -
        Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);
    let brng = Math.atan2(y, x) * (180 / Math.PI);
    brng = (brng + 360) % 360;

    if (brng >= 337.5 || brng < 22.5) return "↑";
    if (brng >= 22.5 && brng < 67.5) return "↗";
    if (brng >= 67.5 && brng < 112.5) return "→";
    if (brng >= 112.5 && brng < 157.5) return "↘";
    if (brng >= 157.5 && brng < 202.5) return "↓";
    if (brng >= 202.5 && brng < 247.5) return "↙";
    if (brng >= 247.5 && brng < 292.5) return "←";
    return "↖";
}

export function isNeighbor(guess: Country, target: Country): boolean {
    return (
        guess.fronteras.includes(target.id) ||
        target.fronteras.includes(guess.id)
    );
}

export function getCountryDisplayName(country: Country, lang: string): string {
    if (lang !== "es" && country.translations) {
        const translated =
            lang === "en"
                ? country.translations.en || country.translations.uk
                : country.translations[lang as keyof NonNullable<Country["translations"]>];
        if (translated) return translated;
    }
    return country.nombre;
}

export function recordBanderadleResult(
    stats: BanderadleStats,
    mode: BanderadleMode,
    won: boolean,
    attempts: number
): BanderadleStats {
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

export function combineBanderadleStats(stats: BanderadleStats): BanderadleModeStats {
    const n = stats.normal;
    const e = stats.easy;
    return {
        played: n.played + e.played,
        won: n.won + e.won,
        currentStreak: Math.max(n.currentStreak, e.currentStreak),
        maxStreak: Math.max(n.maxStreak, e.maxStreak),
        guessesDistribution: n.guessesDistribution.map((v, i) => v + e.guessesDistribution[i]),
        totalGuesses: n.totalGuesses + e.totalGuesses,
    };
}
