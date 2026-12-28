export const DEFAULT_WEIGHT = 10;
export const MIN_WEIGHT = 1;
export const MAX_WEIGHT = 30;
export const MASTERED_THRESHOLD = 4;

export function pickWeightedItem<T extends { id: string }>(
    items: T[],
    weights: Record<string, number>,
    excludeId?: string | null,
    rng: () => number = Math.random
): T {
    if (items.length === 0) {
        throw new Error("Cannot pick from empty items array");
    }
    const pool = excludeId && items.length > 1
        ? items.filter((item) => item.id !== excludeId)
        : items;

    const totalWeight = pool.reduce((sum, item) => sum + Math.max(MIN_WEIGHT, weights[item.id] ?? DEFAULT_WEIGHT), 0);
    let r = rng() * totalWeight;
    for (const item of pool) {
        r -= Math.max(MIN_WEIGHT, weights[item.id] ?? DEFAULT_WEIGHT);
        if (r <= 0) return item;
    }
    return pool[pool.length - 1];
}

export function updateWeight(
    weights: Record<string, number>,
    itemId: string,
    isCorrect: boolean
): Record<string, number> {
    const current = weights[itemId] ?? DEFAULT_WEIGHT;
    const next = isCorrect
        ? Math.max(MIN_WEIGHT, current - 2)
        : Math.min(MAX_WEIGHT, current + 4);
    return {
        ...weights,
        [itemId]: next,
    };
}

/** Returns mastery percentage (0-100) for a single item. Unseen items (weight >= DEFAULT_WEIGHT) honestly start at 0%. */
export function computeItemMastery(weight?: number): number {
    const w = typeof weight === "number" && Number.isFinite(weight) ? weight : DEFAULT_WEIGHT;
    if (w >= DEFAULT_WEIGHT) return 0;
    if (w <= MIN_WEIGHT) return 100;
    const normalized = (DEFAULT_WEIGHT - w) / (DEFAULT_WEIGHT - MIN_WEIGHT);
    return Math.round(Math.max(0, Math.min(1, normalized)) * 100);
}

export function computeMasteryPercent(
    items: { id: string }[],
    weights: Record<string, number>
): number {
    if (items.length === 0) return 0;
    let totalScore = 0;
    for (const item of items) {
        totalScore += computeItemMastery(weights[item.id]);
    }
    return Math.round(totalScore / items.length);
}

export function buildMultipleChoiceOptions<T extends { id: string }>(
    items: T[],
    target: T,
    count = 4,
    rng: () => number = Math.random
): T[] {
    const distractors = items.filter((i) => i.id !== target.id);
    const shuffled = [...distractors];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const picked = [target, ...shuffled.slice(0, Math.max(0, count - 1))];
    for (let i = picked.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return picked;
}

export function normalizeAnswer(text: string): string {
    return text
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic tashkeel/harakat
        .replace(/\s+/g, " ");
}
