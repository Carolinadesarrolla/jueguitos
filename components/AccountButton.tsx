"use client";

import React, { useState, useRef, useEffect } from "react";
import { LogIn, LogOut, RefreshCw, Cloud, User as UserIcon, Pencil } from "lucide-react";
import { useGameConfig } from "./GameConfigContext";
import { useLanguage } from "./LanguageProvider";
import { useFirebase } from "./FirebaseProvider";
import { ACCOUNT_I18N } from "@/lib/games/account-i18n";
import { resolveEffectiveProfile } from "@/lib/games/user-profile";
import { AccountProfileModal } from "./AccountProfileModal";

export function AccountButton() {
    const { activeStyle } = useGameConfig();
    const { gameLang } = useLanguage();
    const { user, profile, authReady, syncStatus, signInWithGoogle, logOut, syncNow } = useFirebase();
    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [authErr, setAuthErr] = useState<string | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    const lbl = ACCOUNT_I18N[gameLang] || ACCOUNT_I18N.es;

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        function handleEscape(e: KeyboardEvent) {
            if (e.key === "Escape") setOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    if (!authReady) return null;

    const handleSignIn = async () => {
        setBusy(true);
        setAuthErr(null);
        try {
            await signInWithGoogle();
            setOpen(false);
        } catch (err) {
            const code = (err as { code?: string })?.code || "";
            if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
                setAuthErr(lbl.syncError);
            }
        } finally {
            setBusy(false);
        }
    };

    const handleSignOut = async () => {
        setBusy(true);
        try {
            await logOut();
            setOpen(false);
            setEditOpen(false);
        } finally {
            setBusy(false);
        }
    };

    if (!user) {
        return (
            <button
                type="button"
                onClick={handleSignIn}
                disabled={busy}
                aria-label={lbl.signIn}
                title={lbl.localOnly}
                style={{
                    borderColor: activeStyle.border,
                    backgroundColor: activeStyle.card,
                    color: activeStyle.text,
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3 sm:px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors hover:opacity-90 disabled:opacity-60"
            >
                <LogIn className="h-4 w-4 shrink-0" style={{ color: activeStyle.accent }} />
                <span className="hidden sm:inline">{lbl.signIn}</span>
            </button>
        );
    }

    const effective = resolveEffectiveProfile(profile, user, lbl.account);
    const syncLabel =
        syncStatus === "syncing"
            ? lbl.syncing
            : syncStatus === "error"
            ? lbl.syncError
            : lbl.synced;

    return (
        <>
            <div className="relative" ref={menuRef}>
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    aria-label={lbl.account}
                    aria-expanded={open}
                    style={{
                        borderColor: open ? activeStyle.accent : activeStyle.border,
                        backgroundColor: open ? activeStyle.accentSoft : activeStyle.card,
                        color: activeStyle.text,
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border cursor-pointer transition-colors hover:opacity-90 overflow-hidden"
                >
                    {effective.photoURL ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={effective.photoURL}
                            alt={effective.displayName}
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                        />
                    ) : (
                        <span className="text-xs font-bold" style={{ color: activeStyle.accent }}>
                            {effective.initial || <UserIcon className="h-4 w-4" />}
                        </span>
                    )}
                </button>

                {open && (
                    <div
                        style={{
                            backgroundColor: activeStyle.card,
                            borderColor: activeStyle.border,
                            color: activeStyle.text,
                        }}
                        className="absolute right-0 mt-2 w-64 rounded-2xl border p-3 shadow-lg animate-scale-in z-50 flex flex-col gap-2"
                    >
                        <div className="px-1.5 pb-2 border-b" style={{ borderColor: activeStyle.border }}>
                            <p className="text-xs font-bold truncate">{effective.displayName}</p>
                            {effective.username && (
                                <p className="text-[11px] font-semibold truncate" style={{ color: activeStyle.accent }}>
                                    @{effective.username}
                                </p>
                            )}
                            {effective.bio && (
                                <p className="text-[11px] mt-1 line-clamp-2" style={{ color: activeStyle.textMuted }}>
                                    {effective.bio}
                                </p>
                            )}
                            <p
                                className="text-[11px] flex items-center gap-1 mt-1"
                                style={{ color: syncStatus === "error" ? activeStyle.dangerText : activeStyle.textMuted }}
                            >
                                <Cloud className="h-3 w-3 shrink-0" />
                                <span className="truncate">{authErr || syncLabel}</span>
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false);
                                setEditOpen(true);
                            }}
                            style={{
                                backgroundColor: activeStyle.accentSoft,
                                color: activeStyle.accent,
                            }}
                            className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 text-xs font-bold cursor-pointer hover:opacity-85"
                        >
                            <Pencil className="h-3.5 w-3.5 shrink-0" />
                            <span>{lbl.editProfile}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => void syncNow()}
                            disabled={syncStatus === "syncing"}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                color: activeStyle.text,
                            }}
                            className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 text-xs font-bold cursor-pointer hover:opacity-85 disabled:opacity-60"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${syncStatus === "syncing" ? "animate-spin" : ""}`} />
                            <span>{lbl.syncNow}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            disabled={busy}
                            style={{ color: activeStyle.dangerText }}
                            className="flex min-h-[38px] w-full items-center gap-2 rounded-xl px-3 text-xs font-bold cursor-pointer hover:opacity-85 disabled:opacity-60"
                        >
                            <LogOut className="h-3.5 w-3.5 shrink-0" />
                            <span>{lbl.signOut}</span>
                        </button>
                    </div>
                )}
            </div>

            <AccountProfileModal open={editOpen} onClose={() => setEditOpen(false)} />
        </>
    );
}
