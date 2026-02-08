import { Message } from '../llm/provider';

export interface ConversationEntry {
  day: number;
  timeOfDay: string;
  messages: Message[];
}

export interface NPCMemory {
  conversations: ConversationEntry[];
  maxConversations: number;
}

export function createMemory(maxConversations: number = 10): NPCMemory {
  return {
    conversations: [],
    maxConversations,
  };
}

export function addConversation(
  memory: NPCMemory,
  day: number,
  timeOfDay: string,
  messages: Message[]
): void {
  memory.conversations.push({ day, timeOfDay, messages });

  // Keep only recent conversations to manage context size
  if (memory.conversations.length > memory.maxConversations) {
    memory.conversations.shift();
  }
}

export function getMemorySummary(memory: NPCMemory): string {
  if (memory.conversations.length === 0) {
    return 'You have not spoken with this stranger before.';
  }

  const summaries = memory.conversations.map(conv => {
    const playerMessages = conv.messages
      .filter(m => m.role === 'user')
      .map(m => m.content)
      .join(' ');
    return `Day ${conv.day} (${conv.timeOfDay}): The stranger spoke about: "${playerMessages.slice(0, 200)}${playerMessages.length > 200 ? '...' : ''}"`;
  });

  return `Previous conversations with the stranger:\n${summaries.join('\n')}`;
}

export function getRecentMessages(memory: NPCMemory, count: number = 3): Message[] {
  const recentConvs = memory.conversations.slice(-count);
  return recentConvs.flatMap(conv => conv.messages);
}
