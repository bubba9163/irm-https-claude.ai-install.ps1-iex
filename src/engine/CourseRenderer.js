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
    const { bounds, shape } = hole;
    const width = bounds.maxX - bounds.minX;
    const depth = bounds.maxZ - bounds.minZ;

    // Main fairway
    if (shape && shape.type === 'custom') {
      this.buildCustomShape(shape, hole);
    } else {
      const groundGeom = new THREE.PlaneGeometry(width, depth);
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

    // Add edge walls/rails
    this.buildEdgeWalls(bounds);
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
        mesh = this.buildBumper(obstacle.radius || 0.3);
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
