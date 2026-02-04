import * as THREE from 'three';
import { CameraController } from './CameraController.js';
import { PhysicsWorld } from './PhysicsWorld.js';
import { CourseRenderer } from './CourseRenderer.js';
import { BallController } from './BallController.js';
import { InputHandler } from './InputHandler.js';
import { ParticleSystem } from './ParticleSystem.js';

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.isRunning = false;
    this.lastTime = 0;

    this.initRenderer();
    this.initScene();
    this.initLighting();
    this.initSystems();

    this.onResize = this.onResize.bind(this);
    window.addEventListener('resize', this.onResize);
    this.onResize();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  initScene() {
    this.scene = new THREE.Scene();

    // Sky gradient background
    const skyColor = new THREE.Color(0x87ceeb);
    const groundColor = new THREE.Color(0x4a7c59);
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.Fog(0x87ceeb, 50, 150);
  }

  initLighting() {
    // Ambient light for base illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);

    // Main directional light (sun)
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.sunLight.position.set(30, 50, 20);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 150;
    this.sunLight.shadow.camera.left = -50;
    this.sunLight.shadow.camera.right = 50;
    this.sunLight.shadow.camera.top = 50;
    this.sunLight.shadow.camera.bottom = -50;
    this.sunLight.shadow.bias = -0.001;
    this.scene.add(this.sunLight);

    // Fill light from opposite side
    const fillLight = new THREE.DirectionalLight(0xffeedd, 0.3);
    fillLight.position.set(-20, 20, -20);
    this.scene.add(fillLight);

    // Hemisphere light for natural outdoor feel
    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x4a7c59, 0.4);
    this.scene.add(hemiLight);
  }

  initSystems() {
    this.cameraController = new CameraController(this);
    this.physics = new PhysicsWorld();
    this.courseRenderer = new CourseRenderer(this);
    this.ballController = new BallController(this);
    this.inputHandler = new InputHandler(this);
    this.particles = new ParticleSystem(this);

    this.players = [];
    this.currentPlayerIndex = 0;
    this.currentHole = 0;
    this.strokes = 0;
  }

  onResize() {
    const width = this.canvas.parentElement.clientWidth || window.innerWidth;
    const height = this.canvas.parentElement.clientHeight || window.innerHeight;

    this.renderer.setSize(width, height);
    this.cameraController.updateAspect(width / height);
  }

  async loadCourse(courseData) {
    // Clear previous course
    this.courseRenderer.clear();
    this.physics.clear();

    // Build new course
    await this.courseRenderer.buildCourse(courseData);

    // Setup physics bodies for the course
    this.physics.setupCourse(courseData);

    // Position ball at starting point
    const startPos = courseData.holes[0].startPosition;
    this.ballController.resetBall(startPos);

    // Setup camera to look at ball
    this.cameraController.setTarget(this.ballController.ball.position);

    this.currentHole = 0;
    this.strokes = 0;
  }

  setupMatch(players) {
    this.players = players.map((player, index) => ({
      ...player,
      scores: [],
      totalScore: 0,
      color: this.getPlayerColor(index)
    }));
    this.currentPlayerIndex = 0;
  }

  getPlayerColor(index) {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffd93d, 0x6c5ce7];
    return colors[index % colors.length];
  }

  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  nextTurn() {
    // Find next player who hasn't holed out this hole
    let attempts = 0;
    do {
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      attempts++;
    } while (this.players[this.currentPlayerIndex].holedOut && attempts < this.players.length);

    if (attempts >= this.players.length) {
      // All players holed out, move to next hole
      return this.nextHole();
    }

    return { type: 'turn', player: this.getCurrentPlayer() };
  }

  nextHole() {
    this.currentHole++;

    if (this.currentHole >= this.courseRenderer.currentCourse.holes.length) {
      // Match complete
      return { type: 'matchComplete', players: this.players };
    }

    // Reset all players for next hole
    this.players.forEach(p => {
      p.holedOut = false;
      p.holeStrokes = 0;
    });

    const holeData = this.courseRenderer.currentCourse.holes[this.currentHole];
    this.ballController.resetBall(holeData.startPosition);
    this.cameraController.setTarget(this.ballController.ball.position);
    this.currentPlayerIndex = 0;

    return { type: 'newHole', hole: this.currentHole + 1, par: holeData.par };
  }

  recordStroke() {
    this.strokes++;
    const player = this.getCurrentPlayer();
    player.holeStrokes = (player.holeStrokes || 0) + 1;
  }

  handleHoleIn() {
    const player = this.getCurrentPlayer();
    const holeData = this.courseRenderer.currentCourse.holes[this.currentHole];

    player.holedOut = true;
    player.scores.push(player.holeStrokes);
    player.totalScore += player.holeStrokes;

    // Trigger celebration particles
    this.particles.emitCelebration(this.ballController.ball.position.clone());

    const result = {
      type: 'holeComplete',
      player: player,
      strokes: player.holeStrokes,
      par: holeData.par,
      relativeToPar: player.holeStrokes - holeData.par
    };

    return result;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animate();
  }

  stop() {
    this.isRunning = false;
  }

  animate() {
    if (!this.isRunning) return;

    requestAnimationFrame(() => this.animate());

    const currentTime = performance.now();
    const deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();
  }

  update(deltaTime) {
    this.physics.update(deltaTime);
    this.ballController.update(deltaTime);
    this.cameraController.update(deltaTime);
    this.particles.update(deltaTime);
    this.inputHandler.update(deltaTime);
  }

  render() {
    this.renderer.render(this.scene, this.cameraController.camera);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
    this.scene.clear();
  }
}
