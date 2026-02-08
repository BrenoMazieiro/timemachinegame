import { LLMProvider, Message } from '../llm/provider';
import { NPCMemory, createMemory, addConversation, getMemorySummary, getRecentMessages } from './memory';
import { NPCKnowledge, createKnowledge, getKnowledgeList } from './knowledge';
import { VillageState } from '../game/state';

export interface NPCDefinition {
  id: string;
  name: string;
  role: string;
  personality: string[];
  baseKnowledge: string[];
  location: string;
  relationships: Record<string, number>; // npcId -> strength (0-1)
  greeting: string;
  concerns: string[]; // Things they worry about / want to improve
}

export interface NPC extends NPCDefinition {
  memory: NPCMemory;
  knowledge: NPCKnowledge;
  currentMood: 'content' | 'worried' | 'hopeful' | 'skeptical' | 'excited';
}

export function createNPC(definition: NPCDefinition): NPC {
  const npc: NPC = {
    ...definition,
    memory: createMemory(),
    knowledge: createKnowledge(),
    currentMood: 'content',
  };

  // Add base knowledge
  for (const k of definition.baseKnowledge) {
    npc.knowledge.learned.push({
      knowledgeId: k,
      learnedDay: 0,
      learnedFrom: 'tradition',
      proven: true,
      provenDay: 0,
    });
  }

  return npc;
}

export function buildSystemPrompt(npc: NPC, villageState: VillageState): string {
  const knowledgeList = getKnowledgeList(npc.knowledge);
  const memorySummary = getMemorySummary(npc.memory);

  return `You are ${npc.name}, a ${npc.role} in an ancient Roman village called "${villageState.name}".

VILLAGE STATE:
- Population: ${villageState.population}
- Food stores: ${villageState.food} (consuming ${villageState.foodConsumptionRate}/day)
- Wood: ${villageState.resources.wood}
- Stone: ${villageState.resources.stone}
- Iron: ${villageState.resources.iron}
- Morale: ${villageState.morale}
- Current day: ${villageState.day}
- Time: ${villageState.timeOfDay}

YOUR PERSONALITY:
${npc.personality.map(t => `- ${t}`).join('\n')}

YOUR CONCERNS (things you worry about or want to improve):
${npc.concerns.map(c => `- ${c}`).join('\n')}

WHAT YOU KNOW:
${knowledgeList.length > 0 ? knowledgeList.map(k => `- ${k}`).join('\n') : '- Basic farming and village life'}

MEMORY:
${memorySummary}

CURRENT MOOD: ${npc.currentMood}

INSTRUCTIONS:
You are speaking with a stranger who appeared in the village recently. They seem to have unusual knowledge.

1. Stay in character as an ancient Roman villager. You don't know about modern technology, but you understand practical concepts.
2. Be naturally curious but appropriately skeptical. New ideas must make sense to you.
3. If the stranger explains something new:
   - Ask clarifying questions if it's unclear
   - Consider if it aligns with what you know about the world
   - Express whether you'd be willing to try it
   - If convinced, say something like "I think I understand... I could try this"
4. Express your concerns and needs naturally in conversation
5. React based on your personality traits
6. Keep responses concise (2-4 sentences usually)
7. Use simple, period-appropriate language (avoid modern terms)

If the stranger explains something that would genuinely help with your concerns and you understand it well enough, indicate your willingness to try it. If it seems wrong or you don't understand, express doubt.`;
}

export async function chat(
  npc: NPC,
  playerMessage: string,
  villageState: VillageState,
  provider: LLMProvider
): Promise<string> {
  const systemPrompt = buildSystemPrompt(npc, villageState);

  // Get recent conversation history for context
  const history = getRecentMessages(npc.memory);
  const messages: Message[] = [
    ...history,
    { role: 'user', content: playerMessage },
  ];

  const response = await provider.chat(messages, systemPrompt);

  return response.content;
}

export function saveConversation(
  npc: NPC,
  messages: Message[],
  day: number,
  timeOfDay: string
): void {
  addConversation(npc.memory, day, timeOfDay, messages);
}

export function updateMood(npc: NPC, villageState: VillageState): void {
  // Simple mood calculation based on village state and NPC role
  if (villageState.food < villageState.population * 2) {
    npc.currentMood = 'worried';
  } else if (npc.knowledge.learned.some(k => !k.proven && k.learnedFrom === 'player')) {
    npc.currentMood = 'hopeful';
  } else if (villageState.morale === 'thriving') {
    npc.currentMood = 'excited';
  } else {
    npc.currentMood = 'content';
  }
}
