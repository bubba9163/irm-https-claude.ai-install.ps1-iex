using UnityEngine;
using System.Collections;
using System.Collections.Generic;

namespace MiniGolfClash.Systems
{
    /// <summary>
    /// Handles realistic surface physics effects on the golf ball.
    /// Different surfaces affect ball behavior in unique ways.
    /// </summary>
    public class SurfacePhysicsSystem : MonoBehaviour
    {
        public static SurfacePhysicsSystem Instance { get; private set; }

        [Header("Surface Settings")]
        [SerializeField] private SurfaceSettings grassSettings;
        [SerializeField] private SurfaceSettings sandSettings;
        [SerializeField] private SurfaceSettings waterSettings;
        [SerializeField] private SurfaceSettings iceSettings;
        [SerializeField] private SurfaceSettings rubberSettings;
        [SerializeField] private SurfaceSettings woodSettings;
        [SerializeField] private SurfaceSettings metalSettings;
        [SerializeField] private SurfaceSettings lavaSettings;
        [SerializeField] private SurfaceSettings mudSettings;

        [Header("Effect Prefabs")]
        [SerializeField] private GameObject sandSplashPrefab;
        [SerializeField] private GameObject waterSplashPrefab;
        [SerializeField] private GameObject mudSplashPrefab;
        [SerializeField] private GameObject grassParticlesPrefab;
        [SerializeField] private GameObject sparksPrefab;
        [SerializeField] private GameObject steamPrefab;

        [Header("Audio")]
        [SerializeField] private AudioClip sandImpactSound;
        [SerializeField] private AudioClip waterSplashSound;
        [SerializeField] private AudioClip grassRollSound;
        [SerializeField] private AudioClip iceSlideSound;
        [SerializeField] private AudioClip metalClangSound;
        [SerializeField] private AudioClip woodThudSound;
        [SerializeField] private AudioClip lavaHissSound;

        private Dictionary<SurfaceType, SurfaceSettings> surfaceMap;

        private void Awake()
        {
            if (Instance == null)
            {
                Instance = this;
                DontDestroyOnLoad(gameObject);
            }
            else
            {
                Destroy(gameObject);
            }

            InitializeSurfaceSettings();
        }

        private void InitializeSurfaceSettings()
        {
            // Default grass settings
            grassSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Grass,
                friction = 0.8f,
                bounciness = 0.4f,
                rollResistance = 2f,
                speedMultiplier = 1f,
                sinkDepth = 0f,
                sinkSpeed = 0f
            };

            // Sand - ball sinks and slows down significantly
            sandSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Sand,
                friction = 0.95f,
                bounciness = 0.1f,
                rollResistance = 5f,
                speedMultiplier = 0.5f,
                sinkDepth = 0.02f,      // Ball sinks 2cm into sand
                sinkSpeed = 3f,          // How fast it sinks
                splashOnImpact = true,
                impactParticle = "SandSplash"
            };

            // Water - hazard
            waterSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Water,
                friction = 0.2f,
                bounciness = 0f,
                rollResistance = 10f,
                speedMultiplier = 0f,
                sinkDepth = 0.1f,
                sinkSpeed = 2f,
                isHazard = true,
                splashOnImpact = true,
                impactParticle = "WaterSplash"
            };

            // Ice - very slippery
            iceSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Ice,
                friction = 0.05f,
                bounciness = 0.3f,
                rollResistance = 0.2f,
                speedMultiplier = 1.3f,  // Ball actually speeds up slightly
                sinkDepth = 0f,
                sinkSpeed = 0f
            };

            // Rubber - bouncy
            rubberSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Rubber,
                friction = 0.7f,
                bounciness = 0.95f,
                rollResistance = 1.5f,
                speedMultiplier = 1.1f,
                sinkDepth = 0f,
                sinkSpeed = 0f,
                bounceMultiplier = 1.5f
            };

            // Wood - moderate friction, decent bounce
            woodSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Wood,
                friction = 0.6f,
                bounciness = 0.5f,
                rollResistance = 1f,
                speedMultiplier = 1.05f,
                sinkDepth = 0f,
                sinkSpeed = 0f
            };

            // Metal - hard surface
            metalSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Metal,
                friction = 0.4f,
                bounciness = 0.7f,
                rollResistance = 0.8f,
                speedMultiplier = 1.1f,
                sinkDepth = 0f,
                sinkSpeed = 0f
            };

            // Lava - instant hazard
            lavaSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Lava,
                friction = 0.9f,
                bounciness = 0f,
                rollResistance = 8f,
                speedMultiplier = 0.3f,
                sinkDepth = 0.05f,
                sinkSpeed = 1f,
                isHazard = true,
                damageType = DamageType.Fire,
                splashOnImpact = true,
                impactParticle = "LavaSplash"
            };

            // Mud - slows down, ball sinks
            mudSettings = new SurfaceSettings
            {
                surfaceType = SurfaceType.Mud,
                friction = 0.9f,
                bounciness = 0.05f,
                rollResistance = 4f,
                speedMultiplier = 0.6f,
                sinkDepth = 0.015f,
                sinkSpeed = 2f,
                splashOnImpact = true,
                impactParticle = "MudSplash"
            };

            // Build lookup dictionary
            surfaceMap = new Dictionary<SurfaceType, SurfaceSettings>
            {
                { SurfaceType.Grass, grassSettings },
                { SurfaceType.Sand, sandSettings },
                { SurfaceType.Water, waterSettings },
                { SurfaceType.Ice, iceSettings },
                { SurfaceType.Rubber, rubberSettings },
                { SurfaceType.Wood, woodSettings },
                { SurfaceType.Metal, metalSettings },
                { SurfaceType.Lava, lavaSettings },
                { SurfaceType.Mud, mudSettings }
            };
        }

        #region Public API

        /// <summary>
        /// Get surface settings for a given surface type
        /// </summary>
        public SurfaceSettings GetSurfaceSettings(SurfaceType type)
        {
            if (surfaceMap.TryGetValue(type, out SurfaceSettings settings))
            {
                return settings;
            }
            return grassSettings; // Default to grass
        }

        /// <summary>
        /// Apply surface effects when ball enters a surface
        /// </summary>
        public void OnBallEnterSurface(Rigidbody ballRb, SurfaceType surfaceType, Vector3 contactPoint)
        {
            SurfaceSettings settings = GetSurfaceSettings(surfaceType);

            // Apply physics changes
            ApplyPhysicsModifiers(ballRb, settings);

            // Spawn impact effects
            if (settings.splashOnImpact)
            {
                SpawnImpactEffect(settings.impactParticle, contactPoint, ballRb.linearVelocity.magnitude);
            }

            // Play impact sound
            PlayImpactSound(surfaceType, ballRb.linearVelocity.magnitude);

            // Handle sinking effect
            if (settings.sinkDepth > 0)
            {
                BallController ball = ballRb.GetComponent<BallController>();
                if (ball != null)
                {
                    StartCoroutine(SinkBallEffect(ballRb, settings));
                }
            }

            // Handle hazards
            if (settings.isHazard)
            {
                HandleHazard(ballRb, settings);
            }
        }

        /// <summary>
        /// Apply continuous rolling effects
        /// </summary>
        public void OnBallRollingOnSurface(Rigidbody ballRb, SurfaceType surfaceType, float deltaTime)
        {
            SurfaceSettings settings = GetSurfaceSettings(surfaceType);

            // Apply rolling resistance
            if (ballRb.linearVelocity.magnitude > 0.1f)
            {
                Vector3 resistanceForce = -ballRb.linearVelocity.normalized * settings.rollResistance * deltaTime * 10;
                ballRb.AddForce(resistanceForce, ForceMode.Acceleration);
            }

            // Spawn continuous effects for some surfaces
            if (surfaceType == SurfaceType.Grass && ballRb.linearVelocity.magnitude > 1f)
            {
                // Occasional grass particle
                if (Random.value < 0.1f)
                {
                    SpawnGrassParticle(ballRb.position);
                }
            }
        }

        /// <summary>
        /// Handle ball bounce on surface
        /// </summary>
        public Vector3 ModifyBounce(Vector3 incomingVelocity, Vector3 normal, SurfaceType surfaceType)
        {
            SurfaceSettings settings = GetSurfaceSettings(surfaceType);

            // Calculate reflection
            Vector3 reflected = Vector3.Reflect(incomingVelocity, normal);

            // Apply bounciness
            float bounceStrength = incomingVelocity.magnitude * settings.bounciness * settings.bounceMultiplier;
            reflected = reflected.normalized * bounceStrength;

            // Apply speed multiplier
            reflected *= settings.speedMultiplier;

            return reflected;
        }

        #endregion

        #region Effects

        private void ApplyPhysicsModifiers(Rigidbody rb, SurfaceSettings settings)
        {
            // Update physics material dynamically
            Collider col = rb.GetComponent<Collider>();
            if (col != null)
            {
                PhysicsMaterial mat = new PhysicsMaterial();
                mat.dynamicFriction = settings.friction;
                mat.staticFriction = settings.friction * 1.2f;
                mat.bounciness = settings.bounciness;
                mat.frictionCombine = PhysicsMaterialCombine.Average;
                mat.bounceCombine = PhysicsMaterialCombine.Average;
                col.material = mat;
            }

            // Apply drag
            rb.linearDamping = settings.rollResistance;
        }

        private IEnumerator SinkBallEffect(Rigidbody ballRb, SurfaceSettings settings)
        {
            float targetY = ballRb.position.y - settings.sinkDepth;
            float startY = ballRb.position.y;

            while (ballRb.position.y > targetY)
            {
                Vector3 pos = ballRb.position;
                pos.y = Mathf.MoveTowards(pos.y, targetY, settings.sinkSpeed * Time.deltaTime);
                ballRb.position = pos;

                // Slow down the ball as it sinks
                ballRb.linearVelocity *= (1f - Time.deltaTime * settings.rollResistance);

                yield return null;
            }
        }

        private void SpawnImpactEffect(string effectName, Vector3 position, float intensity)
        {
            GameObject prefab = null;

            switch (effectName)
            {
                case "SandSplash":
                    prefab = sandSplashPrefab;
                    break;
                case "WaterSplash":
                    prefab = waterSplashPrefab;
                    break;
                case "MudSplash":
                    prefab = mudSplashPrefab;
                    break;
                case "LavaSplash":
                    prefab = steamPrefab;
                    break;
            }

            if (prefab != null)
            {
                GameObject effect = Instantiate(prefab, position, Quaternion.identity);

                // Scale effect based on impact intensity
                float scale = Mathf.Clamp(intensity / 10f, 0.5f, 2f);
                effect.transform.localScale = Vector3.one * scale;

                // Auto-destroy
                Destroy(effect, 2f);
            }
            else
            {
                // Create a simple particle effect if no prefab
                CreateDefaultSplash(position, effectName, intensity);
            }
        }

        private void CreateDefaultSplash(Vector3 position, string type, float intensity)
        {
            GameObject splashObj = new GameObject("Splash_" + type);
            splashObj.transform.position = position;

            ParticleSystem ps = splashObj.AddComponent<ParticleSystem>();
            var main = ps.main;
            main.duration = 0.5f;
            main.startLifetime = 0.5f;
            main.startSpeed = intensity * 0.5f;
            main.startSize = 0.05f;
            main.maxParticles = 50;

            var emission = ps.emission;
            emission.SetBursts(new ParticleSystem.Burst[] {
                new ParticleSystem.Burst(0f, Mathf.RoundToInt(20 * intensity / 5f))
            });

            var shape = ps.shape;
            shape.shapeType = ParticleSystemShapeType.Hemisphere;
            shape.radius = 0.1f;

            // Color based on type
            var colorOverLifetime = ps.colorOverLifetime;
            colorOverLifetime.enabled = true;

            Color startColor = Color.white;
            switch (type)
            {
                case "SandSplash":
                    startColor = new Color(0.9f, 0.8f, 0.5f);
                    break;
                case "WaterSplash":
                    startColor = new Color(0.3f, 0.6f, 1f, 0.8f);
                    break;
                case "MudSplash":
                    startColor = new Color(0.4f, 0.3f, 0.2f);
                    break;
                case "LavaSplash":
                    startColor = new Color(1f, 0.4f, 0.1f);
                    break;
            }

            Gradient gradient = new Gradient();
            gradient.SetKeys(
                new GradientColorKey[] { new GradientColorKey(startColor, 0), new GradientColorKey(startColor, 1) },
                new GradientAlphaKey[] { new GradientAlphaKey(1, 0), new GradientAlphaKey(0, 1) }
            );
            colorOverLifetime.color = gradient;

            ps.Play();
            Destroy(splashObj, 2f);
        }

        private void SpawnGrassParticle(Vector3 position)
        {
            if (grassParticlesPrefab != null)
            {
                Instantiate(grassParticlesPrefab, position, Quaternion.identity);
            }
        }

        private void PlayImpactSound(SurfaceType type, float intensity)
        {
            AudioClip clip = null;
            switch (type)
            {
                case SurfaceType.Sand:
                    clip = sandImpactSound;
                    break;
                case SurfaceType.Water:
                    clip = waterSplashSound;
                    break;
                case SurfaceType.Ice:
                    clip = iceSlideSound;
                    break;
                case SurfaceType.Metal:
                    clip = metalClangSound;
                    break;
                case SurfaceType.Wood:
                    clip = woodThudSound;
                    break;
                case SurfaceType.Lava:
                    clip = lavaHissSound;
                    break;
            }

            if (clip != null)
            {
                float volume = Mathf.Clamp(intensity / 10f, 0.2f, 1f);
                AudioSource.PlayClipAtPoint(clip, Camera.main.transform.position, volume);
            }
        }

        private void HandleHazard(Rigidbody ballRb, SurfaceSettings settings)
        {
            BallController ball = ballRb.GetComponent<BallController>();
            if (ball == null) return;

            // Trigger hazard handling in ball controller
            // This will add penalty strokes and reset ball position
            StartCoroutine(HazardSequence(ball, settings));
        }

        private IEnumerator HazardSequence(BallController ball, SurfaceSettings settings)
        {
            // Wait for splash effect
            yield return new WaitForSeconds(0.5f);

            // The BallController should handle the actual penalty and reset
            // This is triggered via the OnTriggerEnter with "Water" tag
        }

        #endregion
    }

    #region Data Classes

    public enum SurfaceType
    {
        Grass,
        Sand,
        Water,
        Ice,
        Rubber,
        Wood,
        Metal,
        Lava,
        Mud,
        Concrete,
        Carpet
    }

    public enum DamageType
    {
        None,
        Water,
        Fire,
        Poison
    }

    [System.Serializable]
    public class SurfaceSettings
    {
        public SurfaceType surfaceType;

        [Header("Physics")]
        [Range(0f, 1f)] public float friction = 0.5f;
        [Range(0f, 1f)] public float bounciness = 0.5f;
        [Range(0f, 10f)] public float rollResistance = 1f;
        [Range(0f, 2f)] public float speedMultiplier = 1f;
        [Range(0f, 2f)] public float bounceMultiplier = 1f;

        [Header("Sinking")]
        [Range(0f, 0.1f)] public float sinkDepth = 0f;
        [Range(0f, 10f)] public float sinkSpeed = 0f;

        [Header("Hazard")]
        public bool isHazard = false;
        public DamageType damageType = DamageType.None;
        public int penaltyStrokes = 1;

        [Header("Effects")]
        public bool splashOnImpact = false;
        public string impactParticle;
        public string rollingParticle;
    }

    #endregion

    /// <summary>
    /// Component to attach to surfaces in the scene
    /// </summary>
    public class SurfaceTypeComponent : MonoBehaviour
    {
        public SurfaceType surfaceType = SurfaceType.Grass;

        [Header("Override Settings")]
        public bool useCustomSettings = false;
        public SurfaceSettings customSettings;

        private void OnCollisionEnter(Collision collision)
        {
            if (collision.gameObject.CompareTag("Ball"))
            {
                Rigidbody ballRb = collision.gameObject.GetComponent<Rigidbody>();
                if (ballRb != null)
                {
                    SurfacePhysicsSystem.Instance?.OnBallEnterSurface(
                        ballRb,
                        surfaceType,
                        collision.contacts[0].point
                    );
                }
            }
        }

        private void OnCollisionStay(Collision collision)
        {
            if (collision.gameObject.CompareTag("Ball"))
            {
                Rigidbody ballRb = collision.gameObject.GetComponent<Rigidbody>();
                if (ballRb != null)
                {
                    SurfacePhysicsSystem.Instance?.OnBallRollingOnSurface(
                        ballRb,
                        surfaceType,
                        Time.fixedDeltaTime
                    );
                }
            }
        }
    }
}
