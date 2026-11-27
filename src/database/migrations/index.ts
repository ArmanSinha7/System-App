import { MIGRATION_001_UP } from './001_initial_schema.ts';
import { MIGRATION_002_UP } from './002_advanced_systems_schema.ts';
import { MIGRATION_003_UP } from './003_android_hardening_and_matrix_schema.ts';
import { MIGRATION_004_UP } from './004_solo_leveling_systems_expansion.ts';
import { MIGRATION_005_UP } from './005_regression_codex_and_rpg_expansion.ts';
import { MIGRATION_006_UP } from './006_continuous_roadmap_habits_fitness_looksmaxing.ts';
import { MIGRATION_007_UP } from './007_explicit_10_stage_roadmap_and_unlocked_skills.ts';
import { MIGRATION_008_UP } from './008_performance_indexes_and_hardening.ts';

export interface MigrationDefinition {
  version: number;
  name: string;
  upSql: string;
}

export const ALL_MIGRATIONS: MigrationDefinition[] = [
  {
    version: 1,
    name: '001_initial_schema',
    upSql: MIGRATION_001_UP,
  },
  {
    version: 2,
    name: '002_advanced_systems_schema',
    upSql: MIGRATION_002_UP,
  },
  {
    version: 3,
    name: '003_android_hardening_and_matrix_schema',
    upSql: MIGRATION_003_UP,
  },
  {
    version: 4,
    name: '004_solo_leveling_systems_expansion',
    upSql: MIGRATION_004_UP,
  },
  {
    version: 5,
    name: '005_regression_codex_and_rpg_expansion',
    upSql: MIGRATION_005_UP,
  },
  {
    version: 6,
    name: '006_continuous_roadmap_habits_fitness_looksmaxing',
    upSql: MIGRATION_006_UP,
  },
  {
    version: 7,
    name: '007_explicit_10_stage_roadmap_and_unlocked_skills',
    upSql: MIGRATION_007_UP,
  },
  {
    version: 8,
    name: '008_performance_indexes_and_hardening',
    upSql: MIGRATION_008_UP,
  },
];
