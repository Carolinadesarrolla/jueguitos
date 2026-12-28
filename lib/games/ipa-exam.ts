import { ALL_IPA_ITEMS, type IPACategory, type IPAItem } from "./data/ipa";
import { buildSmartIPADistractors } from "./ipa";

export type ExamDirection = "sym-to-name" | "name-to-sym";

export interface ExamQuestion {
    item: IPAItem;
    direction: ExamDirection;
    options: IPAItem[];
}

export interface ExamAnswerRecord {
    itemId: string;
    category: IPACategory;
    selectedId: string;
    correct: boolean;
}

export interface ExamSummary {
    total: number;
    correct: number;
    incorrect: number;
    accuracy: number;
    elapsedSeconds: number;
    byCategory: Record<IPACategory, { total: number; correct: number }>;
    missedIds: string[];
}

export interface DailyChallengeRecord {
    dateKey: string;
    correct: number;
    total: number;
    elapsedSeconds: number;
    hard: boolean;
    completedAt: number;
}

/** Returns local YYYY-MM-DD key for deterministic daily challenges. */
export function getDailyDateKey(date = new Date()): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

/** Simple deterministic Mulberry32 PRNG seeded from a string key. */
export function createSeededRng(seedStr: string): () => number {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    let state = h >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

export function generateExamQuestions(opts: {
    count: number;
    hard?: boolean;
    pool?: IPAItem[];
    rng?: () => number;
}): ExamQuestion[] {
    const rng = opts.rng ?? Math.random;
    const pool = opts.pool && opts.pool.length > 0 ? opts.pool : ALL_IPA_ITEMS;
    const optionCount = opts.hard ? 8 : 4;
    const shuffled = shuffleWithRng(pool, rng);
    const chosen = shuffled.slice(0, Math.min(opts.count, shuffled.length));

    return chosen.map((item, idx) => {
        const direction: ExamDirection =
            idx % 2 === 0 ? "sym-to-name" : "name-to-sym";
        const capped = Math.min(
            optionCount,
            pool.filter((p) => p.category === item.category).length
        );
        const finalCount = Math.max(4, Math.min(optionCount, ALL_IPA_ITEMS.filter((p) => p.category === item.category).length));
        const options = buildSmartIPADistractors(item, Math.max(capped, finalCount), rng);
        return { item, direction, options };
    });
}

export function generateDailyChallenge(dateKey: string, hard = false): ExamQuestion[] {
    const rng = createSeededRng(`practicas-afi-daily-${dateKey}-${hard ? "h" : "n"}`);
    return generateExamQuestions({
        count: 10,
        hard,
        pool: ALL_IPA_ITEMS,
        rng,
    });
}

export function computeExamSummary(
    records: ExamAnswerRecord[],
    elapsedSeconds: number
): ExamSummary {
    const byCategory: Record<IPACategory, { total: number; correct: number }> = {
        pulmonic: { total: 0, correct: 0 },
        non_pulmonic: { total: 0, correct: 0 },
        vowel: { total: 0, correct: 0 },
        other: { total: 0, correct: 0 },
        diacritic: { total: 0, correct: 0 },
        suprasegmental: { total: 0, correct: 0 },
        tone: { total: 0, correct: 0 },
    };

    let correct = 0;
    const missedIds: string[] = [];

    for (const r of records) {
        byCategory[r.category].total += 1;
        if (r.correct) {
            correct += 1;
            byCategory[r.category].correct += 1;
        } else {
            missedIds.push(r.itemId);
        }
    }

    const total = records.length;
    const incorrect = total - correct;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    return {
        total,
        correct,
        incorrect,
        accuracy,
        elapsedSeconds: Math.max(0, Math.floor(elapsedSeconds)),
        byCategory,
        missedIds,
    };
}

export function formatElapsedTime(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function formatDailyShareText(
    title: string,
    record: DailyChallengeRecord,
    records: ExamAnswerRecord[],
    hardLabel = "Difícil"
): string {
    const marks = records.map((r) => (r.correct ? "●" : "○")).join(" ");
    const acc = record.total > 0 ? Math.round((record.correct / record.total) * 100) : 0;
    return `${title} · ${record.dateKey}${record.hard ? ` (${hardLabel})` : ""}\n${record.correct}/${record.total} (${acc}%) · ${formatElapsedTime(record.elapsedSeconds)}\n${marks}`;
}
