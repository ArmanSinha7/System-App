# SYSTEM — Personal Evolution & Productivity RPG
> **EXECUTE. IMPROVE. REMEMBER.**

**SYSTEM** is a native, 100% offline Android and iOS personal evolution operating system built with React Native, Expo Router, TypeScript, and encrypted SQLite (SQLCipher). Inspired by the progression mechanics and futuristic dark holographic interface of *Solo Leveling*, it turns real-world discipline, engineering mastery, and physical training into a permanent, verifiable RPG record.

---

## Core Architecture & Features

- **100% Offline & Private:** Zero cloud servers, zero mandatory accounts, zero AI API dependencies, and zero telemetry.
- **Weighted XP Engine:**
  $$\text{XP} = \text{round}\big(\text{BaseXP} \times (0.35D + 0.25E + 0.25P + 0.15G)\big)$$
  Includes transparent calculation breakdowns, daily microtask diminishing returns, and multi-branch XP distribution.
- **Level Progression Curve:**
  $$\text{XP}_{\text{next}} = 500 + 100 \times (\text{Current Level} - 1)$$
- **Immutable XP Ledger:** Enforced at the SQLite level with `BEFORE UPDATE` and `BEFORE DELETE` triggers plus unique idempotency keys so duplicate XP can never be awarded.
- **Player Baseline & Weekly Assessment Engine:** Tracks Height (`174 cm`), Weight (`69 kg`), auto-calculated BMI (`22.79`), Grip Strength (`80 kg` flagged as self-reported awaiting hand/equipment/protocol verification), Continuous Running (`10 min`), and Self-Satisfaction (`4/10`) without ever tying physical metrics to global XP or personal worth.
- **Six Core Branches & Interactive Skill Tree:** `STR`, `END`, `INT` (Programming Fundamentals, Python, C/C++, DSA, Mathematics, Machine Learning, Deep Learning, NLP, Generative AI, System Design, Research), `DISC`, `VIT`, and `GROWTH`.
- **Track — Transformation & Photo Chronicle:** App-private photo storage paths, automatic EXIF GPS stripping, chronological timeline filtering, Before-and-After comparison with elapsed-day calculation, and configurable Transformation Slideshow playback.
- **Project Dungeons, Boss Battles & Focus Chamber:** Multi-stage real-world boss objectives, Pomodoro focus tracking, Planned Rest Day streak protection, and deterministic Daily System Briefing.
- **Encrypted `.systembackup` Archive:** Portable manual backups encrypted with `PBKDF2-HMAC-SHA256` (100,000 iterations) + `AES-256-GCM` and verified via `SHA-256` checksums before atomic restoration.

---

## Quick Start & Verification Commands

```bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd /Users/armansinha/Desktop/system-app

# 1. Run the automated SQLite integration & unit test suite (9 tests across 3 suites)
npm test

# 2. Run strict TypeScript type checking
npm run typecheck

# 3. Start Expo development server in offline mode
npm run start
```

---

## AI Handoff Documentation

For full continuity across sessions and AI assistants, consult:
- [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md) — Primary source of truth (26 comprehensive sections)
- [`DECISIONS.md`](./DECISIONS.md) — Architectural Decision Records (ADRs)
- [`ROADMAP.md`](./ROADMAP.md) — Milestone progress and next tasks
- [`CHANGELOG.md`](./CHANGELOG.md) — Chronological implementation log
