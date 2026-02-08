export type TimeOfDay = 'dawn' | 'morning' | 'midday' | 'afternoon' | 'evening' | 'night';
export type Morale = 'struggling' | 'content' | 'hopeful' | 'thriving';

export interface Resources {
  wood: number;
  stone: number;
  iron: number;
}

export interface VillageState {
  name: string;
  day: number;
  timeOfDay: TimeOfDay;
  population: number;
  food: number;
  foodProductionRate: number; // Per day
  foodConsumptionRate: number; // Per day (usually = population)
  resources: Resources;
  morale: Morale;
  adoptedKnowledge: string[]; // Village-wide adopted technologies
}

export function createInitialState(): VillageState {
  return {
    name: 'Parvum',
    day: 1,
    timeOfDay: 'morning',
    population: 47,
    food: 150,
    foodProductionRate: 14, // Slightly above consumption for stability
    foodConsumptionRate: 12, // 47 * ~0.25 per person per day
    resources: {
      wood: 45,
      stone: 20,
      iron: 5,
    },
    morale: 'content',
    adoptedKnowledge: [],
  };
}

export function calculateMorale(state: VillageState): Morale {
  const foodRatio = state.food / (state.foodConsumptionRate * 10); // 10 days of food = good
  const knowledgeBonus = state.adoptedKnowledge.length * 0.1;

  const score = foodRatio + knowledgeBonus;

  if (score < 0.5) return 'struggling';
  if (score < 1.0) return 'content';
  if (score < 1.5) return 'hopeful';
  return 'thriving';
}

export function adoptKnowledge(state: VillageState, knowledgeId: string): void {
  if (!state.adoptedKnowledge.includes(knowledgeId)) {
    state.adoptedKnowledge.push(knowledgeId);
  }
}

export function applyKnowledgeEffects(state: VillageState, _knowledgeId: string, effects: {
  foodProduction?: number;
  resourceProduction?: number;
  healthBonus?: number;
  moraleBonus?: number;
  populationGrowth?: number;
}): void {
  if (effects.foodProduction) {
    state.foodProductionRate += effects.foodProduction;
  }
  if (effects.resourceProduction) {
    state.resources.wood += effects.resourceProduction;
    state.resources.stone += Math.floor(effects.resourceProduction / 2);
  }
  if (effects.populationGrowth) {
    state.population += effects.populationGrowth;
    state.foodConsumptionRate = Math.ceil(state.population * 0.25);
  }
}
