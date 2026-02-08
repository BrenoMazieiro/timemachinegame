import { KnowledgeItem } from '../npc/knowledge';

export const KNOWLEDGE_DATABASE: KnowledgeItem[] = [
  // Agriculture
  {
    id: 'crop-rotation',
    name: 'Crop Rotation',
    description: 'Alternating different crops in the same field to maintain soil fertility',
    category: 'agriculture',
    prerequisites: ['traditional farming'],
    effects: {
      foodProduction: 3,
    },
  },
  {
    id: 'composting',
    name: 'Composting',
    description: 'Creating nutrient-rich soil amendment from organic waste',
    category: 'agriculture',
    prerequisites: ['traditional farming'],
    effects: {
      foodProduction: 2,
    },
  },
  {
    id: 'irrigation-channels',
    name: 'Irrigation Channels',
    description: 'Digging channels to direct water from rivers to fields',
    category: 'agriculture',
    prerequisites: ['basic irrigation'],
    effects: {
      foodProduction: 4,
    },
  },
  {
    id: 'seed-selection',
    name: 'Selective Seed Saving',
    description: 'Saving seeds only from the healthiest, most productive plants',
    category: 'agriculture',
    prerequisites: ['seed saving'],
    effects: {
      foodProduction: 2,
    },
  },
  {
    id: 'pest-control',
    name: 'Natural Pest Control',
    description: 'Using companion planting and natural predators to control pests',
    category: 'agriculture',
    prerequisites: ['traditional farming'],
    effects: {
      foodProduction: 2,
    },
  },

  // Crafting
  {
    id: 'better-smelting',
    name: 'Improved Smelting',
    description: 'Using bellows and better furnace design for higher temperatures',
    category: 'crafting',
    prerequisites: ['forge operation'],
    effects: {
      resourceProduction: 2,
    },
  },
  {
    id: 'steel-making',
    name: 'Basic Steel',
    description: 'Adding carbon to iron through careful heating to create stronger metal',
    category: 'crafting',
    prerequisites: ['better-smelting'],
    effects: {
      resourceProduction: 3,
    },
  },
  {
    id: 'improved-tools',
    name: 'Improved Farm Tools',
    description: 'Better designed plows, hoes, and sickles for more efficient farming',
    category: 'crafting',
    prerequisites: ['tool making'],
    effects: {
      foodProduction: 2,
      resourceProduction: 1,
    },
  },
  {
    id: 'water-wheel',
    name: 'Water Wheel',
    description: 'Using flowing water to power mechanical devices',
    category: 'crafting',
    prerequisites: ['basic metalworking'],
    effects: {
      resourceProduction: 4,
      foodProduction: 2,
    },
  },

  // Medicine
  {
    id: 'wound-cleaning',
    name: 'Wound Cleaning',
    description: 'Thoroughly cleaning wounds with boiled water and clean cloth',
    category: 'medicine',
    prerequisites: ['wound care'],
    effects: {
      healthBonus: 2,
    },
  },
  {
    id: 'germ-theory-basic',
    name: 'Understanding Contagion',
    description: 'Recognizing that some illnesses spread through contact and air',
    category: 'medicine',
    prerequisites: [],
    effects: {
      healthBonus: 3,
      populationGrowth: 1,
    },
  },
  {
    id: 'quarantine',
    name: 'Quarantine Practices',
    description: 'Isolating sick individuals to prevent disease spread',
    category: 'medicine',
    prerequisites: ['germ-theory-basic'],
    effects: {
      healthBonus: 3,
    },
  },
  {
    id: 'water-boiling',
    name: 'Water Purification',
    description: 'Boiling water before drinking to prevent illness',
    category: 'medicine',
    prerequisites: [],
    effects: {
      healthBonus: 4,
      populationGrowth: 2,
    },
  },
  {
    id: 'herbal-antiseptic',
    name: 'Herbal Antiseptics',
    description: 'Using honey, vinegar, and certain herbs to prevent wound infection',
    category: 'medicine',
    prerequisites: ['herbal remedies', 'wound-cleaning'],
    effects: {
      healthBonus: 2,
    },
  },

  // Construction
  {
    id: 'brick-making',
    name: 'Fired Brick Making',
    description: 'Creating durable bricks by firing clay in kilns',
    category: 'construction',
    prerequisites: [],
    effects: {
      resourceProduction: 2,
      moraleBonus: 1,
    },
  },
  {
    id: 'concrete-basic',
    name: 'Basic Concrete',
    description: 'Mixing volcanic ash, lime, and water to create strong building material',
    category: 'construction',
    prerequisites: ['brick-making'],
    effects: {
      resourceProduction: 3,
      moraleBonus: 2,
    },
  },
  {
    id: 'aqueduct',
    name: 'Aqueduct Design',
    description: 'Building channels to bring fresh water from distant sources',
    category: 'construction',
    prerequisites: ['concrete-basic', 'irrigation-channels'],
    effects: {
      healthBonus: 3,
      populationGrowth: 3,
      moraleBonus: 2,
    },
  },

  // Social/Organization
  {
    id: 'writing-basics',
    name: 'Basic Record Keeping',
    description: 'Using simple marks and symbols to track quantities and events',
    category: 'social',
    prerequisites: [],
    effects: {
      moraleBonus: 1,
    },
  },
  {
    id: 'division-of-labor',
    name: 'Specialized Roles',
    description: 'Organizing work so people focus on what they do best',
    category: 'social',
    prerequisites: ['writing-basics'],
    effects: {
      foodProduction: 2,
      resourceProduction: 2,
      moraleBonus: 1,
    },
  },
  {
    id: 'food-preservation',
    name: 'Food Preservation',
    description: 'Salting, smoking, and drying food to prevent spoilage',
    category: 'social',
    prerequisites: [],
    effects: {
      foodProduction: 3,
    },
  },

  // Science
  {
    id: 'observation-method',
    name: 'Systematic Observation',
    description: 'Carefully recording observations and looking for patterns',
    category: 'science',
    prerequisites: ['writing-basics'],
    effects: {
      moraleBonus: 1,
    },
  },
  {
    id: 'experimentation',
    name: 'Controlled Experiments',
    description: 'Testing ideas by changing one thing at a time and comparing results',
    category: 'science',
    prerequisites: ['observation-method'],
    effects: {
      moraleBonus: 2,
    },
  },
];

export function getKnowledge(id: string): KnowledgeItem | undefined {
  return KNOWLEDGE_DATABASE.find(k => k.id === id);
}

export function getKnowledgeByCategory(category: KnowledgeItem['category']): KnowledgeItem[] {
  return KNOWLEDGE_DATABASE.filter(k => k.category === category);
}

export function checkPrerequisites(
  knowledgeId: string,
  existingKnowledge: string[]
): { met: boolean; missing: string[] } {
  const knowledge = getKnowledge(knowledgeId);
  if (!knowledge) {
    return { met: false, missing: [] };
  }

  const missing = knowledge.prerequisites.filter(p => !existingKnowledge.includes(p));
  return {
    met: missing.length === 0,
    missing,
  };
}
