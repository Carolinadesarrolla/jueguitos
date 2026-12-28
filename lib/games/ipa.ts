import {
    ALL_IPA_ITEMS,
    DIACRITICS,
    IPA_BACKNESS,
    IPA_HEIGHTS,
    IPA_MANNERS,
    IPA_PLACES,
    IPA_SHADED_CELLS,
    NON_PULMONIC_CONSONANTS,
    OTHER_SYMBOLS,
    PULMONIC_CONSONANTS,
    SUPRASEGMENTALS,
    TONES,
    VOWELS,
    type IPACategory,
    type IPADiacritic,
    type IPAItem,
    type IPAManner,
    type IPAPlace,
    type IPAPulmonicConsonant,
    type IPAVoicing,
} from "./data/ipa";

export type ClassifierCategory = "pulmonic" | "non_pulmonic" | "vowel" | "other";
export type ClassifierScope = "all" | ClassifierCategory;
export type QuizScope = "all" | IPACategory;
export type DiacriticScope = "all" | "diacritic" | "suprasegmental" | "tone";
export type PlayableIPAMode = "classifier" | "quiz" | "builder" | "diacritics";

export const PLAYABLE_IPA_MODES: PlayableIPAMode[] = [
    "classifier",
    "quiz",
    "builder",
    "diacritics",
];

export const ALL_CLASSIFIER_CATEGORIES: ClassifierCategory[] = [
    "pulmonic",
    "non_pulmonic",
    "vowel",
    "other",
];

export interface IPAClassifierField {
    key: string;
    expected: string;
}

export interface ClassifierEvaluation {
    categoryMatch: boolean;
    fieldResults: Record<string, boolean>;
    matchedCount: number;
    totalCount: number;
    allCorrect: boolean;
}

export interface IPAModeStats {
    played: number;
    correct: number;
    incorrect: number;
    streak: number;
    maxStreak: number;
    hardPlayed: number;
    hardCorrect: number;
    totalAttempts: number;
    classifierDistribution: number[]; // length 6 for attempts 1..6
}

export interface IPAItemPerf {
    attempts: number;
    correct: number;
}

export interface IPAStats {
    version: 2;
    byMode: Record<PlayableIPAMode, IPAModeStats>;
    weights: Record<string, number>;
    itemStats: Record<string, IPAItemPerf>;
}

export const MAX_CLASSIFIER_ATTEMPTS = 6;
export const MAX_CLASSIFIER_ATTEMPTS_HARD = 3;

export function createDefaultModeStats(): IPAModeStats {
    return {
        played: 0,
        correct: 0,
        incorrect: 0,
        streak: 0,
        maxStreak: 0,
        hardPlayed: 0,
        hardCorrect: 0,
        totalAttempts: 0,
        classifierDistribution: [0, 0, 0, 0, 0, 0],
    };
}

export function createDefaultIPAStats(): IPAStats {
    return {
        version: 2,
        byMode: {
            classifier: createDefaultModeStats(),
            quiz: createDefaultModeStats(),
            builder: createDefaultModeStats(),
            diacritics: createDefaultModeStats(),
        },
        weights: {},
        itemStats: {},
    };
}

function normalizeDist(dist: unknown): number[] {
    if (Array.isArray(dist) && dist.length === 6) {
        return dist.map((n) => (typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0));
    }
    return [0, 0, 0, 0, 0, 0];
}

function normalizeModeStats(raw: unknown): IPAModeStats {
    const base = createDefaultModeStats();
    if (!raw || typeof raw !== "object") return base;
    const obj = raw as Partial<IPAModeStats>;
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
    return {
        played: num(obj.played),
        correct: num(obj.correct),
        incorrect: num(obj.incorrect),
        streak: num(obj.streak),
        maxStreak: num(obj.maxStreak),
        hardPlayed: num(obj.hardPlayed),
        hardCorrect: num(obj.hardCorrect),
        totalAttempts: num(obj.totalAttempts),
        classifierDistribution: normalizeDist(obj.classifierDistribution),
    };
}

/** Migrates v1 flat stats or safely parses v2 per-mode stats from localStorage */
export function migrateIPAStats(raw: unknown): IPAStats {
    const def = createDefaultIPAStats();
    if (!raw || typeof raw !== "object") return def;
    const obj = raw as Record<string, unknown>;

    if (obj.version === 2 && obj.byMode && typeof obj.byMode === "object") {
        const bm = obj.byMode as Record<string, unknown>;
        return {
            version: 2,
            byMode: {
                classifier: normalizeModeStats(bm.classifier),
                quiz: normalizeModeStats(bm.quiz),
                builder: normalizeModeStats(bm.builder),
                diacritics: normalizeModeStats(bm.diacritics),
            },
            weights: obj.weights && typeof obj.weights === "object" ? (obj.weights as Record<string, number>) : {},
            itemStats:
                obj.itemStats && typeof obj.itemStats === "object"
                    ? (obj.itemStats as Record<string, IPAItemPerf>)
                    : {},
        };
    }

    // Legacy v1 migration: preserve existing played/distribution into classifier/global
    const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
    const legacyDist = normalizeDist(obj.classifierDistribution);
    const legacyPlayed = num(obj.played);
    const legacyCorrect = num(obj.correct);
    const legacyIncorrect = num(obj.incorrect);
    return {
        version: 2,
        byMode: {
            classifier: {
                ...createDefaultModeStats(),
                played: legacyPlayed,
                correct: legacyCorrect,
                incorrect: legacyIncorrect,
                streak: num(obj.streak),
                maxStreak: num(obj.maxStreak),
                classifierDistribution: legacyDist,
                totalAttempts: legacyDist.reduce((sum, count, i) => sum + count * (i + 1), 0),
            },
            quiz: createDefaultModeStats(),
            builder: createDefaultModeStats(),
            diacritics: createDefaultModeStats(),
        },
        weights: obj.weights && typeof obj.weights === "object" ? (obj.weights as Record<string, number>) : {},
        itemStats: {},
    };
}

/** Computes global stats directly by aggregating all individual modes */
export function aggregateIPAStats(byMode: Record<PlayableIPAMode, IPAModeStats>): IPAModeStats {
    const out = createDefaultModeStats();
    for (const mode of PLAYABLE_IPA_MODES) {
        const m = byMode[mode];
        out.played += m.played;
        out.correct += m.correct;
        out.incorrect += m.incorrect;
        out.hardPlayed += m.hardPlayed;
        out.hardCorrect += m.hardCorrect;
        out.totalAttempts += m.totalAttempts;
        out.streak = Math.max(out.streak, m.streak);
        out.maxStreak = Math.max(out.maxStreak, m.maxStreak);
        for (let i = 0; i < 6; i++) {
            out.classifierDistribution[i] += m.classifierDistribution[i] ?? 0;
        }
    }
    return out;
}

export function resetIPAStatsScope(stats: IPAStats, scope: "global" | PlayableIPAMode): IPAStats {
    if (scope === "global") return createDefaultIPAStats();
    return {
        ...stats,
        byMode: {
            ...stats.byMode,
            [scope]: createDefaultModeStats(),
        },
    };
}

export function recordIPAModeResult(
    stats: IPAStats,
    mode: PlayableIPAMode,
    itemId: string,
    correct: boolean,
    opts?: { hard?: boolean; attempts?: number; weightUpdater?: (w: Record<string, number>, id: string, ok: boolean) => Record<string, number> }
): IPAStats {
    const prev = stats.byMode[mode];
    const nextStreak = correct ? prev.streak + 1 : 0;
    const dist = [...prev.classifierDistribution];
    const attempts = opts?.attempts && opts.attempts >= 1 ? Math.floor(opts.attempts) : 1;
    if (mode === "classifier" && correct && attempts >= 1 && attempts <= 6) {
        dist[attempts - 1] += 1;
    }

    const updatedMode: IPAModeStats = {
        played: prev.played + 1,
        correct: prev.correct + (correct ? 1 : 0),
        incorrect: prev.incorrect + (correct ? 0 : 1),
        streak: nextStreak,
        maxStreak: Math.max(prev.maxStreak, nextStreak),
        hardPlayed: prev.hardPlayed + (opts?.hard ? 1 : 0),
        hardCorrect: prev.hardCorrect + (opts?.hard && correct ? 1 : 0),
        totalAttempts: prev.totalAttempts + attempts,
        classifierDistribution: dist,
    };

    const prevItem = stats.itemStats[itemId] ?? { attempts: 0, correct: 0 };
    return {
        version: 2,
        byMode: {
            ...stats.byMode,
            [mode]: updatedMode,
        },
        weights: opts?.weightUpdater ? opts.weightUpdater(stats.weights, itemId, correct) : stats.weights,
        itemStats: {
            ...stats.itemStats,
            [itemId]: {
                attempts: prevItem.attempts + 1,
                correct: prevItem.correct + (correct ? 1 : 0),
            },
        },
    };
}

export function getItemsForScope(scope: QuizScope): IPAItem[] {
    if (scope === "all") return ALL_IPA_ITEMS;
    return ALL_IPA_ITEMS.filter((item) => item.category === scope);
}

export function getClassifierPool(scope: ClassifierScope): IPAItem[] {
    if (scope === "all") {
        return getClassifierPoolForScopes(ALL_CLASSIFIER_CATEGORIES);
    }
    return getItemsForScope(scope);
}

export function getClassifierPoolForScopes(scopes: ClassifierCategory[]): IPAItem[] {
    const active = scopes.length > 0 ? scopes : ["pulmonic"];
    const set = new Set<string>(active);
    const result: IPAItem[] = [];
    if (set.has("pulmonic")) result.push(...PULMONIC_CONSONANTS);
    if (set.has("non_pulmonic")) result.push(...NON_PULMONIC_CONSONANTS);
    if (set.has("vowel")) result.push(...VOWELS);
    if (set.has("other")) result.push(...OTHER_SYMBOLS);
    return result;
}

export function getDiacriticLabPool(scope: DiacriticScope): IPAItem[] {
    if (scope === "all") return [...DIACRITICS, ...SUPRASEGMENTALS, ...TONES];
    if (scope === "diacritic") return DIACRITICS;
    if (scope === "suprasegmental") return SUPRASEGMENTALS;
    return TONES;
}

/** Returns the exact required articulatory fields for Classifier deduction mode */
export function getClassifierExpectedFields(item: IPAItem): Record<string, string> {
    switch (item.category) {
        case "pulmonic":
            return {
                place: item.place,
                manner: item.manner,
                voicing: item.voicing,
            };
        case "non_pulmonic":
            return {
                subtype: item.subtype,
                placeKey: item.placeKey,
                voicing: item.voicing,
            };
        case "vowel":
            return {
                height: item.height,
                backness: item.backness,
                rounding: item.rounding,
            };
        case "other":
            return {
                placeGroup: item.placeGroup,
                mannerGroup: item.mannerGroup,
                voicing: item.voicing,
            };
        default:
            return {};
    }
}

export function evaluateClassifierGuess(
    target: IPAItem,
    selectedCategory: IPACategory,
    selections: Record<string, string>
): ClassifierEvaluation {
    const expected = getClassifierExpectedFields(target);
    const totalCount = Object.keys(expected).length;
    if (selectedCategory !== target.category) {
        return {
            categoryMatch: false,
            fieldResults: {},
            matchedCount: 0,
            totalCount,
            allCorrect: false,
        };
    }

    const fieldResults: Record<string, boolean> = {};
    let matchedCount = 0;
    let allCorrect = true;

    for (const [key, val] of Object.entries(expected)) {
        const match = selections[key] === val;
        fieldResults[key] = match;
        if (match) matchedCount += 1;
        else allCorrect = false;
    }

    return {
        categoryMatch: true,
        fieldResults,
        matchedCount,
        totalCount,
        allCorrect,
    };
}

/** Returns the pulmonic consonants residing in a specific chart cell */
export function getPulmonicCell(
    manner: IPAManner,
    place: IPAPlace
): { voiceless?: IPAPulmonicConsonant; voiced?: IPAPulmonicConsonant } {
    const matches = PULMONIC_CONSONANTS.filter(
        (c) => c.manner === manner && c.place === place
    );
    const res: { voiceless?: IPAPulmonicConsonant; voiced?: IPAPulmonicConsonant } = {};
    for (const m of matches) {
        if (m.voicing === "voiceless") res.voiceless = m;
        else res.voiced = m;
    }
    return res;
}

export function isCellShaded(
    manner: IPAManner,
    place: IPAPlace,
    voicing?: IPAVoicing
): boolean {
    const state = IPA_SHADED_CELLS[`${manner}:${place}`];
    if (!state) return false;
    if (state === "full") return true;
    return voicing === "voiced";
}

/**
 * Generates smart multiple-choice distractors from the same category,
 * preferring neighboring/confusable items (e.g. same manner/place/height/group)
 * so learners build real phonetics discrimination.
 */
export function buildSmartIPADistractors(
    target: IPAItem,
    count = 4,
    rng: () => number = Math.random
): IPAItem[] {
    const sameCategory = getItemsForScope(target.category).filter(
        (item) => item.id !== target.id
    );

    const scoreSimilarity = (candidate: IPAItem): number => {
        if (target.category === "pulmonic" && candidate.category === "pulmonic") {
            let s = 0;
            if (candidate.place === target.place) s += 3;
            if (candidate.manner === target.manner) s += 3;
            if (candidate.voicing === target.voicing) s += 1;
            return s;
        }
        if (target.category === "non_pulmonic" && candidate.category === "non_pulmonic") {
            let s = 0;
            if (candidate.subtype === target.subtype) s += 3;
            if (candidate.placeKey === target.placeKey) s += 2;
            return s;
        }
        if (target.category === "vowel" && candidate.category === "vowel") {
            const dh = Math.abs(IPA_HEIGHTS.indexOf(candidate.height) - IPA_HEIGHTS.indexOf(target.height));
            const db = Math.abs(IPA_BACKNESS.indexOf(candidate.backness) - IPA_BACKNESS.indexOf(target.backness));
            let s = Math.max(0, 4 - (dh + db));
            if (candidate.rounding === target.rounding) s += 1;
            return s;
        }
        if (target.category === "diacritic" && candidate.category === "diacritic") {
            return candidate.group === target.group ? 3 : 0;
        }
        if (target.category === "tone" && candidate.category === "tone") {
            return candidate.toneGroup === target.toneGroup ? 3 : 0;
        }
        return 1;
    };

    // Sort with slight deterministic-friendly randomness within tiers
    const ranked = sameCategory
        .map((item) => ({ item, score: scoreSimilarity(item) + rng() * 1.8 }))
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.max(0, count - 1))
        .map((entry) => entry.item);

    const combined = [target, ...ranked];
    for (let i = combined.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined;
}

/** Combine a base glyph and an IPA diacritic cleanly */
export function applyDiacritic(base: string, diacritic: IPADiacritic): string {
    return `${base}${diacritic.mark}`;
}

export function checkDiacriticApplication(
    base: string,
    selected: IPADiacritic,
    target: IPADiacritic
): boolean {
    if (selected.id === target.id) return true;
    return applyDiacritic(base, selected) === target.builderResult;
}

export function getAllowedNonPulmonicPlaces(subtype: string): string[] {
    const set = new Set<string>();
    for (const c of NON_PULMONIC_CONSONANTS) {
        if (c.subtype === subtype) set.add(c.placeKey);
    }
    return Array.from(set);
}

/** Validate basic chart integrity counts and coordinates */
export function getChartSummaryCounts() {
    return {
        pulmonic: PULMONIC_CONSONANTS.length,
        nonPulmonic: NON_PULMONIC_CONSONANTS.length,
        other: OTHER_SYMBOLS.length,
        vowels: VOWELS.length,
        diacritics: DIACRITICS.length,
        suprasegmentals: SUPRASEGMENTALS.length,
        tones: TONES.length,
        total: ALL_IPA_ITEMS.length,
        places: IPA_PLACES.length,
        manners: IPA_MANNERS.length,
    };
}
