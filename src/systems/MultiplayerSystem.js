// Mini Golf Clash - Multiplayer System
// Handles matchmaking, game state sync, and AI opponents for local play

export class MultiplayerSystem {
  constructor() {
    this.currentMatch = null;
    this.players = [];
    this.isOnline = false;
    this.matchId = null;

    // AI difficulty settings
    this.aiDifficulty = {
      easy: { accuracy: 0.5, powerVariance: 0.3, reactionTime: 2000 },
      medium: { accuracy: 0.7, powerVariance: 0.2, reactionTime: 1500 },
      hard: { accuracy: 0.85, powerVariance: 0.1, reactionTime: 1000 },
      expert: { accuracy: 0.95, powerVariance: 0.05, reactionTime: 500 }
    };

    // Bot names for AI players
    this.botNames = [
      'PuttMaster', 'GolfGuru', 'HoleHunter', 'SwingKing',
      'BirdieBot', 'EagleEye', 'FairwayPro', 'GreenMachine',
      'AcePlayer', 'ParPerfect', 'TeeTime', 'ClubChamp',
      'MiniMaster', 'PuttPro', 'GolfWhiz', 'ShotShark'
    ];
  }

  // Start matchmaking
  async findMatch(playerData, courseId, maxPlayers = 4) {
    this.currentMatch = {
      id: this.generateMatchId(),
      courseId,
      maxPlayers,
      players: [],
      state: 'matchmaking',
      currentHole: 0,
      currentPlayerIndex: 0,
      startTime: null
    };

    // Add local player
    this.addPlayer({
      id: 'local',
      name: playerData.name,
      level: playerData.level,
      club: playerData.equippedClub,
      isLocal: true,
      isAI: false,
      color: this.getPlayerColor(0)
    });

    // Simulate matchmaking with AI players
    return new Promise((resolve) => {
      let playersFound = 1;
      const matchmakingInterval = setInterval(() => {
        if (playersFound < maxPlayers) {
          // Random chance to find a player
          if (Math.random() < 0.4) {
            this.addAIPlayer(playersFound);
            playersFound++;
          }
        }

        // Resolve after finding at least 2 players or timeout
        if (playersFound >= 2 && (playersFound >= maxPlayers || Math.random() < 0.3)) {
          clearInterval(matchmakingInterval);
          this.currentMatch.state = 'ready';
          resolve({
            success: true,
            match: this.currentMatch
          });
        }
      }, 1000);

      // Timeout after 10 seconds - fill with AI
      setTimeout(() => {
        clearInterval(matchmakingInterval);
        while (this.currentMatch.players.length < 2) {
          this.addAIPlayer(this.currentMatch.players.length);
        }
        this.currentMatch.state = 'ready';
        resolve({
          success: true,
          match: this.currentMatch
        });
      }, 10000);
    });
  }

  addPlayer(player) {
    this.currentMatch.players.push({
      ...player,
      scores: [],
      totalScore: 0,
      holeStrokes: 0,
      holedOut: false,
      connected: true
    });
    return this.currentMatch.players.length - 1;
  }

  addAIPlayer(index) {
    const difficulty = this.getAIDifficulty(index);
    const name = this.botNames[Math.floor(Math.random() * this.botNames.length)];

    this.addPlayer({
      id: `ai_${index}`,
      name: name,
      level: Math.floor(Math.random() * 20) + 1,
      club: this.getRandomClubForLevel(Math.floor(Math.random() * 20) + 1),
      isLocal: false,
      isAI: true,
      aiDifficulty: difficulty,
      color: this.getPlayerColor(index)
    });
  }

  getAIDifficulty(index) {
    // Later players are harder
    const difficulties = ['easy', 'medium', 'hard', 'expert'];
    return difficulties[Math.min(index, difficulties.length - 1)];
  }

  getRandomClubForLevel(level) {
    const clubs = ['basic_putter', 'steady_eddie', 'power_stroke'];
    if (level >= 5) clubs.push('precision_pro', 'spin_master');
    if (level >= 10) clubs.push('golden_touch');
    if (level >= 20) clubs.push('excalibur');
    return clubs[Math.floor(Math.random() * clubs.length)];
  }

  getPlayerColor(index) {
    const colors = [0x4ecdc4, 0xff6b6b, 0xffd93d, 0x6c5ce7];
    return colors[index % colors.length];
  }

  generateMatchId() {
    return 'match_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Start the match
  startMatch() {
    if (!this.currentMatch || this.currentMatch.state !== 'ready') {
      return false;
    }

    this.currentMatch.state = 'playing';
    this.currentMatch.startTime = Date.now();
    this.currentMatch.currentHole = 0;
    this.currentMatch.currentPlayerIndex = 0;

    // Reset all player scores
    this.currentMatch.players.forEach(player => {
      player.scores = [];
      player.totalScore = 0;
      player.holeStrokes = 0;
      player.holedOut = false;
    });

    return true;
  }

  // Get current player
  getCurrentPlayer() {
    if (!this.currentMatch) return null;
    return this.currentMatch.players[this.currentMatch.currentPlayerIndex];
  }

  // Record a stroke
  recordStroke(playerId) {
    const player = this.currentMatch.players.find(p => p.id === playerId);
    if (player) {
      player.holeStrokes++;
    }
  }

  // Player completes hole
  completeHole(playerId, strokes) {
    const player = this.currentMatch.players.find(p => p.id === playerId);
    if (player) {
      player.holedOut = true;
      player.scores.push(strokes);
      player.totalScore += strokes;
    }
  }

  // Move to next turn
  nextTurn() {
    const match = this.currentMatch;
    if (!match) return null;

    // Find next player who hasn't holed out
    let nextIndex = match.currentPlayerIndex;
    let attempts = 0;

    do {
      nextIndex = (nextIndex + 1) % match.players.length;
      attempts++;
    } while (match.players[nextIndex].holedOut && attempts < match.players.length);

    // All players holed out - move to next hole
    if (attempts >= match.players.length || match.players.every(p => p.holedOut)) {
      return this.nextHole();
    }

    match.currentPlayerIndex = nextIndex;
    return {
      type: 'nextTurn',
      player: match.players[nextIndex]
    };
  }

  // Move to next hole
  nextHole() {
    const match = this.currentMatch;
    match.currentHole++;

    // Reset players for next hole
    match.players.forEach(player => {
      player.holedOut = false;
      player.holeStrokes = 0;
    });

    // Determine turn order based on previous hole scores
    match.players.sort((a, b) => {
      const aLastScore = a.scores[a.scores.length - 1] || 0;
      const bLastScore = b.scores[b.scores.length - 1] || 0;
      return aLastScore - bLastScore;
    });

    match.currentPlayerIndex = 0;

    return {
      type: 'newHole',
      holeNumber: match.currentHole,
      turnOrder: match.players.map(p => p.name)
    };
  }

  // Check if match is complete
  isMatchComplete(totalHoles) {
    return this.currentMatch && this.currentMatch.currentHole >= totalHoles;
  }

  // Get final results
  getMatchResults() {
    if (!this.currentMatch) return null;

    const players = [...this.currentMatch.players].sort((a, b) => a.totalScore - b.totalScore);

    return {
      matchId: this.currentMatch.id,
      courseId: this.currentMatch.courseId,
      players: players.map((player, index) => ({
        ...player,
        position: index + 1,
        won: index === 0
      })),
      duration: Date.now() - this.currentMatch.startTime
    };
  }

  // AI Shot calculation
  calculateAIShot(player, holeData, ballPosition) {
    const difficulty = this.aiDifficulty[player.aiDifficulty] || this.aiDifficulty.medium;

    // Calculate direction to hole
    const dx = holeData.holePosition.x - ballPosition.x;
    const dz = holeData.holePosition.z - ballPosition.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    // Base direction to hole
    let angle = Math.atan2(dx, dz);

    // Add inaccuracy based on difficulty
    const inaccuracy = (1 - difficulty.accuracy) * (Math.random() - 0.5) * Math.PI / 4;
    angle += inaccuracy;

    // Calculate power needed
    let power = Math.min(distance * 2, 15); // Scale distance to power

    // Add power variance
    power *= 1 + (Math.random() - 0.5) * difficulty.powerVariance;
    power = Math.max(1, Math.min(15, power));

    return {
      direction: {
        x: Math.sin(angle),
        y: 0,
        z: Math.cos(angle)
      },
      power: power,
      delay: difficulty.reactionTime + Math.random() * 1000
    };
  }

  // Simulate AI player taking their shot
  async simulateAITurn(player, holeData, ballPosition) {
    const shot = this.calculateAIShot(player, holeData, ballPosition);

    // Wait for "thinking" time
    await new Promise(resolve => setTimeout(resolve, shot.delay));

    return shot;
  }

  // Leave/cancel match
  leaveMatch() {
    this.currentMatch = null;
    this.players = [];
  }

  // Get match state for sync
  getMatchState() {
    if (!this.currentMatch) return null;

    return {
      matchId: this.currentMatch.id,
      state: this.currentMatch.state,
      currentHole: this.currentMatch.currentHole,
      currentPlayerIndex: this.currentMatch.currentPlayerIndex,
      players: this.currentMatch.players.map(p => ({
        id: p.id,
        name: p.name,
        scores: p.scores,
        totalScore: p.totalScore,
        holeStrokes: p.holeStrokes,
        holedOut: p.holedOut
      }))
    };
  }

  // Format time remaining for display
  formatTimeRemaining(ms) {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  // Get player ranking during match
  getCurrentRankings() {
    if (!this.currentMatch) return [];

    return [...this.currentMatch.players]
      .sort((a, b) => {
        // First by total score (lower is better)
        if (a.totalScore !== b.totalScore) {
          return a.totalScore - b.totalScore;
        }
        // Then by current hole strokes
        return a.holeStrokes - b.holeStrokes;
      })
      .map((player, index) => ({
        position: index + 1,
        name: player.name,
        totalScore: player.totalScore,
        currentStrokes: player.holeStrokes,
        color: player.color
      }));
  }
}
