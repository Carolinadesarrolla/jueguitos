"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useGameConfig } from "@/components/GameConfigContext";

interface GameModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    subtitle?: string;
    maxWidthClass?: string;
    closeLabel?: string;
    children: React.ReactNode;
}

export function GameModal({
    open,
    onClose,
    title,
    subtitle,
    maxWidthClass = "max-w-lg",
    closeLabel = "Cerrar",
    children,
}: GameModalProps) {
    const { activeStyle } = useGameConfig();

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 animate-fade-in"
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                style={{
                    backgroundColor: activeStyle.card,
                    borderColor: activeStyle.border,
                    color: activeStyle.text,
                    boxShadow: "0 16px 40px rgba(0, 0, 0, 0.22)",
                }}
                className={`relative w-full ${maxWidthClass} max-h-[88dvh] flex flex-col rounded-[28px] border animate-scale-in overflow-hidden`}
            >
                <div
                    style={{ borderColor: activeStyle.border }}
                    className="flex items-start justify-between gap-3 border-b px-6 py-4.5 shrink-0"
                >
                    <div className="min-w-0">
                        <h2 className="font-display text-lg sm:text-xl font-bold leading-snug">{title}</h2>
                        {subtitle && (
                            <p style={{ color: activeStyle.textMuted }} className="mt-0.5 text-xs sm:text-sm">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={closeLabel}
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            color: activeStyle.text,
                        }}
                        className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full cursor-pointer transition-opacity hover:opacity-80"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
                    {children}
                </div>
            </div>
        </div>
    );
}
