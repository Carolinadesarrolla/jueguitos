export type WrapperMode = "none" | "brackets" | "slashes";

/** Splits a Unicode string into approximate grapheme clusters (keeps base + combining marks together). */
export function splitGraphemeClusters(input: string): string[] {
    if (!input) return [];
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
        const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
        return Array.from(seg.segment(input), (part) => part.segment);
    }
    // Fallback combining-mark aware split
    const clusters: string[] = [];
    for (const ch of Array.from(input)) {
        if (/^[\u0300-\u036f\u02b0-\u02ff\u035c\u0361]$/u.test(ch) && clusters.length > 0) {
            clusters[clusters.length - 1] += ch;
        } else {
            clusters.push(ch);
        }
    }
    return clusters;
}

/** Appends a segment, superscript modifier, or combining diacritic cleanly. */
export function appendIPAToken(current: string, token: string): string {
    if (!token) return current;
    return `${current}${token}`;
}

/** Applies a diacritic mark to the last character/cluster (or inserts a standalone spacing form if empty). */
export function applyMarkToLastCluster(current: string, mark: string): string {
    if (!mark) return current;
    if (!current) return `\u00A0${mark}`;
    // Avoid duplicating the exact same trailing combining mark
    if (current.endsWith(mark)) return current;
    return `${current}${mark}`;
}

/** Removes the last grapheme cluster cleanly (base + its stacked diacritics). */
export function removeLastCluster(current: string): string {
    const clusters = splitGraphemeClusters(current);
    clusters.pop();
    return clusters.join("");
}

export function wrapTranscription(text: string, wrapper: WrapperMode): string {
    const trimmed = text;
    if (wrapper === "brackets") return `[${trimmed}]`;
    if (wrapper === "slashes") return `/${trimmed}/`;
    return trimmed;
}
