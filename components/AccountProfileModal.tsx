"use client";

import React, { useState } from "react";
import { RotateCcw, Save, Trash2, Check, User as UserIcon } from "lucide-react";
import type { User } from "firebase/auth";
import { GameModal } from "@/components/game/GameModal";
import { useGameConfig } from "./GameConfigContext";
import { useLanguage } from "./LanguageProvider";
import { useFirebase } from "./FirebaseProvider";
import { ACCOUNT_I18N, LANGUAGE_NATIVE_NAMES } from "@/lib/games/account-i18n";
import {
    PROFILE_LIMITS,
    SUPPORTED_LANGS,
    isSafeAvatarUrl,
    type SupportedLang,
    type UserProfile,
} from "@/lib/games/user-profile";

interface AccountProfileModalProps {
    open: boolean;
    onClose: () => void;
}

function ProfileEditorForm({
    user,
    profile,
    onClose,
}: {
    user: User;
    profile: UserProfile | null;
    onClose: () => void;
}) {
    const { activeStyle } = useGameConfig();
    const { gameLang } = useLanguage();
    const { updateUserProfile } = useFirebase();
    const lbl = ACCOUNT_I18N[gameLang] || ACCOUNT_I18N.es;

    const initialDisplay = profile?.displayName || user.displayName || "";
    const initialPhoto =
        profile !== null
            ? profile.photoURL
            : user.photoURL && isSafeAvatarUrl(user.photoURL)
            ? user.photoURL
            : "";

    const [displayName, setDisplayName] = useState(initialDisplay);
    const [username, setUsername] = useState(profile?.username || "");
    const [bio, setBio] = useState(profile?.bio || "");
    const [photoURL, setPhotoURL] = useState(initialPhoto);
    const [preferredLang, setPreferredLang] = useState<SupportedLang>(
        profile?.preferredLang || gameLang
    );
    const [avatarBroken, setAvatarBroken] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [savedMsg, setSavedMsg] = useState(false);

    const googlePhotoSafe =
        user.photoURL && isSafeAvatarUrl(user.photoURL) ? user.photoURL.trim() : "";
    const trimmedPhoto = photoURL.trim();
    const showPreviewImg = Boolean(trimmedPhoto) && isSafeAvatarUrl(trimmedPhoto) && !avatarBroken;
    const previewInitial =
        (displayName.trim() || user.displayName || user.email || "U").charAt(0).toUpperCase();

    const handleRestoreFromGoogle = () => {
        setDisplayName(user.displayName || "");
        setPhotoURL(googlePhotoSafe);
        setAvatarBroken(false);
        setErrorMsg(null);
        setSavedMsg(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setErrorMsg(null);
        setSavedMsg(false);
        const res = await updateUserProfile({
            displayName,
            username,
            bio,
            photoURL,
            preferredLang,
        });
        setSaving(false);
        if (!res.ok) {
            if (res.error && res.error !== "saveFailed" && lbl.errors[res.error]) {
                setErrorMsg(lbl.errors[res.error]);
            } else {
                setErrorMsg(lbl.profileSaveError);
            }
            return;
        }
        setSavedMsg(true);
    };

    const fieldStyle: React.CSSProperties = {
        backgroundColor: activeStyle.surfaceMuted,
        borderColor: activeStyle.border,
        color: activeStyle.text,
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Avatar preview + quick actions */}
            <div className="flex items-center gap-4">
                <div
                    style={{
                        backgroundColor: activeStyle.accentSoft,
                        borderColor: activeStyle.border,
                        color: activeStyle.accent,
                    }}
                    className="h-16 w-16 shrink-0 rounded-2xl border overflow-hidden flex items-center justify-center"
                >
                    {showPreviewImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={trimmedPhoto}
                            alt={displayName || lbl.account}
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarBroken(true)}
                        />
                    ) : (
                        <span className="text-2xl font-bold">
                            {previewInitial || <UserIcon className="h-6 w-6" />}
                        </span>
                    )}
                </div>
                <div className="flex flex-wrap gap-2 min-w-0">
                    {googlePhotoSafe && (
                        <button
                            type="button"
                            onClick={() => {
                                setPhotoURL(googlePhotoSafe);
                                setAvatarBroken(false);
                                setSavedMsg(false);
                            }}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.text,
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer hover:opacity-85"
                        >
                            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                            <span>{lbl.useGooglePhoto}</span>
                        </button>
                    )}
                    {trimmedPhoto && (
                        <button
                            type="button"
                            onClick={() => {
                                setPhotoURL("");
                                setAvatarBroken(false);
                                setSavedMsg(false);
                            }}
                            style={{
                                backgroundColor: activeStyle.surfaceMuted,
                                borderColor: activeStyle.border,
                                color: activeStyle.dangerText,
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer hover:opacity-85"
                        >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" />
                            <span>{lbl.removePhoto}</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Display Name */}
            <label className="flex flex-col gap-1">
                <span className="text-xs font-bold">{lbl.displayNameLabel}</span>
                <input
                    type="text"
                    value={displayName}
                    maxLength={PROFILE_LIMITS.displayNameMax}
                    onChange={(e) => {
                        setDisplayName(e.target.value);
                        setSavedMsg(false);
                    }}
                    placeholder={lbl.displayNamePlaceholder}
                    style={fieldStyle}
                    className="min-h-[42px] w-full rounded-xl border px-3 text-sm outline-none focus:ring-2"
                    required
                />
            </label>

            {/* Username */}
            <label className="flex flex-col gap-1">
                <span className="text-xs font-bold">{lbl.usernameLabel}</span>
                <div className="relative flex items-center">
                    <span
                        className="absolute left-3 text-sm font-bold select-none"
                        style={{ color: activeStyle.textMuted }}
                    >
                        @
                    </span>
                    <input
                        type="text"
                        value={username}
                        maxLength={PROFILE_LIMITS.usernameMax}
                        onChange={(e) => {
                            setUsername(e.target.value);
                            setSavedMsg(false);
                        }}
                        placeholder={lbl.usernamePlaceholder}
                        style={fieldStyle}
                        className="min-h-[42px] w-full rounded-xl border pl-7 pr-3 text-sm outline-none focus:ring-2"
                    />
                </div>
                <span className="text-[11px]" style={{ color: activeStyle.textMuted }}>
                    {lbl.usernameHint}
                </span>
            </label>

            {/* Short bio */}
            <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">{lbl.bioLabel}</span>
                    <span className="text-[11px] tabular-nums" style={{ color: activeStyle.textMuted }}>
                        {bio.length}/{PROFILE_LIMITS.bioMax}
                    </span>
                </div>
                <textarea
                    rows={2}
                    value={bio}
                    maxLength={PROFILE_LIMITS.bioMax}
                    onChange={(e) => {
                        setBio(e.target.value);
                        setSavedMsg(false);
                    }}
                    placeholder={lbl.bioPlaceholder}
                    style={fieldStyle}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 resize-none"
                />
            </label>

            {/* Avatar URL */}
            <label className="flex flex-col gap-1">
                <span className="text-xs font-bold">{lbl.photoUrlLabel}</span>
                <input
                    type="url"
                    value={photoURL}
                    maxLength={PROFILE_LIMITS.photoURLMax}
                    onChange={(e) => {
                        setPhotoURL(e.target.value);
                        setAvatarBroken(false);
                        setSavedMsg(false);
                    }}
                    placeholder={lbl.photoUrlPlaceholder}
                    style={fieldStyle}
                    className="min-h-[42px] w-full rounded-xl border px-3 text-sm outline-none focus:ring-2"
                />
                <span className="text-[11px]" style={{ color: activeStyle.textMuted }}>
                    {lbl.photoUrlHint}
                </span>
            </label>

            {/* Preferred Language */}
            <label className="flex flex-col gap-1">
                <span className="text-xs font-bold">{lbl.preferredLangLabel}</span>
                <select
                    value={preferredLang}
                    onChange={(e) => {
                        setPreferredLang(e.target.value as SupportedLang);
                        setSavedMsg(false);
                    }}
                    style={fieldStyle}
                    className="min-h-[42px] w-full rounded-xl border px-3 text-sm outline-none focus:ring-2 cursor-pointer"
                >
                    {SUPPORTED_LANGS.map((code) => (
                        <option key={code} value={code}>
                            {LANGUAGE_NATIVE_NAMES[code]}
                        </option>
                    ))}
                </select>
            </label>

            {/* Read-only Google email */}
            {user.email && (
                <div className="flex flex-col gap-1 pt-1 border-t" style={{ borderColor: activeStyle.border }}>
                    <span className="text-xs font-bold pt-2">{lbl.googleEmailLabel}</span>
                    <p
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            borderColor: activeStyle.border,
                            color: activeStyle.textMuted,
                        }}
                        className="min-h-[40px] flex items-center rounded-xl border px-3 text-xs font-medium truncate"
                    >
                        {user.email}
                    </p>
                    <span className="text-[11px]" style={{ color: activeStyle.textMuted }}>
                        {lbl.googleEmailHint}
                    </span>
                </div>
            )}

            {errorMsg && (
                <p
                    role="alert"
                    style={{
                        backgroundColor: activeStyle.dangerBg,
                        borderColor: activeStyle.dangerBorder,
                        color: activeStyle.dangerText,
                    }}
                    className="rounded-xl border px-3 py-2 text-xs font-semibold"
                >
                    {errorMsg}
                </p>
            )}

            {savedMsg && (
                <p
                    role="status"
                    style={{
                        backgroundColor: activeStyle.successBg,
                        borderColor: activeStyle.successBorder,
                        color: activeStyle.successText,
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold"
                >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>{lbl.profileSaved}</span>
                </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: activeStyle.border }}>
                <button
                    type="button"
                    onClick={handleRestoreFromGoogle}
                    disabled={saving}
                    style={{ color: activeStyle.textMuted }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold cursor-pointer hover:opacity-80 disabled:opacity-50"
                >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                    <span>{lbl.restoreFromGoogle}</span>
                </button>

                <div className="flex items-center gap-2 ml-auto">
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            backgroundColor: activeStyle.surfaceMuted,
                            borderColor: activeStyle.border,
                            color: activeStyle.text,
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-xl border px-4 text-xs font-bold cursor-pointer hover:opacity-85"
                    >
                        {lbl.cancel}
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        style={{
                            backgroundColor: activeStyle.accent,
                            color: activeStyle.btnText,
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold cursor-pointer hover:opacity-90 disabled:opacity-60"
                    >
                        <Save className="h-3.5 w-3.5 shrink-0" />
                        <span>{saving ? lbl.savingProfile : lbl.saveProfile}</span>
                    </button>
                </div>
            </div>
        </form>
    );
}

export function AccountProfileModal({ open, onClose }: AccountProfileModalProps) {
    const { gameLang } = useLanguage();
    const { user, profile } = useFirebase();
    const lbl = ACCOUNT_I18N[gameLang] || ACCOUNT_I18N.es;

    if (!user || !open) return null;

    return (
        <GameModal
            open={open}
            onClose={onClose}
            title={lbl.profileTitle}
            subtitle={lbl.profileSubtitle}
            closeLabel={lbl.close}
            maxWidthClass="max-w-lg"
        >
            <ProfileEditorForm key={user.uid} user={user} profile={profile} onClose={onClose} />
        </GameModal>
    );
}
