import { NPC, chat, saveConversation } from '../../npc/npc';
import { VillageState } from '../../game/state';
import { LLMProvider, Message } from '../../llm/provider';
import {
  createChatContainer,
  addMessage,
  setInputEnabled,
  showTypingIndicator,
  removeTypingIndicator,
} from '../components/chat';

export interface ConversationCallbacks {
  onEnd: () => void;
}

export function renderConversationScreen(
  container: HTMLElement,
  npc: NPC,
  villageState: VillageState,
  provider: LLMProvider,
  callbacks: ConversationCallbacks
): void {
  const currentMessages: Message[] = [];

  container.innerHTML = `
    <div class="conversation-screen">
      <header class="conversation-header">
        <div class="npc-portrait">
          <span class="portrait-emoji">${getRoleEmoji(npc.role)}</span>
        </div>
        <div class="npc-details">
          <h2>${npc.name}</h2>
          <span class="npc-role">${npc.role}</span>
          <span class="npc-location">at the ${npc.location}</span>
        </div>
        <button id="btn-leave" class="btn btn-secondary">Leave</button>
      </header>
      <div class="conversation-main" id="conversation-main">
        <!-- Chat container will be inserted here -->
      </div>
    </div>
  `;

  // Insert chat container
  const mainContainer = document.getElementById('conversation-main');
  if (mainContainer) {
    const chatContainer = createChatContainer();
    mainContainer.appendChild(chatContainer);
  }

  const messagesContainer = document.getElementById('chat-messages') as HTMLElement;
  const chatInput = document.getElementById('chat-input') as HTMLTextAreaElement;
  const sendButton = document.getElementById('chat-send') as HTMLButtonElement;
  const leaveButton = document.getElementById('btn-leave') as HTMLButtonElement;

  // Show NPC greeting
  addMessage(messagesContainer, {
    role: 'npc',
    content: npc.greeting,
    npcName: npc.name,
  });

  // Handle sending messages
  async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = '';
    setInputEnabled(false);

    // Add player message
    addMessage(messagesContainer, {
      role: 'player',
      content: text,
    });

    currentMessages.push({ role: 'user', content: text });

    // Show typing indicator
    const typingIndicator = showTypingIndicator(messagesContainer, npc.name);

    try {
      // Get NPC response
      const response = await chat(npc, text, villageState, provider);

      removeTypingIndicator(typingIndicator);

      // Add NPC response
      addMessage(messagesContainer, {
        role: 'npc',
        content: response,
        npcName: npc.name,
      });

      currentMessages.push({ role: 'assistant', content: response });

      // Check for knowledge adoption cues in response
      checkForAdoption(response, npc, messagesContainer);

    } catch (error) {
      removeTypingIndicator(typingIndicator);
      addMessage(messagesContainer, {
        role: 'system',
        content: `[Error communicating with ${npc.name}: ${error instanceof Error ? error.message : 'Unknown error'}]`,
      });
    }

    setInputEnabled(true);
    chatInput.focus();
  }

  sendButton.addEventListener('click', sendMessage);
  chatInput.addEventListener('keydown', (e) => {
    // Enter sends, Shift+Enter adds new line
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  leaveButton.addEventListener('click', () => {
    // Save conversation to NPC memory
    if (currentMessages.length > 0) {
      saveConversation(npc, currentMessages, villageState.day, villageState.timeOfDay);
    }
    callbacks.onEnd();
  });

  chatInput.focus();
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

function checkForAdoption(response: string, npc: NPC, messagesContainer: HTMLElement): void {
  const adoptionPhrases = [
    'i could try this',
    'i will try',
    'let me try',
    'i think i understand',
    'i\'ll give it a try',
    'that makes sense',
    'i\'m willing to try',
    'we should try',
    'worth trying',
  ];

  const lowerResponse = response.toLowerCase();
  const showsWillingness = adoptionPhrases.some(phrase => lowerResponse.includes(phrase));

  if (showsWillingness) {
    addMessage(messagesContainer, {
      role: 'system',
      content: `[${npc.name} seems receptive to your ideas. Continue explaining to help them fully understand, or they may try to implement it.]`,
    });
  }
}
