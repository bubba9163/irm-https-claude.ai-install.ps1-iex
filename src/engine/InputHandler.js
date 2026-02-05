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
    this.currentAimPosition = { x: 0, y: 0 };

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
      // Left click - start aiming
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
      // Single touch - aim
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

  // Aim handling - FIXED to be intuitive
  handleAimStart(x, y) {
    const ballController = this.engine.ballController;

    if (ballController.ballState.isMoving) return;

    this.isAimDragging = true;
    this.aimStartPosition = { x, y };
    this.currentAimPosition = { x, y };

    // Start aiming mode
    ballController.startAiming();

    // Set initial direction toward hole (camera direction)
    const initialDirection = this.engine.cameraController.getAimDirection();
    ballController.setAimDirection(initialDirection);
  }

  handleAimMove(x, y) {
    const ballController = this.engine.ballController;

    if (!this.isAimDragging) return;

    this.currentAimPosition = { x, y };

    // Calculate drag from start
    const deltaX = x - this.aimStartPosition.x;
    const deltaY = y - this.aimStartPosition.y;
    const dragDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (dragDistance > 5) {
      // Get camera orientation to convert screen drag to world direction
      const camera = this.engine.cameraController;

      // Camera's forward and right vectors projected to ground
      const cameraForward = new THREE.Vector3(0, 0, -1);
      const cameraRight = new THREE.Vector3(1, 0, 0);

      cameraForward.applyQuaternion(camera.camera.quaternion);
      cameraRight.applyQuaternion(camera.camera.quaternion);

      // Project to ground plane (y = 0)
      cameraForward.y = 0;
      cameraRight.y = 0;
      cameraForward.normalize();
      cameraRight.normalize();

      // CORRECTED: Screen drag direction maps directly to world aim direction
      // Dragging UP (negative deltaY) = forward
      // Dragging RIGHT (positive deltaX) = right
      const aimDirection = new THREE.Vector3();
      aimDirection.addScaledVector(cameraForward, -deltaY);  // Up on screen = forward in world
      aimDirection.addScaledVector(cameraRight, deltaX);     // Right on screen = right in world
      aimDirection.normalize();

      ballController.setAimDirection(aimDirection);

      // Power based on drag distance - scale for new maxPower of 80
      const maxDragDistance = 300; // pixels for max power
      const powerRatio = Math.min(dragDistance / maxDragDistance, 1);
      const power = ballController.minPower + powerRatio * (ballController.maxPower - ballController.minPower);
      ballController.setPower(power);

      if (this.onPowerChange) {
        this.onPowerChange(powerRatio);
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
    this.engine.cameraController.rotateLeft(0.4);
  }

  handleRotateRight() {
    this.engine.cameraController.rotateRight(0.4);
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

  // Power button control (for shoot button)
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
    const cycleTime = 2.0; // Time for full power oscillation cycle
    const progress = (elapsed % cycleTime) / cycleTime;

    // Oscillate power smoothly
    const powerRatio = Math.sin(progress * Math.PI);
    const power = this.engine.ballController.minPower +
                  powerRatio * (this.engine.ballController.maxPower - this.engine.ballController.minPower);
    this.engine.ballController.setPower(power);

    if (this.onPowerChange) {
      this.onPowerChange(powerRatio);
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
