import { VillageState, createInitialState } from './state';
import { NPC, createNPC, NPCDefinition } from '../npc/npc';
import { ProviderConfig } from '../llm/provider';

const STORAGE_KEYS = {
  VILLAGE_STATE: 'timemachine_village',
  NPCS: 'timemachine_npcs',
  API_CONFIG: 'timemachine_api_config',
} as const;

export interface SaveData {
  villageState: VillageState;
  npcs: NPC[];
  savedAt: number;
}

export function saveGame(state: VillageState, npcs: NPC[]): void {
  const saveData: SaveData = {
    villageState: state,
    npcs,
    savedAt: Date.now(),
  };

  localStorage.setItem(STORAGE_KEYS.VILLAGE_STATE, JSON.stringify(saveData));
}

export function loadGame(_defaultNPCDefs: NPCDefinition[]): { state: VillageState; npcs: NPC[] } | null {
  const saved = localStorage.getItem(STORAGE_KEYS.VILLAGE_STATE);
  if (!saved) {
    return null;
  }

  try {
    const saveData: SaveData = JSON.parse(saved);
    return {
      state: saveData.villageState,
      npcs: saveData.npcs,
    };
  } catch {
    console.error('Failed to parse save data');
    return null;
  }
}

export function hasSaveData(): boolean {
  return localStorage.getItem(STORAGE_KEYS.VILLAGE_STATE) !== null;
}

export function deleteSaveData(): void {
  localStorage.removeItem(STORAGE_KEYS.VILLAGE_STATE);
}

export function saveAPIConfig(config: ProviderConfig): void {
  localStorage.setItem(STORAGE_KEYS.API_CONFIG, JSON.stringify(config));
}

export function loadAPIConfig(): ProviderConfig | null {
  const saved = localStorage.getItem(STORAGE_KEYS.API_CONFIG);
  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function hasAPIConfig(): boolean {
  const config = loadAPIConfig();
  return config !== null && config.apiKey.length > 0;
}

export function clearAPIConfig(): void {
  localStorage.removeItem(STORAGE_KEYS.API_CONFIG);
}

export function createNewGame(npcDefinitions: NPCDefinition[]): { state: VillageState; npcs: NPC[] } {
  const state = createInitialState();
  const npcs = npcDefinitions.map(def => createNPC(def));
  return { state, npcs };
}
