# FitPro Firestore Security Specification

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the verified owner (`request.auth.uid == userId`). Blanket list queries on `/users` are strictly denied.
2. `UserProfile.uid` must equal `request.auth.uid` and remain immutable after creation. `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on both creation and update.
3. All numeric counters (`totalReps`, `workoutsDone`, `caloriesBurned`) must be non-negative integers within bounded limits; `lastBmi` (when present) must be within `5.0 <= lastBmi <= 120.0`.
4. A `WorkoutLog` at `/users/{userId}/workoutLogs/{logId}` requires the parent `/users/{userId}` document to exist (`Master Gate`), must have `userId == request.auth.uid`, valid `id == logId`, bounded positive/non-negative metrics, and `completedAt == request.time`. Logs are immutable (`update` and `delete` denied or restricted to owner delete only).
5. A `BmiRecord` at `/users/{userId}/bmiRecords/{recordId}` requires the parent `/users/{userId}` document to exist (`Master Gate`), must have `userId == request.auth.uid`, valid `id == recordId`, physically valid bounds (`weightKg` 20–400, `heightCm` 80–260, `bmi` 5–120), allowed `category`, and `recordedAt == request.time`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-user read**: User B attempts `get` on `/users/userA`. Expected: `PERMISSION_DENIED`.
2. **Blanket user list**: Authenticated user attempts `list` on `/users`. Expected: `PERMISSION_DENIED`.
3. **Unverified email write**: User with `email_verified: false` attempts `create` on `/users/userA`. Expected: `PERMISSION_DENIED`.
4. **UID spoofing on create**: User A creates `/users/userA` with `uid: "userB"`. Expected: `PERMISSION_DENIED`.
5. **Shadow field injection**: User A creates `/users/userA` with an extra field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
6. **Client-forged timestamp**: User A creates `/users/userA` with `createdAt` set to a past client timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
7. **Oversized name poisoning**: User A creates `/users/userA` with `name` of 500 characters (`> 80`). Expected: `PERMISSION_DENIED`.
8. **Invalid goal enum**: User A updates `/users/userA` with `goal: "Hack System"`. Expected: `PERMISSION_DENIED`.
9. **Immutable field tampering**: User A updates `/users/userA` changing `createdAt` or `uid`. Expected: `PERMISSION_DENIED`.
10. **Negative reps injection**: User A creates a `WorkoutLog` with `reps: -50`. Expected: `PERMISSION_DENIED`.
11. **Orphaned subcollection write**: User A creates `/users/userA/workoutLogs/log1` before `/users/userA` exists. Expected: `PERMISSION_DENIED`.
12. **ID poisoning**: User A attempts `create` at `/users/userA/bmiRecords/bad$id!with/junk`. Expected: `PERMISSION_DENIED`.
