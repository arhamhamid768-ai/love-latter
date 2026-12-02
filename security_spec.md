# Firestore Security Specification

## 1. Data Invariants
1. Every `Proposal` document under `/proposals/{proposalId}` MUST have a valid `ownerId` matching `request.auth.uid` of a verified user (`email_verified == true`), bounded string lengths, a 3-item `reasons` list of strings, and server-verified `createdAt` / `updatedAt` timestamps (`request.time`).
2. `proposals/{proposalId}` contains zero PII (no email, phone, or address) and is readable via single-document `get` by ID only when `isValidId(proposalId)` holds. `list` queries are strictly restricted to `resource.data.ownerId == request.auth.uid`.
3. Every `ProposalResponse` under `/proposals/{proposalId}/responses/{responseId}` MUST reference an existing parent proposal (`exists(...)`), bind `proposalOwnerId` to the parent proposal's `ownerId`, bind `responderUid` to `request.auth.uid`, and remain immutable after creation.
4. Once `Proposal.status` reaches `'accepted'`, it cannot be reverted back to `'active'`.

## 2. Adversarial Payloads (Dirty Dozen)
1. **Identity Spoofing on Proposal Create**: Payload sets `ownerId: "victim-uid"` instead of `request.auth.uid` -> `PERMISSION_DENIED`.
2. **Unverified Email Create**: Verified check omitted or `email_verified: false` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Payload adds `isAdmin: true` or `extraField: "x"` to `proposals/{id}` -> `PERMISSION_DENIED` (`hasOnly` rejects).
4. **Client Timestamp Forgery**: Payload passes backdated `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
5. **Owner Immutability Bypass**: Update attempts to change `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
6. **Terminal Status Reversal**: Update attempts to change `status: "accepted"` back to `"active"` -> `PERMISSION_DENIED`.
7. **Denial-of-Wallet String Overflow**: `loveNote` exceeds 1500 chars or `proposalId` exceeds 128 chars -> `PERMISSION_DENIED`.
8. **Array Bounds Bypass**: `reasons` has 4 items or non-string item `[123, "b", "c"]` -> `PERMISSION_DENIED`.
9. **Unauthorized List Scraping**: `list` query on `/proposals` without `ownerId == request.auth.uid` -> `PERMISSION_DENIED`.
10. **Orphaned Subcollection Response**: Creating response under non-existent `proposalId` -> `PERMISSION_DENIED` (`exists()` fails).
11. **Forged `proposalOwnerId` in Response**: Response claims wrong `proposalOwnerId` so attacker can list someone else's responses -> `PERMISSION_DENIED` (`get()` check fails).
12. **Response Tampering**: Attempting `update` or `delete` on `/proposals/{id}/responses/{respId}` -> `PERMISSION_DENIED`.
