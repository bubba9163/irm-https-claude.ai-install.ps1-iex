import * as THREE from 'three';

export class InputHandler {
  constructor(engine) {
    this.engine = engine;
    this.canvas = engine.canvas;

    // Touch/pointer state
    this.touches = new Map();
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0 };
    this.lastDragPosition = { x: 0, y: 0 };

    // Pinch zoom state
    this.isPinching = false;
    this.pinchStartDistance = 0;

    // Aim state
    this.isAimDragging = false;
    this.aimStartPosition = { x: 0, y: 0 };

    // Power charging state
    this.isChargingPower = false;
    this.powerChargeStart = 0;
    this.powerDirection = 1;

    // Bind methods
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);
    this.onWheel = this.onWheel.bind(this);

    // Callbacks
    this.onShoot = null;
    this.onPowerChange = null;
    this.onAimChange = null;

    this.setupListeners();
  }

  setupListeners() {
    // Pointer events for mouse
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerUp);

    // Touch events for mobile
    this.canvas.addEventListener('touchstart', this.onTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this.onTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this.onTouchEnd);
    this.canvas.addEventListener('touchcancel', this.onTouchEnd);

    // Wheel for zoom
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });

    // Prevent context menu
    this.canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  removeListeners() {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerUp);
    this.canvas.removeEventListener('touchstart', this.onTouchStart);
    this.canvas.removeEventListener('touchmove', this.onTouchMove);
    this.canvas.removeEventListener('touchend', this.onTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.onTouchEnd);
    this.canvas.removeEventListener('wheel', this.onWheel);
  }

  // Pointer events (mouse)
  onPointerDown(event) {
    if (event.pointerType === 'touch') return; // Handle via touch events

    const { clientX, clientY, button } = event;

    if (button === 0) {
      // Left click - start aiming or dragging
      this.handleAimStart(clientX, clientY);
    } else if (button === 2) {
      // Right click - camera rotation
      this.startCameraDrag(clientX, clientY);
    }
  }

  onPointerMove(event) {
    if (event.pointerType === 'touch') return;

    const { clientX, clientY } = event;

    if (this.isDragging) {
      this.handleCameraDrag(clientX, clientY);
    } else if (this.isAimDragging) {
      this.handleAimMove(clientX, clientY);
    }
  }

  onPointerUp(event) {
    if (event.pointerType === 'touch') return;

    if (this.isAimDragging) {
      this.handleAimEnd();
    }
    if (this.isDragging) {
      this.endCameraDrag();
    }
  }

  // Touch events
  onTouchStart(event) {
    event.preventDefault();
    const touches = event.touches;

    if (touches.length === 1) {
      // Single touch - aim or drag
      const touch = touches[0];
      this.handleAimStart(touch.clientX, touch.clientY);
    } else if (touches.length === 2) {
      // Two finger - pinch zoom and rotate
      this.startPinch(touches[0], touches[1]);
    }
  }

  onTouchMove(event) {
    event.preventDefault();
    const touches = event.touches;

    if (touches.length === 1 && this.isAimDragging) {
      const touch = touches[0];
      this.handleAimMove(touch.clientX, touch.clientY);
    } else if (touches.length === 2 && this.isPinching) {
      this.handlePinch(touches[0], touches[1]);
    }
  }

  onTouchEnd(event) {
    if (this.isAimDragging) {
      this.handleAimEnd();
    }
    this.isPinching = false;
  }

  onWheel(event) {
    event.preventDefault();
    const delta = event.deltaY > 0 ? 1 : -1;

    if (delta > 0) {
      this.engine.cameraController.zoomOut(2);
    } else {
      this.engine.cameraController.zoomIn(2);
    }
  }

  // Aim handling
  handleAimStart(x, y) {
    const ballController = this.engine.ballController;

    if (ballController.ballState.isMoving) return;

    this.isAimDragging = true;
    this.aimStartPosition = { x, y };

    // Check if we're tapping on the ball area
    const rect = this.canvas.getBoundingClientRect();
    const normalizedX = ((x - rect.left) / rect.width) * 2 - 1;
    const normalizedY = -((y - rect.top) / rect.height) * 2 + 1;

    // Start aiming mode
    ballController.startAiming();

    // Set initial direction based on camera
    const initialDirection = this.engine.cameraController.getAimDirection();
    ballController.setAimDirection(initialDirection);
  }

  handleAimMove(x, y) {
    const ballController = this.engine.ballController;

    if (!this.isAimDragging) return;

    const deltaX = x - this.aimStartPosition.x;
    const deltaY = y - this.aimStartPosition.y;

    // Calculate aim direction based on drag
    const sensitivity = 0.01;
    const camera = this.engine.cameraController;

    // Get camera forward and right vectors
    const forward = new THREE.Vector3(0, 0, -1);
    const right = new THREE.Vector3(1, 0, 0);

    forward.applyQuaternion(camera.camera.quaternion);
    right.applyQuaternion(camera.camera.quaternion);

    // Project to ground plane
    forward.y = 0;
    right.y = 0;
    forward.normalize();
    right.normalize();

    // Calculate new aim direction
    const aimDirection = new THREE.Vector3()
      .addScaledVector(forward, -deltaY * sensitivity)
      .addScaledVector(right, -deltaX * sensitivity);

    // If drag is long enough, use the pull-back direction
    const dragDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (dragDistance > 10) {
      // Invert for pull-back aiming (like Angry Birds)
      aimDirection.negate();
      aimDirection.normalize();

      ballController.setAimDirection(aimDirection);

      // Set power based on drag distance
      const power = Math.min(dragDistance * 0.05, ballController.maxPower);
      ballController.setPower(power);

      if (this.onPowerChange) {
        this.onPowerChange(power / ballController.maxPower);
      }

      if (this.onAimChange) {
        this.onAimChange(aimDirection);
      }
    }
  }

  handleAimEnd() {
    const ballController = this.engine.ballController;

    if (!this.isAimDragging) return;

    this.isAimDragging = false;

    // Shoot if power is sufficient
    if (ballController.shotPower > ballController.minPower) {
      if (ballController.shoot()) {
        if (this.onShoot) {
          this.onShoot({
            direction: ballController.aimDirection.clone(),
            power: ballController.shotPower
          });
        }
      }
    } else {
      ballController.stopAiming();
    }
  }

  // Camera dragging
  startCameraDrag(x, y) {
    this.isDragging = true;
    this.dragStart = { x, y };
    this.lastDragPosition = { x, y };
    this.engine.cameraController.onPointerDown(x, y);
  }

  handleCameraDrag(x, y) {
    this.engine.cameraController.onPointerMove(x, y);
    this.lastDragPosition = { x, y };
  }

  endCameraDrag() {
    this.isDragging = false;
    this.engine.cameraController.onPointerUp();
  }

  // Pinch zoom
  startPinch(touch1, touch2) {
    this.isPinching = true;
    this.pinchStartDistance = this.getTouchDistance(touch1, touch2);
    this.isAimDragging = false;
    this.engine.ballController.stopAiming();
  }

  handlePinch(touch1, touch2) {
    const currentDistance = this.getTouchDistance(touch1, touch2);
    const scale = currentDistance / this.pinchStartDistance;

    this.engine.cameraController.onPinch(scale);
    this.pinchStartDistance = currentDistance;

    // Also handle rotation with two fingers
    const midX = (touch1.clientX + touch2.clientX) / 2;
    const midY = (touch1.clientY + touch2.clientY) / 2;

    if (this.lastPinchMid) {
      const deltaX = midX - this.lastPinchMid.x;
      this.engine.cameraController.rotateRight(deltaX * 0.01);
    }

    this.lastPinchMid = { x: midX, y: midY };
  }

  getTouchDistance(touch1, touch2) {
    const dx = touch1.clientX - touch2.clientX;
    const dy = touch1.clientY - touch2.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  // Button handlers (called from UI)
  handleRotateLeft() {
    this.engine.cameraController.rotateLeft(0.3);
  }

  handleRotateRight() {
    this.engine.cameraController.rotateRight(0.3);
  }

  handleTopView() {
    this.engine.cameraController.setMode(this.engine.cameraController.modes.TOP_DOWN);
  }

  handleBehindBall() {
    const hole = this.engine.courseRenderer.currentCourse.holes[this.engine.currentHole];
    this.engine.cameraController.alignToBallDirection(
      this.engine.ballController.ball.position,
      new THREE.Vector3(hole.holePosition.x, 0, hole.holePosition.z)
    );
  }

  // Power button control
  startPowerCharge() {
    if (this.engine.ballController.ballState.isMoving) return;

    this.isChargingPower = true;
    this.powerChargeStart = performance.now();
    this.powerDirection = 1;

    this.engine.ballController.startAiming();

    // Set aim direction toward hole
    this.handleBehindBall();
    const direction = this.engine.cameraController.getAimDirection();
    this.engine.ballController.setAimDirection(direction);
  }

  updatePowerCharge() {
    if (!this.isChargingPower) return;

    const elapsed = (performance.now() - this.powerChargeStart) / 1000;
    const cycleTime = 1.5; // Time for full cycle
    const progress = (elapsed % cycleTime) / cycleTime;

    // Oscillate power
    const power = Math.sin(progress * Math.PI) * this.engine.ballController.maxPower;
    this.engine.ballController.setPower(power);

    if (this.onPowerChange) {
      this.onPowerChange(power / this.engine.ballController.maxPower);
    }
  }

  endPowerCharge() {
    if (!this.isChargingPower) return;

    this.isChargingPower = false;

    if (this.engine.ballController.shoot()) {
      if (this.onShoot) {
        this.onShoot({
          direction: this.engine.ballController.aimDirection.clone(),
          power: this.engine.ballController.shotPower
        });
      }
    }
  }

  update(deltaTime) {
    if (this.isChargingPower) {
      this.updatePowerCharge();
    }
  }

  // Raycast to detect what was clicked
  raycast(x, y) {
    const rect = this.canvas.getBoundingClientRect();
    const normalizedX = ((x - rect.left) / rect.width) * 2 - 1;
    const normalizedY = -((y - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(normalizedX, normalizedY);

    raycaster.setFromCamera(mouse, this.engine.cameraController.camera);

    // Raycast against ground plane
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersection = new THREE.Vector3();
    raycaster.ray.intersectPlane(groundPlane, intersection);

    return intersection;
  }
}
