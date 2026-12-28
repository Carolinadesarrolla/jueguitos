"use client";

import React from "react";
import { useGameConfig } from "@/components/GameConfigContext";

interface M3SwitchProps {
    checked: boolean;
    onChange: () => void;
    label: string;
    icon?: React.ReactNode;
    tone?: "accent" | "danger";
    className?: string;
}

export function M3Switch({
    checked,
    onChange,
    label,
    icon,
    tone = "accent",
    className = "",
}: M3SwitchProps) {
    const { activeStyle, themeStyle } = useGameConfig();
    const isM3 = themeStyle === "material3";

    const activeTrackBg = tone === "danger" ? activeStyle.dangerText : activeStyle.accent;
    const activeThumbBg = tone === "danger" ? "#FFFFFF" : activeStyle.btnText;
    const activeLabelColor = tone === "danger" ? activeStyle.dangerText : activeStyle.onAccentSoft;

    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={onChange}
            style={{
                color: checked ? activeLabelColor : activeStyle.textMuted,
                backgroundColor:
                    checked && !isM3
                        ? tone === "danger"
                            ? activeStyle.dangerBg
                            : activeStyle.accentSoft
                        : "transparent",
                borderColor:
                    checked && !isM3
                        ? tone === "danger"
                            ? activeStyle.dangerBorder
                            : activeStyle.accent
                        : "transparent",
            }}
            className={`inline-flex min-h-[36px] items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors hover:opacity-90 shrink-0 ${
                !isM3 ? "border" : ""
            } ${className}`}
        >
            {icon && <span className="shrink-0">{icon}</span>}
            <span className="whitespace-nowrap">{label}</span>
            <span
                aria-hidden="true"
                style={{
                    backgroundColor: checked ? activeTrackBg : activeStyle.surfaceHigh,
                    borderColor: checked ? activeTrackBg : activeStyle.outline,
                }}
                className="relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full border transition-colors"
            >
                <span
                    style={{
                        backgroundColor: checked ? activeThumbBg : activeStyle.outline,
                        transform: checked ? "translateX(17px)" : "translateX(3px)",
                    }}
                    className={`inline-block rounded-full transition-transform duration-150 ${
                        checked ? "h-4 w-4" : "h-3 w-3"
                    }`}
                />
            </span>
        </button>
    );
}
