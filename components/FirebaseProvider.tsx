"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
    onAuthStateChanged,
    signInWithPopup,
    signOut,
    type User,
} from "firebase/auth";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import {
    CLOUD_HYDRATED_EVENT,
    PROGRESS_UPDATED_EVENT,
    SYNC_GAME_IDS,
    mergeAndWriteLocalGamePayload,
    readLocalGamePayload,
    stripUndefined,
    type SyncGameId,
} from "@/lib/games/cloud-sync";
import { useLanguage } from "./LanguageProvider";
import {
    isSafeAvatarUrl,
    parseFirestoreUserProfile,
    validateProfileInput,
    type ProfileValidationError,
    type SupportedLang,
    type UserProfile,
} from "@/lib/games/user-profile";

export type SyncStatus = "idle" | "syncing" | "synced" | "error";

export interface UpdateProfileResult {
    ok: boolean;
    error?: ProfileValidationError | "saveFailed";
}

interface FirebaseContextValue {
    user: User | null;
    profile: UserProfile | null;
    authReady: boolean;
    syncStatus: SyncStatus;
    lastSyncedAt: number | null;
    signInWithGoogle: () => Promise<void>;
    logOut: () => Promise<void>;
    syncNow: () => Promise<void>;
    updateUserProfile: (input: {
        displayName: string;
        username: string;
        bio: string;
        photoURL: string;
        preferredLang: SupportedLang;
    }) => Promise<UpdateProfileResult>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
    user: null,
    profile: null,
    authReady: false,
    syncStatus: "idle",
    lastSyncedAt: null,
    signInWithGoogle: async () => {},
    logOut: async () => {},
    syncNow: async () => {},
    updateUserProfile: async () => ({ ok: false, error: "saveFailed" }),
});

export function useFirebase() {
    return useContext(FirebaseContext);
}

const DEBOUNCE_MS = 1800;

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
    const { gameLang, setGameLang } = useLanguage();
    const [user, setUser] = useState<User | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [authReady, setAuthReady] = useState(false);
    const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
    const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

    const pendingGamesRef = useRef<Set<SyncGameId>>(new Set());
    const debounceTimerRef = useRef<number | null>(null);
    const hydratedUidRef = useRef<string | null>(null);
    const existingCloudGamesRef = useRef<Set<SyncGameId>>(new Set());

    const upsertUserProfile = useCallback(
        async (u: User) => {
            if (!u.emailVerified) return;
            const path = `users/${u.uid}`;
            const ref = doc(db, "users", u.uid);
            const cleanDisplay = (u.displayName || "").trim().slice(0, 100);
            const rawPhoto = (u.photoURL || "").trim();
            const cleanPhoto = isSafeAvatarUrl(rawPhoto) ? rawPhoto.slice(0, 500) : "";
            try {
                const snap = await getDoc(ref);
                if (snap.exists()) {
                    // Preserve user-customized profile fields instead of overwriting with Google values.
                    const parsed = parseFirestoreUserProfile(snap.data() as Record<string, unknown>, {
                        displayName: u.displayName,
                        photoURL: cleanPhoto,
                        preferredLang: gameLang,
                    });
                    setProfile(parsed);
                } else {
                    const initialProfile: UserProfile = {
                        displayName: cleanDisplay,
                        username: "",
                        bio: "",
                        photoURL: cleanPhoto,
                        preferredLang: gameLang,
                    };
                    await setDoc(ref, {
                        ownerId: u.uid,
                        displayName: initialProfile.displayName,
                        username: initialProfile.username,
                        bio: initialProfile.bio,
                        photoURL: initialProfile.photoURL,
                        preferredLang: initialProfile.preferredLang,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp(),
                    });
                    setProfile(initialProfile);
                }
            } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, path);
            }
        },
        [gameLang]
    );

    const writeGameDoc = useCallback(
        async (uid: string, gameId: SyncGameId, data: Record<string, unknown>) => {
            const path = `users/${uid}/progress/${gameId}`;
            const ref = doc(db, "users", uid, "progress", gameId);
            const cleanData = stripUndefined(data);
            try {
                if (existingCloudGamesRef.current.has(gameId)) {
                    await updateDoc(ref, {
                        data: cleanData,
                        schemaVersion: 1,
                        updatedAt: serverTimestamp(),
                    });
                } else {
                    const snap = await getDoc(ref);
                    if (snap.exists()) {
                        existingCloudGamesRef.current.add(gameId);
                        await updateDoc(ref, {
                            data: cleanData,
                            schemaVersion: 1,
                            updatedAt: serverTimestamp(),
                        });
                    } else {
                        await setDoc(ref, {
                            ownerId: uid,
                            gameId,
                            schemaVersion: 1,
                            data: cleanData,
                            createdAt: serverTimestamp(),
                            updatedAt: serverTimestamp(),
                        });
                        existingCloudGamesRef.current.add(gameId);
                    }
                }
            } catch (err) {
                handleFirestoreError(err, OperationType.WRITE, path);
            }
        },
        []
    );

    const performFullSync = useCallback(
        async (u: User) => {
            if (!u.emailVerified) return;
            setSyncStatus("syncing");
            const colPath = `users/${u.uid}/progress`;
            try {
                await upsertUserProfile(u);

                const q = query(
                    collection(db, "users", u.uid, "progress"),
                    where("ownerId", "==", u.uid),
                    limit(10)
                );
                let snap;
                try {
                    snap = await getDocs(q);
                } catch (err) {
                    handleFirestoreError(err, OperationType.LIST, colPath);
                }

                const remoteMap = new Map<SyncGameId, Record<string, unknown>>();
                snap.forEach((docSnap) => {
                    const id = docSnap.id as SyncGameId;
                    if (!SYNC_GAME_IDS.includes(id)) return;
                    existingCloudGamesRef.current.add(id);
                    const rawData = docSnap.data()?.data;
                    if (rawData && typeof rawData === "object") {
                        remoteMap.set(id, rawData as Record<string, unknown>);
                    }
                });

                let hydratedAny = false;
                for (const gameId of SYNC_GAME_IDS) {
                    const localPayload = readLocalGamePayload(gameId);
                    const remotePayload = remoteMap.get(gameId);

                    if (remotePayload) {
                        const merged = mergeAndWriteLocalGamePayload(gameId, remotePayload);
                        hydratedAny = true;
                        const localStr = JSON.stringify(localPayload ?? {});
                        const remoteStr = JSON.stringify(remotePayload);
                        const mergedStr = JSON.stringify(merged);
                        if (mergedStr !== remoteStr || (localPayload && localStr !== remoteStr)) {
                            await writeGameDoc(u.uid, gameId, merged);
                        }
                    } else if (localPayload) {
                        await writeGameDoc(u.uid, gameId, localPayload);
                    }
                }

                if (hydratedAny && typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent(CLOUD_HYDRATED_EVENT));
                }

                setLastSyncedAt(Date.now());
                setSyncStatus("synced");
            } catch (err) {
                console.error("Cloud sync failed:", err);
                setSyncStatus("error");
            }
        },
        [upsertUserProfile, writeGameDoc]
    );

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
            setUser(nextUser);
            setAuthReady(true);
            if (!nextUser) {
                hydratedUidRef.current = null;
                existingCloudGamesRef.current.clear();
                setProfile(null);
                setSyncStatus("idle");
                setLastSyncedAt(null);
            }
        });
        return unsubscribe;
    }, []);

    useEffect(() => {
        if (!authReady || !user) return;
        if (hydratedUidRef.current === user.uid) return;
        hydratedUidRef.current = user.uid;
        void performFullSync(user);
    }, [authReady, user, performFullSync]);

    // Debounced push when any game writes local progress
    useEffect(() => {
        if (!authReady || !user || !user.emailVerified) return;

        const flush = async () => {
            const ids = Array.from(pendingGamesRef.current);
            pendingGamesRef.current.clear();
            if (ids.length === 0) return;
            setSyncStatus("syncing");
            try {
                for (const gameId of ids) {
                    const payload = readLocalGamePayload(gameId);
                    if (payload) {
                        await writeGameDoc(user.uid, gameId, payload);
                    }
                }
                setLastSyncedAt(Date.now());
                setSyncStatus("synced");
            } catch (err) {
                console.error("Debounced cloud sync failed:", err);
                setSyncStatus("error");
            }
        };

        const onProgressUpdated = (ev: Event) => {
            const detail = (ev as CustomEvent<{ gameId?: SyncGameId }>).detail;
            const gameId = detail?.gameId;
            if (!gameId || !SYNC_GAME_IDS.includes(gameId)) return;
            pendingGamesRef.current.add(gameId);
            if (debounceTimerRef.current !== null) {
                window.clearTimeout(debounceTimerRef.current);
            }
            debounceTimerRef.current = window.setTimeout(() => {
                debounceTimerRef.current = null;
                void flush();
            }, DEBOUNCE_MS);
        };

        window.addEventListener(PROGRESS_UPDATED_EVENT, onProgressUpdated);
        return () => {
            window.removeEventListener(PROGRESS_UPDATED_EVENT, onProgressUpdated);
            if (debounceTimerRef.current !== null) {
                window.clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        };
    }, [authReady, user, writeGameDoc]);

    const signInWithGoogle = useCallback(async () => {
        await signInWithPopup(auth, googleProvider);
    }, []);

    const logOut = useCallback(async () => {
        await signOut(auth);
    }, []);

    const syncNow = useCallback(async () => {
        if (!user) return;
        await performFullSync(user);
    }, [user, performFullSync]);

    const updateUserProfile = useCallback(
        async (input: {
            displayName: string;
            username: string;
            bio: string;
            photoURL: string;
            preferredLang: SupportedLang;
        }): Promise<UpdateProfileResult> => {
            if (!user || !user.emailVerified) {
                return { ok: false, error: "saveFailed" };
            }
            const validation = validateProfileInput(input);
            if (!validation.ok || !validation.sanitized) {
                return { ok: false, error: validation.error || "saveFailed" };
            }
            const sanitized = validation.sanitized;
            const path = `users/${user.uid}`;
            const ref = doc(db, "users", user.uid);
            try {
                const snap = await getDoc(ref);
                if (snap.exists()) {
                    await updateDoc(ref, {
                        displayName: sanitized.displayName,
                        username: sanitized.username,
                        bio: sanitized.bio,
                        photoURL: sanitized.photoURL,
                        preferredLang: sanitized.preferredLang,
                        updatedAt: serverTimestamp(),
                    });
                } else {
                    await setDoc(ref, {
                        ownerId: user.uid,
                        displayName: sanitized.displayName,
                        username: sanitized.username,
                        bio: sanitized.bio,
                        photoURL: sanitized.photoURL,
                        preferredLang: sanitized.preferredLang,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp(),
                    });
                }
                setProfile(sanitized);
                if (sanitized.preferredLang !== gameLang) {
                    setGameLang(sanitized.preferredLang);
                }
                return { ok: true };
            } catch (err) {
                try {
                    handleFirestoreError(err, OperationType.WRITE, path);
                } catch {
                    // Surface clean validation/save failure in the modal instead of crashing the app shell.
                }
                return { ok: false, error: "saveFailed" };
            }
        },
        [user, gameLang, setGameLang]
    );

    return (
        <FirebaseContext.Provider
            value={{
                user,
                profile,
                authReady,
                syncStatus,
                lastSyncedAt,
                signInWithGoogle,
                logOut,
                syncNow,
                updateUserProfile,
            }}
        >
            {children}
        </FirebaseContext.Provider>
    );
}
