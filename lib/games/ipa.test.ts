import test from "node:test";
import assert from "node:assert/strict";
import {
    ALL_IPA_ITEMS,
    DIACRITICS,
    IPA_MANNERS,
    IPA_PLACES,
    NON_PULMONIC_CONSONANTS,
    OTHER_SYMBOLS,
    PULMONIC_CONSONANTS,
    SUPRASEGMENTALS,
    TONES,
    VOWELS,
} from "./data/ipa";
import {
    MAX_CLASSIFIER_ATTEMPTS_HARD,
    aggregateIPAStats,
    applyDiacritic,
    buildSmartIPADistractors,
    checkDiacriticApplication,
    createDefaultIPAStats,
    evaluateClassifierGuess,
    getChartSummaryCounts,
    getClassifierExpectedFields,
    getClassifierPoolForScopes,
    getPulmonicCell,
    isCellShaded,
    migrateIPAStats,
    recordIPAModeResult,
    resetIPAStatsScope,
} from "./ipa";
import { IPA_I18N, getIPAFullName } from "./ipa-i18n";

test("2020 IPA PDF exact counts match official chart", () => {
    const counts = getChartSummaryCounts();
    assert.equal(counts.places, 11);
    assert.equal(counts.manners, 8);
    assert.equal(counts.pulmonic, 59);
    assert.equal(counts.nonPulmonic, 14);
    assert.equal(counts.other, 10);
    assert.equal(counts.vowels, 28);
    assert.equal(counts.diacritics, 31);
    assert.equal(counts.suprasegmentals, 9);
    assert.equal(counts.tones, 14);
    assert.equal(counts.total, 165);
});

test("all IPA item IDs are unique", () => {
    const ids = ALL_IPA_ITEMS.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
});

test("shaded impossible cells never contain a pulmonic consonant", () => {
    for (const c of PULMONIC_CONSONANTS) {
        assert.equal(
            isCellShaded(c.manner, c.place, c.voicing),
            false,
            `Pulmonic symbol ${c.symbol} (${c.manner}, ${c.place}, ${c.voicing}) should not be shaded`
        );
    }
    // Check specific shaded cells from the 2020 Spanish IPA PDF
    assert.equal(isCellShaded("plosive", "glottal", "voiced"), true);
    assert.equal(isCellShaded("plosive", "glottal", "voiceless"), false);
    assert.equal(isCellShaded("plosive", "pharyngeal", "voiced"), true);
    assert.equal(isCellShaded("nasal", "pharyngeal", "voiced"), true);
    assert.equal(isCellShaded("trill", "velar", "voiced"), true);
    assert.equal(isCellShaded("tap", "uvular", "voiced"), true);
    assert.equal(isCellShaded("lateral_fricative", "bilabial", "voiceless"), true);
    assert.equal(isCellShaded("fricative", "glottal", "voiced"), false);
});

test("pulmonic cell lookup matches voicing pairing", () => {
    const fricAlv = getPulmonicCell("fricative", "alveolar");
    assert.equal(fricAlv.voiceless?.symbol, "s");
    assert.equal(fricAlv.voiced?.symbol, "z");

    const glotPlos = getPulmonicCell("plosive", "glottal");
    assert.equal(glotPlos.voiceless?.symbol, "ʔ");
    assert.equal(glotPlos.voiced, undefined);

    // Every manner/place cell fits into 11x8
    assert.equal(IPA_PLACES.length, 11);
    assert.equal(IPA_MANNERS.length, 8);
});

test("vowel trapezoid coordinates stay within 520x340 bounds", () => {
    for (const v of VOWELS) {
        assert.ok(v.x >= 40 && v.x <= 480, `Vowel ${v.symbol} x=${v.x} out of range`);
        assert.ok(v.y >= 20 && v.y <= 320, `Vowel ${v.symbol} y=${v.y} out of range`);
    }
});

test("classifier deduction evaluates exact matches, counts, and category mismatches", () => {
    const sh = PULMONIC_CONSONANTS.find((c) => c.symbol === "ʃ")!;
    const expected = getClassifierExpectedFields(sh);
    assert.deepEqual(expected, {
        place: "postalveolar",
        manner: "fricative",
        voicing: "voiceless",
    });

    const wrongCat = evaluateClassifierGuess(sh, "vowel", {});
    assert.equal(wrongCat.categoryMatch, false);
    assert.equal(wrongCat.allCorrect, false);
    assert.equal(wrongCat.matchedCount, 0);
    assert.equal(wrongCat.totalCount, 3);

    const partial = evaluateClassifierGuess(sh, "pulmonic", {
        place: "alveolar",
        manner: "fricative",
        voicing: "voiceless",
    });
    assert.equal(partial.categoryMatch, true);
    assert.equal(partial.allCorrect, false);
    assert.equal(partial.matchedCount, 2);
    assert.equal(partial.totalCount, 3);
    assert.equal(partial.fieldResults.place, false);
    assert.equal(partial.fieldResults.manner, true);
    assert.equal(partial.fieldResults.voicing, true);

    const exact = evaluateClassifierGuess(sh, "pulmonic", expected);
    assert.equal(exact.allCorrect, true);
    assert.equal(exact.matchedCount, 3);
    assert.equal(MAX_CLASSIFIER_ATTEMPTS_HARD, 3);
});

test("multi-scope classifier pool combines selected categories accurately", () => {
    assert.equal(getClassifierPoolForScopes(["pulmonic"]).length, 59);
    assert.equal(getClassifierPoolForScopes(["pulmonic", "vowel"]).length, 59 + 28);
    assert.equal(getClassifierPoolForScopes(["non_pulmonic", "other"]).length, 14 + 10);
    assert.equal(getClassifierPoolForScopes([]).length, 59); // safe fallback
});

test("per-mode stats, hard metrics, global aggregation, reset, and legacy migration", () => {
    let stats = createDefaultIPAStats();
    stats = recordIPAModeResult(stats, "classifier", "p_s", true, { hard: true, attempts: 2 });
    stats = recordIPAModeResult(stats, "classifier", "p_z", true, { attempts: 1 });
    stats = recordIPAModeResult(stats, "quiz", "v_i", false, { hard: true });
    stats = recordIPAModeResult(stats, "quiz", "v_u", true);
    stats = recordIPAModeResult(stats, "builder", "p_p", true, { hard: true });

    assert.equal(stats.byMode.classifier.played, 2);
    assert.equal(stats.byMode.classifier.streak, 2);
    assert.equal(stats.byMode.classifier.hardPlayed, 1);
    assert.equal(stats.byMode.classifier.hardCorrect, 1);
    assert.equal(stats.byMode.classifier.classifierDistribution[0], 1);
    assert.equal(stats.byMode.classifier.classifierDistribution[1], 1);
    assert.equal(stats.byMode.quiz.played, 2);
    assert.equal(stats.byMode.quiz.streak, 1);
    assert.equal(stats.byMode.quiz.maxStreak, 1);
    assert.equal(stats.byMode.builder.played, 1);
    assert.equal(stats.byMode.diacritics.played, 0);

    const global = aggregateIPAStats(stats.byMode);
    assert.equal(global.played, 5);
    assert.equal(global.correct, 4);
    assert.equal(global.incorrect, 1);
    assert.equal(global.hardPlayed, 3);
    assert.equal(global.hardCorrect, 2);
    assert.equal(global.maxStreak, 2);

    const quizReset = resetIPAStatsScope(stats, "quiz");
    assert.equal(quizReset.byMode.quiz.played, 0);
    assert.equal(quizReset.byMode.classifier.played, 2);

    const migrated = migrateIPAStats({
        played: 7,
        correct: 5,
        incorrect: 2,
        streak: 3,
        maxStreak: 4,
        classifierDistribution: [1, 2, 1, 1, 0, 0],
        weights: { p_s: 6 },
    });
    assert.equal(migrated.version, 2);
    assert.equal(migrated.byMode.classifier.played, 7);
    assert.equal(migrated.byMode.classifier.maxStreak, 4);
    assert.equal(migrated.byMode.classifier.totalAttempts, 1 + 4 + 3 + 4);
    assert.equal(migrated.weights.p_s, 6);
});

test("smart distractors always return requested count from same category without duplicates", () => {
    const deterministicRng = (() => {
        let s = 42;
        return () => {
            s = (s * 1664525 + 1013904223) % 4294967296;
            return s / 4294967296;
        };
    })();

    for (const sample of [
        PULMONIC_CONSONANTS[0],
        NON_PULMONIC_CONSONANTS[0],
        OTHER_SYMBOLS[0],
        VOWELS[0],
        DIACRITICS[0],
        SUPRASEGMENTALS[0],
        TONES[0],
    ]) {
        const opts = buildSmartIPADistractors(sample, 4, deterministicRng);
        assert.equal(opts.length, 4);
        assert.equal(new Set(opts.map((o) => o.id)).size, 4);
        assert.ok(opts.some((o) => o.id === sample.id));
        for (const o of opts) {
            assert.equal(o.category, sample.category);
        }
    }

    // Hard mode 8-option distractors for categories with >= 8 items
    const hardPulm = buildSmartIPADistractors(PULMONIC_CONSONANTS[0], 8, deterministicRng);
    assert.equal(hardPulm.length, 8);
    assert.equal(new Set(hardPulm.map((o) => o.id)).size, 8);
});

test("diacritic application combines accurately", () => {
    const voiceless = DIACRITICS.find((d) => d.id === "d_voiceless")!;
    const nasalized = DIACRITICS.find((d) => d.id === "d_nasalized")!;
    assert.equal(applyDiacritic("n", voiceless), "n\u0325");
    assert.equal(checkDiacriticApplication("n", voiceless, voiceless), true);
    assert.equal(checkDiacriticApplication("n", nasalized, voiceless), false);
});

test("all 7 portal languages provide complete IPA titles and descriptions", () => {
    const langs = ["es", "de", "pl", "ru", "pt", "en", "uk"] as const;
    const vowel = VOWELS.find((v) => v.symbol === "y")!;
    for (const lang of langs) {
        const dict = IPA_I18N[lang];
        assert.ok(dict.title.length > 0);
        assert.ok(dict.subtitle.length > 0);
        const name = getIPAFullName(vowel, dict, lang);
        assert.ok(name.length > 5, `Empty vowel name for ${lang}`);
    }
});

test("zero dotted-circle U+25CC placeholders remain in IPA data and 24 combining items use SVG placeholder flag", () => {
    const placeholderIds: string[] = [];
    for (const item of ALL_IPA_ITEMS) {
        const fields: string[] = [item.codePoints];
        if ("symbol" in item) fields.push(item.symbol);
        if ("display" in item) fields.push(item.display);
        if ("mark" in item) fields.push(item.mark);
        if ("example" in item) fields.push(item.example);
        if ("builderResult" in item) fields.push(item.builderResult);
        for (const f of fields) {
            assert.equal(
                f.includes("\u25CC"),
                false,
                `Found raw U+25CC in ${item.id}: ${JSON.stringify(f)}`
            );
        }
        if ((item.category === "diacritic" || item.category === "suprasegmental") && item.usesPlaceholder) {
            placeholderIds.push(item.id);
        }
    }
    assert.equal(placeholderIds.length, 24);
    assert.ok(placeholderIds.includes("s_extra_short"));
    assert.equal(placeholderIds.filter((id) => id.startsWith("d_")).length, 23);
});

test("other symbols match official 2020 IPA chart classifications across all 7 languages", () => {
    const byId = new Map(OTHER_SYMBOLS.map((o) => [o.id, o]));
    assert.equal(byId.get("o_ɕ")?.placeGroup, "alveolopalatal");
    assert.equal(byId.get("o_ɕ")?.mannerGroup, "fricative");
    assert.equal(byId.get("o_ɕ")?.voicing, "voiceless");
    assert.equal(byId.get("o_ʑ")?.placeGroup, "alveolopalatal");
    assert.equal(byId.get("o_ʑ")?.mannerGroup, "fricative");
    assert.equal(byId.get("o_ʑ")?.voicing, "voiced");
    assert.equal(byId.get("o_ɺ")?.placeGroup, "alveolar");
    assert.equal(byId.get("o_ɺ")?.mannerGroup, "lateral_flap");
    assert.equal(byId.get("o_ɺ")?.voicing, "voiced");
    assert.equal(byId.get("o_ɧ")?.placeGroup, "simultaneous");
    assert.equal(byId.get("o_ɧ")?.mannerGroup, "fricative");
    assert.equal(byId.get("o_ɧ")?.voicing, "voiceless");

    const langs = ["es", "de", "pl", "ru", "pt", "en", "uk"] as const;
    for (const lang of langs) {
        const dict = IPA_I18N[lang];
        for (const o of OTHER_SYMBOLS) {
            assert.ok(dict.otherPlaces[o.placeGroup], `Missing otherPlaces.${o.placeGroup} in ${lang}`);
            assert.ok(dict.otherManners[o.mannerGroup], `Missing otherManners.${o.mannerGroup} in ${lang}`);
            assert.ok(dict.otherNames[o.labelKey], `Missing otherNames.${o.labelKey} in ${lang}`);
        }
    }
});

test("every segmental IPA symbol codePoint matches its Unicode scalar values and all 165 items resolve full names in all 7 languages", () => {
    const formatCp = (s: string) =>
        Array.from(s)
            .map((ch) => `U+${ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`)
            .join(" ");

    for (const item of ALL_IPA_ITEMS) {
        if ("symbol" in item) {
            assert.equal(item.codePoints, formatCp(item.symbol), `CodePoint mismatch for ${item.id}`);
        }
    }

    // Central vowels sit on trapezoid center axis (265,44) -> (335,296)
    for (const v of VOWELS.filter((x) => x.backness === "central")) {
        const expectedX = 265 + ((v.y - 44) / 252) * 70;
        assert.ok(
            Math.abs(v.x - expectedX) <= 1,
            `Central vowel ${v.symbol} x=${v.x} deviates from axis ${expectedX.toFixed(2)}`
        );
    }

    const langs = ["es", "de", "pl", "ru", "pt", "en", "uk"] as const;
    for (const lang of langs) {
        const dict = IPA_I18N[lang];
        for (const item of ALL_IPA_ITEMS) {
            const full = getIPAFullName(item, dict, lang);
            assert.ok(full && full.trim().length > 2, `Missing/short full name for ${item.id} in ${lang}`);
            assert.equal(full.includes("undefined"), false, `Undefined in full name for ${item.id} in ${lang}: ${full}`);
        }
        // Vowel prefix must be localized rather than empty/missing
        assert.notEqual(
            getIPAFullName(VOWELS[0], dict, lang),
            `${dict.heights[VOWELS[0].height]} ${dict.backness[VOWELS[0].backness]} ${dict.rounding[VOWELS[0].rounding]}`
        );
    }
});

