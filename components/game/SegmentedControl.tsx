"use client";

import React from "react";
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
    fullWidth?: boolean;
    className?: string;
}

export function SegmentedControl<T extends string>({
    options,
    value,
    onChange,
    ariaLabel,
    size = "md",
    fullWidth = false,
    className = "",
}: SegmentedControlProps<T>) {
    const { activeStyle } = useGameConfig();

    const paddingClass = size === "sm" ? "px-3 py-1.5 min-h-[36px] text-xs" : "px-3.5 py-2 min-h-[40px] text-xs sm:text-sm";

    return (
        <div
            role="tablist"
            aria-label={ariaLabel}
            style={{
                backgroundColor: activeStyle.surfaceMuted,
                borderColor: activeStyle.border,
            }}
            className={`inline-flex max-w-full items-center gap-1 overflow-x-auto scrollbar-none rounded-2xl border p-1 ${fullWidth ? "w-full" : ""} ${className}`}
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
                            backgroundColor: isActive ? activeStyle.card : "transparent",
                            color: isActive ? activeStyle.text : activeStyle.textMuted,
                            borderColor: isActive ? activeStyle.border : "transparent",
                        }}
                        className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border font-bold whitespace-nowrap cursor-pointer transition-all ${paddingClass} ${fullWidth ? "flex-1" : ""} ${isActive ? "shadow-xs" : "hover:opacity-85"}`}
                    >
                        {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                        <span className={opt.shortLabel ? "hidden sm:inline" : ""}>{opt.label}</span>
                        {opt.shortLabel && <span className="sm:hidden">{opt.shortLabel}</span>}
                        {opt.badge && (
                            <span
                                style={{ color: isActive ? activeStyle.accent : activeStyle.textMuted }}
                                className="text-[11px] font-semibold opacity-80"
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
