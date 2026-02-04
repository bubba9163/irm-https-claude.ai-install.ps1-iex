// Mini Golf Clash - Power-Up Data
// Power-ups provide special abilities during matches

export const powerUps = [
  {
    id: 'power_shot',
    name: 'Power Shot',
    description: 'Increases shot power by 50% for one shot',
    icon: '💪',
    rarity: 'common',
    duration: 'oneShot',
    effect: {
      type: 'powerMultiplier',
      value: 1.5
    },
    cost: {
      coins: 50
    },
    maxStack: 5
  },
  {
    id: 'guide_extend',
    name: 'Extended Guide',
    description: 'Shows a longer aim prediction line',
    icon: '🎯',
    rarity: 'common',
    duration: 'oneShot',
    effect: {
      type: 'guideLength',
      value: 2.0 // Double guide length
    },
    cost: {
      coins: 50
    },
    maxStack: 5
  },
  {
    id: 'perfect_putt',
    name: 'Perfect Putt',
    description: 'Shows the exact path to the hole',
    icon: '👁️',
    rarity: 'rare',
    duration: 'oneShot',
    effect: {
      type: 'showPath',
      value: true
    },
    cost: {
      coins: 100
    },
    maxStack: 3
  },
  {
    id: 'slow_motion',
    name: 'Slow Motion',
    description: 'Slows down time for precise aiming',
    icon: '⏰',
    rarity: 'rare',
    duration: 'oneShot',
    effect: {
      type: 'slowMotion',
      value: 0.5 // Half speed
    },
    cost: {
      coins: 100
    },
    maxStack: 3
  },
  {
    id: 'magnet_ball',
    name: 'Magnet Ball',
    description: 'Ball is attracted to the hole when close',
    icon: '🧲',
    rarity: 'rare',
    duration: 'oneShot',
    effect: {
      type: 'magnetAttraction',
      range: 1.5,
      strength: 0.5
    },
    cost: {
      coins: 150
    },
    maxStack: 3
  },
  {
    id: 'ghost_ball',
    name: 'Ghost Ball',
    description: 'Ball passes through one obstacle',
    icon: '👻',
    rarity: 'epic',
    duration: 'oneShot',
    effect: {
      type: 'phaseThrough',
      count: 1
    },
    cost: {
      coins: 200,
      gems: 5
    },
    maxStack: 2
  },
  {
    id: 'bounce_boost',
    name: 'Bounce Boost',
    description: 'Ball bounces off walls with extra speed',
    icon: '🏀',
    rarity: 'common',
    duration: 'oneShot',
    effect: {
      type: 'bounceMultiplier',
      value: 1.3
    },
    cost: {
      coins: 75
    },
    maxStack: 5
  },
  {
    id: 'sticky_ball',
    name: 'Sticky Ball',
    description: 'Ball stops quickly after landing',
    icon: '🍯',
    rarity: 'rare',
    duration: 'oneShot',
    effect: {
      type: 'friction',
      value: 0.8 // High friction
    },
    cost: {
      coins: 100
    },
    maxStack: 3
  },
  {
    id: 'ice_ball',
    name: 'Ice Ball',
    description: 'Ball glides further with less friction',
    icon: '🧊',
    rarity: 'rare',
    duration: 'oneShot',
    effect: {
      type: 'friction',
      value: 0.99 // Very low friction
    },
    cost: {
      coins: 100
    },
    maxStack: 3
  },
  {
    id: 'mulligan',
    name: 'Mulligan',
    description: 'Redo your last shot',
    icon: '🔄',
    rarity: 'epic',
    duration: 'instant',
    effect: {
      type: 'redo',
      value: true
    },
    cost: {
      coins: 250,
      gems: 10
    },
    maxStack: 2
  },
  {
    id: 'wind_shield',
    name: 'Wind Shield',
    description: 'Negates wind effect for one shot',
    icon: '🛡️',
    rarity: 'common',
    duration: 'oneShot',
    effect: {
      type: 'ignoreWind',
      value: true
    },
    cost: {
      coins: 75
    },
    maxStack: 5
  },
  {
    id: 'super_spin',
    name: 'Super Spin',
    description: 'Add extra spin control to your shot',
    icon: '🌀',
    rarity: 'rare',
    duration: 'oneShot',
    effect: {
      type: 'spinMultiplier',
      value: 2.0
    },
    cost: {
      coins: 125
    },
    maxStack: 3
  },
  {
    id: 'xray_vision',
    name: 'X-Ray Vision',
    description: 'See through obstacles to plan your shot',
    icon: '🔍',
    rarity: 'epic',
    duration: 'oneShot',
    effect: {
      type: 'seeThrough',
      value: true
    },
    cost: {
      coins: 175,
      gems: 5
    },
    maxStack: 2
  },
  {
    id: 'lucky_shot',
    name: 'Lucky Shot',
    description: 'Increased chance of hole-in-one',
    icon: '🍀',
    rarity: 'epic',
    duration: 'oneShot',
    effect: {
      type: 'holeInOneBonus',
      value: 0.15 // +15% chance
    },
    cost: {
      gems: 15
    },
    maxStack: 2
  },
  {
    id: 'teleport',
    name: 'Teleport',
    description: 'Move ball forward 2 meters',
    icon: '✨',
    rarity: 'legendary',
    duration: 'instant',
    effect: {
      type: 'teleport',
      distance: 2
    },
    cost: {
      gems: 25
    },
    maxStack: 1
  }
];

export function getPowerUpById(id) {
  return powerUps.find(p => p.id === id);
}

export function getPowerUpsByRarity(rarity) {
  return powerUps.filter(p => p.rarity === rarity);
}

export function getPowerUpCost(powerUp, quantity = 1) {
  return {
    coins: (powerUp.cost.coins || 0) * quantity,
    gems: (powerUp.cost.gems || 0) * quantity
  };
}

export function getActivePowerUps() {
  return powerUps.filter(p => p.duration !== 'instant');
}

export function getInstantPowerUps() {
  return powerUps.filter(p => p.duration === 'instant');
}

// Power-up effects application
export function applyPowerUpEffect(effect, gameState) {
  switch (effect.type) {
    case 'powerMultiplier':
      return { ...gameState, powerMultiplier: (gameState.powerMultiplier || 1) * effect.value };

    case 'guideLength':
      return { ...gameState, guideLength: (gameState.guideLength || 1) * effect.value };

    case 'showPath':
      return { ...gameState, showPerfectPath: true };

    case 'slowMotion':
      return { ...gameState, timeScale: effect.value };

    case 'magnetAttraction':
      return { ...gameState, magnetRange: effect.range, magnetStrength: effect.strength };

    case 'phaseThrough':
      return { ...gameState, phaseThroughCount: effect.count };

    case 'bounceMultiplier':
      return { ...gameState, bounceMultiplier: effect.value };

    case 'friction':
      return { ...gameState, frictionOverride: effect.value };

    case 'ignoreWind':
      return { ...gameState, ignoreWind: true };

    case 'spinMultiplier':
      return { ...gameState, spinMultiplier: effect.value };

    case 'seeThrough':
      return { ...gameState, xRayVision: true };

    case 'holeInOneBonus':
      return { ...gameState, holeInOneBonus: effect.value };

    default:
      return gameState;
  }
}
