// Mini Golf Clash - UI Manager
// Handles all screen transitions and UI updates

import { courses, getCourseById, getCourseDifficultyColor } from '../data/courses.js';
import { clubs, getClubById, calculateClubStats, getUpgradeCost, getRarityColor } from '../data/clubs.js';
import { powerUps, getPowerUpById } from '../data/powerups.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.currentScreen = 'loading-screen';

    this.screens = {
      loading: document.getElementById('loading-screen'),
      mainMenu: document.getElementById('main-menu'),
      courseSelect: document.getElementById('course-select'),
      clubSelect: document.getElementById('club-select'),
      store: document.getElementById('store-screen'),
      rewards: document.getElementById('rewards-screen'),
      matchmaking: document.getElementById('matchmaking'),
      game: document.getElementById('game-screen'),
      results: document.getElementById('results-screen')
    };

    this.overlays = {
      pause: document.getElementById('pause-menu'),
      giftBox: document.getElementById('gift-box-overlay'),
      settings: document.getElementById('settings-overlay')
    };

    this.initEventListeners();
  }

  initEventListeners() {
    // Main menu buttons
    document.getElementById('btn-play')?.addEventListener('click', () => this.game.startMatchmaking());
    document.getElementById('btn-courses')?.addEventListener('click', () => this.showScreen('courseSelect'));
    document.getElementById('btn-clubs')?.addEventListener('click', () => this.showScreen('clubSelect'));
    document.getElementById('btn-store')?.addEventListener('click', () => this.showScreen('store'));
    document.getElementById('btn-rewards')?.addEventListener('click', () => this.showScreen('rewards'));
    document.getElementById('btn-settings')?.addEventListener('click', () => this.showOverlay('settings'));

    // Back buttons
    document.getElementById('btn-back-courses')?.addEventListener('click', () => this.showScreen('mainMenu'));
    document.getElementById('btn-back-clubs')?.addEventListener('click', () => this.showScreen('mainMenu'));
    document.getElementById('btn-back-store')?.addEventListener('click', () => this.showScreen('mainMenu'));
    document.getElementById('btn-back-rewards')?.addEventListener('click', () => this.showScreen('mainMenu'));

    // Matchmaking
    document.getElementById('btn-cancel-match')?.addEventListener('click', () => this.game.cancelMatchmaking());

    // Game HUD
    document.getElementById('btn-pause')?.addEventListener('click', () => this.showOverlay('pause'));
    document.getElementById('btn-shoot')?.addEventListener('click', () => this.game.handleShoot());
    document.getElementById('btn-rotate-left')?.addEventListener('click', () => this.game.rotateCamera('left'));
    document.getElementById('btn-rotate-right')?.addEventListener('click', () => this.game.rotateCamera('right'));
    document.getElementById('btn-cam-top')?.addEventListener('click', () => this.game.setCameraTop());

    // Pause menu
    document.getElementById('btn-resume')?.addEventListener('click', () => this.hideOverlay('pause'));
    document.getElementById('btn-settings-game')?.addEventListener('click', () => {
      this.hideOverlay('pause');
      this.showOverlay('settings');
    });
    document.getElementById('btn-quit')?.addEventListener('click', () => this.game.quitMatch());

    // Results
    document.getElementById('btn-play-again')?.addEventListener('click', () => this.game.startMatchmaking());
    document.getElementById('btn-to-menu')?.addEventListener('click', () => this.showScreen('mainMenu'));

    // Settings
    document.getElementById('btn-close-settings')?.addEventListener('click', () => this.hideOverlay('settings'));
    document.getElementById('music-volume')?.addEventListener('input', (e) => this.game.setMusicVolume(e.target.value));
    document.getElementById('sfx-volume')?.addEventListener('input', (e) => this.game.setSFXVolume(e.target.value));

    // Gift box
    document.getElementById('btn-claim-gift')?.addEventListener('click', () => this.hideOverlay('giftBox'));

    // Store tabs
    document.querySelectorAll('.store-tabs .tab').forEach(tab => {
      tab.addEventListener('click', (e) => this.switchStoreTab(e.target.dataset.tab));
    });
  }

  showScreen(screenName) {
    // Hide all screens
    Object.values(this.screens).forEach(screen => {
      screen?.classList.remove('active');
    });

    // Show target screen
    const screen = this.screens[screenName];
    if (screen) {
      screen.classList.add('active');
      this.currentScreen = screenName;

      // Refresh screen content
      switch (screenName) {
        case 'mainMenu':
          this.updateMainMenu();
          break;
        case 'courseSelect':
          this.populateCourses();
          break;
        case 'clubSelect':
          this.populateClubs();
          break;
        case 'store':
          this.populateStore();
          break;
        case 'rewards':
          this.populateRewards();
          break;
      }
    }
  }

  showOverlay(overlayName) {
    const overlay = this.overlays[overlayName];
    if (overlay) {
      overlay.classList.add('active');
    }
  }

  hideOverlay(overlayName) {
    const overlay = this.overlays[overlayName];
    if (overlay) {
      overlay.classList.remove('active');
    }
  }

  hideAllOverlays() {
    Object.values(this.overlays).forEach(overlay => {
      overlay?.classList.remove('active');
    });
  }

  // Loading screen
  updateLoadingProgress(progress, text = 'Loading...') {
    const bar = document.querySelector('.loading-bar');
    const label = document.querySelector('.loading-text');
    if (bar) bar.style.width = `${progress}%`;
    if (label) label.textContent = text;
  }

  // Main menu
  updateMainMenu() {
    const playerData = this.game.progression.getPlayerData();

    // Update level badge
    const levelBadge = document.querySelector('.level-badge');
    if (levelBadge) levelBadge.textContent = playerData.level;

    // Update player name
    const playerName = document.querySelector('.player-name');
    if (playerName) playerName.textContent = playerData.name;

    // Update XP bar
    const xpProgress = this.game.progression.getXPProgress();
    const xpFill = document.querySelector('.xp-fill');
    if (xpFill) xpFill.style.width = `${xpProgress.percentage}%`;

    // Update currency
    this.updateCurrencyDisplay();
  }

  updateCurrencyDisplay() {
    const playerData = this.game.progression.getPlayerData();

    document.querySelectorAll('#coins-display, #store-coins').forEach(el => {
      if (el) el.textContent = this.formatNumber(playerData.coins);
    });

    document.querySelectorAll('#gems-display, #store-gems').forEach(el => {
      if (el) el.textContent = this.formatNumber(playerData.gems);
    });
  }

  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  // Course selection
  populateCourses() {
    const container = document.getElementById('courses-container');
    if (!container) return;

    const playerLevel = this.game.progression.getLevel();
    container.innerHTML = '';

    courses.forEach(course => {
      const isLocked = course.unlockLevel > playerLevel;
      const card = document.createElement('div');
      card.className = `course-card ${isLocked ? 'locked' : ''}`;

      card.innerHTML = `
        <div class="course-image" style="background: linear-gradient(135deg, ${getCourseDifficultyColor(course.difficulty)}, #1e293b)">
          <span class="course-difficulty ${course.difficulty}">${course.difficulty.toUpperCase()}</span>
        </div>
        <div class="course-info">
          <h3 class="course-name">${course.name}</h3>
          <div class="course-details">
            <span>${course.holes.length} Holes</span>
            <span>Level ${course.unlockLevel}+</span>
          </div>
          <div class="course-entry">
            <div class="entry-fee">
              <span>🪙</span>
              <span>${course.entryFee}</span>
            </div>
            <span class="course-reward">Win: ${course.maxReward}</span>
          </div>
        </div>
      `;

      if (!isLocked) {
        card.addEventListener('click', () => this.game.selectCourse(course.id));
      }

      container.appendChild(card);
    });
  }

  // Club selection
  populateClubs() {
    const container = document.getElementById('clubs-container');
    if (!container) return;

    const ownedClubs = this.game.progression.getOwnedClubs();
    const equippedClubId = this.game.progression.getEquippedClub();
    container.innerHTML = '';

    clubs.forEach(club => {
      const owned = ownedClubs[club.id];
      const isLocked = !owned;
      const isEquipped = club.id === equippedClubId;
      const stats = owned ? calculateClubStats(club, owned.level) : club.baseStats;

      const card = document.createElement('div');
      card.className = `club-card ${isLocked ? 'locked' : ''} ${isEquipped ? 'equipped' : ''}`;

      card.innerHTML = `
        <span class="club-rarity ${club.rarity}">${club.rarity}</span>
        <div class="club-icon">${club.icon}</div>
        <div class="club-name">${club.name}</div>
        <div class="club-level">${isLocked ? 'Locked' : `Level ${owned.level}`}</div>
        <div class="club-stats">
          ${this.createStatBar('Power', stats.power)}
          ${this.createStatBar('Accuracy', stats.accuracy)}
          ${this.createStatBar('Spin', stats.spin)}
          ${this.createStatBar('Guide', stats.guide)}
        </div>
        ${isEquipped ? '<div class="equipped-badge">EQUIPPED</div>' : ''}
      `;

      if (!isLocked) {
        card.addEventListener('click', () => this.showClubDetails(club, owned));
      }

      container.appendChild(card);
    });

    this.updateEquippedClubDisplay();
  }

  createStatBar(name, value) {
    return `
      <div class="club-stat">
        <span class="club-stat-name">${name}</span>
        <div class="club-stat-bar">
          <div class="club-stat-fill" style="width: ${value}%"></div>
        </div>
        <span>${value}</span>
      </div>
    `;
  }

  updateEquippedClubDisplay() {
    const container = document.getElementById('equipped-club');
    if (!container) return;

    const equippedClubId = this.game.progression.getEquippedClub();
    const club = getClubById(equippedClubId);
    const owned = this.game.progression.getOwnedClubs()[equippedClubId];

    if (club && owned) {
      const stats = calculateClubStats(club, owned.level);
      container.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem;">
          <span style="font-size: 2rem;">${club.icon}</span>
          <div>
            <div style="font-weight: 700;">${club.name}</div>
            <div style="font-size: 0.875rem; color: #94a3b8;">Level ${owned.level} - Equipped</div>
          </div>
        </div>
      `;
    }
  }

  showClubDetails(club, owned) {
    // Simple equip for now - could expand to show upgrade modal
    this.game.progression.equipClub(club.id);
    this.populateClubs();
  }

  // Store
  populateStore() {
    const storeData = this.game.store.getStoreData();
    this.switchStoreTab('clubs');
  }

  switchStoreTab(tab) {
    document.querySelectorAll('.store-tabs .tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === tab);
    });

    const container = document.getElementById('store-content');
    if (!container) return;

    const storeData = this.game.store.getStoreData();
    container.innerHTML = '';

    switch (tab) {
      case 'clubs':
        storeData.clubPacks.forEach(pack => {
          container.appendChild(this.createStoreItem(pack, 'clubPack'));
        });
        break;

      case 'powerups':
        storeData.powerUpPacks.forEach(pack => {
          container.appendChild(this.createStoreItem(pack, 'powerUp'));
        });
        break;

      case 'currency':
        storeData.currencyPacks.forEach(pack => {
          container.appendChild(this.createStoreItem(pack, 'currency'));
        });
        break;
    }
  }

  createStoreItem(item, type) {
    const div = document.createElement('div');
    div.className = 'store-item';

    let priceText = '';
    if (item.price.coins) priceText = `🪙 ${item.price.coins}`;
    else if (item.price.gems) priceText = `💎 ${item.price.gems}`;
    else if (item.price.realMoney) priceText = `$${item.price.realMoney}`;

    div.innerHTML = `
      <div class="store-item-icon">${item.icon}</div>
      <div class="store-item-name">${item.name}</div>
      <div class="store-item-desc">${item.description}</div>
      ${item.bonus ? `<div style="color: #4ade80; font-size: 0.75rem;">${item.bonus}</div>` : ''}
      <button class="store-item-price">${priceText}</button>
    `;

    div.querySelector('button').addEventListener('click', () => {
      this.game.purchaseStoreItem(item.id, type);
    });

    return div;
  }

  // Rewards
  populateRewards() {
    this.populateGiftBoxes();
    this.populateDailyRewards();
  }

  populateGiftBoxes() {
    const container = document.getElementById('gift-boxes-container');
    if (!container) return;

    const giftBoxes = this.game.progression.getGiftBoxes();
    container.innerHTML = '';

    // Always show 4 slots
    for (let i = 0; i < 4; i++) {
      const box = giftBoxes[i];
      const slot = document.createElement('div');
      slot.className = 'gift-box-slot';

      if (box) {
        const isReady = this.game.progression.isGiftBoxReady(box);
        const isUnlocking = box.unlockStarted && !isReady;
        const timeRemaining = this.game.progression.getGiftBoxTimeRemaining(box);

        slot.classList.add(isReady ? 'ready' : '');
        slot.innerHTML = `
          <div class="gift-box-icon">${this.getGiftBoxIcon(box.type)}</div>
          <div class="gift-box-type" style="font-weight: 700; text-transform: capitalize;">${box.type}</div>
          ${isUnlocking ? `
            <div class="gift-box-timer">${this.formatTime(timeRemaining)}</div>
            <button class="gift-box-action" data-action="speedup" data-id="${box.id}">
              💎 ${Math.ceil(timeRemaining / (60 * 60 * 1000))} Speed Up
            </button>
          ` : isReady ? `
            <button class="gift-box-action" data-action="open" data-id="${box.id}">Open!</button>
          ` : `
            <button class="gift-box-action" data-action="start" data-id="${box.id}">Start Timer</button>
          `}
        `;

        slot.querySelector('button')?.addEventListener('click', (e) => {
          const action = e.target.dataset.action;
          const boxId = e.target.dataset.id;
          this.game.handleGiftBoxAction(action, boxId);
        });
      } else {
        slot.classList.add('empty');
        slot.innerHTML = `
          <div class="gift-box-icon" style="opacity: 0.3;">🎁</div>
          <div style="color: #64748b;">Empty Slot</div>
          <div style="font-size: 0.75rem; color: #475569;">Win matches to earn boxes</div>
        `;
      }

      container.appendChild(slot);
    }
  }

  getGiftBoxIcon(type) {
    const icons = {
      common: '📦',
      rare: '🎁',
      epic: '💝',
      legendary: '👑'
    };
    return icons[type] || '📦';
  }

  formatTime(ms) {
    const hours = Math.floor(ms / (60 * 60 * 1000));
    const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((ms % (60 * 1000)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${seconds}s`;
  }

  populateDailyRewards() {
    const container = document.querySelector('.daily-reward-grid');
    if (!container) return;

    const dailyStatus = this.game.progression.checkDailyReward();
    container.innerHTML = '';

    for (let day = 1; day <= 7; day++) {
      const reward = this.game.progression.getDailyRewardForDay(day);
      const isClaimed = day < dailyStatus.day;
      const isAvailable = day === dailyStatus.day && dailyStatus.canClaim;

      const div = document.createElement('div');
      div.className = `daily-reward ${isClaimed ? 'claimed' : ''} ${isAvailable ? 'available' : ''}`;
      div.innerHTML = `
        <div class="daily-reward-day">Day ${day}</div>
        <div class="daily-reward-icon">${reward.icon}</div>
      `;

      if (isAvailable) {
        div.addEventListener('click', () => this.game.claimDailyReward());
      }

      container.appendChild(div);
    }
  }

  // Matchmaking
  updateMatchmaking(players) {
    for (let i = 1; i <= 4; i++) {
      const slot = document.getElementById(`slot-${i}`);
      if (!slot) continue;

      const player = players[i - 1];
      if (player) {
        slot.classList.remove('waiting');
        slot.querySelector('.player-name').textContent = player.name;
        slot.querySelector('.player-avatar').style.background =
          i === 1 ? 'var(--gradient-gold)' : `#${player.color.toString(16).padStart(6, '0')}`;
      } else {
        slot.classList.add('waiting');
        slot.querySelector('.player-name').textContent = 'Waiting...';
      }
    }
  }

  // Game HUD
  updateHoleInfo(holeNumber, par) {
    const holeNumEl = document.querySelector('.hole-number');
    const parEl = document.querySelector('.hole-par');
    if (holeNumEl) holeNumEl.textContent = `Hole ${holeNumber}`;
    if (parEl) parEl.textContent = `Par ${par}`;
  }

  updateStrokes(strokes) {
    const strokesEl = document.querySelector('.strokes');
    if (strokesEl) strokesEl.textContent = `Strokes: ${strokes}`;
  }

  updatePowerMeter(power) {
    const fill = document.getElementById('power-fill');
    if (fill) fill.style.width = `${power * 100}%`;
  }

  updatePlayerScores(players, currentIndex) {
    const container = document.getElementById('player-scores');
    if (!container) return;

    container.innerHTML = players.map((player, index) => `
      <div class="player-score ${index === currentIndex ? 'current' : ''}">
        <div class="mini-avatar" style="background: #${player.color.toString(16).padStart(6, '0')}"></div>
        <span>${player.name}</span>
        <span>${player.totalScore}${player.holeStrokes > 0 ? ` (+${player.holeStrokes})` : ''}</span>
      </div>
    `).join('');
  }

  updatePowerUpsBar(powerUps) {
    const container = document.getElementById('power-ups-bar');
    if (!container) return;

    container.innerHTML = powerUps.map(pu => `
      <button class="power-up-slot ${pu.count > 0 ? 'active' : ''}" data-id="${pu.id}">
        ${pu.icon}
        ${pu.count > 0 ? `<span class="power-up-count">${pu.count}</span>` : ''}
      </button>
    `).join('');

    container.querySelectorAll('.power-up-slot.active').forEach(slot => {
      slot.addEventListener('click', () => this.game.usePowerUp(slot.dataset.id));
    });
  }

  // Results
  showResults(results) {
    const placementEl = document.getElementById('results-placement');
    const scoreboardEl = document.getElementById('results-scoreboard');
    const rewardsEl = document.getElementById('results-rewards');

    const localPlayer = results.players.find(p => p.isLocal);
    const position = localPlayer ? localPlayer.position : results.players.length;

    if (placementEl) {
      const placeNames = ['1st', '2nd', '3rd', '4th'];
      const placeClasses = ['first', 'second', 'third', 'fourth'];
      placementEl.innerHTML = `
        <div class="placement-badge ${placeClasses[position - 1] || 'fourth'}">
          ${position === 1 ? '🏆' : placeNames[position - 1] || position}
        </div>
        <div style="font-size: 1.5rem; font-weight: 700;">
          ${position === 1 ? 'Victory!' : `${placeNames[position - 1] || position + 'th'} Place`}
        </div>
      `;
    }

    if (scoreboardEl) {
      scoreboardEl.innerHTML = results.players.map((player, i) => `
        <div class="score-row ${player.isLocal ? 'you' : ''}">
          <span>${i + 1}.</span>
          <span>${player.name}</span>
          <span>${player.totalScore} strokes</span>
        </div>
      `).join('');
    }

    if (rewardsEl && results.rewards) {
      rewardsEl.innerHTML = `
        <div class="rewards-title">Rewards Earned</div>
        <div class="rewards-list">
          <div class="reward-item">
            <span>⭐</span>
            <span>+${results.rewards.xp} XP</span>
          </div>
          <div class="reward-item">
            <span>🪙</span>
            <span>+${results.rewards.coins}</span>
          </div>
          ${results.rewards.trophies !== 0 ? `
            <div class="reward-item">
              <span>🏆</span>
              <span>${results.rewards.trophies > 0 ? '+' : ''}${results.rewards.trophies}</span>
            </div>
          ` : ''}
          ${results.rewards.giftBox ? `
            <div class="reward-item">
              <span>🎁</span>
              <span>${results.rewards.giftBox} Box</span>
            </div>
          ` : ''}
        </div>
      `;
    }
  }

  // Gift box opening animation
  showGiftBoxOpening(rewards) {
    this.showOverlay('giftBox');

    const rewardsContainer = document.getElementById('gift-rewards');
    if (rewardsContainer) {
      rewardsContainer.innerHTML = '';

      // Animate rewards appearing
      setTimeout(() => {
        if (rewards.coins) {
          this.addGiftRewardItem(rewardsContainer, '🪙', `+${rewards.coins}`, 0);
        }
        if (rewards.gems) {
          this.addGiftRewardItem(rewardsContainer, '💎', `+${rewards.gems}`, 200);
        }
        rewards.clubs?.forEach((club, i) => {
          const clubData = getClubById(club.id);
          this.addGiftRewardItem(rewardsContainer, clubData?.icon || '🏌️',
            `${clubData?.name || club.id} x${club.cards}`, 400 + i * 200);
        });
        rewards.powerUps?.forEach((pu, i) => {
          const puData = getPowerUpById(pu.id);
          this.addGiftRewardItem(rewardsContainer, puData?.icon || '⚡',
            `${puData?.name || pu.id} x${pu.amount}`, 600 + i * 200);
        });
      }, 500);
    }
  }

  addGiftRewardItem(container, icon, text, delay) {
    setTimeout(() => {
      const item = document.createElement('div');
      item.className = 'gift-reward-item';
      item.innerHTML = `
        <div class="gift-reward-icon">${icon}</div>
        <div class="gift-reward-amount">${text}</div>
      `;
      container.appendChild(item);
    }, delay);
  }

  // Toast notifications
  showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 24px;
      background: ${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
      color: white;
      border-radius: 8px;
      font-weight: 600;
      z-index: 1000;
      animation: slideUp 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideDown 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
}
