import { MIN_WEIGHT, DEFAULT_WEIGHT } from "./adaptive";
import {
    PLAYABLE_IPA_MODES,
    createDefaultIPAStats,
    migrateIPAStats,
    type IPAModeStats,
    type IPAStats,
} from "./ipa";
import { sanitizeSRSMap, type SRSMap } from "./ipa-srs";

/**
 * Merges two IPAStats payloads non-destructively so neither local nor cloud progress is ever lost.
 */
export function mergeIPAStats(localRaw: unknown, cloudRaw: unknown): IPAStats {
    const local = migrateIPAStats(localRaw);
    const cloud = migrateIPAStats(cloudRaw);
    const merged = createDefaultIPAStats();

    for (const mode of PLAYABLE_IPA_MODES) {
        const a = local.byMode[mode];
        const b = cloud.byMode[mode];
        const pickBase: IPAModeStats = b.played >= a.played ? b : a;
        const other: IPAModeStats = b.played >= a.played ? a : b;

        const dist = [0, 0, 0, 0, 0, 0];
        for (let i = 0; i < 6; i++) {
            dist[i] = Math.max(pickBase.classifierDistribution[i] ?? 0, other.classifierDistribution[i] ?? 0);
        }

        merged.byMode[mode] = {
            played: Math.max(a.played, b.played),
            correct: Math.max(a.correct, b.correct),
            incorrect: Math.max(a.incorrect, b.incorrect),
            streak: pickBase.streak,
            maxStreak: Math.max(a.maxStreak, b.maxStreak),
            hardPlayed: Math.max(a.hardPlayed, b.hardPlayed),
            hardCorrect: Math.max(a.hardCorrect, b.hardCorrect),
            totalAttempts: Math.max(a.totalAttempts, b.totalAttempts),
            classifierDistribution: dist,
        };
    }

    // Merge adaptive weights: prefer more practiced weight (further from DEFAULT_WEIGHT), keeping lower weight on ties
    const allWeightKeys = new Set([...Object.keys(local.weights), ...Object.keys(cloud.weights)]);
    for (const key of allWeightKeys) {
        const la = local.weights[key];
        const cb = cloud.weights[key];
        if (typeof la === "number" && typeof cb !== "number") {
            merged.weights[key] = Math.max(MIN_WEIGHT, la);
        } else if (typeof cb === "number" && typeof la !== "number") {
            merged.weights[key] = Math.max(MIN_WEIGHT, cb);
        } else if (typeof la === "number" && typeof cb === "number") {
            const distL = Math.abs(la - DEFAULT_WEIGHT);
            const distC = Math.abs(cb - DEFAULT_WEIGHT);
            merged.weights[key] = Math.max(
                MIN_WEIGHT,
                distL > distC ? la : distC > distL ? cb : Math.min(la, cb)
            );
        }
    }

    // Merge per-item performance keeping whichever record has more attempts
    const allItemKeys = new Set([...Object.keys(local.itemStats), ...Object.keys(cloud.itemStats)]);
    for (const key of allItemKeys) {
        const la = local.itemStats[key];
        const cb = cloud.itemStats[key];
        if (la && !cb) merged.itemStats[key] = la;
        else if (cb && !la) merged.itemStats[key] = cb;
        else if (la && cb) {
            merged.itemStats[key] = la.attempts >= cb.attempts ? la : cb;
        }
    }

    return merged;
}

/** Merges two SM-2 spaced repetition maps, preferring the most recently reviewed card per symbol. */
export function mergeSRSMaps(localRaw: unknown, cloudRaw: unknown): SRSMap {
    const local = sanitizeSRSMap(localRaw);
    const cloud = sanitizeSRSMap(cloudRaw);
    const out: SRSMap = { ...local };
    for (const [id, cCard] of Object.entries(cloud)) {
        const lCard = out[id];
        if (!lCard || cCard.lastReviewedAt >= lCard.lastReviewedAt) {
            out[id] = cCard;
        }
    }
    return out;
}
