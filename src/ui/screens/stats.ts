import { VillageState } from '../../game/state';
import { NPC } from '../../npc/npc';
import { getKnowledgeList } from '../../npc/knowledge';
import { getKnowledge } from '../../data/knowledge';

export interface StatsCallbacks {
  onBack: () => void;
}

export function renderStatsScreen(
  container: HTMLElement,
  state: VillageState,
  npcs: NPC[],
  callbacks: StatsCallbacks
): void {
  const netFood = state.foodProductionRate - state.foodConsumptionRate;
  const daysOfFood = Math.floor(state.food / state.foodConsumptionRate);

  container.innerHTML = `
    <div class="stats-screen">
      <header class="stats-header">
        <h1>Village Statistics</h1>
        <button id="btn-back" class="btn btn-secondary">Back</button>
      </header>

      <div class="stats-content">
        <section class="stats-section">
          <h2>Resources</h2>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Population</span>
              <span class="stat-value">${state.population}</span>
            </div>
            <div class="stat-item ${netFood < 0 ? 'stat-warning' : ''}">
              <span class="stat-label">Food Stores</span>
              <span class="stat-value">${state.food}</span>
              <span class="stat-detail">(${daysOfFood} days supply)</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Food Production</span>
              <span class="stat-value">${state.foodProductionRate}/day</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Food Consumption</span>
              <span class="stat-value">${state.foodConsumptionRate}/day</span>
            </div>
            <div class="stat-item ${netFood < 0 ? 'stat-danger' : netFood > 0 ? 'stat-good' : ''}">
              <span class="stat-label">Net Food</span>
              <span class="stat-value">${netFood >= 0 ? '+' : ''}${netFood}/day</span>
            </div>
          </div>
        </section>

        <section class="stats-section">
          <h2>Materials</h2>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Wood</span>
              <span class="stat-value">${state.resources.wood}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Stone</span>
              <span class="stat-value">${state.resources.stone}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Iron</span>
              <span class="stat-value">${state.resources.iron}</span>
            </div>
          </div>
        </section>

        <section class="stats-section">
          <h2>Village Status</h2>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-label">Day</span>
              <span class="stat-value">${state.day}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Morale</span>
              <span class="stat-value morale-${state.morale}">${capitalizeFirst(state.morale)}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Adopted Technologies</span>
              <span class="stat-value">${state.adoptedKnowledge.length}</span>
            </div>
          </div>
        </section>

        <section class="stats-section">
          <h2>NPC Knowledge Summary</h2>
          <div class="npc-knowledge-list">
            ${npcs.map(npc => `
              <div class="npc-knowledge-item">
                <span class="npc-name">${npc.name} (${npc.role})</span>
                <span class="npc-knowledge-count">${getKnowledgeList(npc.knowledge).length} known</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    </div>
  `;

  document.getElementById('btn-back')?.addEventListener('click', callbacks.onBack);
}

export function renderKnowledgeScreen(
  container: HTMLElement,
  state: VillageState,
  npcs: NPC[],
  callbacks: StatsCallbacks
): void {
  // Collect all unique knowledge across NPCs
  const allKnowledge = new Map<string, { knownBy: string[]; proven: boolean }>();

  for (const npc of npcs) {
    for (const learned of npc.knowledge.learned) {
      const existing = allKnowledge.get(learned.knowledgeId);
      if (existing) {
        existing.knownBy.push(npc.name);
        if (learned.proven) existing.proven = true;
      } else {
        allKnowledge.set(learned.knowledgeId, {
          knownBy: [npc.name],
          proven: learned.proven,
        });
      }
    }
  }

  const knowledgeEntries = Array.from(allKnowledge.entries())
    .map(([id, data]) => {
      const info = getKnowledge(id);
      return {
        id,
        name: info?.name || id,
        description: info?.description || '',
        category: info?.category || 'unknown',
        knownBy: data.knownBy,
        proven: data.proven,
        adopted: state.adoptedKnowledge.includes(id),
      };
    })
    .sort((a, b) => a.category.localeCompare(b.category));

  container.innerHTML = `
    <div class="knowledge-screen">
      <header class="knowledge-header">
        <h1>Village Knowledge</h1>
        <button id="btn-back" class="btn btn-secondary">Back</button>
      </header>

      <div class="knowledge-content">
        ${knowledgeEntries.length === 0 ? `
          <p class="knowledge-empty">No new knowledge has been shared with the village yet.</p>
          <p class="knowledge-hint">Talk to villagers and explain concepts from your time to help them progress!</p>
        ` : `
          <div class="knowledge-list">
            ${knowledgeEntries.map(k => `
              <div class="knowledge-item ${k.adopted ? 'knowledge-adopted' : ''} ${k.proven ? 'knowledge-proven' : ''}">
                <div class="knowledge-info">
                  <span class="knowledge-name">${k.name}</span>
                  <span class="knowledge-category category-${k.category}">${k.category}</span>
                  ${k.adopted ? '<span class="knowledge-badge badge-adopted">Adopted</span>' : ''}
                  ${k.proven ? '<span class="knowledge-badge badge-proven">Proven</span>' : ''}
                </div>
                <p class="knowledge-description">${k.description}</p>
                <p class="knowledge-knowers">Known by: ${k.knownBy.join(', ')}</p>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;

  document.getElementById('btn-back')?.addEventListener('click', callbacks.onBack);
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
