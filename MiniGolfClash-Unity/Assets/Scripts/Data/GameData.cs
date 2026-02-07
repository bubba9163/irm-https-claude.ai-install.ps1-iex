using UnityEngine;
using System;
using System.Collections.Generic;

namespace MiniGolfClash.Data
{
    #region Course Data

    [CreateAssetMenu(fileName = "NewCourse", menuName = "Mini Golf/Course Data")]
    public class CourseData : ScriptableObject
    {
        public string CourseName;
        public string Description;
        public Sprite Thumbnail;
        public CourseDifficulty Difficulty;
        public int UnlockLevel;
        public int EntryFee;
        public int MaxReward;
        public CourseTheme Theme;
        public List<HoleData> Holes = new List<HoleData>();

        public int TotalPar
        {
            get
            {
                int total = 0;
                foreach (var hole in Holes)
                    total += hole.Par;
                return total;
            }
        }
    }

    [Serializable]
    public class HoleData
    {
        public string HoleName;
        public int HoleNumber;
        public int Par;
        public Vector3 StartPosition;
        public Vector3 HolePosition;
        public Bounds Bounds;
        public List<ObstacleData> Obstacles = new List<ObstacleData>();
        public List<DecorationData> Decorations = new List<DecorationData>();
        public HoleShape Shape;
        public List<ElevationData> Elevation = new List<ElevationData>();
        public float CustomGravity = 1f; // For space levels
    }

    [Serializable]
    public class HoleShape
    {
        public ShapeType Type;
        public float Width;
        public List<Vector3> PathPoints = new List<Vector3>();
    }

    [Serializable]
    public class ObstacleData
    {
        public ObstacleType Type;
        public Vector3 Position;
        public Vector3 Rotation;
        public Vector3 Scale = Vector3.one;
        public ObstacleSettings Settings;
    }

    [Serializable]
    public class ObstacleSettings
    {
        // Windmill
        public float BladeSpeed = 1f;

        // Bumper
        public float BounceForce = 10f;
        public Color BumperColor = Color.red;

        // Moving platform
        public List<Vector3> PathPoints = new List<Vector3>();
        public float MoveSpeed = 1f;

        // Portal
        public Vector3 ExitPosition;

        // Hazards
        public float DamageMultiplier = 1f;
    }

    [Serializable]
    public class DecorationData
    {
        public DecorationType Type;
        public Vector3 Position;
        public Vector3 Rotation;
        public float Scale = 1f;
        public Color TintColor = Color.white;
        public bool Animated = false;
    }

    [Serializable]
    public class ElevationData
    {
        public ElevationType Type;
        public Vector3 Position;
        public float Radius;
        public float Height;
    }

    public enum CourseDifficulty
    {
        Easy,
        Medium,
        Hard,
        Expert
    }

    public enum CourseTheme
    {
        Nature,
        Village,
        Prehistoric,
        Medieval,
        Carnival,
        Pirate,
        Space,
        Volcanic
    }

    public enum ShapeType
    {
        Rectangle,
        Path,
        Custom,
        Ship
    }

    public enum ObstacleType
    {
        Wall,
        Ramp,
        Bumper,
        Windmill,
        Loop,
        Bridge,
        Tunnel,
        Pipe,
        SandTrap,
        WaterHazard,
        Clown,
        Castle,
        Dinosaur,
        Rock,
        Log,
        Skull,
        Tentacle,
        Whirlpool,
        Dragon,
        Fountain,
        Knight,
        Moat,
        LavaStream,
        FireGeyser,
        Crater,
        Asteroid,
        BlackHole,
        LaunchPad,
        AlienPlant,
        Geyser,
        Portal,
        Forcefield
    }

    public enum DecorationType
    {
        Tree,
        Flower,
        Bush,
        Rock,
        Mushroom,
        Tulip,
        PalmTree,
        Fern,
        Volcano,
        Fence,
        Bench,
        Lamppost,
        Balloon,
        Tent,
        Torch,
        Banner,
        Tower,
        Treasure,
        Anchor,
        Barrel,
        Bones,
        Shipwreck,
        Astronaut,
        Spaceship,
        Satellite,
        AlienCrystal,
        UFO
    }

    public enum ElevationType
    {
        Hill,
        Valley,
        Slope,
        Ramp
    }

    #endregion

    #region Club Data

    [CreateAssetMenu(fileName = "NewClub", menuName = "Mini Golf/Club Data")]
    public class ClubData : ScriptableObject
    {
        public string ClubName;
        public string Description;
        public Sprite Icon;
        public ClubRarity Rarity;

        [Header("Stats")]
        [Range(0.5f, 2f)] public float PowerMultiplier = 1f;
        [Range(0f, 1f)] public float Accuracy = 0.9f;
        [Range(0f, 1f)] public float Spin = 0.5f;
        [Range(0f, 1f)] public float Control = 0.8f;

        [Header("Upgrades")]
        public int CurrentLevel = 1;
        public int MaxLevel = 10;
        public int CardsRequired = 10;
        public int CardsOwned = 0;
        public int UpgradeCost = 100;

        [Header("Visual")]
        public GameObject ClubPrefab;
        public Color ClubColor = Color.white;

        public float GetUpgradedPower()
        {
            return PowerMultiplier + (CurrentLevel - 1) * 0.05f;
        }

        public float GetUpgradedAccuracy()
        {
            return Mathf.Min(1f, Accuracy + (CurrentLevel - 1) * 0.02f);
        }

        public bool CanUpgrade()
        {
            return CurrentLevel < MaxLevel && CardsOwned >= CardsRequired;
        }

        public void Upgrade()
        {
            if (CanUpgrade())
            {
                CardsOwned -= CardsRequired;
                CurrentLevel++;
                CardsRequired = Mathf.RoundToInt(CardsRequired * 1.5f);
                UpgradeCost = Mathf.RoundToInt(UpgradeCost * 1.3f);
            }
        }
    }

    public enum ClubRarity
    {
        Common,
        Rare,
        Epic,
        Legendary
    }

    #endregion

    #region Power-Up Data

    [CreateAssetMenu(fileName = "NewPowerUp", menuName = "Mini Golf/PowerUp Data")]
    public class PowerUpData : ScriptableObject
    {
        public string PowerUpName;
        public string Description;
        public Sprite Icon;
        public PowerUpType Type;
        public float Duration = 5f;

        [Header("Effects")]
        public float PowerMultiplier = 1f;
        public float FrictionMultiplier = 1f;
        public float SizeMultiplier = 1f;
        public bool Magnet = false;
        public float MagnetRange = 2f;
        public bool GhostBall = false; // Pass through obstacles
        public bool MultiShot = false;
        public int ExtraShots = 0;

        [Header("Visual")]
        public GameObject EffectPrefab;
        public Color EffectColor = Color.white;
    }

    public enum PowerUpType
    {
        PowerBoost,     // Increased power
        Precision,      // Better accuracy
        IceBall,        // Slides further
        StickyBall,     // Stops faster
        MagnetBall,     // Attracts to hole
        GhostBall,      // Pass through obstacles
        MultiBall,      // Split into multiple
        GiantBall,      // Bigger ball
        TimeSlow,       // Slow motion
        Mulligan        // Free retry
    }

    #endregion

    #region Player Data

    [Serializable]
    public class PlayerData
    {
        public string PlayerId;
        public string PlayerName;
        public bool IsAI;
        public int AILevel; // 1-10 difficulty

        [Header("Currency")]
        public int Coins;
        public int Gems;

        [Header("Progression")]
        public int Level;
        public int Experience;
        public int TrophyCount;
        public int WinCount;
        public int MatchesPlayed;

        [Header("Equipped Items")]
        public ClubData EquippedClub;
        public Color BallColor = Color.white;
        public int BallSkinId;

        [Header("Current Game")]
        public int CurrentHoleStrokes;
        public Vector3 LastBallPosition;
        public Vector3 PreviousBallPosition;

        [Header("Inventory")]
        public List<ClubData> OwnedClubs = new List<ClubData>();
        public List<PowerUpData> OwnedPowerUps = new List<PowerUpData>();
        public List<int> OwnedBallSkins = new List<int>();

        public void AddExperience(int amount)
        {
            Experience += amount;
            int xpRequired = GetXPForNextLevel();

            while (Experience >= xpRequired)
            {
                Experience -= xpRequired;
                Level++;
                xpRequired = GetXPForNextLevel();
            }
        }

        public int GetXPForNextLevel()
        {
            return 100 + (Level * 50);
        }

        public float GetLevelProgress()
        {
            return (float)Experience / GetXPForNextLevel();
        }

        public static PlayerData CreateAI(int difficulty, string name)
        {
            return new PlayerData
            {
                PlayerId = System.Guid.NewGuid().ToString(),
                PlayerName = name,
                IsAI = true,
                AILevel = difficulty,
                BallColor = Random.ColorHSV(0f, 1f, 0.5f, 1f, 0.7f, 1f)
            };
        }
    }

    #endregion

    #region Gift Box Data

    [Serializable]
    public class GiftBoxData
    {
        public string BoxId;
        public GiftBoxRarity Rarity;
        public DateTime UnlockTime;
        public bool IsUnlocking;
        public bool IsReady;

        [Header("Contents")]
        public int CoinsMin;
        public int CoinsMax;
        public int GemsMin;
        public int GemsMax;
        public int CardsMin;
        public int CardsMax;
        public float RareCardChance;
        public float EpicCardChance;
        public float LegendaryCardChance;

        public TimeSpan GetTimeRemaining()
        {
            if (!IsUnlocking) return TimeSpan.Zero;
            return UnlockTime - DateTime.Now;
        }

        public bool CanOpen()
        {
            return IsReady || (IsUnlocking && DateTime.Now >= UnlockTime);
        }

        public GiftBoxContents Open()
        {
            if (!CanOpen()) return null;

            GiftBoxContents contents = new GiftBoxContents
            {
                Coins = UnityEngine.Random.Range(CoinsMin, CoinsMax + 1),
                Gems = UnityEngine.Random.Range(GemsMin, GemsMax + 1),
                Cards = new List<CardReward>()
            };

            int cardCount = UnityEngine.Random.Range(CardsMin, CardsMax + 1);
            for (int i = 0; i < cardCount; i++)
            {
                ClubRarity rarity = ClubRarity.Common;
                float roll = UnityEngine.Random.value;

                if (roll < LegendaryCardChance)
                    rarity = ClubRarity.Legendary;
                else if (roll < EpicCardChance)
                    rarity = ClubRarity.Epic;
                else if (roll < RareCardChance)
                    rarity = ClubRarity.Rare;

                contents.Cards.Add(new CardReward { Rarity = rarity, Count = 1 });
            }

            return contents;
        }

        public static GiftBoxData Create(GiftBoxRarity rarity)
        {
            GiftBoxData box = new GiftBoxData
            {
                BoxId = System.Guid.NewGuid().ToString(),
                Rarity = rarity,
                IsUnlocking = false,
                IsReady = false
            };

            switch (rarity)
            {
                case GiftBoxRarity.Common:
                    box.CoinsMin = 50; box.CoinsMax = 100;
                    box.GemsMin = 0; box.GemsMax = 2;
                    box.CardsMin = 2; box.CardsMax = 4;
                    box.RareCardChance = 0.1f;
                    break;
                case GiftBoxRarity.Rare:
                    box.CoinsMin = 100; box.CoinsMax = 250;
                    box.GemsMin = 2; box.GemsMax = 5;
                    box.CardsMin = 4; box.CardsMax = 8;
                    box.RareCardChance = 0.3f;
                    box.EpicCardChance = 0.1f;
                    break;
                case GiftBoxRarity.Epic:
                    box.CoinsMin = 250; box.CoinsMax = 500;
                    box.GemsMin = 5; box.GemsMax = 15;
                    box.CardsMin = 8; box.CardsMax = 15;
                    box.RareCardChance = 0.5f;
                    box.EpicCardChance = 0.25f;
                    box.LegendaryCardChance = 0.05f;
                    break;
                case GiftBoxRarity.Legendary:
                    box.CoinsMin = 500; box.CoinsMax = 1000;
                    box.GemsMin = 15; box.GemsMax = 30;
                    box.CardsMin = 15; box.CardsMax = 25;
                    box.RareCardChance = 0.7f;
                    box.EpicCardChance = 0.4f;
                    box.LegendaryCardChance = 0.15f;
                    break;
            }

            return box;
        }
    }

    public enum GiftBoxRarity
    {
        Common,     // 3 hour unlock
        Rare,       // 8 hour unlock
        Epic,       // 12 hour unlock
        Legendary   // 24 hour unlock
    }

    [Serializable]
    public class GiftBoxContents
    {
        public int Coins;
        public int Gems;
        public List<CardReward> Cards;
    }

    [Serializable]
    public class CardReward
    {
        public ClubRarity Rarity;
        public int Count;
        public ClubData Club; // Specific club if applicable
    }

    #endregion

    #region Surface Types

    public enum SurfaceTypeEnum
    {
        Grass,
        Sand,
        Ice,
        Rubber,
        Wood,
        Metal,
        Water,
        Lava
    }

    public class SurfaceType : MonoBehaviour
    {
        public SurfaceTypeEnum Type = SurfaceTypeEnum.Grass;
        public float FrictionMultiplier = 1f;
        public float BounceMultiplier = 1f;
    }

    public class SpeedBoost : MonoBehaviour
    {
        public Vector3 BoostDirection = Vector3.forward;
        public float BoostStrength = 10f;
    }

    public class PowerUpPickup : MonoBehaviour
    {
        public PowerUpData PowerUp;

        public void Collect(BallController ball)
        {
            if (PowerUp != null)
            {
                ball.ApplyPowerUp(PowerUp);
            }
            Destroy(gameObject);
        }
    }

    #endregion
}
