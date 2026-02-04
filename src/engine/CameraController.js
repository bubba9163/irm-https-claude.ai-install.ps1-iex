import * as THREE from 'three';

export class CameraController {
  constructor(engine) {
    this.engine = engine;

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

    // Orbit parameters
    this.target = new THREE.Vector3(0, 0, 0);
    this.currentTarget = new THREE.Vector3(0, 0, 0);
    this.distance = 15;
    this.minDistance = 5;
    this.maxDistance = 30;

    // Angles (in radians)
    this.theta = 0; // Horizontal rotation around target
    this.phi = Math.PI / 4; // Vertical angle (0 = top, PI/2 = horizontal)
    this.minPhi = 0.1;
    this.maxPhi = Math.PI / 2.2;

    // Target angles for smooth interpolation
    this.targetTheta = this.theta;
    this.targetPhi = this.phi;
    this.targetDistance = this.distance;

    // Camera modes
    this.modes = {
      ORBIT: 'orbit',
      TOP_DOWN: 'topDown',
      FOLLOW: 'follow',
      AIM: 'aim'
    };
    this.currentMode = this.modes.ORBIT;

    // Smooth movement parameters
    this.smoothFactor = 5;
    this.rotationSpeed = 2;

    // Touch/drag state
    this.isDragging = false;
    this.lastPointerPosition = { x: 0, y: 0 };

    // Presets for quick camera positions
    this.presets = {
      behindBall: { theta: 0, phi: Math.PI / 4, distance: 12 },
      topDown: { theta: 0, phi: 0.1, distance: 25 },
      sideLow: { theta: Math.PI / 2, phi: Math.PI / 3, distance: 10 },
      birdEye: { theta: Math.PI / 4, phi: Math.PI / 6, distance: 20 }
    };

    this.updateCameraPosition();
  }

  updateAspect(aspect) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  setTarget(position) {
    this.target.copy(position);
  }

  rotateLeft(amount = 0.5) {
    this.targetTheta -= amount;
  }

  rotateRight(amount = 0.5) {
    this.targetTheta += amount;
  }

  rotateUp(amount = 0.3) {
    this.targetPhi = Math.max(this.minPhi, this.targetPhi - amount);
  }

  rotateDown(amount = 0.3) {
    this.targetPhi = Math.min(this.maxPhi, this.targetPhi + amount);
  }

  zoomIn(amount = 2) {
    this.targetDistance = Math.max(this.minDistance, this.targetDistance - amount);
  }

  zoomOut(amount = 2) {
    this.targetDistance = Math.min(this.maxDistance, this.targetDistance + amount);
  }

  setPreset(presetName) {
    const preset = this.presets[presetName];
    if (preset) {
      this.targetTheta = preset.theta;
      this.targetPhi = preset.phi;
      this.targetDistance = preset.distance;
    }
  }

  setMode(mode) {
    this.currentMode = mode;

    switch (mode) {
      case this.modes.TOP_DOWN:
        this.setPreset('topDown');
        break;
      case this.modes.AIM:
        this.targetPhi = Math.PI / 5;
        this.targetDistance = 8;
        break;
      case this.modes.FOLLOW:
        this.targetPhi = Math.PI / 4;
        this.targetDistance = 12;
        break;
    }
  }

  // Set camera to look from behind the ball towards the hole
  alignToBallDirection(ballPos, holePos) {
    const direction = new THREE.Vector3()
      .subVectors(holePos, ballPos)
      .normalize();

    this.targetTheta = Math.atan2(direction.x, direction.z);
    this.target.copy(ballPos);
  }

  // Handle touch/mouse drag for rotation
  onPointerDown(x, y) {
    this.isDragging = true;
    this.lastPointerPosition = { x, y };
  }

  onPointerMove(x, y) {
    if (!this.isDragging) return;

    const deltaX = x - this.lastPointerPosition.x;
    const deltaY = y - this.lastPointerPosition.y;

    this.targetTheta -= deltaX * 0.01;
    this.targetPhi = THREE.MathUtils.clamp(
      this.targetPhi + deltaY * 0.01,
      this.minPhi,
      this.maxPhi
    );

    this.lastPointerPosition = { x, y };
  }

  onPointerUp() {
    this.isDragging = false;
  }

  // Pinch to zoom
  onPinch(scale) {
    this.targetDistance = THREE.MathUtils.clamp(
      this.targetDistance / scale,
      this.minDistance,
      this.maxDistance
    );
  }

  update(deltaTime) {
    // Smooth interpolation of angles
    const factor = 1 - Math.exp(-this.smoothFactor * deltaTime);

    this.theta += (this.targetTheta - this.theta) * factor;
    this.phi += (this.targetPhi - this.phi) * factor;
    this.distance += (this.targetDistance - this.distance) * factor;

    // Smooth target following
    this.currentTarget.lerp(this.target, factor);

    this.updateCameraPosition();
  }

  updateCameraPosition() {
    // Convert spherical to cartesian coordinates
    const x = this.distance * Math.sin(this.phi) * Math.sin(this.theta);
    const y = this.distance * Math.cos(this.phi);
    const z = this.distance * Math.sin(this.phi) * Math.cos(this.theta);

    this.camera.position.set(
      this.currentTarget.x + x,
      this.currentTarget.y + y,
      this.currentTarget.z + z
    );

    this.camera.lookAt(this.currentTarget);
  }

  // Shake camera for impact effects
  shake(intensity = 0.5, duration = 0.3) {
    const originalPosition = this.camera.position.clone();
    const startTime = performance.now();

    const shakeUpdate = () => {
      const elapsed = (performance.now() - startTime) / 1000;
      const progress = elapsed / duration;

      if (progress >= 1) {
        return;
      }

      const shake = intensity * (1 - progress);
      this.camera.position.x = originalPosition.x + (Math.random() - 0.5) * shake;
      this.camera.position.y = originalPosition.y + (Math.random() - 0.5) * shake;
      this.camera.position.z = originalPosition.z + (Math.random() - 0.5) * shake;

      requestAnimationFrame(shakeUpdate);
    };

    shakeUpdate();
  }

  // Get aim direction based on camera orientation
  getAimDirection() {
    const direction = new THREE.Vector3();
    direction.x = Math.sin(this.theta);
    direction.z = Math.cos(this.theta);
    direction.y = 0;
    return direction.normalize();
  }
}
