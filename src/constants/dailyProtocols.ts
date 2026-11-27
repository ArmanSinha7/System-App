/**
 * SYSTEM — Daily Readiness Protocol Advisor (100% Pure Offline Logic)
 */

export type EnergyReadinessLevel = 'High' | 'Moderate' | 'Low';

export function getEnergyProtocolAdvice(
  energy: EnergyReadinessLevel,
  dueCodexCount: number,
  activeQuestsCount: number
): string {
  if (energy === 'High') {
    return `Peak capacity detected (${activeQuestsCount} active quests). Lock your hardest build task in a 50m Deep Flow sprint first.`;
  }
  if (energy === 'Low') {
    return dueCodexCount > 0
      ? `Low willpower mode: clear ${Math.min(5, dueCodexCount)} due Codex cards with Cloze Hints, or log a Planned Rest Day without breaking your streak.`
      : 'Conserve willpower: run one 15m Rapid Blurt session or a light maintenance quest to keep your chain unbroken.';
  }
  return dueCodexCount > 0
    ? `Steady readiness: pair one 25m Pomodoro block with ${Math.min(8, dueCodexCount)} SM-2 active recall cards.`
    : 'Steady state: finish your #1 Most Important Task before opening secondary tasks.';
}
