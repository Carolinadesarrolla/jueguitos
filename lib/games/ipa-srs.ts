export interface SRSCard {
    reps: number;
    intervalDays: number;
    ease: number;
    lapses: number;
    dueAt: number; // epoch ms
    lastReviewedAt: number; // epoch ms
}

export type SRSMap = Record<string, SRSCard>;

export type SRSQuality = "again" | "hard" | "good" | "easy";

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_EASE = 1.3;
const DEFAULT_EASE = 2.5;
const MAX_EASE = 3.2;

export function createSRSCard(now = Date.now()): SRSCard {
    return {
        reps: 0,
        intervalDays: 0,
        ease: DEFAULT_EASE,
        lapses: 0,
        dueAt: now,
        lastReviewedAt: 0,
    };
}

/** Updates a card using an SM-2 style spaced repetition schedule. */
export function reviewSRSCard(
    existing: SRSCard | undefined,
    quality: SRSQuality,
    now = Date.now()
): SRSCard {
    const prev = existing ?? createSRSCard(now);
    let { reps, intervalDays, ease, lapses } = prev;

    if (quality === "again") {
        reps = 0;
        lapses += 1;
        intervalDays = 0;
        ease = Math.max(MIN_EASE, Number((ease - 0.2).toFixed(2)));
        // Retry in 10 minutes
        return {
            reps,
            intervalDays,
            ease,
            lapses,
            dueAt: now + 10 * 60 * 1000,
            lastReviewedAt: now,
        };
    }

    if (quality === "hard") {
        ease = Math.max(MIN_EASE, Number((ease - 0.12).toFixed(2)));
        if (reps === 0) {
            intervalDays = 1;
        } else {
            intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
        }
        reps += 1;
    } else if (quality === "good") {
        if (reps === 0) intervalDays = 1;
        else if (reps === 1) intervalDays = 3;
        else intervalDays = Math.max(2, Math.round(intervalDays * ease));
        reps += 1;
    } else {
        // easy
        ease = Math.min(MAX_EASE, Number((ease + 0.15).toFixed(2)));
        if (reps === 0) intervalDays = 3;
        else if (reps === 1) intervalDays = 6;
        else intervalDays = Math.max(4, Math.round(intervalDays * ease * 1.25));
        reps += 1;
    }

    return {
        reps,
        intervalDays,
        ease,
        lapses,
        dueAt: now + intervalDays * DAY_MS,
        lastReviewedAt: now,
    };
}

export function sanitizeSRSMap(raw: unknown): SRSMap {
    if (!raw || typeof raw !== "object") return {};
    const out: SRSMap = {};
    const num = (v: unknown, fallback = 0) => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
    for (const [id, val] of Object.entries(raw as Record<string, unknown>)) {
        if (!val || typeof val !== "object" || id.length === 0 || id.length > 64) continue;
        const c = val as Partial<SRSCard>;
        out[id] = {
            reps: Math.max(0, Math.floor(num(c.reps, 0))),
            intervalDays: Math.max(0, Math.floor(num(c.intervalDays, 0))),
            ease: Math.min(MAX_EASE, Math.max(MIN_EASE, num(c.ease, DEFAULT_EASE))),
            lapses: Math.max(0, Math.floor(num(c.lapses, 0))),
            dueAt: Math.max(0, Math.floor(num(c.dueAt, 0))),
            lastReviewedAt: Math.max(0, Math.floor(num(c.lastReviewedAt, 0))),
        };
    }
    return out;
}

/** Returns items that are due for review, prioritizing most lapsed and oldest overdue cards. */
export function getDueItems<T extends { id: string }>(
    items: T[],
    srs: SRSMap,
    now = Date.now()
): T[] {
    const due = items.filter((item) => {
        const card = srs[item.id];
        return Boolean(card && card.dueAt <= now);
    });
    return due.sort((a, b) => {
        const ca = srs[a.id];
        const cb = srs[b.id];
        if (cb.lapses !== ca.lapses) return cb.lapses - ca.lapses;
        return ca.dueAt - cb.dueAt;
    });
}

export function countDueItems(items: { id: string }[], srs: SRSMap, now = Date.now()): number {
    let count = 0;
    for (const item of items) {
        const card = srs[item.id];
        if (card && card.dueAt <= now) count += 1;
    }
    return count;
}

/** Picks up to `limit` items for a review session (due cards first, then weak/failed items). */
export function buildReviewQueue<T extends { id: string }>(
    items: T[],
    srs: SRSMap,
    itemStats: Record<string, { attempts: number; correct: number }>,
    limit = 12,
    now = Date.now()
): T[] {
    const due = getDueItems(items, srs, now);
    const chosen = new Set(due.map((i) => i.id));
    if (due.length >= limit) return due.slice(0, limit);

    const weakFallback = items
        .filter((item) => {
            if (chosen.has(item.id)) return false;
            const st = itemStats[item.id];
            return Boolean(st && st.attempts > 0 && st.correct < st.attempts);
        })
        .sort((a, b) => {
            const sa = itemStats[a.id];
            const sb = itemStats[b.id];
            const ra = sa.correct / sa.attempts;
            const rb = sb.correct / sb.attempts;
            return ra - rb;
        });

    return [...due, ...weakFallback].slice(0, limit);
}

const SRS_UNITS: Record<string, { min: string; day: string; month: string }> = {
    es: { min: "min", day: "d", month: "mes" },
    en: { min: "min", day: "d", month: "mo" },
    de: { min: "Min.", day: "T", month: "Mon." },
    pl: { min: "min", day: "d", month: "mies." },
    pt: { min: "min", day: "d", month: "mês" },
    ru: { min: "мин", day: "д", month: "мес" },
    uk: { min: "хв", day: "д", month: "міс" },
};

/** Formats the next review interval in a concise, human-readable unit. */
export function formatSRSInterval(intervalDays: number, lang = "es"): string {
    const units = SRS_UNITS[lang] || SRS_UNITS.es;
    if (intervalDays <= 0) return `10 ${units.min}`;
    if (intervalDays === 1) return `1 ${units.day}`;
    if (intervalDays < 30) return `${intervalDays} ${units.day}`;
    const months = Math.round(intervalDays / 30);
    return `${months} ${units.month}`;
}
