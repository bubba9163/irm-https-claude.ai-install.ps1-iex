// Mini Golf Clash - Course Data
// Each course has multiple holes with increasing difficulty

export const courses = [
  {
    id: 'beginner_meadow',
    name: 'Beginner Meadow',
    description: 'A peaceful meadow perfect for learning the basics',
    difficulty: 'easy',
    unlockLevel: 1,
    entryFee: 100,
    maxReward: 300,
    theme: 'nature',
    holes: [
      {
        number: 1,
        par: 2,
        startPosition: { x: 0, y: 0, z: -4 },
        holePosition: { x: 0, y: 0, z: 4 },
        bounds: { minX: -2, maxX: 2, minZ: -5, maxZ: 5 },
        obstacles: [],
        decorations: [
          { type: 'flower', position: { x: -1.5, z: 0 }, color: 0xff69b4 },
          { type: 'flower', position: { x: 1.5, z: 0 }, color: 0xffd700 }
        ]
      },
      {
        number: 2,
        par: 2,
        startPosition: { x: 0, y: 0, z: -4 },
        holePosition: { x: 0, y: 0, z: 4 },
        bounds: { minX: -2, maxX: 2, minZ: -5, maxZ: 5 },
        obstacles: [
          { type: 'box', position: { x: 0, y: 0.15, z: 0 }, size: { x: 1, y: 0.3, z: 0.3 }, material: 'wood' }
        ],
        decorations: [
          { type: 'bush', position: { x: -2.5, z: 2 } }
        ]
      },
      {
        number: 3,
        par: 3,
        startPosition: { x: -3, y: 0, z: -4 },
        holePosition: { x: 3, y: 0, z: 4 },
        bounds: { minX: -4, maxX: 4, minZ: -5, maxZ: 5 },
        obstacles: [
          { type: 'box', position: { x: 0, y: 0.15, z: -2 }, size: { x: 2, y: 0.3, z: 0.3 }, material: 'wood' },
          { type: 'box', position: { x: 0, y: 0.15, z: 2 }, size: { x: 2, y: 0.3, z: 0.3 }, material: 'wood' }
        ],
        decorations: [
          { type: 'tree', position: { x: -4.5, z: 0 }, scale: 0.8 }
        ]
      }
    ]
  },
  {
    id: 'windmill_village',
    name: 'Windmill Village',
    description: 'Classic mini golf with spinning windmills',
    difficulty: 'easy',
    unlockLevel: 3,
    entryFee: 200,
    maxReward: 600,
    theme: 'village',
    holes: [
      {
        number: 1,
        par: 3,
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        bounds: { minX: -2.5, maxX: 2.5, minZ: -6, maxZ: 6 },
        obstacles: [
          { type: 'windmill', position: { x: 0, y: 0, z: 0 }, bladeLength: 1.5, bladeWidth: 0.25, speed: 1.5 }
        ],
        decorations: [
          { type: 'flower', position: { x: -2, z: -3 }, color: 0xff0000 },
          { type: 'flower', position: { x: 2, z: 3 }, color: 0x0000ff }
        ]
      },
      {
        number: 2,
        par: 3,
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        bounds: { minX: -3, maxX: 3, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'ramp', position: { x: 0, y: 0, z: -2 }, size: { x: 2, y: 0.4, z: 2 }, material: 'wood', angle: 15 },
          { type: 'windmill', position: { x: 0, y: 0, z: 2 }, bladeLength: 1.2, speed: 2 }
        ],
        decorations: []
      },
      {
        number: 3,
        par: 4,
        startPosition: { x: -3, y: 0, z: -5 },
        holePosition: { x: 3, y: 0, z: 5 },
        bounds: { minX: -4, maxX: 4, minZ: -6, maxZ: 6 },
        obstacles: [
          { type: 'windmill', position: { x: -1, y: 0, z: 0 }, speed: 1.5 },
          { type: 'windmill', position: { x: 2, y: 0, z: 2 }, speed: -1.2 },
          { type: 'box', position: { x: 0, y: 0.15, z: -3 }, size: { x: 3, y: 0.3, z: 0.3 }, material: 'wood' }
        ],
        decorations: [
          { type: 'tree', position: { x: -4.5, z: -4 } },
          { type: 'tree', position: { x: 4.5, z: 4 } }
        ]
      }
    ]
  },
  {
    id: 'dinosaur_land',
    name: 'Dinosaur Land',
    description: 'Putt through prehistoric creatures!',
    difficulty: 'medium',
    unlockLevel: 5,
    entryFee: 400,
    maxReward: 1200,
    theme: 'prehistoric',
    holes: [
      {
        number: 1,
        par: 3,
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        bounds: { minX: -3, maxX: 3, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'dinosaur', position: { x: 0, y: 0, z: 0 }, color: 0x4caf50 }
        ],
        decorations: [
          { type: 'rock', position: { x: -2.5, z: -4 } },
          { type: 'rock', position: { x: 2.5, z: 4 } }
        ]
      },
      {
        number: 2,
        par: 4,
        startPosition: { x: -4, y: 0, z: -5 },
        holePosition: { x: 4, y: 0, z: 5 },
        bounds: { minX: -5, maxX: 5, minZ: -6, maxZ: 6 },
        obstacles: [
          { type: 'dinosaur', position: { x: -1.5, y: 0, z: -1 }, color: 0x8bc34a },
          { type: 'dinosaur', position: { x: 2, y: 0, z: 2 }, color: 0x795548 },
          { type: 'sandTrap', position: { x: 0, y: 0, z: 0 }, size: { x: 2, y: 0.1, z: 2 } }
        ],
        decorations: [
          { type: 'rock', position: { x: -4, z: 0 }, scale: 1.5 }
        ]
      },
      {
        number: 3,
        par: 4,
        startPosition: { x: 0, y: 0, z: -7 },
        holePosition: { x: 0, y: 0, z: 7 },
        bounds: { minX: -4, maxX: 4, minZ: -8, maxZ: 8 },
        obstacles: [
          { type: 'dinosaur', position: { x: -2, y: 0, z: -3 }, color: 0x9c27b0 },
          { type: 'dinosaur', position: { x: 2, y: 0, z: 0 }, color: 0xff5722 },
          { type: 'dinosaur', position: { x: 0, y: 0, z: 4 }, color: 0x2196f3 },
          { type: 'ramp', position: { x: 0, y: 0, z: -5 }, size: { x: 2, y: 0.3, z: 1.5 }, material: 'wood' }
        ],
        decorations: []
      }
    ]
  },
  {
    id: 'castle_kingdom',
    name: 'Castle Kingdom',
    description: 'Navigate through a medieval fortress',
    difficulty: 'medium',
    unlockLevel: 8,
    entryFee: 600,
    maxReward: 1800,
    theme: 'medieval',
    holes: [
      {
        number: 1,
        par: 3,
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        bounds: { minX: -3, maxX: 3, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'castle', position: { x: 0, y: 0, z: 0 } }
        ],
        decorations: []
      },
      {
        number: 2,
        par: 4,
        startPosition: { x: -4, y: 0, z: -6 },
        holePosition: { x: 4, y: 0, z: 6 },
        bounds: { minX: -5, maxX: 5, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'castle', position: { x: 0, y: 0, z: 0 } },
          { type: 'box', position: { x: -3, y: 0.25, z: 3 }, size: { x: 0.5, y: 0.5, z: 2 }, material: 'brick' },
          { type: 'box', position: { x: 3, y: 0.25, z: -3 }, size: { x: 0.5, y: 0.5, z: 2 }, material: 'brick' }
        ],
        decorations: []
      },
      {
        number: 3,
        par: 5,
        startPosition: { x: 0, y: 0, z: -8 },
        holePosition: { x: 0, y: 0, z: 8 },
        bounds: { minX: -4, maxX: 4, minZ: -9, maxZ: 9 },
        obstacles: [
          { type: 'castle', position: { x: -2, y: 0, z: -3 } },
          { type: 'castle', position: { x: 2, y: 0, z: 3 } },
          { type: 'bridge', position: { x: 0, y: 0, z: 0 }, size: { x: 3, y: 0.5, z: 1.5 }, material: 'wood' },
          { type: 'waterHazard', position: { x: 0, y: 0, z: 0 }, size: { x: 4, y: 0.1, z: 3 } }
        ],
        decorations: []
      }
    ]
  },
  {
    id: 'clown_carnival',
    name: 'Clown Carnival',
    description: 'A wacky carnival full of surprises!',
    difficulty: 'medium',
    unlockLevel: 10,
    entryFee: 800,
    maxReward: 2400,
    theme: 'carnival',
    holes: [
      {
        number: 1,
        par: 3,
        startPosition: { x: 0, y: 0, z: -5 },
        holePosition: { x: 0, y: 0, z: 5 },
        bounds: { minX: -3, maxX: 3, minZ: -6, maxZ: 6 },
        obstacles: [
          { type: 'clown', position: { x: 0, y: 0, z: 0 }, mouthWidth: 0.8, mouthHeight: 0.5 }
        ],
        decorations: []
      },
      {
        number: 2,
        par: 3,
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        bounds: { minX: -4, maxX: 4, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'bumper', position: { x: -1.5, y: 0, z: -2 }, radius: 0.4 },
          { type: 'bumper', position: { x: 1.5, y: 0, z: -2 }, radius: 0.4 },
          { type: 'bumper', position: { x: 0, y: 0, z: 0 }, radius: 0.5 },
          { type: 'bumper', position: { x: -1.5, y: 0, z: 2 }, radius: 0.4 },
          { type: 'bumper', position: { x: 1.5, y: 0, z: 2 }, radius: 0.4 }
        ],
        decorations: []
      },
      {
        number: 3,
        par: 4,
        startPosition: { x: -4, y: 0, z: -6 },
        holePosition: { x: 4, y: 0, z: 6 },
        bounds: { minX: -5, maxX: 5, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'clown', position: { x: -1, y: 0, z: -2 } },
          { type: 'clown', position: { x: 2, y: 0, z: 2 } },
          { type: 'bumper', position: { x: 0, y: 0, z: 0 }, radius: 0.6 }
        ],
        decorations: []
      }
    ]
  },
  {
    id: 'pirate_cove',
    name: 'Pirate Cove',
    description: 'Ahoy! Navigate treacherous waters and caves',
    difficulty: 'hard',
    unlockLevel: 15,
    entryFee: 1000,
    maxReward: 3500,
    theme: 'pirate',
    holes: [
      {
        number: 1,
        par: 4,
        startPosition: { x: 0, y: 0, z: -6 },
        holePosition: { x: 0, y: 0, z: 6 },
        bounds: { minX: -4, maxX: 4, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'tunnel', position: { x: 0, y: 0, z: 0 }, size: { x: 1.5, y: 0.8, z: 3 }, material: 'wood' },
          { type: 'waterHazard', position: { x: -2.5, y: 0, z: 0 }, size: { x: 2, y: 0.1, z: 4 } },
          { type: 'waterHazard', position: { x: 2.5, y: 0, z: 0 }, size: { x: 2, y: 0.1, z: 4 } }
        ],
        decorations: []
      },
      {
        number: 2,
        par: 4,
        startPosition: { x: -5, y: 0, z: -5 },
        holePosition: { x: 5, y: 0, z: 5 },
        bounds: { minX: -6, maxX: 6, minZ: -6, maxZ: 6 },
        obstacles: [
          { type: 'box', position: { x: -2, y: 0.25, z: -2 }, size: { x: 2, y: 0.5, z: 0.3 }, rotation: Math.PI / 4, material: 'wood' },
          { type: 'box', position: { x: 2, y: 0.25, z: 2 }, size: { x: 2, y: 0.5, z: 0.3 }, rotation: Math.PI / 4, material: 'wood' },
          { type: 'waterHazard', position: { x: 0, y: 0, z: 0 }, size: { x: 3, y: 0.1, z: 3 } },
          { type: 'bridge', position: { x: 0, y: 0, z: 0 }, size: { x: 1, y: 0.3, z: 4 }, rotation: Math.PI / 4, material: 'wood' }
        ],
        decorations: []
      },
      {
        number: 3,
        par: 5,
        startPosition: { x: 0, y: 0, z: -8 },
        holePosition: { x: 0, y: 0, z: 8 },
        bounds: { minX: -5, maxX: 5, minZ: -9, maxZ: 9 },
        obstacles: [
          { type: 'tunnel', position: { x: 0, y: 0, z: -4 }, size: { x: 1.5, y: 0.8, z: 2 }, material: 'wood' },
          {
            type: 'box',
            position: { x: -2, y: 0, z: 0 },
            size: { x: 0.3, y: 0.5, z: 4 },
            material: 'wood',
            isMoving: true,
            movementPath: { start: { x: -2, z: 0 }, end: { x: 2, z: 0 } },
            movementSpeed: 0.5
          },
          { type: 'waterHazard', position: { x: 0, y: 0, z: 0 }, size: { x: 6, y: 0.1, z: 3 } },
          { type: 'tunnel', position: { x: 0, y: 0, z: 4 }, size: { x: 1.5, y: 0.8, z: 2 }, material: 'wood' }
        ],
        decorations: []
      }
    ]
  },
  {
    id: 'space_station',
    name: 'Space Station',
    description: 'Putt in zero gravity across alien landscapes',
    difficulty: 'hard',
    unlockLevel: 20,
    entryFee: 1500,
    maxReward: 5000,
    theme: 'space',
    holes: [
      {
        number: 1,
        par: 4,
        startPosition: { x: 0, y: 0, z: -7 },
        holePosition: { x: 0, y: 0, z: 7 },
        bounds: { minX: -4, maxX: 4, minZ: -8, maxZ: 8 },
        obstacles: [
          { type: 'bumper', position: { x: -2, y: 0, z: -3 }, radius: 0.5 },
          { type: 'bumper', position: { x: 2, y: 0, z: -3 }, radius: 0.5 },
          { type: 'bumper', position: { x: 0, y: 0, z: 0 }, radius: 0.7 },
          { type: 'bumper', position: { x: -2, y: 0, z: 3 }, radius: 0.5 },
          { type: 'bumper', position: { x: 2, y: 0, z: 3 }, radius: 0.5 },
          { type: 'ramp', position: { x: 0, y: 0, z: -5 }, size: { x: 2, y: 0.5, z: 2 }, material: 'metal' }
        ],
        decorations: []
      },
      {
        number: 2,
        par: 5,
        startPosition: { x: -5, y: 0, z: -6 },
        holePosition: { x: 5, y: 0, z: 6 },
        bounds: { minX: -6, maxX: 6, minZ: -7, maxZ: 7 },
        obstacles: [
          { type: 'loop', position: { x: 0, y: 0, z: 0 }, radius: 1.2 },
          { type: 'ramp', position: { x: -3, y: 0, z: -3 }, size: { x: 2, y: 0.6, z: 2 }, material: 'metal' },
          { type: 'ramp', position: { x: 3, y: 0, z: 3 }, size: { x: 2, y: 0.6, z: 2 }, material: 'metal', rotation: Math.PI }
        ],
        decorations: []
      },
      {
        number: 3,
        par: 5,
        startPosition: { x: 0, y: 0, z: -9 },
        holePosition: { x: 0, y: 0, z: 9 },
        bounds: { minX: -5, maxX: 5, minZ: -10, maxZ: 10 },
        obstacles: [
          { type: 'windmill', position: { x: -2, y: 0, z: -4 }, speed: 2 },
          { type: 'windmill', position: { x: 2, y: 0, z: 0 }, speed: -2 },
          { type: 'windmill', position: { x: -2, y: 0, z: 4 }, speed: 2 },
          { type: 'bumper', position: { x: 0, y: 0, z: -2 }, radius: 0.4 },
          { type: 'bumper', position: { x: 0, y: 0, z: 2 }, radius: 0.4 },
          { type: 'pipe', position: { x: 0, y: 0.15, z: 6 }, length: 2, radius: 0.25 }
        ],
        decorations: []
      }
    ]
  },
  {
    id: 'volcano_island',
    name: 'Volcano Island',
    description: 'Extreme mini golf on an active volcano!',
    difficulty: 'expert',
    unlockLevel: 25,
    entryFee: 2000,
    maxReward: 7500,
    theme: 'volcanic',
    holes: [
      {
        number: 1,
        par: 4,
        startPosition: { x: 0, y: 0, z: -8 },
        holePosition: { x: 0, y: 0, z: 8 },
        bounds: { minX: -5, maxX: 5, minZ: -9, maxZ: 9 },
        obstacles: [
          { type: 'ramp', position: { x: -2, y: 0, z: -4 }, size: { x: 2, y: 0.5, z: 2 }, material: 'brick' },
          { type: 'ramp', position: { x: 2, y: 0, z: 0 }, size: { x: 2, y: 0.5, z: 2 }, material: 'brick' },
          { type: 'ramp', position: { x: -2, y: 0, z: 4 }, size: { x: 2, y: 0.5, z: 2 }, material: 'brick' },
          {
            type: 'box',
            position: { x: 0, y: 0.25, z: -2 },
            size: { x: 1, y: 0.5, z: 0.3 },
            material: 'brick',
            isMoving: true,
            movementPath: { start: { x: -2, z: -2 }, end: { x: 2, z: -2 } },
            movementSpeed: 0.7
          },
          {
            type: 'box',
            position: { x: 0, y: 0.25, z: 2 },
            size: { x: 1, y: 0.5, z: 0.3 },
            material: 'brick',
            isMoving: true,
            movementPath: { start: { x: 2, z: 2 }, end: { x: -2, z: 2 } },
            movementSpeed: 0.7
          }
        ],
        decorations: [
          { type: 'rock', position: { x: -4, z: 0 }, scale: 1.5 },
          { type: 'rock', position: { x: 4, z: 0 }, scale: 1.5 }
        ]
      },
      {
        number: 2,
        par: 5,
        startPosition: { x: -6, y: 0, z: -7 },
        holePosition: { x: 6, y: 0, z: 7 },
        bounds: { minX: -7, maxX: 7, minZ: -8, maxZ: 8 },
        obstacles: [
          { type: 'sandTrap', position: { x: -3, y: 0, z: -3 }, size: { x: 3, y: 0.1, z: 3 } },
          { type: 'sandTrap', position: { x: 3, y: 0, z: 3 }, size: { x: 3, y: 0.1, z: 3 } },
          { type: 'windmill', position: { x: 0, y: 0, z: 0 }, speed: 2.5 },
          { type: 'bumper', position: { x: -2, y: 0, z: 2 }, radius: 0.5 },
          { type: 'bumper', position: { x: 2, y: 0, z: -2 }, radius: 0.5 },
          { type: 'ramp', position: { x: 4, y: 0, z: 0 }, size: { x: 2, y: 0.6, z: 3 }, material: 'brick' }
        ],
        decorations: []
      },
      {
        number: 3,
        par: 6,
        startPosition: { x: 0, y: 0, z: -10 },
        holePosition: { x: 0, y: 0, z: 10 },
        bounds: { minX: -6, maxX: 6, minZ: -11, maxZ: 11 },
        obstacles: [
          { type: 'castle', position: { x: -3, y: 0, z: -5 } },
          { type: 'dinosaur', position: { x: 3, y: 0, z: -2 }, color: 0xff5722 },
          { type: 'windmill', position: { x: 0, y: 0, z: 2 }, speed: 2 },
          { type: 'clown', position: { x: -2, y: 0, z: 6 } },
          { type: 'bumper', position: { x: 2, y: 0, z: 5 }, radius: 0.6 },
          { type: 'bumper', position: { x: -2, y: 0, z: -2 }, radius: 0.5 },
          { type: 'waterHazard', position: { x: 3, y: 0, z: 3 }, size: { x: 3, y: 0.1, z: 3 } },
          { type: 'bridge', position: { x: 3, y: 0, z: 3 }, size: { x: 1, y: 0.3, z: 4 }, material: 'wood' }
        ],
        decorations: [
          { type: 'rock', position: { x: -5, z: 0 }, scale: 2 },
          { type: 'rock', position: { x: 5, z: -5 }, scale: 1.5 }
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
