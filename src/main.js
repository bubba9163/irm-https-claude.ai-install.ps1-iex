// Mini Golf Clash - Main Entry Point
// A 3D multiplayer mini golf game with Golf Clash-style mechanics

import { GameEngine } from './engine/GameEngine.js';
import { ProgressionSystem } from './systems/ProgressionSystem.js';
import { StoreSystem } from './systems/StoreSystem.js';
import { MultiplayerSystem } from './systems/MultiplayerSystem.js';
import { UIManager } from './ui/UIManager.js';
import { courses, getCourseById } from './data/courses.js';
import { powerUps, getPowerUpById } from './data/powerups.js';

class MiniGolfClash {
  constructor() {
    this.engine = null;
    this.progression = null;
    this.store = null;
    this.multiplayer = null;
    this.ui = null;

    this.selectedCourse = null;
    this.currentMatch = null;
    this.isMatchInProgress = false;

    this.init();
  }

  async init() {
    // Initialize game systems
    this.progression = new ProgressionSystem();
    this.store = new StoreSystem(this.progression);
    this.multiplayer = new MultiplayerSystem();

    // Initialize UI
    this.ui = new UIManager(this);

    // Start loading
    await this.load();
  }

  async load() {
    const loadingSteps = [
      { progress: 10, text: 'Initializing...' },
      { progress: 30, text: 'Loading assets...' },
      { progress: 50, text: 'Preparing courses...' },
      { progress: 70, text: 'Setting up game...' },
      { progress: 90, text: 'Almost ready...' },
      { progress: 100, text: 'Ready!' }
    ];

    for (const step of loadingSteps) {
      this.ui.updateLoadingProgress(step.progress, step.text);
      await this.delay(300);
    }

    // Check for daily rewards
    const dailyCheck = this.progression.checkDailyReward();
    if (dailyCheck.canClaim) {
      // Could show daily reward popup
    }

    // Check store offers refresh
    this.store.checkOffersRefresh();

    // Show main menu
    await this.delay(500);
    this.ui.showScreen('mainMenu');
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Course Selection
  selectCourse(courseId) {
    this.selectedCourse = getCourseById(courseId);
    if (this.selectedCourse) {
      this.ui.showToast(`Selected: ${this.selectedCourse.name}`, 'success');
      this.ui.showScreen('mainMenu');
    }
  }

  // Matchmaking
  async startMatchmaking() {
    // Check if player has enough coins for entry fee
    const course = this.selectedCourse || courses[0];
    if (this.progression.getCoins() < course.entryFee) {
      this.ui.showToast('Not enough coins!', 'error');
      return;
    }

    // Deduct entry fee
    this.progression.spendCoins(course.entryFee);
    this.ui.updateCurrencyDisplay();

    // Show matchmaking screen
    this.ui.showScreen('matchmaking');

    // Start finding match
    const playerData = this.progression.getPlayerData();
    const matchResult = await this.multiplayer.findMatch(playerData, course.id, 4);

    if (matchResult.success) {
      // Update UI with players found
      this.ui.updateMatchmaking(matchResult.match.players);
      await this.delay(1500);

      // Start the match
      this.startMatch(matchResult.match, course);
    }
  }

  cancelMatchmaking() {
    this.multiplayer.leaveMatch();
    // Refund entry fee
    const course = this.selectedCourse || courses[0];
    this.progression.addCoins(course.entryFee);
    this.ui.updateCurrencyDisplay();
    this.ui.showScreen('mainMenu');
  }

  // Match Gameplay
  async startMatch(match, course) {
    this.currentMatch = match;
    this.isMatchInProgress = true;

    // Initialize game engine
    const canvas = document.getElementById('game-canvas');
    this.engine = new GameEngine(canvas);

    // Setup match in engine
    this.engine.setupMatch(match.players);

    // Load course
    course.currentHole = 0;
    await this.engine.loadCourse(course);

    // Setup callbacks
    this.engine.ballController.onBallStopped = () => this.onBallStopped();
    this.engine.ballController.onHoleIn = () => this.onHoleIn();

    // Setup input callbacks
    this.engine.inputHandler.onShoot = (shot) => this.onShoot(shot);
    this.engine.inputHandler.onPowerChange = (power) => this.ui.updatePowerMeter(power);

    // Show game screen
    this.ui.showScreen('game');

    // Update HUD
    const hole = course.holes[0];
    this.ui.updateHoleInfo(1, hole.par);
    this.ui.updateStrokes(0);
    this.ui.updatePlayerScores(match.players, 0);
    this.updatePowerUpsUI();

    // Start the engine
    this.multiplayer.startMatch();
    this.engine.start();

    // If first player is AI, trigger their turn
    if (match.players[0].isAI) {
      await this.delay(1000);
      this.handleAITurn();
    }
  }

  onShoot(shot) {
    // Record the stroke
    this.engine.recordStroke();
    this.multiplayer.recordStroke('local');
    this.ui.updateStrokes(this.engine.strokes);
  }

  async onBallStopped() {
    const currentPlayer = this.multiplayer.getCurrentPlayer();

    // Check if the player is done
    if (!currentPlayer.holedOut) {
      // Move to next turn
      const turnResult = this.multiplayer.nextTurn();

      if (turnResult.type === 'nextTurn') {
        this.ui.updatePlayerScores(
          this.currentMatch.players,
          this.currentMatch.currentPlayerIndex
        );

        if (turnResult.player.isAI) {
          await this.delay(1000);
          this.handleAITurn();
        }
      } else if (turnResult.type === 'newHole') {
        await this.handleNewHole(turnResult);
      } else if (turnResult.type === 'matchComplete') {
        this.endMatch();
      }
    }
  }

  async onHoleIn() {
    const result = this.engine.handleHoleIn();
    this.multiplayer.completeHole(
      this.multiplayer.getCurrentPlayer().id,
      this.multiplayer.getCurrentPlayer().holeStrokes
    );

    // Show celebration
    const parDiff = result.relativeToPar;
    let message = 'Hole Complete!';
    if (parDiff <= -2) message = 'EAGLE! 🦅';
    else if (parDiff === -1) message = 'BIRDIE! 🐦';
    else if (parDiff === 0) message = 'PAR! ⛳';
    else if (parDiff === 1) message = 'BOGEY';

    this.ui.showToast(message, parDiff <= 0 ? 'success' : 'info');

    // Move to next turn after delay
    await this.delay(2000);

    const turnResult = this.multiplayer.nextTurn();
    if (turnResult.type === 'newHole') {
      await this.handleNewHole(turnResult);
    } else if (turnResult.type === 'matchComplete') {
      this.endMatch();
    } else if (turnResult.player.isAI) {
      await this.delay(1000);
      this.handleAITurn();
    }
  }

  async handleAITurn() {
    const player = this.multiplayer.getCurrentPlayer();
    const course = getCourseById(this.currentMatch.courseId);
    const hole = course.holes[this.currentMatch.currentHole];
    const ballPos = this.engine.ballController.ballState.position;

    // Calculate AI shot
    const shot = await this.multiplayer.simulateAITurn(player, hole, ballPos);

    // Apply the shot
    this.engine.ballController.setAimDirection(shot.direction);
    this.engine.ballController.setPower(shot.power);
    this.engine.ballController.startAiming();

    // Animate power meter
    await this.animatePowerMeter(shot.power / this.engine.ballController.maxPower);

    // Execute shot
    this.engine.ballController.shoot();
    this.multiplayer.recordStroke(player.id);
    this.ui.updatePlayerScores(
      this.currentMatch.players,
      this.currentMatch.currentPlayerIndex
    );
  }

  async animatePowerMeter(targetPower) {
    const duration = 500;
    const startTime = performance.now();

    return new Promise(resolve => {
      const animate = () => {
        const elapsed = performance.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const power = targetPower * progress;

        this.ui.updatePowerMeter(power);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          resolve();
        }
      };
      animate();
    });
  }

  async handleNewHole(turnResult) {
    const course = getCourseById(this.currentMatch.courseId);

    // Check if match is complete
    if (this.currentMatch.currentHole >= course.holes.length) {
      this.endMatch();
      return;
    }

    // Load next hole
    const hole = course.holes[this.currentMatch.currentHole];
    course.currentHole = this.currentMatch.currentHole;
    await this.engine.loadCourse(course);

    // Update UI
    this.ui.updateHoleInfo(this.currentMatch.currentHole + 1, hole.par);
    this.ui.updateStrokes(0);
    this.engine.strokes = 0;
    this.ui.updatePlayerScores(
      this.currentMatch.players,
      this.currentMatch.currentPlayerIndex
    );

    // If first player is AI, trigger their turn
    const firstPlayer = this.currentMatch.players[0];
    if (firstPlayer.isAI) {
      await this.delay(1000);
      this.handleAITurn();
    }
  }

  endMatch() {
    this.isMatchInProgress = false;
    this.engine.stop();

    // Get results
    const results = this.multiplayer.getMatchResults();

    // Find local player result
    const localPlayer = results.players.find(p => p.isLocal);
    const course = getCourseById(this.currentMatch.courseId);

    // Record match and get rewards
    const matchResult = {
      won: localPlayer?.position === 1,
      position: localPlayer?.position || results.players.length,
      totalStrokes: localPlayer?.totalScore || 0,
      holesPlayed: course.holes.length,
      holeInOnes: 0, // Track this during gameplay
      courseId: course.id,
      entryFee: course.entryFee
    };

    const rewards = this.progression.recordMatchResult(matchResult);
    results.rewards = rewards;

    // Show results
    this.ui.showResults(results);
    this.ui.showScreen('results');
  }

  quitMatch() {
    if (this.isMatchInProgress) {
      // Forfeit - no rewards
      this.isMatchInProgress = false;
      this.engine?.stop();
      this.multiplayer.leaveMatch();
    }
    this.ui.hideAllOverlays();
    this.ui.showScreen('mainMenu');
  }

  // Camera controls
  rotateCamera(direction) {
    if (direction === 'left') {
      this.engine?.cameraController.rotateLeft(0.3);
    } else {
      this.engine?.cameraController.rotateRight(0.3);
    }
  }

  setCameraTop() {
    this.engine?.cameraController.setMode(this.engine.cameraController.modes.TOP_DOWN);
  }

  // Shooting (for button control)
  handleShoot() {
    if (!this.engine) return;

    const ballController = this.engine.ballController;
    const inputHandler = this.engine.inputHandler;

    if (!ballController.ballState.isMoving) {
      if (inputHandler.isChargingPower) {
        inputHandler.endPowerCharge();
      } else {
        inputHandler.startPowerCharge();
      }
    }
  }

  // Power-ups
  updatePowerUpsUI() {
    const equipped = [
      { id: 'power_shot', icon: '💪', count: this.progression.getPowerUpCount('power_shot') },
      { id: 'guide_extend', icon: '🎯', count: this.progression.getPowerUpCount('guide_extend') },
      { id: 'magnet_ball', icon: '🧲', count: this.progression.getPowerUpCount('magnet_ball') },
      { id: 'mulligan', icon: '🔄', count: this.progression.getPowerUpCount('mulligan') }
    ];
    this.ui.updatePowerUpsBar(equipped);
  }

  usePowerUp(powerUpId) {
    if (!this.isMatchInProgress) return;
    if (this.engine.ballController.ballState.isMoving) return;

    if (this.progression.usePowerUp(powerUpId)) {
      const powerUp = getPowerUpById(powerUpId);
      this.engine.ballController.applyPowerUp(powerUp);
      this.ui.showToast(`${powerUp.name} activated!`, 'success');
      this.updatePowerUpsUI();
    } else {
      this.ui.showToast('No power-ups available', 'error');
    }
  }

  // Store
  purchaseStoreItem(itemId, type) {
    let result;

    switch (type) {
      case 'clubPack':
        result = this.store.purchaseClubPack(itemId);
        break;
      case 'powerUp':
        result = this.store.purchasePowerUpPack(itemId);
        break;
      case 'currency':
        result = this.store.purchaseCurrencyPack(itemId);
        break;
    }

    if (result?.success) {
      this.ui.showToast('Purchase successful!', 'success');
      this.ui.updateCurrencyDisplay();

      if (result.rewards) {
        // Show what was received
        this.ui.showGiftBoxOpening(result.rewards);
      }
    } else {
      this.ui.showToast(result?.reason || 'Purchase failed', 'error');
    }
  }

  // Gift boxes
  handleGiftBoxAction(action, boxId) {
    switch (action) {
      case 'start':
        if (this.progression.startGiftBoxUnlock(boxId)) {
          this.ui.populateGiftBoxes();
          this.ui.showToast('Timer started!', 'success');
        } else {
          this.ui.showToast('Another box is already unlocking', 'error');
        }
        break;

      case 'open':
        const rewards = this.progression.openGiftBox(boxId);
        if (rewards) {
          this.ui.showGiftBoxOpening(rewards);
          this.ui.updateCurrencyDisplay();
        }
        break;

      case 'speedup':
        const speedResult = this.store.speedUpGiftBox(boxId);
        if (speedResult.success) {
          this.ui.populateGiftBoxes();
          this.ui.updateCurrencyDisplay();
        } else {
          this.ui.showToast(speedResult.reason || 'Cannot speed up', 'error');
        }
        break;
    }
  }

  // Daily rewards
  claimDailyReward() {
    const rewards = this.progression.claimDailyReward();
    if (rewards) {
      this.ui.showToast(`Claimed Day ${this.progression.playerData.dailyRewards.currentDay} reward!`, 'success');
      this.ui.updateCurrencyDisplay();
      this.ui.populateDailyRewards();
    }
  }

  // Settings
  setMusicVolume(value) {
    this.progression.playerData.settings.musicVolume = parseInt(value);
    this.progression.savePlayerData();
  }

  setSFXVolume(value) {
    this.progression.playerData.settings.sfxVolume = parseInt(value);
    this.progression.savePlayerData();
  }
}

// Start the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.game = new MiniGolfClash();
});

// Handle visibility change (pause when tab is hidden)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && window.game?.isMatchInProgress) {
    window.game.engine?.stop();
  } else if (!document.hidden && window.game?.isMatchInProgress) {
    window.game.engine?.start();
  }
});

// Export for debugging
export { MiniGolfClash };
