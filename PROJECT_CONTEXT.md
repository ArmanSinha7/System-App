# PROJECT_CONTEXT.md — SYSTEM
## Personal Evolution & Productivity RPG | Native Offline Mobile Application
**Tagline:** `EXECUTE. IMPROVE. REMEMBER.`  
**Version:** `1.4.0` (Schema Version `4`)  
**Last Updated:** 2026-11-22  
**Repository Root:** `/Users/armansinha/Desktop/system-app`

---

## 1. Project Overview and Vision
**SYSTEM** is a native, 100% offline Android and iOS personal evolution operating system inspired by the progression mechanics and futuristic dark holographic aesthetic of *Solo Leveling*. It transforms real-world academic, engineering, physical, and personal mastery into a structured RPG record through weighted XP, immutable ledgers, quests, six core skill branches, biometric/physical assessments, private transformation photography, Project Dungeons, Boss Battles, a 99-Habit $\times$ 31-Day Week-Banded Matrix, a deterministic **Cybernetic Systems-Thinking Engine** (`SM-2`, `FSRS DSR`, `Banister Fitness-Fatigue Impulse-Response`, `ACWR`, `EWMA`, `Shannon Entropy`), and encrypted `.systembackup` archives.

## 2. Product Requirements
- **100% Offline-First:** Operates completely offline after installation on Android and iOS with zero cloud databases, mandatory accounts, AI inference calls, or telemetry.
- **Persistence:** All state persists locally in an encrypted SQLite database (`expo-sqlite` with SQLCipher) and app-private filesystem directories (`expo-file-system`).
- **Separation of Worth & Metrics:** Physical metrics (BMI, weight, height, grip strength, running duration, self-satisfaction) never directly generate global XP or define player worth.

## 3. Locked Product Decisions
1. **Weighted XP Formula:** `XP = round(BaseXP × (0.35D + 0.25E + 0.25P + 0.15G))` with diminishing returns and caps for repetitive daily microtasks.
2. **Level Progression Formula:** `XP required for next level = 500 + 100 × (Current Level - 1)`, calculated from cumulative lifetime XP.
3. **Immutable XP Ledger:** The `xp_ledger` table is protected by SQLite `BEFORE UPDATE` and `BEFORE DELETE` triggers (`prevent_xp_ledger_update`, `prevent_xp_ledger_delete`) and an `idempotency_key` `UNIQUE` constraint.
4. **Initial Baseline:** `174 cm`, `69 kg` (auto BMI `22.79`), `80 kg` grip strength explicitly marked as `self_reported_unverified` awaiting hand/equipment/protocol verification, `10 minutes` continuous running, `4/10` self-satisfaction, Level `1`, `0 XP`.
5. **Design Palette:** Primary background `#070B14`, Secondary background `#101827`, Cards `#131E30`, Primary accent `#42BFFF`, Secondary accent `#778CFF`, Main text `#F1F5F9`, Secondary text `#94A3B8`, Achievement gold `#F5C66A`, Warning `#F87171`, plus Week 1–5 color bands (`#42BFFF`, `#778CFF`, `#34D399`, `#F5C66A`, `#A78BFA`).
6. **Offline Cybernetic Intelligence:** Combines **FSRS DSR** (`Difficulty`, `Stability`, `Retrievability` $R = 0.9^{t/S}$), **SuperMemo SM-2**, **Banister Fitness-Fatigue Impulse-Response** ($p(t) = p_0 + k_1 g(t) - k_2 h(t)$ with $\tau_1 = 42\text{d}, \tau_2 = 7\text{d}$), **Daniels/Gilbert Aerobic VDOT**, **ACWR Workload Ratio**, **EWMA Level Forecasting**, and **Shannon Entropy Bottleneck Analysis**.

## 4. Technology Stack and Versions
- **Mobile Framework:** React Native `0.74.5` + React `18.2.0`
- **Tooling & Navigation:** Expo `~51.0.28` + Expo Router `~3.5.23`
- **Language:** TypeScript (`5.9.3` compiler verified locally)
- **Database:** SQLite (`expo-sqlite` `~14.0.6` with `useSQLCipher: true`, `PRAGMA cipher_version` check, and Android flash-storage pragmas; `node:sqlite` `DatabaseSync` on Node `v26.5.1` for local CLI/integration testing)
- **Local Security & Storage:** `expo-secure-store`, `expo-local-authentication`, `expo-file-system`, `expo-image-picker`, `expo-notifications`
- **Backup Cryptography:** Standard `PBKDF2-HMAC-SHA256` (100,000 iterations) + `AES-256-GCM` authenticated encryption + `SHA-256` payload manifest checksum

## 5. Architecture Overview
SYSTEM uses a clean **Modular Monolith** architecture with four strict layers:
1. **Presentation Layer (`app/`, `src/components/`, `src/theme/`):** Expo Router 5-tab navigation (`Home`, `Player`, `Quests`, `Skills`, `Track`) plus 7 secondary routes (`assessments`, `photo-presentation`, `photo-comparison`, `systems-lab`, `habit-matrix`, `settings`, `backup`).
2. **Domain Services Layer (`src/services/`):** Pure, deterministic, independently testable engines (`xp-engine`, `assessment-engine`, `systems-thinking-engine`, `photo-manager`, `slideshow`, `backup-manager`, `notification-manager`).
3. **Repository Layer (`src/database/repositories/`):** Transactional data access modules (`playerRepository`, `questRepository`, `skillRepository`, `dungeonFocusRepository`, `systemsThinkingRepository`).
4. **Storage & Migration Layer (`src/database/client.ts`, `src/database/migrations/`, `src/database/seed/`):** Unified `SqlDatabaseDriver` supporting both `expo-sqlite` on device and `node:sqlite` in automated tests.

## 6. Folder and File Structure
```text
system-app/
├── app/
│   ├── _layout.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx               # Home Tab (Hologram HUD Header, ACWR/EWMA/Entropy, Banister Impulse, Quick Actions)
│   │   ├── player.tsx              # Player Tab (Editable Baseline, 6 Attributes, PR Hall, Radar)
│   │   ├── quests.tsx              # Quests Tab (Weighted XP Breakdown, Directives, Dungeons)
│   │   ├── skills.tsx              # Skills Tab (6 Branches, 11 INT Nodes + DAG Prerequisites)
│   │   └── track.tsx               # Track Tab (Private Photo Timeline, Filters, Launchers)
│   ├── assessments/index.tsx       # Weekly Review & Physical Assessment Engine UI
│   ├── photo-presentation/index.tsx# Full-screen Chronological Transformation Slideshow UI
│   ├── photo-comparison/index.tsx  # Side-by-side & Split Before/After Comparison UI
│   ├── systems-lab/index.tsx       # SM-2 & FSRS Vault, Habit Rituals, Sealed Time Capsules & Decision Journal
│   ├── habit-matrix/index.tsx      # 99-Habit x 31-Day Week-Banded Grid Matrix
│   ├── settings/index.tsx          # Biometric Lock, SQLCipher Status & Planned Rest Protocol
│   └── backup/index.tsx            # Manual Encrypted .systembackup Export & Restore UI
├── scripts/
│   └── build-android-offline-apk.sh# Standalone offline Android APK build & verification script
├── src/
│   ├── components/
│   │   ├── HologramCard.tsx
│   │   ├── HologramSystemHeader.tsx
│   │   ├── CyberneticDiagnosticsPanel.tsx
│   │   ├── AnimatedLevelUpOverlay.tsx
│   │   ├── XpProgressBar.tsx
│   │   └── LifeBalanceRadarChart.tsx
│   ├── database/
│   │   ├── client.ts
│   │   ├── migrations/
│   │   │   ├── 001_initial_schema.ts
│   │   │   ├── 002_advanced_systems_schema.ts
│   │   │   ├── 003_android_hardening_and_matrix_schema.ts
│   │   │   └── index.ts
│   │   ├── repositories/
│   │   │   ├── playerRepository.ts
│   │   │   ├── questRepository.ts
│   │   │   ├── skillRepository.ts
│   │   │   ├── dungeonFocusRepository.ts
│   │   │   └── systemsThinkingRepository.ts
│   │   └── seed/
│   │       └── initialSeed.ts
│   ├── services/
│   │   ├── xp-engine/index.ts
│   │   ├── assessment-engine/index.ts
│   │   ├── systems-thinking-engine/index.ts
│   │   ├── photo-manager/index.ts
│   │   ├── slideshow/index.ts
│   │   ├── backup-manager/index.ts
│   │   └── notification-manager/index.ts
│   ├── hooks/useSystemState.ts
│   ├── theme/tokens.ts
│   └── types/
│       ├── domain.ts
│       └── ambient.d.ts
├── tests/
│   └── system.test.ts
├── eas.json
├── README.md
├── PROJECT_CONTEXT.md
├── CHANGELOG.md
├── DECISIONS.md
└── ROADMAP.md
```

## 7. Database Schema and Relationships
Migrations `001`, `002`, and `003` create **41 domain tables** + `schema_migrations`:
- **Migration 001 (30 Core Tables):** `player_profile`, `assessment_sessions`, `metric_entries`, `weekly_reflections`, `run_sessions`, `skill_branches`, `skill_nodes`, `skill_node_prerequisites`, `skill_progress`, `quest_templates`, `quests`, `quest_instances`, `xp_ledger` (immutable), `milestones`, `achievements`, `titles`, `photo_assets`, `photo_collections`, `photo_collection_items`, `personal_records`, `focus_sessions`, `routines`, `boss_battles`, `boss_stages`, `life_seasons`, `weekly_reports`, `decision_journal`, `rewards`, `app_settings`, `backup_history`.
- **Migration 002 (6 Cybernetic Tables):** `knowledge_vault_entries`, `time_capsules`, `habit_rituals`, `habit_ritual_logs`, `challenge_campaigns`, `system_telemetry_snapshots`.
- **Migration 003 (5 FSRS, Banister & 99-Habit Matrix Tables):** `fsrs_memory_cards`, `banister_impulse_logs`, `habit_matrix_items`, `habit_matrix_cells`, `quest_chain_links`.

## 8–26. Operational Verification, Android Build & Handoff Summary
- **Latest Verified Results (2026-11-17):**
  - `node --test tests/system.test.ts`: **14/14 tests passed (4 suites, 0 failures)**
  - `./node_modules/.bin/tsc -p tsconfig.json --noEmit`: **0 errors**
- **Android Standalone Offline APK Build:**
  - Configured via `eas.json` (`android.buildType: "apk"`, `gradleCommand: ":app:assembleRelease"`) and `./scripts/build-android-offline-apk.sh`.
- **Exact Next Recommended Action for the Next AI Assistant:**
  1. Read `PROJECT_CONTEXT.md`, `ROADMAP.md`, and `DECISIONS.md`.
  2. Run `export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH" && cd /Users/armansinha/Desktop/system-app && npm test && npm run typecheck`.
  3. Run `./scripts/build-android-offline-apk.sh` once an Android device/SDK is connected to generate and install the standalone SQLCipher-encrypted Android APK.
