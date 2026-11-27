import type { SqlDatabaseDriver } from '../client.ts';
import type {
  PlayerMasterAttributes,
  RegressionAttempt,
  FailureAnalysis,
  RepetitionTrainingSession,
  CodexEntry,
  CodexCategory,
  RewardShopItem,
  RewardRedemption,
  CompanionRecord,
  CraftingRecipe,
  DevelopmentArc,
  CharacterClass,
} from '../../types/domain.ts';

export class RegressionCodexRepository {
  private db: SqlDatabaseDriver;
  private seededKeys = new Set<string>();

  constructor(db: SqlDatabaseDriver) {
    this.db = db;
  }

  // -------------------------------------------------------------
  // 1. Master Attributes & Player Class
  // -------------------------------------------------------------

  getMasterAttributes(): PlayerMasterAttributes {
    this.ensureMasterAttributesSeeded();
    const rows = this.db.getAll<any>(
      `SELECT * FROM player_master_attributes WHERE player_id = 'player-1' LIMIT 1;`
    );
    const r = rows[0];
    return {
      id: r.id,
      playerId: r.player_id,
      focusScore: r.focus_score,
      knowledgeScore: r.knowledge_score,
      disciplineScore: r.discipline_score,
      enduranceScore: r.endurance_score,
      craftScore: r.craft_score,
      resilienceScore: r.resilience_score,
      creativityScore: r.creativity_score,
      characterClass: r.character_class as CharacterClass,
      coinBalance: r.coin_balance,
      focusTokens: r.focus_tokens,
      learningTokens: r.learning_tokens,
      enduranceTokens: r.endurance_tokens,
      activeCompanionCode: r.active_companion_code,
      energyState: r.energy_state as 'High' | 'Moderate' | 'Low',
      updatedAt: r.updated_at,
    };
  }

  updateEnergyState(energyState: 'High' | 'Moderate' | 'Low'): PlayerMasterAttributes {
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE player_master_attributes SET energy_state = ?, updated_at = ? WHERE player_id = 'player-1';`,
      [energyState, now]
    );
    return this.getMasterAttributes();
  }

  switchCharacterClass(characterClass: CharacterClass): PlayerMasterAttributes {
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE player_master_attributes SET character_class = ?, updated_at = ? WHERE player_id = 'player-1';`,
      [characterClass, now]
    );
    return this.getMasterAttributes();
  }

  awardCoins(amount: number): number {
    this.ensureMasterAttributesSeeded();
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE player_master_attributes SET coin_balance = coin_balance + ?, updated_at = ? WHERE player_id = 'player-1';`,
      [amount, now]
    );
    return this.getMasterAttributes().coinBalance;
  }

  awardTokens(tokenType: 'focus' | 'learning' | 'endurance', amount = 1): PlayerMasterAttributes {
    this.ensureMasterAttributesSeeded();
    const colMap = {
      focus: 'focus_tokens',
      learning: 'learning_tokens',
      endurance: 'endurance_tokens',
    };
    const targetCol = colMap[tokenType];
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE player_master_attributes SET ${targetCol} = ${targetCol} + ?, updated_at = ? WHERE player_id = 'player-1';`,
      [amount, now]
    );
    return this.getMasterAttributes();
  }

  // -------------------------------------------------------------
  // 2. Regression Mode: Repeated Attempts Archive
  // -------------------------------------------------------------

  listRegressionAttempts(activityName?: string): RegressionAttempt[] {
    this.ensureDefaultRegressionSeeded();
    let sql = `SELECT * FROM regression_attempts `;
    const params: any[] = [];
    if (activityName) {
      sql += `WHERE activity_name = ? `;
      params.push(activityName);
    }
    sql += `ORDER BY attempt_date DESC, attempt_number DESC;`;

    const rows = this.db.getAll<any>(sql, params);
    return rows.map((r: any) => ({
      id: r.id,
      activityName: r.activity_name,
      skillId: r.skill_id,
      attemptNumber: r.attempt_number,
      attemptDate: r.attempt_date,
      timeSpentMinutes: r.time_spent_minutes,
      expectedOutcome: r.expected_outcome,
      actualOutcome: r.actual_outcome,
      problemsEncountered: r.problems_encountered,
      mistakesIdentified: r.mistakes_identified,
      lessonsLearned: r.lessons_learned,
      suggestedNextAttempt: r.suggested_next_attempt,
      independentSolvedCount: r.independent_solved_count,
      totalProblemsCount: r.total_problems_count,
      supportingNotes: r.supporting_notes,
      createdAt: r.created_at,
    }));
  }

  recordRegressionAttempt(input: {
    activityName: string;
    skillId?: string;
    timeSpentMinutes: number;
    expectedOutcome: string;
    actualOutcome: string;
    problemsEncountered: string;
    mistakesIdentified: string;
    lessonsLearned: string;
    suggestedNextAttempt: string;
    independentSolvedCount?: number;
    totalProblemsCount?: number;
    supportingNotes?: string;
  }): RegressionAttempt {
    const maxRow = this.db.getFirst<{ maxNum: number }>(
      'SELECT COALESCE(MAX(attempt_number), 0) as maxNum FROM regression_attempts WHERE LOWER(activity_name) = LOWER(?);',
      [input.activityName.trim()]
    );
    const attemptNumber = (maxRow?.maxNum ?? 0) + 1;
    const id = `reg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const today = now.substring(0, 10);

    this.db.run(
      `INSERT INTO regression_attempts (
        id, activity_name, skill_id, attempt_number, attempt_date, time_spent_minutes,
        expected_outcome, actual_outcome, problems_encountered, mistakes_identified,
        lessons_learned, suggested_next_attempt, independent_solved_count,
        total_problems_count, supporting_notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        input.activityName.trim(),
        input.skillId ?? null,
        attemptNumber,
        today,
        input.timeSpentMinutes,
        input.expectedOutcome.trim(),
        input.actualOutcome.trim(),
        input.problemsEncountered.trim(),
        input.mistakesIdentified.trim(),
        input.lessonsLearned.trim(),
        input.suggestedNextAttempt.trim(),
        input.independentSolvedCount ?? 0,
        input.totalProblemsCount ?? 0,
        input.supportingNotes ?? null,
        now,
      ]
    );

    // Increase resilience & craft score by 1
    this.db.run(
      `UPDATE player_master_attributes
       SET resilience_score = resilience_score + 1,
           craft_score = craft_score + 1,
           updated_at = ?
       WHERE player_id = 'player-1';`,
      [now]
    );

    return {
      id,
      activityName: input.activityName.trim(),
      skillId: input.skillId ?? null,
      attemptNumber,
      attemptDate: today,
      timeSpentMinutes: input.timeSpentMinutes,
      expectedOutcome: input.expectedOutcome.trim(),
      actualOutcome: input.actualOutcome.trim(),
      problemsEncountered: input.problemsEncountered.trim(),
      mistakesIdentified: input.mistakesIdentified.trim(),
      lessonsLearned: input.lessonsLearned.trim(),
      suggestedNextAttempt: input.suggestedNextAttempt.trim(),
      independentSolvedCount: input.independentSolvedCount ?? 0,
      totalProblemsCount: input.totalProblemsCount ?? 0,
      supportingNotes: input.supportingNotes ?? null,
      createdAt: now,
    };
  }

  // -------------------------------------------------------------
  // 3. Failure Analysis System
  // -------------------------------------------------------------

  listFailureAnalyses(): FailureAnalysis[] {
    this.ensureDefaultFailureAnalysesSeeded();
    const rows = this.db.getAll<any>(`SELECT * FROM failure_analyses ORDER BY created_at DESC;`);
    return rows.map((r: any) => ({
      id: r.id,
      missionTitle: r.mission_title,
      missionType: r.mission_type,
      targetObjective: r.target_objective,
      preventingFactors: r.preventing_factors,
      difficultyRating: r.difficulty_rating,
      lackingArea: r.lacking_area,
      lessonsLearned: r.lessons_learned,
      adjustmentsForNextAttempt: r.adjustments_for_next_attempt,
      systemEncouragement: r.system_encouragement,
      status: r.status,
      createdAt: r.created_at,
    }));
  }

  recordFailureAnalysis(input: {
    missionTitle: string;
    missionType: 'quest' | 'dungeon' | 'repetition' | 'project';
    targetObjective: string;
    preventingFactors: string;
    difficultyRating: number;
    lackingArea: 'knowledge' | 'preparation' | 'time' | 'fatigue' | 'focus';
    lessonsLearned: string;
    adjustmentsForNextAttempt: string;
  }): FailureAnalysis {
    const id = `fail_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    const encouragements = [
      'ATTEMPT TERMINATED. EXPERIENCE RETAINED. ANALYSIS AVAILABLE. A NEW ATTEMPT AWAITS.',
      'A regression is not wasted time if your technique sharpens. Stand up and strike again.',
      'Low baseline stats are merely starting data. The System preserves your effort.',
      'Defeat is an analytical input. Re-engage the target with adjusted parameters.',
    ];
    const systemEncouragement = encouragements[Math.floor(Math.random() * encouragements.length)];

    this.db.run(
      `INSERT INTO failure_analyses (
        id, mission_title, mission_type, target_objective, preventing_factors,
        difficulty_rating, lacking_area, lessons_learned, adjustments_for_next_attempt,
        system_encouragement, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'analyzed', ?);`,
      [
        id,
        input.missionTitle.trim(),
        input.missionType,
        input.targetObjective.trim(),
        input.preventingFactors.trim(),
        input.difficultyRating,
        input.lackingArea,
        input.lessonsLearned.trim(),
        input.adjustmentsForNextAttempt.trim(),
        systemEncouragement,
        now,
      ]
    );

    return {
      id,
      missionTitle: input.missionTitle.trim(),
      missionType: input.missionType,
      targetObjective: input.targetObjective.trim(),
      preventingFactors: input.preventingFactors.trim(),
      difficultyRating: input.difficultyRating,
      lackingArea: input.lackingArea,
      lessonsLearned: input.lessonsLearned.trim(),
      adjustmentsForNextAttempt: input.adjustmentsForNextAttempt.trim(),
      systemEncouragement,
      status: 'analyzed',
      createdAt: now,
    };
  }

  // -------------------------------------------------------------
  // 4. Repetition Training Sessions
  // -------------------------------------------------------------

  listRepetitionSessions(): RepetitionTrainingSession[] {
    this.ensureDefaultRepetitionSeeded();
    const rows = this.db.getAll<any>(
      `SELECT * FROM repetition_training_sessions ORDER BY created_at DESC;`
    );
    return rows.map((r: any) => ({
      id: r.id,
      skillName: r.skill_name,
      techniqueName: r.technique_name,
      targetRepetitions: r.target_repetitions,
      completedRepetitions: r.completed_repetitions,
      difficulty: r.difficulty,
      timeLimitMinutes: r.time_limit_minutes,
      timeSpentSeconds: r.time_spent_seconds,
      qualityScore: r.quality_score,
      notes: r.notes,
      createdAt: r.created_at,
    }));
  }

  recordRepetitionSession(input: {
    skillName: string;
    techniqueName: string;
    targetRepetitions: number;
    completedRepetitions: number;
    difficulty: 'easy' | 'medium' | 'hard' | 'challenging';
    timeLimitMinutes: number;
    timeSpentSeconds: number;
    qualityScore: number;
    notes?: string;
  }): RepetitionTrainingSession {
    const id = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    this.db.run(
      `INSERT INTO repetition_training_sessions (
        id, skill_name, technique_name, target_repetitions, completed_repetitions,
        difficulty, time_limit_minutes, time_spent_seconds, quality_score, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        input.skillName.trim(),
        input.techniqueName.trim(),
        input.targetRepetitions,
        input.completedRepetitions,
        input.difficulty,
        input.timeLimitMinutes,
        input.timeSpentSeconds,
        input.qualityScore,
        input.notes ?? null,
        now,
      ]
    );

    // Reward focus token if quality >= 80%
    if (input.qualityScore >= 80) {
      this.awardTokens('focus', 1);
    }

    return {
      id,
      skillName: input.skillName.trim(),
      techniqueName: input.techniqueName.trim(),
      targetRepetitions: input.targetRepetitions,
      completedRepetitions: input.completedRepetitions,
      difficulty: input.difficulty,
      timeLimitMinutes: input.timeLimitMinutes,
      timeSpentSeconds: input.timeSpentSeconds,
      qualityScore: input.qualityScore,
      notes: input.notes ?? null,
      createdAt: now,
    };
  }

  // -------------------------------------------------------------
  // 5. Knowledge Codex Library
  // -------------------------------------------------------------

  listCodexEntries(filters?: {
    category?: CodexCategory;
    subject?: string;
    searchQuery?: string;
    onlyFavorites?: boolean;
    onlyBookmarked?: boolean;
  }): CodexEntry[] {
    this.ensureDefaultCodexSeeded();
    let sql = `SELECT * FROM codex_entries WHERE 1=1 `;
    const params: any[] = [];

    if (filters?.category) {
      sql += `AND category = ? `;
      params.push(filters.category);
    }
    if (filters?.subject) {
      sql += `AND subject = ? `;
      params.push(filters.subject);
    }
    if (filters?.onlyFavorites) {
      sql += `AND is_favorite = 1 `;
    }
    if (filters?.onlyBookmarked) {
      sql += `AND is_bookmarked = 1 `;
    }
    if (filters?.searchQuery) {
      sql += `AND (title LIKE ? OR content LIKE ? OR tags LIKE ?) `;
      const q = `%${filters.searchQuery.trim()}%`;
      params.push(q, q, q);
    }

    sql += `ORDER BY is_favorite DESC, updated_at DESC;`;

    const rows = this.db.getAll<any>(sql, params);
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      category: r.category as CodexCategory,
      subject: r.subject,
      content: r.content,
      summary: r.summary,
      codeLanguage: r.code_language,
      linkedSkillId: r.linked_skill_id,
      linkedQuestId: r.linked_quest_id,
      linkedProjectId: r.linked_project_id,
      tags: JSON.parse(r.tags || '[]'),
      isFavorite: r.is_favorite === 1,
      isBookmarked: r.is_bookmarked === 1,
      flashcardPrompt: r.flashcard_prompt,
      flashcardAnswer: r.flashcard_answer,
      easeFactor: r.ease_factor,
      intervalDays: r.interval_days,
      repetitions: r.repetitions,
      nextReviewDate: r.next_review_date,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  createCodexEntry(input: {
    title: string;
    category: CodexCategory;
    subject: string;
    content: string;
    summary?: string;
    codeLanguage?: string;
    linkedSkillId?: string;
    linkedQuestId?: string;
    tags?: string[];
    flashcardPrompt?: string;
    flashcardAnswer?: string;
  }): CodexEntry {
    const id = `codex_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const tagsJson = JSON.stringify(input.tags || []);

    this.db.run(
      `INSERT INTO codex_entries (
        id, title, category, subject, content, summary, code_language,
        linked_skill_id, linked_quest_id, tags, is_favorite, is_bookmarked,
        flashcard_prompt, flashcard_answer, ease_factor, interval_days,
        repetitions, next_review_date, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, 2.5, 1, 0, ?, ?, ?);`,
      [
        id,
        input.title.trim(),
        input.category,
        input.subject.trim(),
        input.content.trim(),
        input.summary?.trim() ?? null,
        input.codeLanguage?.trim() ?? null,
        input.linkedSkillId ?? null,
        input.linkedQuestId ?? null,
        tagsJson,
        input.flashcardPrompt?.trim() ?? null,
        input.flashcardAnswer?.trim() ?? null,
        now.substring(0, 10),
        now,
        now,
      ]
    );

    // Increase knowledge attribute score
    this.db.run(
      `UPDATE player_master_attributes SET knowledge_score = knowledge_score + 1, updated_at = ? WHERE player_id = 'player-1';`,
      [now]
    );

    return {
      id,
      title: input.title.trim(),
      category: input.category,
      subject: input.subject.trim(),
      content: input.content.trim(),
      summary: input.summary?.trim() ?? null,
      codeLanguage: input.codeLanguage?.trim() ?? null,
      linkedSkillId: input.linkedSkillId ?? null,
      linkedQuestId: input.linkedQuestId ?? null,
      tags: input.tags || [],
      isFavorite: false,
      isBookmarked: false,
      flashcardPrompt: input.flashcardPrompt?.trim() ?? null,
      flashcardAnswer: input.flashcardAnswer?.trim() ?? null,
      easeFactor: 2.5,
      intervalDays: 1,
      repetitions: 0,
      nextReviewDate: now.substring(0, 10),
      createdAt: now,
      updatedAt: now,
    };
  }

  toggleCodexFavorite(entryId: string): boolean {
    const rows = this.db.getAll<any>(`SELECT is_favorite FROM codex_entries WHERE id = ?;`, [entryId]);
    if (rows.length === 0) return false;
    const newVal = rows[0].is_favorite === 1 ? 0 : 1;
    this.db.run(`UPDATE codex_entries SET is_favorite = ?, updated_at = ? WHERE id = ?;`, [
      newVal,
      new Date().toISOString(),
      entryId,
    ]);
    return newVal === 1;
  }

  toggleCodexBookmark(entryId: string): boolean {
    const rows = this.db.getAll<any>(`SELECT is_bookmarked FROM codex_entries WHERE id = ?;`, [entryId]);
    if (rows.length === 0) return false;
    const newVal = rows[0].is_bookmarked === 1 ? 0 : 1;
    this.db.run(`UPDATE codex_entries SET is_bookmarked = ?, updated_at = ? WHERE id = ?;`, [
      newVal,
      new Date().toISOString(),
      entryId,
    ]);
    return newVal === 1;
  }

  recordSpacedReview(entryId: string, qualityRating: 0 | 1 | 2 | 3 | 4 | 5): { nextReviewDate: string; intervalDays: number } {
    const rows = this.db.getAll<any>(`SELECT * FROM codex_entries WHERE id = ?;`, [entryId]);
    if (rows.length === 0) throw new Error('Codex entry not found.');
    const entry = rows[0];

    // SM-2 Spaced Repetition Formula
    let easeFactor = entry.ease_factor + (0.1 - (5 - qualityRating) * (0.08 + (5 - qualityRating) * 0.02));
    easeFactor = Math.round(easeFactor * 100) / 100;
    if (easeFactor < 1.3) easeFactor = 1.3;

    let interval = 1;
    let reps = entry.repetitions;
    if (qualityRating < 3) {
      reps = 0;
      interval = 1;
    } else {
      reps += 1;
      if (reps === 1) interval = 1;
      else if (reps === 2) interval = 6;
      else interval = Math.round(entry.interval_days * easeFactor);
    }

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);
    const nextReviewDate = nextDate.toISOString().substring(0, 10);
    const now = new Date().toISOString();

    this.db.run(
      `UPDATE codex_entries
       SET ease_factor = ?, interval_days = ?, repetitions = ?, next_review_date = ?, updated_at = ?
       WHERE id = ?;`,
      [easeFactor, interval, reps, nextReviewDate, now, entryId]
    );

    return { nextReviewDate, intervalDays: interval };
  }

  // -------------------------------------------------------------
  // 6. Real-Life Reward Shop & Economy
  // -------------------------------------------------------------

  listRewardShopItems(): RewardShopItem[] {
    this.ensureDefaultRewardsSeeded();
    const rows = this.db.getAll<any>(`SELECT * FROM reward_shop_items ORDER BY coin_cost ASC;`);
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      coinCost: r.coin_cost,
      category: r.category,
      iconEmoji: r.icon_emoji,
      isCustom: r.is_custom === 1,
      createdAt: r.created_at,
    }));
  }

  createCustomReward(input: {
    title: string;
    description: string;
    coinCost: number;
    category?: 'recreation' | 'entertainment' | 'treat' | 'hobby' | 'custom';
    iconEmoji?: string;
  }): RewardShopItem {
    const id = `rew_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();

    this.db.run(
      `INSERT INTO reward_shop_items (id, title, description, coin_cost, category, icon_emoji, is_custom, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?);`,
      [
        id,
        input.title.trim(),
        input.description.trim(),
        input.coinCost,
        input.category ?? 'custom',
        input.iconEmoji ?? '🎁',
        now,
      ]
    );

    return {
      id,
      title: input.title.trim(),
      description: input.description.trim(),
      coinCost: input.coinCost,
      category: input.category ?? 'custom',
      iconEmoji: input.iconEmoji ?? '🎁',
      isCustom: true,
      createdAt: now,
    };
  }

  redeemReward(rewardId: string, notes?: string): { success: boolean; balanceRemaining: number; rewardTitle: string } {
    return this.db.transaction(() => {
      const rewardRows = this.db.getAll<any>(`SELECT * FROM reward_shop_items WHERE id = ?;`, [rewardId]);
      if (rewardRows.length === 0) throw new Error('Reward item not found.');
      const reward = rewardRows[0];

      const profile = this.getMasterAttributes();
      if (profile.coinBalance < reward.coin_cost) {
        throw new Error(`Insufficient coins. Required: ${reward.coin_cost}, Available: ${profile.coinBalance}`);
      }

      const redemptionId = `red_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const now = new Date().toISOString();

      this.db.run(
        `INSERT INTO reward_redemptions (id, reward_id, reward_title, coins_spent, redeemed_at, notes)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [redemptionId, reward.id, reward.title, reward.coin_cost, now, notes ?? null]
      );

      this.db.run(
        `UPDATE player_master_attributes SET coin_balance = coin_balance - ?, updated_at = ? WHERE player_id = 'player-1';`,
        [reward.coin_cost, now]
      );

      return {
        success: true,
        balanceRemaining: profile.coinBalance - reward.coin_cost,
        rewardTitle: reward.title,
      };
    });
  }

  listRedemptions(): RewardRedemption[] {
    const rows = this.db.getAll<any>(`SELECT * FROM reward_redemptions ORDER BY redeemed_at DESC;`);
    return rows.map((r: any) => ({
      id: r.id,
      rewardId: r.reward_id,
      rewardTitle: r.reward_title,
      coinsSpent: r.coins_spent,
      redeemedAt: r.redeemed_at,
      notes: r.notes,
    }));
  }

  // -------------------------------------------------------------
  // 7. Companion System (4 Original Evolving Companions)
  // -------------------------------------------------------------

  listCompanions(): CompanionRecord[] {
    this.ensureDefaultCompanionsSeeded();
    const rows = this.db.getAll<any>(`SELECT * FROM companions ORDER BY evolution_stage DESC;`);
    return rows.map((r: any) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      domain: r.domain,
      evolutionStage: r.evolution_stage,
      affinityPoints: r.affinity_points,
      perkDescription: r.perk_description,
      dialogueQuote: r.dialogue_quote,
      avatarAsset: r.avatar_asset,
      unlockedAt: r.unlocked_at,
    }));
  }

  evolveCompanion(code: string): CompanionRecord {
    const rows = this.db.getAll<any>(`SELECT * FROM companions WHERE code = ?;`, [code]);
    if (rows.length === 0) throw new Error('Companion not found.');
    const c = rows[0];
    if (c.evolution_stage >= 3) throw new Error('Companion is already at maximum Sovereign evolution stage.');

    const newStage = c.evolution_stage + 1;
    this.db.run(`UPDATE companions SET evolution_stage = ? WHERE code = ?;`, [newStage, code]);
    const updatedRow = this.db.getFirst<any>(`SELECT * FROM companions WHERE code = ?;`, [code])!;
    return {
      id: updatedRow.id,
      code: updatedRow.code,
      name: updatedRow.name,
      domain: updatedRow.domain,
      evolutionStage: updatedRow.evolution_stage,
      affinityPoints: updatedRow.affinity_points,
      perkDescription: updatedRow.perk_description,
      dialogueQuote: updatedRow.dialogue_quote,
      avatarAsset: updatedRow.avatar_asset,
      unlockedAt: updatedRow.unlocked_at,
    };
  }

  setActiveCompanion(code: 'observer' | 'archivist' | 'vanguard' | 'architect'): void {
    this.ensureMasterAttributesSeeded();
    this.db.run(
      `UPDATE player_master_attributes SET active_companion_code = ?, updated_at = ? WHERE player_id = 'player-1';`,
      [code, new Date().toISOString()]
    );
  }

  addCompanionAffinity(code: string, points: number): CompanionRecord {
    this.ensureDefaultCompanionsSeeded();
    this.db.run(`UPDATE companions SET affinity_points = affinity_points + ? WHERE code = ?;`, [points, code]);
    const updatedRow = this.db.getFirst<any>(`SELECT * FROM companions WHERE code = ?;`, [code])!;
    return {
      id: updatedRow.id,
      code: updatedRow.code,
      name: updatedRow.name,
      domain: updatedRow.domain,
      evolutionStage: updatedRow.evolution_stage,
      affinityPoints: updatedRow.affinity_points,
      perkDescription: updatedRow.perk_description,
      dialogueQuote: updatedRow.dialogue_quote,
      avatarAsset: updatedRow.avatar_asset,
      unlockedAt: updatedRow.unlocked_at,
    };
  }

  // -------------------------------------------------------------
  // 8. Crafting System: Achievement Token Relics
  // -------------------------------------------------------------

  listCraftingRecipes(): CraftingRecipe[] {
    this.ensureDefaultCraftingSeeded();
    const rows = this.db.getAll<any>(`SELECT * FROM crafting_recipes ORDER BY is_crafted DESC, rarity DESC;`);
    return rows.map((r: any) => ({
      id: r.id,
      relicName: r.relic_name,
      relicType: r.relic_type,
      rarity: r.rarity,
      requiredFocusTokens: r.required_focus_tokens,
      requiredLearningTokens: r.required_learning_tokens,
      requiredEnduranceTokens: r.required_endurance_tokens,
      perkEffect: r.perk_effect,
      isCrafted: r.is_crafted === 1,
      craftedAt: r.crafted_at,
    }));
  }

  craftRelic(recipeId: string): { success: boolean; relicName: string } {
    return this.db.transaction(() => {
      const recipeRows = this.db.getAll<any>(`SELECT * FROM crafting_recipes WHERE id = ?;`, [recipeId]);
      if (recipeRows.length === 0) throw new Error('Crafting recipe not found.');
      const recipe = recipeRows[0];
      if (recipe.is_crafted === 1) throw new Error('Relic is already crafted and in possession.');

      const profile = this.getMasterAttributes();
      if (
        profile.focusTokens < recipe.required_focus_tokens ||
        profile.learningTokens < recipe.required_learning_tokens ||
        profile.enduranceTokens < recipe.required_endurance_tokens
      ) {
        throw new Error('Insufficient achievement tokens to forge this relic.');
      }

      const now = new Date().toISOString();
      this.db.run(
        `UPDATE player_master_attributes
         SET focus_tokens = focus_tokens - ?,
             learning_tokens = learning_tokens - ?,
             endurance_tokens = endurance_tokens - ?,
             updated_at = ?
         WHERE player_id = 'player-1';`,
        [
          recipe.required_focus_tokens,
          recipe.required_learning_tokens,
          recipe.required_endurance_tokens,
          now,
        ]
      );

      this.db.run(`UPDATE crafting_recipes SET is_crafted = 1, crafted_at = ? WHERE id = ?;`, [
        now,
        recipeId,
      ]);

      return { success: true, relicName: recipe.relic_name };
    });
  }

  createCustomCraftingRecipe(input: {
    relicName: string;
    relicType: 'relic' | 'emblem' | 'crest' | 'cosmetic';
    rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
    requiredFocusTokens: number;
    requiredLearningTokens: number;
    requiredEnduranceTokens: number;
    perkEffect: string;
  }): CraftingRecipe {
    const id = `craft_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    this.db.run(
      `INSERT INTO crafting_recipes (
        id, relic_name, relic_type, rarity, required_focus_tokens,
        required_learning_tokens, required_endurance_tokens, perk_effect, is_crafted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0);`,
      [
        id,
        input.relicName.trim(),
        input.relicType,
        input.rarity,
        input.requiredFocusTokens,
        input.requiredLearningTokens,
        input.requiredEnduranceTokens,
        input.perkEffect.trim(),
      ]
    );

    return {
      id,
      relicName: input.relicName.trim(),
      relicType: input.relicType,
      rarity: input.rarity,
      requiredFocusTokens: input.requiredFocusTokens,
      requiredLearningTokens: input.requiredLearningTokens,
      requiredEnduranceTokens: input.requiredEnduranceTokens,
      perkEffect: input.perkEffect.trim(),
      isCrafted: false,
      craftedAt: null,
    };
  }

  // -------------------------------------------------------------
  // 9. Development Arcs & Seasons
  // -------------------------------------------------------------

  listDevelopmentArcs(): DevelopmentArc[] {
    this.ensureDefaultArcsSeeded();
    const rows = this.db.getAll<any>(`SELECT * FROM development_arcs ORDER BY start_date DESC;`);
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      theme: r.theme,
      durationDays: r.duration_days,
      startDate: r.start_date,
      targetEndDate: r.target_end_date,
      status: r.status,
      goals: JSON.parse(r.goals_json || '[]'),
      milestones: JSON.parse(r.milestones_json || '[]'),
      endOfArcReview: r.end_of_arc_review,
      completedAt: r.completed_at,
      createdAt: r.created_at,
    }));
  }

  createDevelopmentArc(input: {
    title: string;
    theme: 'Discipline' | 'Developer' | 'Research' | 'Fitness' | 'Examination' | 'Custom';
    durationDays: 7 | 30 | 60 | 90 | 120;
    goals: string[];
    milestones: string[];
  }): DevelopmentArc {
    const id = `arc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();
    const startDate = now.toISOString().substring(0, 10);
    const endDate = new Date(now.getTime() + input.durationDays * 86400000).toISOString().substring(0, 10);
    const nowIso = now.toISOString();

    this.db.run(
      `INSERT INTO development_arcs (
        id, title, theme, duration_days, start_date, target_end_date,
        status, goals_json, milestones_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?);`,
      [
        id,
        input.title.trim(),
        input.theme,
        input.durationDays,
        startDate,
        endDate,
        JSON.stringify(input.goals),
        JSON.stringify(input.milestones),
        nowIso,
      ]
    );

    return {
      id,
      title: input.title.trim(),
      theme: input.theme,
      durationDays: input.durationDays,
      startDate,
      targetEndDate: endDate,
      status: 'active',
      goals: input.goals,
      milestones: input.milestones,
      createdAt: nowIso,
    };
  }

  private mapArcRow(r: any): DevelopmentArc {
    return {
      id: r.id,
      title: r.title,
      theme: r.theme,
      durationDays: r.duration_days,
      startDate: r.start_date,
      targetEndDate: r.target_end_date,
      status: r.status,
      goals: JSON.parse(r.goals_json || '[]'),
      milestones: JSON.parse(r.milestones_json || '[]'),
      endOfArcReview: r.end_of_arc_review,
      createdAt: r.created_at,
      completedAt: r.completed_at,
    };
  }

  completeDevelopmentArc(arcId: string, reviewText = ''): DevelopmentArc {
    const now = new Date().toISOString();
    this.db.run(
      `UPDATE development_arcs SET status = 'completed', end_of_arc_review = ?, completed_at = ? WHERE id = ?;`,
      [reviewText ? reviewText.trim() : 'Development Arc successfully concluded.', now, arcId]
    );
    const row = this.db.getFirst<any>('SELECT * FROM development_arcs WHERE id = ?;', [arcId]);
    if (!row) throw new Error('Development arc not found.');
    return this.mapArcRow(row);
  }

  updateDevelopmentArc(
    arcId: string,
    updates: { goals?: string[]; milestones?: string[]; title?: string }
  ): DevelopmentArc {
    const existingRow = this.db.getFirst<any>('SELECT * FROM development_arcs WHERE id = ?;', [arcId]);
    if (!existingRow) throw new Error('Development arc not found.');
    const existing = this.mapArcRow(existingRow);

    const newGoals = updates.goals !== undefined ? JSON.stringify(updates.goals) : JSON.stringify(existing.goals);
    const newMilestones = updates.milestones !== undefined ? JSON.stringify(updates.milestones) : JSON.stringify(existing.milestones);
    const newTitle = updates.title !== undefined ? updates.title.trim() : existing.title;

    this.db.run(
      `UPDATE development_arcs SET goals_json = ?, milestones_json = ?, title = ? WHERE id = ?;`,
      [newGoals, newMilestones, newTitle, arcId]
    );
    const updatedRow = this.db.getFirst<any>('SELECT * FROM development_arcs WHERE id = ?;', [arcId])!;
    return this.mapArcRow(updatedRow);
  }

  deleteRegressionAttempt(id: string): void {
    this.db.run('DELETE FROM regression_attempts WHERE id = ?', [id]);
  }

  deleteFailureAnalysis(id: string): void {
    this.db.run('DELETE FROM failure_analyses WHERE id = ?', [id]);
  }

  deleteRepetitionSession(id: string): void {
    this.db.run('DELETE FROM repetition_training_sessions WHERE id = ?', [id]);
  }

  deleteCodexEntry(id: string): void {
    this.db.run('DELETE FROM codex_entries WHERE id = ?', [id]);
  }

  deleteRewardItem(id: string): void {
    this.db.run('DELETE FROM reward_shop_items WHERE id = ?', [id]);
  }

  deleteRedemption(id: string): void {
    this.db.run('DELETE FROM reward_redemptions WHERE id = ?', [id]);
  }

  deleteCraftingRecipe(id: string): void {
    this.db.run('DELETE FROM crafting_recipes WHERE id = ?', [id]);
  }

  deleteDevelopmentArc(id: string): void {
    this.db.run('DELETE FROM development_arcs WHERE id = ?', [id]);
  }

  // -------------------------------------------------------------
  // Seed Defaults
  // -------------------------------------------------------------

  private ensureMasterAttributesSeeded(): void {
    if (this.seededKeys.has('master_attrs')) return;
    this.seededKeys.add('master_attrs');
    const rows = this.db.getAll<any>(`SELECT id FROM player_master_attributes WHERE player_id = 'player-1';`);
    if (rows.length === 0) {
      this.db.run(
        `INSERT INTO player_master_attributes (
          id, player_id, focus_score, knowledge_score, discipline_score,
          endurance_score, craft_score, resilience_score, creativity_score,
          character_class, coin_balance, focus_tokens, learning_tokens,
          endurance_tokens, active_companion_code, energy_state, updated_at
        ) VALUES ('attrs_player-1', 'player-1', 45, 52, 60, 48, 55, 65, 42, 'Engineer', 250, 12, 8, 5, 'observer', 'High', ?);`,
        [new Date().toISOString()]
      );
    }
  }

  private ensureDefaultCodexSeeded(): void {
    if (this.seededKeys.has('codex')) return;
    this.seededKeys.add('codex');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM codex_entries;`);
    if (count[0]?.count > 0) return;

    const defaultCodex = [
      {
        id: 'codex_ebbinghaus',
        title: 'Ebbinghaus Forgetting Curve & Spaced Repetition',
        category: 'concepts',
        subject: 'Cognitive Science',
        content: 'Memory retention decays exponentially without systematic recall intervals. Optimal review anchors: Day 1, Day 3, Day 7, Day 16, Day 35.',
        summary: 'Exponential memory decay stabilization through spaced repetition intervals.',
        tags: ['memory', 'study', 'fsrs', 'sm2'],
        prompt: 'What happens to cognitive memory retention without scheduled recall sessions?',
        answer: 'Memory decays along an exponential curve, losing ~70% of retention within 48 hours without reinforcement.',
      },
      {
        id: 'codex_dsa_dp',
        title: 'Dynamic Programming: State Space Reduction',
        category: 'snippets',
        subject: 'Computer Science',
        content: 'When solving 2D grid DP problems (e.g. Unique Paths), if dp[i][j] only relies on dp[i-1][j] and dp[i][j-1], compress the 2D matrix into a 1D running array of size O(N).',
        summary: 'Reducing O(M*N) memory complexity down to O(N) via rolling row buffer.',
        codeLanguage: 'typescript',
        tags: ['dsa', 'algorithms', 'dp', 'space-optimization'],
        prompt: 'How do you reduce DP space from O(M*N) to O(N)?',
        answer: 'Maintain only the previous row/state in a 1D rolling array since transitions only depend on the immediate prior level.',
      },
      {
        id: 'codex_banister',
        title: 'Banister Impulse-Response Fitness-Fatigue Equilibrium',
        category: 'formulas',
        subject: 'Exercise Physiology',
        content: 'P(t) = P0 + k1 * integral(w(s) * e^(-(t-s)/tau1)) - k2 * integral(w(s) * e^(-(t-s)/tau2)). Fitness decays slowly (tau1 = 45d); fatigue decays rapidly (tau2 = 15d).',
        summary: 'Mathematical modeling of physiological adaptation and supercompensation.',
        tags: ['fitness', 'banister', 'recovery', 'stamina'],
        prompt: 'Why does supercompensation occur after a taper in the Banister model?',
        answer: 'Because fatigue decays ~3x faster (tau2=15d) than fitness (tau1=45d), leaving net performance P(t) peaking after fatigue clears.',
      },
    ];

    const now = new Date().toISOString();
    for (const c of defaultCodex) {
      this.db.run(
        `INSERT INTO codex_entries (
          id, title, category, subject, content, summary, code_language,
          tags, is_favorite, is_bookmarked, flashcard_prompt, flashcard_answer,
          ease_factor, interval_days, repetitions, next_review_date, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, 2.5, 3, 1, ?, ?, ?);`,
        [
          c.id,
          c.title,
          c.category,
          c.subject,
          c.content,
          c.summary,
          c.codeLanguage ?? null,
          JSON.stringify(c.tags),
          c.prompt,
          c.answer,
          now.substring(0, 10),
          now,
          now,
        ]
      );
    }
  }

  private ensureDefaultRewardsSeeded(): void {
    if (this.seededKeys.has('rewards')) return;
    this.seededKeys.add('rewards');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM reward_shop_items;`);
    if (count[0]?.count > 0) return;

    const defaultRewards = [
      {
        id: 'rew_gaming',
        title: '60 Minutes Uninterrupted Gaming Session',
        description: 'Guild-approved leisure time without guilt after completing all daily quests.',
        coinCost: 50,
        category: 'entertainment',
        iconEmoji: '🎮',
      },
      {
        id: 'rew_coffee',
        title: 'Artisanal Espresso & Cafe Study Block',
        description: 'Treat yourself to high-quality coffee during your next deep work sprint.',
        coinCost: 35,
        category: 'treat',
        iconEmoji: '☕',
      },
      {
        id: 'rew_book',
        title: 'Purchase a New Hardcover Technical Book',
        description: 'Invest in real-world knowledge for your personal library.',
        coinCost: 120,
        category: 'hobby',
        iconEmoji: '📚',
      },
      {
        id: 'rew_movie',
        title: 'Evening Cinema Feature or Documentary',
        description: 'Recharge cognitive stamina with complete relaxation.',
        coinCost: 65,
        category: 'entertainment',
        iconEmoji: '🎬',
      },
    ];

    const now = new Date().toISOString();
    for (const r of defaultRewards) {
      this.db.run(
        `INSERT INTO reward_shop_items (id, title, description, coin_cost, category, icon_emoji, is_custom, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, ?);`,
        [r.id, r.title, r.description, r.coinCost, r.category, r.iconEmoji, now]
      );
    }
  }

  private ensureDefaultCompanionsSeeded(): void {
    if (this.seededKeys.has('companions')) return;
    this.seededKeys.add('companions');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM companions;`);
    if (count[0]?.count > 0) return;

    const defaultCompanions = [
      {
        id: 'comp_observer',
        code: 'observer',
        name: 'The Observer',
        domain: 'Concentration',
        evolutionStage: 1,
        affinityPoints: 85,
        perkDescription: '+15% Distraction Shield duration & cognitive focus flow alert.',
        dialogueQuote: '"Silence the external chatter. Your attention is your only non-renewable mana."',
        avatarAsset: 'companion_observer.png',
      },
      {
        id: 'comp_archivist',
        code: 'archivist',
        name: 'The Archivist',
        domain: 'Knowledge',
        evolutionStage: 1,
        affinityPoints: 60,
        perkDescription: '+20% Memory stability on Knowledge Codex flashcards & SM-2 reviews.',
        dialogueQuote: '"Every theorem committed to memory is a permanent brick in your sovereign fortress."',
        avatarAsset: 'companion_archivist.png',
      },
      {
        id: 'comp_vanguard',
        code: 'vanguard',
        name: 'The Vanguard',
        domain: 'Endurance',
        evolutionStage: 2,
        affinityPoints: 120,
        perkDescription: '+15% Physical conditioning XP & Banister recovery impulse acceleration.',
        dialogueQuote: '"The body will complain long before it breaks. Take one more stride."',
        avatarAsset: 'companion_vanguard.png',
      },
      {
        id: 'comp_architect',
        code: 'architect',
        name: 'The Architect',
        domain: 'Creation',
        evolutionStage: 1,
        affinityPoints: 45,
        perkDescription: '+25% Project Dungeon phase progress & clean modular codebase bonus.',
        dialogueQuote: '"Design with intention, test with rigor, and ship with sovereign confidence."',
        avatarAsset: 'companion_architect.png',
      },
    ];

    const now = new Date().toISOString();
    for (const c of defaultCompanions) {
      this.db.run(
        `INSERT INTO companions (id, code, name, domain, evolution_stage, affinity_points, perk_description, dialogue_quote, avatar_asset, unlocked_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [c.id, c.code, c.name, c.domain, c.evolutionStage, c.affinityPoints, c.perkDescription, c.dialogueQuote, c.avatarAsset, now]
      );
    }
  }

  private ensureDefaultCraftingSeeded(): void {
    if (this.seededKeys.has('crafting')) return;
    this.seededKeys.add('crafting');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM crafting_recipes;`);
    if (count[0]?.count > 0) return;

    const defaultRecipes = [
      {
        id: 'craft_focus_relic',
        relicName: 'Relic of Monastic Concentration',
        relicType: 'relic',
        rarity: 'Epic',
        requiredFocusTokens: 5,
        requiredLearningTokens: 2,
        requiredEnduranceTokens: 1,
        perkEffect: 'Passive +25% Focus Session stamina durability and distraction immunity.',
      },
      {
        id: 'craft_scholar_emblem',
        relicName: "Grand Scholar's Golden Crest",
        relicType: 'emblem',
        rarity: 'Legendary',
        requiredFocusTokens: 3,
        requiredLearningTokens: 8,
        requiredEnduranceTokens: 2,
        perkEffect: 'Unlocks advanced FSRS DSR curve optimization across all Codex knowledge cards.',
      },
      {
        id: 'craft_endurance_sigil',
        relicName: 'Sigil of the Undying Vanguard',
        relicType: 'crest',
        rarity: 'Mythic',
        requiredFocusTokens: 4,
        requiredLearningTokens: 3,
        requiredEnduranceTokens: 10,
        perkEffect: 'Grants 100% streak shield protection against acute fatigue emergencies.',
      },
    ];

    for (const cr of defaultRecipes) {
      this.db.run(
        `INSERT INTO crafting_recipes (
          id, relic_name, relic_type, rarity, required_focus_tokens,
          required_learning_tokens, required_endurance_tokens, perk_effect, is_crafted
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0);`,
        [
          cr.id,
          cr.relicName,
          cr.relicType,
          cr.rarity,
          cr.requiredFocusTokens,
          cr.requiredLearningTokens,
          cr.requiredEnduranceTokens,
          cr.perkEffect,
        ]
      );
    }
  }

  private ensureDefaultArcsSeeded(): void {
    if (this.seededKeys.has('arcs')) return;
    this.seededKeys.add('arcs');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM development_arcs;`);
    if (count[0]?.count > 0) return;

    const now = new Date();
    const startDate = now.toISOString().substring(0, 10);
    const endDate = new Date(now.getTime() + 60 * 86400000).toISOString().substring(0, 10);
    const nowIso = now.toISOString();

    const initialArc = {
      id: 'arc_sovereign_discipline',
      title: 'The Sovereign Discipline & Systems Mastery Arc',
      theme: 'Discipline',
      durationDays: 60,
      startDate,
      targetEndDate: endDate,
      goals: [
        'Complete 100 deep work focus sprints with zero unauthorized context switching',
        'Master 15 advanced dynamic programming and system design techniques',
        'Maintain a 30-day unbroken physical conditioning habit matrix',
        'Build and deploy a full-scale offline-first production architecture',
      ],
      milestones: [
        'Phase 1: Foundational Routine Calibration (Day 1 - 15)',
        'Phase 2: High-Load Deep Work Ramp-Up (Day 16 - 35)',
        'Phase 3: Relentless Repetition & Failure Audits (Day 36 - 50)',
        'Phase 4: Sovereign Mastery & Final Synthesis (Day 51 - 60)',
      ],
    };

    this.db.run(
      `INSERT INTO development_arcs (
        id, title, theme, duration_days, start_date, target_end_date,
        status, goals_json, milestones_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?);`,
      [
        initialArc.id,
        initialArc.title,
        initialArc.theme,
        initialArc.durationDays,
        initialArc.startDate,
        initialArc.targetEndDate,
        JSON.stringify(initialArc.goals),
        JSON.stringify(initialArc.milestones),
        nowIso,
      ]
    );
  }

  private ensureDefaultRegressionSeeded(): void {
    if (this.seededKeys.has('regression')) return;
    this.seededKeys.add('regression');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM regression_attempts;`);
    if (count[0]?.count > 0) return;

    const defaultAttempts = [
      {
        id: 'reg_dp_1',
        activityName: 'Dynamic Programming Practice',
        skillId: 'dsa_dp',
        attemptNumber: 1,
        attemptDate: '2026-11-20',
        timeSpentMinutes: 45,
        expectedOutcome: 'Solve LeetCode #72 Edit Distance within 30 minutes without looking at editorial.',
        actualOutcome: 'Failed to formulate 2D recurrence relation. Looked at hints at minute 35.',
        problemsEncountered: 'State definition confusion between insertion vs deletion operations in matrix.',
        mistakesIdentified: 'Jumped straight to code without drawing 3x3 DP state matrix on paper first.',
        lessonsLearned: 'Always visualize base cases dp[0][j] and dp[i][0] before writing nested loops.',
        suggestedNextAttempt: 'Re-attempt Edit Distance from blank buffer using rolling 1D array optimization.',
        independentSolvedCount: 0,
        totalProblemsCount: 1,
        supportingNotes: 'Initial baseline attempt. Resistance encountered at state transitions.',
        createdAt: '2026-11-20T14:30:00.000Z',
      },
      {
        id: 'reg_dp_2',
        activityName: 'Dynamic Programming Practice',
        skillId: 'dsa_dp',
        attemptNumber: 2,
        attemptDate: '2026-11-21',
        timeSpentMinutes: 28,
        expectedOutcome: 'Solve Edit Distance completely independently in under 30 minutes.',
        actualOutcome: 'Accepted on first submission in 28 minutes. 100% memory efficiency achieved.',
        problemsEncountered: 'Off-by-one index boundary check on initial base string length.',
        mistakesIdentified: 'Minor string 0-index vs DP 1-index boundary mismatch.',
        lessonsLearned: '1D rolling buffer requires saving previous diagonal value in a temporary variable.',
        suggestedNextAttempt: 'Tackle #1143 Longest Common Subsequence to reinforce 2D state transitions.',
        independentSolvedCount: 1,
        totalProblemsCount: 1,
        supportingNotes: 'Second attempt: Technique crystallized. Full independent solve.',
        createdAt: '2026-11-21T16:00:00.000Z',
      },
      {
        id: 'reg_run_1',
        activityName: '10km Endurance Run',
        skillId: 'endurance_running',
        attemptNumber: 1,
        attemptDate: '2026-11-19',
        timeSpentMinutes: 58,
        expectedOutcome: 'Maintain sub-5:15/km pace for full 10km distance without stopping.',
        actualOutcome: 'Completed in 58:20 (5:50/km pace). Had to walk 400m at km 7.5.',
        problemsEncountered: 'Severe quad fatigue and elevated heart rate in zone 5 after km 6.',
        mistakesIdentified: 'Started first 3km too fast at 4:45/km instead of disciplined negative split pacing.',
        lessonsLearned: 'Pacing is discipline, not ego. Aerobic threshold must be respected in early kilometers.',
        suggestedNextAttempt: 'Lock pace at 5:30/km for first 5km, then accelerate gradually if heart rate remains stable.',
        independentSolvedCount: 0,
        totalProblemsCount: 1,
        supportingNotes: 'Distance achieved, but pace discipline failed. Regression analysis mandatory.',
        createdAt: '2026-11-19T07:15:00.000Z',
      },
      {
        id: 'reg_run_2',
        activityName: '10km Endurance Run',
        skillId: 'endurance_running',
        attemptNumber: 2,
        attemptDate: '2026-11-22',
        timeSpentMinutes: 52,
        expectedOutcome: 'Sub-53:00 completion with strict negative split pacing and zero walking stops.',
        actualOutcome: 'Completed in 52:10 (5:13/km average). Zero stops, strong finish in final kilometer.',
        problemsEncountered: 'Headwind during kilometers 4-6 required extra cadence concentration.',
        mistakesIdentified: 'Slightly high cadence on uphill sections burned excess glycogen.',
        lessonsLearned: 'Shorten stride length and maintain consistent power output during grade changes.',
        suggestedNextAttempt: 'Advance to 12km progression run with 5:10/km target tempo.',
        independentSolvedCount: 1,
        totalProblemsCount: 1,
        supportingNotes: 'Attempt 2 success. Lessons from failure analysis directly validated.',
        createdAt: '2026-11-22T08:00:00.000Z',
      },
      {
        id: 'reg_comp_1',
        activityName: 'Compiler Construction',
        skillId: 'compiler_ast',
        attemptNumber: 1,
        attemptDate: '2026-11-18',
        timeSpentMinutes: 75,
        expectedOutcome: 'Implement Pratt parser for operator precedence without infinite recursion.',
        actualOutcome: 'Infinite loop on prefix expressions with unary minus binding power.',
        problemsEncountered: 'Recursion failed to advance token stream when infix operator binding power was equal.',
        mistakesIdentified: 'Failed to distinguish right-associative vs left-associative binding levels.',
        lessonsLearned: 'Right-associative operators must decrement binding power on recursive step.',
        suggestedNextAttempt: 'Implement table-driven precedence test suite before writing parser logic.',
        independentSolvedCount: 0,
        totalProblemsCount: 1,
        supportingNotes: 'Pratt parsing theory verified. Implementation needs cleaner precedence table.',
        createdAt: '2026-11-18T19:45:00.000Z',
      },
    ];

    for (const a of defaultAttempts) {
      this.db.run(
        `INSERT INTO regression_attempts (
          id, activity_name, skill_id, attempt_number, attempt_date, time_spent_minutes,
          expected_outcome, actual_outcome, problems_encountered, mistakes_identified,
          lessons_learned, suggested_next_attempt, independent_solved_count,
          total_problems_count, supporting_notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          a.id,
          a.activityName,
          a.skillId,
          a.attemptNumber,
          a.attemptDate,
          a.timeSpentMinutes,
          a.expectedOutcome,
          a.actualOutcome,
          a.problemsEncountered,
          a.mistakesIdentified,
          a.lessonsLearned,
          a.suggestedNextAttempt,
          a.independentSolvedCount,
          a.totalProblemsCount,
          a.supportingNotes,
          a.createdAt,
        ]
      );
    }
  }

  private ensureDefaultFailureAnalysesSeeded(): void {
    if (this.seededKeys.has('failures')) return;
    this.seededKeys.add('failures');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM failure_analyses;`);
    if (count[0]?.count > 0) return;

    const defaultAnalyses = [
      {
        id: 'fail_init_dp',
        missionTitle: 'Dynamic Programming: Edit Distance Incursion',
        missionType: 'dungeon' as const,
        targetObjective: 'Solve LeetCode #72 Edit Distance without editorial assistance',
        preventingFactors: 'Knowledge gap in 2D state space reduction and lack of paper visualization',
        difficultyRating: 4,
        lackingArea: 'knowledge' as const,
        lessonsLearned: 'Always visualize base cases dp[0][j] and dp[i][0] before writing nested loops.',
        adjustmentsForNextAttempt: 'Draw full 3x3 DP table on physical paper before writing code.',
        systemEncouragement: 'ATTEMPT TERMINATED. EXPERIENCE RETAINED. A NEW ATTEMPT AWAITS.',
        status: 'retried' as const,
        createdAt: '2026-11-20T15:00:00.000Z',
      },
    ];

    for (const fa of defaultAnalyses) {
      this.db.run(
        `INSERT INTO failure_analyses (
          id, mission_title, mission_type, target_objective, preventing_factors,
          difficulty_rating, lacking_area, lessons_learned, adjustments_for_next_attempt,
          system_encouragement, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          fa.id,
          fa.missionTitle,
          fa.missionType,
          fa.targetObjective,
          fa.preventingFactors,
          fa.difficultyRating,
          fa.lackingArea,
          fa.lessonsLearned,
          fa.adjustmentsForNextAttempt,
          fa.systemEncouragement,
          fa.status,
          fa.createdAt,
        ]
      );
    }
  }

  private ensureDefaultRepetitionSeeded(): void {
    if (this.seededKeys.has('repetition')) return;
    this.seededKeys.add('repetition');
    const count = this.db.getAll<any>(`SELECT COUNT(*) as count FROM repetition_training_sessions;`);
    if (count[0]?.count > 0) return;

    const defaultSessions = [
      {
        id: 'rep_vim_1',
        skillName: 'Vim Text Editing',
        techniqueName: 'Macro Recording & Register Manipulation',
        targetRepetitions: 20,
        completedRepetitions: 20,
        difficulty: 'medium' as const,
        timeLimitMinutes: 10,
        timeSpentSeconds: 380,
        qualityScore: 94,
        notes: 'Pacing was smooth and consistent. Zero incorrect register overwrites.',
        createdAt: '2026-11-21T11:00:00.000Z',
      },
      {
        id: 'rep_bs_1',
        skillName: 'Binary Search Edge Cases',
        techniqueName: 'Upper & Lower Bound Invariant Guards',
        targetRepetitions: 15,
        completedRepetitions: 15,
        difficulty: 'hard' as const,
        timeLimitMinutes: 15,
        timeSpentSeconds: 620,
        qualityScore: 88,
        notes: 'Controlled cadence on while(left < right) invariant transitions.',
        createdAt: '2026-11-22T09:30:00.000Z',
      },
    ];

    for (const rs of defaultSessions) {
      this.db.run(
        `INSERT INTO repetition_training_sessions (
          id, skill_name, technique_name, target_repetitions, completed_repetitions,
          difficulty, time_limit_minutes, time_spent_seconds, quality_score, notes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          rs.id,
          rs.skillName,
          rs.techniqueName,
          rs.targetRepetitions,
          rs.completedRepetitions,
          rs.difficulty,
          rs.timeLimitMinutes,
          rs.timeSpentSeconds,
          rs.qualityScore,
          rs.notes,
          rs.createdAt,
        ]
      );
    }
  }
}
