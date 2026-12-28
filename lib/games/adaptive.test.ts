import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    pickWeightedItem,
    updateWeight,
    computeItemMastery,
    computeMasteryPercent,
    buildMultipleChoiceOptions,
    normalizeAnswer,
    MIN_WEIGHT,
    MAX_WEIGHT,
} from "./adaptive";
import { arabicAlphabet, arabicWords } from "./data/arabe";
import { russianAlphabet } from "./data/ruso";

describe("adaptive trainer helpers and datasets", () => {
    it("updates weights within safe bounds", () => {
        let w: Record<string, number> = { a: 10 };
        w = updateWeight(w, "a", true);
        assert.equal(w.a, 8);
        for (let i = 0; i < 10; i++) w = updateWeight(w, "a", true);
        assert.equal(w.a, MIN_WEIGHT);
        for (let i = 0; i < 15; i++) w = updateWeight(w, "a", false);
        assert.equal(w.a, MAX_WEIGHT);
    });

    it("picks weighted items excluding previous item and builds unique MC options", () => {
        const items = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
        const picked = pickWeightedItem(items, { a: 10, b: 10, c: 10, d: 10 }, "a", () => 0.1);
        assert.notEqual(picked.id, "a");
        const opts = buildMultipleChoiceOptions(items, items[0], 4);
        assert.equal(opts.length, 4);
        assert.equal(new Set(opts.map((o) => o.id)).size, 4);
        assert.ok(opts.some((o) => o.id === "a"));
    });

    it("computes mastery percent honestly (0% unseen, 100% mastered) and normalizes answers", () => {
        const items = [{ id: "a" }, { id: "b" }];
        assert.equal(computeItemMastery(undefined), 0);
        assert.equal(computeItemMastery(14), 0);
        assert.equal(computeItemMastery(1), 100);
        assert.equal(computeMasteryPercent(items, {}), 0);
        assert.equal(computeMasteryPercent(items, { a: 1, b: 1 }), 100);
        assert.equal(normalizeAnswer("  مَرْحَبًا  "), normalizeAnswer("مرحبا"));
    });

    it("has clean Arabic and Russian datasets without mixed Latin/Cyrillic typos", () => {
        assert.equal(russianAlphabet.length, 33);
        assert.equal(arabicAlphabet.length, 31);
        for (const l of arabicAlphabet) {
            assert.doesNotMatch(l.initial, /[a-zA-Zа-яА-Я]/, `Mixed script in ${l.id}.initial`);
            assert.doesNotMatch(l.medial, /[a-zA-Zа-яА-Я]/, `Mixed script in ${l.id}.medial`);
            assert.doesNotMatch(l.final, /[a-zA-Zа-яА-Я]/, `Mixed script in ${l.id}.final`);
        }
        for (const w of arabicWords) {
            assert.doesNotMatch(w.breakdown, /[a-zA-Zа-яА-Я]/, `Mixed script in ${w.id}.breakdown: ${w.breakdown}`);
        }
    });
});
