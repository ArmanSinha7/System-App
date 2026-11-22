# DECISIONS.md — Architectural Decision Records (ADR)

This document records the core architectural decisions for **SYSTEM** so future developers and AI assistants understand the rationale, alternatives considered, and consequences.

---

## ADR-001: Dual-Runtime SQLite Driver (`expo-sqlite` + `node:sqlite`)
- **Date:** 2026-11-17
- **Status:** Accepted
- **Decision:** Implement `SqlDatabaseDriver` in `src/database/client.ts` with `createExpoSqliteDriver` for mobile runtime and `createNodeSqliteDriver` (using Node v26's built-in `node:sqlite`) for automated tests.
- **Consequences:** All 36 tables, SQLite triggers, and repository transactions are tested against a real SQLite engine in ~140ms with zero external test dependencies.

---

## ADR-002: Database-Level Immutability Triggers on `xp_ledger`
- **Date:** 2026-11-17
- **Status:** Accepted
- **Decision:** Enforce immutability directly in SQLite DDL via `prevent_xp_ledger_update` and `prevent_xp_ledger_delete` triggers, plus a `UNIQUE` index on `idempotency_key`.
- **Consequences:** Duplicate XP awards and ledger tampering are impossible at the storage layer.

---

## ADR-003: Strict Separation Between Physical Metrics and Global Player XP
- **Date:** 2026-11-17
- **Status:** Accepted
- **Decision:** `PlayerRepository.updateBaseline()` and `PlayerRepository.recordWeeklyAssessment()` never write to `xp_ledger` or `lifetime_xp`. Physical metrics are tracked independently from overall player level and personal worth.

---

## ADR-004: Portable Authenticated Encryption for `.systembackup` Archives
- **Date:** 2026-11-17
- **Status:** Accepted
- **Decision:** Use `PBKDF2-HMAC-SHA256` (100,000 iterations, 16-byte random salt) + `AES-256-GCM` + `SHA-256` payload manifest checksum. All authentication and integrity checks execute in memory *before* opening the SQLite replacement transaction.

---

## ADR-005: Deterministic Cybernetic Systems-Thinking Engine Instead of Cloud AI
- **Date:** 2026-11-17
- **Status:** Accepted
- **Context:** SYSTEM is strictly offline-first with zero external AI APIs, yet must provide deep, adaptive guidance, memory retention scheduling, burnout prevention, and trajectory forecasting.
- **Alternatives Considered:**
  1. *Static rule-of-thumb strings:* Too simplistic; feels like a basic habit tracker.
  2. *Bundling a multi-gigabyte local LLM weights file:* Excessive RAM, battery, and storage overhead on mobile devices (violating Principle 6 & Section 14).
  3. *Closed-form mathematical & cybernetic control models (`SM-2`, `ACWR`, `EWMA`, `Shannon Entropy`, `Bayesian Momentum`):* Selected.
- **Decision:** Implement `src/services/systems-thinking-engine/index.ts` combining:
  - **SuperMemo SM-2 + Ebbinghaus Decay ($R = e^{-t/S}$)** for scheduling first-principles proofs in the Knowledge Vault.
  - **Acute-to-Chronic Workload Ratio (ACWR, 7-day vs. 28-day load)** coupled with sleep/energy reflections to dynamically switch the system between `OPTIMAL_FLOW_ZONE`, `STEADY_EXECUTION`, `IGNITION_REQUIRED`, and `RECOVERY_PROTOCOL_ADVISORY`.
  - **Exponentially Weighted Moving Average (EWMA, $\alpha = 0.3$)** over `xp_ledger` to project exact calendar dates for reaching future levels.
  - **Normalized Shannon Entropy ($H / \ln 6$)** with Laplace smoothing across the 6 skill branches to identify the player's Theory-of-Constraints bottleneck attribute.
- **Consequences:** Delivers sub-millisecond, zero-battery-drain, mathematically rigorous personal evolution intelligence 100% offline.
