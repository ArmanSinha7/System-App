# CHANGELOG.md — SYSTEM

All meaningful architectural and implementation changes to **SYSTEM** are recorded chronologically below.

---

## [1.10.0] — 2026-11-22

### Added & Maxed Out — Autonomous Shadow Expeditions, Dungeon Boss Raid Chamber, 19 Manhwa Masterworks & Hunter Arsenal Loadout Synergizer
- **Feature/Module:** Shadow Army Expeditions (`app/shadow-army/index.tsx`), Interactive Dungeon Boss Raid Chamber (`src/components/DungeonRaidModal.tsx`), Hunter Relic Arsenal (`app/inventory/index.tsx`), Sovereign Mentor Dossier Modal (`src/components/SovereignMentorDossierModal.tsx`), and Solo Leveling Illustration Asset Library (`assets/images/`).
- **What Changed:**
  - **Solo Leveling Manhwa Art Procurement (19 Authentic Illustrations):**
    - Procured and embedded 19 full-resolution manhwa illustrations:
      - `arise_monarch.png` (Sung Jin-Woo Monarch Arise Command)
      - `bellion_marshal.png` (Grand Marshal Bellion in Monarch Armor with Celestial Segmented Blade)
      - `beru_shadow_general.png` (Ant Monarch Beru radiating purple shadow mana flames)
      - `cha_haein.png` (S-Rank Hunter Cha Hae-In with Radiant Golden Sword Arcs)
      - `encrid_knight.png` (Encrid from Eternally Regressing Knight)
      - `guts_struggler.png` (Guts the Black Swordsman)
      - `igris_shadow_knight.png` (Blood-Red Commander Igris in full plate with greatsword)
      - `iron_knight.png` (Iron the Shadow Tank with colossal tower shield)
      - `jinwoo_bloodlust.png` (Sung Jin-Woo dual-wielding lightning daggers in dynamic Bloodlust posture)
      - `jinwoo_training.png` (Monastic Daily Conditioning Protocol)
      - `kaisel_wyvern.png` (Kaisel the Shadow Wyvern soaring through purple storm lightning)
      - `kamish_dragon.png` (Kamish the Ancient Red Dragon of Wrath)
      - `musashi_vagabond.png` (Miyamoto Musashi sumi-e cognitive stillness)
      - `rock_lee_effort.png` (Rock Lee Lotus of Pure Effort)
      - `saitama_conditioning.png` (Saitama Unbroken Repetition Sensei)
      - `sung_jinwoo_hero.png` (Sung Jin-Woo Shadow Monarch Hero)
      - `tank_bear.png` (Tank the Shadow Ice Bear Alpha with frost crystalline claws)
      - `thorfinn_vinland.png` (Thorfinn Vinland Saga true warrior peaceful fortitude)
      - `zoro_iron_will.png` (Roronoa Zoro Iron Will Asura)
  - **Autonomous Shadow Expeditions Matrix (`app/shadow-army/index.tsx`):**
    - Designed and implemented 4 real-world focus patrol operations:
      - *Red Gate Vanguard Patrol* (Assigned: Commander Igris | 25m focus | +150 STR XP & Obsidian Shard)
      - *Archivist Vault Extraction* (Assigned: Ant Monarch Beru | 45m focus | +280 INT XP & Logic Cipher)
      - *Stratospheric Skyway Recon* (Assigned: Shadow Wyvern Kaisel | 15m sprint | +100 AGI XP & Dragon Scale)
      - *Cosmic Sovereign Crucible* (Assigned: Grand Marshal Bellion | 60m focus | +400 Monarch XP & World-Tree Essence)
    - Integrated real-time countdown timer, 9-bar `SoundwaveVisualizer` telemetry, active progress bar, rapid test simulation trigger, and `HolographicAuraBurst` victory extraction.
    - Directly linked spoils claiming to immutable `xp_ledger` via `recordFocusSession` in `DungeonFocusRepository`.
  - **Dungeon Boss Raid Interactive Chamber (`src/components/DungeonRaidModal.tsx`):**
    - S-Rank Red Gate combat HUD with real-time Boss HP `CyberneticGauge` (1,000 HP).
    - 11-bar `SoundwaveVisualizer` battle mana equalizer and combat telemetry attack log.
    - Tactical Focus Strikes (25m Focus Sprint Strike -35% HP, Deep Work Barrage -65% HP, Shadow Squad Flank -45% HP).
    - Cinematic "ARISE" shadow extraction sequence with `HolographicAuraBurst` upon boss defeat.
    - Seamlessly integrated with `ProjectPhaseStepper.tsx` via `⚔️ ENTER RED GATE RAID` button.
  - **Hunter Arsenal Loadout Synergizer (`app/inventory/index.tsx`):**
    - Added 3-slot loadout matrix for Weapon, Artifact, and Rune Stone with real-time slot state.
    - Added glowing rarity icons for all items (`🗡️`, `🔮`, `💠`, `🧪`).
    - Seeded legendary artifacts: *Kamish's Wrath* (S-Rank Twin Dragon Daggers) and *Divine Water of Life* (Monarch Elixir).
  - **Sovereign Mentor Dossier Expansion (`src/components/SovereignMentorDossierModal.tsx`):**
    - Expanded roster to 17 master archetypes with full lore, rules, and quotes.
    - Added Cha Hae-In, Grand Marshal Bellion, Kamish the Ancient Dragon, and Kaisel the Shadow Wyvern.
  - **Quality Assurance & Verification:**
    - 100% test pass (22/22 tests across 6 test suites in 308ms).
    - 0 TypeScript errors (`tsc --noEmit`).
    - 100% English System HUD terminology. Zero Hangul / Korean characters in UI elements.

---

## [1.9.0] — 2026-11-22

### Upgraded & Holographic Overhaul — Systems Lab, 99-Habit Matrix & Weekly Physical Assessment
- **Feature/Module:** Systems Lab (`app/systems-lab/index.tsx`), 99-Habit Matrix (`app/habit-matrix/index.tsx`), Weekly Assessment (`app/assessments/index.tsx`), and Cybernetic Effect Libraries.
- **What Changed:**
  - **Systems Lab Screen (`app/systems-lab/index.tsx`):**
    - Integrated `CyberneticGridBackground` (`lineColor="rgba(119, 140, 255, 0.08)"`, `animatedGrid={true}`, `showCrosshairs={true}`, `showCoordinates={true}`) and `AnimatedManaParticles` (`particleColor="#778CFF"`, `count={15}`, `speed="slow"`).
    - Upgraded SM-2 Knowledge Vault cards: wrapped each card in `PulsingGlowBorder` (`color="#778CFF"`, `statusTag="[SM-2 MEMORY ENGINE]"`), added Ebbinghaus memory stability gauge (`CyberneticGauge`), and holographic ease factor badges (`ShimmerBadge`).
    - Added `CyberneticGauge` for Aggregate Ritual Momentum and per-ritual momentum retention curves.
    - Upgraded Future Self Time Capsules: wrapped in `PulsingGlowBorder` (`color="#F5C66A"`, `statusTag="[TIME CAPSULE: CRYPTO-LOCKED]"`), with cryptographic unlock countdown and predicted level milestone badges.
    - Upgraded Architectural Decision Journal (ADR) with high-contrast cybernetic styling, monospace status ribbons, and glowing section telemetry.
    - Wrapped Add Knowledge Card and Record Decision modals in cybernetic glow borders.
  - **99-Habit Matrix Screen (`app/habit-matrix/index.tsx`):**
    - Integrated `CyberneticGridBackground` and `AnimatedManaParticles` (`particleColor="#42BFFF"`, `count={16}`, `speed="slow"`).
    - Upgraded 99-Habit blueprint slots: wrapped each slot in `PulsingGlowBorder` with dynamic color based on completion percentage (`#34D399` for >=80%, `#42BFFF` for >=50%, `#778CFF` for >=25%, `#94A3B8` for <25%) and dynamic status tags.
    - Upgraded 31-day horizontal scroll grid with glowing active cells, week-band indicator pips, checkmark glyphs, and high-contrast styling.
    - Added `ShimmerBadge` for overall matrix completion rate (with rank tier S-E) and maximum streak milestones.
    - Added `CyberneticGauge` for monthly matrix synchronization telemetry.
  - **Weekly Assessment Screen (`app/assessments/index.tsx`):**
    - Integrated `CyberneticGridBackground` and `AnimatedManaParticles`.
    - Wrapped Physical Review card in `PulsingGlowBorder` with `statusTag="[BIOMETRIC AUDIT]"` (`color="#42BFFF"`).
    - Added `CyberneticGauge` for auto-computed BMI status with color thresholds (underweight, optimal, overweight) and Neural Energy Reserves.
    - Wrapped Life Balance Spheres in `PulsingGlowBorder` with `statusTag="[HEXAGONAL CALIBRATION]"` (`color="#A78BFA"`) and 6-axis equilibrium gauge.
    - Wrapped Qualitative Tactical Retrospective in `PulsingGlowBorder` with `statusTag="[TACTICAL RETROSPECTIVE]"`.
  - **Component Compliance & Robustness:**
    - Updated `CyberneticGauge` with `segments` prop alias, `combat_power` and `general` variants.
    - Updated `ShimmerBadge` with `text` and `crest` prop aliases.
    - Resolved React Native text pointerEvents error in `GlitchText`.
    - 100% English System HUD terminology. Zero Korean / Hangul characters.
    - All tests pass (22/22) and `tsc --noEmit` clean with 0 errors.

---

## [1.8.0] — 2026-11-22

### Added & Maxed Out — Visual Effects & Cybernetic Texture Library, Holographic Hunter License ID Card, Quick Command Deck, Segmented Energy Gauges & Flow State Visualizers
- **Feature/Module:** Visual Effects and Holographic Texture System (`src/components/effects/`), Holographic Hunter License ID Card, Tactical Quick Command Deck, Segmented Cybernetic Energy Gauges (HP/MP/STM/FTG), 40Hz Flow State Soundwave Visualizer, Shimmering Rank Badges, and Full Screen Texture Layering across Home, Player, Quests, Shadow Army, and Inventory.
- **What Changed:**
  - **Visual Effects & Texture Library (`src/components/effects/`):**
    - **`CyberneticGridBackground.tsx`:** Holographic coordinate grid background with subtle vertical/horizontal coordinate lines (0.08–0.12 opacity), glowing intersection crosshairs (`+`), and vertical sweeping scanline laser beam animated via native `translateY`.
    - **`AnimatedManaParticles.tsx`:** 60fps floating mana / ember particle engine using native `Animated.loop` with `useNativeDriver: true`. Spawns luminous motes drifting upwards with sinusoidal horizontal oscillation and fading alpha.
    - **`PulsingGlowBorder.tsx`:** Futuristic card container with 4 precision HUD targeting corner brackets (`┌ ┐ └ ┘`), midpoint reticles, animated breathing outer glow aura, and customizable status ribbon (`[ SYSTEM HUD // ONLINE ]`).
    - **`ShimmerBadge.tsx`:** Linear gradient shimmer highlight sweeping horizontally every 3.2s. Implements Hunter Rank Tiers (`E`, `D`, `C`, `B`, `A`, `S`, `MONARCH`) with rank crest glyphs (`◈`, `◆`, `▲`, `⬡`, `✦`, `★`, `👑`) and high-contrast color codes.
    - **`CyberneticGauge.tsx`:** Segmented futuristic energy bars with 10–20 discrete neon tick blocks slanted at `-22deg`, glowing active blocks, pulsing tip beacon, and formatted telemetry readouts (`value / maxValue` + percentage + status diagnostic).
    - **`HunterLicenseCard.tsx`:** Official World Hunters Association identification credential featuring holographic sheen sweep, avatar thumbnail with animated pulsing aura ring, level, rank crest, guild designation, barcode pattern, and cryptographic verification hash token (`0x9F42A1...C884`).
    - **`index.ts`:** Clean barrel export of all 6 components and TypeScript type definitions.
  - **Home Screen (`app/(tabs)/index.tsx`):**
    - Wrapped full screen in `CyberneticGridBackground` and `AnimatedManaParticles` (Cyan `#42BFFF`).
    - Integrated `HunterLicenseCard` at top right beneath `HologramSystemHeader` with live level, title, rank crest, and interactive card press navigation.
    - Added **Quick Command Deck:** Futuristic horizontal HUD command deck with micro-buttons for instant access:
      - `[ARISE]` -> Shadow Army Vault
      - `[VAULT]` -> Hunter Equipment & Artifacts
      - `[DEEP]` -> Focus Chamber Pomodoro
      - `[SURVIVE]` -> Penalty Zone 30m Sprint
      - `[99-DAYS]` -> 99-Habit Matrix
      - `[.BACKUP]` -> Encrypted SQLite Backup Archive
    - Daily Tactical Briefing upgraded with `PulsingGlowBorder` and `ShimmerBadge` for high-priority directive rewards.
    - Banister Impulse Model upgraded with 3 `CyberneticGauge` meters for Net Performance P(t), Form (TSB), and Aerobic VDOT.
  - **Player Screen (`app/(tabs)/player.tsx`):**
    - Wrapped in `CyberneticGridBackground` and `AnimatedManaParticles` (Purple `#A78BFA`).
    - Added top `HunterLicenseCard` identity window.
    - Added **Biometric Energy Matrix** featuring 4 live `CyberneticGauge` bars:
      - `HP // BIOMETRIC VITALITY` (1,000 max)
      - `MP // ARCANE MANA CAPACITY` (2,500 max)
      - `STM // AEROBIC STAMINA` (500 max)
      - `FTG // FATIGUE ACCUMULATION` (100 max)
    - Active Title Bar upgraded with `ShimmerBadge`.
  - **Attribute Distribution Card (`src/components/AttributeDistributionCard.tsx`):**
    - Upgraded with `PulsingGlowBorder` that pulses gold when unspent AP exists.
    - Added tactile energy burst animations and glowing attribute glyphs (`⚔️`, `⚡`, `👁️`, `🛡️`, `🔮`).
  - **Phased Focus Chamber (`src/components/PhasedFocusChamber.tsx`):**
    - Wrapped in `PulsingGlowBorder` with mentor's signature aura color.
    - Added `SoundwaveEqualizer`: 7 animated vertical frequency bars oscillating to simulate 40Hz cognitive gamma flow state during active sprints.
    - Upgraded mentor tag with `ShimmerBadge`.
  - **Quests Screen (`app/(tabs)/quests.tsx`):**
    - Wrapped in `CyberneticGridBackground` and `AnimatedManaParticles`.
    - Every quest card displays a `ShimmerBadge` rank badge (`E` through `S`) mapped from difficulty and priority.
    - Daily Workout Conditioning Card wrapped in `PulsingGlowBorder` with reward badges (`+100 XP`, `+3 AP`).
  - **Shadow Army & Hunter Vault (`app/shadow-army/index.tsx` & `app/inventory/index.tsx`):**
    - Overhauled with cybernetic textures, dynamic Combat Power gauges, favorite pulsing borders, and item rarity shimmer badges.
- **Tests Performed:**
  - `npm test`: **22/22 unit tests passing across 6 test suites**.
  - `npm run typecheck`: **0 errors**.
- **Implementation Complete:** Yes.

---

## [1.7.0] — 2026-11-22

### Added & Purged — 100% English HUD Purge, Full Quest Customization, Day-of-Week Scheduling, Conditioning Calibration & New Character Archetypes (Saitama & Zoro)
- **Feature/Module:** Total Non-English Text Purge (0 Hangul characters), Full Quest Customization & Editing Engine, Day-of-Week Scheduling Matrix (`scheduledDaysOfWeek`), Dynamic "Today's Directives" Filter, Customizable Daily Conditioning Targets, Animated HUD Completion Toast, and 2 New Hardworking Character Archetypes (Saitama & Roronoa Zoro).
- **What Changed:**
  - **100% English HUD Purge:**
    - Scanned entire codebase and purged 100% of Korean / Hangul characters across all UI screens, modals, cards, seed datasets, and domain repositories.
    - Replaced all foreign subtitles and headers with sleek English System HUD designations:
      - `[ MONARCH CORPS // SHADOW LEGION ]`
      - `[ INVENTORY // HUNTER VAULT ]`
      - `[ PENALTY DIRECTIVE // EMERGENCY SURVIVAL PROTOCOL ]`
      - `[ TITLE SYSTEM // HUNTER DESIGNATIONS ]`
      - `[ ATTRIBUTE DISTRIBUTION // STATUS POINTS ]`
      - `[ DAILY EVOLUTION // PREPARATION TO BECOME STRONG ]`
    - Verified 0 remaining non-English characters via automated regex scanner across all TypeScript/JavaScript files.
  - **Full Quest Customization & Editing System (`src/components/EditQuestModal.tsx`):**
    - Enabled full editing of existing quests: Title, Objectives/Description, Category, Difficulty, Effort, Priority, Goal Relevance, Base XP, and Recurrence.
    - **Day-of-Week Schedule Selector:** Interactive 7-day selector (Sun-Sat) with quick presets (`EVERY DAY`, `WEEKDAYS`, `WEEKENDS`, `CLEAR`).
    - **Zero-Tampering Mathematical Integrity:** XP is always calculated through `calculateWeightedXp({ baseXp, difficulty, effort, priority, goalRelevance })`. Raw XP cannot be arbitrarily manipulated, strictly preventing cheating while allowing full customization of scheduling and scope.
    - **Permanent Delete Capability:** Secure deletion with confirmation dialog that cleans up active and pending instances.
  - **Customizable Daily Conditioning Quotas (`src/components/CustomizeConditioningModal.tsx`):**
    - Allows personal baseline calibration of daily pushups (10-500 reps), situps (10-500 reps), squats (10-500 reps), and continuous running (0.5-50.0 km).
    - Added 4 Quick Archetype Conditioning Presets:
      - `[INITIATE HUNTER]` (50 reps • 5 km)
      - `[SAITAMA / STANDARD]` (100 reps • 10 km)
      - `[ASURA OF IRON WILL]` (150 reps • 15 km)
      - `[MONARCH OVERLORD]` (200 reps • 20 km)
    - Completion awards strictly scale to discipline protocol (+100 Global XP, +3 Unallocated AP, Stamina Refresh).
  - **Animated Sensory Feedback (`src/components/QuestCompletionToast.tsx`):**
    - Floating animated HUD toast banner utilizing spring physics, particle glow, and multi-stage haptic pulse on completing any quest or workout.
  - **Expanded Hardworking Archetype Roster (8 Archetypes Total):**
    - **Saitama — The Conditioning Sensei (`assets/images/saitama_conditioning.png`):** Monastic discipline, 100 pushups, 100 situps, 100 squats, 10km run daily without air conditioning.
    - **Roronoa Zoro — The Asura of Iron Will (`assets/images/zoro_iron_will.png`):** Unyielding grit, lifting thousand-pound weights in torrential rain with emerald green Asura aura.
  - **Quests Tab Enhancements (`app/(tabs)/quests.tsx`):**
    - Integrated Day-of-Week filter tab `TODAY'S ([DAY])` dynamically showing directives scheduled for the current weekday plus the daily workout.
    - Added `[EDIT ✏️]` and `[DEL 🗑️]` action buttons to every directive card.
    - Added Day-of-Week selector directly into the `+ ISSUE NEW DIRECTIVE` creation flow.
- **Tests Performed:**
  - `npm test`: **22/22 unit tests passing across 6 test suites** (including Milestone 10 tests).
  - `npm run typecheck`: **0 errors**.
  - `python3 regex scan`: **0 Hangul matches**.
- **Implementation Complete:** Yes.

---

## [1.6.0] — 2026-11-22

### Added — Manhwa Hardworking Character Motivation System, Sovereign Mentor Dossier & Atmospheric Blur Engine
- **Feature/Module:** High-Resolution Manhwa Character Integration (Sung Jin-woo, Encrid the Eternally Regressing Knight, Guts the Struggler, Rock Lee the Lotus of Effort), Native Atmospheric Blur Overlays, Pulsing Aura Respiration Engine, Interactive Sovereign Mentor Dossier Modal, and Cross-Phase Productivity Alignment.
- **What Changed:**
  - **Cinematic Manhwa Artwork Engine (`assets/images/`):**
    - `sung_jinwoo_hero.png` (793 KB): High-contrast portrait of Sung Jin-woo with piercing cyan eyes, dark shadow mist, and navy cybernetic aesthetic.
    - `encrid_knight.png` (923 KB): Gritty, scarred Encrid in battered plate armor with chipped steel sword on a rain-swept battlefield under flying embers.
    - `jinwoo_training.png` (943 KB): Jinwoo grinding through pushups on midnight asphalt in torrential rain under glowing blue System HUD ("Preparation to Become Strong").
    - `arise_monarch.png` (891 KB): The Shadow Monarch raising his hand commanding blue-flamed shadow knights under glowing "ARISE" typography.
    - `rock_lee_effort.png` (828 KB): Determined martial artist with bandaged hands in deep focus surrounded by emerald green Eight Gates vitality aura in a moonlit training forest.
    - `guts_struggler.png` (862 KB): The battle-hardened Struggler in dark iron armor resting the colossal Dragonslayer over his shoulder beneath an eclipse sky with swirling embers.
  - **Sovereign Mentor Dossier Modal (`src/components/SovereignMentorDossierModal.tsx`):**
    - Created interactive full-screen modal allowing hunters to explore all 6 hardworking archetypes.
    - Displays detailed psychological doctrine, real-world productivity translation, 4 tactical discipline rules, and an interactive `CYCLE MOTIVATION ↻` quote engine with haptic feedback.
    - Supports equipping any archetype as the active sovereign mentor.
  - **Hardworking Character Hero Card (`src/components/HardworkingCharacterHeroCard.tsx`):**
    - Features native `ImageBackground` atmospheric blur (`blurRadius={12}`), dark scrim gradients (`rgba(7, 11, 20, 0.84)` for 100% WCAG contrast), animated pulsing breathing aura ring (`Animated.loop`), and corner bracket accents.
    - Integrated interactive touch trigger to open the Sovereign Mentor Dossier.
  - **Phased Pomodoro Focus Chamber (`src/components/PhasedFocusChamber.tsx`):**
    - Embedded Guts the Struggler (`guts_struggler.png`) into the digital timer background with dark scrim and focus quote: *"Even if all hope is lost, keep swinging. A struggler does not yield to the darkness."*
    - Added one-tap mentor switcher allowing users to toggle between Guts, Jinwoo, Encrid, and Rock Lee during focus sessions.
  - **Daily Protocol Checklist (`src/components/DailyProtocolChecklist.tsx`):**
    - Embedded Rock Lee (`rock_lee_effort.png`) as an atmospheric motivation header for morning and evening habit consistency: *"A dropout will beat a genius through hard work. If I can't do 1,000 pushups, I will do 2,000 squats!"*
  - **Shadow Extraction Vault (`app/shadow-army/index.tsx`):**
    - Integrated `arise_monarch.png` blurred backdrop behind army statistics with quote: *"Every conquered obstacle leaves a shadow that fights for you tomorrow. Arise and conquer."*
  - **Daily Conditioning Protocol (`src/components/DailyWorkoutQuestCard.tsx`):**
    - Embedded `jinwoo_training.png` into the header banner with quote: *"Pain is the tax you pay to become unrecognizable to your past self. Pay it daily."*
  - **Quests & Dungeons Screen (`app/(tabs)/quests.tsx`):**
    - Embedded Encrid the Eternally Regressing Knight card above the Project Dungeons.
  - **Player Status Screen (`app/(tabs)/player.tsx`):**
    - Embedded Sung Jin-woo compact hero card into the Hunter Stats & AP section with live player rank and level.
- **Tests Performed:**
  - `npm test`: **20/20 unit tests passing across 5 test suites**.
  - `npm run typecheck`: **0 errors**.
  - `android/gradlew assembleDebug`: **BUILD SUCCESSFUL**.
  - Live Android 15 Emulator Verification: Screen captures and interaction tests verified across Home, Quests, Player, Shadow Army, Focus Chamber, and Mentor Dossier Modal.
- **Implementation Complete:** Yes.

---

## [1.5.0] — 2026-11-22

### Added & Overhauled — Phased Productivity Engine, Tactical Eisenhower Matrix, ADR Journal & De-Cramping Overhaul
- **Feature/Module:** Phased Operational Architecture, Tactical Eisenhower Threat Matrix, Architectural Decision Journal (ADR), Project Phase Stepper, Phased Focus Chamber with Distraction Interceptor, Daily Protocols, Spaced Repetition Active Recall Chamber, and Spacious Holographic Design System.
- **What Changed:**
  - **Tactical Eisenhower Threat Matrix (`TacticalEisenhowerMatrix.tsx`):**
    - Classified directives into 4 tactical quadrants:
      - `[ S-RANK ] QUADRANT I: CRITICAL CRISIS (URGENT & CRITICAL)`: Immediate tactical strikes, critical path blockers, Red theme (`#F87171`).
      - `[ A-RANK ] QUADRANT II: STRATEGIC DEEP WORK (NOT URGENT & HIGH LEVERAGE)`: The Sovereign Growth Zone for architecture, deliberate practice & compound skills, Cyan theme (`#42BFFF`).
      - `[ B-RANK ] QUADRANT III: RAPID MAINTENANCE (URGENT & LOW LEVERAGE)`: Maintenance and quick batch operations, Gold theme (`#F5C66A`).
      - `[ C-RANK ] QUADRANT IV: FRICTION & PERIPHERAL (NOT URGENT & LOW LEVERAGE)`: Cognitive distractions to eliminate, Muted theme (`#64748B`).
    - Added live Quadrant Load Ratio Bar and Cybernetic Feedback Advisory based on deep work percentages.
    - Integrated filter pills (`FULL 2×2 GRID`, `Q1: S-RANK`, `Q2: A-RANK`, `Q3: B-RANK`, `Q4: C-RANK`) and quick-completion execution buttons.
    - Added `THREAT MATRIX` filter pill to `app/(tabs)/quests.tsx`.
  - **Architectural Decision Journal (ADR) (`app/systems-lab/index.tsx`):**
    - Built interactive ADR management within Systems Lab to capture first-principles technical decisions, alternatives evaluated, chosen solutions, expected outcomes, and scheduled review dates.
    - Added interactive Modal to record new ADRs directly into SQLite `decision_journal` table.
  - **Project Phase Stepper Engine (`ProjectPhaseStepper.tsx`):**
    - Redesigned multi-stage boss battles & project dungeons into connected chronological milestones (e.g., Phase 1: Planning -> Phase 2: Architecture -> Phase 3: Core -> Phase 4: Audit & Release).
    - Added node pulse glow animations, locked milestone status checks, and advance buttons awarding XP transactionally.
  - **Phased Pomodoro Focus Chamber (`PhasedFocusChamber.tsx`):**
    - Structured 4-phase deep work cycles: Sprint 1 (25m) -> Recharge (5m) -> Sprint 2 (25m) -> Rest (15m).
    - Built active "Distraction Interceptor" ("Distraction Hold") allowing hunters to park intrusive impulses during flow state with +5 Discipline XP reward.
  - **Daily Protocol Checklist (`DailyProtocolChecklist.tsx`):**
    - Morning Awakening Protocol (Hydration, Mobility, Priority #1 Lock, Launch Sprint 1).
    - Evening Shutdown Protocol (Workout Verification, Zero-Inbox, Matrix Review, Tomorrow's 3 Targets).
  - **Spaced Repetition Active Recall Chamber (`SpacedRepetitionStudyModal.tsx`):**
    - Built interactive study session modal in Systems Lab with animated proof reveal and SuperMemo SM-2 grading (`Again`, `Hard`, `Good`, `Easy`).
  - **De-Cramping & Spacious Layout Tokens (`tokens.ts` & `HologramCard.tsx`):**
    - Introduced `cardPadding: 20`, `cardGap: 18`, `sectionGap: 28`.
    - Added top corner glowing cyan bracket accents on HologramCards.
    - Segmented Player tab into 3 focused views (`HUNTER STATS & AP`, `BASELINE BIOMETRICS`, `LIFE RADAR & PRs`).
- **Tests Performed:**
  - `npm test`: **20/20 tests passing across 5 test suites**.
  - `npm run typecheck`: **0 errors**.
  - `android/gradlew assembleDebug`: **BUILD SUCCESSFUL**.
  - Live Android Emulator Verification: Validated on Android 15 emulator across Home, Quests, Player, Skills, Track, Systems Lab, and Shadow Army.
- **Implementation Complete:** Yes.

---

## [1.4.0] — 2026-11-22

### Added & Hardened — Solo Leveling Systems Expansion, Standalone Offline Bundling & Android 15 Compatibility
- **Feature/Module:** Database Migration 004, Attribute Points (AP) Distribution, Shadow Army Extraction ("ARISE"), Hunter Inventory Vault, Daily Conditioning ("Preparation to Become Strong"), Penalty Zone Survival Protocol, Progressive Hunter Titles, Holographic Scanline Overlay, Quests Tab Categorization Filter, Standalone Offline JavaScript Bundling, and Android 15 Page-Size Compatibility.
- **What Changed:**
  - **Schema Version 4 (`004_solo_leveling_systems_expansion.ts`):** Added 4 new tables: `player_attribute_points` (unallocated AP, STR, AGI, PER, VIT, INT), `shadow_army_soldiers` (monarch corps, combat power, rank tier, origin feat, favorite toggle), `player_inventory_items` (weapons, armor, potions, runes, tier E-S, equip status), and `daily_workout_quest_logs` (pushups, situps, squats, running km, completion status, penalty active).
  - **Attribute Points (AP) Distribution:** Created `AttributeDistributionCard` allowing manual allocation of earned AP into STR (+0.5% power), AGI (+0.2% reaction/streak momentum), PER (+0.4% radar acuity), VIT (+0.5% endurance), and INT (+0.6% cognitive retention). Automatically awards +5 AP on Level-Up and +3 AP on Daily Workout completion.
  - **Shadow Army Extraction Vault (`app/shadow-army/index.tsx` & `ShadowArmyModal`):** Converted defeated milestones into loyal shadow soldiers via "ARISE" [일어나라] protocol with rank tiers (Knight, Elite Knight, Commander, Marshal, Grand Marshal), Combat Power (CP) calculation, and passive perk bonuses.
  - **Hunter Inventory Vault (`app/inventory/index.tsx` & `InventoryModal`):** Added inventory item management with item equipment slots and functional potion consumption (e.g., Full Recovery Potion restore).
  - **Daily Conditioning Workout Card (`DailyWorkoutQuestCard`):** Iconic Solo Leveling daily regimen ("Preparation to Become Strong: 100 Pushups, 100 Situps, 100 Squats, 10km Running") with quick increment action buttons (+10/+25/+100) and automated AP reward upon completion.
  - **Penalty Zone Protocol (`app/penalty-zone/index.tsx` & `PenaltyZoneModal`):** Implemented emergency 30-minute survival countdown protocol when daily conditioning tasks are incomplete.
  - **Progressive Hunter Titles (`TitleSelectionModal`):** Implemented rank-gated title equipping with unique passive bonuses (The Awakened, Wolf Slayer, Architect of Mind, Demon Castle Conqueror, Shadow Monarch). Fixed title persistence in `player_profile`.
  - **Haptic Vibration Engine (`src/services/haptics/index.ts`):** Offline native vibration rhythms for level-up, arise extraction, boss defeat, quest complete, and penalty alarm.
  - **Holographic Scanline HUD (`HolographicScanlines.tsx`):** Added subtle translucent horizontal scanlines and vignette for high-immersion dark sci-fi aesthetic.
  - **Quests Category Filter Bar:** Added interactive filter pills (`ALL`, `CONDITIONING`, `DIRECTIVES`, `DUNGEONS`, `FOCUS`) in `app/(tabs)/quests.tsx`.
  - **Standalone Offline Bundling & Android 15 Compatibility:** Configured `debuggableVariants = []` so the JavaScript bundle is pre-embedded inside the APK for 100% offline standalone execution without requiring Metro. Configured `useLegacyPackaging = true` and `android:extractNativeLibs="true"` to eliminate the Android 15 16 KB page-size unaligned native library warning dialog.
- **Tests Performed:**
  - `npm test`: **20/20 tests passing across 5 test suites**.
  - `npm run typecheck`: **0 errors**.
  - `android/gradlew assembleDebug`: **BUILD SUCCESSFUL**.
  - Live Android Emulator Verification: App boots and runs 100% offline without errors.
- **Implementation Complete:** Yes.

---

## [1.3.1] — 2026-11-22

### Fixed & Optimized — Expo SDK 51 Native Compatibility, Missing Peer Dependencies & Tooling Alignment
- **Feature/Module:** Expo Router Native Linking, Image Picker SDK alignment, Toolchain Compatibility, and `.gitignore` setup.
- **What Changed:**
  - **Resolved Missing Peer Dependencies:** Installed `expo-linking@~6.3.1` and `expo-constants@~16.0.2` in `package.json`. Fixed the Metro bundler crash (`Error: Unable to resolve module expo-linking from .../routing.js`) during JavaScript bundle export.
  - **Aligned SDK Dependencies:** Upgraded `expo-image-picker` from `15.0.7` to `~15.1.0` and aligned TypeScript to `~5.3.3` per Expo SDK 51 requirements.
  - **Cleaned Type Declarations:** Removed conflicting `@types/react-native` package as React Native 0.74 ships with built-in type definitions.
  - **Project Setup & Git Hygiene:** Created `.gitignore` excluding `.expo/`, `node_modules/`, `android/.gradle`, build outputs, and local SQLite test artifacts.
  - **Config Plugins in `app.json`:** Configured `expo-image-picker` with explicit offline camera and gallery permissions; ensured non-plugin modules are not erroneously declared in `plugins`.
  - **Native Compilation Verified:** Ran Android Gradle build (`assembleDebug`), successfully compiling and packaging `app-debug.apk` with all autolinked Expo modules in 14 seconds.
- **Tests Performed:**
  - `npx expo export --platform android`: **SUCCESS** (bundled 859 modules to Hermes bytecode in 812ms).
  - `npx expo-doctor`: **16/17 passed** (0 blocking errors).
  - `npm run typecheck`: **0 errors**.
  - `npm test`: **15/15 tests passing across 4 suites**.
  - `android/gradlew assembleDebug`: **BUILD SUCCESSFUL**.
- **Implementation Complete:** Yes.

---

## [1.3.0] — 2026-11-18

### Added & Resolved — Full SQLite UI Persistence, Live Screen Wiring & Gap Resolution
- **Feature/Module:** Live Offline `SystemStateProvider`, Complete 5-Tab & Modal Screen Connection to SQLite, Quest Creation UI, Focus Chamber Pomodoro Timer, Boss Defeat Interactions, Photo Camera/Gallery Capture, Life Balance Radar Calibration, and Schema Fixes.
- **What Changed:**
  - **Provider & Root Lifecycle:** Created `src/providers/SystemStateProvider.tsx` mounted globally in `app/_layout.tsx`. On startup, it transparently runs migrations 001–003, seeds initial player baseline & world state, instantiates all 7 domain repositories, and maintains reactive state snapshots across the app.
  - **Home Screen (`app/(tabs)/index.tsx`):** Wired live player level, streak, title, lifetime XP, daily tactical briefing, cybernetic diagnostics, Banister impulse model, and working "+25m Focus Chamber" button.
  - **Player Screen (`app/(tabs)/player.tsx`):** Connected baseline editor to `playerRepo.updateBaseline()` with SQLite confirmation, rendered 6 live activity branches, mapped Personal Records from SQLite, wired Life Balance Radar Chart to weekly reflection ratings, and added Assessment History audit view.
  - **Quests Screen (`app/(tabs)/quests.tsx`):** Connected active directives from `questRepo.listQuests()`, wired "EXECUTE DIRECTIVE" to transactional completion in `xp_ledger`, built an interactive "+ ISSUE NEW DIRECTIVE" custom quest modal, built an interactive 25-minute Pomodoro Focus Chamber timer, and added "DEFEAT STAGE" buttons for all multi-stage Project Dungeons and Boss Battles.
  - **Skills Screen (`app/(tabs)/skills.tsx`):** Connected 6 branch tabs (INT, STR, END, DISC, VIT, GROWTH) to live `state.nodes`, added "PRACTICE // ALLOCATE +50 XP" buttons with automated child node unlocking, and created "+ ADD CUSTOM SKILL NODE" modal.
  - **Track Screen (`app/(tabs)/track.tsx`):** Wired `expo-image-picker` for Camera capture and Gallery import, automatic EXIF GPS stripping, app-private storage copying, and a 2-column chronological photo grid with category filters, elapsed day badges, and full-screen view.
  - **Weekly Assessment (`app/assessments/index.tsx`):** Connected to `playerRepo.recordWeeklyAssessment()`, added Life Balance ratings (Academics, Career, Fitness, Discipline, Social, Personal Growth 1–10) that persist into `weekly_reflections` and feed the Player Radar Chart.
  - **Encrypted Backup (`app/backup/index.tsx`):** Wired to `backupManager.exportEncryptedBackup()` and `backupManager.restoreFromEncryptedBackup()` for real authenticated AES-256-GCM exports and atomic restores.
  - **Settings (`app/settings/index.tsx`):** Wired local biometric authentication and "ACTIVATE PLANNED REST DAY PROTOCOL" (`logPlannedRestDay()`) to preserve player streaks in SQLite.
  - **Photo Comparison & Slideshow:** Connected `app/photo-comparison/index.tsx` and `app/photo-presentation/index.tsx` to live user transformation photos with elapsed day calculations and speed controls.
  - **Schema Typo Fixed:** Renamed `unlocked_IS` to `is_unlocked` in `001_initial_schema.ts`, `initialSeed.ts`, and `questRepository.ts`.
  - **Skill Node XP Routing:** Added auto-routing of quest XP to linked `skill_node_id` in `completeQuestInstance()`.
- **Tests Performed:** Executed `npm test` (**15/15 tests passing across 4 suites**) and `npm run typecheck` (**0 errors**).
- **Implementation Complete:** Yes.

---

## [1.1.0] — 2026-11-17

### Added — Advanced Offline Systems-Thinking Engine, Migration 002 & Holographic HUD Upgrade
- **Feature/Module:** Deterministic Cybernetic Systems-Thinking Engine (`SM-2`, `ACWR`, `EWMA`, `Shannon Entropy`), Migration `002_advanced_systems_schema.ts`, Holographic HUD Header/Overlays, and Systems Lab screen.
- **What Changed:**
  - Created `src/database/migrations/002_advanced_systems_schema.ts` adding 6 new tables (`knowledge_vault_entries`, `time_capsules`, `habit_rituals`, `habit_ritual_logs`, `challenge_campaigns`, `system_telemetry_snapshots`) and bumped schema version to `2`.
  - Implemented `src/services/systems-thinking-engine/index.ts` and `src/database/repositories/systemsThinkingRepository.ts` providing SuperMemo SM-2 spaced repetition scheduling with Ebbinghaus retention curves, Acute-to-Chronic Workload Ratio (ACWR) & Bio-Cognitive Readiness feedback loops, EWMA XP velocity & level-up date forecasting, Theory-of-Constraints Shannon entropy bottleneck detection, smooth Bayesian habit momentum, and cryptographically date-locked Future Self Time Capsules.
  - Built new Solo Leveling-inspired holographic UI components (`HologramSystemHeader.tsx`, `CyberneticDiagnosticsPanel.tsx`, `AnimatedLevelUpOverlay.tsx`) and the new `app/systems-lab/index.tsx` screen.
  - Updated `BackupManagerService` to include all Migration 002 tables in encrypted `.systembackup` archives.
- **Important Files Affected:** `src/database/migrations/002_advanced_systems_schema.ts`, `src/services/systems-thinking-engine/index.ts`, `src/database/repositories/systemsThinkingRepository.ts`, `src/components/HologramSystemHeader.tsx`, `src/components/CyberneticDiagnosticsPanel.tsx`, `src/components/AnimatedLevelUpOverlay.tsx`, `app/systems-lab/index.tsx`, `app/(tabs)/index.tsx`, `tests/system.test.ts`.
- **Tests Performed:** Executed `node --test tests/system.test.ts` (**12/12 tests passed across 4 suites**) and `tsc --noEmit` (**0 errors**).
- **Implementation Complete:** Yes.

---

## [1.0.0-alpha.1] — 2026-11-17

### Added — Milestones 0–6 Core Architecture, SQLite Schema, Repositories, Services & 5-Tab Shell
- **Feature/Module:** Initial Expo TypeScript foundation, Migration `001_initial_schema.ts` (30 tables + `xp_ledger` immutability triggers), Weighted XP Engine, Player Baseline & Weekly Assessment Engine, Skill Tree DAG, Photo Manager with EXIF GPS stripping, Transformation Slideshow, Before/After Comparison, Dungeons/Bosses, and AES-256-GCM `.systembackup` archive manager.
- **Tests Performed:** 9/9 initial SQLite integration tests passed and `tsc --noEmit` passed with 0 errors.
- **Implementation Complete:** Yes.
