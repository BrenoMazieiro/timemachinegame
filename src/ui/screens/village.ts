import { VillageState } from '../../game/state';
import { getTimeDescription } from '../../game/time';
import { NPC } from '../../npc/npc';
import { createNPCList } from '../components/npc-list';

export interface VillageCallbacks {
  onSelectNPC: (npc: NPC) => void;
  onPassTime: () => void;
  onViewStats: () => void;
  onViewKnowledge: () => void;
  onSave: () => void;
  onMainMenu: () => void;
}

export function renderVillageScreen(
  container: HTMLElement,
  state: VillageState,
  npcs: NPC[],
  callbacks: VillageCallbacks
): void {
  const foodStatus = getFoodStatus(state);
  const timeDesc = getTimeDescription(state.timeOfDay);

  container.innerHTML = `
    <div class="village-screen">
      <header class="village-header">
        <h1>${state.name}</h1>
        <div class="time-display">
          <span class="day">Day ${state.day}</span>
          <span class="time-of-day">${capitalizeFirst(state.timeOfDay)}</span>
        </div>
      </header>

      <div class="village-atmosphere">
        <p>${timeDesc}</p>
      </div>

      <div class="village-top-row">
        <div class="village-map">
          <pre class="ascii-map">${generateVillageMap(state)}</pre>
        </div>

        <div class="village-stats-brief">
          <div class="stat">
            <span class="stat-label">Population:</span>
            <span class="stat-value">${state.population}</span>
          </div>
          <div class="stat ${foodStatus.class}">
            <span class="stat-label">Food:</span>
            <span class="stat-value">${state.food} (${state.foodProductionRate - state.foodConsumptionRate >= 0 ? '+' : ''}${state.foodProductionRate - state.foodConsumptionRate}/day)</span>
          </div>
          <div class="stat">
            <span class="stat-label">Morale:</span>
            <span class="stat-value morale-${state.morale}">${capitalizeFirst(state.morale)}</span>
          </div>
        </div>
      </div>

      <div class="village-npcs" id="npc-list-container">
        <!-- NPC list will be inserted here -->
      </div>

      <div class="village-actions">
        <button id="btn-pass-time" class="btn">Pass Time</button>
        <button id="btn-stats" class="btn">Full Stats</button>
        <button id="btn-knowledge" class="btn">Knowledge</button>
        <button id="btn-save" class="btn">Save</button>
        <button id="btn-menu" class="btn btn-secondary">Main Menu</button>
      </div>
    </div>
  `;

  // Insert NPC list
  const npcListContainer = document.getElementById('npc-list-container');
  if (npcListContainer) {
    const npcList = createNPCList(npcs, state.timeOfDay, {
      onSelectNPC: callbacks.onSelectNPC,
    });
    npcListContainer.appendChild(npcList);
  }

  // Attach button handlers
  document.getElementById('btn-pass-time')?.addEventListener('click', callbacks.onPassTime);
  document.getElementById('btn-stats')?.addEventListener('click', callbacks.onViewStats);
  document.getElementById('btn-knowledge')?.addEventListener('click', callbacks.onViewKnowledge);
  document.getElementById('btn-save')?.addEventListener('click', callbacks.onSave);
  document.getElementById('btn-menu')?.addEventListener('click', callbacks.onMainMenu);
}

function generateVillageMap(_state: VillageState): string {
  return `
       ~~~~~~          ☀️
      ~~~~~~~~
       ~~~~~~     🏠 🏠 🏠
    [RIVER]       🏠 ⚒️ 🏠
       ~~~~~~     🏠 🏠 🏠
      ~~~~~~~~    🌾 🌾 🌾
       ~~~~~~     [FIELDS]
  `;
}

function getFoodStatus(state: VillageState): { class: string; warning: string } {
  const netFood = state.foodProductionRate - state.foodConsumptionRate;
  const daysOfFood = state.food / state.foodConsumptionRate;

  if (daysOfFood < 5 || netFood < -5) {
    return { class: 'stat-danger', warning: 'Critical!' };
  }
  if (daysOfFood < 10 || netFood < 0) {
    return { class: 'stat-warning', warning: 'Low' };
  }
  return { class: '', warning: '' };
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
