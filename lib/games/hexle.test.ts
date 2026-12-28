import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    evaluateHexGuess,
    generateRandomHex,
    createDefaultHexleStats,
    recordHexleResult,
    combineHexleStats,
    hexDistance,
    buildHexleShareText,
} from "./hexle";

describe("hexle logic", () => {
    it("generates a 6-character uppercase hex code", () => {
        const hex = generateRandomHex(() => 0.5);
        assert.match(hex, /^[0-9A-F]{6}$/);
        assert.equal(hex, "888888");
    });

    it("evaluates exact, close, and far digit differences", () => {
        const res = evaluateHexGuess("1A3F0C", "1C5002");
        assert.equal(res[0].status, "exact"); // 1 vs 1
        assert.equal(res[1].status, "close-up"); // A vs C (+2)
        assert.equal(res[2].status, "close-up"); // 3 vs 5 (+2)
        assert.equal(res[3].status, "far-down"); // F vs 0 (-15)
        assert.equal(res[4].status, "exact"); // 0 vs 0
        assert.equal(res[5].status, "far-down"); // C vs 2 (-10)
    });

    it("records wins, losses, streaks, and combines modes", () => {
        let stats = createDefaultHexleStats();
        stats = recordHexleResult(stats, "normal", true, 3);
        stats = recordHexleResult(stats, "normal", true, 2);
        stats = recordHexleResult(stats, "normal", false, 6);
        stats = recordHexleResult(stats, "easy", true, 1);

        assert.equal(stats.normal.played, 3);
        assert.equal(stats.normal.won, 2);
        assert.equal(stats.normal.currentStreak, 0);
        assert.equal(stats.normal.maxStreak, 2);
        assert.equal(stats.normal.guessesDistribution[2], 1);
        assert.equal(stats.normal.guessesDistribution[1], 1);

        const global = combineHexleStats(stats);
        assert.equal(global.played, 4);
        assert.equal(global.won, 3);
        assert.equal(global.totalGuesses, 12);
    });

    it("computes RGB color distance and share text", () => {
        assert.equal(hexDistance("FFFFFF", "FFFFFF"), 0);
        assert.ok(hexDistance("000000", "FFFFFF") > 440);
        const text = buildHexleShareText("Hexle", "Normal", true, ["112233"], "112233");
        assert.ok(text.includes("1/6"));
        assert.ok(text.includes("🟩🟩🟩🟩🟩🟩"));
    });
});
