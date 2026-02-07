using UnityEngine;
using System.Collections;

namespace MiniGolfClash
{
    public class CameraController : MonoBehaviour
    {
        [Header("Target")]
        [SerializeField] private Transform target;
        [SerializeField] private Vector3 offset = new Vector3(0, 5, -5);

        [Header("Orbit Settings")]
        [SerializeField] private float rotationSpeed = 120f;
        [SerializeField] private float zoomSpeed = 5f;
        [SerializeField] private float minDistance = 3f;
        [SerializeField] private float maxDistance = 15f;
        [SerializeField] private float minVerticalAngle = 10f;
        [SerializeField] private float maxVerticalAngle = 80f;

        [Header("Follow Settings")]
        [SerializeField] private float followSmoothTime = 0.3f;
        [SerializeField] private float lookAtSmoothTime = 0.1f;

        [Header("Touch Settings")]
        [SerializeField] private float touchRotationSensitivity = 0.5f;
        [SerializeField] private float touchZoomSensitivity = 0.01f;

        // Camera state
        private float currentDistance;
        private float currentHorizontalAngle;
        private float currentVerticalAngle;
        private Vector3 currentVelocity;

        // Touch input
        private Vector2 lastTouchPosition;
        private float lastPinchDistance;
        private bool isRotating = false;
        private bool isPinching = false;

        // Camera modes
        public enum CameraMode
        {
            Orbit,      // Free orbit around ball
            Follow,     // Follow behind ball
            TopDown,    // Bird's eye view
            Cinematic   // Auto-rotating cinematic view
        }

        [SerializeField] private CameraMode currentMode = CameraMode.Orbit;

        private void Start()
        {
            // Initialize camera position
            currentDistance = offset.magnitude;
            currentHorizontalAngle = 0f;
            currentVerticalAngle = 45f;

            if (target == null)
            {
                // Try to find ball
                BallController ball = FindFirstObjectByType<BallController>();
                if (ball != null)
                {
                    target = ball.transform;
                }
            }

            UpdateCameraPosition();
        }

        private void LateUpdate()
        {
            if (target == null) return;

            HandleInput();
            UpdateCamera();
        }

        #region Input Handling

        private void HandleInput()
        {
            // Handle mouse input
            if (Input.GetMouseButton(1)) // Right mouse button for rotation
            {
                float mouseX = Input.GetAxis("Mouse X");
                float mouseY = Input.GetAxis("Mouse Y");

                currentHorizontalAngle += mouseX * rotationSpeed * Time.deltaTime;
                currentVerticalAngle -= mouseY * rotationSpeed * Time.deltaTime;
                currentVerticalAngle = Mathf.Clamp(currentVerticalAngle, minVerticalAngle, maxVerticalAngle);
            }

            // Mouse wheel zoom
            float scroll = Input.GetAxis("Mouse ScrollWheel");
            if (scroll != 0)
            {
                currentDistance -= scroll * zoomSpeed;
                currentDistance = Mathf.Clamp(currentDistance, minDistance, maxDistance);
            }

            // Handle touch input
            HandleTouchInput();
        }

        private void HandleTouchInput()
        {
            if (Input.touchCount == 1)
            {
                // Single touch - rotation
                Touch touch = Input.GetTouch(0);

                if (touch.phase == TouchPhase.Began)
                {
                    lastTouchPosition = touch.position;
                    isRotating = true;
                }
                else if (touch.phase == TouchPhase.Moved && isRotating)
                {
                    Vector2 delta = touch.position - lastTouchPosition;
                    currentHorizontalAngle += delta.x * touchRotationSensitivity;
                    currentVerticalAngle -= delta.y * touchRotationSensitivity;
                    currentVerticalAngle = Mathf.Clamp(currentVerticalAngle, minVerticalAngle, maxVerticalAngle);
                    lastTouchPosition = touch.position;
                }
                else if (touch.phase == TouchPhase.Ended || touch.phase == TouchPhase.Canceled)
                {
                    isRotating = false;
                }
            }
            else if (Input.touchCount == 2)
            {
                // Two finger - pinch zoom
                Touch touch0 = Input.GetTouch(0);
                Touch touch1 = Input.GetTouch(1);

                float currentPinchDistance = Vector2.Distance(touch0.position, touch1.position);

                if (!isPinching)
                {
                    isPinching = true;
                    lastPinchDistance = currentPinchDistance;
                }
                else
                {
                    float delta = currentPinchDistance - lastPinchDistance;
                    currentDistance -= delta * touchZoomSensitivity;
                    currentDistance = Mathf.Clamp(currentDistance, minDistance, maxDistance);
                    lastPinchDistance = currentPinchDistance;
                }

                isRotating = false;
            }
            else
            {
                isPinching = false;
            }
        }

        #endregion

        #region Camera Update

        private void UpdateCamera()
        {
            switch (currentMode)
            {
                case CameraMode.Orbit:
                    UpdateOrbitCamera();
                    break;
                case CameraMode.Follow:
                    UpdateFollowCamera();
                    break;
                case CameraMode.TopDown:
                    UpdateTopDownCamera();
                    break;
                case CameraMode.Cinematic:
                    UpdateCinematicCamera();
                    break;
            }
        }

        private void UpdateOrbitCamera()
        {
            UpdateCameraPosition();
        }

        private void UpdateCameraPosition()
        {
            // Calculate camera position based on spherical coordinates
            float horizontalRad = currentHorizontalAngle * Mathf.Deg2Rad;
            float verticalRad = currentVerticalAngle * Mathf.Deg2Rad;

            Vector3 direction = new Vector3(
                Mathf.Sin(horizontalRad) * Mathf.Cos(verticalRad),
                Mathf.Sin(verticalRad),
                Mathf.Cos(horizontalRad) * Mathf.Cos(verticalRad)
            );

            Vector3 desiredPosition = target.position - direction * currentDistance;

            // Smooth follow
            transform.position = Vector3.SmoothDamp(transform.position, desiredPosition, ref currentVelocity, followSmoothTime);

            // Look at target
            Quaternion targetRotation = Quaternion.LookRotation(target.position - transform.position);
            transform.rotation = Quaternion.Slerp(transform.rotation, targetRotation, lookAtSmoothTime / Time.deltaTime * Time.deltaTime);
        }

        private void UpdateFollowCamera()
        {
            BallController ball = target.GetComponent<BallController>();
            if (ball == null) return;

            Vector3 aimDir = ball.GetAimDirection();
            if (aimDir == Vector3.zero) aimDir = Vector3.forward;

            // Position behind ball based on aim direction
            Vector3 desiredPosition = target.position - aimDir * currentDistance + Vector3.up * (currentDistance * 0.5f);

            transform.position = Vector3.SmoothDamp(transform.position, desiredPosition, ref currentVelocity, followSmoothTime);
            transform.LookAt(target.position);
        }

        private void UpdateTopDownCamera()
        {
            Vector3 desiredPosition = target.position + Vector3.up * currentDistance;
            transform.position = Vector3.SmoothDamp(transform.position, desiredPosition, ref currentVelocity, followSmoothTime);
            transform.rotation = Quaternion.Euler(90f, 0f, 0f);
        }

        private void UpdateCinematicCamera()
        {
            // Slowly rotate around the target
            currentHorizontalAngle += 10f * Time.deltaTime;
            UpdateCameraPosition();
        }

        #endregion

        #region Public Methods

        public void SetTarget(Transform newTarget)
        {
            target = newTarget;
        }

        public void SetMode(CameraMode mode)
        {
            currentMode = mode;
        }

        public void RotateLeft(float amount = 45f)
        {
            StartCoroutine(SmoothRotate(-amount));
        }

        public void RotateRight(float amount = 45f)
        {
            StartCoroutine(SmoothRotate(amount));
        }

        private IEnumerator SmoothRotate(float angle)
        {
            float startAngle = currentHorizontalAngle;
            float endAngle = currentHorizontalAngle + angle;
            float duration = 0.3f;
            float elapsed = 0f;

            while (elapsed < duration)
            {
                elapsed += Time.deltaTime;
                float t = elapsed / duration;
                t = t * t * (3f - 2f * t); // Smooth step
                currentHorizontalAngle = Mathf.Lerp(startAngle, endAngle, t);
                yield return null;
            }

            currentHorizontalAngle = endAngle;
        }

        public void ZoomIn(float amount = 1f)
        {
            currentDistance = Mathf.Max(minDistance, currentDistance - amount);
        }

        public void ZoomOut(float amount = 1f)
        {
            currentDistance = Mathf.Min(maxDistance, currentDistance + amount);
        }

        public void FocusOnPoint(Vector3 point)
        {
            StartCoroutine(SmoothFocusOn(point));
        }

        private IEnumerator SmoothFocusOn(Vector3 point)
        {
            float duration = 1f;
            float elapsed = 0f;

            Vector3 direction = point - target.position;
            float targetAngle = Mathf.Atan2(direction.x, direction.z) * Mathf.Rad2Deg;

            float startAngle = currentHorizontalAngle;

            while (elapsed < duration)
            {
                elapsed += Time.deltaTime;
                float t = elapsed / duration;
                t = t * t * (3f - 2f * t);
                currentHorizontalAngle = Mathf.LerpAngle(startAngle, targetAngle + 180f, t);
                yield return null;
            }
        }

        public void LookAtHole(Vector3 holePosition)
        {
            FocusOnPoint(holePosition);
        }

        public void ResetCamera()
        {
            currentHorizontalAngle = 0f;
            currentVerticalAngle = 45f;
            currentDistance = 8f;
        }

        public Vector3 GetAimDirection()
        {
            // Get the forward direction on the XZ plane
            Vector3 forward = transform.forward;
            forward.y = 0;
            return forward.normalized;
        }

        public float GetHorizontalAngle() => currentHorizontalAngle;
        public float GetVerticalAngle() => currentVerticalAngle;
        public float GetDistance() => currentDistance;

        #endregion

        #region Editor Gizmos

#if UNITY_EDITOR
        private void OnDrawGizmosSelected()
        {
            if (target == null) return;

            Gizmos.color = Color.yellow;
            Gizmos.DrawWireSphere(target.position, 0.5f);
            Gizmos.DrawLine(transform.position, target.position);
        }
#endif

        #endregion
    }
}
