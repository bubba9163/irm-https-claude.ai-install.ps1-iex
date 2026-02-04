import * as THREE from 'three';

export class ParticleSystem {
  constructor(engine) {
    this.engine = engine;
    this.scene = engine.scene;

    this.particleGroups = [];
    this.maxParticles = 500;

    // Particle pool for reuse
    this.particlePool = [];
    this.initParticlePool();
  }

  initParticlePool() {
    const geometry = new THREE.SphereGeometry(0.02, 4, 4);

    for (let i = 0; i < this.maxParticles; i++) {
      const material = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1
      });
      const particle = new THREE.Mesh(geometry, material);
      particle.visible = false;
      particle.userData = {
        velocity: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        active: false
      };
      this.scene.add(particle);
      this.particlePool.push(particle);
    }
  }

  getParticle() {
    for (const particle of this.particlePool) {
      if (!particle.userData.active) {
        particle.userData.active = true;
        particle.visible = true;
        return particle;
      }
    }
    return null;
  }

  releaseParticle(particle) {
    particle.userData.active = false;
    particle.visible = false;
  }

  // Celebration effect when ball goes in hole
  emitCelebration(position) {
    const colors = [0xffd700, 0xff6b6b, 0x4ecdc4, 0x45b7d1, 0x96ceb4];
    const numParticles = 50;

    for (let i = 0; i < numParticles; i++) {
      const particle = this.getParticle();
      if (!particle) break;

      particle.position.copy(position);
      particle.position.y += 0.1;

      // Random color
      particle.material.color.setHex(colors[Math.floor(Math.random() * colors.length)]);
      particle.material.opacity = 1;

      // Random velocity upward and outward
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 3;
      particle.userData.velocity.set(
        Math.cos(angle) * speed * 0.5,
        speed + Math.random() * 2,
        Math.sin(angle) * speed * 0.5
      );

      particle.userData.life = 0;
      particle.userData.maxLife = 1 + Math.random() * 0.5;
      particle.userData.type = 'celebration';

      // Random scale
      const scale = 0.5 + Math.random() * 1;
      particle.scale.setScalar(scale);
    }
  }

  // Trail effect for ball
  emitTrail(position, color = 0xffffff) {
    const particle = this.getParticle();
    if (!particle) return;

    particle.position.copy(position);
    particle.material.color.setHex(color);
    particle.material.opacity = 0.5;

    particle.userData.velocity.set(0, 0, 0);
    particle.userData.life = 0;
    particle.userData.maxLife = 0.3;
    particle.userData.type = 'trail';

    particle.scale.setScalar(0.5);
  }

  // Dust/grass effect on hit
  emitHitEffect(position, surfaceType = 'grass') {
    const colors = {
      grass: [0x4caf50, 0x66bb6a, 0x388e3c],
      sand: [0xf4d03f, 0xf5d76e, 0xe67e22],
      dirt: [0x8b4513, 0xa0522d, 0x654321]
    };

    const surfaceColors = colors[surfaceType] || colors.grass;
    const numParticles = 15;

    for (let i = 0; i < numParticles; i++) {
      const particle = this.getParticle();
      if (!particle) break;

      particle.position.copy(position);

      particle.material.color.setHex(
        surfaceColors[Math.floor(Math.random() * surfaceColors.length)]
      );
      particle.material.opacity = 0.8;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 1;
      particle.userData.velocity.set(
        Math.cos(angle) * speed,
        0.5 + Math.random() * 1,
        Math.sin(angle) * speed
      );

      particle.userData.life = 0;
      particle.userData.maxLife = 0.5 + Math.random() * 0.3;
      particle.userData.type = 'hit';

      particle.scale.setScalar(0.3 + Math.random() * 0.3);
    }
  }

  // Bounce effect
  emitBounce(position) {
    const numParticles = 8;

    for (let i = 0; i < numParticles; i++) {
      const particle = this.getParticle();
      if (!particle) break;

      particle.position.copy(position);
      particle.material.color.setHex(0xffffff);
      particle.material.opacity = 0.6;

      const angle = (i / numParticles) * Math.PI * 2;
      particle.userData.velocity.set(
        Math.cos(angle) * 1,
        0.2,
        Math.sin(angle) * 1
      );

      particle.userData.life = 0;
      particle.userData.maxLife = 0.3;
      particle.userData.type = 'bounce';

      particle.scale.setScalar(0.3);
    }
  }

  // Power-up collection effect
  emitPowerUp(position, color = 0xffd700) {
    const numParticles = 30;

    for (let i = 0; i < numParticles; i++) {
      const particle = this.getParticle();
      if (!particle) break;

      // Start in a ring around the position
      const angle = (i / numParticles) * Math.PI * 2;
      const radius = 0.5;
      particle.position.set(
        position.x + Math.cos(angle) * radius,
        position.y + 0.1,
        position.z + Math.sin(angle) * radius
      );

      particle.material.color.setHex(color);
      particle.material.opacity = 1;

      // Spiral upward
      particle.userData.velocity.set(
        Math.cos(angle) * 0.5,
        2 + Math.random(),
        Math.sin(angle) * 0.5
      );

      particle.userData.life = 0;
      particle.userData.maxLife = 0.8;
      particle.userData.type = 'powerup';
      particle.userData.spiralAngle = angle;
      particle.userData.spiralSpeed = 5;

      particle.scale.setScalar(0.4);
    }
  }

  // Star burst for special achievements
  emitStarBurst(position) {
    const numParticles = 40;

    for (let i = 0; i < numParticles; i++) {
      const particle = this.getParticle();
      if (!particle) break;

      particle.position.copy(position);
      particle.material.color.setHex(0xffd700);
      particle.material.opacity = 1;

      // Spherical distribution
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 2;

      particle.userData.velocity.set(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        Math.cos(phi) * speed
      );

      particle.userData.life = 0;
      particle.userData.maxLife = 0.8 + Math.random() * 0.4;
      particle.userData.type = 'starburst';

      particle.scale.setScalar(0.3 + Math.random() * 0.4);
    }
  }

  // Confetti effect for winning
  emitConfetti(position, duration = 3) {
    const colors = [0xff6b6b, 0x4ecdc4, 0xffd93d, 0x45b7d1, 0xff9ff3];
    const numParticles = 100;
    const startTime = performance.now();

    const emitBatch = () => {
      const elapsed = (performance.now() - startTime) / 1000;
      if (elapsed > duration) return;

      for (let i = 0; i < 5; i++) {
        const particle = this.getParticle();
        if (!particle) continue;

        particle.position.set(
          position.x + (Math.random() - 0.5) * 4,
          position.y + 3 + Math.random() * 2,
          position.z + (Math.random() - 0.5) * 4
        );

        particle.material.color.setHex(colors[Math.floor(Math.random() * colors.length)]);
        particle.material.opacity = 1;

        particle.userData.velocity.set(
          (Math.random() - 0.5) * 2,
          -1 - Math.random() * 2,
          (Math.random() - 0.5) * 2
        );

        particle.userData.life = 0;
        particle.userData.maxLife = 2 + Math.random();
        particle.userData.type = 'confetti';
        particle.userData.rotation = Math.random() * Math.PI * 2;
        particle.userData.rotationSpeed = (Math.random() - 0.5) * 10;

        particle.scale.set(0.5 + Math.random() * 0.5, 0.1, 0.3);
      }

      requestAnimationFrame(emitBatch);
    };

    emitBatch();
  }

  // Water splash effect
  emitSplash(position) {
    const numParticles = 25;

    for (let i = 0; i < numParticles; i++) {
      const particle = this.getParticle();
      if (!particle) break;

      particle.position.copy(position);
      particle.material.color.setHex(0x2196f3);
      particle.material.opacity = 0.7;

      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 2;
      particle.userData.velocity.set(
        Math.cos(angle) * speed,
        2 + Math.random() * 2,
        Math.sin(angle) * speed
      );

      particle.userData.life = 0;
      particle.userData.maxLife = 0.6 + Math.random() * 0.3;
      particle.userData.type = 'splash';

      particle.scale.setScalar(0.2 + Math.random() * 0.3);
    }
  }

  update(deltaTime) {
    const gravity = -10;

    for (const particle of this.particlePool) {
      if (!particle.userData.active) continue;

      const data = particle.userData;
      data.life += deltaTime;

      if (data.life >= data.maxLife) {
        this.releaseParticle(particle);
        continue;
      }

      const lifeRatio = data.life / data.maxLife;

      // Apply gravity to most particle types
      if (data.type !== 'trail' && data.type !== 'powerup') {
        data.velocity.y += gravity * deltaTime;
      }

      // Special behaviors
      switch (data.type) {
        case 'powerup':
          // Spiral upward
          data.spiralAngle += data.spiralSpeed * deltaTime;
          particle.position.x += Math.cos(data.spiralAngle) * 0.5 * deltaTime;
          particle.position.z += Math.sin(data.spiralAngle) * 0.5 * deltaTime;
          break;

        case 'confetti':
          // Tumble as falling
          particle.rotation.x += data.rotationSpeed * deltaTime;
          particle.rotation.z += data.rotationSpeed * 0.7 * deltaTime;
          // Slow horizontal movement due to air resistance
          data.velocity.x *= 0.98;
          data.velocity.z *= 0.98;
          break;
      }

      // Apply velocity
      particle.position.add(data.velocity.clone().multiplyScalar(deltaTime));

      // Fade out
      particle.material.opacity = 1 - lifeRatio;

      // Scale down for some effects
      if (data.type === 'celebration' || data.type === 'starburst') {
        const scale = (1 - lifeRatio) * particle.scale.x;
        particle.scale.setScalar(Math.max(0.1, scale));
      }

      // Ground collision for falling particles
      if (particle.position.y < 0) {
        particle.position.y = 0;
        data.velocity.y *= -0.3;
        data.velocity.x *= 0.8;
        data.velocity.z *= 0.8;
      }
    }
  }

  // Clear all particles
  clear() {
    for (const particle of this.particlePool) {
      this.releaseParticle(particle);
    }
  }
}
