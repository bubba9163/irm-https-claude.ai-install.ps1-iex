import * as THREE from 'three';

export class CourseRenderer {
  constructor(engine) {
    this.engine = engine;
    this.scene = engine.scene;
    this.courseGroup = new THREE.Group();
    this.scene.add(this.courseGroup);

    this.currentCourse = null;
    this.animatedObjects = [];

    // Materials cache
    this.materials = this.createMaterials();

    // Textures will be procedurally generated
    this.textures = this.createTextures();
  }

  createMaterials() {
    return {
      grass: new THREE.MeshStandardMaterial({
        color: 0x4caf50,
        roughness: 0.8,
        metalness: 0.1
      }),
      darkGrass: new THREE.MeshStandardMaterial({
        color: 0x388e3c,
        roughness: 0.8,
        metalness: 0.1
      }),
      fairway: new THREE.MeshStandardMaterial({
        color: 0x66bb6a,
        roughness: 0.7,
        metalness: 0.1
      }),
      sand: new THREE.MeshStandardMaterial({
        color: 0xf4d03f,
        roughness: 0.9,
        metalness: 0
      }),
      water: new THREE.MeshStandardMaterial({
        color: 0x2196f3,
        roughness: 0.1,
        metalness: 0.3,
        transparent: true,
        opacity: 0.8
      }),
      wood: new THREE.MeshStandardMaterial({
        color: 0x8d6e63,
        roughness: 0.7,
        metalness: 0.1
      }),
      brick: new THREE.MeshStandardMaterial({
        color: 0xc62828,
        roughness: 0.8,
        metalness: 0.1
      }),
      metal: new THREE.MeshStandardMaterial({
        color: 0x9e9e9e,
        roughness: 0.3,
        metalness: 0.8
      }),
      bumper: new THREE.MeshStandardMaterial({
        color: 0xff5722,
        roughness: 0.3,
        metalness: 0.5,
        emissive: 0xff5722,
        emissiveIntensity: 0.3
      }),
      flag: new THREE.MeshStandardMaterial({
        color: 0xf44336,
        roughness: 0.5,
        metalness: 0.1,
        side: THREE.DoubleSide
      }),
      ice: new THREE.MeshStandardMaterial({
        color: 0xb3e5fc,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.9
      }),
      rubber: new THREE.MeshStandardMaterial({
        color: 0x212121,
        roughness: 0.9,
        metalness: 0
      }),
      plastic: new THREE.MeshStandardMaterial({
        color: 0xe91e63,
        roughness: 0.4,
        metalness: 0.1
      }),
      lava: new THREE.MeshStandardMaterial({
        color: 0xff4500,
        emissive: 0xff2200,
        emissiveIntensity: 0.6,
        roughness: 0.4
      }),
      moon: new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        roughness: 0.9,
        metalness: 0.1
      }),
      alien: new THREE.MeshStandardMaterial({
        color: 0x00ff88,
        emissive: 0x00ff44,
        emissiveIntensity: 0.3,
        roughness: 0.4
      }),
      crystal: new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x00aaaa,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.8,
        roughness: 0.1,
        metalness: 0.5
      }),
      obsidian: new THREE.MeshStandardMaterial({
        color: 0x1a1a2e,
        roughness: 0.2,
        metalness: 0.8
      }),
      bone: new THREE.MeshStandardMaterial({
        color: 0xf5f5dc,
        roughness: 0.8
      }),
      tentacle: new THREE.MeshStandardMaterial({
        color: 0x6b4e71,
        roughness: 0.6
      }),
      stripedRed: new THREE.MeshStandardMaterial({
        color: 0xff0000,
        roughness: 0.5
      }),
      stripedWhite: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.5
      })
    };
  }

  createTextures() {
    // Create procedural grass texture
    const grassCanvas = document.createElement('canvas');
    grassCanvas.width = 256;
    grassCanvas.height = 256;
    const ctx = grassCanvas.getContext('2d');

    // Base green
    ctx.fillStyle = '#4caf50';
    ctx.fillRect(0, 0, 256, 256);

    // Add grass blade details
    for (let i = 0; i < 1000; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const shade = Math.random() > 0.5 ? '#388e3c' : '#66bb6a';
      ctx.fillStyle = shade;
      ctx.fillRect(x, y, 2, 4);
    }

    const grassTexture = new THREE.CanvasTexture(grassCanvas);
    grassTexture.wrapS = THREE.RepeatWrapping;
    grassTexture.wrapT = THREE.RepeatWrapping;
    grassTexture.repeat.set(4, 4);

    return { grass: grassTexture };
  }

  clear() {
    while (this.courseGroup.children.length > 0) {
      const child = this.courseGroup.children[0];
      this.disposeObject(child);
      this.courseGroup.remove(child);
    }
    this.animatedObjects = [];
  }

  disposeObject(object) {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach(m => m.dispose());
      } else {
        object.material.dispose();
      }
    }
    if (object.children) {
      object.children.forEach(child => this.disposeObject(child));
    }
  }

  async buildCourse(courseData) {
    this.currentCourse = courseData;
    const currentHole = courseData.holes[courseData.currentHole || 0];

    // Build ground/fairway
    this.buildGround(currentHole);

    // Build hole
    this.buildHole(currentHole.holePosition);

    // Build flag
    this.buildFlag(currentHole.holePosition);

    // Build starting tee
    this.buildTee(currentHole.startPosition);

    // Build obstacles
    for (const obstacle of currentHole.obstacles) {
      this.buildObstacle(obstacle);
    }

    // Build decorations
    if (currentHole.decorations) {
      for (const decoration of currentHole.decorations) {
        this.buildDecoration(decoration);
      }
    }

    // Build scenery
    this.buildScenery(currentHole);
  }

  buildGround(hole) {
    const { bounds, shape, elevation } = hole;
    const width = bounds.maxX - bounds.minX;
    const depth = bounds.maxZ - bounds.minZ;

    // Build fairway based on shape type
    if (shape && shape.type === 'path') {
      this.buildPathFairway(shape, hole);
    } else if (shape && shape.type === 'custom') {
      this.buildCustomShape(shape, hole);
    } else if (shape && shape.type === 'ship') {
      this.buildShipShape(shape, hole);
    } else {
      // Default rectangular fairway
      const groundGeom = new THREE.PlaneGeometry(width, depth, 32, 32);

      // Apply elevation if present
      if (elevation && elevation.length > 0) {
        this.applyElevation(groundGeom, elevation, bounds);
      }

      const ground = new THREE.Mesh(groundGeom, this.materials.fairway);
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(
        (bounds.minX + bounds.maxX) / 2,
        0,
        (bounds.minZ + bounds.maxZ) / 2
      );
      ground.receiveShadow = true;
      this.courseGroup.add(ground);
    }

    // Surrounding rough grass
    const roughGeom = new THREE.PlaneGeometry(width + 20, depth + 20);
    const rough = new THREE.Mesh(roughGeom, this.materials.darkGrass);
    rough.rotation.x = -Math.PI / 2;
    rough.position.set(
      (bounds.minX + bounds.maxX) / 2,
      -0.01,
      (bounds.minZ + bounds.maxZ) / 2
    );
    rough.receiveShadow = true;
    this.courseGroup.add(rough);

    // Add edge walls/rails along the path
    if (shape && shape.type === 'path') {
      this.buildPathWalls(shape);
    } else {
      this.buildEdgeWalls(bounds);
    }
  }

  buildPathFairway(shape, hole) {
    const { points, width } = shape;
    const segments = 20; // Segments per section

    // Create a smooth path using CatmullRom curve
    const curvePoints = points.map(p => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(curvePoints);

    // Generate fairway geometry along the path
    const fairwayShape = new THREE.Shape();
    fairwayShape.moveTo(-width / 2, 0);
    fairwayShape.lineTo(width / 2, 0);
    fairwayShape.lineTo(width / 2, 0.01);
    fairwayShape.lineTo(-width / 2, 0.01);
    fairwayShape.closePath();

    const extrudeSettings = {
      steps: segments * (points.length - 1),
      bevelEnabled: false,
      extrudePath: curve
    };

    // Use a simpler approach - create plane segments along the curve
    const numSegments = segments * (points.length - 1);
    const fairwayGroup = new THREE.Group();

    for (let i = 0; i < numSegments; i++) {
      const t1 = i / numSegments;
      const t2 = (i + 1) / numSegments;

      const p1 = curve.getPoint(t1);
      const p2 = curve.getPoint(t2);
      const tangent = curve.getTangent(t1);

      // Get perpendicular vector
      const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      // Create segment vertices
      const geometry = new THREE.BufferGeometry();
      const vertices = new Float32Array([
        p1.x - perp.x * width/2, 0, p1.z - perp.z * width/2,
        p1.x + perp.x * width/2, 0, p1.z + perp.z * width/2,
        p2.x + perp.x * width/2, 0, p2.z + perp.z * width/2,
        p1.x - perp.x * width/2, 0, p1.z - perp.z * width/2,
        p2.x + perp.x * width/2, 0, p2.z + perp.z * width/2,
        p2.x - perp.x * width/2, 0, p2.z - perp.z * width/2
      ]);

      geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      geometry.computeVertexNormals();

      const segment = new THREE.Mesh(geometry, this.materials.fairway);
      segment.receiveShadow = true;
      fairwayGroup.add(segment);
    }

    // Apply elevation modifications if present
    if (hole.elevation && hole.elevation.length > 0) {
      fairwayGroup.children.forEach(segment => {
        const positions = segment.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          const x = positions.getX(i);
          const z = positions.getZ(i);
          let y = 0;

          hole.elevation.forEach(elev => {
            if (elev.type === 'hill') {
              const dist = Math.sqrt(
                Math.pow(x - elev.position.x, 2) +
                Math.pow(z - elev.position.z, 2)
              );
              if (dist < elev.radius) {
                const factor = 1 - (dist / elev.radius);
                y += elev.height * Math.pow(factor, 2);
              }
            } else if (elev.type === 'valley') {
              const dist = Math.sqrt(
                Math.pow(x - elev.position.x, 2) +
                Math.pow(z - elev.position.z, 2)
              );
              if (dist < elev.radius) {
                const factor = 1 - (dist / elev.radius);
                y -= elev.depth * Math.pow(factor, 2);
              }
            }
          });

          positions.setY(i, y);
        }
        positions.needsUpdate = true;
        segment.geometry.computeVertexNormals();
      });
    }

    this.courseGroup.add(fairwayGroup);
  }

  buildPathWalls(shape) {
    const { points, width } = shape;
    const wallHeight = 0.12;
    const wallThickness = 0.08;

    const curvePoints = points.map(p => new THREE.Vector3(p.x, 0, p.z));
    const curve = new THREE.CatmullRomCurve3(curvePoints);

    const numSegments = 30;

    // Build walls on both sides of the path
    [-1, 1].forEach(side => {
      for (let i = 0; i < numSegments; i++) {
        const t = i / numSegments;
        const point = curve.getPoint(t);
        const tangent = curve.getTangent(t);
        const perp = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

        const wallGeom = new THREE.BoxGeometry(wallThickness, wallHeight, width / numSegments * 1.5);
        const wall = new THREE.Mesh(wallGeom, this.materials.wood);

        wall.position.set(
          point.x + perp.x * (width/2 + wallThickness/2) * side,
          wallHeight / 2,
          point.z + perp.z * (width/2 + wallThickness/2) * side
        );
        wall.rotation.y = Math.atan2(tangent.x, tangent.z);
        wall.castShadow = true;
        wall.receiveShadow = true;

        this.courseGroup.add(wall);
      }
    });
  }

  buildShipShape(shape, hole) {
    const { width, length } = shape;

    // Create ship deck shape
    const deckShape = new THREE.Shape();
    deckShape.moveTo(0, -length/2);
    deckShape.quadraticCurveTo(width/2, -length/3, width/2, 0);
    deckShape.quadraticCurveTo(width/2, length/3, width/4, length/2);
    deckShape.lineTo(-width/4, length/2);
    deckShape.quadraticCurveTo(-width/2, length/3, -width/2, 0);
    deckShape.quadraticCurveTo(-width/2, -length/3, 0, -length/2);

    const deckGeom = new THREE.ShapeGeometry(deckShape);
    const deck = new THREE.Mesh(deckGeom, this.materials.wood);
    deck.rotation.x = -Math.PI / 2;
    deck.receiveShadow = true;
    this.courseGroup.add(deck);

    // Add ship rails
    const railMat = this.materials.wood;
    const railHeight = 0.15;
    // ... simplified ship rails
  }

  buildCustomShape(shape, hole) {
    const shapePoints = shape.points.map(p => new THREE.Vector2(p.x, p.z));
    const threeShape = new THREE.Shape(shapePoints);

    const geometry = new THREE.ShapeGeometry(threeShape);
    const mesh = new THREE.Mesh(geometry, this.materials.fairway);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    this.courseGroup.add(mesh);
  }

  applyElevation(geometry, elevation, bounds) {
    const positions = geometry.attributes.position;
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerZ = (bounds.minZ + bounds.maxZ) / 2;
    const width = bounds.maxX - bounds.minX;
    const depth = bounds.maxZ - bounds.minZ;

    for (let i = 0; i < positions.count; i++) {
      // PlaneGeometry positions are x, y (which becomes z after rotation)
      const localX = positions.getX(i);
      const localY = positions.getY(i);

      // Convert to world coordinates
      const worldX = centerX + localX;
      const worldZ = centerZ + localY;

      let heightOffset = 0;

      elevation.forEach(elev => {
        if (elev.type === 'hill') {
          const dist = Math.sqrt(
            Math.pow(worldX - elev.position.x, 2) +
            Math.pow(worldZ - elev.position.z, 2)
          );
          if (dist < elev.radius) {
            const factor = 1 - (dist / elev.radius);
            heightOffset += elev.height * Math.pow(factor, 2);
          }
        } else if (elev.type === 'valley') {
          const dist = Math.sqrt(
            Math.pow(worldX - elev.position.x, 2) +
            Math.pow(worldZ - elev.position.z, 2)
          );
          if (dist < elev.radius) {
            const factor = 1 - (dist / elev.radius);
            heightOffset -= elev.depth * Math.pow(factor, 2);
          }
        } else if (elev.type === 'slope') {
          // Linear slope between two points
          // Simplified implementation
        }
      });

      // Store height offset in z component (will be y after rotation)
      positions.setZ(i, heightOffset);
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  buildEdgeWalls(bounds) {
    const wallHeight = 0.15;
    const wallThickness = 0.1;
    const wallMaterial = this.materials.wood;

    const walls = [
      { x: (bounds.minX + bounds.maxX) / 2, z: bounds.minZ, width: bounds.maxX - bounds.minX, rotY: 0 },
      { x: (bounds.minX + bounds.maxX) / 2, z: bounds.maxZ, width: bounds.maxX - bounds.minX, rotY: 0 },
      { x: bounds.minX, z: (bounds.minZ + bounds.maxZ) / 2, width: bounds.maxZ - bounds.minZ, rotY: Math.PI / 2 },
      { x: bounds.maxX, z: (bounds.minZ + bounds.maxZ) / 2, width: bounds.maxZ - bounds.minZ, rotY: Math.PI / 2 }
    ];

    walls.forEach(wall => {
      const geom = new THREE.BoxGeometry(wall.width, wallHeight, wallThickness);
      const mesh = new THREE.Mesh(geom, wallMaterial);
      mesh.position.set(wall.x, wallHeight / 2, wall.z);
      mesh.rotation.y = wall.rotY;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.courseGroup.add(mesh);
    });
  }

  buildHole(position) {
    // Hole rim
    const rimGeom = new THREE.RingGeometry(0.12, 0.18, 32);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.5 });
    const rim = new THREE.Mesh(rimGeom, rimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.position.set(position.x, 0.005, position.z);
    this.courseGroup.add(rim);

    // Hole cup (dark inside)
    const cupGeom = new THREE.CylinderGeometry(0.12, 0.12, 0.15, 32, 1, true);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0x111111, side: THREE.DoubleSide });
    const cup = new THREE.Mesh(cupGeom, cupMat);
    cup.position.set(position.x, -0.075, position.z);
    this.courseGroup.add(cup);

    // Hole bottom
    const bottomGeom = new THREE.CircleGeometry(0.12, 32);
    const bottom = new THREE.Mesh(bottomGeom, cupMat);
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.set(position.x, -0.15, position.z);
    this.courseGroup.add(bottom);
  }

  buildFlag(position) {
    const flagGroup = new THREE.Group();

    // Flag pole
    const poleGeom = new THREE.CylinderGeometry(0.015, 0.015, 1, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.5 });
    const pole = new THREE.Mesh(poleGeom, poleMat);
    pole.position.y = 0.5;
    pole.castShadow = true;
    flagGroup.add(pole);

    // Flag cloth
    const flagGeom = new THREE.PlaneGeometry(0.3, 0.2);
    const flag = new THREE.Mesh(flagGeom, this.materials.flag);
    flag.position.set(0.15, 0.85, 0);
    flag.castShadow = true;
    flagGroup.add(flag);

    flagGroup.position.set(position.x, 0, position.z);

    // Animate flag waving
    this.animatedObjects.push({
      object: flag,
      type: 'wave',
      speed: 2,
      amplitude: 0.1
    });

    this.courseGroup.add(flagGroup);
  }

  buildTee(position) {
    // Tee marker
    const teeGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16);
    const teeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const tee = new THREE.Mesh(teeGeom, teeMat);
    tee.position.set(position.x, 0.01, position.z);
    this.courseGroup.add(tee);
  }

  buildObstacle(obstacle) {
    const { type, position, size, rotation, material } = obstacle;

    let mesh;
    const mat = this.materials[material] || this.materials.wood;

    switch (type) {
      case 'box':
      case 'wall':
        mesh = this.buildBox(size, mat);
        break;

      case 'ramp':
        mesh = this.buildRamp(size, mat, obstacle.angle || 15);
        break;

      case 'cylinder':
        mesh = this.buildCylinder(size || { radius: 0.2, height: 0.5 }, mat);
        break;

      case 'bumper':
        mesh = this.buildBumper(obstacle.radius || 0.3, obstacle.color);
        break;

      case 'windmill':
        mesh = this.buildWindmill(obstacle);
        break;

      case 'loop':
        mesh = this.buildLoop(obstacle);
        break;

      case 'bridge':
        mesh = this.buildBridge(size, mat);
        break;

      case 'tunnel':
        mesh = this.buildTunnel(size, mat);
        break;

      case 'pipe':
        mesh = this.buildPipe(obstacle);
        break;

      case 'sandTrap':
        mesh = this.buildSandTrap(size);
        break;

      case 'waterHazard':
        mesh = this.buildWaterHazard(size);
        break;

      case 'clown':
        mesh = this.buildClownMouth(obstacle);
        break;

      case 'castle':
        mesh = this.buildCastle(obstacle);
        break;

      case 'dinosaur':
        mesh = this.buildDinosaur(obstacle);
        break;

      case 'rock':
        mesh = this.buildRockObstacle(obstacle.size || 0.3);
        break;

      case 'log':
        mesh = this.buildLog(size || { x: 1, y: 0.15, z: 0.15 });
        break;

      case 'skull':
        mesh = this.buildSkull(obstacle);
        break;

      case 'tentacle':
        mesh = this.buildTentacle(obstacle);
        break;

      case 'whirlpool':
        mesh = this.buildWhirlpool(obstacle);
        break;

      case 'mast':
        mesh = this.buildMast(obstacle.radius || 0.2);
        break;

      case 'cannon':
        mesh = this.buildCannon(obstacle);
        break;

      case 'dragon':
        mesh = this.buildDragon(obstacle);
        break;

      case 'fountain':
        mesh = this.buildFountain();
        break;

      case 'knight':
        mesh = this.buildKnight(obstacle);
        break;

      case 'moat':
        mesh = this.buildMoat(size);
        break;

      case 'drawbridge':
        mesh = this.buildDrawbridge(size);
        break;

      case 'lavaStream':
        mesh = this.buildLavaStream(size);
        break;

      case 'fireGeyser':
        mesh = this.buildFireGeyser(obstacle);
        break;

      case 'obsidianRock':
        mesh = this.buildObsidianRock(obstacle.size || 0.4);
        break;

      case 'firePillar':
        mesh = this.buildFirePillar(obstacle);
        break;

      case 'lavaPool':
        mesh = this.buildLavaPool(obstacle.radius || 1);
        break;

      case 'crater':
        mesh = this.buildCrater(obstacle);
        break;

      case 'moonRock':
        mesh = this.buildMoonRock(obstacle.size || 0.5);
        break;

      case 'asteroid':
        mesh = this.buildAsteroid(obstacle);
        break;

      case 'blackHole':
        mesh = this.buildBlackHole(obstacle);
        break;

      case 'launchPad':
        mesh = this.buildLaunchPad(obstacle);
        break;

      case 'alienPlant':
        mesh = this.buildAlienPlant(obstacle);
        break;

      case 'geyser':
        mesh = this.buildGeyser(obstacle);
        break;

      case 'portal':
        mesh = this.buildPortal(obstacle);
        break;

      case 'forcefield':
        mesh = this.buildForcefield(obstacle);
        break;

      default:
        mesh = this.buildBox(size || { x: 1, y: 0.5, z: 1 }, mat);
    }

    if (mesh) {
      mesh.position.set(position.x, position.y || 0, position.z);
      if (rotation) {
        mesh.rotation.y = rotation;
      }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.courseGroup.add(mesh);
    }
  }

  buildBox(size, material) {
    const geom = new THREE.BoxGeometry(size.x, size.y, size.z);
    return new THREE.Mesh(geom, material);
  }

  buildRamp(size, material, angle) {
    const group = new THREE.Group();

    // Create ramp using extruded shape
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(size.z, 0);
    shape.lineTo(size.z, size.y);
    shape.lineTo(0, 0);

    const extrudeSettings = { depth: size.x, bevelEnabled: false };
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const mesh = new THREE.Mesh(geom, material);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.x = -size.x / 2;

    group.add(mesh);
    return group;
  }

  buildCylinder(size, material) {
    const geom = new THREE.CylinderGeometry(size.radius, size.radius, size.height, 16);
    const mesh = new THREE.Mesh(geom, material);
    mesh.position.y = size.height / 2;
    return mesh;
  }

  buildBumper(radius) {
    const group = new THREE.Group();

    const geom = new THREE.CylinderGeometry(radius, radius, 0.3, 16);
    const mesh = new THREE.Mesh(geom, this.materials.bumper);
    mesh.position.y = 0.15;
    group.add(mesh);

    // Add glow ring
    const ringGeom = new THREE.TorusGeometry(radius, 0.03, 8, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xff5722,
      emissive: 0xff5722,
      emissiveIntensity: 0.5
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.15;
    group.add(ring);

    return group;
  }

  buildWindmill(obstacle) {
    const group = new THREE.Group();
    const { bladeLength = 2, bladeWidth = 0.3, speed = 1 } = obstacle;

    // Base structure
    const baseGeom = new THREE.BoxGeometry(1.5, 2.5, 0.5);
    const base = new THREE.Mesh(baseGeom, this.materials.brick);
    base.position.y = 1.25;
    group.add(base);

    // Roof
    const roofGeom = new THREE.ConeGeometry(1.2, 1, 4);
    const roof = new THREE.Mesh(roofGeom, this.materials.wood);
    roof.position.y = 3;
    roof.rotation.y = Math.PI / 4;
    group.add(roof);

    // Blade hub
    const hubGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.2, 8);
    const hub = new THREE.Mesh(hubGeom, this.materials.metal);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, 1.5, 0.35);
    group.add(hub);

    // Blades
    const bladesGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const bladeGeom = new THREE.BoxGeometry(bladeWidth, bladeLength, 0.05);
      const blade = new THREE.Mesh(bladeGeom, this.materials.wood);
      blade.position.y = bladeLength / 2;
      blade.rotation.z = (i * Math.PI) / 2;
      bladesGroup.add(blade);
    }
    bladesGroup.position.set(0, 1.5, 0.4);

    // Animate blades
    this.animatedObjects.push({
      object: bladesGroup,
      type: 'rotate',
      axis: 'z',
      speed: speed
    });

    group.add(bladesGroup);

    // Opening for ball to pass through
    const openingGeom = new THREE.BoxGeometry(0.6, 0.4, 0.6);
    const openingMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const opening = new THREE.Mesh(openingGeom, openingMat);
    opening.position.set(0, 0.2, 0);
    group.add(opening);

    return group;
  }

  buildLoop(obstacle) {
    const group = new THREE.Group();
    const { radius = 1 } = obstacle;

    // Create loop using torus
    const tubeRadius = 0.2;
    const loopGeom = new THREE.TorusGeometry(radius, tubeRadius, 8, 32, Math.PI);
    const loop = new THREE.Mesh(loopGeom, this.materials.metal);
    loop.rotation.x = Math.PI / 2;
    loop.position.y = radius;
    group.add(loop);

    // Side supports
    const supportGeom = new THREE.CylinderGeometry(0.1, 0.1, radius * 2, 8);
    const leftSupport = new THREE.Mesh(supportGeom, this.materials.metal);
    leftSupport.position.set(-radius, radius, 0);
    group.add(leftSupport);

    const rightSupport = new THREE.Mesh(supportGeom, this.materials.metal);
    rightSupport.position.set(radius, radius, 0);
    group.add(rightSupport);

    return group;
  }

  buildBridge(size, material) {
    const group = new THREE.Group();

    // Bridge deck
    const deckGeom = new THREE.BoxGeometry(size.x, 0.1, size.z);
    const deck = new THREE.Mesh(deckGeom, material);
    deck.position.y = size.y;
    group.add(deck);

    // Railings
    const railGeom = new THREE.BoxGeometry(size.x, 0.2, 0.05);
    const leftRail = new THREE.Mesh(railGeom, material);
    leftRail.position.set(0, size.y + 0.1, size.z / 2);
    group.add(leftRail);

    const rightRail = new THREE.Mesh(railGeom, material);
    rightRail.position.set(0, size.y + 0.1, -size.z / 2);
    group.add(rightRail);

    // Support posts
    const postGeom = new THREE.CylinderGeometry(0.05, 0.05, size.y, 8);
    const positions = [
      [-size.x / 2, size.z / 2],
      [-size.x / 2, -size.z / 2],
      [size.x / 2, size.z / 2],
      [size.x / 2, -size.z / 2]
    ];
    positions.forEach(([x, z]) => {
      const post = new THREE.Mesh(postGeom, material);
      post.position.set(x, size.y / 2, z);
      group.add(post);
    });

    return group;
  }

  buildTunnel(size, material) {
    const group = new THREE.Group();

    // Create tunnel using extruded arch shape
    const shape = new THREE.Shape();
    const archRadius = size.y;
    shape.moveTo(-size.x / 2, 0);
    shape.lineTo(-size.x / 2, size.y * 0.6);
    shape.quadraticCurveTo(-size.x / 2, size.y, 0, size.y);
    shape.quadraticCurveTo(size.x / 2, size.y, size.x / 2, size.y * 0.6);
    shape.lineTo(size.x / 2, 0);

    const extrudeSettings = { depth: size.z, bevelEnabled: false };
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const tunnel = new THREE.Mesh(geom, material);
    tunnel.position.z = -size.z / 2;

    group.add(tunnel);
    return group;
  }

  buildPipe(obstacle) {
    const { length = 2, radius = 0.2 } = obstacle;
    const group = new THREE.Group();

    // Create pipe
    const pipeGeom = new THREE.CylinderGeometry(radius, radius, length, 16, 1, true);
    const pipe = new THREE.Mesh(pipeGeom, this.materials.metal);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.z = length / 2;
    group.add(pipe);

    return group;
  }

  buildSandTrap(size) {
    const geom = new THREE.CylinderGeometry(size.x / 2, size.x / 2, 0.05, 16);
    const mesh = new THREE.Mesh(geom, this.materials.sand);
    mesh.position.y = 0.025;
    return mesh;
  }

  buildWaterHazard(size) {
    const group = new THREE.Group();

    // Water surface
    const waterGeom = new THREE.CircleGeometry(size.x / 2, 32);
    const water = new THREE.Mesh(waterGeom, this.materials.water);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.02;
    group.add(water);

    // Animate water
    this.animatedObjects.push({
      object: water,
      type: 'wave',
      speed: 1,
      amplitude: 0.01
    });

    return group;
  }

  buildClownMouth(obstacle) {
    const group = new THREE.Group();
    const { mouthWidth = 1, mouthHeight = 0.6 } = obstacle;

    // Clown face
    const faceGeom = new THREE.CircleGeometry(1.5, 32);
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xffcc80, side: THREE.DoubleSide });
    const face = new THREE.Mesh(faceGeom, faceMat);
    face.position.y = 1.5;
    group.add(face);

    // Eyes
    const eyeGeom = new THREE.CircleGeometry(0.2, 16);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    leftEye.position.set(-0.5, 1.9, 0.05);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
    rightEye.position.set(0.5, 1.9, 0.05);
    group.add(rightEye);

    // Nose
    const noseGeom = new THREE.SphereGeometry(0.25, 16, 16);
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const nose = new THREE.Mesh(noseGeom, noseMat);
    nose.position.set(0, 1.5, 0.2);
    group.add(nose);

    // Mouth opening (where ball goes through)
    const mouthGeom = new THREE.BoxGeometry(mouthWidth, mouthHeight, 0.5);
    const mouthMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const mouth = new THREE.Mesh(mouthGeom, mouthMat);
    mouth.position.set(0, 0.8, 0);
    group.add(mouth);

    // Red lips around mouth
    const lipGeom = new THREE.TorusGeometry(mouthWidth / 2 + 0.1, 0.1, 8, 16, Math.PI);
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const upperLip = new THREE.Mesh(lipGeom, lipMat);
    upperLip.position.set(0, 1.1, 0.1);
    group.add(upperLip);

    const lowerLip = new THREE.Mesh(lipGeom, lipMat);
    lowerLip.rotation.z = Math.PI;
    lowerLip.position.set(0, 0.5, 0.1);
    group.add(lowerLip);

    // Hat
    const hatBaseGeom = new THREE.CylinderGeometry(0.8, 0.8, 0.1, 16);
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x9c27b0 });
    const hatBase = new THREE.Mesh(hatBaseGeom, hatMat);
    hatBase.position.y = 2.9;
    group.add(hatBase);

    const hatTopGeom = new THREE.CylinderGeometry(0.5, 0.6, 0.8, 16);
    const hatTop = new THREE.Mesh(hatTopGeom, hatMat);
    hatTop.position.y = 3.35;
    group.add(hatTop);

    return group;
  }

  buildCastle(obstacle) {
    const group = new THREE.Group();

    // Main wall with archway
    const wallGeom = new THREE.BoxGeometry(4, 2, 0.5);
    const wall = new THREE.Mesh(wallGeom, this.materials.brick);
    wall.position.y = 1;
    group.add(wall);

    // Towers
    const towerGeom = new THREE.CylinderGeometry(0.5, 0.5, 3, 8);
    const leftTower = new THREE.Mesh(towerGeom, this.materials.brick);
    leftTower.position.set(-2, 1.5, 0);
    group.add(leftTower);

    const rightTower = new THREE.Mesh(towerGeom, this.materials.brick);
    rightTower.position.set(2, 1.5, 0);
    group.add(rightTower);

    // Tower tops
    const topGeom = new THREE.ConeGeometry(0.6, 0.8, 8);
    const topMat = new THREE.MeshStandardMaterial({ color: 0x1565c0 });
    const leftTop = new THREE.Mesh(topGeom, topMat);
    leftTop.position.set(-2, 3.4, 0);
    group.add(leftTop);

    const rightTop = new THREE.Mesh(topGeom, topMat);
    rightTop.position.set(2, 3.4, 0);
    group.add(rightTop);

    // Archway opening
    const archGeom = new THREE.BoxGeometry(0.8, 0.6, 0.6);
    const archMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const arch = new THREE.Mesh(archGeom, archMat);
    arch.position.set(0, 0.3, 0);
    group.add(arch);

    // Battlements
    for (let i = -1.5; i <= 1.5; i += 0.5) {
      const battlementGeom = new THREE.BoxGeometry(0.3, 0.3, 0.5);
      const battlement = new THREE.Mesh(battlementGeom, this.materials.brick);
      battlement.position.set(i, 2.15, 0);
      group.add(battlement);
    }

    return group;
  }

  buildDinosaur(obstacle) {
    const group = new THREE.Group();
    const color = obstacle.color || 0x4caf50;
    const mat = new THREE.MeshStandardMaterial({ color });

    // Body
    const bodyGeom = new THREE.SphereGeometry(1.2, 16, 16);
    const body = new THREE.Mesh(bodyGeom, mat);
    body.position.y = 1.2;
    body.scale.set(1, 0.8, 1.5);
    group.add(body);

    // Head
    const headGeom = new THREE.SphereGeometry(0.5, 16, 16);
    const head = new THREE.Mesh(headGeom, mat);
    head.position.set(0, 2, 1.5);
    group.add(head);

    // Snout
    const snoutGeom = new THREE.BoxGeometry(0.4, 0.3, 0.5);
    const snout = new THREE.Mesh(snoutGeom, mat);
    snout.position.set(0, 1.9, 2);
    group.add(snout);

    // Neck
    const neckGeom = new THREE.CylinderGeometry(0.3, 0.4, 1, 8);
    const neck = new THREE.Mesh(neckGeom, mat);
    neck.position.set(0, 1.7, 1);
    neck.rotation.x = Math.PI / 4;
    group.add(neck);

    // Tail
    const tailGeom = new THREE.ConeGeometry(0.4, 2, 8);
    const tail = new THREE.Mesh(tailGeom, mat);
    tail.position.set(0, 1, -1.8);
    tail.rotation.x = -Math.PI / 3;
    group.add(tail);

    // Legs
    const legGeom = new THREE.CylinderGeometry(0.2, 0.25, 0.8, 8);
    const legPositions = [
      [-0.6, 0.4, 0.5],
      [0.6, 0.4, 0.5],
      [-0.6, 0.4, -0.5],
      [0.6, 0.4, -0.5]
    ];
    legPositions.forEach(pos => {
      const leg = new THREE.Mesh(legGeom, mat);
      leg.position.set(...pos);
      group.add(leg);
    });

    // Eyes
    const eyeGeom = new THREE.SphereGeometry(0.1, 8, 8);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    leftEye.position.set(-0.25, 2.15, 1.85);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
    rightEye.position.set(0.25, 2.15, 1.85);
    group.add(rightEye);

    // Pupils
    const pupilGeom = new THREE.SphereGeometry(0.05, 8, 8);
    const pupilMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const leftPupil = new THREE.Mesh(pupilGeom, pupilMat);
    leftPupil.position.set(-0.25, 2.15, 1.95);
    group.add(leftPupil);

    const rightPupil = new THREE.Mesh(pupilGeom, pupilMat);
    rightPupil.position.set(0.25, 2.15, 1.95);
    group.add(rightPupil);

    // Opening for ball (mouth or between legs)
    const openingGeom = new THREE.BoxGeometry(0.6, 0.5, 1);
    const openingMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const opening = new THREE.Mesh(openingGeom, openingMat);
    opening.position.set(0, 0.25, 0);
    group.add(opening);

    return group;
  }

  // New obstacle builders
  buildRockObstacle(size) {
    const geom = new THREE.DodecahedronGeometry(size, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x808080,
      roughness: 0.9
    });
    const rock = new THREE.Mesh(geom, mat);
    rock.position.y = size / 2;
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    return rock;
  }

  buildLog(size) {
    const group = new THREE.Group();
    const logGeom = new THREE.CylinderGeometry(size.y, size.y, size.x, 12);
    const logMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 });
    const log = new THREE.Mesh(logGeom, logMat);
    log.rotation.z = Math.PI / 2;
    log.position.y = size.y;
    group.add(log);
    return group;
  }

  buildSkull(obstacle) {
    const group = new THREE.Group();

    // Skull base
    const skullGeom = new THREE.SphereGeometry(1, 16, 16);
    const skull = new THREE.Mesh(skullGeom, this.materials.bone);
    skull.scale.set(1, 0.9, 1.1);
    skull.position.y = 1;
    group.add(skull);

    // Eye sockets
    const eyeGeom = new THREE.SphereGeometry(0.25, 12, 12);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

    const leftEye = new THREE.Mesh(eyeGeom, eyeMat);
    leftEye.position.set(-0.35, 1.1, 0.85);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeom, eyeMat);
    rightEye.position.set(0.35, 1.1, 0.85);
    group.add(rightEye);

    // Mouth opening
    if (obstacle.openMouth) {
      const mouthGeom = new THREE.BoxGeometry(0.6, 0.4, 0.5);
      const mouthMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const mouth = new THREE.Mesh(mouthGeom, mouthMat);
      mouth.position.set(0, 0.5, 0.8);
      group.add(mouth);
    }

    return group;
  }

  buildTentacle(obstacle) {
    const group = new THREE.Group();

    // Build curved tentacle
    const segments = 8;
    for (let i = 0; i < segments; i++) {
      const radius = 0.15 * (1 - i / segments * 0.7);
      const geom = new THREE.SphereGeometry(radius, 8, 8);
      const segment = new THREE.Mesh(geom, this.materials.tentacle);

      const angle = (i / segments) * Math.PI * 0.5;
      segment.position.y = i * 0.2;
      segment.position.z = Math.sin(angle) * 0.3;

      group.add(segment);
    }

    // Animate if specified
    if (obstacle.animated) {
      this.animatedObjects.push({
        object: group,
        type: 'wave',
        speed: 2,
        amplitude: 0.1
      });
    }

    return group;
  }

  buildWhirlpool(obstacle) {
    const group = new THREE.Group();
    const { radius = 1 } = obstacle;

    // Spinning water effect
    const rings = 5;
    for (let i = 0; i < rings; i++) {
      const ringRadius = radius * (1 - i / rings);
      const ringGeom = new THREE.RingGeometry(ringRadius * 0.8, ringRadius, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x0066aa,
        transparent: true,
        opacity: 0.7 - i * 0.1,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -i * 0.02;
      group.add(ring);
    }

    this.animatedObjects.push({
      object: group,
      type: 'rotate',
      axis: 'y',
      speed: 2
    });

    return group;
  }

  buildMast(radius) {
    const group = new THREE.Group();

    const mastGeom = new THREE.CylinderGeometry(radius, radius * 1.2, 3, 12);
    const mast = new THREE.Mesh(mastGeom, this.materials.wood);
    mast.position.y = 1.5;
    group.add(mast);

    // Crow's nest
    const nestGeom = new THREE.CylinderGeometry(0.4, 0.3, 0.2, 12);
    const nest = new THREE.Mesh(nestGeom, this.materials.wood);
    nest.position.y = 2.5;
    group.add(nest);

    return group;
  }

  buildCannon(obstacle) {
    const group = new THREE.Group();

    // Cannon base
    const baseGeom = new THREE.BoxGeometry(0.5, 0.2, 0.5);
    const base = new THREE.Mesh(baseGeom, this.materials.wood);
    base.position.y = 0.1;
    group.add(base);

    // Cannon barrel
    const barrelGeom = new THREE.CylinderGeometry(0.12, 0.15, 0.8, 12);
    const barrel = new THREE.Mesh(barrelGeom, this.materials.metal);
    barrel.rotation.x = Math.PI / 4;
    barrel.position.y = 0.3;
    barrel.position.z = 0.3;
    group.add(barrel);

    return group;
  }

  buildDragon(obstacle) {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x8b0000, roughness: 0.6 });

    // Body
    const bodyGeom = new THREE.SphereGeometry(0.8, 16, 16);
    const body = new THREE.Mesh(bodyGeom, mat);
    body.scale.set(1.2, 0.8, 1.5);
    body.position.y = 0.8;
    group.add(body);

    // Head
    const headGeom = new THREE.SphereGeometry(0.4, 12, 12);
    const head = new THREE.Mesh(headGeom, mat);
    head.position.set(0, 1.3, 1);
    group.add(head);

    // Snout
    const snoutGeom = new THREE.ConeGeometry(0.2, 0.5, 8);
    const snout = new THREE.Mesh(snoutGeom, mat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 1.2, 1.5);
    group.add(snout);

    // Wings
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x660000, side: THREE.DoubleSide });
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(1.5, 0.5);
    wingShape.lineTo(1, 1);
    wingShape.lineTo(0, 0.5);
    wingShape.closePath();

    const wingGeom = new THREE.ShapeGeometry(wingShape);

    const leftWing = new THREE.Mesh(wingGeom, wingMat);
    leftWing.position.set(-0.5, 1, 0);
    leftWing.rotation.y = Math.PI / 2;
    group.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeom, wingMat);
    rightWing.position.set(0.5, 1, 0);
    rightWing.rotation.y = -Math.PI / 2;
    rightWing.scale.x = -1;
    group.add(rightWing);

    // Fire breath animation
    if (obstacle.breathing) {
      const fireGeom = new THREE.ConeGeometry(0.1, 0.8, 8);
      const fireMat = new THREE.MeshBasicMaterial({
        color: 0xff4400,
        transparent: true,
        opacity: 0.8
      });
      const fire = new THREE.Mesh(fireGeom, fireMat);
      fire.rotation.x = Math.PI / 2;
      fire.position.set(0, 1.1, 1.9);
      group.add(fire);

      this.animatedObjects.push({
        object: fire,
        type: 'wave',
        speed: 10,
        amplitude: 0.05
      });
    }

    return group;
  }

  buildFountain() {
    const group = new THREE.Group();

    // Base
    const baseGeom = new THREE.CylinderGeometry(0.6, 0.7, 0.3, 16);
    const base = new THREE.Mesh(baseGeom, this.materials.metal);
    base.position.y = 0.15;
    group.add(base);

    // Bowl
    const bowlGeom = new THREE.CylinderGeometry(0.5, 0.4, 0.2, 16);
    const bowl = new THREE.Mesh(bowlGeom, this.materials.metal);
    bowl.position.y = 0.4;
    group.add(bowl);

    // Water spout
    const spoutGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8);
    const spoutMat = new THREE.MeshBasicMaterial({ color: 0x44aaff, transparent: true, opacity: 0.6 });
    const spout = new THREE.Mesh(spoutGeom, spoutMat);
    spout.position.y = 0.8;
    group.add(spout);

    return group;
  }

  buildKnight(obstacle) {
    const group = new THREE.Group();
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8, roughness: 0.3 });

    // Body/Torso
    const torsoGeom = new THREE.BoxGeometry(0.4, 0.5, 0.25);
    const torso = new THREE.Mesh(torsoGeom, armorMat);
    torso.position.y = 1;
    group.add(torso);

    // Head/Helmet
    const helmetGeom = new THREE.SphereGeometry(0.18, 12, 12);
    const helmet = new THREE.Mesh(helmetGeom, armorMat);
    helmet.position.y = 1.4;
    group.add(helmet);

    // Shield
    const shieldGeom = new THREE.BoxGeometry(0.05, 0.4, 0.3);
    const shieldMat = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
    const shield = new THREE.Mesh(shieldGeom, shieldMat);
    shield.position.set(-0.3, 1, 0);
    group.add(shield);

    // Legs
    const legGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.5, 8);
    const leftLeg = new THREE.Mesh(legGeom, armorMat);
    leftLeg.position.set(-0.1, 0.5, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeom, armorMat);
    rightLeg.position.set(0.1, 0.5, 0);
    group.add(rightLeg);

    return group;
  }

  buildMoat(size) {
    const geom = new THREE.BoxGeometry(size.x, 0.1, size.z);
    const mesh = new THREE.Mesh(geom, this.materials.water);
    mesh.position.y = -0.05;
    return mesh;
  }

  buildDrawbridge(size) {
    const geom = new THREE.BoxGeometry(size.x, size.y, size.z);
    const mesh = new THREE.Mesh(geom, this.materials.wood);
    mesh.position.y = size.y / 2;
    return mesh;
  }

  buildLavaStream(size) {
    const group = new THREE.Group();

    const lavaGeom = new THREE.PlaneGeometry(size.x, size.z, 8, 8);
    const lava = new THREE.Mesh(lavaGeom, this.materials.lava);
    lava.rotation.x = -Math.PI / 2;
    lava.position.y = -0.02;
    group.add(lava);

    // Animate lava
    this.animatedObjects.push({
      object: lava,
      type: 'wave',
      speed: 1.5,
      amplitude: 0.02
    });

    return group;
  }

  buildFireGeyser(obstacle) {
    const group = new THREE.Group();

    // Vent hole
    const ventGeom = new THREE.CylinderGeometry(0.15, 0.2, 0.1, 12);
    const ventMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const vent = new THREE.Mesh(ventGeom, ventMat);
    vent.position.y = 0.05;
    group.add(vent);

    // Fire column (animated)
    const fireGeom = new THREE.ConeGeometry(0.1, 0.8, 8);
    const fireMat = new THREE.MeshBasicMaterial({
      color: 0xff4400,
      transparent: true,
      opacity: 0.7
    });
    const fire = new THREE.Mesh(fireGeom, fireMat);
    fire.position.y = 0.5;
    group.add(fire);

    this.animatedObjects.push({
      object: fire,
      type: 'wave',
      speed: 15,
      amplitude: 0.2
    });

    return group;
  }

  buildObsidianRock(size) {
    const geom = new THREE.DodecahedronGeometry(size, 0);
    const mesh = new THREE.Mesh(geom, this.materials.obsidian);
    mesh.position.y = size / 2;
    mesh.rotation.set(Math.random(), Math.random(), Math.random());
    return mesh;
  }

  buildFirePillar(obstacle) {
    const group = new THREE.Group();
    const { height = 0.8 } = obstacle;

    // Stone pillar
    const pillarGeom = new THREE.CylinderGeometry(0.15, 0.18, height, 8);
    const pillar = new THREE.Mesh(pillarGeom, this.materials.obsidian);
    pillar.position.y = height / 2;
    group.add(pillar);

    // Flame on top
    const flameGeom = new THREE.ConeGeometry(0.12, 0.3, 8);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.8
    });
    const flame = new THREE.Mesh(flameGeom, flameMat);
    flame.position.y = height + 0.15;
    group.add(flame);

    if (obstacle.pulsing) {
      this.animatedObjects.push({
        object: flame,
        type: 'wave',
        speed: 8,
        amplitude: 0.05
      });
    }

    return group;
  }

  buildLavaPool(radius) {
    const group = new THREE.Group();

    const poolGeom = new THREE.CircleGeometry(radius, 24);
    const pool = new THREE.Mesh(poolGeom, this.materials.lava);
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.01;
    group.add(pool);

    // Bubbles
    for (let i = 0; i < 5; i++) {
      const bubbleGeom = new THREE.SphereGeometry(0.05, 8, 8);
      const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xff8800 });
      const bubble = new THREE.Mesh(bubbleGeom, bubbleMat);
      bubble.position.set(
        (Math.random() - 0.5) * radius,
        0.05,
        (Math.random() - 0.5) * radius
      );
      group.add(bubble);

      this.animatedObjects.push({
        object: bubble,
        type: 'wave',
        speed: 3 + Math.random() * 2,
        amplitude: 0.03
      });
    }

    return group;
  }

  buildCrater(obstacle) {
    const group = new THREE.Group();
    const { radius = 0.8, depth = 0.2 } = obstacle;

    // Crater rim
    const rimGeom = new THREE.TorusGeometry(radius, 0.08, 8, 24);
    const rim = new THREE.Mesh(rimGeom, this.materials.moon);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.02;
    group.add(rim);

    // Crater floor (darker)
    const floorGeom = new THREE.CircleGeometry(radius * 0.9, 24);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
    const floor = new THREE.Mesh(floorGeom, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -depth;
    group.add(floor);

    return group;
  }

  buildMoonRock(size) {
    const geom = new THREE.DodecahedronGeometry(size, 1);
    const mesh = new THREE.Mesh(geom, this.materials.moon);
    mesh.position.y = size / 2;
    mesh.rotation.set(Math.random(), Math.random(), Math.random());
    return mesh;
  }

  buildAsteroid(obstacle) {
    const { size = 0.6 } = obstacle;
    const group = new THREE.Group();

    const asteroidGeom = new THREE.DodecahedronGeometry(size, 1);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: 0x6b5b4f,
      roughness: 0.9
    });
    const asteroid = new THREE.Mesh(asteroidGeom, asteroidMat);
    asteroid.position.y = size;
    group.add(asteroid);

    if (obstacle.rotating) {
      this.animatedObjects.push({
        object: asteroid,
        type: 'rotate',
        axis: 'y',
        speed: 0.5
      });
    }

    return group;
  }

  buildBlackHole(obstacle) {
    const group = new THREE.Group();
    const { radius = 0.5 } = obstacle;

    // Black center
    const coreGeom = new THREE.CircleGeometry(radius * 0.5, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const core = new THREE.Mesh(coreGeom, coreMat);
    core.rotation.x = -Math.PI / 2;
    core.position.y = 0.01;
    group.add(core);

    // Accretion disk
    const diskGeom = new THREE.RingGeometry(radius * 0.5, radius, 32);
    const diskMat = new THREE.MeshBasicMaterial({
      color: 0x9900ff,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
    const disk = new THREE.Mesh(diskGeom, diskMat);
    disk.rotation.x = -Math.PI / 2;
    disk.position.y = 0.02;
    group.add(disk);

    this.animatedObjects.push({
      object: disk,
      type: 'rotate',
      axis: 'y',
      speed: 3
    });

    return group;
  }

  buildLaunchPad(obstacle) {
    const group = new THREE.Group();

    // Platform
    const platformGeom = new THREE.CylinderGeometry(0.4, 0.4, 0.1, 16);
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      emissive: 0x00aa00,
      emissiveIntensity: 0.3
    });
    const platform = new THREE.Mesh(platformGeom, platformMat);
    platform.position.y = 0.05;
    group.add(platform);

    // Arrow indicator
    const arrowGeom = new THREE.ConeGeometry(0.1, 0.2, 8);
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    const arrow = new THREE.Mesh(arrowGeom, arrowMat);
    arrow.position.y = 0.2;
    arrow.rotation.x = -Math.PI / 2;
    group.add(arrow);

    return group;
  }

  buildAlienPlant(obstacle) {
    const group = new THREE.Group();

    // Central stalk
    const stalkGeom = new THREE.CylinderGeometry(0.08, 0.12, 0.6, 8);
    const stalk = new THREE.Mesh(stalkGeom, this.materials.alien);
    stalk.position.y = 0.3;
    group.add(stalk);

    // Bulb top
    const bulbGeom = new THREE.SphereGeometry(0.15, 12, 12);
    const bulb = new THREE.Mesh(bulbGeom, this.materials.alien);
    bulb.position.y = 0.7;
    group.add(bulb);

    // Tentacle leaves
    if (obstacle.tentacles) {
      for (let i = 0; i < 4; i++) {
        const tentGeom = new THREE.CylinderGeometry(0.02, 0.04, 0.3, 6);
        const tent = new THREE.Mesh(tentGeom, this.materials.alien);
        const angle = (i / 4) * Math.PI * 2;
        tent.position.set(Math.cos(angle) * 0.15, 0.4, Math.sin(angle) * 0.15);
        tent.rotation.z = Math.PI / 4;
        tent.rotation.y = angle;
        group.add(tent);
      }
    }

    return group;
  }

  buildGeyser(obstacle) {
    const group = new THREE.Group();

    // Vent
    const ventGeom = new THREE.CylinderGeometry(0.1, 0.15, 0.08, 12);
    const vent = new THREE.Mesh(ventGeom, this.materials.moon);
    vent.position.y = 0.04;
    group.add(vent);

    // Water spray
    const sprayGeom = new THREE.ConeGeometry(0.08, 0.6, 8);
    const sprayMat = new THREE.MeshBasicMaterial({
      color: 0x88ccff,
      transparent: true,
      opacity: 0.6
    });
    const spray = new THREE.Mesh(sprayGeom, sprayMat);
    spray.position.y = 0.35;
    group.add(spray);

    this.animatedObjects.push({
      object: spray,
      type: 'wave',
      speed: 5,
      amplitude: 0.15
    });

    return group;
  }

  buildPortal(obstacle) {
    const group = new THREE.Group();

    // Portal ring
    const ringGeom = new THREE.TorusGeometry(0.4, 0.08, 8, 24);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x9900ff,
      emissive: 0x6600aa,
      emissiveIntensity: 0.5
    });
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.5;
    group.add(ring);

    // Portal interior
    const interiorGeom = new THREE.CircleGeometry(0.35, 24);
    const interiorMat = new THREE.MeshBasicMaterial({
      color: 0x220044,
      transparent: true,
      opacity: 0.8
    });
    const interior = new THREE.Mesh(interiorGeom, interiorMat);
    interior.rotation.x = Math.PI / 2;
    interior.position.y = 0.5;
    group.add(interior);

    this.animatedObjects.push({
      object: ring,
      type: 'rotate',
      axis: 'y',
      speed: 1
    });

    return group;
  }

  buildForcefield(obstacle) {
    const group = new THREE.Group();
    const { width = 2 } = obstacle;

    const fieldGeom = new THREE.PlaneGeometry(width, 0.8);
    const fieldMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
    const field = new THREE.Mesh(fieldGeom, fieldMat);
    field.position.y = 0.4;
    group.add(field);

    if (obstacle.flickering) {
      this.animatedObjects.push({
        object: field,
        type: 'wave',
        speed: 20,
        amplitude: 0.02
      });
    }

    return group;
  }

  buildDecoration(decoration) {
    const { type, position, scale = 1 } = decoration;
    let mesh;

    switch (type) {
      case 'tree':
        mesh = this.buildTree();
        break;
      case 'flower':
        mesh = this.buildFlower(decoration.color);
        break;
      case 'rock':
        mesh = this.buildRock();
        break;
      case 'mushroom':
        mesh = this.buildMushroom();
        break;
      case 'bush':
        mesh = this.buildBush();
        break;
      case 'tulip':
        mesh = this.buildTulip(decoration.color);
        break;
      case 'palm':
      case 'palmTree':
        mesh = this.buildPalmTree();
        break;
      case 'fern':
        mesh = this.buildFern();
        break;
      case 'volcano':
        mesh = this.buildVolcano(decoration.active, decoration.scale || 1);
        break;
      case 'fence':
        mesh = this.buildFence(decoration.length || 2);
        break;
      case 'bench':
        mesh = this.buildBench();
        break;
      case 'lamppost':
        mesh = this.buildLamppost();
        break;
      case 'balloon':
        mesh = this.buildBalloon(decoration.color);
        break;
      case 'tent':
        mesh = this.buildTent();
        break;
      case 'torch':
        mesh = this.buildTorch();
        break;
      case 'banner':
        mesh = this.buildBanner(decoration.color);
        break;
      case 'tower':
        mesh = this.buildTower();
        break;
      case 'treasure':
        mesh = this.buildTreasure();
        break;
      case 'anchor':
        mesh = this.buildAnchor();
        break;
      case 'barrel':
        mesh = this.buildBarrel();
        break;
      case 'bones':
        mesh = this.buildBones();
        break;
      case 'shipwreck':
        mesh = this.buildShipwreck();
        break;
      case 'astronaut':
        mesh = this.buildAstronaut();
        break;
      case 'spaceship':
        mesh = this.buildSpaceship();
        break;
      case 'satellite':
        mesh = this.buildSatellite();
        break;
      case 'alienCrystal':
        mesh = this.buildAlienCrystal(decoration.color);
        break;
      case 'ufo':
        mesh = this.buildUfo(decoration.hovering);
        break;
      default:
        return;
    }

    if (mesh) {
      mesh.position.set(position.x, position.y || 0, position.z);
      mesh.scale.setScalar(scale);
      mesh.castShadow = true;
      this.courseGroup.add(mesh);
    }
  }

  buildTree() {
    const group = new THREE.Group();

    // Trunk
    const trunkGeom = new THREE.CylinderGeometry(0.1, 0.15, 1, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const trunk = new THREE.Mesh(trunkGeom, trunkMat);
    trunk.position.y = 0.5;
    group.add(trunk);

    // Foliage layers
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
    const layers = [
      { y: 1.2, radius: 0.6, height: 0.8 },
      { y: 1.7, radius: 0.45, height: 0.6 },
      { y: 2.1, radius: 0.3, height: 0.5 }
    ];

    layers.forEach(layer => {
      const foliageGeom = new THREE.ConeGeometry(layer.radius, layer.height, 8);
      const foliage = new THREE.Mesh(foliageGeom, foliageMat);
      foliage.position.y = layer.y;
      group.add(foliage);
    });

    return group;
  }

  buildFlower(color = 0xff69b4) {
    const group = new THREE.Group();

    // Stem
    const stemGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.position.y = 0.15;
    group.add(stem);

    // Petals
    const petalMat = new THREE.MeshStandardMaterial({ color });
    for (let i = 0; i < 5; i++) {
      const petalGeom = new THREE.SphereGeometry(0.06, 8, 8);
      const petal = new THREE.Mesh(petalGeom, petalMat);
      const angle = (i / 5) * Math.PI * 2;
      petal.position.set(
        Math.cos(angle) * 0.08,
        0.32,
        Math.sin(angle) * 0.08
      );
      petal.scale.set(1, 0.5, 1);
      group.add(petal);
    }

    // Center
    const centerGeom = new THREE.SphereGeometry(0.04, 8, 8);
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xffeb3b });
    const center = new THREE.Mesh(centerGeom, centerMat);
    center.position.y = 0.32;
    group.add(center);

    return group;
  }

  buildRock() {
    const geom = new THREE.DodecahedronGeometry(0.3, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x808080,
      roughness: 0.9
    });
    const rock = new THREE.Mesh(geom, mat);
    rock.position.y = 0.15;
    rock.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI
    );
    return rock;
  }

  buildMushroom() {
    const group = new THREE.Group();

    // Stem
    const stemGeom = new THREE.CylinderGeometry(0.05, 0.07, 0.15, 8);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0xfff8e1 });
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.position.y = 0.075;
    group.add(stem);

    // Cap
    const capGeom = new THREE.SphereGeometry(0.12, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const cap = new THREE.Mesh(capGeom, capMat);
    cap.position.y = 0.15;
    group.add(cap);

    // Spots
    const spotMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    for (let i = 0; i < 5; i++) {
      const spotGeom = new THREE.CircleGeometry(0.02, 8);
      const spot = new THREE.Mesh(spotGeom, spotMat);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI / 3;
      spot.position.set(
        Math.sin(phi) * Math.cos(theta) * 0.12,
        0.15 + Math.cos(phi) * 0.12,
        Math.sin(phi) * Math.sin(theta) * 0.12
      );
      spot.lookAt(0, 0.15, 0);
      group.add(spot);
    }

    return group;
  }

  buildBush() {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x2e7d32 });

    // Multiple spheres for bush shape
    const spheres = [
      { x: 0, y: 0.2, z: 0, r: 0.25 },
      { x: 0.15, y: 0.15, z: 0.1, r: 0.2 },
      { x: -0.15, y: 0.15, z: -0.1, r: 0.2 },
      { x: 0, y: 0.3, z: 0, r: 0.18 }
    ];

    spheres.forEach(s => {
      const geom = new THREE.SphereGeometry(s.r, 8, 8);
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(s.x, s.y, s.z);
      group.add(mesh);
    });

    return group;
  }

  // New decoration builders
  buildTulip(color = 0xff0000) {
    const group = new THREE.Group();

    // Stem
    const stemGeom = new THREE.CylinderGeometry(0.015, 0.02, 0.4, 6);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x228b22 });
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.position.y = 0.2;
    group.add(stem);

    // Flower petals
    const petalMat = new THREE.MeshStandardMaterial({ color });
    for (let i = 0; i < 6; i++) {
      const petalGeom = new THREE.SphereGeometry(0.06, 8, 8);
      const petal = new THREE.Mesh(petalGeom, petalMat);
      const angle = (i / 6) * Math.PI * 2;
      petal.position.set(
        Math.cos(angle) * 0.05,
        0.42,
        Math.sin(angle) * 0.05
      );
      petal.scale.set(0.8, 1.2, 0.8);
      group.add(petal);
    }

    return group;
  }

  buildPalmTree() {
    const group = new THREE.Group();

    // Trunk
    const trunkGeom = new THREE.CylinderGeometry(0.08, 0.12, 1.5, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const trunk = new THREE.Mesh(trunkGeom, trunkMat);
    trunk.position.y = 0.75;
    group.add(trunk);

    // Fronds
    const frondMat = new THREE.MeshStandardMaterial({ color: 0x228b22, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const frondShape = new THREE.Shape();
      frondShape.moveTo(0, 0);
      frondShape.quadraticCurveTo(0.3, 0.1, 0.8, -0.2);
      frondShape.lineTo(0.75, -0.15);
      frondShape.quadraticCurveTo(0.25, 0.05, 0, 0);

      const frondGeom = new THREE.ShapeGeometry(frondShape);
      const frond = new THREE.Mesh(frondGeom, frondMat);

      const angle = (i / 7) * Math.PI * 2;
      frond.position.y = 1.5;
      frond.rotation.y = angle;
      frond.rotation.x = Math.PI / 6;
      group.add(frond);
    }

    return group;
  }

  buildFern() {
    const group = new THREE.Group();
    const fernMat = new THREE.MeshStandardMaterial({ color: 0x2d5a27 });

    for (let i = 0; i < 5; i++) {
      const frondGeom = new THREE.PlaneGeometry(0.15, 0.4);
      const frond = new THREE.Mesh(frondGeom, fernMat);
      const angle = (i / 5) * Math.PI * 2;
      frond.position.set(Math.cos(angle) * 0.1, 0.2, Math.sin(angle) * 0.1);
      frond.rotation.y = angle;
      frond.rotation.x = -Math.PI / 6;
      group.add(frond);
    }

    return group;
  }

  buildVolcano(active = false, scale = 1) {
    const group = new THREE.Group();

    // Mountain
    const volcanoGeom = new THREE.ConeGeometry(1.5 * scale, 2 * scale, 12);
    const volcanoMat = new THREE.MeshStandardMaterial({ color: 0x4a4a4a });
    const volcano = new THREE.Mesh(volcanoGeom, volcanoMat);
    volcano.position.y = scale;
    group.add(volcano);

    // Crater
    const craterGeom = new THREE.CylinderGeometry(0.4 * scale, 0.5 * scale, 0.3 * scale, 12);
    const craterMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const crater = new THREE.Mesh(craterGeom, craterMat);
    crater.position.y = 1.9 * scale;
    group.add(crater);

    if (active) {
      // Lava glow
      const lavaGeom = new THREE.CircleGeometry(0.35 * scale, 12);
      const lava = new THREE.Mesh(lavaGeom, this.materials.lava);
      lava.rotation.x = -Math.PI / 2;
      lava.position.y = 1.95 * scale;
      group.add(lava);

      this.animatedObjects.push({
        object: lava,
        type: 'wave',
        speed: 2,
        amplitude: 0.02
      });
    }

    return group;
  }

  buildFence(length) {
    const group = new THREE.Group();
    const postCount = Math.ceil(length / 0.5);

    for (let i = 0; i < postCount; i++) {
      const postGeom = new THREE.BoxGeometry(0.05, 0.3, 0.05);
      const post = new THREE.Mesh(postGeom, this.materials.wood);
      post.position.set(0, 0.15, i * 0.5 - length / 2);
      group.add(post);
    }

    // Rails
    const railGeom = new THREE.BoxGeometry(0.03, 0.03, length);
    const topRail = new THREE.Mesh(railGeom, this.materials.wood);
    topRail.position.y = 0.25;
    group.add(topRail);

    const bottomRail = new THREE.Mesh(railGeom, this.materials.wood);
    bottomRail.position.y = 0.1;
    group.add(bottomRail);

    return group;
  }

  buildBench() {
    const group = new THREE.Group();

    // Seat
    const seatGeom = new THREE.BoxGeometry(0.8, 0.05, 0.3);
    const seat = new THREE.Mesh(seatGeom, this.materials.wood);
    seat.position.y = 0.35;
    group.add(seat);

    // Legs
    const legGeom = new THREE.BoxGeometry(0.05, 0.35, 0.05);
    [[-0.35, -0.1], [-0.35, 0.1], [0.35, -0.1], [0.35, 0.1]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeom, this.materials.wood);
      leg.position.set(x, 0.175, z);
      group.add(leg);
    });

    return group;
  }

  buildLamppost() {
    const group = new THREE.Group();

    // Post
    const postGeom = new THREE.CylinderGeometry(0.03, 0.04, 1.5, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const post = new THREE.Mesh(postGeom, postMat);
    post.position.y = 0.75;
    group.add(post);

    // Lamp
    const lampGeom = new THREE.SphereGeometry(0.1, 12, 12);
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xffffcc,
      emissive: 0xffff88,
      emissiveIntensity: 0.5
    });
    const lamp = new THREE.Mesh(lampGeom, lampMat);
    lamp.position.y = 1.5;
    group.add(lamp);

    return group;
  }

  buildBalloon(color = 0xff0000) {
    const group = new THREE.Group();

    // Balloon
    const balloonGeom = new THREE.SphereGeometry(0.15, 12, 12);
    const balloonMat = new THREE.MeshStandardMaterial({ color });
    const balloon = new THREE.Mesh(balloonGeom, balloonMat);
    balloon.scale.set(1, 1.2, 1);
    balloon.position.y = 1;
    group.add(balloon);

    // String
    const stringGeom = new THREE.CylinderGeometry(0.005, 0.005, 0.8, 4);
    const stringMat = new THREE.MeshBasicMaterial({ color: 0x888888 });
    const string = new THREE.Mesh(stringGeom, stringMat);
    string.position.y = 0.5;
    group.add(string);

    this.animatedObjects.push({
      object: balloon,
      type: 'wave',
      speed: 2,
      amplitude: 0.02
    });

    return group;
  }

  buildTent() {
    const group = new THREE.Group();

    // Tent body (cone)
    const tentGeom = new THREE.ConeGeometry(1, 1.5, 8);
    const tentMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const tent = new THREE.Mesh(tentGeom, tentMat);
    tent.position.y = 0.75;
    group.add(tent);

    // Stripes
    const stripGeom = new THREE.ConeGeometry(1.01, 1.5, 8);
    const stripMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.5
    });
    const strip = new THREE.Mesh(stripGeom, stripMat);
    strip.position.y = 0.75;
    strip.rotation.y = Math.PI / 8;
    group.add(strip);

    // Flag on top
    const flagGeom = new THREE.PlaneGeometry(0.2, 0.15);
    const flagMat = new THREE.MeshStandardMaterial({ color: 0xffff00, side: THREE.DoubleSide });
    const flag = new THREE.Mesh(flagGeom, flagMat);
    flag.position.y = 1.6;
    flag.position.x = 0.1;
    group.add(flag);

    return group;
  }

  buildTorch() {
    const group = new THREE.Group();

    // Handle
    const handleGeom = new THREE.CylinderGeometry(0.03, 0.04, 0.5, 8);
    const handle = new THREE.Mesh(handleGeom, this.materials.wood);
    handle.position.y = 0.25;
    group.add(handle);

    // Flame
    const flameGeom = new THREE.ConeGeometry(0.08, 0.2, 8);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.8
    });
    const flame = new THREE.Mesh(flameGeom, flameMat);
    flame.position.y = 0.6;
    group.add(flame);

    this.animatedObjects.push({
      object: flame,
      type: 'wave',
      speed: 10,
      amplitude: 0.02
    });

    return group;
  }

  buildBanner(color = 0xff0000) {
    const group = new THREE.Group();

    // Pole
    const poleGeom = new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const pole = new THREE.Mesh(poleGeom, poleMat);
    pole.position.y = 0.75;
    group.add(pole);

    // Banner cloth
    const bannerGeom = new THREE.PlaneGeometry(0.4, 0.6);
    const bannerMat = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide });
    const banner = new THREE.Mesh(bannerGeom, bannerMat);
    banner.position.set(0.2, 1.2, 0);
    group.add(banner);

    this.animatedObjects.push({
      object: banner,
      type: 'wave',
      speed: 3,
      amplitude: 0.02
    });

    return group;
  }

  buildTower() {
    const group = new THREE.Group();

    // Tower body
    const towerGeom = new THREE.CylinderGeometry(0.4, 0.5, 2, 8);
    const tower = new THREE.Mesh(towerGeom, this.materials.brick);
    tower.position.y = 1;
    group.add(tower);

    // Roof
    const roofGeom = new THREE.ConeGeometry(0.5, 0.6, 8);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1565c0 });
    const roof = new THREE.Mesh(roofGeom, roofMat);
    roof.position.y = 2.3;
    group.add(roof);

    return group;
  }

  buildTreasure() {
    const group = new THREE.Group();

    // Chest
    const chestGeom = new THREE.BoxGeometry(0.4, 0.25, 0.25);
    const chestMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const chest = new THREE.Mesh(chestGeom, chestMat);
    chest.position.y = 0.125;
    group.add(chest);

    // Gold coins on top
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.8,
      roughness: 0.2
    });
    for (let i = 0; i < 5; i++) {
      const coinGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12);
      const coin = new THREE.Mesh(coinGeom, coinMat);
      coin.position.set(
        (Math.random() - 0.5) * 0.2,
        0.28 + i * 0.02,
        (Math.random() - 0.5) * 0.1
      );
      coin.rotation.x = Math.PI / 2;
      group.add(coin);
    }

    return group;
  }

  buildAnchor() {
    const group = new THREE.Group();
    const anchorMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7 });

    // Shaft
    const shaftGeom = new THREE.CylinderGeometry(0.03, 0.03, 0.8, 8);
    const shaft = new THREE.Mesh(shaftGeom, anchorMat);
    shaft.position.y = 0.4;
    group.add(shaft);

    // Cross bar
    const crossGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8);
    const cross = new THREE.Mesh(crossGeom, anchorMat);
    cross.position.y = 0.7;
    cross.rotation.z = Math.PI / 2;
    group.add(cross);

    // Ring
    const ringGeom = new THREE.TorusGeometry(0.08, 0.02, 8, 16);
    const ring = new THREE.Mesh(ringGeom, anchorMat);
    ring.position.y = 0.85;
    group.add(ring);

    return group;
  }

  buildBarrel() {
    const group = new THREE.Group();

    const barrelGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.3, 12);
    const barrel = new THREE.Mesh(barrelGeom, this.materials.wood);
    barrel.position.y = 0.15;
    group.add(barrel);

    // Metal bands
    const bandMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
    const bandGeom = new THREE.TorusGeometry(0.15, 0.01, 8, 16);

    const topBand = new THREE.Mesh(bandGeom, bandMat);
    topBand.position.y = 0.25;
    topBand.rotation.x = Math.PI / 2;
    group.add(topBand);

    const bottomBand = new THREE.Mesh(bandGeom, bandMat);
    bottomBand.position.y = 0.05;
    bottomBand.rotation.x = Math.PI / 2;
    group.add(bottomBand);

    return group;
  }

  buildBones() {
    const group = new THREE.Group();

    for (let i = 0; i < 4; i++) {
      const boneGeom = new THREE.CapsuleGeometry(0.02, 0.15, 4, 8);
      const bone = new THREE.Mesh(boneGeom, this.materials.bone);
      bone.position.set(
        (Math.random() - 0.5) * 0.3,
        0.02,
        (Math.random() - 0.5) * 0.3
      );
      bone.rotation.z = Math.random() * Math.PI;
      group.add(bone);
    }

    return group;
  }

  buildShipwreck() {
    const group = new THREE.Group();

    // Hull remnant
    const hullGeom = new THREE.BoxGeometry(0.8, 0.4, 1.5);
    const hull = new THREE.Mesh(hullGeom, this.materials.wood);
    hull.position.y = 0.2;
    hull.rotation.z = 0.3;
    group.add(hull);

    // Broken mast
    const mastGeom = new THREE.CylinderGeometry(0.05, 0.07, 0.8, 8);
    const mast = new THREE.Mesh(mastGeom, this.materials.wood);
    mast.position.set(0, 0.6, 0);
    mast.rotation.z = 0.5;
    group.add(mast);

    return group;
  }

  buildAstronaut() {
    const group = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0xffffff });

    // Body
    const bodyGeom = new THREE.CapsuleGeometry(0.12, 0.3, 8, 16);
    const body = new THREE.Mesh(bodyGeom, suitMat);
    body.position.y = 0.4;
    group.add(body);

    // Helmet
    const helmetGeom = new THREE.SphereGeometry(0.12, 16, 16);
    const helmet = new THREE.Mesh(helmetGeom, suitMat);
    helmet.position.y = 0.65;
    group.add(helmet);

    // Visor
    const visorGeom = new THREE.SphereGeometry(0.08, 12, 12, 0, Math.PI, 0, Math.PI);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      metalness: 0.8,
      roughness: 0.1
    });
    const visor = new THREE.Mesh(visorGeom, visorMat);
    visor.position.set(0, 0.65, 0.06);
    visor.rotation.x = -Math.PI / 2;
    group.add(visor);

    return group;
  }

  buildSpaceship() {
    const group = new THREE.Group();

    // Fuselage
    const bodyGeom = new THREE.CylinderGeometry(0.2, 0.3, 1, 8);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.7 });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.y = 0.5;
    group.add(body);

    // Nose cone
    const noseGeom = new THREE.ConeGeometry(0.2, 0.4, 8);
    const nose = new THREE.Mesh(noseGeom, bodyMat);
    nose.position.y = 1.2;
    group.add(nose);

    // Fins
    const finMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    for (let i = 0; i < 3; i++) {
      const finGeom = new THREE.BoxGeometry(0.02, 0.3, 0.2);
      const fin = new THREE.Mesh(finGeom, finMat);
      const angle = (i / 3) * Math.PI * 2;
      fin.position.set(Math.cos(angle) * 0.25, 0.2, Math.sin(angle) * 0.25);
      fin.rotation.y = angle;
      group.add(fin);
    }

    return group;
  }

  buildSatellite() {
    const group = new THREE.Group();

    // Body
    const bodyGeom = new THREE.BoxGeometry(0.2, 0.2, 0.3);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.6 });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.y = 0.5;
    group.add(body);

    // Solar panels
    const panelMat = new THREE.MeshStandardMaterial({ color: 0x000066 });
    const panelGeom = new THREE.BoxGeometry(0.5, 0.02, 0.2);

    const leftPanel = new THREE.Mesh(panelGeom, panelMat);
    leftPanel.position.set(-0.35, 0.5, 0);
    group.add(leftPanel);

    const rightPanel = new THREE.Mesh(panelGeom, panelMat);
    rightPanel.position.set(0.35, 0.5, 0);
    group.add(rightPanel);

    // Antenna
    const antennaGeom = new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6);
    const antennaMat = new THREE.MeshStandardMaterial({ color: 0x888888 });
    const antenna = new THREE.Mesh(antennaGeom, antennaMat);
    antenna.position.y = 0.75;
    group.add(antenna);

    return group;
  }

  buildAlienCrystal(color = 0x00ffff) {
    const group = new THREE.Group();

    const crystalMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.8
    });

    // Main crystal
    const mainGeom = new THREE.ConeGeometry(0.15, 0.6, 6);
    const main = new THREE.Mesh(mainGeom, crystalMat);
    main.position.y = 0.3;
    group.add(main);

    // Smaller crystals
    for (let i = 0; i < 3; i++) {
      const smallGeom = new THREE.ConeGeometry(0.08, 0.3, 6);
      const small = new THREE.Mesh(smallGeom, crystalMat);
      const angle = (i / 3) * Math.PI * 2;
      small.position.set(Math.cos(angle) * 0.15, 0.15, Math.sin(angle) * 0.15);
      small.rotation.z = 0.2;
      small.rotation.y = angle;
      group.add(small);
    }

    return group;
  }

  buildUfo(hovering = false) {
    const group = new THREE.Group();

    // Saucer body
    const saucerGeom = new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const saucerMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 });
    const saucer = new THREE.Mesh(saucerGeom, saucerMat);
    saucer.scale.y = 0.3;
    saucer.position.y = 0.8;
    group.add(saucer);

    // Dome
    const domeGeom = new THREE.SphereGeometry(0.15, 12, 12);
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      transparent: true,
      opacity: 0.6
    });
    const dome = new THREE.Mesh(domeGeom, domeMat);
    dome.position.y = 0.9;
    group.add(dome);

    // Lights
    const lightMat = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    for (let i = 0; i < 6; i++) {
      const lightGeom = new THREE.SphereGeometry(0.03, 8, 8);
      const light = new THREE.Mesh(lightGeom, lightMat);
      const angle = (i / 6) * Math.PI * 2;
      light.position.set(Math.cos(angle) * 0.35, 0.78, Math.sin(angle) * 0.35);
      group.add(light);
    }

    if (hovering) {
      this.animatedObjects.push({
        object: group,
        type: 'wave',
        speed: 2,
        amplitude: 0.05
      });
    }

    return group;
  }

  buildScenery(hole) {
    // Add sky dome or background elements
    // Add distant mountains/hills
    // Add clouds

    // Simple background hills
    const hillGeom = new THREE.SphereGeometry(50, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const hillMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      side: THREE.BackSide
    });
    const hills = new THREE.Mesh(hillGeom, hillMat);
    hills.position.y = -10;
    this.courseGroup.add(hills);
  }

  update(deltaTime) {
    // Update animated objects
    for (const item of this.animatedObjects) {
      switch (item.type) {
        case 'rotate':
          if (item.axis === 'z') {
            item.object.rotation.z += item.speed * deltaTime;
          } else if (item.axis === 'y') {
            item.object.rotation.y += item.speed * deltaTime;
          }
          break;

        case 'wave':
          const time = performance.now() * 0.001;
          item.object.position.y += Math.sin(time * item.speed) * item.amplitude * deltaTime;
          break;
      }
    }
  }
}
