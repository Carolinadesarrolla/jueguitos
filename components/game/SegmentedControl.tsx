"use client";

import React from "react";
import { Check } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";

export interface SegmentedOption<T extends string> {
    value: T;
    label: string;
    shortLabel?: string;
    icon?: React.ReactNode;
    badge?: string;
}

interface SegmentedControlProps<T extends string> {
    options: SegmentedOption<T>[];
    value: T | null;
    onChange: (value: T) => void;
    ariaLabel: string;
    size?: "sm" | "md";
    variant?: "tabs" | "segmented";
    fullWidth?: boolean;
    hideBorder?: boolean;
    showCheck?: boolean;
    className?: string;
}

export function SegmentedControl<T extends string>({
    options,
    value,
    onChange,
    ariaLabel,
    size = "md",
    variant = "segmented",
    fullWidth = false,
    hideBorder = false,
    showCheck = true,
    className = "",
}: SegmentedControlProps<T>) {
    const { activeStyle, themeStyle } = useGameConfig();
    const isM3 = themeStyle === "material3";

    if (variant === "tabs") {
        const tabPad =
            size === "sm"
                ? "px-3 py-2.5 min-h-[42px] text-xs sm:text-sm"
                : "px-4 py-3 min-h-[44px] text-sm";

        return (
            <div
                role="tablist"
                aria-label={ariaLabel}
                style={{ borderColor: activeStyle.border }}
                className={`flex max-w-full items-center gap-1 overflow-x-auto scrollbar-none ${hideBorder ? "" : "border-b"} ${fullWidth ? "w-full" : "w-full sm:w-auto"} ${className}`}
            >
                {options.map((opt) => {
                    const isActive = opt.value === value;
                    return (
                        <button
                            key={opt.value}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => onChange(opt.value)}
                            style={{
                                color: isActive ? activeStyle.accent : activeStyle.textMuted,
                            }}
                            className={`relative inline-flex shrink-0 items-center justify-center gap-1.5 sm:gap-2 font-semibold whitespace-nowrap cursor-pointer transition-colors hover:opacity-85 ${tabPad} ${fullWidth ? "flex-1" : ""}`}
                        >
                            {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                            <span className={opt.shortLabel ? "hidden sm:inline" : ""}>{opt.label}</span>
                            {opt.shortLabel && <span className="sm:hidden">{opt.shortLabel}</span>}
                            {opt.badge && (
                                <span
                                    style={{ color: isActive ? activeStyle.accent : activeStyle.textMuted }}
                                    className="text-[11px] font-medium opacity-80"
                                >
                                    ({opt.badge})
                                </span>
                            )}
                            {isActive && (
                                <span
                                    aria-hidden="true"
                                    style={{ backgroundColor: activeStyle.accent }}
                                    className="absolute bottom-0 left-2 right-2 h-[3px] rounded-t-full"
                                />
                            )}
                        </button>
                    );
                })}
            </div>
        );
    }

    const paddingClass =
        size === "sm"
            ? "px-2.5 sm:px-3 py-1.5 min-h-[36px] text-xs"
            : "px-3.5 py-2 min-h-[40px] text-xs sm:text-sm";

    return (
        <div
            role="tablist"
            aria-label={ariaLabel}
            style={{
                backgroundColor: isM3 ? activeStyle.card : activeStyle.surfaceMuted,
                borderColor: activeStyle.border,
            }}
            className={`inline-flex max-w-full items-stretch overflow-x-auto scrollbar-none ${
                isM3 ? "rounded-full border" : "rounded-2xl border p-1 gap-1"
            } ${fullWidth ? "w-full" : ""} ${className}`}
        >
            {options.map((opt, idx) => {
                const isActive = opt.value === value;
                const displayCheck = showCheck && isActive && isM3 && !opt.icon && options.length <= 2;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(opt.value)}
                        style={{
                            backgroundColor: isActive
                                ? isM3
                                    ? activeStyle.accentSoft
                                    : activeStyle.card
                                : "transparent",
                            color: isActive
                                ? isM3
                                    ? activeStyle.onAccentSoft
                                    : activeStyle.text
                                : activeStyle.textMuted,
                            borderColor: isM3
                                ? activeStyle.border
                                : isActive
                                    ? activeStyle.border
                                    : "transparent",
                        }}
                        className={`inline-flex shrink-0 items-center justify-center gap-1.5 font-semibold whitespace-nowrap cursor-pointer transition-colors ${paddingClass} ${
                            fullWidth ? "flex-1" : ""
                        } ${
                            isM3
                                ? idx > 0
                                    ? "border-l"
                                    : ""
                                : `rounded-xl border ${isActive ? "shadow-xs" : ""}`
                        } ${isActive && isM3 ? "font-bold" : ""} hover:opacity-90`}
                    >
                        {displayCheck && (
                            <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                        )}
                        {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                        <span className={opt.shortLabel ? "hidden sm:inline" : ""}>{opt.label}</span>
                        {opt.shortLabel && <span className="sm:hidden">{opt.shortLabel}</span>}
                        {opt.badge && (
                            <span
                                style={{
                                    color: isActive ? activeStyle.onAccentSoft : activeStyle.textMuted,
                                }}
                                className="text-[11px] font-medium opacity-80"
                            >
                                ({opt.badge})
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
