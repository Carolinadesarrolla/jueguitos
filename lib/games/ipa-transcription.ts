import type { GameLanguage } from "@/components/LanguageProvider";
import { splitGraphemeClusters } from "./ipa-keyboard";

export type TranscriptionLanguage = GameLanguage | "fr";
export type TranscriptionMode = "broad" | "narrow";

/**
 * Schema for word transcription entries.
 * Populate this bank when enabling the full Transcription mode.
 */
export interface TranscriptionEntry {
    id: string;
    language: TranscriptionLanguage;
    orthography: string;
    gloss?: Partial<Record<GameLanguage, string>>;
    broad: string; // phonological transcription without slashes, e.g. "ˈpeɾo"
    narrow?: string; // phonetic transcription without brackets, e.g. "ˈpe.ɾo"
    focusIds: string[]; // IPAItem IDs highlighted by this word
}

/**
 * Schema for contrastive minimal pair entries.
 * Populate this bank when enabling the full Minimal Pairs mode.
 */
export interface MinimalPairEntry {
    id: string;
    language: TranscriptionLanguage;
    wordA: string;
    ipaA: string;
    wordB: string;
    ipaB: string;
    contrastItemIds: [string, string]; // The two contrasting IPAItem IDs
    featureNote?: Partial<Record<GameLanguage, string>>;
}

export interface TranscriptionDiffToken {
    expected?: string;
    actual?: string;
    status: "match" | "mismatch" | "missing" | "extra";
}

export interface TranscriptionEvaluation {
    exactMatch: boolean;
    normalizedExpected: string;
    normalizedActual: string;
    accuracy: number;
    tokens: TranscriptionDiffToken[];
}

/** Curated registry left intentionally empty while the mode is marked "En breve". */
export const TRANSCRIPTION_BANK: TranscriptionEntry[] = [];
export const MINIMAL_PAIRS_BANK: MinimalPairEntry[] = [];

export const TRANSCRIPTION_MODE_STATUS = "coming_soon" as const;

/** Normalizes IPA input by stripping enclosing slashes/brackets, whitespace, and unifying NFC ordering. */
export function normalizeIPAInput(input: string, mode: TranscriptionMode = "broad"): string {
    let out = input
        .trim()
        .replace(/^[/[\]]+|[/[\]]+$/g, "")
        .replace(/\s+/g, "")
        .normalize("NFD")
        // Normalize common ASCII lookalikes for IPA typing convenience
        .replace(/:/g, "ː")
        .replace(/'/g, "ˈ")
        .replace(/,/g, "ˌ");

    if (mode === "broad") {
        // Optional syllable breaks are ignored in broad comparison
        out = out.replace(/\./g, "");
    }
    return out;
}

/** Evaluates a learner's IPA transcription symbol-by-symbol against the expected target. */
export function evaluateTranscription(
    expectedRaw: string,
    actualRaw: string,
    mode: TranscriptionMode = "broad"
): TranscriptionEvaluation {
    const normalizedExpected = normalizeIPAInput(expectedRaw, mode);
    const normalizedActual = normalizeIPAInput(actualRaw, mode);
    const expClusters = splitGraphemeClusters(normalizedExpected);
    const actClusters = splitGraphemeClusters(normalizedActual);

    const maxLen = Math.max(expClusters.length, actClusters.length);
    const tokens: TranscriptionDiffToken[] = [];
    let matches = 0;

    for (let i = 0; i < maxLen; i++) {
        const expected = expClusters[i];
        const actual = actClusters[i];
        if (expected !== undefined && actual !== undefined) {
            if (expected === actual) {
                tokens.push({ expected, actual, status: "match" });
                matches += 1;
            } else {
                tokens.push({ expected, actual, status: "mismatch" });
            }
        } else if (expected !== undefined) {
            tokens.push({ expected, status: "missing" });
        } else if (actual !== undefined) {
            tokens.push({ actual, status: "extra" });
        }
    }

    const accuracy = maxLen > 0 ? Math.round((matches / maxLen) * 100) : 100;
    return {
        exactMatch: normalizedExpected === normalizedActual,
        normalizedExpected,
        normalizedActual,
        accuracy,
        tokens,
    };
}

/** Checks whether a learner picked the expected contrasting symbol pair. */
export function evaluateMinimalPairContrast(
    entry: MinimalPairEntry,
    selectedPair: [string, string]
): boolean {
    const exp = new Set(entry.contrastItemIds);
    return selectedPair.length === 2 && exp.has(selectedPair[0]) && exp.has(selectedPair[1]);
}
