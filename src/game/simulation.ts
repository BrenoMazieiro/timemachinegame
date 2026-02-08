import { VillageState, calculateMorale } from './state';
import { NPC, updateMood } from '../npc/npc';
import { simulateKnowledgeSpread, SpreadEvent } from '../npc/spread';

export interface DayResult {
  foodProduced: number;
  foodConsumed: number;
  netFood: number;
  populationChange: number;
  knowledgeSpread: SpreadEvent[];
  events: string[];
}

export function simulateDay(state: VillageState, npcs: NPC[]): DayResult {
  const events: string[] = [];

  // Food production and consumption
  const foodProduced = state.foodProductionRate;
  const foodConsumed = state.foodConsumptionRate;
  const netFood = foodProduced - foodConsumed;

  state.food += netFood;

  if (state.food < 0) {
    state.food = 0;
    events.push('The village food stores are empty! People are going hungry.');
  } else if (netFood > 0) {
    events.push(`The farmers produced ${foodProduced} food. After consumption, ${netFood} was stored.`);
  } else if (netFood < 0) {
    events.push(`Food production (${foodProduced}) couldn't keep up with consumption (${foodConsumed}). Stores depleted by ${Math.abs(netFood)}.`);
  }

  // Population changes (simplified)
  let populationChange = 0;

  if (state.food > state.population * 5 && state.morale !== 'struggling') {
    // Good conditions: chance of population growth
    if (Math.random() < 0.1) {
      populationChange = Math.floor(Math.random() * 3) + 1;
      state.population += populationChange;
      state.foodConsumptionRate = Math.ceil(state.population * 0.25);
      events.push(`${populationChange} new villagers have joined the community!`);
    }
  } else if (state.food === 0) {
    // Starvation: population decline
    if (Math.random() < 0.2) {
      populationChange = -(Math.floor(Math.random() * 2) + 1);
      state.population = Math.max(10, state.population + populationChange);
      state.foodConsumptionRate = Math.ceil(state.population * 0.25);
      events.push(`Tragedy: ${Math.abs(populationChange)} villagers have perished from hunger.`);
    }
  }

  // Knowledge spread between NPCs
  const knowledgeSpread = simulateKnowledgeSpread(npcs, state.day);
  for (const spread of knowledgeSpread) {
    const fromNpc = npcs.find(n => n.id === spread.fromNpcId);
    const toNpc = npcs.find(n => n.id === spread.toNpcId);
    if (fromNpc && toNpc) {
      events.push(`${fromNpc.name} shared knowledge of "${spread.knowledgeId}" with ${toNpc.name}.`);
    }
  }

  // Update morale
  state.morale = calculateMorale(state);

  // Update NPC moods
  for (const npc of npcs) {
    updateMood(npc, state);
  }

  // Random events (occasionally)
  if (Math.random() < 0.1) {
    const randomEvent = generateRandomEvent(state);
    if (randomEvent) {
      events.push(randomEvent.message);
      applyRandomEvent(state, randomEvent);
    }
  }

  return {
    foodProduced,
    foodConsumed,
    netFood,
    populationChange,
    knowledgeSpread,
    events,
  };
}

interface RandomEvent {
  type: 'good' | 'bad' | 'neutral';
  message: string;
  effect: () => void;
}

function generateRandomEvent(state: VillageState): RandomEvent | null {
  const events: RandomEvent[] = [
    {
      type: 'good',
      message: 'A traveling merchant passed through, trading goods.',
      effect: () => { state.resources.wood += 5; },
    },
    {
      type: 'good',
      message: 'The hunters had a successful day!',
      effect: () => { state.food += 10; },
    },
    {
      type: 'neutral',
      message: 'Elders gathered to discuss the old traditions.',
      effect: () => {},
    },
    {
      type: 'bad',
      message: 'A small fire damaged some wood stores.',
      effect: () => { state.resources.wood = Math.max(0, state.resources.wood - 5); },
    },
    {
      type: 'bad',
      message: 'Some food spoiled in storage.',
      effect: () => { state.food = Math.max(0, state.food - 8); },
    },
  ];

  return events[Math.floor(Math.random() * events.length)];
}

function applyRandomEvent(_state: VillageState, event: RandomEvent): void {
  event.effect();
}
