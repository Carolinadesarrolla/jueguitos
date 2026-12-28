import { migrateIPAStats, type IPAStats } from "./ipa";
import { sanitizeSRSMap, type SRSMap } from "./ipa-srs";
import type { DailyChallengeRecord } from "./ipa-exam";
import { mergeIPAStats, mergeSRSMaps } from "./sync-merge";

export type SyncGameId = "cazafonos" | "hexle" | "banderadle" | "sudoku" | "ruso" | "arabe";

export const SYNC_GAME_IDS: readonly SyncGameId[] = [
    "cazafonos",
    "hexle",
    "banderadle",
    "sudoku",
    "ruso",
    "arabe",
];

export const PROGRESS_UPDATED_EVENT = "jueguitos-progress-updated";
export const CLOUD_HYDRATED_EVENT = "jueguitos-cloud-hydrated";

/** Notifies the cloud sync provider that a game wrote updated local progress. */
export function notifyProgressUpdated(gameId: SyncGameId): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT, { detail: { gameId } }));
}

function safeReadJson(key: string): unknown {
    try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function safeWriteJson(key: string, value: unknown): void {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // ignore quota errors
    }
}

function readInt(key: string): number {
    try {
        const v = parseInt(window.localStorage.getItem(key) || "0", 10);
        return Number.isFinite(v) && v >= 0 ? v : 0;
    } catch {
        return 0;
    }
}

function writeInt(key: string, value: number): void {
    try {
        window.localStorage.setItem(key, String(Math.max(0, Math.floor(value))));
    } catch {
        // ignore
    }
}

function sanitizeNumberRecord(raw: unknown): Record<string, number> {
    if (!raw || typeof raw !== "object") return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
        if (typeof v === "number" && Number.isFinite(v)) {
            out[k] = v;
        }
    }
    return out;
}

function mergeWeightMaps(
    a: Record<string, number>,
    b: Record<string, number>
): Record<string, number> {
    const out: Record<string, number> = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const va = a[k];
        const vb = b[k];
        if (typeof va === "number" && typeof vb === "number") {
            out[k] = Math.min(va, vb);
        } else if (typeof va === "number") {
            out[k] = va;
        } else if (typeof vb === "number") {
            out[k] = vb;
        }
    }
    return out;
}

function sanitizeDailyMap(raw: unknown): Record<string, DailyChallengeRecord> {
    if (!raw || typeof raw !== "object") return {};
    const out: Record<string, DailyChallengeRecord> = {};
    for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
        if (!val || typeof val !== "object") continue;
        const r = val as Record<string, unknown>;
        if (
            typeof r.dateKey === "string" &&
            typeof r.correct === "number" &&
            typeof r.total === "number" &&
            typeof r.elapsedSeconds === "number" &&
            typeof r.completedAt === "number"
        ) {
            out[key] = {
                dateKey: r.dateKey,
                correct: r.correct,
                total: r.total,
                elapsedSeconds: r.elapsedSeconds,
                hard: Boolean(r.hard),
                completedAt: r.completedAt,
            };
        }
    }
    return out;
}

function mergeDailyMaps(
    local: Record<string, DailyChallengeRecord>,
    remote: Record<string, DailyChallengeRecord>
): Record<string, DailyChallengeRecord> {
    const out: Record<string, DailyChallengeRecord> = {};
    for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
        const l = local[key];
        const r = remote[key];
        if (l && r) {
            if (l.correct > r.correct) out[key] = l;
            else if (r.correct > l.correct) out[key] = r;
            else out[key] = l.elapsedSeconds <= r.elapsedSeconds ? l : r;
        } else if (l) {
            out[key] = l;
        } else if (r) {
            out[key] = r;
        }
    }
    return out;
}

/** Recursively strips undefined keys so Firestore never rejects a write. */
export function stripUndefined<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map((v) => stripUndefined(v)) as unknown as T;
    }
    if (value && typeof value === "object") {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
            if (v !== undefined) {
                out[k] = stripUndefined(v);
            }
        }
        return out as T;
    }
    return value;
}

/** Merges two generic numeric stat objects cleanly (takes larger cumulative metrics). */
function mergeGenericGameStats(
    localRaw: unknown,
    remoteRaw: unknown
): Record<string, unknown> {
    const local = (localRaw && typeof localRaw === "object" ? localRaw : {}) as Record<string, unknown>;
    const remote = (remoteRaw && typeof remoteRaw === "object" ? remoteRaw : {}) as Record<string, unknown>;
    const lPlayed = typeof local.played === "number" ? local.played : 0;
    const rPlayed = typeof remote.played === "number" ? remote.played : 0;
    const lWon = typeof local.won === "number" ? local.won : 0;
    const rWon = typeof remote.won === "number" ? remote.won : 0;

    // Prefer the richer history as base, while preserving highest streaks/wins and merging sub-objects.
    const base =
        rPlayed > lPlayed || (rPlayed === lPlayed && rWon > lWon) ? { ...remote } : { ...local };
    const other = base === local ? remote : local;

    for (const [k, v] of Object.entries(other)) {
        if (k === "bestTime" && typeof v === "number" && typeof base[k] === "number") {
            const b = base[k] as number;
            base[k] = b > 0 && v > 0 ? Math.min(b, v) : Math.max(b, v);
        } else if (
            (k === "maxStreak" || k === "played" || k === "won" || k === "correct") &&
            typeof v === "number" &&
            typeof base[k] === "number"
        ) {
            base[k] = Math.max(base[k] as number, v);
        } else if (
            k === "byDifficulty" ||
            k === "byMode" ||
            k === "distribution" ||
            k === "guessDistribution"
        ) {
            const bm = (base[k] && typeof base[k] === "object" ? base[k] : {}) as Record<string, unknown>;
            const om = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
            const mergedSub: Record<string, unknown> = { ...bm };
            for (const [sk, sv] of Object.entries(om)) {
                if (typeof sv === "number" && typeof mergedSub[sk] === "number") {
                    mergedSub[sk] = Math.max(mergedSub[sk] as number, sv);
                } else if (sv && typeof sv === "object" && !Array.isArray(sv)) {
                    mergedSub[sk] = mergeGenericGameStats(mergedSub[sk], sv);
                } else if (!(sk in mergedSub)) {
                    mergedSub[sk] = sv;
                }
            }
            base[k] = mergedSub;
        }
    }
    return stripUndefined(base);
}

/** Reads local progress for a game as a clean native Firestore-ready map, or null if empty. */
export function readLocalGamePayload(gameId: SyncGameId): Record<string, unknown> | null {
    if (typeof window === "undefined") return null;

    if (gameId === "cazafonos") {
        const statsRaw = safeReadJson("practicas-afi-stats-v1");
        const srsRaw = safeReadJson("practicas-afi-srs-v1");
        const dailyRaw = safeReadJson("practicas-afi-daily-v1");
        if (!statsRaw && !srsRaw && !dailyRaw) return null;
        return stripUndefined({
            stats: migrateIPAStats(statsRaw),
            srs: sanitizeSRSMap(srsRaw),
            dailyRecords: sanitizeDailyMap(dailyRaw),
        });
    }

    if (gameId === "hexle" || gameId === "banderadle" || gameId === "sudoku") {
        const key = gameId === "hexle" ? "colorle-game-stats" : `${gameId}-game-stats`;
        const stats = safeReadJson(key);
        if (!stats || typeof stats !== "object") return null;
        return stripUndefined({ stats });
    }

    // ruso / arabe
    const played = readInt(`${gameId}-played`);
    const correct = readInt(`${gameId}-correct`);
    const incorrect = readInt(`${gameId}-incorrect`);
    const streak = readInt(`${gameId}-streak`);
    const maxStreak = readInt(`${gameId}-maxstreak`);
    const letterWeights = sanitizeNumberRecord(safeReadJson(`${gameId}-letter-weights`));
    const wordWeights = sanitizeNumberRecord(safeReadJson(`${gameId}-word-weights`));
    if (
        played === 0 &&
        correct === 0 &&
        Object.keys(letterWeights).length === 0 &&
        Object.keys(wordWeights).length === 0
    ) {
        return null;
    }
    return stripUndefined({
        played,
        correct,
        incorrect,
        streak,
        maxStreak,
        letterWeights,
        wordWeights,
    });
}

/** Merges a remote Firestore game payload with localStorage and writes the merged result locally. */
export function mergeAndWriteLocalGamePayload(
    gameId: SyncGameId,
    remotePayload: Record<string, unknown>
): Record<string, unknown> {
    if (typeof window === "undefined") return remotePayload;

    if (gameId === "cazafonos") {
        const localStats: IPAStats = migrateIPAStats(safeReadJson("practicas-afi-stats-v1"));
        const remoteStats: IPAStats = migrateIPAStats(remotePayload.stats);
        const mergedStats = mergeIPAStats(localStats, remoteStats);

        const localSrs: SRSMap = sanitizeSRSMap(safeReadJson("practicas-afi-srs-v1"));
        const remoteSrs: SRSMap = sanitizeSRSMap(remotePayload.srs);
        const mergedSrs = mergeSRSMaps(localSrs, remoteSrs);

        const localDaily = sanitizeDailyMap(safeReadJson("practicas-afi-daily-v1"));
        const remoteDaily = sanitizeDailyMap(remotePayload.dailyRecords);
        const mergedDaily = mergeDailyMaps(localDaily, remoteDaily);

        safeWriteJson("practicas-afi-stats-v1", mergedStats);
        safeWriteJson("practicas-afi-srs-v1", mergedSrs);
        safeWriteJson("practicas-afi-daily-v1", mergedDaily);

        return stripUndefined({
            stats: mergedStats,
            srs: mergedSrs,
            dailyRecords: mergedDaily,
        });
    }

    if (gameId === "hexle" || gameId === "banderadle" || gameId === "sudoku") {
        const key = gameId === "hexle" ? "colorle-game-stats" : `${gameId}-game-stats`;
        const mergedStats = mergeGenericGameStats(safeReadJson(key), remotePayload.stats);
        safeWriteJson(key, mergedStats);
        return stripUndefined({ stats: mergedStats });
    }

    // ruso / arabe
    const lPlayed = readInt(`${gameId}-played`);
    const rPlayed = typeof remotePayload.played === "number" ? remotePayload.played : 0;
    const useRemoteAsBase = rPlayed >= lPlayed;

    const played = Math.max(lPlayed, rPlayed);
    const correct = Math.max(
        readInt(`${gameId}-correct`),
        typeof remotePayload.correct === "number" ? remotePayload.correct : 0
    );
    const incorrect = Math.max(
        readInt(`${gameId}-incorrect`),
        typeof remotePayload.incorrect === "number" ? remotePayload.incorrect : 0
    );
    const streak = useRemoteAsBase && typeof remotePayload.streak === "number"
        ? remotePayload.streak
        : readInt(`${gameId}-streak`);
    const maxStreak = Math.max(
        readInt(`${gameId}-maxstreak`),
        typeof remotePayload.maxStreak === "number" ? remotePayload.maxStreak : 0
    );
    const letterWeights = mergeWeightMaps(
        sanitizeNumberRecord(safeReadJson(`${gameId}-letter-weights`)),
        sanitizeNumberRecord(remotePayload.letterWeights)
    );
    const wordWeights = mergeWeightMaps(
        sanitizeNumberRecord(safeReadJson(`${gameId}-word-weights`)),
        sanitizeNumberRecord(remotePayload.wordWeights)
    );

    writeInt(`${gameId}-played`, played);
    writeInt(`${gameId}-correct`, correct);
    writeInt(`${gameId}-incorrect`, incorrect);
    writeInt(`${gameId}-streak`, streak);
    writeInt(`${gameId}-maxstreak`, maxStreak);
    safeWriteJson(`${gameId}-letter-weights`, letterWeights);
    safeWriteJson(`${gameId}-word-weights`, wordWeights);

    return stripUndefined({
        played,
        correct,
        incorrect,
        streak,
        maxStreak,
        letterWeights,
        wordWeights,
    });
}
