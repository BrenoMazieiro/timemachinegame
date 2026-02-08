import { NPC } from '../../npc/npc';
import { TimeOfDay, isNPCAvailable, getNPCLocationDescription } from '../../game/time';

export interface NPCListCallbacks {
  onSelectNPC: (npc: NPC) => void;
}

function getRoleEmoji(role: string): string {
  const roleEmojis: Record<string, string> = {
    'Village Elder': '👴',
    'Farmer': '🧑‍🌾',
    'Blacksmith': '⚒️',
    'Healer': '💊',
    'Young Laborer': '👦',
    'Magistrate': '📜',
    'Merchant': '💰',
    'Legionary Veteran': '⚔️',
  };
  return roleEmojis[role] || '👤';
}

function getMoodEmoji(mood: NPC['currentMood']): string {
  switch (mood) {
    case 'content': return '😐';
    case 'worried': return '😟';
    case 'hopeful': return '🙂';
    case 'skeptical': return '🤨';
    case 'excited': return '😊';
  }
}

export function createNPCList(
  npcs: NPC[],
  timeOfDay: TimeOfDay,
  callbacks: NPCListCallbacks
): HTMLElement {
  const container = document.createElement('div');
  container.className = 'npc-list';
  container.innerHTML = '<h3>Villagers</h3>';

  const grid = document.createElement('div');
  grid.className = 'npc-grid';

  for (const npc of npcs) {
    const available = isNPCAvailable(npc.location, timeOfDay);
    const locationDesc = getNPCLocationDescription(npc.location, timeOfDay);

    const card = document.createElement('div');
    card.className = `npc-card ${available ? '' : 'npc-unavailable'}`;

    card.innerHTML = `
      <div class="npc-card-header">
        <span class="npc-icon">${getRoleEmoji(npc.role)}</span>
        <span class="npc-mood mood-${npc.currentMood}">${getMoodEmoji(npc.currentMood)}</span>
      </div>
      <div class="npc-card-body">
        <span class="npc-name">${npc.name}</span>
        <span class="npc-role">${npc.role}</span>
        <span class="npc-location">${locationDesc}</span>
      </div>
    `;

    if (available) {
      card.addEventListener('click', () => callbacks.onSelectNPC(npc));
      card.style.cursor = 'pointer';
    }

    grid.appendChild(card);
  }

  container.appendChild(grid);
  return container;
}

export function updateNPCList(
  container: HTMLElement,
  npcs: NPC[],
  timeOfDay: TimeOfDay,
  callbacks: NPCListCallbacks
): void {
  const newList = createNPCList(npcs, timeOfDay, callbacks);
  container.innerHTML = newList.innerHTML;

  // Re-attach event listeners
  const cards = container.querySelectorAll('.npc-card:not(.npc-unavailable)');
  cards.forEach((card, index) => {
    const availableNpcs = npcs.filter(npc => isNPCAvailable(npc.location, timeOfDay));
    if (index < availableNpcs.length) {
      card.addEventListener('click', () => callbacks.onSelectNPC(availableNpcs[index]));
      (card as HTMLElement).style.cursor = 'pointer';
    }
  });
}
