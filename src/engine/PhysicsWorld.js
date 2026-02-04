import * as THREE from 'three';

export class PhysicsWorld {
  constructor() {
    this.gravity = -20;
    this.bodies = [];
    this.staticBodies = [];
    this.holePosition = null;
    this.holeRadius = 0.15;

    // Physics constants
    this.friction = {
      grass: 0.95,
      sand: 0.85,
      ice: 0.995,
      rubber: 0.7
    };

    this.restitution = {
      wall: 0.6,
      bumper: 1.2,
      rubber: 0.8
    };
  }

  clear() {
    this.bodies = [];
    this.staticBodies = [];
    this.holePosition = null;
  }

  setupCourse(courseData) {
    const hole = courseData.holes[courseData.currentHole || 0];

    // Set hole position
    this.holePosition = new THREE.Vector3(
      hole.holePosition.x,
      hole.holePosition.y,
      hole.holePosition.z
    );

    // Create collision bodies for obstacles
    hole.obstacles.forEach(obstacle => {
      this.addStaticBody(obstacle);
    });

    // Create course boundaries
    this.createBoundaries(hole.bounds);
  }

  addStaticBody(obstacle) {
    const body = {
      type: obstacle.type,
      position: new THREE.Vector3(
        obstacle.position.x,
        obstacle.position.y,
        obstacle.position.z
      ),
      size: obstacle.size ? new THREE.Vector3(
        obstacle.size.x,
        obstacle.size.y,
        obstacle.size.z
      ) : null,
      radius: obstacle.radius || null,
      rotation: obstacle.rotation || 0,
      material: obstacle.material || 'wall',
      isMoving: obstacle.isMoving || false,
      movementPath: obstacle.movementPath || null,
      movementSpeed: obstacle.movementSpeed || 1,
      movementTime: 0
    };

    // Create bounding box for collision detection
    if (body.type === 'box' || body.type === 'wall' || body.type === 'ramp') {
      body.boundingBox = new THREE.Box3().setFromCenterAndSize(
        body.position,
        body.size
      );
    }

    this.staticBodies.push(body);
  }

  createBoundaries(bounds) {
    const { minX, maxX, minZ, maxZ } = bounds;
    const wallHeight = 0.5;
    const wallThickness = 0.2;

    // Create invisible walls
    const walls = [
      { pos: { x: (minX + maxX) / 2, y: wallHeight / 2, z: minZ - wallThickness / 2 }, size: { x: maxX - minX + wallThickness * 2, y: wallHeight, z: wallThickness } },
      { pos: { x: (minX + maxX) / 2, y: wallHeight / 2, z: maxZ + wallThickness / 2 }, size: { x: maxX - minX + wallThickness * 2, y: wallHeight, z: wallThickness } },
      { pos: { x: minX - wallThickness / 2, y: wallHeight / 2, z: (minZ + maxZ) / 2 }, size: { x: wallThickness, y: wallHeight, z: maxZ - minZ } },
      { pos: { x: maxX + wallThickness / 2, y: wallHeight / 2, z: (minZ + maxZ) / 2 }, size: { x: wallThickness, y: wallHeight, z: maxZ - minZ } }
    ];

    walls.forEach(wall => {
      this.addStaticBody({
        type: 'wall',
        position: wall.pos,
        size: wall.size,
        material: 'wall',
        isInvisible: true
      });
    });
  }

  createBall() {
    return {
      position: new THREE.Vector3(0, 0.05, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      radius: 0.05,
      mass: 1,
      isMoving: false,
      onGround: true,
      surfaceType: 'grass'
    };
  }

  applyForce(ball, force) {
    ball.velocity.add(force.clone().divideScalar(ball.mass));
    ball.isMoving = true;
    ball.onGround = false;
  }

  update(deltaTime) {
    // Update moving obstacles
    this.staticBodies.forEach(body => {
      if (body.isMoving && body.movementPath) {
        this.updateMovingObstacle(body, deltaTime);
      }
    });
  }

  updateMovingObstacle(body, deltaTime) {
    body.movementTime += deltaTime * body.movementSpeed;
    const path = body.movementPath;

    // Simple back and forth movement
    const t = (Math.sin(body.movementTime) + 1) / 2;
    body.position.x = path.start.x + (path.end.x - path.start.x) * t;
    body.position.z = path.start.z + (path.end.z - path.start.z) * t;

    // Update bounding box
    if (body.boundingBox) {
      body.boundingBox.setFromCenterAndSize(body.position, body.size);
    }
  }

  simulateBall(ball, deltaTime) {
    if (!ball.isMoving && ball.velocity.length() < 0.01) {
      ball.velocity.set(0, 0, 0);
      return { holedOut: false, stopped: true };
    }

    // Apply gravity if not on ground
    if (!ball.onGround) {
      ball.velocity.y += this.gravity * deltaTime;
    }

    // Move ball
    const displacement = ball.velocity.clone().multiplyScalar(deltaTime);
    ball.position.add(displacement);

    // Ground collision
    if (ball.position.y <= ball.radius) {
      ball.position.y = ball.radius;
      ball.velocity.y = Math.abs(ball.velocity.y) * 0.3; // Slight bounce
      ball.onGround = true;

      if (Math.abs(ball.velocity.y) < 0.5) {
        ball.velocity.y = 0;
      }
    }

    // Apply surface friction
    if (ball.onGround) {
      const frictionCoeff = this.friction[ball.surfaceType] || this.friction.grass;
      ball.velocity.x *= frictionCoeff;
      ball.velocity.z *= frictionCoeff;
    }

    // Check obstacle collisions
    this.checkObstacleCollisions(ball);

    // Check if ball is in hole
    if (this.checkHoleCollision(ball)) {
      return { holedOut: true, stopped: true };
    }

    // Check if ball has stopped
    const speed = ball.velocity.length();
    if (speed < 0.02 && ball.onGround) {
      ball.velocity.set(0, 0, 0);
      ball.isMoving = false;
      return { holedOut: false, stopped: true };
    }

    return { holedOut: false, stopped: false };
  }

  checkObstacleCollisions(ball) {
    const ballSphere = new THREE.Sphere(ball.position, ball.radius);

    for (const body of this.staticBodies) {
      let collision = false;
      let normal = new THREE.Vector3();
      let penetration = 0;

      if (body.type === 'box' || body.type === 'wall' || body.type === 'ramp') {
        const result = this.sphereBoxCollision(ballSphere, body);
        if (result) {
          collision = true;
          normal = result.normal;
          penetration = result.penetration;
        }
      } else if (body.type === 'cylinder' || body.type === 'bumper') {
        const result = this.sphereCylinderCollision(ball, body);
        if (result) {
          collision = true;
          normal = result.normal;
          penetration = result.penetration;
        }
      } else if (body.type === 'windmill') {
        const result = this.checkWindmillCollision(ball, body);
        if (result) {
          collision = true;
          normal = result.normal;
          penetration = result.penetration;
        }
      }

      if (collision) {
        // Resolve penetration
        ball.position.add(normal.clone().multiplyScalar(penetration));

        // Reflect velocity
        const restitution = this.restitution[body.material] || this.restitution.wall;
        const dot = ball.velocity.dot(normal);
        ball.velocity.sub(normal.clone().multiplyScalar(2 * dot));
        ball.velocity.multiplyScalar(restitution);

        // Trigger collision effects
        if (body.type === 'bumper') {
          ball.velocity.multiplyScalar(1.5); // Bumper boost
        }
      }
    }
  }

  sphereBoxCollision(sphere, box) {
    if (!box.boundingBox) return null;

    const closestPoint = new THREE.Vector3();
    closestPoint.copy(sphere.center).clamp(box.boundingBox.min, box.boundingBox.max);

    const distance = closestPoint.distanceTo(sphere.center);

    if (distance < sphere.radius) {
      const normal = new THREE.Vector3()
        .subVectors(sphere.center, closestPoint)
        .normalize();

      if (normal.length() === 0) {
        normal.set(0, 1, 0);
      }

      return {
        normal: normal,
        penetration: sphere.radius - distance
      };
    }

    return null;
  }

  sphereCylinderCollision(ball, cylinder) {
    // Simple 2D circle collision for vertical cylinders
    const dx = ball.position.x - cylinder.position.x;
    const dz = ball.position.z - cylinder.position.z;
    const distance2D = Math.sqrt(dx * dx + dz * dz);
    const combinedRadius = ball.radius + cylinder.radius;

    if (distance2D < combinedRadius &&
        ball.position.y < cylinder.position.y + (cylinder.size?.y || 1) &&
        ball.position.y > cylinder.position.y - (cylinder.size?.y || 1)) {

      const normal = new THREE.Vector3(dx, 0, dz).normalize();
      return {
        normal: normal,
        penetration: combinedRadius - distance2D
      };
    }

    return null;
  }

  checkWindmillCollision(ball, windmill) {
    // Windmill blade collision based on current rotation
    const bladeAngle = windmill.currentAngle || 0;
    const bladeLength = windmill.bladeLength || 2;
    const bladeWidth = windmill.bladeWidth || 0.2;

    // Check each blade (typically 4)
    for (let i = 0; i < 4; i++) {
      const angle = bladeAngle + (i * Math.PI / 2);
      const bladeEnd = new THREE.Vector3(
        windmill.position.x + Math.cos(angle) * bladeLength,
        windmill.position.y,
        windmill.position.z + Math.sin(angle) * bladeLength
      );

      // Point to line segment distance
      const distance = this.pointToLineDistance(
        ball.position,
        windmill.position,
        bladeEnd
      );

      if (distance < ball.radius + bladeWidth / 2) {
        // Calculate normal perpendicular to blade
        const bladeDir = new THREE.Vector3()
          .subVectors(bladeEnd, windmill.position)
          .normalize();
        const normal = new THREE.Vector3(-bladeDir.z, 0, bladeDir.x);

        // Determine which side the ball is on
        const toBall = new THREE.Vector3()
          .subVectors(ball.position, windmill.position);
        if (toBall.dot(normal) < 0) {
          normal.negate();
        }

        return {
          normal: normal,
          penetration: ball.radius + bladeWidth / 2 - distance
        };
      }
    }

    return null;
  }

  pointToLineDistance(point, lineStart, lineEnd) {
    const line = new THREE.Vector3().subVectors(lineEnd, lineStart);
    const toPoint = new THREE.Vector3().subVectors(point, lineStart);

    const t = Math.max(0, Math.min(1, toPoint.dot(line) / line.dot(line)));
    const projection = lineStart.clone().add(line.multiplyScalar(t));

    return point.distanceTo(projection);
  }

  checkHoleCollision(ball) {
    if (!this.holePosition) return false;

    const dx = ball.position.x - this.holePosition.x;
    const dz = ball.position.z - this.holePosition.z;
    const distance = Math.sqrt(dx * dx + dz * dz);

    // Ball needs to be close enough and moving slowly enough
    if (distance < this.holeRadius && ball.velocity.length() < 2) {
      return true;
    }

    return false;
  }

  // Get surface type at position (for different friction zones)
  getSurfaceType(position) {
    // Check if position is in any special zone
    for (const body of this.staticBodies) {
      if (body.type === 'sandTrap' || body.type === 'water' || body.type === 'ice') {
        if (this.isPointInBody(position, body)) {
          return body.type === 'sandTrap' ? 'sand' :
                 body.type === 'ice' ? 'ice' : 'grass';
        }
      }
    }
    return 'grass';
  }

  isPointInBody(point, body) {
    if (body.boundingBox) {
      return body.boundingBox.containsPoint(point);
    }
    return false;
  }

  // Raycast for aim prediction line
  raycast(origin, direction, maxDistance = 50) {
    const points = [origin.clone()];
    const currentPos = origin.clone();
    const currentDir = direction.clone().normalize();
    const stepSize = 0.1;
    let distanceTraveled = 0;
    let bounces = 0;
    const maxBounces = 3;

    while (distanceTraveled < maxDistance && bounces < maxBounces) {
      currentPos.add(currentDir.clone().multiplyScalar(stepSize));
      distanceTraveled += stepSize;

      // Check for collisions
      const testSphere = new THREE.Sphere(currentPos.clone(), 0.05);

      for (const body of this.staticBodies) {
        if (body.type === 'box' || body.type === 'wall') {
          const result = this.sphereBoxCollision(testSphere, body);
          if (result) {
            points.push(currentPos.clone());
            currentDir.reflect(result.normal);
            bounces++;
            break;
          }
        }
      }
    }

    points.push(currentPos.clone());
    return points;
  }
}
