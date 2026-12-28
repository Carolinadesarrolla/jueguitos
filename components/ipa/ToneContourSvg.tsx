"use client";

import React from "react";
import type { IPATone } from "@/lib/games/data/ipa";

interface ToneContourSvgProps {
    tone: IPATone;
    size?: number;
    className?: string;
}

/** Crisp textbook SVG rendering of the 2020 IPA Chao tone bars, step marks, and global intonation arrows */
export function ToneContourSvg({ tone, size = 28, className = "" }: ToneContourSvgProps) {
    if (tone.contourKind === "step_down") {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={className}
            >
                <line x1="12" y1="4" x2="12" y2="19" />
                <polyline points="7,14 12,19 17,14" />
            </svg>
        );
    }

    if (tone.contourKind === "step_up") {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={className}
            >
                <line x1="12" y1="20" x2="12" y2="5" />
                <polyline points="7,10 12,5 17,10" />
            </svg>
        );
    }

    if (tone.contourKind === "rise_global") {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={className}
            >
                <line x1="5" y1="19" x2="19" y2="5" />
                <polyline points="11,5 19,5 19,13" />
            </svg>
        );
    }

    if (tone.contourKind === "fall_global") {
        return (
            <svg
                width={size}
                height={size}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={className}
            >
                <line x1="5" y1="5" x2="19" y2="19" />
                <polyline points="19,11 19,19 11,19" />
            </svg>
        );
    }

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            {/* Vertical Chao tone staff */}
            <line x1="17" y1="3" x2="17" y2="21" strokeWidth={1.8} />
            {/* Horizontal pitch bar / contour */}
            <polyline points={tone.contourSvg} strokeWidth={2.4} />
        </svg>
    );
}
