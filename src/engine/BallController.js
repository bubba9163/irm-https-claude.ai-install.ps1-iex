import * as THREE from 'three';

export class BallController {
  constructor(engine) {
    this.engine = engine;
    this.physics = engine.physics;

    // Ball physics state
    this.ballState = this.physics.createBall();

    // Create ball mesh
    this.createBallMesh();

    // Create putter
    this.createPutter();

    // Shot state
    this.isAiming = false;
    this.isShooting = false;
    this.shotPower = 0;
    this.maxPower = 80;  // INCREASED significantly for better feel
    this.minPower = 5;

    // Aim direction (where ball will GO, not where we're pulling)
    this.aimDirection = new THREE.Vector3(0, 0, 1);
    this.aimAngle = 0;

    // Trail effect
    this.trail = [];
    this.maxTrailLength = 30;
    this.trailMeshes = [];

    // Callbacks
    this.onBallStopped = null;
    this.onHoleIn = null;

    // Power-up effects
    this.activePowerUps = [];

    // Putter swing animation
    this.putterSwingProgress = 0;
    this.isSwinging = false;
  }

  createBallMesh() {
    // Larger golf ball for better visibility
    const geometry = new THREE.SphereGeometry(0.04, 32, 32);

    // Create dimpled golf ball material
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4,
      metalness: 0.1
    });

    this.ball = new THREE.Mesh(geometry, material);
    this.ball.castShadow = true;
    this.ball.receiveShadow = true;

    // Add to scene
    this.engine.scene.add(this.ball);

    // Create shadow blob
    const shadowGeom = new THREE.CircleGeometry(0.06, 16);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.4
    });
    this.shadow = new THREE.Mesh(shadowGeom, shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.002;
    this.engine.scene.add(this.shadow);

    // Create aim arrow (not just a line)
    this.createAimArrow();

    // Create trail effect
    this.createTrailEffect();
  }

  createPutter() {
    // Create a visible 3D putter
    this.putterGroup = new THREE.Group();

    // Putter shaft
    const shaftGeom = new THREE.CylinderGeometry(0.008, 0.008, 0.8, 8);
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0.8,
      roughness: 0.2
    });
    const shaft = new THREE.Mesh(shaftGeom, shaftMat);
    shaft.position.y = 0.4;
    this.putterGroup.add(shaft);

    // Putter grip
    const gripGeom = new THREE.CylinderGeometry(0.012, 0.01, 0.15, 8);
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      roughness: 0.9
    });
    const grip = new THREE.Mesh(gripGeom, gripMat);
    grip.position.y = 0.75;
    this.putterGroup.add(grip);

    // Putter head
    const headGroup = new THREE.Group();

    // Main head body
    const headGeom = new THREE.BoxGeometry(0.12, 0.03, 0.04);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xc0c0c0,
      metalness: 0.9,
      roughness: 0.1
    });
    const head = new THREE.Mesh(headGeom, headMat);
    headGroup.add(head);

    // Face insert (hitting surface)
    const faceGeom = new THREE.BoxGeometry(0.11, 0.025, 0.005);
    const faceMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.8
    });
    const face = new THREE.Mesh(faceGeom, faceMat);
    face.position.z = 0.022;
    headGroup.add(face);

    headGroup.position.set(0.05, 0, 0);
    headGroup.rotation.y = Math.PI / 2;
    this.putterGroup.add(headGroup);

    // Position putter relative to ball
    this.putterGroup.visible = false;
    this.engine.scene.add(this.putterGroup);
  }

  createAimArrow() {
    // Create a proper arrow indicator showing where ball will go
    this.aimGroup = new THREE.Group();

    // Arrow shaft (dotted line effect using multiple segments)
    const arrowLength = 3;
    const segmentCount = 20;

    for (let i = 0; i < segmentCount; i++) {
      const segGeom = new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6);
      const intensity = 1 - (i / segmentCount) * 0.7;
      const segMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(intensity, intensity * 0.3, 0.1),
        transparent: true,
        opacity: 0.9 - (i / segmentCount) * 0.5
      });
      const segment = new THREE.Mesh(segGeom, segMat);
      segment.rotation.x = Math.PI / 2;
      segment.position.z = i * 0.15;
      this.aimGroup.add(segment);
    }

    // Arrow head
    const arrowHeadGeom = new THREE.ConeGeometry(0.04, 0.12, 8);
    const arrowHeadMat = new THREE.MeshBasicMaterial({
      color: 0xff4444,
      transparent: true,
      opacity: 0.9
    });
    this.arrowHead = new THREE.Mesh(arrowHeadGeom, arrowHeadMat);
    this.arrowHead.rotation.x = Math.PI / 2;
    this.arrowHead.position.z = arrowLength;
    this.aimGroup.add(this.arrowHead);

    // Power ring indicator around ball
    const ringGeom = new THREE.RingGeometry(0.06, 0.08, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    });
    this.powerRing = new THREE.Mesh(ringGeom, ringMat);
    this.powerRing.rotation.x = -Math.PI / 2;
    this.powerRing.position.y = 0.01;
    this.aimGroup.add(this.powerRing);

    this.aimGroup.visible = false;
    this.engine.scene.add(this.aimGroup);
  }

  createTrailEffect() {
    // Create trail spheres for ball movement visualization
    for (let i = 0; i < this.maxTrailLength; i++) {
      const size = 0.02 * (1 - i / this.maxTrailLength);
      const geom = new THREE.SphereGeometry(size, 8, 8);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5 * (1 - i / this.maxTrailLength)
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.visible = false;
      this.trailMeshes.push(mesh);
      this.engine.scene.add(mesh);
    }
  }

  resetBall(position) {
    this.ballState.position.set(position.x, 0.04, position.z);
    this.ballState.velocity.set(0, 0, 0);
    this.ballState.isMoving = false;
    this.ballState.onGround = true;

    this.ball.position.copy(this.ballState.position);
    this.shadow.position.set(position.x, 0.002, position.z);

    this.trail = [];
    this.trailMeshes.forEach(m => m.visible = false);
    this.shotPower = 0;
    this.isAiming = false;
    this.putterGroup.visible = false;
    this.aimGroup.visible = false;
  }

  startAiming() {
    if (this.ballState.isMoving) return;

    this.isAiming = true;
    this.aimGroup.visible = true;
    this.putterGroup.visible = true;

    // Position aim group at ball
    this.aimGroup.position.copy(this.ballState.position);
    this.aimGroup.position.y = 0.01;

    this.updateAimVisuals();
  }

  stopAiming() {
    this.isAiming = false;
    this.aimGroup.visible = false;
    if (!this.isSwinging) {
      this.putterGroup.visible = false;
    }
  }

  setAimDirection(direction) {
    // Direction should be where the ball GOES (forward from camera perspective)
    this.aimDirection.copy(direction).normalize();
    this.aimDirection.y = 0;

    // Calculate angle for rotation
    this.aimAngle = Math.atan2(this.aimDirection.x, this.aimDirection.z);

    if (this.isAiming) {
      this.updateAimVisuals();
    }
  }

  updateAimVisuals() {
    // Update aim arrow position and rotation
    this.aimGroup.position.copy(this.ballState.position);
    this.aimGroup.position.y = 0.01;
    this.aimGroup.rotation.y = this.aimAngle;

    // Scale arrow based on power
    const powerRatio = this.shotPower / this.maxPower;
    const arrowScale = 0.5 + powerRatio * 2.5;
    this.aimGroup.scale.z = arrowScale;

    // Update arrow head position
    this.arrowHead.position.z = 2.5 * arrowScale;

    // Update power ring color (green -> yellow -> red)
    const hue = (1 - powerRatio) * 0.33; // 0.33 (green) to 0 (red)
    this.powerRing.material.color.setHSL(hue, 1, 0.5);
    this.powerRing.scale.setScalar(1 + powerRatio * 0.5);

    // Update putter position - behind the ball, opposite to aim direction
    this.updatePutterPosition();
  }

  updatePutterPosition() {
    const powerRatio = this.shotPower / this.maxPower;
    const pullbackDistance = 0.15 + powerRatio * 0.4; // Pull back based on power

    // Position putter behind ball (opposite of aim direction)
    this.putterGroup.position.copy(this.ballState.position);
    this.putterGroup.position.x -= this.aimDirection.x * pullbackDistance;
    this.putterGroup.position.z -= this.aimDirection.z * pullbackDistance;
    this.putterGroup.position.y = 0;

    // Rotate putter to face ball
    this.putterGroup.rotation.y = this.aimAngle + Math.PI;

    // Tilt putter based on power (backswing)
    const backswingAngle = powerRatio * 0.5; // Max ~30 degrees backswing
    this.putterGroup.rotation.x = -backswingAngle;
  }

  setPower(power) {
    this.shotPower = Math.max(this.minPower, Math.min(this.maxPower, power));

    if (this.isAiming) {
      this.updateAimVisuals();
    }
  }

  shoot() {
    if (this.ballState.isMoving || !this.isAiming) return false;

    // Animate putter swing
    this.animatePutterSwing(() => {
      // Calculate shot force - direction is where ball GOES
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

      // Camera shake on powerful shots
      if (power > this.maxPower * 0.6) {
        this.engine.cameraController.shake(0.15 + power / this.maxPower * 0.2, 0.2);
      }
    });

    // Stop aiming
    this.stopAiming();

    return true;
  }

  animatePutterSwing(onHit) {
    this.isSwinging = true;
    this.putterGroup.visible = true;

    const startRotation = this.putterGroup.rotation.x;
    const hitRotation = 0.3; // Forward swing
    const duration = 150; // ms
    const startTime = performance.now();

    const animate = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out for natural swing feel
      const eased = 1 - Math.pow(1 - progress, 2);

      this.putterGroup.rotation.x = THREE.MathUtils.lerp(startRotation, hitRotation, eased);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        // Hit the ball
        onHit();

        // Follow through animation
        setTimeout(() => {
          this.putterGroup.visible = false;
          this.isSwinging = false;
        }, 200);
      }
    };

    animate();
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
      this.shadow.material.opacity = Math.max(0.1, 0.4 - height * 0.15);

      // Roll ball based on velocity
      if (this.ballState.onGround) {
        const speed = this.ballState.velocity.length();
        if (speed > 0.01) {
          const rollAxis = new THREE.Vector3()
            .crossVectors(new THREE.Vector3(0, 1, 0), this.ballState.velocity)
            .normalize();

          this.ball.rotateOnWorldAxis(rollAxis, speed * deltaTime * 20);
        }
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

    // Update trail meshes
    this.trailMeshes.forEach((mesh, i) => {
      if (i < this.trail.length) {
        mesh.position.copy(this.trail[this.trail.length - 1 - i]);
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    });
  }

  onBallStop() {
    this.ballState.isMoving = false;
    this.clearActivePowerUps();

    // Hide trail
    this.trailMeshes.forEach(m => m.visible = false);
    this.trail = [];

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
      this.ball.rotation.x += 0.3;
      this.ball.rotation.z += 0.15;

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
        this.activePowerUps.push({
          type: 'guideLine',
          duration: 1
        });
        break;

      case 'slowMotion':
        this.activePowerUps.push({
          type: 'slowMotion',
          multiplier: 0.5,
          duration: 3
        });
        break;

      case 'magnet':
        this.activePowerUps.push({
          type: 'magnet',
          range: 1,
          duration: 1
        });
        break;

      case 'ghostBall':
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

  setColor(color) {
    this.ball.material.color.setHex(color);
  }

  getState() {
    return {
      position: this.ballState.position.toArray(),
      velocity: this.ballState.velocity.toArray(),
      isMoving: this.ballState.isMoving
    };
  }

  setState(state) {
    this.ballState.position.fromArray(state.position);
    this.ballState.velocity.fromArray(state.velocity);
    this.ballState.isMoving = state.isMoving;
    this.ball.position.copy(this.ballState.position);
  }
}
