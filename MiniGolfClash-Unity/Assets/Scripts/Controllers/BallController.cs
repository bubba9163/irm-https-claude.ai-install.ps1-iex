using UnityEngine;
using UnityEngine.Events;
using System.Collections;
using MiniGolfClash.Core;
using MiniGolfClash.Data;

namespace MiniGolfClash
{
    [RequireComponent(typeof(Rigidbody))]
    [RequireComponent(typeof(SphereCollider))]
    public class BallController : MonoBehaviour
    {
        [Header("Ball Settings")]
        [SerializeField] private float minPower = 5f;
        [SerializeField] private float maxPower = 100f;
        [SerializeField] private float stoppingVelocity = 0.05f;
        [SerializeField] private float groundDrag = 2f;
        [SerializeField] private float airDrag = 0.5f;

        [Header("Visual References")]
        [SerializeField] private GameObject ballMesh;
        [SerializeField] private GameObject putterModel;
        [SerializeField] private LineRenderer aimLine;
        [SerializeField] private GameObject powerIndicator;
        [SerializeField] private TrailRenderer trailRenderer;

        [Header("Audio")]
        [SerializeField] private AudioSource audioSource;
        [SerializeField] private AudioClip hitSound;
        [SerializeField] private AudioClip rollSound;
        [SerializeField] private AudioClip holeSound;
        [SerializeField] private AudioClip bounceSound;

        [Header("Effects")]
        [SerializeField] private ParticleSystem hitParticles;
        [SerializeField] private ParticleSystem holeParticles;

        // Components
        private Rigidbody rb;
        private SphereCollider sphereCollider;

        // State
        private bool isAiming = false;
        private bool isMoving = false;
        private bool inputEnabled = false;
        private Vector3 aimDirection = Vector3.forward;
        private float currentPower = 0f;
        private PlayerData currentPlayer;
        private ClubData equippedClub;

        // Putter animation
        private Vector3 putterRestPosition;
        private Quaternion putterRestRotation;
        private bool isSwinging = false;

        // Events
        public UnityEvent<Vector3> OnBallStopped = new UnityEvent<Vector3>();
        public UnityEvent OnBallInHole = new UnityEvent();
        public UnityEvent<float> OnPowerChanged = new UnityEvent<float>();
        public UnityEvent<Vector3> OnAimChanged = new UnityEvent<Vector3>();

        private void Awake()
        {
            rb = GetComponent<Rigidbody>();
            sphereCollider = GetComponent<SphereCollider>();

            SetupRigidbody();
            SetupVisuals();
        }

        private void SetupRigidbody()
        {
            rb.mass = 0.045f; // Golf ball mass in kg
            rb.linearDamping = groundDrag;
            rb.angularDamping = 1f;
            rb.useGravity = true;
            rb.collisionDetectionMode = CollisionDetectionMode.ContinuousDynamic;
            rb.interpolation = RigidbodyInterpolation.Interpolate;

            // Freeze rotation for more predictable physics
            rb.constraints = RigidbodyConstraints.None;

            // Set physics material for bouncing
            PhysicsMaterial ballMaterial = new PhysicsMaterial("BallMaterial");
            ballMaterial.bounciness = 0.6f;
            ballMaterial.dynamicFriction = 0.5f;
            ballMaterial.staticFriction = 0.5f;
            ballMaterial.bounceCombine = PhysicsMaterialCombine.Average;
            ballMaterial.frictionCombine = PhysicsMaterialCombine.Average;
            sphereCollider.material = ballMaterial;
        }

        private void SetupVisuals()
        {
            if (putterModel != null)
            {
                putterRestPosition = putterModel.transform.localPosition;
                putterRestRotation = putterModel.transform.localRotation;
                putterModel.SetActive(false);
            }

            if (aimLine != null)
            {
                aimLine.enabled = false;
            }

            if (powerIndicator != null)
            {
                powerIndicator.SetActive(false);
            }

            if (trailRenderer != null)
            {
                trailRenderer.emitting = false;
            }
        }

        private void Update()
        {
            if (!inputEnabled) return;

            if (!isMoving)
            {
                HandleInput();
            }

            UpdateVisuals();
        }

        private void FixedUpdate()
        {
            if (isMoving)
            {
                CheckIfStopped();
                UpdateDrag();
            }
        }

        #region Input Handling

        private void HandleInput()
        {
            // Touch/Mouse input for aiming
            if (Input.GetMouseButtonDown(0))
            {
                StartAiming();
            }
            else if (Input.GetMouseButton(0) && isAiming)
            {
                UpdateAiming();
            }
            else if (Input.GetMouseButtonUp(0) && isAiming)
            {
                Shoot();
            }
        }

        private void StartAiming()
        {
            isAiming = true;

            if (putterModel != null)
            {
                putterModel.SetActive(true);
                putterModel.transform.localPosition = putterRestPosition;
                putterModel.transform.localRotation = putterRestRotation;
            }

            if (aimLine != null)
            {
                aimLine.enabled = true;
            }

            if (powerIndicator != null)
            {
                powerIndicator.SetActive(true);
            }

            currentPower = minPower;
        }

        private void UpdateAiming()
        {
            // Get aim direction from camera and mouse position
            Camera cam = Camera.main;
            if (cam == null) return;

            Ray ray = cam.ScreenPointToRay(Input.mousePosition);
            Plane groundPlane = new Plane(Vector3.up, transform.position);

            if (groundPlane.Raycast(ray, out float distance))
            {
                Vector3 hitPoint = ray.GetPoint(distance);
                Vector3 directionToMouse = hitPoint - transform.position;
                directionToMouse.y = 0;

                if (directionToMouse.magnitude > 0.1f)
                {
                    aimDirection = directionToMouse.normalized;
                    OnAimChanged?.Invoke(aimDirection);

                    // Power based on distance from ball
                    float dragDistance = directionToMouse.magnitude;
                    float powerRatio = Mathf.Clamp01(dragDistance / 5f); // 5 units = max power
                    currentPower = Mathf.Lerp(minPower, maxPower, powerRatio);

                    // Apply club power multiplier
                    if (equippedClub != null)
                    {
                        currentPower *= equippedClub.PowerMultiplier;
                    }

                    OnPowerChanged?.Invoke(powerRatio);

                    // Update putter position (pull back based on power)
                    UpdatePutterPosition(powerRatio);
                }
            }

            UpdateAimLine();
        }

        private void UpdatePutterPosition(float powerRatio)
        {
            if (putterModel == null) return;

            // Pull back the putter based on power
            float pullBackAmount = powerRatio * 0.5f; // Max 0.5 units back
            Vector3 pullBack = -aimDirection * pullBackAmount;

            putterModel.transform.position = transform.position + pullBack + Vector3.up * 0.05f - aimDirection * 0.15f;
            putterModel.transform.rotation = Quaternion.LookRotation(aimDirection, Vector3.up);
        }

        private void UpdateAimLine()
        {
            if (aimLine == null) return;

            // Create aim line with trajectory preview
            int segments = 20;
            float lineLength = (currentPower / maxPower) * 3f; // Max 3 units line

            aimLine.positionCount = segments;

            for (int i = 0; i < segments; i++)
            {
                float t = i / (float)(segments - 1);
                Vector3 point = transform.position + aimDirection * lineLength * t;
                point.y = transform.position.y + 0.01f; // Slightly above ground
                aimLine.SetPosition(i, point);
            }

            // Color based on power
            float powerRatio = (currentPower - minPower) / (maxPower - minPower);
            Color lineColor = Color.Lerp(Color.green, Color.red, powerRatio);
            aimLine.startColor = lineColor;
            aimLine.endColor = new Color(lineColor.r, lineColor.g, lineColor.b, 0.2f);
        }

        #endregion

        #region Shooting

        public void Shoot()
        {
            if (currentPower < minPower)
            {
                CancelAiming();
                return;
            }

            // Increment stroke count
            if (currentPlayer != null)
            {
                currentPlayer.CurrentHoleStrokes++;
            }

            StartCoroutine(SwingAndShoot());
        }

        private IEnumerator SwingAndShoot()
        {
            isSwinging = true;
            inputEnabled = false;

            // Swing animation
            if (putterModel != null)
            {
                float swingDuration = 0.15f;
                float elapsed = 0f;
                Vector3 startPos = putterModel.transform.position;
                Vector3 endPos = transform.position + aimDirection * 0.1f + Vector3.up * 0.05f;

                while (elapsed < swingDuration)
                {
                    elapsed += Time.deltaTime;
                    float t = elapsed / swingDuration;
                    t = t * t * (3f - 2f * t); // Smooth step
                    putterModel.transform.position = Vector3.Lerp(startPos, endPos, t);
                    yield return null;
                }
            }

            // Apply force to ball
            ApplyShot();

            // Hide aiming UI
            CancelAiming();

            // Play hit sound and particles
            PlayHitEffects();

            isSwinging = false;
        }

        private void ApplyShot()
        {
            Vector3 force = aimDirection * currentPower;

            // Apply club accuracy (add some randomness for lower accuracy clubs)
            if (equippedClub != null)
            {
                float accuracy = equippedClub.Accuracy;
                float deviation = (1f - accuracy) * 15f; // Max 15 degree deviation
                float randomAngle = Random.Range(-deviation, deviation);
                force = Quaternion.Euler(0, randomAngle, 0) * force;
            }

            rb.AddForce(force, ForceMode.Impulse);
            isMoving = true;

            if (trailRenderer != null)
            {
                trailRenderer.emitting = true;
            }
        }

        public void AutoShoot()
        {
            // Auto-shoot with minimum power in a random direction toward the hole
            currentPower = minPower * 2;

            // Try to aim toward the hole
            HoleController hole = FindFirstObjectByType<HoleController>();
            if (hole != null)
            {
                aimDirection = (hole.transform.position - transform.position).normalized;
                aimDirection.y = 0;
            }
            else
            {
                aimDirection = Vector3.forward;
            }

            StartCoroutine(SwingAndShoot());
        }

        private void CancelAiming()
        {
            isAiming = false;

            if (putterModel != null)
            {
                putterModel.SetActive(false);
            }

            if (aimLine != null)
            {
                aimLine.enabled = false;
            }

            if (powerIndicator != null)
            {
                powerIndicator.SetActive(false);
            }

            currentPower = 0f;
            OnPowerChanged?.Invoke(0f);
        }

        #endregion

        #region Physics

        private void CheckIfStopped()
        {
            if (rb.linearVelocity.magnitude < stoppingVelocity && rb.angularVelocity.magnitude < stoppingVelocity)
            {
                // Ball has stopped
                rb.linearVelocity = Vector3.zero;
                rb.angularVelocity = Vector3.zero;
                isMoving = false;

                if (trailRenderer != null)
                {
                    trailRenderer.emitting = false;
                }

                inputEnabled = true;
                OnBallStopped?.Invoke(transform.position);
            }
        }

        private void UpdateDrag()
        {
            // Check if ball is on ground or in air
            bool onGround = Physics.Raycast(transform.position, Vector3.down, sphereCollider.radius + 0.05f);
            rb.linearDamping = onGround ? groundDrag : airDrag;
        }

        private void OnCollisionEnter(Collision collision)
        {
            // Play bounce sound
            if (collision.relativeVelocity.magnitude > 0.5f)
            {
                PlayBounceSound(collision.relativeVelocity.magnitude);
            }

            // Check for special surfaces
            SurfaceType surface = collision.gameObject.GetComponent<SurfaceType>();
            if (surface != null)
            {
                ApplySurfaceEffect(surface);
            }
        }

        private void OnTriggerEnter(Collider other)
        {
            // Check if ball entered the hole
            if (other.CompareTag("Hole"))
            {
                BallInHole();
            }
            // Check for water hazard
            else if (other.CompareTag("Water"))
            {
                StartCoroutine(WaterHazard());
            }
            // Check for power-up
            else if (other.CompareTag("PowerUp"))
            {
                PowerUpPickup pickup = other.GetComponent<PowerUpPickup>();
                if (pickup != null)
                {
                    pickup.Collect(this);
                }
            }
            // Check for speed boost
            else if (other.CompareTag("SpeedBoost"))
            {
                ApplySpeedBoost(other.GetComponent<SpeedBoost>());
            }
        }

        private void ApplySurfaceEffect(SurfaceType surface)
        {
            switch (surface.Type)
            {
                case SurfaceTypeEnum.Ice:
                    rb.linearDamping = 0.1f; // Very slippery
                    break;
                case SurfaceTypeEnum.Sand:
                    rb.linearDamping = 5f; // High friction
                    rb.linearVelocity *= 0.7f; // Slow down
                    break;
                case SurfaceTypeEnum.Grass:
                    rb.linearDamping = groundDrag;
                    break;
                case SurfaceTypeEnum.Rubber:
                    // Extra bouncy - handled by physics material
                    break;
            }
        }

        private void ApplySpeedBoost(SpeedBoost boost)
        {
            if (boost != null)
            {
                rb.linearVelocity += boost.BoostDirection * boost.BoostStrength;
            }
        }

        private IEnumerator WaterHazard()
        {
            // Stop the ball
            rb.linearVelocity = Vector3.zero;
            rb.angularVelocity = Vector3.zero;
            isMoving = false;

            // Play splash effect
            // TODO: Instantiate splash particles

            // Penalty stroke
            if (currentPlayer != null)
            {
                currentPlayer.CurrentHoleStrokes++;
            }

            yield return new WaitForSeconds(1f);

            // Reset to last position
            if (currentPlayer != null && currentPlayer.PreviousBallPosition != Vector3.zero)
            {
                ResetBall(currentPlayer.PreviousBallPosition);
            }

            inputEnabled = true;
        }

        #endregion

        #region Hole

        private void BallInHole()
        {
            isMoving = false;
            rb.linearVelocity = Vector3.zero;
            rb.angularVelocity = Vector3.zero;
            inputEnabled = false;

            // Play hole effects
            if (audioSource != null && holeSound != null)
            {
                audioSource.PlayOneShot(holeSound);
            }

            if (holeParticles != null)
            {
                holeParticles.Play();
            }

            // Hide ball
            StartCoroutine(SinkBallAnimation());
        }

        private IEnumerator SinkBallAnimation()
        {
            float duration = 0.5f;
            float elapsed = 0f;
            Vector3 startPos = transform.position;
            Vector3 endPos = startPos + Vector3.down * 0.1f;

            while (elapsed < duration)
            {
                elapsed += Time.deltaTime;
                float t = elapsed / duration;
                transform.position = Vector3.Lerp(startPos, endPos, t);
                transform.localScale = Vector3.Lerp(Vector3.one, Vector3.one * 0.5f, t);
                yield return null;
            }

            OnBallInHole?.Invoke();
        }

        #endregion

        #region Audio & Effects

        private void PlayHitEffects()
        {
            if (audioSource != null && hitSound != null)
            {
                float volume = Mathf.Lerp(0.3f, 1f, currentPower / maxPower);
                audioSource.PlayOneShot(hitSound, volume);
            }

            if (hitParticles != null)
            {
                hitParticles.Play();
            }
        }

        private void PlayBounceSound(float velocity)
        {
            if (audioSource != null && bounceSound != null)
            {
                float volume = Mathf.Clamp01(velocity / 5f);
                audioSource.PlayOneShot(bounceSound, volume * 0.5f);
            }
        }

        #endregion

        #region Public Methods

        public void ResetBall(Vector3 position)
        {
            transform.position = position;
            transform.localScale = Vector3.one;
            rb.linearVelocity = Vector3.zero;
            rb.angularVelocity = Vector3.zero;
            isMoving = false;
            inputEnabled = true;

            if (trailRenderer != null)
            {
                trailRenderer.Clear();
                trailRenderer.emitting = false;
            }
        }

        public void SetPlayerData(PlayerData player)
        {
            currentPlayer = player;

            // Get equipped club
            equippedClub = player.EquippedClub;

            // Update ball appearance based on player
            if (ballMesh != null)
            {
                Renderer renderer = ballMesh.GetComponent<Renderer>();
                if (renderer != null)
                {
                    renderer.material.color = player.BallColor;
                }
            }
        }

        public void EnableInput(bool enabled)
        {
            inputEnabled = enabled;
        }

        public void SetClub(ClubData club)
        {
            equippedClub = club;
        }

        public void ApplyPowerUp(PowerUpData powerUp)
        {
            // Apply power-up effects
            StartCoroutine(PowerUpEffect(powerUp));
        }

        private IEnumerator PowerUpEffect(PowerUpData powerUp)
        {
            float originalMaxPower = maxPower;
            float originalDrag = groundDrag;

            // Apply effects
            maxPower *= powerUp.PowerMultiplier;
            groundDrag *= powerUp.FrictionMultiplier;

            yield return new WaitForSeconds(powerUp.Duration);

            // Revert effects
            maxPower = originalMaxPower;
            groundDrag = originalDrag;
        }

        public bool IsMoving() => isMoving;
        public bool IsAiming() => isAiming;
        public float GetCurrentPower() => currentPower;
        public Vector3 GetAimDirection() => aimDirection;

        #endregion
    }
}
