export const SUPPORTED_LANGS = ["es", "en", "de", "pl", "pt", "ru", "uk"] as const;
export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

export interface UserProfile {
    displayName: string;
    username: string;
    bio: string;
    photoURL: string;
    preferredLang: SupportedLang;
}

export type ProfileValidationError =
    | "nameRequired"
    | "nameTooLong"
    | "invalidUsername"
    | "bioTooLong"
    | "invalidPhotoUrl"
    | "invalidLang";

export interface ProfileValidationResult {
    ok: boolean;
    sanitized?: UserProfile;
    error?: ProfileValidationError;
}

export const USERNAME_REGEX = /^[a-zA-Z0-9._-]*$/;

export const PROFILE_LIMITS = {
    displayNameMax: 100,
    usernameMax: 30,
    bioMax: 160,
    photoURLMax: 500,
} as const;

export function isSupportedLang(value: unknown): value is SupportedLang {
    return typeof value === "string" && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

/**
 * Only allows empty string (meaning no avatar / show initials) or valid https:// URLs.
 * Explicitly blocks javascript:, data:, http:, and overly long values.
 */
export function isSafeAvatarUrl(raw: string): boolean {
    const trimmed = raw.trim();
    if (trimmed === "") return true;
    if (trimmed.length > PROFILE_LIMITS.photoURLMax) return false;
    if (!/^https:\/\/.+/i.test(trimmed)) return false;
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === "https:" && Boolean(parsed.hostname);
    } catch {
        return false;
    }
}

export function validateProfileInput(input: {
    displayName: string;
    username?: string;
    bio?: string;
    photoURL?: string;
    preferredLang?: string;
}): ProfileValidationResult {
    const displayName = (input.displayName ?? "").trim();
    const rawUsername = (input.username ?? "").trim().replace(/^@+/, "");
    const bio = (input.bio ?? "").trim();
    const photoURL = (input.photoURL ?? "").trim();
    const preferredLang = input.preferredLang ?? "es";

    if (displayName.length === 0) {
        return { ok: false, error: "nameRequired" };
    }
    if (displayName.length > PROFILE_LIMITS.displayNameMax) {
        return { ok: false, error: "nameTooLong" };
    }
    if (rawUsername.length > PROFILE_LIMITS.usernameMax || !USERNAME_REGEX.test(rawUsername)) {
        return { ok: false, error: "invalidUsername" };
    }
    if (bio.length > PROFILE_LIMITS.bioMax) {
        return { ok: false, error: "bioTooLong" };
    }
    if (!isSafeAvatarUrl(photoURL)) {
        return { ok: false, error: "invalidPhotoUrl" };
    }
    if (!isSupportedLang(preferredLang)) {
        return { ok: false, error: "invalidLang" };
    }

    return {
        ok: true,
        sanitized: {
            displayName,
            username: rawUsername,
            bio,
            photoURL,
            preferredLang,
        },
    };
}

/** Normalizes a raw Firestore user document into a safe UserProfile object. */
export function parseFirestoreUserProfile(
    raw: Record<string, unknown> | null | undefined,
    fallback: { displayName?: string | null; photoURL?: string | null; preferredLang?: string }
): UserProfile {
    const safeLang: SupportedLang = isSupportedLang(raw?.preferredLang)
        ? raw.preferredLang
        : isSupportedLang(fallback.preferredLang)
        ? fallback.preferredLang
        : "es";

    const rawDisplay = typeof raw?.displayName === "string" ? raw.displayName.trim() : "";
    const authDisplay = (fallback.displayName || "").trim();
    const displayName = (rawDisplay || authDisplay).slice(0, PROFILE_LIMITS.displayNameMax);

    const rawUsername = typeof raw?.username === "string" ? raw.username.trim() : "";
    const username =
        rawUsername.length <= PROFILE_LIMITS.usernameMax && USERNAME_REGEX.test(rawUsername)
            ? rawUsername
            : "";

    const rawBio = typeof raw?.bio === "string" ? raw.bio.trim() : "";
    const bio = rawBio.slice(0, PROFILE_LIMITS.bioMax);

    // If photoURL key exists on the Firestore doc (even as ""), respect the user's explicit choice.
    let photoURL = "";
    if (raw && Object.prototype.hasOwnProperty.call(raw, "photoURL") && typeof raw.photoURL === "string") {
        photoURL = isSafeAvatarUrl(raw.photoURL) ? raw.photoURL.trim() : "";
    } else if (typeof fallback.photoURL === "string" && isSafeAvatarUrl(fallback.photoURL)) {
        photoURL = fallback.photoURL.trim();
    }

    return {
        displayName,
        username,
        bio,
        photoURL,
        preferredLang: safeLang,
    };
}

/** Resolves effective header/menu display values, honoring custom cleared avatars. */
export function resolveEffectiveProfile(
    profile: UserProfile | null,
    authUser: { displayName?: string | null; photoURL?: string | null; email?: string | null },
    fallbackLabel: string
): { displayName: string; username: string; bio: string; photoURL: string; initial: string } {
    const displayName = (profile?.displayName || authUser.displayName || "").trim() || fallbackLabel;
    const username = profile?.username || "";
    const bio = profile?.bio || "";
    const photoURL =
        profile !== null
            ? isSafeAvatarUrl(profile.photoURL)
                ? profile.photoURL
                : ""
            : authUser.photoURL && isSafeAvatarUrl(authUser.photoURL)
            ? authUser.photoURL
            : "";
    const initialSource = (profile?.displayName || authUser.displayName || authUser.email || "U").trim();
    const initial = initialSource ? initialSource.charAt(0).toUpperCase() : "U";
    return { displayName, username, bio, photoURL, initial };
}
