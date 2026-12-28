"use client";

import React from "react";
import { useGameConfig } from "@/components/GameConfigContext";

export interface ToastState {
    message: string;
    tone?: "default" | "success" | "danger" | "warning";
}

export function Toast({ toast }: { toast: ToastState | null }) {
    const { activeStyle } = useGameConfig();

    if (!toast) return null;

    const palette =
        toast.tone === "success"
            ? { bg: activeStyle.successBg, border: activeStyle.successBorder, text: activeStyle.successText }
            : toast.tone === "danger"
                ? { bg: activeStyle.dangerBg, border: activeStyle.dangerBorder, text: activeStyle.dangerText }
                : toast.tone === "warning"
                    ? { bg: activeStyle.warningBg, border: activeStyle.warningBorder, text: activeStyle.warningText }
                    : { bg: activeStyle.text, border: activeStyle.text, text: activeStyle.card };

    return (
        <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed left-1/2 top-16 sm:top-20 z-50 -translate-x-1/2 px-4 w-full max-w-md flex justify-center animate-fade-up"
        >
            <div
                style={{
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                }}
                className="rounded-2xl border px-4 py-2.5 text-center text-xs sm:text-sm font-bold shadow-lg"
            >
                {toast.message}
            </div>
        </div>
    );
}
