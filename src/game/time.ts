import { VillageState, TimeOfDay } from './state';

export type { TimeOfDay };

const TIME_ORDER: TimeOfDay[] = ['dawn', 'morning', 'midday', 'afternoon', 'evening', 'night'];

export function getTimeIndex(time: TimeOfDay): number {
  return TIME_ORDER.indexOf(time);
}

export function getNextTime(time: TimeOfDay): { time: TimeOfDay; newDay: boolean } {
  const currentIndex = getTimeIndex(time);
  const nextIndex = (currentIndex + 1) % TIME_ORDER.length;
  const newDay = nextIndex === 0;
  return { time: TIME_ORDER[nextIndex], newDay };
}

export function advanceTime(state: VillageState): { newDay: boolean; events: string[] } {
  const { time: nextTime, newDay } = getNextTime(state.timeOfDay);
  state.timeOfDay = nextTime;

  const events: string[] = [];

  if (newDay) {
    state.day++;
    events.push(`A new day dawns. Day ${state.day} begins.`);
  }

  return { newDay, events };
}

export function advanceToNextDay(state: VillageState): string[] {
  const events: string[] = [];

  // Advance to dawn
  state.timeOfDay = 'dawn';
  state.day++;
  events.push(`Day ${state.day} begins.`);

  return events;
}

export function getTimeDescription(time: TimeOfDay): string {
  switch (time) {
    case 'dawn':
      return 'The sun rises over the hills. Villagers begin to stir.';
    case 'morning':
      return 'The village is busy with morning activities.';
    case 'midday':
      return 'The sun is high. Some villagers rest in the shade.';
    case 'afternoon':
      return 'Work continues through the warm afternoon.';
    case 'evening':
      return 'The day\'s work winds down. Fires are lit.';
    case 'night':
      return 'Most villagers have retired. Only guards remain awake.';
  }
}

export function isNPCAvailable(npcLocation: string, time: TimeOfDay): boolean {
  // At night, most NPCs are unavailable
  if (time === 'night') {
    return npcLocation === 'guard post' || npcLocation === 'central fire';
  }

  // Early morning, some NPCs aren't at their posts yet
  if (time === 'dawn') {
    return ['central fire', 'village square', 'fields'].includes(npcLocation);
  }

  return true;
}

export function getNPCLocationDescription(npcLocation: string, time: TimeOfDay): string {
  if (time === 'night' && !isNPCAvailable(npcLocation, time)) {
    return 'has retired for the night';
  }
  if (time === 'dawn' && !isNPCAvailable(npcLocation, time)) {
    return 'has not yet risen';
  }
  return `is at the ${npcLocation}`;
}
