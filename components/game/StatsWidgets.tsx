"use client";

import React, { useState, useEffect } from "react";
import { Trash2, Check, X } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";

interface StatTileProps {
    label: string;
    value: string | number;
    tone?: "default" | "accent" | "success" | "danger";
}

export function StatTile({ label, value, tone = "default" }: StatTileProps) {
    const { activeStyle } = useGameConfig();

    const colorMap = {
        default: activeStyle.text,
        accent: activeStyle.accent,
        success: activeStyle.successText,
        danger: activeStyle.dangerText,
    };

    return (
        <div
            style={{
                backgroundColor: activeStyle.surfaceMuted,
                borderColor: activeStyle.border,
            }}
            className="flex flex-col items-center justify-center rounded-2xl border px-2.5 py-3 text-center"
        >
            <span
                style={{ color: colorMap[tone] }}
                className="text-xl sm:text-2xl font-bold leading-tight tabular-nums"
            >
                {value}
            </span>
            <span
                style={{ color: activeStyle.textMuted }}
                className="mt-1 text-[11px] font-semibold leading-tight"
            >
                {label}
            </span>
        </div>
    );
}

interface DistributionBarProps {
    label: string;
    count: number;
    maxCount: number;
    highlight?: boolean;
}

export function DistributionBar({ label, count, maxCount, highlight = false }: DistributionBarProps) {
    const { activeStyle } = useGameConfig();
    const pct = maxCount > 0 ? Math.max((count / maxCount) * 100, count > 0 ? 12 : 0) : 0;

    return (
        <div className="flex items-center gap-2.5 text-xs font-bold">
            <span style={{ color: activeStyle.textMuted }} className="w-5 text-right tabular-nums shrink-0">
                {label}
            </span>
            <div
                style={{ backgroundColor: activeStyle.surfaceMuted }}
                className="flex-1 h-7 rounded-lg overflow-hidden"
            >
                <div
                    style={{
                        width: `${Math.max(pct, count === 0 ? 10 : pct)}%`,
                        backgroundColor: highlight
                            ? activeStyle.accent
                            : count > 0
                                ? activeStyle.keyHover
                                : "transparent",
                        color: highlight ? activeStyle.btnText : activeStyle.text,
                    }}
                    className="h-full flex items-center justify-end px-2.5 rounded-lg tabular-nums transition-all duration-300"
                >
                    {count}
                </div>
            </div>
        </div>
    );
}

interface ResetConfirmButtonProps {
    label: string;
    confirmLabel: string;
    cancelLabel?: string;
    onConfirm: () => void;
    className?: string;
}

export function ResetConfirmButton({
    label,
    confirmLabel,
    cancelLabel = "Cancelar",
    onConfirm,
    className = "",
}: ResetConfirmButtonProps) {
    const { activeStyle } = useGameConfig();
    const [confirming, setConfirming] = useState(false);

    useEffect(() => {
        if (!confirming) return;
        const timer = setTimeout(() => setConfirming(false), 5000);
        return () => clearTimeout(timer);
    }, [confirming]);

    if (confirming) {
        return (
            <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
                <button
                    type="button"
                    onClick={() => {
                        setConfirming(false);
                        onConfirm();
                    }}
                    style={{
                        backgroundColor: activeStyle.dangerBg,
                        borderColor: activeStyle.dangerBorder,
                        color: activeStyle.dangerText,
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer transition-opacity hover:opacity-90"
                >
                    <Check className="h-3.5 w-3.5" />
                    <span>{confirmLabel}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setConfirming(false)}
                    style={{
                        backgroundColor: activeStyle.surfaceMuted,
                        borderColor: activeStyle.border,
                        color: activeStyle.text,
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition-opacity hover:opacity-80"
                >
                    <X className="h-3.5 w-3.5" />
                    <span>{cancelLabel}</span>
                </button>
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={() => setConfirming(true)}
            style={{
                borderColor: activeStyle.dangerBorder,
                color: activeStyle.dangerText,
                backgroundColor: "transparent",
            }}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer transition-opacity hover:opacity-80 ${className}`}
        >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{label}</span>
        </button>
    );
}
