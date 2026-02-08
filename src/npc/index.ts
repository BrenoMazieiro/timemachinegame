export { type NPCDefinition, type NPC, createNPC, chat, saveConversation, updateMood } from './npc';
export { type NPCMemory, createMemory, addConversation, getMemorySummary } from './memory';
export { type NPCKnowledge, type KnowledgeItem, type LearnedKnowledge, hasKnowledge, learnKnowledge, proveKnowledge, getKnowledgeList, getProvenKnowledge } from './knowledge';
export { type SpreadEvent, simulateKnowledgeSpread } from './spread';
