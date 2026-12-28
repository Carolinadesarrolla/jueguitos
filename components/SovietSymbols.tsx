import React from "react";

interface IconProps {
    className?: string;
    style?: React.CSSProperties;
}

/**
 * Clean 5-point star emblem used sparingly in the Soviet constructivist theme.
 */
export function SovietStar({ className = "h-3.5 w-3.5", style }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className={className}
            style={style}
        >
            <path d="M12 2.2l2.72 6.62 7.13.53-5.44 4.65 1.71 6.95L12 17.2l-6.12 3.75 1.71-6.95-5.44-4.65 7.13-.53L12 2.2z" />
        </svg>
    );
}

/**
 * Crisp, minimal geometric hammer-and-sickle emblem for the Soviet theme.
 */
export function HammerAndSickle({ className = "h-5 w-5", style }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={className}
            style={style}
        >
            {/* Sickle blade arc */}
            <path
                d="M12.2 4.3a7.2 7.2 0 1 1-6.4 10.6l1.7-1.1a5.15 5.15 0 1 0 4.4-7.45V4.3z"
                fill="currentColor"
            />
            {/* Sickle handle */}
            <path
                d="M7.65 15.65L4.5 18.8a1.15 1.15 0 0 0 1.63 1.63l3.15-3.15-1.63-1.63z"
                fill="currentColor"
            />
            {/* Hammer handle */}
            <path
                d="M8.7 9.95l8.85 8.85a1 1 0 0 1-1.41 1.41L7.3 11.36l1.4-1.41z"
                fill="currentColor"
            />
            {/* Hammer head */}
            <path
                d="M6.05 9.1l3.1-3.1 2.75 1.55-1.6 1.6 1.15 1.15-2.1 2.1-3.3-3.3z"
                fill="currentColor"
            />
        </svg>
    );
}

/**
 * Sleek constructivist crimson & antique gold accent ribbon.
 */
export function SovietRibbon({
    position = "top",
    crimson = "#A61C1C",
    gold = "#D4A017",
}: {
    position?: "top" | "bottom";
    crimson?: string;
    gold?: string;
}) {
    if (position === "bottom") {
        return (
            <div aria-hidden="true" className="w-full shrink-0 flex flex-col">
                <div className="h-[1.5px] w-full" style={{ backgroundColor: gold }} />
                <div className="h-[3px] w-full" style={{ backgroundColor: crimson }} />
            </div>
        );
    }
    return (
        <div aria-hidden="true" className="w-full shrink-0 flex flex-col">
            <div className="h-[3px] w-full" style={{ backgroundColor: crimson }} />
            <div className="h-[1.5px] w-full" style={{ backgroundColor: gold }} />
        </div>
    );
}

/**
 * Minimal horizontal rule with a centered 5-point star divider.
 */
export function SovietRule({
    crimson = "#A61C1C",
    gold = "#D4A017",
    className = "",
}: {
    crimson?: string;
    gold?: string;
    className?: string;
}) {
    return (
        <div
            aria-hidden="true"
            className={`flex items-center justify-center gap-3 w-full ${className}`}
        >
            <span className="h-px flex-1 max-w-[96px]" style={{ backgroundColor: gold, opacity: 0.7 }} />
            <SovietStar className="h-3.5 w-3.5 shrink-0" style={{ color: crimson }} />
            <span className="h-px flex-1 max-w-[96px]" style={{ backgroundColor: gold, opacity: 0.7 }} />
        </div>
    );
}

/**
 * Theme picker swatch preview for the Soviet theme (diagonal crimson/gold band + star).
 */
export function SovietSwatch({ className = "h-5 w-5" }: { className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={`relative inline-flex items-center justify-center rounded-full overflow-hidden border border-black/20 shrink-0 ${className}`}
            style={{
                background: "linear-gradient(135deg, #A61C1C 0%, #A61C1C 62%, #D4A017 62%, #D4A017 100%)",
            }}
        >
            <SovietStar className="h-2.5 w-2.5 -translate-x-[1.5px] -translate-y-[1.5px]" style={{ color: "#F6D463" }} />
        </span>
    );
}
