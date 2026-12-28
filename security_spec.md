# Security Specification — Jueguitos Firestore Rules

## 1. Data Invariants
1. Every document under `/users/{userId}` and `/users/{userId}/progress/{gameId}` belongs exclusively to `request.auth.uid == userId`.
2. Users must be authenticated (`request.auth != null`) and have a verified email (`request.auth.token.email_verified == true`) for all writes.
3. No unauthenticated read/write and no cross-user read/list/write is permitted anywhere in the database.
4. `ownerId`, `gameId`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must match `request.time`.
5. Only allowlisted keys are accepted on `create` (`hasAll` + `hasOnly`) and `update` (`affectedKeys().hasOnly(...)`).
6. Only the 6 allowlisted game IDs (`cazafonos`, `hexle`, `banderadle`, `sudoku`, `ruso`, `arabe`) are valid for `/users/{userId}/progress/{gameId}`.
7. `data` must be a native Firestore map with `<= 20` top-level keys (never a serialized JSON string).
8. No `list` is allowed on `/users` (prevents enumerating players). `list` on `/users/{userId}/progress` enforces `isOwner(userId) && resource.data.ownerId == request.auth.uid`.

## 2. "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated read** of `/users/alice` -> DENIED (`request.auth == null`).
2. **Cross-user get** of `/users/alice/progress/cazafonos` as `bob` -> DENIED (`!isOwner('alice')`).
3. **Cross-user list** of `/users` as `bob` -> DENIED (`allow list: if false`).
4. **Identity spoofing on create**: `bob` writes `/users/bob/progress/hexle` with `ownerId: "alice"` -> DENIED (`ownerId == request.auth.uid`).
5. **Unverified email write**: user with `email_verified: false` writes `/users/alice` -> DENIED.
6. **Shadow/ghost field on create**: `/users/alice` includes `isAdmin: true` -> DENIED (`hasOnly`).
7. **Shadow/ghost field on update**: `/users/alice/progress/sudoku` updates `role: "admin"` -> DENIED (`affectedKeys().hasOnly`).
8. **Immutable field tampering**: updating `createdAt`, `ownerId`, or `gameId` -> DENIED.
9. **Client timestamp forgery**: `createdAt` or `updatedAt` set to `2020-01-01` instead of `serverTimestamp()` -> DENIED (`== request.time`).
10. **Invalid `gameId` poisoning**: creating `/users/alice/progress/malicious_game` or a 200-char ID -> DENIED (`isValidId` + allowlist).
11. **Value/type poisoning**: setting `data: "{}"` (string) or `displayName` with 500 chars -> DENIED (`is map`, `size() <= 100`).
12. **Unbounded schema version**: setting `schemaVersion: 999` or `"1"` -> DENIED (`schemaVersion == 1`).
13. **Avatar URL injection**: setting `photoURL: "javascript:alert(1)"` or `http://...` -> DENIED (must be empty string or `https://...`, `<= 500` chars).
14. **Username/bio poisoning**: setting `username` with spaces/symbols or `> 30` chars, or `bio` `> 160` chars -> DENIED.
