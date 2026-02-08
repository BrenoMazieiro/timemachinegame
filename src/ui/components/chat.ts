
export interface ChatMessage {
  role: 'player' | 'npc' | 'system';
  content: string;
  npcName?: string;
}

export function createChatContainer(): HTMLElement {
  const container = document.createElement('div');
  container.className = 'chat-container';
  container.innerHTML = `
    <div class="chat-messages" id="chat-messages"></div>
    <div class="chat-input-container">
      <textarea id="chat-input" placeholder="Speak to the villager... (Shift+Enter for new line)" rows="3"></textarea>
      <button id="chat-send" class="btn btn-primary">Send</button>
    </div>
  `;
  return container;
}

export function addMessage(
  messagesContainer: HTMLElement,
  message: ChatMessage
): void {
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message chat-message-${message.role}`;

  if (message.role === 'npc' && message.npcName) {
    messageDiv.innerHTML = `
      <span class="chat-sender">${message.npcName}:</span>
      <span class="chat-content">${escapeHtml(message.content)}</span>
    `;
  } else if (message.role === 'player') {
    messageDiv.innerHTML = `
      <span class="chat-sender">You:</span>
      <span class="chat-content">${escapeHtml(message.content)}</span>
    `;
  } else {
    messageDiv.innerHTML = `
      <span class="chat-content chat-system">${escapeHtml(message.content)}</span>
    `;
  }

  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

export function clearMessages(messagesContainer: HTMLElement): void {
  messagesContainer.innerHTML = '';
}

export function setInputEnabled(enabled: boolean): void {
  const input = document.getElementById('chat-input') as HTMLTextAreaElement;
  const button = document.getElementById('chat-send') as HTMLButtonElement;

  if (input) input.disabled = !enabled;
  if (button) button.disabled = !enabled;
}

export function showTypingIndicator(messagesContainer: HTMLElement, npcName: string): HTMLElement {
  const indicator = document.createElement('div');
  indicator.className = 'chat-message chat-message-npc typing-indicator';
  indicator.innerHTML = `
    <span class="chat-sender">${npcName}:</span>
    <span class="chat-content"><span class="typing-dots">...</span></span>
  `;
  messagesContainer.appendChild(indicator);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  return indicator;
}

export function removeTypingIndicator(indicator: HTMLElement): void {
  indicator.remove();
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
