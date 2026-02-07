using UnityEngine;
using System.Collections.Generic;
using MiniGolfClash.Data;

namespace MiniGolfClash
{
    public class HoleController : MonoBehaviour
    {
        [Header("Hole Settings")]
        [SerializeField] private float holeRadius = 0.1f;
        [SerializeField] private float holeDepth = 0.15f;

        [Header("Visual References")]
        [SerializeField] private GameObject holeCup;
        [SerializeField] private GameObject flagPole;
        [SerializeField] private GameObject flagCloth;
        [SerializeField] private ParticleSystem holeParticles;

        [Header("Audio")]
        [SerializeField] private AudioSource audioSource;
        [SerializeField] private AudioClip ballInHoleClip;

        [Header("Current Hole")]
        [SerializeField] private HoleData currentHoleData;

        // Generated objects for current hole
        private List<GameObject> generatedObjects = new List<GameObject>();
        private List<ObstacleController> activeObstacles = new List<ObstacleController>();

        private void Awake()
        {
            SetupHoleTrigger();
        }

        private void SetupHoleTrigger()
        {
            // Ensure there's a trigger collider for the hole
            SphereCollider trigger = GetComponent<SphereCollider>();
            if (trigger == null)
            {
                trigger = gameObject.AddComponent<SphereCollider>();
            }
            trigger.isTrigger = true;
            trigger.radius = holeRadius;
            trigger.center = Vector3.down * (holeDepth / 2);

            gameObject.tag = "Hole";
        }

        public void SetupHole(HoleData holeData)
        {
            currentHoleData = holeData;

            // Clear previous hole
            ClearHole();

            // Position the hole
            transform.position = holeData.HolePosition;

            // Generate course geometry
            GenerateCourseGeometry(holeData);

            // Generate obstacles
            GenerateObstacles(holeData.Obstacles);

            // Generate decorations
            GenerateDecorations(holeData.Decorations);

            // Apply custom gravity if specified
            if (holeData.CustomGravity != 1f)
            {
                Physics.gravity = new Vector3(0, -9.81f * holeData.CustomGravity, 0);
            }
            else
            {
                Physics.gravity = new Vector3(0, -9.81f, 0);
            }

            // Setup flag animation
            if (flagCloth != null)
            {
                // Add cloth component or animator for flag waving
            }
        }

        private void ClearHole()
        {
            // Destroy all generated objects
            foreach (var obj in generatedObjects)
            {
                if (obj != null)
                    Destroy(obj);
            }
            generatedObjects.Clear();
            activeObstacles.Clear();

            // Reset gravity
            Physics.gravity = new Vector3(0, -9.81f, 0);
        }

        private void GenerateCourseGeometry(HoleData holeData)
        {
            // Generate fairway based on shape type
            if (holeData.Shape != null)
            {
                switch (holeData.Shape.Type)
                {
                    case ShapeType.Path:
                        GeneratePathFairway(holeData.Shape);
                        break;
                    case ShapeType.Rectangle:
                        GenerateRectangleFairway(holeData.Bounds);
                        break;
                    case ShapeType.Custom:
                        GenerateCustomFairway(holeData.Shape);
                        break;
                }
            }
            else
            {
                GenerateRectangleFairway(holeData.Bounds);
            }

            // Apply elevation
            if (holeData.Elevation != null && holeData.Elevation.Count > 0)
            {
                ApplyElevation(holeData.Elevation);
            }

            // Generate walls/boundaries
            GenerateBoundaryWalls(holeData.Bounds);
        }

        private void GeneratePathFairway(HoleShape shape)
        {
            if (shape.PathPoints == null || shape.PathPoints.Count < 2) return;

            // Create fairway mesh along the path
            GameObject fairway = new GameObject("Fairway_Path");
            fairway.transform.parent = transform;

            MeshFilter meshFilter = fairway.AddComponent<MeshFilter>();
            MeshRenderer meshRenderer = fairway.AddComponent<MeshRenderer>();
            MeshCollider meshCollider = fairway.AddComponent<MeshCollider>();

            // Generate path mesh
            Mesh mesh = GeneratePathMesh(shape.PathPoints, shape.Width);
            meshFilter.mesh = mesh;
            meshCollider.sharedMesh = mesh;

            // Apply grass material
            meshRenderer.material = Resources.Load<Material>("Materials/Grass");
            if (meshRenderer.material == null)
            {
                meshRenderer.material = new Material(Shader.Find("Standard"));
                meshRenderer.material.color = new Color(0.3f, 0.7f, 0.3f);
            }

            fairway.layer = LayerMask.NameToLayer("Ground");
            generatedObjects.Add(fairway);
        }

        private Mesh GeneratePathMesh(List<Vector3> points, float width)
        {
            List<Vector3> vertices = new List<Vector3>();
            List<int> triangles = new List<int>();
            List<Vector2> uvs = new List<Vector2>();

            float uvDistance = 0f;

            for (int i = 0; i < points.Count; i++)
            {
                Vector3 current = points[i];
                Vector3 direction;

                if (i < points.Count - 1)
                {
                    direction = (points[i + 1] - current).normalized;
                }
                else
                {
                    direction = (current - points[i - 1]).normalized;
                }

                Vector3 perpendicular = Vector3.Cross(direction, Vector3.up).normalized;

                // Add vertices on either side of the path
                vertices.Add(current - perpendicular * (width / 2));
                vertices.Add(current + perpendicular * (width / 2));

                // UVs
                uvs.Add(new Vector2(0, uvDistance));
                uvs.Add(new Vector2(1, uvDistance));

                if (i < points.Count - 1)
                {
                    uvDistance += Vector3.Distance(current, points[i + 1]);
                }

                // Create triangles
                if (i > 0)
                {
                    int baseIndex = (i - 1) * 2;
                    triangles.Add(baseIndex);
                    triangles.Add(baseIndex + 2);
                    triangles.Add(baseIndex + 1);

                    triangles.Add(baseIndex + 1);
                    triangles.Add(baseIndex + 2);
                    triangles.Add(baseIndex + 3);
                }
            }

            Mesh mesh = new Mesh();
            mesh.vertices = vertices.ToArray();
            mesh.triangles = triangles.ToArray();
            mesh.uv = uvs.ToArray();
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();

            return mesh;
        }

        private void GenerateRectangleFairway(Bounds bounds)
        {
            GameObject fairway = GameObject.CreatePrimitive(PrimitiveType.Plane);
            fairway.name = "Fairway_Rectangle";
            fairway.transform.parent = transform;

            Vector3 size = bounds.size;
            fairway.transform.position = bounds.center;
            fairway.transform.localScale = new Vector3(size.x / 10f, 1, size.z / 10f);

            // Apply material
            Renderer renderer = fairway.GetComponent<Renderer>();
            renderer.material = new Material(Shader.Find("Standard"));
            renderer.material.color = new Color(0.3f, 0.7f, 0.3f);

            fairway.layer = LayerMask.NameToLayer("Ground");
            generatedObjects.Add(fairway);
        }

        private void GenerateCustomFairway(HoleShape shape)
        {
            // Similar to path but uses shape points as boundary
            GeneratePathFairway(shape);
        }

        private void ApplyElevation(List<ElevationData> elevations)
        {
            foreach (var elevation in elevations)
            {
                GameObject elevationObj = null;

                switch (elevation.Type)
                {
                    case ElevationType.Hill:
                        elevationObj = CreateHill(elevation);
                        break;
                    case ElevationType.Valley:
                        elevationObj = CreateValley(elevation);
                        break;
                    case ElevationType.Slope:
                        elevationObj = CreateSlope(elevation);
                        break;
                    case ElevationType.Ramp:
                        elevationObj = CreateRamp(elevation);
                        break;
                }

                if (elevationObj != null)
                {
                    elevationObj.transform.parent = transform;
                    generatedObjects.Add(elevationObj);
                }
            }
        }

        private GameObject CreateHill(ElevationData data)
        {
            // Create a hemisphere mesh for the hill
            GameObject hill = new GameObject("Hill");

            MeshFilter meshFilter = hill.AddComponent<MeshFilter>();
            MeshRenderer meshRenderer = hill.AddComponent<MeshRenderer>();
            MeshCollider meshCollider = hill.AddComponent<MeshCollider>();

            // Generate hemisphere mesh
            Mesh mesh = CreateHemisphereMesh(data.Radius, data.Height, 16);
            meshFilter.mesh = mesh;
            meshCollider.sharedMesh = mesh;

            meshRenderer.material = new Material(Shader.Find("Standard"));
            meshRenderer.material.color = new Color(0.35f, 0.75f, 0.35f);

            hill.transform.position = data.Position;
            hill.layer = LayerMask.NameToLayer("Ground");

            return hill;
        }

        private GameObject CreateValley(ElevationData data)
        {
            // Inverted hemisphere
            GameObject valley = new GameObject("Valley");

            MeshFilter meshFilter = valley.AddComponent<MeshFilter>();
            MeshRenderer meshRenderer = valley.AddComponent<MeshRenderer>();
            MeshCollider meshCollider = valley.AddComponent<MeshCollider>();

            Mesh mesh = CreateHemisphereMesh(data.Radius, -data.Height, 16);
            meshFilter.mesh = mesh;
            meshCollider.sharedMesh = mesh;

            meshRenderer.material = new Material(Shader.Find("Standard"));
            meshRenderer.material.color = new Color(0.25f, 0.6f, 0.25f);

            valley.transform.position = data.Position;
            valley.layer = LayerMask.NameToLayer("Ground");

            return valley;
        }

        private GameObject CreateSlope(ElevationData data)
        {
            GameObject slope = GameObject.CreatePrimitive(PrimitiveType.Cube);
            slope.name = "Slope";

            slope.transform.position = data.Position;
            slope.transform.localScale = new Vector3(data.Radius * 2, 0.1f, data.Radius * 2);
            slope.transform.rotation = Quaternion.Euler(data.Height * 10f, 0, 0);

            Renderer renderer = slope.GetComponent<Renderer>();
            renderer.material = new Material(Shader.Find("Standard"));
            renderer.material.color = new Color(0.3f, 0.7f, 0.3f);

            slope.layer = LayerMask.NameToLayer("Ground");
            return slope;
        }

        private GameObject CreateRamp(ElevationData data)
        {
            return CreateSlope(data); // Similar implementation
        }

        private Mesh CreateHemisphereMesh(float radius, float height, int segments)
        {
            List<Vector3> vertices = new List<Vector3>();
            List<int> triangles = new List<int>();
            List<Vector2> uvs = new List<Vector2>();

            // Add center vertex
            vertices.Add(new Vector3(0, height, 0));
            uvs.Add(new Vector2(0.5f, 0.5f));

            // Generate vertices in concentric circles
            int rings = 8;
            for (int ring = 1; ring <= rings; ring++)
            {
                float ringRadius = radius * (ring / (float)rings);
                float ringHeight = height * (1 - (ring / (float)rings));

                for (int seg = 0; seg < segments; seg++)
                {
                    float angle = seg * 2 * Mathf.PI / segments;
                    float x = ringRadius * Mathf.Cos(angle);
                    float z = ringRadius * Mathf.Sin(angle);

                    vertices.Add(new Vector3(x, ringHeight, z));
                    uvs.Add(new Vector2(0.5f + x / (2 * radius), 0.5f + z / (2 * radius)));
                }
            }

            // Generate triangles
            // Center to first ring
            for (int seg = 0; seg < segments; seg++)
            {
                int next = (seg + 1) % segments;
                triangles.Add(0);
                triangles.Add(1 + next);
                triangles.Add(1 + seg);
            }

            // Between rings
            for (int ring = 0; ring < rings - 1; ring++)
            {
                int ringStart = 1 + ring * segments;
                int nextRingStart = ringStart + segments;

                for (int seg = 0; seg < segments; seg++)
                {
                    int next = (seg + 1) % segments;

                    triangles.Add(ringStart + seg);
                    triangles.Add(nextRingStart + next);
                    triangles.Add(nextRingStart + seg);

                    triangles.Add(ringStart + seg);
                    triangles.Add(ringStart + next);
                    triangles.Add(nextRingStart + next);
                }
            }

            Mesh mesh = new Mesh();
            mesh.vertices = vertices.ToArray();
            mesh.triangles = triangles.ToArray();
            mesh.uv = uvs.ToArray();
            mesh.RecalculateNormals();

            return mesh;
        }

        private void GenerateBoundaryWalls(Bounds bounds)
        {
            float wallHeight = 0.15f;
            float wallThickness = 0.1f;

            Vector3 size = bounds.size;
            Vector3 center = bounds.center;

            // Create four walls
            CreateWall(new Vector3(center.x, wallHeight / 2, bounds.min.z - wallThickness / 2),
                      new Vector3(size.x + wallThickness * 2, wallHeight, wallThickness), "Wall_North");

            CreateWall(new Vector3(center.x, wallHeight / 2, bounds.max.z + wallThickness / 2),
                      new Vector3(size.x + wallThickness * 2, wallHeight, wallThickness), "Wall_South");

            CreateWall(new Vector3(bounds.min.x - wallThickness / 2, wallHeight / 2, center.z),
                      new Vector3(wallThickness, wallHeight, size.z), "Wall_West");

            CreateWall(new Vector3(bounds.max.x + wallThickness / 2, wallHeight / 2, center.z),
                      new Vector3(wallThickness, wallHeight, size.z), "Wall_East");
        }

        private void CreateWall(Vector3 position, Vector3 size, string name)
        {
            GameObject wall = GameObject.CreatePrimitive(PrimitiveType.Cube);
            wall.name = name;
            wall.transform.parent = transform;
            wall.transform.position = position;
            wall.transform.localScale = size;

            Renderer renderer = wall.GetComponent<Renderer>();
            renderer.material = new Material(Shader.Find("Standard"));
            renderer.material.color = new Color(0.5f, 0.35f, 0.2f); // Brown wood color

            wall.layer = LayerMask.NameToLayer("Obstacle");
            generatedObjects.Add(wall);
        }

        private void GenerateObstacles(List<ObstacleData> obstacles)
        {
            foreach (var obstacleData in obstacles)
            {
                GameObject obstacle = ObstacleFactory.CreateObstacle(obstacleData);
                if (obstacle != null)
                {
                    obstacle.transform.parent = transform;
                    obstacle.transform.position = obstacleData.Position;
                    obstacle.transform.eulerAngles = obstacleData.Rotation;
                    obstacle.transform.localScale = obstacleData.Scale;

                    ObstacleController controller = obstacle.GetComponent<ObstacleController>();
                    if (controller != null)
                    {
                        activeObstacles.Add(controller);
                    }

                    generatedObjects.Add(obstacle);
                }
            }
        }

        private void GenerateDecorations(List<DecorationData> decorations)
        {
            foreach (var decorationData in decorations)
            {
                GameObject decoration = DecorationFactory.CreateDecoration(decorationData);
                if (decoration != null)
                {
                    decoration.transform.parent = transform;
                    decoration.transform.position = decorationData.Position;
                    decoration.transform.eulerAngles = decorationData.Rotation;
                    decoration.transform.localScale = Vector3.one * decorationData.Scale;

                    generatedObjects.Add(decoration);
                }
            }
        }

        public HoleData GetCurrentHoleData() => currentHoleData;

        private void OnTriggerEnter(Collider other)
        {
            if (other.CompareTag("Ball"))
            {
                // Play sound effect
                if (audioSource != null && ballInHoleClip != null)
                {
                    audioSource.PlayOneShot(ballInHoleClip);
                }

                // Play particles
                if (holeParticles != null)
                {
                    holeParticles.Play();
                }
            }
        }
    }
}
