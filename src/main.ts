import { GameRenderer } from './ui/renderer';

// Initialize the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const game = new GameRenderer('app');
  game.start();
});
