"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { GameConfigProvider, useGameConfig } from "@/components/GameConfigContext";
import Header from "@/components/Header";
import { SovietRibbon, SovietStar } from "@/components/SovietSymbols";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FirebaseProvider } from "@/components/FirebaseProvider";

function AppFooter() {
    const pathname = usePathname();
    const { activeStyle, themeColor } = useGameConfig();
    const { t } = useLanguage();

    if (pathname === "/lava") {
        return null;
    }

    const isSoviet = themeColor === "soviet";

    return (
        <footer
            style={{
                borderColor: activeStyle.border,
                color: activeStyle.textMuted,
                backgroundColor: isSoviet ? activeStyle.card : undefined,
            }}
            className={`mt-auto w-full ${isSoviet ? "" : "border-t"}`}
        >
            {isSoviet && (
                <SovietRibbon
                    position="bottom"
                    crimson={activeStyle.accent}
                    gold={activeStyle.gold || "#D4A017"}
                />
            )}
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1 py-4 px-4 text-center text-xs font-semibold">
                {isSoviet && (
                    <SovietStar className="h-3 w-3 shrink-0" style={{ color: activeStyle.accent }} />
                )}
                <span>© {new Date().getFullYear()} {t.common.titleLauncher}</span>
                {isSoviet ? (
                    <SovietStar className="h-2.5 w-2.5 shrink-0" style={{ color: activeStyle.gold || "#D4A017" }} />
                ) : (
                    <span aria-hidden="true">·</span>
                )}
                <span>{t.common.hechoCon}</span>
                {isSoviet && (
                    <SovietStar className="h-3 w-3 shrink-0" style={{ color: activeStyle.accent }} />
                )}
            </div>
        </footer>
    );
}

export default function ClientProviders({ children }: { children: React.ReactNode }) {
    return (
        <ErrorBoundary>
            <LanguageProvider>
                <FirebaseProvider>
                    <GameConfigProvider>
                        <Header />
                        <main className="flex-1 w-full flex flex-col min-w-0">{children}</main>
                        <AppFooter />
                    </GameConfigProvider>
                </FirebaseProvider>
            </LanguageProvider>
        </ErrorBoundary>
    );
}
