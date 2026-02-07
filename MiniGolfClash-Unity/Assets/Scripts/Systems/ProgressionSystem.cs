using UnityEngine;
using UnityEngine.Events;
using System;
using System.Collections.Generic;
using MiniGolfClash.Data;

namespace MiniGolfClash.Systems
{
    /// <summary>
    /// Handles player progression, XP, levels, and rewards.
    /// Every game awards XP, winners get bonus XP and items.
    /// </summary>
    public class ProgressionSystem : MonoBehaviour
    {
        public static ProgressionSystem Instance { get; private set; }

        [Header("XP Settings")]
        [SerializeField] private int baseXPPerGame = 50;
        [SerializeField] private int xpPerHole = 5;
        [SerializeField] private int xpPerUnderPar = 15;
        [SerializeField] private int winBonusXP = 100;
        [SerializeField] private int tieBonusXP = 50;
        [SerializeField] private float difficultyXPMultiplier = 0.25f; // 25% more per difficulty level

        [Header("Level Progression")]
        [SerializeField] private int baseXPForLevel = 100;
        [SerializeField] private float levelXPGrowth = 1.5f;
        [SerializeField] private int maxLevel = 100;

        [Header("Gift Box Settings")]
        [SerializeField] private int maxGiftBoxSlots = 4;
        [SerializeField] private float[] giftBoxUnlockTimes = { 3f, 8f, 12f, 24f }; // hours by rarity

        // Current player data
        private PlayerData currentPlayer;
        private List<ActiveBoost> activeBoosts = new List<ActiveBoost>();
        private List<GiftBoxData> giftBoxQueue = new List<GiftBoxData>();

        // Level unlock rewards
        private Dictionary<int, LevelReward> levelRewards;

        // Events
        public UnityEvent<int, int> OnXPGained; // current XP, total gained
        public UnityEvent<int> OnLevelUp;
        public UnityEvent<LevelReward> OnLevelRewardUnlocked;
        public UnityEvent<GiftBoxData> OnGiftBoxReady;
        public UnityEvent<ActiveBoost> OnBoostActivated;
        public UnityEvent<ActiveBoost> OnBoostExpired;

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
        }

        private void Start()
        {
            LoadPlayerData();
            InitializeLevelRewards();
            StartCoroutine(CheckBoostsRoutine());
            StartCoroutine(CheckGiftBoxesRoutine());
        }

        #region XP & Levels

        /// <summary>
        /// Award XP for completing a game
        /// </summary>
        public XPBreakdown AwardGameXP(GameResult result)
        {
            XPBreakdown breakdown = new XPBreakdown();

            // Base XP for playing
            breakdown.baseXP = baseXPPerGame;

            // XP per hole completed
            breakdown.holeXP = result.holesCompleted * xpPerHole;

            // Bonus for under par performance
            if (result.totalScore < result.coursePar)
            {
                breakdown.underParXP = (result.coursePar - result.totalScore) * xpPerUnderPar;
            }

            // Win/Tie bonus
            if (result.won)
            {
                breakdown.winBonusXP = winBonusXP;
            }
            else if (result.tied)
            {
                breakdown.winBonusXP = tieBonusXP;
            }

            // Difficulty multiplier
            float diffMultiplier = 1f + ((int)result.difficulty * difficultyXPMultiplier);
            breakdown.difficultyMultiplier = diffMultiplier;

            // Apply active XP boost
            float boostMultiplier = GetActiveBoostMultiplier(BoostType.XPMultiplier);
            breakdown.boostMultiplier = boostMultiplier;

            // Calculate total
            int baseTotal = breakdown.baseXP + breakdown.holeXP + breakdown.underParXP + breakdown.winBonusXP;
            breakdown.totalXP = Mathf.RoundToInt(baseTotal * diffMultiplier * boostMultiplier);

            // Apply XP to player
            int previousLevel = currentPlayer.Level;
            currentPlayer.AddExperience(breakdown.totalXP);

            OnXPGained?.Invoke(currentPlayer.Experience, breakdown.totalXP);

            // Check for level up
            if (currentPlayer.Level > previousLevel)
            {
                for (int level = previousLevel + 1; level <= currentPlayer.Level; level++)
                {
                    OnLevelUp?.Invoke(level);
                    GrantLevelReward(level);
                }
            }

            SavePlayerData();
            return breakdown;
        }

        /// <summary>
        /// Get XP required for a specific level
        /// </summary>
        public int GetXPForLevel(int level)
        {
            return Mathf.RoundToInt(baseXPForLevel * Mathf.Pow(levelXPGrowth, level - 1));
        }

        /// <summary>
        /// Get total XP needed from level 1 to target level
        /// </summary>
        public int GetTotalXPForLevel(int targetLevel)
        {
            int total = 0;
            for (int i = 1; i < targetLevel; i++)
            {
                total += GetXPForLevel(i);
            }
            return total;
        }

        /// <summary>
        /// Get progress to next level (0-1)
        /// </summary>
        public float GetLevelProgress()
        {
            int xpForCurrentLevel = GetXPForLevel(currentPlayer.Level);
            return (float)currentPlayer.Experience / xpForCurrentLevel;
        }

        #endregion

        #region Level Rewards

        private void InitializeLevelRewards()
        {
            levelRewards = new Dictionary<int, LevelReward>();

            // Define rewards for each level
            // Every level gets something!
            for (int level = 2; level <= maxLevel; level++)
            {
                LevelReward reward = new LevelReward { level = level };

                // Coins every level
                reward.coins = 100 + (level * 25);

                // Gems every 5 levels
                if (level % 5 == 0)
                {
                    reward.gems = 10 + (level / 5) * 5;
                }

                // Unlock new course at specific levels
                switch (level)
                {
                    case 3:
                        reward.unlockedCourseId = "windmill_valley";
                        reward.unlockedCourseName = "Windmill Valley";
                        break;
                    case 5:
                        reward.unlockedCourseId = "dino_park";
                        reward.unlockedCourseName = "Dino Park";
                        break;
                    case 8:
                        reward.unlockedCourseId = "fantasy_castle";
                        reward.unlockedCourseName = "Fantasy Castle";
                        break;
                    case 10:
                        reward.unlockedCourseId = "circus_fun";
                        reward.unlockedCourseName = "Circus Fun";
                        reward.gems = 25; // Bonus gems at level 10
                        break;
                    case 15:
                        reward.unlockedCourseId = "pirate_bay";
                        reward.unlockedCourseName = "Pirate Bay";
                        break;
                    case 20:
                        reward.unlockedCourseId = "space_odyssey";
                        reward.unlockedCourseName = "Space Odyssey";
                        reward.gems = 50;
                        break;
                    case 25:
                        reward.unlockedCourseId = "inferno_island";
                        reward.unlockedCourseName = "Inferno Island";
                        reward.legendaryChest = true;
                        break;
                }

                // Club cards periodically
                if (level % 3 == 0)
                {
                    reward.clubCards = 2 + (level / 10);
                    reward.clubCardRarity = level < 10 ? ClubRarity.Common :
                                           level < 20 ? ClubRarity.Rare :
                                           level < 30 ? ClubRarity.Epic : ClubRarity.Legendary;
                }

                // Power-ups
                if (level % 4 == 0)
                {
                    reward.powerUpCount = 1 + (level / 15);
                }

                // Special ball unlocks
                if (level % 10 == 0)
                {
                    reward.ballSkinId = level / 10;
                }

                // Extra gift slot
                if (level == 15 || level == 30)
                {
                    reward.extraGiftSlot = true;
                }

                levelRewards[level] = reward;
            }
        }

        private void GrantLevelReward(int level)
        {
            if (!levelRewards.TryGetValue(level, out LevelReward reward))
                return;

            // Grant coins
            currentPlayer.Coins += reward.coins;

            // Grant gems
            currentPlayer.Gems += reward.gems;

            // Unlock course
            if (!string.IsNullOrEmpty(reward.unlockedCourseId))
            {
                // Track unlocked course
                PlayerPrefs.SetInt($"Course_Unlocked_{reward.unlockedCourseId}", 1);
            }

            // Grant club cards
            if (reward.clubCards > 0)
            {
                // TODO: Add cards to appropriate club
            }

            // Grant power-ups
            if (reward.powerUpCount > 0)
            {
                // TODO: Add to power-up inventory
            }

            // Unlock ball skin
            if (reward.ballSkinId > 0 && !currentPlayer.OwnedBallSkins.Contains(reward.ballSkinId))
            {
                currentPlayer.OwnedBallSkins.Add(reward.ballSkinId);
            }

            // Extra gift slot
            if (reward.extraGiftSlot)
            {
                maxGiftBoxSlots++;
            }

            // Legendary chest
            if (reward.legendaryChest)
            {
                AddGiftBox(GiftBoxRarity.Legendary);
            }

            OnLevelRewardUnlocked?.Invoke(reward);
            SavePlayerData();
        }

        public LevelReward GetLevelReward(int level)
        {
            levelRewards.TryGetValue(level, out LevelReward reward);
            return reward;
        }

        #endregion

        #region Gift Boxes

        /// <summary>
        /// Start a gift box unlock timer after winning a match
        /// </summary>
        public void StartGiftBoxTimer()
        {
            // Determine rarity based on probability
            GiftBoxRarity rarity = DetermineGiftBoxRarity();
            AddGiftBox(rarity);
        }

        public void AddGiftBox(GiftBoxRarity rarity)
        {
            if (giftBoxQueue.Count >= maxGiftBoxSlots)
            {
                Debug.Log("Gift box slots full!");
                return;
            }

            GiftBoxData box = GiftBoxData.Create(rarity);
            giftBoxQueue.Add(box);

            // Start unlocking if this is the first box or others are ready
            CheckStartUnlocking();

            SavePlayerData();
        }

        private void CheckStartUnlocking()
        {
            // Find first box not unlocking
            foreach (var box in giftBoxQueue)
            {
                if (!box.IsUnlocking && !box.IsReady)
                {
                    StartUnlocking(box);
                    break;
                }
            }
        }

        private void StartUnlocking(GiftBoxData box)
        {
            float hours = giftBoxUnlockTimes[(int)box.Rarity];
            box.UnlockTime = DateTime.UtcNow.AddHours(hours);
            box.IsUnlocking = true;
        }

        public bool OpenGiftBox(GiftBoxData box)
        {
            if (!box.CanOpen()) return false;

            GiftBoxContents contents = box.Open();

            // Grant rewards
            currentPlayer.Coins += contents.Coins;
            currentPlayer.Gems += contents.Gems;

            foreach (var card in contents.Cards)
            {
                // Add club cards to inventory
                // TODO: Implement
            }

            // Remove from queue
            giftBoxQueue.Remove(box);

            // Start next unlock
            CheckStartUnlocking();

            SavePlayerData();
            return true;
        }

        public void SpeedUpUnlock(GiftBoxData box, int gemCost)
        {
            if (currentPlayer.Gems < gemCost) return;

            currentPlayer.Gems -= gemCost;
            box.IsReady = true;
            box.IsUnlocking = false;

            OnGiftBoxReady?.Invoke(box);
            SavePlayerData();
        }

        public int GetSpeedUpCost(GiftBoxData box)
        {
            TimeSpan remaining = box.GetTimeRemaining();
            // 1 gem per 10 minutes
            return Mathf.Max(1, Mathf.CeilToInt((float)remaining.TotalMinutes / 10f));
        }

        private GiftBoxRarity DetermineGiftBoxRarity()
        {
            float roll = UnityEngine.Random.value;
            if (roll < 0.5f) return GiftBoxRarity.Common;
            if (roll < 0.8f) return GiftBoxRarity.Rare;
            if (roll < 0.95f) return GiftBoxRarity.Epic;
            return GiftBoxRarity.Legendary;
        }

        public List<GiftBoxData> GetGiftBoxes() => new List<GiftBoxData>(giftBoxQueue);
        public int GetMaxGiftSlots() => maxGiftBoxSlots;

        #endregion

        #region Boosts

        public void AddActiveBoost(ActiveBoost boost)
        {
            // Check if same type boost exists
            ActiveBoost existing = activeBoosts.Find(b => b.BoostType == boost.BoostType);
            if (existing != null)
            {
                // Extend duration instead of stacking
                if (!existing.IsPermanent && !boost.IsPermanent)
                {
                    TimeSpan extension = boost.ExpiresAt - DateTime.UtcNow;
                    existing.ExpiresAt = existing.ExpiresAt.Add(extension);
                }
            }
            else
            {
                activeBoosts.Add(boost);
            }

            OnBoostActivated?.Invoke(boost);
            SavePlayerData();
        }

        public float GetActiveBoostMultiplier(BoostType type)
        {
            float multiplier = 1f;

            foreach (var boost in activeBoosts)
            {
                if (boost.BoostType == type && boost.IsActive)
                {
                    multiplier *= boost.Multiplier;
                }
            }

            return multiplier;
        }

        public bool HasActiveBoost(BoostType type)
        {
            return activeBoosts.Exists(b => b.BoostType == type && b.IsActive);
        }

        public List<ActiveBoost> GetActiveBoosts() => activeBoosts.FindAll(b => b.IsActive);

        private System.Collections.IEnumerator CheckBoostsRoutine()
        {
            while (true)
            {
                yield return new WaitForSeconds(60f); // Check every minute

                for (int i = activeBoosts.Count - 1; i >= 0; i--)
                {
                    if (!activeBoosts[i].IsActive)
                    {
                        OnBoostExpired?.Invoke(activeBoosts[i]);
                        activeBoosts.RemoveAt(i);
                    }
                }
            }
        }

        private System.Collections.IEnumerator CheckGiftBoxesRoutine()
        {
            while (true)
            {
                yield return new WaitForSeconds(30f); // Check every 30 seconds

                foreach (var box in giftBoxQueue)
                {
                    if (box.IsUnlocking && box.CanOpen() && !box.IsReady)
                    {
                        box.IsReady = true;
                        OnGiftBoxReady?.Invoke(box);
                    }
                }
            }
        }

        #endregion

        #region Player Data

        public PlayerData GetCurrentPlayer() => currentPlayer;

        public void LoadPlayerData()
        {
            // Load from PlayerPrefs (replace with proper save system)
            currentPlayer = new PlayerData
            {
                PlayerId = PlayerPrefs.GetString("PlayerId", Guid.NewGuid().ToString()),
                PlayerName = PlayerPrefs.GetString("PlayerName", "Player"),
                Level = PlayerPrefs.GetInt("PlayerLevel", 1),
                Experience = PlayerPrefs.GetInt("PlayerXP", 0),
                Coins = PlayerPrefs.GetInt("PlayerCoins", 500),
                Gems = PlayerPrefs.GetInt("PlayerGems", 50),
                TrophyCount = PlayerPrefs.GetInt("PlayerTrophies", 0),
                WinCount = PlayerPrefs.GetInt("PlayerWins", 0),
                MatchesPlayed = PlayerPrefs.GetInt("PlayerMatches", 0)
            };

            // Load owned ball skins
            string ballsJson = PlayerPrefs.GetString("OwnedBalls", "[]");
            // TODO: Deserialize

            // Load active boosts
            string boostsJson = PlayerPrefs.GetString("ActiveBoosts", "[]");
            // TODO: Deserialize

            // Load gift boxes
            string giftsJson = PlayerPrefs.GetString("GiftBoxes", "[]");
            // TODO: Deserialize
        }

        public void SavePlayerData()
        {
            if (currentPlayer == null) return;

            PlayerPrefs.SetString("PlayerId", currentPlayer.PlayerId);
            PlayerPrefs.SetString("PlayerName", currentPlayer.PlayerName);
            PlayerPrefs.SetInt("PlayerLevel", currentPlayer.Level);
            PlayerPrefs.SetInt("PlayerXP", currentPlayer.Experience);
            PlayerPrefs.SetInt("PlayerCoins", currentPlayer.Coins);
            PlayerPrefs.SetInt("PlayerGems", currentPlayer.Gems);
            PlayerPrefs.SetInt("PlayerTrophies", currentPlayer.TrophyCount);
            PlayerPrefs.SetInt("PlayerWins", currentPlayer.WinCount);
            PlayerPrefs.SetInt("PlayerMatches", currentPlayer.MatchesPlayed);

            // Save collections as JSON
            // TODO: Serialize and save

            PlayerPrefs.Save();
        }

        public void SetPlayerName(string name)
        {
            currentPlayer.PlayerName = name;
            SavePlayerData();
        }

        #endregion
    }

    #region Data Classes

    [Serializable]
    public class XPBreakdown
    {
        public int baseXP;
        public int holeXP;
        public int underParXP;
        public int winBonusXP;
        public float difficultyMultiplier;
        public float boostMultiplier;
        public int totalXP;
    }

    [Serializable]
    public class GameResult
    {
        public int holesCompleted;
        public int totalScore;
        public int coursePar;
        public bool won;
        public bool tied;
        public CourseDifficulty difficulty;
    }

    [Serializable]
    public class LevelReward
    {
        public int level;
        public int coins;
        public int gems;
        public string unlockedCourseId;
        public string unlockedCourseName;
        public int clubCards;
        public ClubRarity clubCardRarity;
        public int powerUpCount;
        public int ballSkinId;
        public bool extraGiftSlot;
        public bool legendaryChest;
    }

    #endregion
}
