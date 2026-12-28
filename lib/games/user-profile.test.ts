import test from "node:test";
import assert from "node:assert/strict";
import {
    isSafeAvatarUrl,
    parseFirestoreUserProfile,
    resolveEffectiveProfile,
    validateProfileInput,
} from "./user-profile";
import { ACCOUNT_I18N } from "./account-i18n";

test("isSafeAvatarUrl accepts empty or valid https URLs and blocks unsafe schemes", () => {
    assert.equal(isSafeAvatarUrl(""), true);
    assert.equal(isSafeAvatarUrl("   "), true);
    assert.equal(isSafeAvatarUrl("https://lh3.googleusercontent.com/a/avatar"), true);
    assert.equal(isSafeAvatarUrl("http://example.com/avatar.jpg"), false);
    assert.equal(isSafeAvatarUrl("javascript:alert(1)"), false);
    assert.equal(isSafeAvatarUrl("data:image/png;base64,AAAA"), false);
    assert.equal(isSafeAvatarUrl(`https://example.com/${"a".repeat(500)}`), false);
});

test("validateProfileInput trims values, strips leading @, and rejects invalid payloads", () => {
    const ok = validateProfileInput({
        displayName: "  Michał  ",
        username: "@michal_07",
        bio: "  Aprendiendo AFI  ",
        photoURL: "https://example.com/pic.png",
        preferredLang: "pl",
    });
    assert.equal(ok.ok, true);
    assert.deepEqual(ok.sanitized, {
        displayName: "Michał",
        username: "michal_07",
        bio: "Aprendiendo AFI",
        photoURL: "https://example.com/pic.png",
        preferredLang: "pl",
    });

    assert.equal(validateProfileInput({ displayName: "   " }).error, "nameRequired");
    assert.equal(validateProfileInput({ displayName: "a".repeat(101) }).error, "nameTooLong");
    assert.equal(validateProfileInput({ displayName: "Ana", username: "bad space" }).error, "invalidUsername");
    assert.equal(validateProfileInput({ displayName: "Ana", bio: "x".repeat(161) }).error, "bioTooLong");
    assert.equal(validateProfileInput({ displayName: "Ana", photoURL: "javascript:void(0)" }).error, "invalidPhotoUrl");
    assert.equal(validateProfileInput({ displayName: "Ana", preferredLang: "fr" }).error, "invalidLang");
});

test("parseFirestoreUserProfile and resolveEffectiveProfile respect custom edits and cleared avatars", () => {
    const authUser = {
        displayName: "Google Name",
        photoURL: "https://lh3.googleusercontent.com/google.png",
        email: "user@example.com",
    };

    // Custom saved profile with explicitly cleared photoURL must NOT revert to Google photo
    const parsed = parseFirestoreUserProfile(
        {
            displayName: "Custom Alias",
            username: "custom_alias",
            bio: "Políglota",
            photoURL: "",
            preferredLang: "es",
        },
        authUser
    );
    assert.equal(parsed.displayName, "Custom Alias");
    assert.equal(parsed.photoURL, "");

    const eff = resolveEffectiveProfile(parsed, authUser, "Cuenta");
    assert.equal(eff.displayName, "Custom Alias");
    assert.equal(eff.photoURL, "");
    assert.equal(eff.initial, "C");

    // When doc has invalid language, falls back safely to Spanish
    const fallbackParsed = parseFirestoreUserProfile({ displayName: "Lola", preferredLang: "xx" }, { preferredLang: "zz" });
    assert.equal(fallbackParsed.preferredLang, "es");
});

test("ACCOUNT_I18N covers all 7 languages without missing keys or English/Russian leaks", () => {
    const langs = ["es", "en", "de", "pl", "pt", "ru", "uk"] as const;
    const collectKeys = (obj: Record<string, unknown>, prefix = ""): string[] => {
        const out: string[] = [];
        for (const [k, v] of Object.entries(obj)) {
            const p = prefix ? `${prefix}.${k}` : k;
            if (v && typeof v === "object") out.push(...collectKeys(v as Record<string, unknown>, p));
            else out.push(p);
        }
        return out.sort();
    };
    const base = collectKeys(ACCOUNT_I18N.es as unknown as Record<string, unknown>);
    for (const lang of langs) {
        assert.deepEqual(
            collectKeys(ACCOUNT_I18N[lang] as unknown as Record<string, unknown>),
            base,
            `ACCOUNT_I18N key mismatch for ${lang}`
        );
    }
    assert.notEqual(ACCOUNT_I18N.uk.editProfile, ACCOUNT_I18N.ru.editProfile);
    assert.notEqual(ACCOUNT_I18N.uk.saveProfile, ACCOUNT_I18N.ru.saveProfile);
    assert.notEqual(ACCOUNT_I18N.pt.saveProfile, ACCOUNT_I18N.es.saveProfile);
    assert.notEqual(ACCOUNT_I18N.pt.profileSaved, ACCOUNT_I18N.es.profileSaved);
});
