# Firestore Security Specification

## 1. Data Invariants
- `userSheets/{docKey}`: `docKey` MUST equal `{request.auth.uid}__{sheetId}`, where `sheetId` is `'nqt-150'` or `'placements-250'`. `ownerId` MUST match `request.auth.uid` on create and remain immutable on update. `entries` is a bounded map (`<= 400` keys). `createdAt` and `updatedAt` MUST equal `request.time` on create; `createdAt` is immutable and `updatedAt == request.time` on update.
- `userPreferences/{userId}`: `userId` MUST equal `request.auth.uid`. `ownerId` MUST equal `request.auth.uid` and remain immutable. `dailyActivity` (`<= 1500` keys), `collapsedTopics` (`<= 100` keys), and `expandedNotes` (`<= 500` keys) are strictly bounded maps. String enums (`activeSheet`, `activeTab`, `difficulty`, `status`, `viewMode`, `timerMode`, `theme`) and string lengths (`search <= 120`, `selectedTopic <= 64`) are strictly enforced.
- Unverified accounts (`email_verified != true`) and unauthenticated callers are denied all access.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/userSheets/uid1__nqt-150`.
2. Unauthenticated write on `/userPreferences/uid1`.
3. Cross-user read (`uid2` reading `/userSheets/uid1__nqt-150`).
4. Cross-user list query without `ownerId == uid` constraint.
5. Identity spoofing on create: `uid2` creating `/userSheets/uid1__nqt-150` with `ownerId: 'uid1'`.
6. DocKey mismatch: `uid1` creating `/userSheets/uid1__other` with `sheetId: 'nqt-150'`.
7. Shadow/Ghost field injection: adding `{ isAdmin: true }` on create or update.
8. Client-spoofed timestamp: passing a past `Date` instead of `request.time`.
9. Immutable field mutation: changing `ownerId`, `sheetId`, or `createdAt` on update.
10. Invalid enum value: setting `activeSheet: 'hacked'` or `timerMode: '999m'`.
11. Resource exhaustion / Value poisoning: `search` string of 10,000 chars or `entries` map > 400 keys.
12. Unverified email account attempting create/update.
