export interface KnowledgeItem {
  id: string;
  name: string;
  description: string;
  category: 'agriculture' | 'crafting' | 'medicine' | 'construction' | 'social' | 'science';
  prerequisites: string[];
  effects: {
    foodProduction?: number;
    resourceProduction?: number;
    healthBonus?: number;
    moraleBonus?: number;
    populationGrowth?: number;
  };
}

export interface LearnedKnowledge {
  knowledgeId: string;
  learnedDay: number;
  learnedFrom: 'player' | string; // 'player' or NPC id
  proven: boolean; // Has it been demonstrated to work?
  provenDay?: number;
}

export interface NPCKnowledge {
  learned: LearnedKnowledge[];
}

export function createKnowledge(): NPCKnowledge {
  return {
    learned: [],
  };
}

export function hasKnowledge(knowledge: NPCKnowledge, knowledgeId: string): boolean {
  return knowledge.learned.some(k => k.knowledgeId === knowledgeId);
}

export function learnKnowledge(
  knowledge: NPCKnowledge,
  knowledgeId: string,
  day: number,
  from: 'player' | string
): void {
  if (!hasKnowledge(knowledge, knowledgeId)) {
    knowledge.learned.push({
      knowledgeId,
      learnedDay: day,
      learnedFrom: from,
      proven: false,
    });
  }
}

export function proveKnowledge(knowledge: NPCKnowledge, knowledgeId: string, day: number): void {
  const item = knowledge.learned.find(k => k.knowledgeId === knowledgeId);
  if (item) {
    item.proven = true;
    item.provenDay = day;
  }
}

export function getKnowledgeList(knowledge: NPCKnowledge): string[] {
  return knowledge.learned.map(k => k.knowledgeId);
}

export function getProvenKnowledge(knowledge: NPCKnowledge): string[] {
  return knowledge.learned.filter(k => k.proven).map(k => k.knowledgeId);
}
