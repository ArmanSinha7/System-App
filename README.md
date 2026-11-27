# SYSTEM — Your Real Life, Your RPG

> **EXECUTE. IMPROVE. REMEMBER.**

## ⬇️ Download and install SYSTEM RPG (Android)

**[⬇️ DOWNLOAD SYSTEM RPG APK](https://raw.githubusercontent.com/ArmanSinha7/System-App/main/SystemRPG-v1.0.0.apk)**

Want to try the app right away? Download the Android APK above and install it on your phone.

1. Open the download link on your Android device and download \`SystemRPG-v1.0.0.apk\`.
2. Open the downloaded APK from your Downloads folder.
3. Android may ask you to allow your browser or file manager to install apps from that source. Allow it for this installation, then continue.
4. Tap **Install**, wait for the installation to finish, and open **SYSTEM**.

The APK above is the Android build currently included in this repository. It is distributed directly from GitHub, not through the Play Store. The APK is for Android; it is not an iOS installation package.

---

## What is SYSTEM?

**SYSTEM** is an offline-first personal development RPG that turns your real-world goals into a progression system. It brings together productivity, learning, fitness, habits, projects, and personal reflection in one dark, futuristic interface.

Think of it as a personal status screen for real life: set goals, take on quests, earn XP, develop skills, track your progress, and build a record of the work you put in.

It is designed to make consistency more visible and meaningful—not to measure your worth by a level, streak, body metric, or score.

## The inspiration: Solo Leveling, brought into real life

The idea came from the *System* in **Solo Leveling**: the status window, daily quests, stats, skill progression, levels, titles, and dungeons.

I loved the idea of having a system that makes growth feel structured and gives you a clear view of your progress. As a **Computer Science student**, I wanted to take that fictional concept and build a practical version for everyday life—something I could actually use to manage my studies, learn technical skills, work on projects, stay consistent with training, and improve outside the classroom too.

So I started building **SYSTEM**: not a game where you fight fictional monsters, but a tool where your real work becomes your progression. A study session, a completed project milestone, a workout, a habit, or time spent learning can all become part of your journey.

The visual style and progression concept are inspired by Solo Leveling; SYSTEM is an independent personal project and is not affiliated with or endorsed by the series or its rights holders.

## What you can do with it

### 1. Player profile, levels and XP
- Maintain a player profile with your own baseline and progress.
- Earn XP by completing quests and other supported activities.
- Follow a level progression system and see your development over time.
- Distribute progress across different areas of life instead of focusing on only one metric.

### 2. Quests and daily directives
- Create your own quests with a title, description, category, difficulty, effort, priority, and XP value.
- Edit, schedule, complete, revert, or delete quests.
- Set recurring schedules and organize what matters today.
- Use project roadmaps and multi-stage objectives to break large goals into manageable steps.

### 3. Six skill branches
Build your character across six areas:

| Branch | What it represents |
| --- | --- |
| **STR — Strength** | Physical strength and resistance training |
| **END — Endurance** | Running, stamina, and cardiovascular fitness |
| **INT — Intelligence** | Programming, DSA, mathematics, AI/ML, and engineering skills |
| **DISC — Discipline** | Consistency, routines, focus, and execution |
| **VIT — Vitality** | Sleep, recovery, and sustainable energy |
| **GROWTH — Personal Growth** | Projects, communication, leadership, and life milestones |

The skill tree gives you a structured way to see the areas you are developing and the skills you want to work toward.

### 4. Dungeons, boss battles and project progression
Turn bigger goals into multi-stage challenges. Use project dungeons, boss stages, roadmap steps, and focus sessions to keep long-term work moving instead of leaving it as one enormous task.

### 5. Habit Matrix
Use the monthly habit matrix to track routines across a 31-day view. Add habits that matter to you, log completed days, review consistency, and remove entries that no longer fit your routine.

### 6. Track your transformation
Keep a private progress chronicle with photos, timeline filters, before-and-after comparisons, and slideshow playback. It is intended to help you look back at your own journey over time.

### 7. Assessments and systems-thinking tools
Review your progress through assessments and use built-in tools for focus, memory review, workload awareness, and progress forecasting. These features use local, deterministic calculations rather than depending on a cloud AI service.

### 8. Privacy and encrypted backups
- Designed to work offline after installation.
- App data is stored locally; there are no mandatory accounts or cloud sync requirements.
- The database is configured for SQLCipher encryption.
- Photos are stored in app-private storage, with location metadata stripping in the photo workflow.
- Export and restore portable \`.systembackup\` archives protected with password-based encryption and integrity checks.
- Optional local biometric authentication is available on supported devices.

---

## Make SYSTEM yours

**The starter content is only a starting point. You are not expected to follow my routine or use the same goals.**

SYSTEM is meant to be personalized around your own life. You can:

- Update the starter player profile and baseline with your own information.
- Edit or delete the quests that come with the app.
- Remove starter habits from the Habit Matrix and add your own.
- Create custom quests, recurring tasks, project steps, and dungeons.
- Choose the categories, priorities, schedules, and targets that make sense for you.

Whether you are a student, developer, athlete, creator, or simply someone trying to become more consistent, shape the system around the person you are trying to become.

## Built with

- **React Native** — cross-platform mobile application framework
- **Expo & Expo Router** — application tooling and file-based navigation
- **TypeScript** — typed application logic
- **SQLite / SQLCipher** — local persistence and encrypted database support
- **Expo Secure Store, Local Authentication, and File System** — device security and local storage integrations

## Run from source

### Requirements
- Node.js and npm
- Android Studio and Android SDK for Android development
- Xcode on macOS for iOS development

### Setup

\`\`\`bash
git clone https://github.com/ArmanSinha7/System-App.git
cd System-App
npm install
\`\`\`

### Verify the project

\`\`\`bash
npm test
npm run typecheck
\`\`\`

### Start the development server

\`\`\`bash
npm run start
\`\`\`

To run on a connected Android device or emulator:

\`\`\`bash
npm run android
\`\`\`

To run on iOS from macOS with Xcode installed:

\`\`\`bash
npm run ios
\`\`\`

For the standalone Android APK build and verification pipeline, see \`scripts/build-android-offline-apk.sh\`.

## Project documentation

- [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) — architecture, application context, and implementation details
- [DECISIONS.md](./DECISIONS.md) — architectural decisions and rationale
- [ROADMAP.md](./ROADMAP.md) — development milestones
- [CHANGELOG.md](./CHANGELOG.md) — implementation history

---

## A note from the developer

I built SYSTEM because I wanted to experience the feeling of having a real-life System: a place where my goals are visible, my efforts are recorded, and improvement feels like a journey I can actively shape.

I am a Computer Science student, and this project grew from combining that interest in building software with the motivation I got from Solo Leveling. I hope you enjoy using it—and, more importantly, make it your own.

**Your goals. Your rules. Your progression.**

---

<sub>Independent fan-inspired project. Solo Leveling and its related names and creative works belong to their respective rights holders.</sub>
