export {
  type VillageState,
  type TimeOfDay,
  type Morale,
  type Resources,
  createInitialState,
  calculateMorale,
  adoptKnowledge,
  applyKnowledgeEffects,
} from './state';

export {
  advanceTime,
  advanceToNextDay,
  getTimeDescription,
  isNPCAvailable,
  getNPCLocationDescription,
} from './time';

export {
  type DayResult,
  simulateDay,
} from './simulation';

export {
  type SaveData,
  saveGame,
  loadGame,
  hasSaveData,
  deleteSaveData,
  saveAPIConfig,
  loadAPIConfig,
  hasAPIConfig,
  clearAPIConfig,
  createNewGame,
} from './storage';
