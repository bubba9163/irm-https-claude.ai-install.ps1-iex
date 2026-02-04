// Mini Golf Clash - Club/Putter Data
// Each club has unique stats that can be upgraded

export const clubs = [
  // Common Clubs
  {
    id: 'basic_putter',
    name: 'Basic Putter',
    rarity: 'common',
    description: 'A reliable starter putter for beginners',
    icon: '🏌️',
    maxLevel: 10,
    unlockMethod: 'starter',
    baseStats: {
      power: 30,
      accuracy: 40,
      spin: 20,
      guide: 25
    },
    upgradeMultiplier: 1.08,
    upgradeCost: {
      coins: 100,
      cards: 2
    }
  },
  {
    id: 'steady_eddie',
    name: 'Steady Eddie',
    rarity: 'common',
    description: 'Extra stability for consistent shots',
    icon: '🎯',
    maxLevel: 10,
    unlockMethod: 'chest',
    baseStats: {
      power: 25,
      accuracy: 50,
      spin: 15,
      guide: 35
    },
    upgradeMultiplier: 1.08,
    upgradeCost: {
      coins: 100,
      cards: 2
    }
  },
  {
    id: 'power_stroke',
    name: 'Power Stroke',
    rarity: 'common',
    description: 'Hit harder when you need the distance',
    icon: '💪',
    maxLevel: 10,
    unlockMethod: 'chest',
    baseStats: {
      power: 50,
      accuracy: 30,
      spin: 25,
      guide: 20
    },
    upgradeMultiplier: 1.08,
    upgradeCost: {
      coins: 100,
      cards: 2
    }
  },

  // Rare Clubs
  {
    id: 'precision_pro',
    name: 'Precision Pro',
    rarity: 'rare',
    description: 'Professional grade accuracy for serious players',
    icon: '🎱',
    maxLevel: 12,
    unlockMethod: 'chest',
    unlockLevel: 5,
    baseStats: {
      power: 40,
      accuracy: 60,
      spin: 35,
      guide: 50
    },
    upgradeMultiplier: 1.1,
    upgradeCost: {
      coins: 250,
      cards: 4
    }
  },
  {
    id: 'spin_master',
    name: 'Spin Master',
    rarity: 'rare',
    description: 'Add wicked curves to your shots',
    icon: '🌀',
    maxLevel: 12,
    unlockMethod: 'chest',
    unlockLevel: 7,
    baseStats: {
      power: 35,
      accuracy: 45,
      spin: 70,
      guide: 40
    },
    upgradeMultiplier: 1.1,
    upgradeCost: {
      coins: 250,
      cards: 4
    }
  },
  {
    id: 'distance_driver',
    name: 'Distance Driver',
    rarity: 'rare',
    description: 'Maximum power for long holes',
    icon: '🚀',
    maxLevel: 12,
    unlockMethod: 'chest',
    unlockLevel: 10,
    baseStats: {
      power: 70,
      accuracy: 35,
      spin: 30,
      guide: 30
    },
    upgradeMultiplier: 1.1,
    upgradeCost: {
      coins: 250,
      cards: 4
    }
  },
  {
    id: 'guide_light',
    name: 'Guide Light',
    rarity: 'rare',
    description: 'Extended aim guide shows your path',
    icon: '🔦',
    maxLevel: 12,
    unlockMethod: 'chest',
    unlockLevel: 8,
    baseStats: {
      power: 35,
      accuracy: 50,
      spin: 25,
      guide: 75
    },
    upgradeMultiplier: 1.1,
    upgradeCost: {
      coins: 250,
      cards: 4
    }
  },

  // Epic Clubs
  {
    id: 'golden_touch',
    name: 'Golden Touch',
    rarity: 'epic',
    description: 'The Midas of putters - everything it touches turns to gold',
    icon: '👑',
    maxLevel: 15,
    unlockMethod: 'chest',
    unlockLevel: 12,
    baseStats: {
      power: 55,
      accuracy: 65,
      spin: 55,
      guide: 60
    },
    upgradeMultiplier: 1.12,
    upgradeCost: {
      coins: 500,
      cards: 8
    },
    specialAbility: {
      name: 'Golden Bonus',
      description: '+10% coins from matches'
    }
  },
  {
    id: 'storm_chaser',
    name: 'Storm Chaser',
    rarity: 'epic',
    description: 'Harness the power of lightning in your swing',
    icon: '⚡',
    maxLevel: 15,
    unlockMethod: 'chest',
    unlockLevel: 15,
    baseStats: {
      power: 80,
      accuracy: 50,
      spin: 45,
      guide: 45
    },
    upgradeMultiplier: 1.12,
    upgradeCost: {
      coins: 500,
      cards: 8
    },
    specialAbility: {
      name: 'Lightning Strike',
      description: '10% chance for +20% power'
    }
  },
  {
    id: 'phantom_glide',
    name: 'Phantom Glide',
    rarity: 'epic',
    description: 'Smooth as a ghost gliding through walls',
    icon: '👻',
    maxLevel: 15,
    unlockMethod: 'chest',
    unlockLevel: 18,
    baseStats: {
      power: 50,
      accuracy: 70,
      spin: 60,
      guide: 65
    },
    upgradeMultiplier: 1.12,
    upgradeCost: {
      coins: 500,
      cards: 8
    },
    specialAbility: {
      name: 'Phase Through',
      description: '5% chance ball passes through one obstacle'
    }
  },
  {
    id: 'time_warp',
    name: 'Time Warp',
    rarity: 'epic',
    description: 'Bend time to perfect your aim',
    icon: '⏰',
    maxLevel: 15,
    unlockMethod: 'chest',
    unlockLevel: 20,
    baseStats: {
      power: 45,
      accuracy: 75,
      spin: 50,
      guide: 80
    },
    upgradeMultiplier: 1.12,
    upgradeCost: {
      coins: 500,
      cards: 8
    },
    specialAbility: {
      name: 'Slow Motion',
      description: '+2 seconds aim time'
    }
  },

  // Legendary Clubs
  {
    id: 'excalibur',
    name: 'Excalibur',
    rarity: 'legendary',
    description: 'The legendary putter of champions - only the worthy can wield it',
    icon: '⚔️',
    maxLevel: 20,
    unlockMethod: 'chest',
    unlockLevel: 25,
    baseStats: {
      power: 75,
      accuracy: 75,
      spin: 70,
      guide: 70
    },
    upgradeMultiplier: 1.15,
    upgradeCost: {
      coins: 1000,
      cards: 15
    },
    specialAbility: {
      name: 'Kings Blessing',
      description: '+15% XP from matches, +5% hole-in-one chance'
    }
  },
  {
    id: 'cosmic_crusher',
    name: 'Cosmic Crusher',
    rarity: 'legendary',
    description: 'Forged from a meteor, this putter has otherworldly power',
    icon: '☄️',
    maxLevel: 20,
    unlockMethod: 'chest',
    unlockLevel: 30,
    baseStats: {
      power: 90,
      accuracy: 60,
      spin: 75,
      guide: 60
    },
    upgradeMultiplier: 1.15,
    upgradeCost: {
      coins: 1000,
      cards: 15
    },
    specialAbility: {
      name: 'Gravity Well',
      description: 'Ball attracted to hole when within 1.5m'
    }
  },
  {
    id: 'rainbow_dream',
    name: 'Rainbow Dream',
    rarity: 'legendary',
    description: 'A magical putter that trails rainbows',
    icon: '🌈',
    maxLevel: 20,
    unlockMethod: 'chest',
    unlockLevel: 35,
    baseStats: {
      power: 70,
      accuracy: 80,
      spin: 80,
      guide: 75
    },
    upgradeMultiplier: 1.15,
    upgradeCost: {
      coins: 1000,
      cards: 15
    },
    specialAbility: {
      name: 'Lucky Charm',
      description: '+20% reward multiplier, rare chest drop rate +10%'
    }
  },
  {
    id: 'void_walker',
    name: 'Void Walker',
    rarity: 'legendary',
    description: 'Step into the void and emerge victorious',
    icon: '🕳️',
    maxLevel: 20,
    unlockMethod: 'chest',
    unlockLevel: 40,
    baseStats: {
      power: 65,
      accuracy: 85,
      spin: 70,
      guide: 90
    },
    upgradeMultiplier: 1.15,
    upgradeCost: {
      coins: 1000,
      cards: 15
    },
    specialAbility: {
      name: 'Void Sight',
      description: 'See 3 bounces ahead, +10% accuracy near walls'
    }
  }
];

export function getClubById(id) {
  return clubs.find(c => c.id === id);
}

export function getClubsByRarity(rarity) {
  return clubs.filter(c => c.rarity === rarity);
}

export function calculateClubStats(club, level) {
  const multiplier = Math.pow(club.upgradeMultiplier, level - 1);
  return {
    power: Math.round(club.baseStats.power * multiplier),
    accuracy: Math.round(club.baseStats.accuracy * multiplier),
    spin: Math.round(club.baseStats.spin * multiplier),
    guide: Math.round(club.baseStats.guide * multiplier)
  };
}

export function getUpgradeCost(club, currentLevel) {
  const multiplier = Math.pow(1.5, currentLevel - 1);
  return {
    coins: Math.round(club.upgradeCost.coins * multiplier),
    cards: Math.round(club.upgradeCost.cards * Math.pow(1.2, currentLevel - 1))
  };
}

export function getRarityColor(rarity) {
  const colors = {
    common: '#94a3b8',
    rare: '#3b82f6',
    epic: '#8b5cf6',
    legendary: '#fbbf24'
  };
  return colors[rarity] || colors.common;
}

export function getRarityGradient(rarity) {
  const gradients = {
    common: 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)',
    rare: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    epic: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    legendary: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)'
  };
  return gradients[rarity] || gradients.common;
}
