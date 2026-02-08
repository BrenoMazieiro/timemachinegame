import { VillageState } from '../game/state';
import { NPC } from '../npc/npc';
import { LLMProvider, ProviderConfig } from '../llm/provider';
import { createProvider } from '../llm/index';
import {
  saveGame,
  loadGame,
  hasSaveData,
  createNewGame,
  loadAPIConfig,
  hasAPIConfig,
} from '../game/storage';
import { advanceTime } from '../game/time';
import { simulateDay } from '../game/simulation';
import { DEFAULT_NPCS } from '../data/npcs';

import { renderSetupScreen } from './screens/setup';
import { renderVillageScreen } from './screens/village';
import { renderConversationScreen } from './screens/conversation';
import { renderStatsScreen, renderKnowledgeScreen } from './screens/stats';

export class GameRenderer {
  private container: HTMLElement;
  private provider: LLMProvider | null = null;
  private villageState: VillageState | null = null;
  private npcs: NPC[] = [];
  private currentNPC: NPC | null = null;
  private pendingEvents: string[] = [];

  constructor(containerId: string) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container element #${containerId} not found`);
    }
    this.container = container;
  }

  start(): void {
    // Check if we have API config
    if (hasAPIConfig()) {
      const config = loadAPIConfig()!;
      this.provider = createProvider(config);

      // Check for existing save
      if (hasSaveData()) {
        this.showMainMenu();
      } else {
        this.startNewGame();
      }
    } else {
      this.showSetup();
    }
  }

  private showSetup(): void {
    renderSetupScreen(this.container, {
      onComplete: (config: ProviderConfig) => {
        this.provider = createProvider(config);
        if (hasSaveData()) {
          this.showMainMenu();
        } else {
          this.startNewGame();
        }
      },
    });
  }

  private showMainMenu(): void {
    this.container.innerHTML = `
      <div class="main-menu">
        <h1>TIME MACHINE</h1>
        <p class="subtitle">Ancient Rome Simulator</p>
        <div class="menu-buttons">
          <button id="btn-continue" class="btn btn-primary btn-large">Continue Game</button>
          <button id="btn-new" class="btn btn-large">New Game</button>
          <button id="btn-settings" class="btn">Settings</button>
        </div>
      </div>
    `;

    document.getElementById('btn-continue')?.addEventListener('click', () => {
      this.loadSavedGame();
    });

    document.getElementById('btn-new')?.addEventListener('click', () => {
      if (confirm('Start a new game? This will erase your current save.')) {
        this.startNewGame();
      }
    });

    document.getElementById('btn-settings')?.addEventListener('click', () => {
      this.showSetup();
    });
  }

  private startNewGame(): void {
    const { state, npcs } = createNewGame(DEFAULT_NPCS);
    this.villageState = state;
    this.npcs = npcs;
    saveGame(state, npcs);
    this.showVillage();
  }

  private loadSavedGame(): void {
    const saved = loadGame(DEFAULT_NPCS);
    if (saved) {
      this.villageState = saved.state;
      this.npcs = saved.npcs;
      this.showVillage();
    } else {
      this.startNewGame();
    }
  }

  private showVillage(): void {
    if (!this.villageState) return;

    renderVillageScreen(this.container, this.villageState, this.npcs, {
      onSelectNPC: (npc: NPC) => {
        this.currentNPC = npc;
        this.showConversation();
      },
      onPassTime: () => this.passTime(),
      onViewStats: () => this.showStats(),
      onViewKnowledge: () => this.showKnowledge(),
      onSave: () => this.saveGame(),
      onMainMenu: () => this.showMainMenu(),
    });
  }

  private showConversation(): void {
    if (!this.villageState || !this.currentNPC || !this.provider) return;

    renderConversationScreen(
      this.container,
      this.currentNPC,
      this.villageState,
      this.provider,
      {
        onEnd: () => {
          this.saveGame();
          this.showVillage();
        },
      }
    );
  }

  private showStats(): void {
    if (!this.villageState) return;

    renderStatsScreen(this.container, this.villageState, this.npcs, {
      onBack: () => this.showVillage(),
    });
  }

  private showKnowledge(): void {
    if (!this.villageState) return;

    renderKnowledgeScreen(this.container, this.villageState, this.npcs, {
      onBack: () => this.showVillage(),
    });
  }

  private passTime(): void {
    if (!this.villageState) return;

    const { newDay, events } = advanceTime(this.villageState);
    this.pendingEvents.push(...events);

    if (newDay) {
      // Simulate the day
      const dayResult = simulateDay(this.villageState, this.npcs);
      this.pendingEvents.push(...dayResult.events);
    }

    this.saveGame();

    // Show events if any
    if (this.pendingEvents.length > 0) {
      this.showEvents();
    } else {
      this.showVillage();
    }
  }

  private showEvents(): void {
    if (!this.villageState) return;

    const events = [...this.pendingEvents];
    this.pendingEvents = [];

    this.container.innerHTML = `
      <div class="events-screen">
        <header class="events-header">
          <h1>Day ${this.villageState.day} - ${capitalizeFirst(this.villageState.timeOfDay)}</h1>
        </header>
        <div class="events-list">
          ${events.map(e => `<p class="event-item">${e}</p>`).join('')}
        </div>
        <div class="events-actions">
          <button id="btn-continue" class="btn btn-primary">Continue</button>
        </div>
      </div>
    `;

    document.getElementById('btn-continue')?.addEventListener('click', () => {
      this.showVillage();
    });
  }

  private saveGame(): void {
    if (this.villageState) {
      saveGame(this.villageState, this.npcs);
    }
  }
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
