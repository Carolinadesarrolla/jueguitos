"use client";

import React from "react";
import { getDisplaySymbol, type IPAItem } from "@/lib/games/data/ipa";

export function usesPlaceholderSvg(item: IPAItem): boolean {
    return (
        (item.category === "diacritic" || item.category === "suprasegmental") &&
        Boolean(item.usesPlaceholder)
    );
}

/**
 * Vector geometry for all 24 standalone combining marks from the 2020 IPA chart
 * (23 diacritics + extra-short suprasegmental). Drawn in a 24x24 viewBox so they
 * never depend on OS/font rendering of U+25CC (dotted circle), which frequently
 * renders as tofu, double-dotted circles, or misaligned marks across devices.
 */
function renderCombiningMarkPath(id: string): React.ReactNode {
    switch (id) {
        // Above marks (circle center y=12, radius=4.3 -> top edge y=7.7)
        case "d_centralized":
            return (
                <>
                    <circle cx="9.6" cy="4.2" r="1.15" fill="currentColor" stroke="none" />
                    <circle cx="14.4" cy="4.2" r="1.15" fill="currentColor" stroke="none" />
                </>
            );
        case "d_mid_centralized":
            return <path d="M9.6,2.1 L14.4,6.3 M14.4,2.1 L9.6,6.3" />;
        case "d_nasalized":
            return (
                <path d="M7.6,4.7 C9.2,1.9 10.9,1.9 12,4.2 C13.1,6.5 14.8,6.5 16.4,3.7" />
            );
        case "s_extra_short":
            return <path d="M8.4,2.7 Q12,7.3 15.6,2.7" />;

        // Superimposed through center
        case "d_velar_or_phar":
            return (
                <path d="M5.2,12.6 C7.4,8.9 10.0,8.9 12,12.0 C14.0,15.1 16.6,15.1 18.8,11.4" />
            );

        // Top-right corner (circle shifted slightly left to cx=10.4)
        case "d_no_audible":
            return <path d="M15.4,6.2 H19.1 V10.9" />;

        // Below marks (circle bottom edge y=16.3, mark band y=[17.6, 22.4])
        case "d_voiceless":
            return <circle cx="12" cy="19.9" r="1.8" fill="none" />;
        case "d_voiced":
            return <polyline points="9.4,18.4 12,21.5 14.6,18.4" />;
        case "d_more_rounded":
            return <path d="M10.7,17.8 A2.2,2.2 0 0,1 10.7,22.2" />;
        case "d_less_rounded":
            return <path d="M13.3,17.8 A2.2,2.2 0 0,0 13.3,22.2" />;
        case "d_advanced":
            return <path d="M9.5,20.0 H14.5 M12,17.5 V22.5" />;
        case "d_retracted":
            return <line x1="9.1" y1="20.0" x2="14.9" y2="20.0" />;
        case "d_syllabic":
            return <line x1="12" y1="17.7" x2="12" y2="22.4" />;
        case "d_non_syllabic":
            return <path d="M8.5,21.7 Q12,17.1 15.5,21.7" />;
        case "d_breathy":
            return (
                <>
                    <circle cx="9.6" cy="19.9" r="1.15" fill="currentColor" stroke="none" />
                    <circle cx="14.4" cy="19.9" r="1.15" fill="currentColor" stroke="none" />
                </>
            );
        case "d_creaky":
            return (
                <path d="M7.9,20.3 C9.4,17.7 11.0,17.7 12,19.9 C13.0,22.1 14.6,22.1 16.1,19.5" />
            );
        case "d_linguolabial":
            return <path d="M7.4,21.5 Q9.7,17.3 12,21.5 Q14.3,17.3 16.6,21.5" />;
        case "d_raised":
            return <path d="M8.7,21.8 H15.3 M12,21.8 V17.6" />;
        case "d_lowered":
            return <path d="M8.7,18.2 H15.3 M12,18.2 V22.4" />;
        case "d_atr":
            return <path d="M13.8,17.6 V22.3 M9.3,19.95 H13.8" />;
        case "d_rtr":
            return <path d="M10.2,17.6 V22.3 M10.2,19.95 H14.7" />;
        case "d_dental":
            return <path d="M8.6,22.0 V18.5 H15.4 V22.0" />;
        case "d_apical":
            return <path d="M8.6,18.4 V21.9 H15.4 V18.4" />;
        case "d_laminal":
            return <rect x="9.7" y="18.2" width="4.6" height="3.8" rx="0.25" fill="none" />;
        default:
            return null;
    }
}

interface IPASymbolProps {
    item: IPAItem;
    className?: string;
    brackets?: boolean;
    /** Accessibility label when the rendered graphic replaces a bare combining mark. */
    label?: string;
}

/**
 * Renders any IPA item safely across browsers and mobile OSes.
 * Standalone combining marks use an inline SVG dashed placeholder circle + crisp
 * vector mark instead of Unicode U+25CC.
 */
export function IPASymbol({ item, className = "", brackets = false, label }: IPASymbolProps) {
    if (usesPlaceholderSvg(item)) {
        const isCorner = item.id === "d_no_audible";
        const isThrough = item.id === "d_velar_or_phar";
        const circleCx = isCorner ? 10.4 : 12;
        const circleOpacity = isThrough ? 0.5 : 0.78;

        return (
            <svg
                viewBox="0 0 24 24"
                width="1.18em"
                height="1.18em"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.65}
                strokeLinecap="round"
                strokeLinejoin="round"
                role={label ? "img" : undefined}
                aria-label={label}
                aria-hidden={label ? undefined : true}
                data-ipa-placeholder={item.id}
                className={`inline-block align-middle shrink-0 overflow-visible ${className}`}
            >
                <circle
                    cx={circleCx}
                    cy="12"
                    r="3.85"
                    fill="none"
                    strokeWidth="0.95"
                    strokeLinecap="round"
                    strokeDasharray="0.01 2.00586"
                    opacity={circleOpacity}
                />
                {renderCombiningMarkPath(item.id)}
            </svg>
        );
    }

    const raw = getDisplaySymbol(item);
    const isSegmental =
        item.category === "pulmonic" ||
        item.category === "non_pulmonic" ||
        item.category === "vowel" ||
        item.category === "other";
    return <span className={className}>{brackets && isSegmental ? `[${raw}]` : raw}</span>;
}
