import test from "node:test";
import assert from "node:assert/strict";
import { PULMONIC_CONSONANTS, VOWELS, ALL_IPA_ITEMS } from "./data/ipa";
import { getArticulatoryNote, getSymbolExamples } from "./data/ipa-notes";
import {
    reviewSRSCard,
    getDueItems,
    buildReviewQueue,
    sanitizeSRSMap,
    countDueItems,
} from "./ipa-srs";
import {
    generateDailyChallenge,
    generateExamQuestions,
    computeExamSummary,
    formatElapsedTime,
    formatDailyShareText,
} from "./ipa-exam";
import {
    appendIPAToken,
    applyMarkToLastCluster,
    removeLastCluster,
    wrapTranscription,
} from "./ipa-keyboard";
import {
    TRANSCRIPTION_BANK,
    TRANSCRIPTION_MODE_STATUS,
    evaluateTranscription,
    evaluateMinimalPairContrast,
    normalizeIPAInput,
} from "./ipa-transcription";
import { mergeIPAStats, mergeSRSMaps } from "./sync-merge";
import { createDefaultIPAStats, migrateIPAStats, recordIPAModeResult } from "./ipa";

test("SM-2 SRS scheduler updates intervals, tracks lapses, and prioritizes due cards", () => {
    const now = 1_700_000_000_000;
    let c = reviewSRSCard(undefined, "good", now);
    assert.equal(c.reps, 1);
    assert.equal(c.intervalDays, 1);
    assert.ok(c.dueAt > now);

    c = reviewSRSCard(c, "good", now);
    assert.equal(c.reps, 2);
    assert.equal(c.intervalDays, 3);

    c = reviewSRSCard(c, "again", now);
    assert.equal(c.reps, 0);
    assert.equal(c.lapses, 1);
    assert.equal(c.intervalDays, 0);

    const srs = {
        p_s: { ...c, dueAt: now - 5000, lapses: 2 },
        p_z: { ...c, dueAt: now - 1000, lapses: 0 },
        p_t: { ...c, dueAt: now + 999999, lapses: 0 },
    };
    const sample = PULMONIC_CONSONANTS.filter((x) => ["p_s", "p_z", "p_t"].includes(x.id));
    assert.equal(countDueItems(sample, srs, now), 2);
    const due = getDueItems(sample, srs, now);
    assert.equal(due[0].id, "p_s");

    const queue = buildReviewQueue(sample, srs, { p_t: { attempts: 3, correct: 1 } }, 5, now);
    assert.deepEqual(
        queue.map((i) => i.id),
        ["p_s", "p_z", "p_t"]
    );

    const sanitized = sanitizeSRSMap({ bad: "nope", p_s: { reps: -2, ease: 99, intervalDays: 3 } });
    assert.equal(sanitized.bad, undefined);
    assert.equal(sanitized.p_s.reps, 0);
    assert.equal(sanitized.p_s.ease, 3.2);
});

test("exam and daily challenge generate deterministic sets and accurate summaries", () => {
    const a = generateDailyChallenge("2026-12-27", false);
    const b = generateDailyChallenge("2026-12-27", false);
    assert.equal(a.length, 10);
    assert.deepEqual(
        a.map((q) => q.item.id),
        b.map((q) => q.item.id)
    );

    const hardExam = generateExamQuestions({ count: 12, hard: true });
    assert.equal(hardExam.length, 12);
    assert.ok(hardExam.every((q) => q.options.length >= 4));

    const summary = computeExamSummary(
        [
            { itemId: "p_s", category: "pulmonic", selectedId: "p_s", correct: true },
            { itemId: "v_i", category: "vowel", selectedId: "v_u", correct: false },
        ],
        65
    );
    assert.equal(summary.total, 2);
    assert.equal(summary.correct, 1);
    assert.equal(summary.incorrect, 1);
    assert.equal(summary.accuracy, 50);
    assert.deepEqual(summary.missedIds, ["v_i"]);
    assert.equal(formatElapsedTime(65), "01:05");

    const share = formatDailyShareText(
        "Prácticas AFI",
        { dateKey: "2026-12-27", correct: 1, total: 2, elapsedSeconds: 65, hard: false, completedAt: 0 },
        [
            { itemId: "p_s", category: "pulmonic", selectedId: "p_s", correct: true },
            { itemId: "v_i", category: "vowel", selectedId: "v_u", correct: false },
        ]
    );
    assert.ok(share.includes("1/2 (50%)"));
    assert.ok(share.includes("● ○"));
});

test("IPA keyboard combines diacritics, prevents duplicate marks, and removes full clusters", () => {
    let text = "";
    text = appendIPAToken(text, "t");
    text = applyMarkToLastCluster(text, "\u02b0"); // aspirated
    assert.equal(text, "t\u02b0");
    // Prevent duplicating same trailing mark
    assert.equal(applyMarkToLastCluster(text, "\u02b0"), "t\u02b0");
    text = appendIPAToken(text, "a");
    text = applyMarkToLastCluster(text, "\u0303"); // nasalized
    assert.equal(wrapTranscription(text, "brackets"), "[t\u02b0a\u0303]");
    assert.equal(wrapTranscription(text, "slashes"), "/t\u02b0a\u0303/");
    // Backspace deletes full cluster a + tilde
    text = removeLastCluster(text);
    assert.equal(text, "t\u02b0");
});

test("transcription and minimal pair structure evaluates accurately and stays marked coming soon", () => {
    assert.equal(TRANSCRIPTION_MODE_STATUS, "coming_soon");
    assert.equal(TRANSCRIPTION_BANK.length, 0);

    assert.equal(normalizeIPAInput("/'pe.ɾo/", "broad"), "ˈpeɾo");
    const evalOk = evaluateTranscription("/ˈpe.ɾo/", "'peɾo", "broad");
    assert.equal(evalOk.exactMatch, true);
    assert.equal(evalOk.accuracy, 100);

    const evalDiff = evaluateTranscription("[ˈpero]", "[ˈpeɾo]", "narrow");
    assert.equal(evalDiff.exactMatch, false);
    assert.ok(evalDiff.tokens.some((t) => t.status === "mismatch"));

    assert.equal(
        evaluateMinimalPairContrast(
            {
                id: "test_pair",
                language: "es",
                wordA: "pero",
                ipaA: "ˈpeɾo",
                wordB: "perro",
                ipaB: "ˈpero",
                contrastItemIds: ["p_ɾ", "p_r"],
            },
            ["p_r", "p_ɾ"]
        ),
        true
    );
});

test("articulatory notes cover all 7 languages and core symbols have examples", () => {
    const langs = ["es", "en", "de", "pl", "pt", "ru", "uk"] as const;
    const sample = PULMONIC_CONSONANTS.find((c) => c.symbol === "s")!;
    const vowel = VOWELS.find((v) => v.symbol === "i")!;
    for (const lang of langs) {
        assert.ok(getArticulatoryNote(sample, lang).length > 10);
        assert.ok(getArticulatoryNote(vowel, lang).length > 10);
    }
    assert.ok(getSymbolExamples(sample).length >= 2);
    assert.ok(getSymbolExamples(vowel).length >= 2);
});

test("corrupt migration and non-destructive cloud merge keep valid progress", () => {
    const corrupt = migrateIPAStats({ version: 2, byMode: { classifier: { played: -5, correct: "oops" } } });
    assert.equal(corrupt.byMode.classifier.played, 0);
    assert.equal(corrupt.byMode.classifier.correct, 0);

    let local = createDefaultIPAStats();
    local = recordIPAModeResult(local, "classifier", "p_s", true, { attempts: 2 });
    local.weights.p_s = 6;

    let cloud = createDefaultIPAStats();
    cloud = recordIPAModeResult(cloud, "quiz", "v_i", true);
    cloud = recordIPAModeResult(cloud, "quiz", "v_u", false);
    cloud.weights.p_s = 8;

    const merged = mergeIPAStats(local, cloud);
    assert.equal(merged.byMode.classifier.played, 1);
    assert.equal(merged.byMode.quiz.played, 2);
    assert.equal(merged.weights.p_s, 6); // keeps more practiced local weight

    const mSRS = mergeSRSMaps(
        { p_s: { reps: 1, intervalDays: 1, ease: 2.5, lapses: 0, dueAt: 100, lastReviewedAt: 200 } },
        { p_s: { reps: 3, intervalDays: 7, ease: 2.6, lapses: 0, dueAt: 500, lastReviewedAt: 300 } }
    );
    assert.equal(mSRS.p_s.reps, 3);
    assert.equal(ALL_IPA_ITEMS.length, 165);
});

test("IPA dictionaries cover all 7 languages without English or Russian leaks and honor Spanish fallback", async () => {
    const { IPA_I18N } = await import("./ipa-i18n");
    const { IPA_TOOLS_I18N } = await import("./ipa-tools-i18n");
    const { formatSRSInterval } = await import("./ipa-srs");

    const langs = ["es", "en", "de", "pl", "pt", "ru", "uk"] as const;
    const collectKeys = (obj: Record<string, unknown>, prefix = ""): string[] => {
        const out: string[] = [];
        for (const [k, v] of Object.entries(obj)) {
            const p = prefix ? `${prefix}.${k}` : k;
            if (v && typeof v === "object" && !Array.isArray(v)) {
                out.push(...collectKeys(v as Record<string, unknown>, p));
            } else {
                out.push(p);
            }
        }
        return out.sort();
    };

    const baseIpaKeys = collectKeys(IPA_I18N.es as unknown as Record<string, unknown>);
    const baseToolKeys = collectKeys(IPA_TOOLS_I18N.es as unknown as Record<string, unknown>);
    for (const lang of langs) {
        assert.deepEqual(
            collectKeys(IPA_I18N[lang] as unknown as Record<string, unknown>),
            baseIpaKeys,
            `IPA_I18N key mismatch for ${lang}`
        );
        assert.deepEqual(
            collectKeys(IPA_TOOLS_I18N[lang] as unknown as Record<string, unknown>),
            baseToolKeys,
            `IPA_TOOLS_I18N key mismatch for ${lang}`
        );
    }

    // Ensure Cyrillic locales contain no leftover multi-word English strings
    const allowedTokens = new Set(["[ ]", "/ /", "Unicode"]);
    const checkNoEnglishLeak = (dict: Record<string, unknown>, lang: string, path = "") => {
        for (const [k, v] of Object.entries(dict)) {
            const p = path ? `${path}.${k}` : k;
            if (typeof v === "string") {
                if (allowedTokens.has(v)) continue;
                assert.equal(
                    /[A-Za-z]{4,}/.test(v.replace(/Unicode|ES|EN|DE|FR|PT|PL|RU|UK|IPA/g, "")),
                    false,
                    `English leak in ${lang} at ${p}: "${v}"`
                );
            } else if (v && typeof v === "object" && !Array.isArray(v)) {
                checkNoEnglishLeak(v as Record<string, unknown>, lang, p);
            }
        }
    };
    checkNoEnglishLeak(IPA_I18N.ru as unknown as Record<string, unknown>, "ru");
    checkNoEnglishLeak(IPA_I18N.uk as unknown as Record<string, unknown>, "uk");
    checkNoEnglishLeak(IPA_TOOLS_I18N.ru as unknown as Record<string, unknown>, "ru");
    checkNoEnglishLeak(IPA_TOOLS_I18N.uk as unknown as Record<string, unknown>, "uk");

    // Verify Ukrainian does not inherit Russian strings
    assert.notEqual(IPA_I18N.uk.places.glottal, undefined);
    assert.notEqual(IPA_I18N.uk.manners.plosive, IPA_I18N.ru.manners.plosive);
    assert.notEqual(IPA_I18N.uk.nonPulmonicClasses.click, IPA_I18N.ru.nonPulmonicClasses.click);
    assert.notEqual(IPA_TOOLS_I18N.uk.reviewEmptyTitle, IPA_TOOLS_I18N.ru.reviewEmptyTitle);
    assert.notEqual(IPA_TOOLS_I18N.uk.examDailyDone, IPA_TOOLS_I18N.ru.examDailyDone);

    // Verify Portuguese does not inherit Spanish strings
    assert.notEqual(IPA_I18N.pt.voicing.voiceless, IPA_I18N.es.voicing.voiceless);
    assert.notEqual(IPA_I18N.pt.diacriticGroups.phonation, IPA_I18N.es.diacriticGroups.phonation);
    assert.notEqual(IPA_TOOLS_I18N.pt.reviewDoneTitle, IPA_TOOLS_I18N.es.reviewDoneTitle);

    // Verify formatSRSInterval and formatDailyShareText localization + Spanish default
    assert.equal(formatSRSInterval(0), "10 min");
    assert.equal(formatSRSInterval(1, "de"), "1 T");
    assert.equal(formatSRSInterval(30, "ru"), "1 мес");
    assert.equal(formatSRSInterval(30, "uk"), "1 міс");
    assert.equal(formatSRSInterval(30, "unknown-lang"), "1 mes");

    const shareDe = formatDailyShareText(
        "IPA-Praxis",
        { dateKey: "2026-12-27", correct: 2, total: 2, elapsedSeconds: 30, hard: true, completedAt: 0 },
        [
            { itemId: "p_s", category: "pulmonic", selectedId: "p_s", correct: true },
            { itemId: "v_i", category: "vowel", selectedId: "v_i", correct: true },
        ],
        IPA_I18N.de.ui.hardMode
    );
    assert.ok(shareDe.includes("(Schwer)"));

    const shareFallback = formatDailyShareText(
        "Prácticas AFI",
        { dateKey: "2026-12-27", correct: 1, total: 1, elapsedSeconds: 10, hard: true, completedAt: 0 },
        [{ itemId: "p_s", category: "pulmonic", selectedId: "p_s", correct: true }]
    );
    assert.ok(shareFallback.includes("(Difícil)"));
});
