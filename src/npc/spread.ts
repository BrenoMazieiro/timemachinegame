import { NPC } from './npc';
import { hasKnowledge, learnKnowledge } from './knowledge';

export interface SpreadEvent {
  fromNpcId: string;
  toNpcId: string;
  knowledgeId: string;
  day: number;
}

export interface SpreadConfig {
  baseChance: number; // Base probability of sharing (0-1)
  provenBonus: number; // Bonus if knowledge is proven to work
  relationshipMultiplier: number; // Multiply by relationship strength
}

const DEFAULT_CONFIG: SpreadConfig = {
  baseChance: 0.15,
  provenBonus: 0.25,
  relationshipMultiplier: 1.5,
};

export function simulateKnowledgeSpread(
  npcs: NPC[],
  day: number,
  config: SpreadConfig = DEFAULT_CONFIG
): SpreadEvent[] {
  const events: SpreadEvent[] = [];

  for (const fromNpc of npcs) {
    // Skip NPCs with no knowledge to share
    if (fromNpc.knowledge.learned.length === 0) continue;

    // Check spreading to connected NPCs
    for (const relationshipId of Object.keys(fromNpc.relationships)) {
      const toNpc = npcs.find(n => n.id === relationshipId);
      if (!toNpc) continue;

      const relationshipStrength = fromNpc.relationships[relationshipId];

      // Try to spread each piece of knowledge
      for (const knowledgeItem of fromNpc.knowledge.learned) {
        // Skip if target already knows this
        if (hasKnowledge(toNpc.knowledge, knowledgeItem.knowledgeId)) continue;

        // Calculate spread chance
        let chance = config.baseChance;
        chance *= relationshipStrength * config.relationshipMultiplier;

        if (knowledgeItem.proven) {
          chance += config.provenBonus;
        }

        // Personality affects spread
        if (fromNpc.personality.includes('talkative') || fromNpc.personality.includes('gossip')) {
          chance *= 1.3;
        }
        if (toNpc.personality.includes('skeptical') || toNpc.personality.includes('stubborn')) {
          chance *= 0.7;
        }
        if (toNpc.personality.includes('curious') || toNpc.personality.includes('open-minded')) {
          chance *= 1.2;
        }

        // Roll for spread
        if (Math.random() < chance) {
          learnKnowledge(toNpc.knowledge, knowledgeItem.knowledgeId, day, fromNpc.id);
          events.push({
            fromNpcId: fromNpc.id,
            toNpcId: toNpc.id,
            knowledgeId: knowledgeItem.knowledgeId,
            day,
          });
        }
      }
    }
  }

  return events;
}
