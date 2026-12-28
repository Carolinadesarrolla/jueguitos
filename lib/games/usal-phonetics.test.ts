import test from "node:test";
import assert from "node:assert/strict";
import {
    USAL_ATONAL_WORDS,
    USAL_COMPLEMENTARY_RULES,
    USAL_CONSONANT_SERIES,
    USAL_GRAPHEME_RULES,
    USAL_GUIDE_STEPS,
    USAL_TRANSCRIPTION_CRITERIA,
    USAL_VOWEL_COMBINATIONS,
    USAL_VOWEL_PRACTICE_LIST,
    USAL_VOWEL_RULES,
    USAL_VS_IPA_DIFFS,
} from "./data/usal-phonetics";
import {
    MINIMAL_PAIRS_BANK,
    TRANSCRIPTION_BANK,
    TRANSCRIPTION_MODE_STATUS,
    evaluateMinimalPairContrast,
    evaluateUSALTranscription,
    normalizeUSALInput,
} from "./ipa-transcription";

test("USAL reference dataset preserves complete structure and unique IDs", () => {
    assert.equal(USAL_VOWEL_RULES.length, 5);
    assert.equal(USAL_VOWEL_PRACTICE_LIST.length, 18);
    assert.equal(USAL_VOWEL_COMBINATIONS.length, 6);
    assert.equal(USAL_COMPLEMENTARY_RULES.length, 5);
    assert.equal(USAL_ATONAL_WORDS.length, 6);
    assert.equal(USAL_GUIDE_STEPS.length, 6);
    assert.ok(USAL_CONSONANT_SERIES.length >= 35);
    assert.ok(USAL_GRAPHEME_RULES.length >= 40);
    assert.ok(USAL_VS_IPA_DIFFS.length >= 12);
    assert.ok(USAL_TRANSCRIPTION_CRITERIA.length >= 4);

    const seriesSet = new Set(USAL_CONSONANT_SERIES.map((c) => c.series));
    assert.deepEqual(
        [...seriesSet].sort(),
        ["africada", "aproximante", "fricativa", "lateral", "nasal", "oclusiva", "vibrante"]
    );

    const unique = (ids: string[]) => assert.equal(new Set(ids).size, ids.length);
    unique(USAL_CONSONANT_SERIES.map((x) => x.id));
    unique(USAL_GRAPHEME_RULES.map((x) => x.id));
    unique(USAL_VS_IPA_DIFFS.map((x) => x.id));
    unique(USAL_TRANSCRIPTION_CRITERIA.map((x) => x.id));
    unique(TRANSCRIPTION_BANK.map((x) => x.id));
    unique(MINIMAL_PAIRS_BANK.map((x) => x.id));
});

test("USAL dataset and transcription bank contain no PDF or survey protocol artifacts", () => {
    const serialized = JSON.stringify({
        USAL_VOWEL_RULES,
        USAL_VOWEL_COMBINATIONS,
        USAL_CONSONANT_SERIES,
        USAL_GRAPHEME_RULES,
        USAL_VS_IPA_DIFFS,
        USAL_TRANSCRIPTION_CRITERIA,
        USAL_COMPLEMENTARY_RULES,
        USAL_ATONAL_WORDS,
        USAL_GUIDE_STEPS,
        TRANSCRIPTION_BANK,
        MINIMAL_PAIRS_BANK,
    });
    assert.equal(/\bPDFs?\b/i.test(serialized), false, "Found PDF reference in USAL data");
    assert.equal(/\bIFFE\b/i.test(serialized), false, "Found IFFE reference in USAL data");
    assert.equal(/encuesta/i.test(serialized), false, "Found survey protocol reference in USAL data");
    assert.equal(/tachad[oa] en rojo|nota azul|resaltado amarillo|manuscrit/i.test(serialized), false, "Found scan artifact note");
});

test("USAL transcription evaluator handles accents, brackets, single-story g, and accepted variants", () => {
    assert.equal(TRANSCRIPTION_MODE_STATUS, "ready");

    // Vowel practice word with nasalization
    const enseres = TRANSCRIPTION_BANK.find((e) => e.orthography === "enseres")!;
    assert.ok(enseres);
    const okEnseres = evaluateUSALTranscription(enseres, "[ẽnséɾes]", "narrow");
    assert.equal(okEnseres.exactMatch, true);
    assert.equal(okEnseres.usedAlternative, false);

    // Alternative acceptance (Egipto -pt- variants)
    const egipto = TRANSCRIPTION_BANK.find((e) => e.orthography === "Egipto")!;
    assert.ok(egipto);
    const altEgipto = evaluateUSALTranscription(egipto, "ɛxíβto", "narrow");
    assert.equal(altEgipto.exactMatch, true);
    assert.equal(altEgipto.usedAlternative, true);

    // Enlace dash normalization (hyphen vs em-dash) and g vs ɡ
    const ponerAgua = TRANSCRIPTION_BANK.find((e) => e.orthography === "poner agua")!;
    assert.ok(ponerAgua);
    const okPoner = evaluateUSALTranscription(ponerAgua, "ponéɾ - áɣwa", "narrow");
    assert.equal(okPoner.exactMatch, true);
    assert.equal(normalizeUSALInput("[ɡáto]"), normalizeUSALInput("gáto"));

    // Allophonic mismatch produces diff tokens
    const enemigo = TRANSCRIPTION_BANK.find((e) => e.orthography === "enemigo")!;
    const badEnemigo = evaluateUSALTranscription(enemigo, "ẽnemíɣo", "narrow");
    assert.equal(badEnemigo.exactMatch, false);
    assert.ok(badEnemigo.tokens.some((t) => t.status === "mismatch"));

    // Minimal pairs contrast order-independent
    const mp = MINIMAL_PAIRS_BANK.find((p) => p.id === "mp_dj_j")!;
    assert.equal(evaluateMinimalPairContrast(mp, ["j", "d͡ʒ"]), true);
    assert.equal(evaluateMinimalPairContrast(mp, ["b", "β"]), false);
});
