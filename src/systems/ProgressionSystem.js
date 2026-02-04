// Mini Golf Clash - Progression System
// Handles XP, levels, rewards, and player stats

export class ProgressionSystem {
  constructor() {
    this.loadPlayerData();
  }

  getDefaultPlayerData() {
    return {
      name: 'Player',
      level: 1,
      xp: 0,
      coins: 500,
      gems: 10,
      trophies: 0,
      totalMatches: 0,
      wins: 0,
      holeInOnes: 0,
      currentStreak: 0,
      bestStreak: 0,
      equippedClub: 'basic_putter',
      ownedClubs: {
        'basic_putter': { level: 1, cards: 0 }
      },
      powerUps: {},
      giftBoxes: [],
      dailyRewards: {
        lastClaim: null,
        currentDay: 0,
        streak: 0
      },
      settings: {
        musicVolume: 80,
        sfxVolume: 100,
        vibration: true,
        graphicsQuality: 'medium'
      },
      achievements: [],
      statistics: {
        totalStrokes: 0,
        totalHoles: 0,
        averageStrokes: 0,
        bestRound: null,
        coursesPlayed: {},
        clubsUsed: {}
      },
      createdAt: Date.now(),
      lastPlayed: Date.now()
    };
  }

  loadPlayerData() {
    try {
      const saved = localStorage.getItem('miniGolfClash_playerData');
      if (saved) {
        this.playerData = { ...this.getDefaultPlayerData(), ...JSON.parse(saved) };
      } else {
        this.playerData = this.getDefaultPlayerData();
      }
    } catch (e) {
      console.error('Failed to load player data:', e);
      this.playerData = this.getDefaultPlayerData();
    }
  }

  savePlayerData() {
    try {
      this.playerData.lastPlayed = Date.now();
      localStorage.setItem('miniGolfClash_playerData', JSON.stringify(this.playerData));
    } catch (e) {
      console.error('Failed to save player data:', e);
    }
  }

  // XP and Leveling
  getXPForLevel(level) {
    // Exponential XP curve
    return Math.floor(100 * Math.pow(1.5, level - 1));
  }

  getTotalXPForLevel(level) {
    let total = 0;
    for (let i = 1; i < level; i++) {
      total += this.getXPForLevel(i);
    }
    return total;
  }

  addXP(amount) {
    this.playerData.xp += amount;

    const levelUps = [];
    let xpForNextLevel = this.getXPForLevel(this.playerData.level);

    while (this.playerData.xp >= xpForNextLevel) {
      this.playerData.xp -= xpForNextLevel;
      this.playerData.level++;
      levelUps.push(this.getLevelUpRewards(this.playerData.level));
      xpForNextLevel = this.getXPForLevel(this.playerData.level);
    }

    this.savePlayerData();
    return levelUps;
  }

  getLevelUpRewards(level) {
    const rewards = {
      level,
      coins: 100 + (level * 50),
      gems: level % 5 === 0 ? 10 : 0
    };

    // Special milestone rewards
    if (level % 10 === 0) {
      rewards.giftBox = 'epic';
    } else if (level % 5 === 0) {
      rewards.giftBox = 'rare';
    }

    // Apply rewards
    this.addCoins(rewards.coins);
    if (rewards.gems) this.addGems(rewards.gems);
    if (rewards.giftBox) this.addGiftBox(rewards.giftBox);

    return rewards;
  }

  getXPProgress() {
    const needed = this.getXPForLevel(this.playerData.level);
    return {
      current: this.playerData.xp,
      needed,
      percentage: (this.playerData.xp / needed) * 100
    };
  }

  // Currency
  addCoins(amount) {
    this.playerData.coins += amount;
    this.savePlayerData();
    return this.playerData.coins;
  }

  spendCoins(amount) {
    if (this.playerData.coins < amount) return false;
    this.playerData.coins -= amount;
    this.savePlayerData();
    return true;
  }

  addGems(amount) {
    this.playerData.gems += amount;
    this.savePlayerData();
    return this.playerData.gems;
  }

  spendGems(amount) {
    if (this.playerData.gems < amount) return false;
    this.playerData.gems -= amount;
    this.savePlayerData();
    return true;
  }

  // Trophies
  addTrophies(amount) {
    this.playerData.trophies = Math.max(0, this.playerData.trophies + amount);
    this.savePlayerData();
    return this.playerData.trophies;
  }

  // Match Results
  recordMatchResult(result) {
    this.playerData.totalMatches++;

    if (result.won) {
      this.playerData.wins++;
      this.playerData.currentStreak++;
      this.playerData.bestStreak = Math.max(
        this.playerData.bestStreak,
        this.playerData.currentStreak
      );
    } else {
      this.playerData.currentStreak = 0;
    }

    // Update statistics
    this.playerData.statistics.totalStrokes += result.totalStrokes;
    this.playerData.statistics.totalHoles += result.holesPlayed;
    this.playerData.statistics.averageStrokes =
      this.playerData.statistics.totalStrokes / this.playerData.statistics.totalHoles;

    if (result.holeInOnes) {
      this.playerData.holeInOnes += result.holeInOnes;
    }

    // Track course plays
    if (!this.playerData.statistics.coursesPlayed[result.courseId]) {
      this.playerData.statistics.coursesPlayed[result.courseId] = 0;
    }
    this.playerData.statistics.coursesPlayed[result.courseId]++;

    // Calculate and apply rewards
    const rewards = this.calculateMatchRewards(result);
    this.addXP(rewards.xp);
    this.addCoins(rewards.coins);
    this.addTrophies(rewards.trophies);

    if (rewards.giftBox) {
      this.addGiftBox(rewards.giftBox);
    }

    this.savePlayerData();
    return rewards;
  }

  calculateMatchRewards(result) {
    let rewards = {
      xp: 50, // Base XP
      coins: 0,
      trophies: 0,
      giftBox: null
    };

    // Position-based rewards
    const positionMultipliers = [2.0, 1.5, 1.0, 0.5];
    const multiplier = positionMultipliers[result.position - 1] || 0.5;

    // XP calculation
    rewards.xp += result.holesPlayed * 10;
    rewards.xp += result.holeInOnes * 50;
    rewards.xp = Math.floor(rewards.xp * multiplier);

    // Coin rewards
    const baseCoins = result.entryFee || 100;
    if (result.won) {
      rewards.coins = Math.floor(baseCoins * 3 * multiplier);
    } else {
      rewards.coins = Math.floor(baseCoins * 0.5 * multiplier);
    }

    // Trophy changes
    if (result.won) {
      rewards.trophies = 30;
    } else {
      rewards.trophies = result.position <= 2 ? 10 : -10;
    }

    // Streak bonus
    if (this.playerData.currentStreak >= 3) {
      rewards.coins = Math.floor(rewards.coins * (1 + this.playerData.currentStreak * 0.1));
    }

    // Gift box for winners
    if (result.won && this.playerData.giftBoxes.length < 4) {
      const rand = Math.random();
      if (rand < 0.1) {
        rewards.giftBox = 'epic';
      } else if (rand < 0.4) {
        rewards.giftBox = 'rare';
      } else {
        rewards.giftBox = 'common';
      }
    }

    return rewards;
  }

  // Clubs
  unlockClub(clubId) {
    if (!this.playerData.ownedClubs[clubId]) {
      this.playerData.ownedClubs[clubId] = { level: 1, cards: 0 };
      this.savePlayerData();
      return true;
    }
    return false;
  }

  addClubCards(clubId, amount) {
    if (!this.playerData.ownedClubs[clubId]) {
      this.unlockClub(clubId);
    }
    this.playerData.ownedClubs[clubId].cards += amount;
    this.savePlayerData();
  }

  upgradeClub(clubId, cost) {
    const club = this.playerData.ownedClubs[clubId];
    if (!club) return { success: false, reason: 'Club not owned' };

    if (this.playerData.coins < cost.coins) {
      return { success: false, reason: 'Not enough coins' };
    }
    if (club.cards < cost.cards) {
      return { success: false, reason: 'Not enough cards' };
    }

    this.playerData.coins -= cost.coins;
    club.cards -= cost.cards;
    club.level++;
    this.savePlayerData();

    return { success: true, newLevel: club.level };
  }

  equipClub(clubId) {
    if (this.playerData.ownedClubs[clubId]) {
      this.playerData.equippedClub = clubId;
      this.savePlayerData();
      return true;
    }
    return false;
  }

  // Power-ups
  addPowerUp(powerUpId, amount = 1) {
    if (!this.playerData.powerUps[powerUpId]) {
      this.playerData.powerUps[powerUpId] = 0;
    }
    this.playerData.powerUps[powerUpId] += amount;
    this.savePlayerData();
  }

  usePowerUp(powerUpId) {
    if (!this.playerData.powerUps[powerUpId] || this.playerData.powerUps[powerUpId] <= 0) {
      return false;
    }
    this.playerData.powerUps[powerUpId]--;
    this.savePlayerData();
    return true;
  }

  getPowerUpCount(powerUpId) {
    return this.playerData.powerUps[powerUpId] || 0;
  }

  // Gift Boxes
  addGiftBox(type, unlockTime = null) {
    if (this.playerData.giftBoxes.length >= 4) {
      return false;
    }

    const unlockDurations = {
      common: 3 * 60 * 60 * 1000,    // 3 hours
      rare: 8 * 60 * 60 * 1000,      // 8 hours
      epic: 12 * 60 * 60 * 1000,     // 12 hours
      legendary: 24 * 60 * 60 * 1000 // 24 hours
    };

    this.playerData.giftBoxes.push({
      id: Date.now().toString(),
      type,
      createdAt: Date.now(),
      unlockStarted: unlockTime,
      unlockDuration: unlockDurations[type] || unlockDurations.common
    });

    this.savePlayerData();
    return true;
  }

  startGiftBoxUnlock(boxId) {
    const box = this.playerData.giftBoxes.find(b => b.id === boxId);
    if (box && !box.unlockStarted) {
      // Check if another box is already unlocking
      const unlocking = this.playerData.giftBoxes.find(b => b.unlockStarted && !this.isGiftBoxReady(b));
      if (unlocking) return false;

      box.unlockStarted = Date.now();
      this.savePlayerData();
      return true;
    }
    return false;
  }

  isGiftBoxReady(box) {
    if (!box.unlockStarted) return false;
    return Date.now() >= box.unlockStarted + box.unlockDuration;
  }

  getGiftBoxTimeRemaining(box) {
    if (!box.unlockStarted) return box.unlockDuration;
    const remaining = (box.unlockStarted + box.unlockDuration) - Date.now();
    return Math.max(0, remaining);
  }

  openGiftBox(boxId) {
    const boxIndex = this.playerData.giftBoxes.findIndex(b => b.id === boxId);
    if (boxIndex === -1) return null;

    const box = this.playerData.giftBoxes[boxIndex];
    if (!this.isGiftBoxReady(box)) return null;

    // Generate rewards based on box type
    const rewards = this.generateGiftBoxRewards(box.type);

    // Apply rewards
    this.addCoins(rewards.coins);
    if (rewards.gems) this.addGems(rewards.gems);
    rewards.clubs.forEach(club => {
      this.addClubCards(club.id, club.cards);
    });
    rewards.powerUps.forEach(pu => {
      this.addPowerUp(pu.id, pu.amount);
    });

    // Remove box
    this.playerData.giftBoxes.splice(boxIndex, 1);
    this.savePlayerData();

    return rewards;
  }

  generateGiftBoxRewards(type) {
    const rewards = {
      coins: 0,
      gems: 0,
      clubs: [],
      powerUps: []
    };

    const typeMultipliers = {
      common: 1,
      rare: 2,
      epic: 4,
      legendary: 8
    };
    const mult = typeMultipliers[type] || 1;

    // Coins
    rewards.coins = Math.floor((50 + Math.random() * 100) * mult);

    // Gems (rare chance)
    if (Math.random() < 0.2 * mult) {
      rewards.gems = Math.floor((1 + Math.random() * 5) * mult);
    }

    // Club cards
    const numClubRewards = 1 + Math.floor(Math.random() * mult);
    const clubPool = this.getClubPoolForRarity(type);

    for (let i = 0; i < numClubRewards; i++) {
      const clubId = clubPool[Math.floor(Math.random() * clubPool.length)];
      const existingReward = rewards.clubs.find(c => c.id === clubId);
      if (existingReward) {
        existingReward.cards += Math.floor((1 + Math.random() * 3) * mult);
      } else {
        rewards.clubs.push({
          id: clubId,
          cards: Math.floor((1 + Math.random() * 3) * mult)
        });
      }
    }

    // Power-ups
    if (Math.random() < 0.5) {
      const powerUpPool = ['power_shot', 'guide_extend', 'bounce_boost'];
      if (type === 'rare' || type === 'epic' || type === 'legendary') {
        powerUpPool.push('perfect_putt', 'slow_motion', 'magnet_ball');
      }
      if (type === 'epic' || type === 'legendary') {
        powerUpPool.push('ghost_ball', 'mulligan');
      }

      const puId = powerUpPool[Math.floor(Math.random() * powerUpPool.length)];
      rewards.powerUps.push({
        id: puId,
        amount: Math.floor((1 + Math.random() * 2) * mult)
      });
    }

    return rewards;
  }

  getClubPoolForRarity(boxType) {
    const commonClubs = ['basic_putter', 'steady_eddie', 'power_stroke'];
    const rareClubs = ['precision_pro', 'spin_master', 'distance_driver', 'guide_light'];
    const epicClubs = ['golden_touch', 'storm_chaser', 'phantom_glide', 'time_warp'];
    const legendaryClubs = ['excalibur', 'cosmic_crusher', 'rainbow_dream', 'void_walker'];

    switch (boxType) {
      case 'legendary':
        return [...commonClubs, ...rareClubs, ...epicClubs, ...legendaryClubs];
      case 'epic':
        return [...commonClubs, ...rareClubs, ...epicClubs];
      case 'rare':
        return [...commonClubs, ...rareClubs];
      default:
        return commonClubs;
    }
  }

  // Daily Rewards
  checkDailyReward() {
    const now = new Date();
    const today = now.toDateString();
    const lastClaim = this.playerData.dailyRewards.lastClaim;

    if (lastClaim === today) {
      return { canClaim: false, day: this.playerData.dailyRewards.currentDay };
    }

    // Check if streak should reset
    if (lastClaim) {
      const lastDate = new Date(lastClaim);
      const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
      if (diffDays > 1) {
        // Streak broken
        this.playerData.dailyRewards.currentDay = 0;
        this.playerData.dailyRewards.streak = 0;
      }
    }

    return {
      canClaim: true,
      day: (this.playerData.dailyRewards.currentDay % 7) + 1,
      streak: this.playerData.dailyRewards.streak
    };
  }

  claimDailyReward() {
    const check = this.checkDailyReward();
    if (!check.canClaim) return null;

    const day = check.day;
    const rewards = this.getDailyRewardForDay(day);

    // Apply rewards
    this.addCoins(rewards.coins);
    if (rewards.gems) this.addGems(rewards.gems);
    if (rewards.giftBox) this.addGiftBox(rewards.giftBox);
    if (rewards.powerUp) this.addPowerUp(rewards.powerUp.id, rewards.powerUp.amount);

    // Update daily reward state
    this.playerData.dailyRewards.lastClaim = new Date().toDateString();
    this.playerData.dailyRewards.currentDay++;
    this.playerData.dailyRewards.streak++;
    this.savePlayerData();

    return rewards;
  }

  getDailyRewardForDay(day) {
    const rewards = [
      { day: 1, coins: 100, icon: '🪙' },
      { day: 2, coins: 150, icon: '🪙' },
      { day: 3, coins: 200, powerUp: { id: 'power_shot', amount: 1 }, icon: '💪' },
      { day: 4, coins: 250, icon: '🪙' },
      { day: 5, coins: 300, gems: 5, icon: '💎' },
      { day: 6, coins: 400, powerUp: { id: 'perfect_putt', amount: 1 }, icon: '👁️' },
      { day: 7, coins: 500, gems: 10, giftBox: 'rare', icon: '🎁' }
    ];

    return rewards[day - 1] || rewards[0];
  }

  // Getters
  getPlayerData() {
    return this.playerData;
  }

  getLevel() {
    return this.playerData.level;
  }

  getCoins() {
    return this.playerData.coins;
  }

  getGems() {
    return this.playerData.gems;
  }

  getTrophies() {
    return this.playerData.trophies;
  }

  getEquippedClub() {
    return this.playerData.equippedClub;
  }

  getOwnedClubs() {
    return this.playerData.ownedClubs;
  }

  getGiftBoxes() {
    return this.playerData.giftBoxes;
  }

  getWinRate() {
    if (this.playerData.totalMatches === 0) return 0;
    return Math.round((this.playerData.wins / this.playerData.totalMatches) * 100);
  }

  // Reset (for testing)
  resetProgress() {
    this.playerData = this.getDefaultPlayerData();
    this.savePlayerData();
  }
}
