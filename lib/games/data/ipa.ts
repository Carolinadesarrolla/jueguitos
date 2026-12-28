export type IPACategory =
    | "pulmonic"
    | "non_pulmonic"
    | "other"
    | "vowel"
    | "diacritic"
    | "suprasegmental"
    | "tone";

export type IPAPlace =
    | "bilabial"
    | "labiodental"
    | "dental"
    | "alveolar"
    | "postalveolar"
    | "retroflex"
    | "palatal"
    | "velar"
    | "uvular"
    | "pharyngeal"
    | "glottal";

export type IPAManner =
    | "plosive"
    | "nasal"
    | "trill"
    | "tap"
    | "fricative"
    | "lateral_fricative"
    | "approximant"
    | "lateral_approximant";

export type IPAVoicing = "voiceless" | "voiced";

export type IPANonPulmonicClass = "click" | "implosive" | "ejective";

export type IPAHeight =
    | "close"
    | "near_close"
    | "close_mid"
    | "mid"
    | "open_mid"
    | "near_open"
    | "open";

export type IPABackness =
    | "front"
    | "near_front"
    | "central"
    | "near_back"
    | "back";

export type IPARounding = "unrounded" | "rounded";

export type IPAToneGroup = "level" | "contour";

export type IPADiacriticGroup =
    | "phonation"
    | "articulation"
    | "coarticulation"
    | "syllabicity"
    | "release";

export interface IPAPulmonicConsonant {
    id: string;
    category: "pulmonic";
    symbol: string;
    codePoints: string;
    place: IPAPlace;
    manner: IPAManner;
    voicing: IPAVoicing;
    /** When true, the PDF chart has no vertical divider separating Dental / Alveolar / Postalveolar */
    coronalSpan?: boolean;
}

export interface IPANonPulmonicConsonant {
    id: string;
    category: "non_pulmonic";
    symbol: string;
    codePoints: string;
    subtype: IPANonPulmonicClass;
    placeKey:
        | "bilabial"
        | "dental"
        | "post_alveolar"
        | "dental_alveolar"
        | "palatoalveolar"
        | "alveolar_lateral"
        | "palatal"
        | "velar"
        | "uvular"
        | "alveolar_fricative";
    voicing: IPAVoicing;
}

export interface IPAOtherSymbol {
    id: string;
    category: "other";
    symbol: string;
    codePoints: string;
    labelKey: string;
    voicing: IPAVoicing;
    placeGroup: "labiovelar" | "labiopalatal" | "epiglottal" | "alveolopalatal" | "alveolar" | "simultaneous";
    mannerGroup: "fricative" | "approximant" | "plosive" | "lateral_flap";
}

export interface IPAVowel {
    id: string;
    category: "vowel";
    symbol: string;
    codePoints: string;
    height: IPAHeight;
    backness: IPABackness;
    rounding: IPARounding;
    /** Exact SVG coordinates inside a 520 x 340 trapezoid canvas */
    x: number;
    y: number;
    /** Horizontal side of a pair when unrounded/rounded share a dot */
    pairSide?: "left" | "right" | "single";
}

export interface IPADiacritic {
    id: string;
    category: "diacritic";
    /** Standalone display string (raw combining mark when usesPlaceholder is true, rendered via SVG placeholder) */
    display: string;
    /** Raw Unicode character(s) to append to a base symbol */
    mark: string;
    codePoints: string;
    labelKey: string;
    example: string;
    group: IPADiacriticGroup;
    /** Base symbol for interactive "Aplicar" builder exercises */
    builderBase: string;
    /** Exact expected combined output (using NFC/exact chart glyph where appropriate) */
    builderResult: string;
    /** Optional alternative valid output (e.g. a + ˞ vs ɚ) */
    noteKey?: string;
    /** True when the diacritic is placed above instead of below on tall descenders (e.g. ŋ̊) */
    aboveNote?: boolean;
    /** True when this combining mark requires a vector placeholder circle instead of U+25CC */
    usesPlaceholder?: boolean;
}

export interface IPASuprasegmental {
    id: string;
    category: "suprasegmental";
    display: string;
    mark: string;
    codePoints: string;
    labelKey: string;
    example: string;
    /** True when this combining mark requires a vector placeholder circle instead of U+25CC */
    usesPlaceholder?: boolean;
}

export interface IPATone {
    id: string;
    category: "tone";
    toneGroup: IPAToneGroup;
    /** Combining/diacritic example (e.g. e̋) or arrow/bar */
    display: string;
    /** Tone letter / Chao bar form if present on the chart (e.g. ˥) */
    bar?: string;
    mark: string;
    codePoints: string;
    labelKey: string;
    /** Normalized SVG polyline points [x,y] in 0..24 viewBox for textbook-crisp pitch icon */
    contourSvg: string;
    contourKind: "bar" | "step_down" | "step_up" | "rise_global" | "fall_global";
}

export type IPAItem =
    | IPAPulmonicConsonant
    | IPANonPulmonicConsonant
    | IPAOtherSymbol
    | IPAVowel
    | IPADiacritic
    | IPASuprasegmental
    | IPATone;

export const IPA_PLACES: IPAPlace[] = [
    "bilabial",
    "labiodental",
    "dental",
    "alveolar",
    "postalveolar",
    "retroflex",
    "palatal",
    "velar",
    "uvular",
    "pharyngeal",
    "glottal",
];

export const IPA_MANNERS: IPAManner[] = [
    "plosive",
    "nasal",
    "trill",
    "tap",
    "fricative",
    "lateral_fricative",
    "approximant",
    "lateral_approximant",
];

export const IPA_HEIGHTS: IPAHeight[] = [
    "close",
    "near_close",
    "close_mid",
    "mid",
    "open_mid",
    "near_open",
    "open",
];

export const IPA_BACKNESS: IPABackness[] = [
    "front",
    "near_front",
    "central",
    "near_back",
    "back",
];

/** Exact impossible cells (shaded gray in the 2020 Spanish IPA PDF).
 * Key format: `${manner}:${place}` or `${manner}:${place}:${voicing}` for half-shaded cells.
 */
export const IPA_SHADED_CELLS: Record<string, "full" | "voiced_only"> = {
    // Oclusiva
    "plosive:pharyngeal": "voiced_only",
    "plosive:glottal": "voiced_only",
    // Nasal
    "nasal:pharyngeal": "full",
    "nasal:glottal": "full",
    // Vibrante múltiple
    "trill:palatal": "full",
    "trill:velar": "full",
    "trill:pharyngeal": "full",
    "trill:glottal": "full",
    // Vibrante simple
    "tap:velar": "full",
    "tap:uvular": "full",
    "tap:pharyngeal": "full",
    "tap:glottal": "full",
    // Fricativa lateral
    "lateral_fricative:bilabial": "full",
    "lateral_fricative:labiodental": "full",
    "lateral_fricative:pharyngeal": "full",
    "lateral_fricative:glottal": "full",
    // Aproximante
    "approximant:pharyngeal": "full",
    "approximant:glottal": "full",
    // Aproximante lateral
    "lateral_approximant:bilabial": "full",
    "lateral_approximant:labiodental": "full",
    "lateral_approximant:pharyngeal": "full",
    "lateral_approximant:glottal": "full",
};

/** Manners where Dental / Alveolar / Postalveolar share a single merged cell in the 2020 PDF */
export const CORONAL_MERGED_MANNERS: IPAManner[] = [
    "plosive",
    "nasal",
    "trill",
    "tap",
    "lateral_fricative",
    "approximant",
    "lateral_approximant",
];

// Helper to compute exact code points string like "U+0283" or "U+0074 U+0361 U+0073"
function cp(str: string): string {
    return Array.from(str)
        .map((ch) => `U+${(ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`)
        .join(" ");
}

/** 1. CONSONANTES (PULMONARES) — Exact 59 symbols from the 2020 IPA PDF */
export const PULMONIC_CONSONANTS: IPAPulmonicConsonant[] = [
    // Oclusiva (13)
    { id: "p_p", category: "pulmonic", symbol: "p", codePoints: cp("p"), place: "bilabial", manner: "plosive", voicing: "voiceless" },
    { id: "p_b", category: "pulmonic", symbol: "b", codePoints: cp("b"), place: "bilabial", manner: "plosive", voicing: "voiced" },
    { id: "p_t", category: "pulmonic", symbol: "t", codePoints: cp("t"), place: "alveolar", manner: "plosive", voicing: "voiceless", coronalSpan: true },
    { id: "p_d", category: "pulmonic", symbol: "d", codePoints: cp("d"), place: "alveolar", manner: "plosive", voicing: "voiced", coronalSpan: true },
    { id: "p_ʈ", category: "pulmonic", symbol: "ʈ", codePoints: cp("ʈ"), place: "retroflex", manner: "plosive", voicing: "voiceless" },
    { id: "p_ɖ", category: "pulmonic", symbol: "ɖ", codePoints: cp("ɖ"), place: "retroflex", manner: "plosive", voicing: "voiced" },
    { id: "p_c", category: "pulmonic", symbol: "c", codePoints: cp("c"), place: "palatal", manner: "plosive", voicing: "voiceless" },
    { id: "p_ɟ", category: "pulmonic", symbol: "ɟ", codePoints: cp("ɟ"), place: "palatal", manner: "plosive", voicing: "voiced" },
    { id: "p_k", category: "pulmonic", symbol: "k", codePoints: cp("k"), place: "velar", manner: "plosive", voicing: "voiceless" },
    { id: "p_ɡ", category: "pulmonic", symbol: "ɡ", codePoints: cp("ɡ"), place: "velar", manner: "plosive", voicing: "voiced" },
    { id: "p_q", category: "pulmonic", symbol: "q", codePoints: cp("q"), place: "uvular", manner: "plosive", voicing: "voiceless" },
    { id: "p_ɢ", category: "pulmonic", symbol: "ɢ", codePoints: cp("ɢ"), place: "uvular", manner: "plosive", voicing: "voiced" },
    { id: "p_ʔ", category: "pulmonic", symbol: "ʔ", codePoints: cp("ʔ"), place: "glottal", manner: "plosive", voicing: "voiceless" },

    // Nasal (7)
    { id: "p_m", category: "pulmonic", symbol: "m", codePoints: cp("m"), place: "bilabial", manner: "nasal", voicing: "voiced" },
    { id: "p_ɱ", category: "pulmonic", symbol: "ɱ", codePoints: cp("ɱ"), place: "labiodental", manner: "nasal", voicing: "voiced" },
    { id: "p_n", category: "pulmonic", symbol: "n", codePoints: cp("n"), place: "alveolar", manner: "nasal", voicing: "voiced", coronalSpan: true },
    { id: "p_ɳ", category: "pulmonic", symbol: "ɳ", codePoints: cp("ɳ"), place: "retroflex", manner: "nasal", voicing: "voiced" },
    { id: "p_ɲ", category: "pulmonic", symbol: "ɲ", codePoints: cp("ɲ"), place: "palatal", manner: "nasal", voicing: "voiced" },
    { id: "p_ŋ", category: "pulmonic", symbol: "ŋ", codePoints: cp("ŋ"), place: "velar", manner: "nasal", voicing: "voiced" },
    { id: "p_ɴ", category: "pulmonic", symbol: "ɴ", codePoints: cp("ɴ"), place: "uvular", manner: "nasal", voicing: "voiced" },

    // Vibrante múltiple (3)
    { id: "p_ʙ", category: "pulmonic", symbol: "ʙ", codePoints: cp("ʙ"), place: "bilabial", manner: "trill", voicing: "voiced" },
    { id: "p_r", category: "pulmonic", symbol: "r", codePoints: cp("r"), place: "alveolar", manner: "trill", voicing: "voiced", coronalSpan: true },
    { id: "p_ʀ", category: "pulmonic", symbol: "ʀ", codePoints: cp("ʀ"), place: "uvular", manner: "trill", voicing: "voiced" },

    // Vibrante simple (3)
    { id: "p_ⱱ", category: "pulmonic", symbol: "ⱱ", codePoints: cp("ⱱ"), place: "labiodental", manner: "tap", voicing: "voiced" },
    { id: "p_ɾ", category: "pulmonic", symbol: "ɾ", codePoints: cp("ɾ"), place: "alveolar", manner: "tap", voicing: "voiced", coronalSpan: true },
    { id: "p_ɽ", category: "pulmonic", symbol: "ɽ", codePoints: cp("ɽ"), place: "retroflex", manner: "tap", voicing: "voiced" },

    // Fricativa (22)
    { id: "p_ɸ", category: "pulmonic", symbol: "ɸ", codePoints: cp("ɸ"), place: "bilabial", manner: "fricative", voicing: "voiceless" },
    { id: "p_β", category: "pulmonic", symbol: "β", codePoints: cp("β"), place: "bilabial", manner: "fricative", voicing: "voiced" },
    { id: "p_f", category: "pulmonic", symbol: "f", codePoints: cp("f"), place: "labiodental", manner: "fricative", voicing: "voiceless" },
    { id: "p_v", category: "pulmonic", symbol: "v", codePoints: cp("v"), place: "labiodental", manner: "fricative", voicing: "voiced" },
    { id: "p_θ", category: "pulmonic", symbol: "θ", codePoints: cp("θ"), place: "dental", manner: "fricative", voicing: "voiceless" },
    { id: "p_ð", category: "pulmonic", symbol: "ð", codePoints: cp("ð"), place: "dental", manner: "fricative", voicing: "voiced" },
    { id: "p_s", category: "pulmonic", symbol: "s", codePoints: cp("s"), place: "alveolar", manner: "fricative", voicing: "voiceless" },
    { id: "p_z", category: "pulmonic", symbol: "z", codePoints: cp("z"), place: "alveolar", manner: "fricative", voicing: "voiced" },
    { id: "p_ʃ", category: "pulmonic", symbol: "ʃ", codePoints: cp("ʃ"), place: "postalveolar", manner: "fricative", voicing: "voiceless" },
    { id: "p_ʒ", category: "pulmonic", symbol: "ʒ", codePoints: cp("ʒ"), place: "postalveolar", manner: "fricative", voicing: "voiced" },
    { id: "p_ʂ", category: "pulmonic", symbol: "ʂ", codePoints: cp("ʂ"), place: "retroflex", manner: "fricative", voicing: "voiceless" },
    { id: "p_ʐ", category: "pulmonic", symbol: "ʐ", codePoints: cp("ʐ"), place: "retroflex", manner: "fricative", voicing: "voiced" },
    { id: "p_ç", category: "pulmonic", symbol: "ç", codePoints: cp("ç"), place: "palatal", manner: "fricative", voicing: "voiceless" },
    { id: "p_ʝ", category: "pulmonic", symbol: "ʝ", codePoints: cp("ʝ"), place: "palatal", manner: "fricative", voicing: "voiced" },
    { id: "p_x", category: "pulmonic", symbol: "x", codePoints: cp("x"), place: "velar", manner: "fricative", voicing: "voiceless" },
    { id: "p_ɣ", category: "pulmonic", symbol: "ɣ", codePoints: cp("ɣ"), place: "velar", manner: "fricative", voicing: "voiced" },
    { id: "p_χ", category: "pulmonic", symbol: "χ", codePoints: cp("χ"), place: "uvular", manner: "fricative", voicing: "voiceless" },
    { id: "p_ʁ", category: "pulmonic", symbol: "ʁ", codePoints: cp("ʁ"), place: "uvular", manner: "fricative", voicing: "voiced" },
    { id: "p_ħ", category: "pulmonic", symbol: "ħ", codePoints: cp("ħ"), place: "pharyngeal", manner: "fricative", voicing: "voiceless" },
    { id: "p_ʕ", category: "pulmonic", symbol: "ʕ", codePoints: cp("ʕ"), place: "pharyngeal", manner: "fricative", voicing: "voiced" },
    { id: "p_h", category: "pulmonic", symbol: "h", codePoints: cp("h"), place: "glottal", manner: "fricative", voicing: "voiceless" },
    { id: "p_ɦ", category: "pulmonic", symbol: "ɦ", codePoints: cp("ɦ"), place: "glottal", manner: "fricative", voicing: "voiced" },

    // Fricativa lateral (2)
    { id: "p_ɬ", category: "pulmonic", symbol: "ɬ", codePoints: cp("ɬ"), place: "alveolar", manner: "lateral_fricative", voicing: "voiceless", coronalSpan: true },
    { id: "p_ɮ", category: "pulmonic", symbol: "ɮ", codePoints: cp("ɮ"), place: "alveolar", manner: "lateral_fricative", voicing: "voiced", coronalSpan: true },

    // Aproximante (5)
    { id: "p_ʋ", category: "pulmonic", symbol: "ʋ", codePoints: cp("ʋ"), place: "labiodental", manner: "approximant", voicing: "voiced" },
    { id: "p_ɹ", category: "pulmonic", symbol: "ɹ", codePoints: cp("ɹ"), place: "alveolar", manner: "approximant", voicing: "voiced", coronalSpan: true },
    { id: "p_ɻ", category: "pulmonic", symbol: "ɻ", codePoints: cp("ɻ"), place: "retroflex", manner: "approximant", voicing: "voiced" },
    { id: "p_j", category: "pulmonic", symbol: "j", codePoints: cp("j"), place: "palatal", manner: "approximant", voicing: "voiced" },
    { id: "p_ɰ", category: "pulmonic", symbol: "ɰ", codePoints: cp("ɰ"), place: "velar", manner: "approximant", voicing: "voiced" },

    // Aproximante lateral (4)
    { id: "p_l", category: "pulmonic", symbol: "l", codePoints: cp("l"), place: "alveolar", manner: "lateral_approximant", voicing: "voiced", coronalSpan: true },
    { id: "p_ɭ", category: "pulmonic", symbol: "ɭ", codePoints: cp("ɭ"), place: "retroflex", manner: "lateral_approximant", voicing: "voiced" },
    { id: "p_ʎ", category: "pulmonic", symbol: "ʎ", codePoints: cp("ʎ"), place: "palatal", manner: "lateral_approximant", voicing: "voiced" },
    { id: "p_ʟ", category: "pulmonic", symbol: "ʟ", codePoints: cp("ʟ"), place: "velar", manner: "lateral_approximant", voicing: "voiced" },
];

/** 2. CONSONANTES (NO PULMONARES) — Exact 14 entries from the 2020 IPA PDF (+ ʼ marker) */
export const NON_PULMONIC_CONSONANTS: IPANonPulmonicConsonant[] = [
    // Clics (5)
    { id: "np_ʘ", category: "non_pulmonic", symbol: "ʘ", codePoints: cp("ʘ"), subtype: "click", placeKey: "bilabial", voicing: "voiceless" },
    { id: "np_ǀ", category: "non_pulmonic", symbol: "ǀ", codePoints: cp("ǀ"), subtype: "click", placeKey: "dental", voicing: "voiceless" },
    { id: "np_ǃ", category: "non_pulmonic", symbol: "ǃ", codePoints: cp("ǃ"), subtype: "click", placeKey: "post_alveolar", voicing: "voiceless" },
    { id: "np_ǂ", category: "non_pulmonic", symbol: "ǂ", codePoints: cp("ǂ"), subtype: "click", placeKey: "palatoalveolar", voicing: "voiceless" },
    { id: "np_ǁ", category: "non_pulmonic", symbol: "ǁ", codePoints: cp("ǁ"), subtype: "click", placeKey: "alveolar_lateral", voicing: "voiceless" },

    // Implosivas sonoras (5)
    { id: "np_ɓ", category: "non_pulmonic", symbol: "ɓ", codePoints: cp("ɓ"), subtype: "implosive", placeKey: "bilabial", voicing: "voiced" },
    { id: "np_ɗ", category: "non_pulmonic", symbol: "ɗ", codePoints: cp("ɗ"), subtype: "implosive", placeKey: "dental_alveolar", voicing: "voiced" },
    { id: "np_ʄ", category: "non_pulmonic", symbol: "ʄ", codePoints: cp("ʄ"), subtype: "implosive", placeKey: "palatal", voicing: "voiced" },
    { id: "np_ɠ", category: "non_pulmonic", symbol: "ɠ", codePoints: cp("ɠ"), subtype: "implosive", placeKey: "velar", voicing: "voiced" },
    { id: "np_ʛ", category: "non_pulmonic", symbol: "ʛ", codePoints: cp("ʛ"), subtype: "implosive", placeKey: "uvular", voicing: "voiced" },

    // Eyectivas — 4 examples in the 2020 PDF
    { id: "np_pʼ", category: "non_pulmonic", symbol: "pʼ", codePoints: cp("pʼ"), subtype: "ejective", placeKey: "bilabial", voicing: "voiceless" },
    { id: "np_tʼ", category: "non_pulmonic", symbol: "tʼ", codePoints: cp("tʼ"), subtype: "ejective", placeKey: "dental_alveolar", voicing: "voiceless" },
    { id: "np_kʼ", category: "non_pulmonic", symbol: "kʼ", codePoints: cp("kʼ"), subtype: "ejective", placeKey: "velar", voicing: "voiceless" },
    { id: "np_sʼ", category: "non_pulmonic", symbol: "sʼ", codePoints: cp("sʼ"), subtype: "ejective", placeKey: "alveolar_fricative", voicing: "voiceless" },
];

export const EJECTIVE_MARK_EXAMPLE = "ʼ";

/** 3. OTROS SÍMBOLOS — Exact 10 symbols from the 2020 IPA PDF (+ ligature examples ts, kp) */
export const OTHER_SYMBOLS: IPAOtherSymbol[] = [
    { id: "o_ʍ", category: "other", symbol: "ʍ", codePoints: cp("ʍ"), labelKey: "other_ʍ", voicing: "voiceless", placeGroup: "labiovelar", mannerGroup: "fricative" },
    { id: "o_w", category: "other", symbol: "w", codePoints: cp("w"), labelKey: "other_w", voicing: "voiced", placeGroup: "labiovelar", mannerGroup: "approximant" },
    { id: "o_ɥ", category: "other", symbol: "ɥ", codePoints: cp("ɥ"), labelKey: "other_ɥ", voicing: "voiced", placeGroup: "labiopalatal", mannerGroup: "approximant" },
    { id: "o_ʜ", category: "other", symbol: "ʜ", codePoints: cp("ʜ"), labelKey: "other_ʜ", voicing: "voiceless", placeGroup: "epiglottal", mannerGroup: "fricative" },
    { id: "o_ʢ", category: "other", symbol: "ʢ", codePoints: cp("ʢ"), labelKey: "other_ʢ", voicing: "voiced", placeGroup: "epiglottal", mannerGroup: "fricative" },
    { id: "o_ʡ", category: "other", symbol: "ʡ", codePoints: cp("ʡ"), labelKey: "other_ʡ", voicing: "voiceless", placeGroup: "epiglottal", mannerGroup: "plosive" },
    { id: "o_ɕ", category: "other", symbol: "ɕ", codePoints: cp("ɕ"), labelKey: "other_ɕ", voicing: "voiceless", placeGroup: "alveolopalatal", mannerGroup: "fricative" },
    { id: "o_ʑ", category: "other", symbol: "ʑ", codePoints: cp("ʑ"), labelKey: "other_ʑ", voicing: "voiced", placeGroup: "alveolopalatal", mannerGroup: "fricative" },
    { id: "o_ɺ", category: "other", symbol: "ɺ", codePoints: cp("ɺ"), labelKey: "other_ɺ", voicing: "voiced", placeGroup: "alveolar", mannerGroup: "lateral_flap" },
    { id: "o_ɧ", category: "other", symbol: "ɧ", codePoints: cp("ɧ"), labelKey: "other_ɧ", voicing: "voiceless", placeGroup: "simultaneous", mannerGroup: "fricative" },
];

export const AFFRICATE_LIGATURE_EXAMPLES = [
    { symbol: "t͡s", codePoints: cp("t͡s") },
    { symbol: "k͡p", codePoints: cp("k͡p") },
];

/** 4. VOCALES — Exact 28 symbols on the official 2020 IPA trapezoid
 * Trapezoid vertices (in 520 x 340 viewBox):
 *   Top-Left (close front):      (80, 44)
 *   Top-Right (close back):      (450, 44)
 *   Bottom-Left (open front):    (220, 296)
 *   Bottom-Right (open back):    (450, 296)
 * Horizontal rows: close=44, close_mid=128, open_mid=212, open=296 (spacing = 84)
 * Linear left edge x(y) = 80 + ((y - 44) / 252) * 140
 */
export const VOWELS: IPAVowel[] = [
    // Cerradas (y = 44)
    { id: "v_i", category: "vowel", symbol: "i", codePoints: cp("i"), height: "close", backness: "front", rounding: "unrounded", x: 80, y: 44, pairSide: "left" },
    { id: "v_y", category: "vowel", symbol: "y", codePoints: cp("y"), height: "close", backness: "front", rounding: "rounded", x: 80, y: 44, pairSide: "right" },
    { id: "v_ɨ", category: "vowel", symbol: "ɨ", codePoints: cp("ɨ"), height: "close", backness: "central", rounding: "unrounded", x: 265, y: 44, pairSide: "left" },
    { id: "v_ʉ", category: "vowel", symbol: "ʉ", codePoints: cp("ʉ"), height: "close", backness: "central", rounding: "rounded", x: 265, y: 44, pairSide: "right" },
    { id: "v_ɯ", category: "vowel", symbol: "ɯ", codePoints: cp("ɯ"), height: "close", backness: "back", rounding: "unrounded", x: 450, y: 44, pairSide: "left" },
    { id: "v_u", category: "vowel", symbol: "u", codePoints: cp("u"), height: "close", backness: "back", rounding: "rounded", x: 450, y: 44, pairSide: "right" },

    // Casi cerradas (y = 86)
    { id: "v_ɪ", category: "vowel", symbol: "ɪ", codePoints: cp("ɪ"), height: "near_close", backness: "near_front", rounding: "unrounded", x: 162, y: 86, pairSide: "left" },
    { id: "v_ʏ", category: "vowel", symbol: "ʏ", codePoints: cp("ʏ"), height: "near_close", backness: "near_front", rounding: "rounded", x: 162, y: 86, pairSide: "right" },
    { id: "v_ʊ", category: "vowel", symbol: "ʊ", codePoints: cp("ʊ"), height: "near_close", backness: "near_back", rounding: "rounded", x: 392, y: 86, pairSide: "single" },

    // Semicerradas (y = 128)
    { id: "v_e", category: "vowel", symbol: "e", codePoints: cp("e"), height: "close_mid", backness: "front", rounding: "unrounded", x: 127, y: 128, pairSide: "left" },
    { id: "v_ø", category: "vowel", symbol: "ø", codePoints: cp("ø"), height: "close_mid", backness: "front", rounding: "rounded", x: 127, y: 128, pairSide: "right" },
    { id: "v_ɘ", category: "vowel", symbol: "ɘ", codePoints: cp("ɘ"), height: "close_mid", backness: "central", rounding: "unrounded", x: 288, y: 128, pairSide: "left" },
    { id: "v_ɵ", category: "vowel", symbol: "ɵ", codePoints: cp("ɵ"), height: "close_mid", backness: "central", rounding: "rounded", x: 288, y: 128, pairSide: "right" },
    { id: "v_ɤ", category: "vowel", symbol: "ɤ", codePoints: cp("ɤ"), height: "close_mid", backness: "back", rounding: "unrounded", x: 450, y: 128, pairSide: "left" },
    { id: "v_o", category: "vowel", symbol: "o", codePoints: cp("o"), height: "close_mid", backness: "back", rounding: "rounded", x: 450, y: 128, pairSide: "right" },

    // Media (y = 170)
    { id: "v_ə", category: "vowel", symbol: "ə", codePoints: cp("ə"), height: "mid", backness: "central", rounding: "unrounded", x: 300, y: 170, pairSide: "single" },

    // Semiabiertas (y = 212)
    { id: "v_ɛ", category: "vowel", symbol: "ɛ", codePoints: cp("ɛ"), height: "open_mid", backness: "front", rounding: "unrounded", x: 173, y: 212, pairSide: "left" },
    { id: "v_œ", category: "vowel", symbol: "œ", codePoints: cp("œ"), height: "open_mid", backness: "front", rounding: "rounded", x: 173, y: 212, pairSide: "right" },
    { id: "v_ɜ", category: "vowel", symbol: "ɜ", codePoints: cp("ɜ"), height: "open_mid", backness: "central", rounding: "unrounded", x: 312, y: 212, pairSide: "left" },
    { id: "v_ɞ", category: "vowel", symbol: "ɞ", codePoints: cp("ɞ"), height: "open_mid", backness: "central", rounding: "rounded", x: 312, y: 212, pairSide: "right" },
    { id: "v_ʌ", category: "vowel", symbol: "ʌ", codePoints: cp("ʌ"), height: "open_mid", backness: "back", rounding: "unrounded", x: 450, y: 212, pairSide: "left" },
    { id: "v_ɔ", category: "vowel", symbol: "ɔ", codePoints: cp("ɔ"), height: "open_mid", backness: "back", rounding: "rounded", x: 450, y: 212, pairSide: "right" },

    // Casi abiertas (y = 254)
    { id: "v_æ", category: "vowel", symbol: "æ", codePoints: cp("æ"), height: "near_open", backness: "front", rounding: "unrounded", x: 197, y: 254, pairSide: "single" },
    { id: "v_ɐ", category: "vowel", symbol: "ɐ", codePoints: cp("ɐ"), height: "near_open", backness: "central", rounding: "unrounded", x: 324, y: 254, pairSide: "single" },

    // Abiertas (y = 296)
    { id: "v_a", category: "vowel", symbol: "a", codePoints: cp("a"), height: "open", backness: "front", rounding: "unrounded", x: 220, y: 296, pairSide: "left" },
    { id: "v_ɶ", category: "vowel", symbol: "ɶ", codePoints: cp("ɶ"), height: "open", backness: "front", rounding: "rounded", x: 220, y: 296, pairSide: "right" },
    { id: "v_ɑ", category: "vowel", symbol: "ɑ", codePoints: cp("ɑ"), height: "open", backness: "back", rounding: "unrounded", x: 450, y: 296, pairSide: "left" },
    { id: "v_ɒ", category: "vowel", symbol: "ɒ", codePoints: cp("ɒ"), height: "open", backness: "back", rounding: "rounded", x: 450, y: 296, pairSide: "right" },
];

/** 5. DIACRÍTICOS — Exact 31 diacritics from the 2020 Spanish IPA PDF */
export const DIACRITICS: IPADiacritic[] = [
    // Column 1 (12)
    { id: "d_voiceless", category: "diacritic", display: "\u0325", mark: "\u0325", codePoints: "U+0325", labelKey: "d_voiceless", example: "n̥ d̥", group: "phonation", builderBase: "n", builderResult: "n\u0325", aboveNote: true, usesPlaceholder: true },
    { id: "d_voiced", category: "diacritic", display: "\u032C", mark: "\u032C", codePoints: "U+032C", labelKey: "d_voiced", example: "s̬ t̬", group: "phonation", builderBase: "s", builderResult: "s\u032C", usesPlaceholder: true },
    { id: "d_aspirated", category: "diacritic", display: "ʰ", mark: "\u02B0", codePoints: "U+02B0", labelKey: "d_aspirated", example: "tʰ dʰ", group: "release", builderBase: "t", builderResult: "t\u02B0" },
    { id: "d_more_rounded", category: "diacritic", display: "\u0339", mark: "\u0339", codePoints: "U+0339", labelKey: "d_more_rounded", example: "ɔ̹", group: "articulation", builderBase: "ɔ", builderResult: "ɔ\u0339", usesPlaceholder: true },
    { id: "d_less_rounded", category: "diacritic", display: "\u031C", mark: "\u031C", codePoints: "U+031C", labelKey: "d_less_rounded", example: "ɔ̜", group: "articulation", builderBase: "ɔ", builderResult: "ɔ\u031C", usesPlaceholder: true },
    { id: "d_advanced", category: "diacritic", display: "\u031F", mark: "\u031F", codePoints: "U+031F", labelKey: "d_advanced", example: "u̟", group: "articulation", builderBase: "u", builderResult: "u\u031F", usesPlaceholder: true },
    { id: "d_retracted", category: "diacritic", display: "\u0320", mark: "\u0320", codePoints: "U+0320", labelKey: "d_retracted", example: "e̠", group: "articulation", builderBase: "e", builderResult: "e\u0320", usesPlaceholder: true },
    { id: "d_centralized", category: "diacritic", display: "\u0308", mark: "\u0308", codePoints: "U+0308", labelKey: "d_centralized", example: "ë", group: "articulation", builderBase: "e", builderResult: "e\u0308", usesPlaceholder: true },
    { id: "d_mid_centralized", category: "diacritic", display: "\u033D", mark: "\u033D", codePoints: "U+033D", labelKey: "d_mid_centralized", example: "e̽", group: "articulation", builderBase: "e", builderResult: "e\u033D", usesPlaceholder: true },
    { id: "d_syllabic", category: "diacritic", display: "\u0329", mark: "\u0329", codePoints: "U+0329", labelKey: "d_syllabic", example: "n̩", group: "syllabicity", builderBase: "n", builderResult: "n\u0329", usesPlaceholder: true },
    { id: "d_non_syllabic", category: "diacritic", display: "\u032F", mark: "\u032F", codePoints: "U+032F", labelKey: "d_non_syllabic", example: "e̯", group: "syllabicity", builderBase: "e", builderResult: "e\u032F", usesPlaceholder: true },
    { id: "d_rhoticity", category: "diacritic", display: "˞", mark: "\u02DE", codePoints: "U+02DE", labelKey: "d_rhoticity", example: "ɚ a˞", group: "articulation", builderBase: "a", builderResult: "a\u02DE" },

    // Column 2 (12)
    { id: "d_breathy", category: "diacritic", display: "\u0324", mark: "\u0324", codePoints: "U+0324", labelKey: "d_breathy", example: "b̤ a̤", group: "phonation", builderBase: "b", builderResult: "b\u0324", usesPlaceholder: true },
    { id: "d_creaky", category: "diacritic", display: "\u0330", mark: "\u0330", codePoints: "U+0330", labelKey: "d_creaky", example: "b̰ a̰", group: "phonation", builderBase: "b", builderResult: "b\u0330", usesPlaceholder: true },
    { id: "d_linguolabial", category: "diacritic", display: "\u033C", mark: "\u033C", codePoints: "U+033C", labelKey: "d_linguolabial", example: "t̼ d̼", group: "articulation", builderBase: "t", builderResult: "t\u033C", usesPlaceholder: true },
    { id: "d_labialized", category: "diacritic", display: "ʷ", mark: "\u02B7", codePoints: "U+02B7", labelKey: "d_labialized", example: "tʷ dʷ", group: "coarticulation", builderBase: "t", builderResult: "t\u02B7" },
    { id: "d_palatalized", category: "diacritic", display: "ʲ", mark: "\u02B2", codePoints: "U+02B2", labelKey: "d_palatalized", example: "tʲ dʲ", group: "coarticulation", builderBase: "t", builderResult: "t\u02B2" },
    { id: "d_velarized", category: "diacritic", display: "ˠ", mark: "\u02E0", codePoints: "U+02E0", labelKey: "d_velarized", example: "tˠ dˠ", group: "coarticulation", builderBase: "t", builderResult: "t\u02E0" },
    { id: "d_pharyngealized", category: "diacritic", display: "ˤ", mark: "\u02E4", codePoints: "U+02E4", labelKey: "d_pharyngealized", example: "tˤ dˤ", group: "coarticulation", builderBase: "t", builderResult: "t\u02E4" },
    { id: "d_velar_or_phar", category: "diacritic", display: "\u0334", mark: "\u0334", codePoints: "U+0334", labelKey: "d_velar_or_phar", example: "ɫ", group: "coarticulation", builderBase: "l", builderResult: "l\u0334", usesPlaceholder: true },
    { id: "d_raised", category: "diacritic", display: "\u031D", mark: "\u031D", codePoints: "U+031D", labelKey: "d_raised", example: "e̝ (ɹ̝)", group: "articulation", builderBase: "e", builderResult: "e\u031D", noteKey: "note_raised", usesPlaceholder: true },
    { id: "d_lowered", category: "diacritic", display: "\u031E", mark: "\u031E", codePoints: "U+031E", labelKey: "d_lowered", example: "e̞ (β̞)", group: "articulation", builderBase: "e", builderResult: "e\u031E", noteKey: "note_lowered", usesPlaceholder: true },
    { id: "d_atr", category: "diacritic", display: "\u0318", mark: "\u0318", codePoints: "U+0318", labelKey: "d_atr", example: "e̘", group: "articulation", builderBase: "e", builderResult: "e\u0318", usesPlaceholder: true },
    { id: "d_rtr", category: "diacritic", display: "\u0319", mark: "\u0319", codePoints: "U+0319", labelKey: "d_rtr", example: "e̙", group: "articulation", builderBase: "e", builderResult: "e\u0319", usesPlaceholder: true },

    // Column 3 (7)
    { id: "d_dental", category: "diacritic", display: "\u032A", mark: "\u032A", codePoints: "U+032A", labelKey: "d_dental", example: "t̪ d̪", group: "articulation", builderBase: "t", builderResult: "t\u032A", usesPlaceholder: true },
    { id: "d_apical", category: "diacritic", display: "\u033A", mark: "\u033A", codePoints: "U+033A", labelKey: "d_apical", example: "t̺ d̺", group: "articulation", builderBase: "t", builderResult: "t\u033A", usesPlaceholder: true },
    { id: "d_laminal", category: "diacritic", display: "\u033B", mark: "\u033B", codePoints: "U+033B", labelKey: "d_laminal", example: "t̻ d̻", group: "articulation", builderBase: "t", builderResult: "t\u033B", usesPlaceholder: true },
    { id: "d_nasalized", category: "diacritic", display: "\u0303", mark: "\u0303", codePoints: "U+0303", labelKey: "d_nasalized", example: "ẽ", group: "coarticulation", builderBase: "e", builderResult: "e\u0303", usesPlaceholder: true },
    { id: "d_nasal_release", category: "diacritic", display: "ⁿ", mark: "\u207F", codePoints: "U+207F", labelKey: "d_nasal_release", example: "dⁿ", group: "release", builderBase: "d", builderResult: "d\u207F" },
    { id: "d_lateral_release", category: "diacritic", display: "ˡ", mark: "\u02E1", codePoints: "U+02E1", labelKey: "d_lateral_release", example: "dˡ", group: "release", builderBase: "d", builderResult: "d\u02E1" },
    { id: "d_no_audible", category: "diacritic", display: "\u031A", mark: "\u031A", codePoints: "U+031A", labelKey: "d_no_audible", example: "d̚", group: "release", builderBase: "d", builderResult: "d\u031A", usesPlaceholder: true },
];

/** 6. SUPRASEGMENTALES — Exact 9 entries from the 2020 Spanish IPA PDF */
export const SUPRASEGMENTALS: IPASuprasegmental[] = [
    { id: "s_primary", category: "suprasegmental", display: "ˈ", mark: "\u02C8", codePoints: "U+02C8", labelKey: "s_primary", example: "ˌfoʊnəˈtɪʃən" },
    { id: "s_secondary", category: "suprasegmental", display: "ˌ", mark: "\u02CC", codePoints: "U+02CC", labelKey: "s_secondary", example: "ˌfoʊnəˈtɪʃən" },
    { id: "s_long", category: "suprasegmental", display: "ː", mark: "\u02D0", codePoints: "U+02D0", labelKey: "s_long", example: "eː" },
    { id: "s_half_long", category: "suprasegmental", display: "ˑ", mark: "\u02D1", codePoints: "U+02D1", labelKey: "s_half_long", example: "eˑ" },
    { id: "s_extra_short", category: "suprasegmental", display: "\u0306", mark: "\u0306", codePoints: "U+0306", labelKey: "s_extra_short", example: "ĕ", usesPlaceholder: true },
    { id: "s_minor_group", category: "suprasegmental", display: "|", mark: "|", codePoints: "U+007C", labelKey: "s_minor_group", example: "a | b" },
    { id: "s_major_group", category: "suprasegmental", display: "‖", mark: "\u2016", codePoints: "U+2016", labelKey: "s_major_group", example: "a ‖ b" },
    { id: "s_syllable", category: "suprasegmental", display: ".", mark: ".", codePoints: "U+002E", labelKey: "s_syllable", example: "ɹi.ækt" },
    { id: "s_linking", category: "suprasegmental", display: "‿", mark: "\u203F", codePoints: "U+203F", labelKey: "s_linking", example: "a‿e" },
];

/** 7. TONOS Y ACENTOS — Exact 14 entries (7 level + 7 contour) from the 2020 Spanish IPA PDF */
export const TONES: IPATone[] = [
    // Nivel (7)
    { id: "t_extra_high", category: "tone", toneGroup: "level", display: "e̋", bar: "˥", mark: "\u030B", codePoints: "U+030B / U+02E5", labelKey: "t_extra_high", contourSvg: "4,4 16,4", contourKind: "bar" },
    { id: "t_high", category: "tone", toneGroup: "level", display: "é", bar: "˦", mark: "\u0301", codePoints: "U+0301 / U+02E6", labelKey: "t_high", contourSvg: "4,8 16,8", contourKind: "bar" },
    { id: "t_mid", category: "tone", toneGroup: "level", display: "ē", bar: "˧", mark: "\u0304", codePoints: "U+0304 / U+02E7", labelKey: "t_mid", contourSvg: "4,12 16,12", contourKind: "bar" },
    { id: "t_low", category: "tone", toneGroup: "level", display: "è", bar: "˨", mark: "\u0300", codePoints: "U+0300 / U+02E8", labelKey: "t_low", contourSvg: "4,16 16,16", contourKind: "bar" },
    { id: "t_extra_low", category: "tone", toneGroup: "level", display: "ȅ", bar: "˩", mark: "\u030F", codePoints: "U+030F / U+02E9", labelKey: "t_extra_low", contourSvg: "4,20 16,20", contourKind: "bar" },
    { id: "t_downstep", category: "tone", toneGroup: "level", display: "ꜜ", mark: "\uA71C", codePoints: "U+A71C", labelKey: "t_downstep", contourSvg: "", contourKind: "step_down" },
    { id: "t_upstep", category: "tone", toneGroup: "level", display: "ꜛ", mark: "\uA71B", codePoints: "U+A71B", labelKey: "t_upstep", contourSvg: "", contourKind: "step_up" },

    // Contorno (7)
    { id: "t_rising", category: "tone", toneGroup: "contour", display: "ě", bar: "˩˥", mark: "\u030C", codePoints: "U+030C / U+02E9 U+02E5", labelKey: "t_rising", contourSvg: "4,19 16,5", contourKind: "bar" },
    { id: "t_falling", category: "tone", toneGroup: "contour", display: "ê", bar: "˥˩", mark: "\u0302", codePoints: "U+0302 / U+02E5 U+02E9", labelKey: "t_falling", contourSvg: "4,5 16,19", contourKind: "bar" },
    { id: "t_high_rising", category: "tone", toneGroup: "contour", display: "e᷄", bar: "˧˥", mark: "\u1DC4", codePoints: "U+1DC4 / U+02E7 U+02E5", labelKey: "t_high_rising", contourSvg: "4,12 16,4", contourKind: "bar" },
    { id: "t_low_rising", category: "tone", toneGroup: "contour", display: "e᷅", bar: "˩˧", mark: "\u1DC5", codePoints: "U+1DC5 / U+02E9 U+02E7", labelKey: "t_low_rising", contourSvg: "4,20 16,12", contourKind: "bar" },
    { id: "t_rising_falling", category: "tone", toneGroup: "contour", display: "e᷈", bar: "˧˦˧", mark: "\u1DC8", codePoints: "U+1DC8 / U+02E7 U+02E6 U+02E7", labelKey: "t_rising_falling", contourSvg: "4,12 10,6 16,12", contourKind: "bar" },
    { id: "t_global_rise", category: "tone", toneGroup: "contour", display: "↗", mark: "\u2197", codePoints: "U+2197", labelKey: "t_global_rise", contourSvg: "", contourKind: "rise_global" },
    { id: "t_global_fall", category: "tone", toneGroup: "contour", display: "↘", mark: "\u2198", codePoints: "U+2198", labelKey: "t_global_fall", contourSvg: "", contourKind: "fall_global" },
];

export const ALL_IPA_ITEMS: IPAItem[] = [
    ...PULMONIC_CONSONANTS,
    ...NON_PULMONIC_CONSONANTS,
    ...OTHER_SYMBOLS,
    ...VOWELS,
    ...DIACRITICS,
    ...SUPRASEGMENTALS,
    ...TONES,
];

export function getDisplaySymbol(item: IPAItem): string {
    if (item.category === "pulmonic" || item.category === "non_pulmonic" || item.category === "other" || item.category === "vowel") {
        return item.symbol;
    }
    return item.display;
}
