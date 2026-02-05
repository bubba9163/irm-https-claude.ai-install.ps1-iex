// Mini Golf Clash - Course Data
// Redesigned with interesting shapes, elevation, and fun obstacles

export const courses = [
  {
    id: 'sunny_meadow',
    name: 'Sunny Meadow',
    description: 'A beautiful meadow with gentle hills and flowers',
    difficulty: 'easy',
    unlockLevel: 1,
    entryFee: 100,
    maxReward: 300,
    theme: 'nature',
    holes: [
      {
        number: 1,
        par: 2,
        name: 'The Gentle Start',
        startPosition: { x: 0, y: 0, z: -3 },
        holePosition: { x: 0, y: 0, z: 3 },
        // Custom curved fairway shape
        shape: {
          type: 'path',
          width: 1.8,
          points: [
            { x: 0, z: -4 },
            { x: 0, z: 0 },
            { x: 0, z: 4 }
          ]
        },
        bounds: { minX: -2, maxX: 2, minZ: -4.5, maxZ: 4.5 },
        elevation: [
          { type: 'hill', position: { x: -1.5, z: 0 }, radius: 1, height: 0.15 },
          { type: 'hill', position: { x: 1.5, z: 0 }, radius: 1, height: 0.15 }
        ],
        obstacles: [],
        decorations: [
          { type: 'flower', position: { x: -1.2, z: -2 }, color: 0xff69b4 },
          { type: 'flower', position: { x: 1.2, z: -2 }, color: 0xffd700 },
          { type: 'flower', position: { x: -1.2, z: 2 }, color: 0xff4500 },
          { type: 'flower', position: { x: 1.2, z: 2 }, color: 0x9932cc },
          { type: 'butterfly', position: { x: 0, z: 0 } },
          { type: 'tree', position: { x: -2.5, z: 0 }, scale: 0.8 },
          { type: 'tree', position: { x: 2.5, z: 0 }, scale: 0.7 }
        ]
      },
      {
        number: 2,
        par: 3,
        name: 'Around the Bend',
        startPosition: { x: -2, y: 0, z: -3 },
        holePosition: { x: 2, y: 0, z: 3 },
        shape: {
          type: 'path',
          width: 1.6,
          points: [
            { x: -2.5, z: -4 },
            { x: -2, z: -1 },
            { x: 0, z: 0 },
            { x: 2, z: 1 },
            { x: 2.5, z: 4 }
          ]
        },
        bounds: { minX: -3.5, maxX: 3.5, minZ: -4.5, maxZ: 4.5 },
        elevation: [
          { type: 'slope', from: { x: -2, z: -2 }, to: { x: 0, z: 0 }, height: 0.1 }
        ],
        obstacles: [
          { type: 'rock', position: { x: 0, y: 0, z: -1 }, size: 0.3 },
          { type: 'rock', position: { x: 1, y: 0, z: 1 }, size: 0.25 }
        ],
        decorations: [
          { type: 'bush', position: { x: -1, z: 2 } },
          { type: 'bush', position: { x: 1, z: -2 } },
          { type: 'flower', position: { x: 0, z: 3 }, color: 0xff1493 }
        ]
      },
      {
        number: 3,
        par: 3,
        name: 'Twin Hills',
        startPosition: { x: 0, y: 0, z: -4 },
        holePosition: { x: 0, y: 0, z: 4 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: 0, z: -5 },
            { x: -1, z: -2 },
            { x: 1, z: 0 },
            { x: -1, z: 2 },
            { x: 0, z: 5 }
          ]
        },
        bounds: { minX: -3, maxX: 3, minZ: -5.5, maxZ: 5.5 },
        elevation: [
          { type: 'hill', position: { x: -1.2, z: -1 }, radius: 1.2, height: 0.2 },
          { type: 'hill', position: { x: 1.2, z: 1 }, radius: 1.2, height: 0.2 }
        ],
        obstacles: [
          { type: 'log', position: { x: 0, y: 0.1, z: 0 }, size: { x: 1.5, y: 0.15, z: 0.15 }, rotation: 0.3 }
        ],
        decorations: [
          { type: 'mushroom', position: { x: -2, z: -2 } },
          { type: 'mushroom', position: { x: 2, z: 2 } },
          { type: 'tree', position: { x: -3, z: 0 } },
          { type: 'tree', position: { x: 3, z: 0 } }
        ]
      }
    ]
  },
  {
    id: 'windmill_valley',
    name: 'Windmill Valley',
    description: 'Classic Dutch-style windmills in a charming village',
    difficulty: 'easy',
    unlockLevel: 3,
    entryFee: 200,
    maxReward: 600,
    theme: 'village',
    holes: [
      {
        number: 1,
        par: 3,
        name: 'The Mill',
        startPosition: { x: 0, y: 0, z: -4 },
        holePosition: { x: 0, y: 0, z: 4 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: 0, z: -5 },
            { x: 0, z: -1.5 },
            { x: 0, z: 1.5 },
            { x: 0, z: 5 }
          ]
        },
        bounds: { minX: -2.5, maxX: 2.5, minZ: -5.5, maxZ: 5.5 },
        obstacles: [
          { type: 'windmill', position: { x: 0, y: 0, z: 0 }, bladeLength: 1.2, bladeWidth: 0.2, speed: 1.5 }
        ],
        decorations: [
          { type: 'tulip', position: { x: -1.8, z: -3 }, color: 0xff0000 },
          { type: 'tulip', position: { x: 1.8, z: -3 }, color: 0xffff00 },
          { type: 'tulip', position: { x: -1.8, z: 3 }, color: 0xff69b4 },
          { type: 'tulip', position: { x: 1.8, z: 3 }, color: 0xff4500 },
          { type: 'fence', position: { x: -2.2, z: 0 }, length: 6 },
          { type: 'fence', position: { x: 2.2, z: 0 }, length: 6 }
        ]
      },
      {
        number: 2,
        par: 3,
        name: 'Double Trouble',
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: 0, z: -6 },
            { x: -1, z: -2 },
            { x: 1, z: 2 },
            { x: 0, z: 6 }
          ]
        },
        bounds: { minX: -3, maxX: 3, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'windmill', position: { x: -1, y: 0, z: -2 }, bladeLength: 1, speed: 1.8 },
          { type: 'windmill', position: { x: 1, y: 0, z: 2 }, bladeLength: 1, speed: -1.5 }
        ],
        decorations: [
          { type: 'bench', position: { x: -2.5, z: 0 } },
          { type: 'lamppost', position: { x: 2.5, z: 0 } }
        ]
      },
      {
        number: 3,
        par: 4,
        name: 'The Gauntlet',
        startPosition: { x: -3, y: 0, z: -4 },
        holePosition: { x: 3, y: 0, z: 4 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: -4, z: -5 },
            { x: -2, z: -2 },
            { x: 0, z: 0 },
            { x: 2, z: 2 },
            { x: 4, z: 5 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -5.5, maxZ: 5.5 },
        elevation: [
          { type: 'hill', position: { x: 0, z: 0 }, radius: 1.5, height: 0.25 }
        ],
        obstacles: [
          { type: 'windmill', position: { x: -2, y: 0, z: -1 }, speed: 1.5 },
          { type: 'windmill', position: { x: 0, y: 0.25, z: 0 }, speed: -2 },
          { type: 'windmill', position: { x: 2, y: 0, z: 1 }, speed: 1.2 }
        ],
        decorations: [
          { type: 'tree', position: { x: -4, z: 2 } },
          { type: 'tree', position: { x: 4, z: -2 } }
        ]
      }
    ]
  },
  {
    id: 'dino_park',
    name: 'Dino Park',
    description: 'Putt through prehistoric giants!',
    difficulty: 'medium',
    unlockLevel: 5,
    entryFee: 400,
    maxReward: 1200,
    theme: 'prehistoric',
    holes: [
      {
        number: 1,
        par: 3,
        name: 'T-Rex Trail',
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 2.2,
          points: [
            { x: 0, z: -6 },
            { x: 1, z: -2 },
            { x: -1, z: 2 },
            { x: 0, z: 6 }
          ]
        },
        bounds: { minX: -3, maxX: 3, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'dinosaur', position: { x: 0, y: 0, z: 0 }, dinoType: 'trex', color: 0x4caf50 }
        ],
        decorations: [
          { type: 'palm', position: { x: -2.5, z: -3 } },
          { type: 'palm', position: { x: 2.5, z: 3 } },
          { type: 'volcano', position: { x: 4, z: 0 }, scale: 0.5 },
          { type: 'rock', position: { x: -2, z: 1 }, scale: 0.8 },
          { type: 'rock', position: { x: 2, z: -1 }, scale: 0.6 },
          { type: 'fern', position: { x: -1.5, z: -4 } },
          { type: 'fern', position: { x: 1.5, z: 4 } }
        ]
      },
      {
        number: 2,
        par: 4,
        name: 'Brontosaurus Bridge',
        startPosition: { x: -3, y: 0, z: -4 },
        holePosition: { x: 3, y: 0, z: 4 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: -4, z: -5 },
            { x: -2, z: -2 },
            { x: 0, z: 0 },
            { x: 2, z: 2 },
            { x: 4, z: 5 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -5.5, maxZ: 5.5 },
        elevation: [
          { type: 'valley', position: { x: 0, z: 0 }, radius: 2, depth: 0.15 }
        ],
        obstacles: [
          { type: 'dinosaur', position: { x: -1.5, y: 0, z: -1 }, dinoType: 'bronto', color: 0x8bc34a },
          { type: 'dinosaur', position: { x: 1.5, y: 0, z: 1 }, dinoType: 'stego', color: 0x795548 },
          { type: 'bridge', position: { x: 0, y: 0, z: 0 }, size: { x: 1.5, y: 0.2, z: 2 }, material: 'wood' }
        ],
        decorations: [
          { type: 'palm', position: { x: -4, z: 0 } },
          { type: 'palm', position: { x: 4, z: 0 } },
          { type: 'bones', position: { x: 2, z: -3 } }
        ]
      },
      {
        number: 3,
        par: 4,
        name: 'Volcano Run',
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: 0, z: -7 },
            { x: -2, z: -3 },
            { x: 2, z: 0 },
            { x: -2, z: 3 },
            { x: 0, z: 7 }
          ]
        },
        bounds: { minX: -4, maxX: 4, minZ: -7.5, maxZ: 7.5 },
        elevation: [
          { type: 'hill', position: { x: 2, z: 0 }, radius: 1.5, height: 0.3 }
        ],
        obstacles: [
          { type: 'dinosaur', position: { x: -2, y: 0, z: -3 }, dinoType: 'raptor', color: 0xff5722 },
          { type: 'dinosaur', position: { x: 2, y: 0.3, z: 0 }, dinoType: 'trex', color: 0x9c27b0 },
          { type: 'dinosaur', position: { x: -2, y: 0, z: 3 }, dinoType: 'ptera', color: 0x2196f3 },
          { type: 'lavaStream', position: { x: 3, y: 0, z: 0 }, size: { x: 1, z: 4 } }
        ],
        decorations: [
          { type: 'volcano', position: { x: 4.5, z: 0 }, scale: 1, active: true },
          { type: 'palm', position: { x: -3.5, z: -5 } },
          { type: 'palm', position: { x: -3.5, z: 5 } }
        ]
      }
    ]
  },
  {
    id: 'fantasy_castle',
    name: 'Fantasy Castle',
    description: 'A magical kingdom with castles and dragons',
    difficulty: 'medium',
    unlockLevel: 8,
    entryFee: 600,
    maxReward: 1800,
    theme: 'medieval',
    holes: [
      {
        number: 1,
        par: 3,
        name: 'Castle Gates',
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: 0, z: -6 },
            { x: 0, z: 6 }
          ]
        },
        bounds: { minX: -3, maxX: 3, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'castle', position: { x: 0, y: 0, z: 0 }, gateWidth: 0.8 }
        ],
        decorations: [
          { type: 'torch', position: { x: -1.5, z: -3 } },
          { type: 'torch', position: { x: 1.5, z: -3 } },
          { type: 'banner', position: { x: -2.5, z: 0 }, color: 0xff0000 },
          { type: 'banner', position: { x: 2.5, z: 0 }, color: 0x0000ff },
          { type: 'cobblestone', area: { x: 0, z: 0, width: 2, length: 12 } }
        ]
      },
      {
        number: 2,
        par: 4,
        name: 'Dragon\'s Lair',
        startPosition: { x: -3, y: 0, z: -4 },
        holePosition: { x: 3, y: 0, z: 4 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: -4, z: -5 },
            { x: -2, z: -1 },
            { x: 1, z: 1 },
            { x: 4, z: 5 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -5.5, maxZ: 5.5 },
        elevation: [
          { type: 'hill', position: { x: 0, z: 0 }, radius: 2, height: 0.35 }
        ],
        obstacles: [
          { type: 'dragon', position: { x: 0, y: 0.35, z: 0 }, breathing: true },
          { type: 'moat', position: { x: -2, y: 0, z: 2 }, size: { x: 2, z: 1 } },
          { type: 'drawbridge', position: { x: -2, y: 0, z: 2 }, size: { x: 0.8, y: 0.1, z: 1.2 } }
        ],
        decorations: [
          { type: 'tower', position: { x: -4, z: -3 } },
          { type: 'tower', position: { x: 4, z: 3 } },
          { type: 'goldPile', position: { x: 0.5, z: 0.5 } }
        ]
      },
      {
        number: 3,
        par: 5,
        name: 'The Royal Court',
        startPosition: { x: 0, y: 0, z: -7 },
        holePosition: { x: 0, y: 0, z: 7 },
        shape: {
          type: 'path',
          width: 3,
          points: [
            { x: 0, z: -8 },
            { x: -2, z: -4 },
            { x: 2, z: 0 },
            { x: -2, z: 4 },
            { x: 0, z: 8 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -8.5, maxZ: 8.5 },
        obstacles: [
          { type: 'castle', position: { x: -2, y: 0, z: -4 }, gateWidth: 0.7, size: 'small' },
          { type: 'knight', position: { x: 1, y: 0, z: -2 }, patrolling: true },
          { type: 'fountain', position: { x: 2, y: 0, z: 0 } },
          { type: 'castle', position: { x: -2, y: 0, z: 4 }, gateWidth: 0.7, size: 'small' }
        ],
        decorations: [
          { type: 'throne', position: { x: 0, z: 7.5 } },
          { type: 'carpet', from: { x: 0, z: -8 }, to: { x: 0, z: 8 }, color: 0x8b0000 }
        ]
      }
    ]
  },
  {
    id: 'circus_fun',
    name: 'Circus Fun',
    description: 'Step right up to the greatest show on turf!',
    difficulty: 'medium',
    unlockLevel: 10,
    entryFee: 800,
    maxReward: 2400,
    theme: 'carnival',
    holes: [
      {
        number: 1,
        par: 3,
        name: 'Clown Around',
        startPosition: { x: 0, y: 0, z: -4 },
        holePosition: { x: 0, y: 0, z: 4 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: 0, z: -5 },
            { x: 0, z: 5 }
          ]
        },
        bounds: { minX: -3, maxX: 3, minZ: -5.5, maxZ: 5.5 },
        obstacles: [
          { type: 'clown', position: { x: 0, y: 0, z: 0 }, mouthWidth: 0.9, mouthHeight: 0.6 }
        ],
        decorations: [
          { type: 'balloon', position: { x: -2, z: -2 }, color: 0xff0000 },
          { type: 'balloon', position: { x: 2, z: -2 }, color: 0x00ff00 },
          { type: 'balloon', position: { x: -2, z: 2 }, color: 0x0000ff },
          { type: 'balloon', position: { x: 2, z: 2 }, color: 0xffff00 },
          { type: 'confetti', area: { x: 0, z: 0, radius: 3 } },
          { type: 'tent', position: { x: 4, z: 0 }, scale: 0.5 }
        ]
      },
      {
        number: 2,
        par: 3,
        name: 'Bumper Bonanza',
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 3,
          points: [
            { x: 0, z: -6 },
            { x: 0, z: 6 }
          ]
        },
        bounds: { minX: -3.5, maxX: 3.5, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'bumper', position: { x: -1.2, y: 0, z: -2.5 }, radius: 0.4, color: 0xff5722 },
          { type: 'bumper', position: { x: 1.2, y: 0, z: -2.5 }, radius: 0.4, color: 0x9c27b0 },
          { type: 'bumper', position: { x: 0, y: 0, z: 0 }, radius: 0.5, color: 0x00bcd4 },
          { type: 'bumper', position: { x: -1.2, y: 0, z: 2.5 }, radius: 0.4, color: 0xffeb3b },
          { type: 'bumper', position: { x: 1.2, y: 0, z: 2.5 }, radius: 0.4, color: 0x4caf50 }
        ],
        decorations: [
          { type: 'stars', area: { x: 0, z: 0, radius: 4 } },
          { type: 'lights', path: 'border' }
        ]
      },
      {
        number: 3,
        par: 4,
        name: 'The Big Top',
        startPosition: { x: -3, y: 0, z: -5 },
        holePosition: { x: 3, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: -4, z: -6 },
            { x: -1, z: -2 },
            { x: 1, z: 2 },
            { x: 4, z: 6 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'clown', position: { x: -1, y: 0, z: -2 }, mouthWidth: 0.7 },
          { type: 'bumper', position: { x: 0, y: 0, z: 0 }, radius: 0.6 },
          { type: 'clown', position: { x: 1, y: 0, z: 2 }, mouthWidth: 0.7 },
          { type: 'cannon', position: { x: 3, y: 0, z: -3 }, aimAt: { x: -3, z: 3 } }
        ],
        decorations: [
          { type: 'tent', position: { x: 0, z: 6 }, scale: 0.7 },
          { type: 'popcorn', position: { x: -4, z: 0 } },
          { type: 'cottonCandy', position: { x: 4, z: 0 } }
        ]
      }
    ]
  },
  {
    id: 'pirate_bay',
    name: 'Pirate Bay',
    description: 'Arrr! Navigate treacherous waters for treasure!',
    difficulty: 'hard',
    unlockLevel: 15,
    entryFee: 1000,
    maxReward: 3500,
    theme: 'pirate',
    holes: [
      {
        number: 1,
        par: 4,
        name: 'Skull Cove',
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: 0, z: -6 },
            { x: -1, z: -2 },
            { x: 1, z: 2 },
            { x: 0, z: 6 }
          ]
        },
        bounds: { minX: -4, maxX: 4, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'skull', position: { x: 0, y: 0, z: 0 }, openMouth: true },
          { type: 'waterHazard', position: { x: -2.5, y: 0, z: 0 }, size: { x: 2, z: 6 } },
          { type: 'waterHazard', position: { x: 2.5, y: 0, z: 0 }, size: { x: 2, z: 6 } }
        ],
        decorations: [
          { type: 'palmTree', position: { x: -3.5, z: -4 } },
          { type: 'palmTree', position: { x: 3.5, z: 4 } },
          { type: 'treasure', position: { x: 0, z: 5.5 } },
          { type: 'anchor', position: { x: -3, z: 3 } },
          { type: 'barrel', position: { x: 3, z: -3 } }
        ]
      },
      {
        number: 2,
        par: 4,
        name: 'Ship\'s Deck',
        startPosition: { x: -4, y: 0, z: -4 },
        holePosition: { x: 4, y: 0, z: 4 },
        shape: {
          type: 'ship',
          width: 3,
          length: 10
        },
        bounds: { minX: -5, maxX: 5, minZ: -5.5, maxZ: 5.5 },
        elevation: [
          { type: 'ramp', from: { x: -3, z: -3 }, to: { x: -1, z: -1 }, height: 0.2 },
          { type: 'ramp', from: { x: 1, z: 1 }, to: { x: 3, z: 3 }, height: 0.2 }
        ],
        obstacles: [
          { type: 'mast', position: { x: 0, y: 0, z: 0 }, radius: 0.2 },
          { type: 'cannon', position: { x: -2, y: 0, z: 1 } },
          { type: 'cannon', position: { x: 2, y: 0, z: -1 } },
          { type: 'rope', from: { x: -2, z: -2 }, to: { x: 2, z: 2 } }
        ],
        decorations: [
          { type: 'flag', position: { x: 0, z: 0 }, design: 'jollyRoger' },
          { type: 'wheel', position: { x: 0, z: -4 } },
          { type: 'parrot', position: { x: 1, z: -3 } }
        ]
      },
      {
        number: 3,
        par: 5,
        name: 'Kraken\'s Domain',
        startPosition: { x: 0, y: 0, z: -7 },
        holePosition: { x: 0, y: 0, z: 7 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: 0, z: -8 },
            { x: -2, z: -4 },
            { x: 2, z: 0 },
            { x: -2, z: 4 },
            { x: 0, z: 8 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -8.5, maxZ: 8.5 },
        obstacles: [
          { type: 'tentacle', position: { x: -2, y: 0, z: -4 }, animated: true },
          { type: 'tentacle', position: { x: 2, y: 0, z: 0 }, animated: true },
          { type: 'tentacle', position: { x: -2, y: 0, z: 4 }, animated: true },
          { type: 'whirlpool', position: { x: 0, y: 0, z: 0 }, radius: 1, pull: 0.5 },
          { type: 'waterHazard', position: { x: 3, y: 0, z: 0 }, size: { x: 3, z: 8 } }
        ],
        decorations: [
          { type: 'shipwreck', position: { x: 4, z: -5 } },
          { type: 'treasure', position: { x: 0, z: 7.5 } }
        ]
      }
    ]
  },
  {
    id: 'space_odyssey',
    name: 'Space Odyssey',
    description: 'Golf among the stars and alien worlds!',
    difficulty: 'hard',
    unlockLevel: 20,
    entryFee: 1500,
    maxReward: 5000,
    theme: 'space',
    holes: [
      {
        number: 1,
        par: 4,
        name: 'Moon Base',
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: 0, z: -7 },
            { x: 0, z: 7 }
          ]
        },
        bounds: { minX: -4, maxX: 4, minZ: -7.5, maxZ: 7.5 },
        gravity: 0.3, // Low gravity!
        obstacles: [
          { type: 'crater', position: { x: -1, y: 0, z: -3 }, radius: 0.8, depth: 0.2 },
          { type: 'crater', position: { x: 1, y: 0, z: 0 }, radius: 1, depth: 0.25 },
          { type: 'crater', position: { x: -1, y: 0, z: 3 }, radius: 0.8, depth: 0.2 },
          { type: 'moonRock', position: { x: 2, y: 0, z: -2 }, size: 0.5 },
          { type: 'moonRock', position: { x: -2, y: 0, z: 2 }, size: 0.4 }
        ],
        decorations: [
          { type: 'astronaut', position: { x: -3, z: 0 } },
          { type: 'flag', position: { x: 3, z: -4 }, design: 'moon' },
          { type: 'earth', position: { x: 5, z: 5 }, scale: 2, inSky: true },
          { type: 'stars', density: 'high' }
        ]
      },
      {
        number: 2,
        par: 5,
        name: 'Asteroid Belt',
        startPosition: { x: -4, y: 0, z: -5 },
        holePosition: { x: 4, y: 0, z: 5 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: -5, z: -6 },
            { x: -2, z: -2 },
            { x: 2, z: 2 },
            { x: 5, z: 6 }
          ]
        },
        bounds: { minX: -6, maxX: 6, minZ: -6.5, maxZ: 6.5 },
        obstacles: [
          { type: 'asteroid', position: { x: -2, y: 0, z: -2 }, size: 0.6, rotating: true },
          { type: 'asteroid', position: { x: 0, y: 0, z: 0 }, size: 0.8, rotating: true },
          { type: 'asteroid', position: { x: 2, y: 0, z: 2 }, size: 0.5, rotating: true },
          { type: 'blackHole', position: { x: 3, y: 0, z: -2 }, radius: 0.5, pull: 0.3 },
          { type: 'launchPad', position: { x: -3, y: 0, z: 0 }, boostDirection: { x: 1, z: 1 } }
        ],
        decorations: [
          { type: 'spaceship', position: { x: -5, z: 3 } },
          { type: 'satellite', position: { x: 4, z: -4 } },
          { type: 'nebula', color: 0x9c27b0 }
        ]
      },
      {
        number: 3,
        par: 5,
        name: 'Alien World',
        startPosition: { x: 0, y: 0, z: -8 },
        holePosition: { x: 0, y: 0, z: 8 },
        shape: {
          type: 'path',
          width: 3,
          points: [
            { x: 0, z: -9 },
            { x: -3, z: -4 },
            { x: 3, z: 0 },
            { x: -3, z: 4 },
            { x: 0, z: 9 }
          ]
        },
        bounds: { minX: -5, maxX: 5, minZ: -9.5, maxZ: 9.5 },
        gravity: 0.5, // Different gravity
        obstacles: [
          { type: 'alienPlant', position: { x: -2, y: 0, z: -5 }, tentacles: true },
          { type: 'geyser', position: { x: 1, y: 0, z: -2 }, interval: 3 },
          { type: 'portal', position: { x: 3, y: 0, z: 0 }, exitPosition: { x: -3, z: 4 } },
          { type: 'alienPlant', position: { x: 2, y: 0, z: 5 }, tentacles: true },
          { type: 'forcefield', position: { x: 0, y: 0, z: 6 }, width: 2, flickering: true }
        ],
        decorations: [
          { type: 'alienCrystal', position: { x: -4, z: 0 }, color: 0x00ffff },
          { type: 'alienCrystal', position: { x: 4, z: 0 }, color: 0xff00ff },
          { type: 'ufo', position: { x: 0, z: 0 }, hovering: true },
          { type: 'alienSky', planets: ['saturn', 'nebula'] }
        ]
      }
    ]
  },
  {
    id: 'inferno_island',
    name: 'Inferno Island',
    description: 'Survive the ultimate volcanic challenge!',
    difficulty: 'expert',
    unlockLevel: 25,
    entryFee: 2000,
    maxReward: 7500,
    theme: 'volcanic',
    holes: [
      {
        number: 1,
        par: 4,
        name: 'Lava Flow',
        startPosition: { x: 0, y: 0, z: -7 },
        holePosition: { x: 0, y: 0, z: 7 },
        shape: {
          type: 'path',
          width: 2,
          points: [
            { x: 0, z: -8 },
            { x: -1.5, z: -4 },
            { x: 1.5, z: 0 },
            { x: -1.5, z: 4 },
            { x: 0, z: 8 }
          ]
        },
        bounds: { minX: -4, maxX: 4, minZ: -8.5, maxZ: 8.5 },
        obstacles: [
          { type: 'lavaStream', position: { x: -2.5, y: 0, z: 0 }, size: { x: 1.5, z: 10 } },
          { type: 'lavaStream', position: { x: 2.5, y: 0, z: 0 }, size: { x: 1.5, z: 10 } },
          { type: 'fireGeyser', position: { x: 0, y: 0, z: -2 }, interval: 2.5 },
          { type: 'fireGeyser', position: { x: 0, y: 0, z: 2 }, interval: 2.5 },
          { type: 'obsidianRock', position: { x: 1, y: 0, z: -5 }, size: 0.4 },
          { type: 'obsidianRock', position: { x: -1, y: 0, z: 5 }, size: 0.4 }
        ],
        decorations: [
          { type: 'volcano', position: { x: 5, z: 0 }, active: true, scale: 1.2 },
          { type: 'smoke', area: { x: 0, z: 0, radius: 5 } },
          { type: 'ember', density: 'medium' }
        ]
      },
      {
        number: 2,
        par: 5,
        name: 'The Gauntlet of Fire',
        startPosition: { x: -5, y: 0, z: -6 },
        holePosition: { x: 5, y: 0, z: 6 },
        shape: {
          type: 'path',
          width: 2.5,
          points: [
            { x: -6, z: -7 },
            { x: -3, z: -3 },
            { x: 0, z: 0 },
            { x: 3, z: 3 },
            { x: 6, z: 7 }
          ]
        },
        bounds: { minX: -7, maxX: 7, minZ: -7.5, maxZ: 7.5 },
        elevation: [
          { type: 'hill', position: { x: 0, z: 0 }, radius: 2, height: 0.4 }
        ],
        obstacles: [
          { type: 'firePillar', position: { x: -3, y: 0, z: -3 }, height: 0.8, pulsing: true },
          { type: 'lavaPool', position: { x: 0, y: 0.4, z: 0 }, radius: 1 },
          { type: 'firePillar', position: { x: 3, y: 0, z: 3 }, height: 0.8, pulsing: true },
          { type: 'movingPlatform', position: { x: -1.5, y: 0, z: -1.5 },
            path: [{ x: -1.5, z: -1.5 }, { x: 1.5, z: 1.5 }], speed: 0.5 }
        ],
        decorations: [
          { type: 'volcano', position: { x: -6, z: 4 }, active: true },
          { type: 'volcano', position: { x: 6, z: -4 }, active: true }
        ]
      },
      {
        number: 3,
        par: 6,
        name: 'Volcano\'s Heart',
        startPosition: { x: 0, y: 0, z: -9 },
        holePosition: { x: 0, y: 0, z: 9 },
        shape: {
          type: 'path',
          width: 3,
          points: [
            { x: 0, z: -10 },
            { x: -3, z: -5 },
            { x: 3, z: 0 },
            { x: -3, z: 5 },
            { x: 0, z: 10 }
          ]
        },
        bounds: { minX: -6, maxX: 6, minZ: -10.5, maxZ: 10.5 },
        obstacles: [
          { type: 'dragon', position: { x: 0, y: 0, z: 0 }, breathing: true, fireInterval: 4 },
          { type: 'lavaStream', position: { x: -4, y: 0, z: -5 }, size: { x: 2, z: 4 } },
          { type: 'lavaStream', position: { x: 4, y: 0, z: 5 }, size: { x: 2, z: 4 } },
          { type: 'fireGeyser', position: { x: -2, y: 0, z: -7 }, interval: 3 },
          { type: 'fireGeyser', position: { x: 2, y: 0, z: 7 }, interval: 3 },
          { type: 'collapsingBridge', position: { x: -3, y: 0, z: -3 }, size: { x: 1.5, z: 2 } },
          { type: 'collapsingBridge', position: { x: 3, y: 0, z: 3 }, size: { x: 1.5, z: 2 } }
        ],
        decorations: [
          { type: 'volcano', position: { x: 0, z: 0 }, active: true, scale: 0.3, inCourse: true },
          { type: 'lavafalls', position: { x: -5, z: 0 } },
          { type: 'lavafalls', position: { x: 5, z: 0 } },
          { type: 'ember', density: 'high' },
          { type: 'smoke', density: 'heavy' }
        ]
      }
    ]
  }
];

export function getCourseById(id) {
  return courses.find(c => c.id === id);
}

export function getUnlockedCourses(playerLevel) {
  return courses.filter(c => c.unlockLevel <= playerLevel);
}

export function getCourseDifficultyColor(difficulty) {
  const colors = {
    easy: '#4caf50',
    medium: '#ffc107',
    hard: '#ff5722',
    expert: '#9c27b0'
  };
  return colors[difficulty] || colors.easy;
}
