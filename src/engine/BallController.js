import * as THREE from 'three';

export class BallController {
  constructor(engine) {
    this.engine = engine;
    this.physics = engine.physics;

    // Ball physics state
    this.ballState = this.physics.createBall();

    // Create ball mesh
    this.createBallMesh();

    // Shot state
    this.isAiming = false;
    this.isShooting = false;
    this.shotPower = 0;
    this.maxPower = 15;
    this.minPower = 1;

    // Aim direction
    this.aimDirection = new THREE.Vector3(0, 0, 1);

    // Trail effect
    this.trail = [];
    this.maxTrailLength = 20;

    // Callbacks
    this.onBallStopped = null;
    this.onHoleIn = null;

    // Power-up effects
    this.activePowerUps = [];
  }

  createBallMesh() {
    // Golf ball geometry
    const geometry = new THREE.SphereGeometry(0.05, 32, 32);

    // Create dimpled texture procedurally
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.1
    });

    this.ball = new THREE.Mesh(geometry, material);
    this.ball.castShadow = true;
    this.ball.receiveShadow = true;

    // Add to scene
    this.engine.scene.add(this.ball);

    // Create shadow blob
    const shadowGeom = new THREE.CircleGeometry(0.08, 16);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.3
    });
    this.shadow = new THREE.Mesh(shadowGeom, shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.001;
    this.engine.scene.add(this.shadow);

    // Create aim line
    this.createAimLine();
  }

  createAimLine() {
    // Main aim line
    const lineGeom = new THREE.BufferGeometry();
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8
    });

    // Create points for dotted line effect
    const points = [];
    for (let i = 0; i < 50; i++) {
      points.push(new THREE.Vector3(0, 0.02, i * 0.1));
    }
    lineGeom.setFromPoints(points);

    this.aimLine = new THREE.Line(lineGeom, lineMat);
    this.aimLine.visible = false;
    this.engine.scene.add(this.aimLine);

    // Power indicator dots
    this.powerDots = [];
    const dotGeom = new THREE.SphereGeometry(0.02, 8, 8);

    for (let i = 0; i < 10; i++) {
      const dotMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(0.3 - i * 0.03, 1, 0.5)
      });
      const dot = new THREE.Mesh(dotGeom, dotMat);
      dot.visible = false;
      this.powerDots.push(dot);
      this.engine.scene.add(dot);
    }
  }

  resetBall(position) {
    this.ballState.position.set(position.x, 0.05, position.z);
    this.ballState.velocity.set(0, 0, 0);
    this.ballState.isMoving = false;
    this.ballState.onGround = true;

    this.ball.position.copy(this.ballState.position);
    this.shadow.position.set(position.x, 0.001, position.z);

    this.trail = [];
    this.shotPower = 0;
    this.isAiming = false;
  }

  startAiming() {
    if (this.ballState.isMoving) return;

    this.isAiming = true;
    this.aimLine.visible = true;
    this.updateAimLine();
  }

  stopAiming() {
    this.isAiming = false;
    this.aimLine.visible = false;
    this.powerDots.forEach(dot => dot.visible = false);
  }

  setAimDirection(direction) {
    this.aimDirection.copy(direction).normalize();
    this.aimDirection.y = 0;

    if (this.isAiming) {
      this.updateAimLine();
    }
  }

  updateAimLine() {
    // Position aim line at ball
    this.aimLine.position.copy(this.ballState.position);

    // Rotate to face aim direction
    const angle = Math.atan2(this.aimDirection.x, this.aimDirection.z);
    this.aimLine.rotation.y = angle;

    // Update power dots
    this.updatePowerDots();

    // Get predicted path
    this.updatePredictedPath();
  }

  updatePowerDots() {
    const numActiveDots = Math.ceil((this.shotPower / this.maxPower) * this.powerDots.length);

    this.powerDots.forEach((dot, i) => {
      if (i < numActiveDots) {
        dot.visible = true;
        const distance = (i + 1) * (this.shotPower / this.maxPower) * 3;
        dot.position.set(
          this.ballState.position.x + this.aimDirection.x * distance,
          0.03,
          this.ballState.position.z + this.aimDirection.z * distance
        );
      } else {
        dot.visible = false;
      }
    });
  }

  updatePredictedPath() {
    // Use physics raycast to show predicted ball path
    const points = this.physics.raycast(
      this.ballState.position.clone(),
      this.aimDirection.clone(),
      this.shotPower * 2
    );

    // Update aim line geometry
    const positions = [];
    points.forEach(point => {
      positions.push(point.x - this.ballState.position.x);
      positions.push(0.02);
      positions.push(point.z - this.ballState.position.z);
    });

    this.aimLine.geometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(positions, 3)
    );
    this.aimLine.geometry.attributes.position.needsUpdate = true;
  }

  setPower(power) {
    this.shotPower = Math.max(this.minPower, Math.min(this.maxPower, power));

    if (this.isAiming) {
      this.updateAimLine();
    }
  }

  shoot() {
    if (this.ballState.isMoving || !this.isAiming) return false;

    // Calculate shot force
    let power = this.shotPower;

    // Apply power-up modifiers
    this.activePowerUps.forEach(powerUp => {
      if (powerUp.type === 'powerShot') {
        power *= powerUp.multiplier;
      }
    });

    const force = this.aimDirection.clone().multiplyScalar(power);

    // Apply force to ball
    this.physics.applyForce(this.ballState, force);

    // Stop aiming
    this.stopAiming();

    // Camera shake on powerful shots
    if (power > this.maxPower * 0.7) {
      this.engine.cameraController.shake(0.2, 0.2);
    }

    return true;
  }

  update(deltaTime) {
    if (this.ballState.isMoving) {
      // Update physics
      const result = this.physics.simulateBall(this.ballState, deltaTime);

      // Update mesh position
      this.ball.position.copy(this.ballState.position);

      // Update shadow position
      this.shadow.position.x = this.ballState.position.x;
      this.shadow.position.z = this.ballState.position.z;

      // Adjust shadow opacity based on height
      const height = this.ballState.position.y;
      this.shadow.material.opacity = Math.max(0.1, 0.3 - height * 0.1);

      // Roll ball based on velocity
      if (this.ballState.onGround) {
        const speed = this.ballState.velocity.length();
        const rollAxis = new THREE.Vector3()
          .crossVectors(new THREE.Vector3(0, 1, 0), this.ballState.velocity)
          .normalize();

        this.ball.rotateOnWorldAxis(rollAxis, speed * deltaTime * 10);
      }

      // Update trail
      this.updateTrail();

      // Update camera target
      this.engine.cameraController.setTarget(this.ballState.position);

      // Check results
      if (result.holedOut) {
        this.onHoleComplete(true);
      } else if (result.stopped) {
        this.onBallStop();
      }
    }
  }

  updateTrail() {
    // Add current position to trail
    this.trail.push(this.ballState.position.clone());

    // Limit trail length
    while (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }
  }

  onBallStop() {
    this.ballState.isMoving = false;
    this.clearActivePowerUps();

    if (this.onBallStopped) {
      this.onBallStopped();
    }
  }

  onHoleComplete(success) {
    this.ballState.isMoving = false;

    // Animate ball dropping into hole
    const holePos = this.engine.physics.holePosition;
    const startY = this.ball.position.y;
    const duration = 0.5;
    const startTime = performance.now();

    const animate = () => {
      const elapsed = (performance.now() - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);

      this.ball.position.x = THREE.MathUtils.lerp(
        this.ballState.position.x,
        holePos.x,
        eased
      );
      this.ball.position.z = THREE.MathUtils.lerp(
        this.ballState.position.z,
        holePos.z,
        eased
      );
      this.ball.position.y = THREE.MathUtils.lerp(startY, -0.1, eased);

      // Spin as it falls
      this.ball.rotation.x += 0.2;
      this.ball.rotation.z += 0.1;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else if (this.onHoleIn) {
        this.onHoleIn();
      }
    };

    animate();
  }

  // Power-up methods
  applyPowerUp(powerUp) {
    switch (powerUp.type) {
      case 'powerShot':
        this.activePowerUps.push({
          type: 'powerShot',
          multiplier: 1.5,
          duration: 1
        });
        break;

      case 'guideLine':
        // Enhanced prediction line - handled in aim visualization
        this.activePowerUps.push({
          type: 'guideLine',
          duration: 1
        });
        break;

      case 'slowMotion':
        // Slows down physics for precision
        this.activePowerUps.push({
          type: 'slowMotion',
          multiplier: 0.5,
          duration: 3
        });
        break;

      case 'magnet':
        // Ball attracted to hole when close
        this.activePowerUps.push({
          type: 'magnet',
          range: 1,
          duration: 1
        });
        break;

      case 'ghostBall':
        // Ball passes through obstacles once
        this.activePowerUps.push({
          type: 'ghostBall',
          uses: 1
        });
        break;
    }
  }

  clearActivePowerUps() {
    this.activePowerUps = this.activePowerUps.filter(p => {
      if (p.uses !== undefined) {
        return p.uses > 0;
      }
      return false;
    });
  }

  hasPowerUp(type) {
    return this.activePowerUps.some(p => p.type === type);
  }

  // Set ball color for multiplayer
  setColor(color) {
    this.ball.material.color.setHex(color);
  }

  // Get ball state for networking
  getState() {
    return {
      position: this.ballState.position.toArray(),
      velocity: this.ballState.velocity.toArray(),
      isMoving: this.ballState.isMoving
    };
  }

  // Set ball state from network
  setState(state) {
    this.ballState.position.fromArray(state.position);
    this.ballState.velocity.fromArray(state.velocity);
    this.ballState.isMoving = state.isMoving;
    this.ball.position.copy(this.ballState.position);
  }
}
