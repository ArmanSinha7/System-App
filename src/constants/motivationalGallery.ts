export type MotivationalContextKey =
  | 'home_command'
  | 'regression_retry'
  | 'grit_fatigue'
  | 'habits_change'
  | 'focus_victory'
  | 'war_room_posters';

export type MotivationalVisualStyle = 'dark_art' | 'light_manuscript';

declare const require: any;
function loadLocalAsset(assetFn: () => any, fallbackPath: string): any {
  try {
    return assetFn();
  } catch {
    return { uri: fallbackPath };
  }
}

export interface MotivationalPosterItem {
  id: string;
  title: string;
  caption: string;
  context: MotivationalContextKey;
  visualStyle: MotivationalVisualStyle;
  accentColor: string;
  tag: string;
  aspectHint: 'wide' | 'square' | 'portrait';
  source: any;
}

export const MOTIVATIONAL_GALLERY: MotivationalPosterItem[] = [
  // 1. Home Command & Elite Standard
  {
    id: 'mot_no_excuses',
    title: 'NO EXCUSES. NO LIMITS. JUST RESULTS.',
    caption: 'Eliminate rationalization. Execution metrics speak alone.',
    context: 'home_command',
    visualStyle: 'light_manuscript',
    accentColor: '#42BFFF',
    tag: 'PRIME DIRECTIVE',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_no_excuses.jpg'),
      '../../assets/images/motivation/mot_no_excuses.jpg'
    ),
  },
  {
    id: 'mot_born_to_be_great',
    title: 'I WAS BORN TO BE GREAT',
    caption: 'Draw the blade daily. Sovereignty is forged through action.',
    context: 'home_command',
    visualStyle: 'light_manuscript',
    accentColor: '#F5C66A',
    tag: 'SOVEREIGN VOW',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_born_to_be_great.jpg'),
      '../../assets/images/motivation/mot_born_to_be_great.jpg'
    ),
  },
  {
    id: 'mot_be_the_exception',
    title: 'BE THE EXCEPTION',
    caption: 'To be exceptional, refuse to operate on average standards.',
    context: 'home_command',
    visualStyle: 'light_manuscript',
    accentColor: '#34D399',
    tag: 'APEX STANDARD',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_be_the_exception.jpg'),
      '../../assets/images/motivation/mot_be_the_exception.jpg'
    ),
  },
  {
    id: 'mot_stop_being_average',
    title: 'STOP BEING AVERAGE',
    caption: 'Ordinary intensity creates ordinary outcomes. Push beyond comfort.',
    context: 'home_command',
    visualStyle: 'dark_art',
    accentColor: '#F43F5E',
    tag: 'AWAKENING',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_stop_being_average.jpg'),
      '../../assets/images/motivation/mot_stop_being_average.jpg'
    ),
  },

  // 2. Regression, Retry & Unbreakable Resilience
  {
    id: 'mot_will_try_again_knight',
    title: 'I WILL TRY AGAIN',
    caption: 'Rise with the broken crown. Every regression sharpens the edge.',
    context: 'regression_retry',
    visualStyle: 'dark_art',
    accentColor: '#F5C66A',
    tag: 'ETERNAL KNIGHT',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_will_try_again_knight.jpg'),
      '../../assets/images/motivation/mot_will_try_again_knight.jpg'
    ),
  },
  {
    id: 'mot_failed_learned',
    title: 'I FAILED -> I LEARNED',
    caption: 'Strike the mistake from shame. Extract the lesson into mastery.',
    context: 'regression_retry',
    visualStyle: 'light_manuscript',
    accentColor: '#F43F5E',
    tag: 'FIRST PRINCIPLES',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_failed_learned.jpg'),
      '../../assets/images/motivation/mot_failed_learned.jpg'
    ),
  },
  {
    id: 'mot_one_percent_fight',
    title: 'EVEN A 1% CHANCE — FIGHT',
    caption: 'Stand against impossible odds until probability bends to will.',
    context: 'regression_retry',
    visualStyle: 'light_manuscript',
    accentColor: '#42BFFF',
    tag: 'LAST STAND',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_one_percent_fight.jpg'),
      '../../assets/images/motivation/mot_one_percent_fight.jpg'
    ),
  },
  {
    id: 'mot_winners_never_gave_up',
    title: 'WINNERS NEVER GAVE UP',
    caption: 'The only difference between defeat and victory is one more regression.',
    context: 'regression_retry',
    visualStyle: 'light_manuscript',
    accentColor: '#34D399',
    tag: 'ENDURANCE',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_winners_never_gave_up.jpg'),
      '../../assets/images/motivation/mot_winners_never_gave_up.jpg'
    ),
  },

  // 3. Grit, Fatigue, Penalty Zone & Physical Conditioning
  {
    id: 'mot_you_vs_you',
    title: 'IT IS YOU VS YOU',
    caption: 'Push the boulder uphill in silence. The shadow in the mirror is the final boss.',
    context: 'grit_fatigue',
    visualStyle: 'dark_art',
    accentColor: '#A78BFA',
    tag: 'IRON BOULDER',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_you_vs_you.jpg'),
      '../../assets/images/motivation/mot_you_vs_you.jpg'
    ),
  },
  {
    id: 'mot_do_it_tired',
    title: 'IF YOU ARE TIRED, DO IT TIRED',
    caption: 'Discipline starts when motivation expires. Finish the set anyway.',
    context: 'grit_fatigue',
    visualStyle: 'light_manuscript',
    accentColor: '#F5C66A',
    tag: 'CONDITIONING',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_do_it_tired.jpg'),
      '../../assets/images/motivation/mot_do_it_tired.jpg'
    ),
  },
  {
    id: 'mot_keep_working',
    title: 'NO RESULTS? KEEP WORKING.',
    caption: 'No results, bad results, good results — the cadence never breaks.',
    context: 'grit_fatigue',
    visualStyle: 'light_manuscript',
    accentColor: '#42BFFF',
    tag: 'UNBROKEN LOOP',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_keep_working.jpg'),
      '../../assets/images/motivation/mot_keep_working.jpg'
    ),
  },
  {
    id: 'mot_win_or_die_trying',
    title: 'WIN OR DIE TRYING',
    caption: 'Total commitment to physical and mental transformation.',
    context: 'grit_fatigue',
    visualStyle: 'light_manuscript',
    accentColor: '#F43F5E',
    tag: 'SURVIVAL PROTOCOL',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_win_or_die_trying.jpg'),
      '../../assets/images/motivation/mot_win_or_die_trying.jpg'
    ),
  },

  // 4. Habits, Transformation & Consistency
  {
    id: 'mot_nothing_changes',
    title: 'IF NOTHING CHANGES, NOTHING CHANGES',
    caption: 'Break entropy by shifting daily inputs. Compete with yesterday.',
    context: 'habits_change',
    visualStyle: 'dark_art',
    accentColor: '#7C6FFF',
    tag: 'HABIT LOOP',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_nothing_changes.jpg'),
      '../../assets/images/motivation/mot_nothing_changes.jpg'
    ),
  },
  {
    id: 'mot_change_is_growth',
    title: 'CHANGE IS HARD, BUT CHANGE IS GROWTH',
    caption: 'Friction inside the cocoon builds wings capable of flight.',
    context: 'habits_change',
    visualStyle: 'light_manuscript',
    accentColor: '#34D399',
    tag: 'METAMORPHOSIS',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_change_is_growth.jpg'),
      '../../assets/images/motivation/mot_change_is_growth.jpg'
    ),
  },
  {
    id: 'mot_fear_regret',
    title: 'FEAR IS TEMPORARY — REGRET IS FOREVER',
    caption: 'Act decisively today rather than carrying unlived potential tomorrow.',
    context: 'habits_change',
    visualStyle: 'light_manuscript',
    accentColor: '#F5C66A',
    tag: 'DAILY CADENCE',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_fear_regret.jpg'),
      '../../assets/images/motivation/mot_fear_regret.jpg'
    ),
  },

  // 5. Focus, Mastery, Skills & Victory Mindset
  {
    id: 'mot_can_must_will_win',
    title: 'I CAN WIN. I MUST WIN. I WILL WIN.',
    caption: 'Lock absolute focus onto the objective until the barrier shatters.',
    context: 'focus_victory',
    visualStyle: 'light_manuscript',
    accentColor: '#42BFFF',
    tag: 'FLOW CHAMBER',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_can_must_will_win.jpg'),
      '../../assets/images/motivation/mot_can_must_will_win.jpg'
    ),
  },
  {
    id: 'mot_play_to_win',
    title: 'IF I PLAY, I PLAY TO WIN',
    caption: 'No half-measures in study, engineering, or combat.',
    context: 'focus_victory',
    visualStyle: 'light_manuscript',
    accentColor: '#A78BFA',
    tag: 'S-RANK INTENT',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_play_to_win.jpg'),
      '../../assets/images/motivation/mot_play_to_win.jpg'
    ),
  },
  {
    id: 'mot_i_will_find_a_way',
    title: 'I DO NOT KNOW HOW, BUT I WILL',
    caption: 'Stand back up in the water. Uncertainty never excuses inaction.',
    context: 'focus_victory',
    visualStyle: 'light_manuscript',
    accentColor: '#38BDF8',
    tag: 'UNSHAKEN',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_i_will_find_a_way.jpg'),
      '../../assets/images/motivation/mot_i_will_find_a_way.jpg'
    ),
  },

  // 6. War Room Full Collages
  {
    id: 'mot_warrior_board_1',
    title: 'WARRIOR MANIFESTO // ARCHIVE I',
    caption: 'The complete forged ethos of discipline, failure-learning, and relentless execution.',
    context: 'war_room_posters',
    visualStyle: 'dark_art',
    accentColor: '#F5C66A',
    tag: 'CHRONICLE BOARD',
    aspectHint: 'square',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_warrior_board_1.jpg'),
      '../../assets/images/motivation/mot_warrior_board_1.jpg'
    ),
  },
  {
    id: 'mot_warrior_board_2',
    title: 'WARRIOR MANIFESTO // ARCHIVE II',
    caption: 'Wide-spectrum visual oath for unbreakable daily grinding.',
    context: 'war_room_posters',
    visualStyle: 'dark_art',
    accentColor: '#42BFFF',
    tag: 'SOVEREIGN WALL',
    aspectHint: 'wide',
    source: loadLocalAsset(
      () => require('../../assets/images/motivation/mot_warrior_board_2.jpg'),
      '../../assets/images/motivation/mot_warrior_board_2.jpg'
    ),
  },
];

export function getMotivationalPostersByContext(
  context: MotivationalContextKey
): MotivationalPosterItem[] {
  const matches = MOTIVATIONAL_GALLERY.filter((m) => m.context === context);
  return matches.length > 0 ? matches : MOTIVATIONAL_GALLERY;
}
