using UnityEngine;
using UnityEngine.Events;
using System;
using System.Collections.Generic;
using MiniGolfClash.Data;

namespace MiniGolfClash.Systems
{
    /// <summary>
    /// Handles asynchronous turn-based multiplayer gameplay.
    /// Players take turns at their own pace - no need to be online simultaneously.
    /// </summary>
    public class AsyncMultiplayerManager : MonoBehaviour
    {
        public static AsyncMultiplayerManager Instance { get; private set; }

        [Header("Match Settings")]
        [SerializeField] private float turnExpirationHours = 24f;
        [SerializeField] private int maxActiveMatches = 10;
        [SerializeField] private int maxPendingChallenges = 5;

        // Active matches for current player
        private List<AsyncMatch> activeMatches = new List<AsyncMatch>();
        private List<MatchChallenge> pendingChallenges = new List<MatchChallenge>();
        private List<MatchChallenge> receivedChallenges = new List<MatchChallenge>();

        // Events
        public UnityEvent<AsyncMatch> OnMatchCreated;
        public UnityEvent<AsyncMatch> OnMatchUpdated;
        public UnityEvent<AsyncMatch> OnMatchCompleted;
        public UnityEvent<MatchChallenge> OnChallengeReceived;
        public UnityEvent<AsyncMatch> OnYourTurn;
        public UnityEvent<MatchReward> OnRewardEarned;

        private string localPlayerId;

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
            localPlayerId = GetLocalPlayerId();
            LoadActiveMatches();
            CheckForUpdates();
        }

        #region Match Creation

        /// <summary>
        /// Create a match against a random opponent
        /// </summary>
        public AsyncMatch CreateRandomMatch(CourseData course)
        {
            if (activeMatches.Count >= maxActiveMatches)
            {
                Debug.LogWarning("Maximum active matches reached!");
                return null;
            }

            AsyncMatch match = new AsyncMatch
            {
                MatchId = GenerateMatchId(),
                CourseId = course.name,
                CourseName = course.CourseName,
                CreatedTime = DateTime.UtcNow,
                Status = MatchStatus.WaitingForOpponent,
                Player1Id = localPlayerId,
                Player1Name = GetLocalPlayerName(),
                EntryFee = course.EntryFee,
                PotentialReward = course.MaxReward,
                TotalHoles = course.Holes.Count,
                TotalPar = course.TotalPar
            };

            // Initialize score tracking
            match.Player1Scores = new int[course.Holes.Count];
            match.Player2Scores = new int[course.Holes.Count];

            activeMatches.Add(match);
            SaveMatch(match);

            // Submit to matchmaking queue
            SubmitToMatchmaking(match);

            OnMatchCreated?.Invoke(match);
            return match;
        }

        /// <summary>
        /// Challenge a specific friend
        /// </summary>
        public MatchChallenge ChallengePlayer(string opponentId, string opponentName, CourseData course)
        {
            if (pendingChallenges.Count >= maxPendingChallenges)
            {
                Debug.LogWarning("Maximum pending challenges reached!");
                return null;
            }

            MatchChallenge challenge = new MatchChallenge
            {
                ChallengeId = GenerateMatchId(),
                ChallengerId = localPlayerId,
                ChallengerName = GetLocalPlayerName(),
                OpponentId = opponentId,
                OpponentName = opponentName,
                CourseId = course.name,
                CourseName = course.CourseName,
                EntryFee = course.EntryFee,
                CreatedTime = DateTime.UtcNow,
                ExpiresTime = DateTime.UtcNow.AddHours(48),
                Status = ChallengeStatus.Pending
            };

            pendingChallenges.Add(challenge);
            SendChallenge(challenge);

            return challenge;
        }

        /// <summary>
        /// Accept a received challenge
        /// </summary>
        public AsyncMatch AcceptChallenge(MatchChallenge challenge)
        {
            challenge.Status = ChallengeStatus.Accepted;

            // Create the match
            AsyncMatch match = new AsyncMatch
            {
                MatchId = challenge.ChallengeId,
                CourseId = challenge.CourseId,
                CourseName = challenge.CourseName,
                CreatedTime = DateTime.UtcNow,
                Status = MatchStatus.InProgress,
                Player1Id = challenge.ChallengerId,
                Player1Name = challenge.ChallengerName,
                Player2Id = localPlayerId,
                Player2Name = GetLocalPlayerName(),
                EntryFee = challenge.EntryFee,
                CurrentTurnPlayerId = challenge.ChallengerId, // Challenger goes first
                CurrentHoleIndex = 0
            };

            // Load course data to get hole count
            CourseData course = LoadCourse(challenge.CourseId);
            if (course != null)
            {
                match.TotalHoles = course.Holes.Count;
                match.TotalPar = course.TotalPar;
                match.Player1Scores = new int[course.Holes.Count];
                match.Player2Scores = new int[course.Holes.Count];
            }

            activeMatches.Add(match);
            receivedChallenges.Remove(challenge);

            SaveMatch(match);
            NotifyOpponent(match, "Challenge accepted! Your turn.");

            OnMatchCreated?.Invoke(match);
            return match;
        }

        /// <summary>
        /// Decline a challenge
        /// </summary>
        public void DeclineChallenge(MatchChallenge challenge)
        {
            challenge.Status = ChallengeStatus.Declined;
            receivedChallenges.Remove(challenge);
            NotifyChallengeDeclined(challenge);
        }

        #endregion

        #region Gameplay

        /// <summary>
        /// Submit the player's score for the current hole
        /// </summary>
        public void SubmitHoleScore(AsyncMatch match, int strokes, HoleShotData shotData)
        {
            if (!IsMyTurn(match)) return;

            bool isPlayer1 = match.Player1Id == localPlayerId;

            // Record the score
            if (isPlayer1)
            {
                match.Player1Scores[match.CurrentHoleIndex] = strokes;
                match.Player1ShotData.Add(shotData);
            }
            else
            {
                match.Player2Scores[match.CurrentHoleIndex] = strokes;
                match.Player2ShotData.Add(shotData);
            }

            // Determine next turn
            bool opponentPlayedThisHole = isPlayer1
                ? match.Player2Scores[match.CurrentHoleIndex] > 0
                : match.Player1Scores[match.CurrentHoleIndex] > 0;

            if (opponentPlayedThisHole)
            {
                // Both players have completed this hole, move to next
                match.CurrentHoleIndex++;

                if (match.CurrentHoleIndex >= match.TotalHoles)
                {
                    // Match complete!
                    CompleteMatch(match);
                }
                else
                {
                    // Player who went first on last hole goes second this time
                    match.CurrentTurnPlayerId = isPlayer1 ? match.Player2Id : match.Player1Id;
                }
            }
            else
            {
                // Switch to opponent's turn for this hole
                match.CurrentTurnPlayerId = isPlayer1 ? match.Player2Id : match.Player1Id;
            }

            match.LastPlayedTime = DateTime.UtcNow;
            match.TurnExpiresTime = DateTime.UtcNow.AddHours(turnExpirationHours);

            SaveMatch(match);
            SyncMatchToServer(match);
            NotifyOpponent(match, "Your turn!");

            OnMatchUpdated?.Invoke(match);
        }

        /// <summary>
        /// Watch opponent's replay for the current hole
        /// </summary>
        public HoleShotData GetOpponentReplay(AsyncMatch match, int holeIndex)
        {
            bool isPlayer1 = match.Player1Id == localPlayerId;
            List<HoleShotData> opponentShots = isPlayer1 ? match.Player2ShotData : match.Player1ShotData;

            if (holeIndex < opponentShots.Count)
            {
                return opponentShots[holeIndex];
            }
            return null;
        }

        private void CompleteMatch(AsyncMatch match)
        {
            match.Status = MatchStatus.Completed;

            // Calculate final scores
            int player1Total = 0, player2Total = 0;
            for (int i = 0; i < match.TotalHoles; i++)
            {
                player1Total += match.Player1Scores[i];
                player2Total += match.Player2Scores[i];
            }

            match.Player1TotalScore = player1Total;
            match.Player2TotalScore = player2Total;

            // Determine winner (lower score wins in golf)
            if (player1Total < player2Total)
            {
                match.WinnerId = match.Player1Id;
                match.WinnerName = match.Player1Name;
            }
            else if (player2Total < player1Total)
            {
                match.WinnerId = match.Player2Id;
                match.WinnerName = match.Player2Name;
            }
            else
            {
                match.WinnerId = "TIE";
                match.WinnerName = "Tie Game";
            }

            // Award rewards
            AwardMatchRewards(match);

            SaveMatch(match);
            OnMatchCompleted?.Invoke(match);
        }

        #endregion

        #region Rewards

        private void AwardMatchRewards(AsyncMatch match)
        {
            bool isPlayer1 = match.Player1Id == localPlayerId;
            int myScore = isPlayer1 ? match.Player1TotalScore : match.Player2TotalScore;
            int opponentScore = isPlayer1 ? match.Player2TotalScore : match.Player1TotalScore;
            bool won = match.WinnerId == localPlayerId;
            bool tied = match.WinnerId == "TIE";

            MatchReward reward = new MatchReward
            {
                MatchId = match.MatchId,
                Won = won,
                Tied = tied,
                ScoreDifference = opponentScore - myScore,
                ScoreVsPar = myScore - match.TotalPar
            };

            // Base XP for completing a match
            reward.XPEarned = 50;

            // Bonus XP based on performance
            if (myScore <= match.TotalPar)
            {
                reward.XPEarned += 25; // At or under par
            }
            if (myScore < match.TotalPar)
            {
                reward.XPEarned += (match.TotalPar - myScore) * 10; // Extra for each under par
            }

            // Winner rewards
            if (won)
            {
                reward.XPEarned += 100; // Win bonus
                reward.CoinsEarned = match.PotentialReward;
                reward.GemsEarned = Random.Range(1, 5);

                // Random bonus item for winner
                reward.BonusItem = GenerateRandomReward(match.CourseId);

                // Trophy
                reward.TrophiesEarned = 10 + GetDifficultyBonus(match.CourseId);
            }
            else if (tied)
            {
                reward.XPEarned += 50; // Tie bonus
                reward.CoinsEarned = match.PotentialReward / 2;
                reward.TrophiesEarned = 5;
            }
            else
            {
                // Loser still gets participation rewards
                reward.CoinsEarned = match.EntryFee / 2; // Return half entry fee
                reward.TrophiesEarned = Mathf.Max(0, 5 - (myScore - opponentScore));
            }

            // Apply rewards to player
            ApplyRewards(reward);
            OnRewardEarned?.Invoke(reward);
        }

        private BonusItemReward GenerateRandomReward(string courseId)
        {
            float roll = Random.value;
            BonusItemReward bonus = new BonusItemReward();

            // Rarity based on roll
            if (roll < 0.6f)
            {
                bonus.Rarity = ItemRarity.Common;
            }
            else if (roll < 0.85f)
            {
                bonus.Rarity = ItemRarity.Rare;
            }
            else if (roll < 0.97f)
            {
                bonus.Rarity = ItemRarity.Epic;
            }
            else
            {
                bonus.Rarity = ItemRarity.Legendary;
            }

            // Item type
            float typeRoll = Random.value;
            if (typeRoll < 0.4f)
            {
                bonus.ItemType = BonusItemType.GolfBall;
                bonus.ItemId = GetRandomBallSkin(bonus.Rarity);
            }
            else if (typeRoll < 0.75f)
            {
                bonus.ItemType = BonusItemType.ClubCards;
                bonus.ItemId = GetRandomClub(bonus.Rarity);
                bonus.Quantity = GetCardQuantity(bonus.Rarity);
            }
            else
            {
                bonus.ItemType = BonusItemType.PowerUp;
                bonus.ItemId = GetRandomPowerUp(bonus.Rarity);
                bonus.Quantity = Random.Range(1, 3);
            }

            return bonus;
        }

        private int GetDifficultyBonus(string courseId)
        {
            CourseData course = LoadCourse(courseId);
            if (course == null) return 0;

            switch (course.Difficulty)
            {
                case CourseDifficulty.Easy: return 0;
                case CourseDifficulty.Medium: return 5;
                case CourseDifficulty.Hard: return 10;
                case CourseDifficulty.Expert: return 20;
                default: return 0;
            }
        }

        private void ApplyRewards(MatchReward reward)
        {
            PlayerData player = ProgressionSystem.Instance?.GetCurrentPlayer();
            if (player == null) return;

            player.AddExperience(reward.XPEarned);
            player.Coins += reward.CoinsEarned;
            player.Gems += reward.GemsEarned;
            player.TrophyCount += reward.TrophiesEarned;

            if (reward.Won)
            {
                player.WinCount++;
            }
            player.MatchesPlayed++;

            // Add bonus item to inventory
            if (reward.BonusItem != null)
            {
                AddBonusItemToInventory(player, reward.BonusItem);
            }

            ProgressionSystem.Instance?.SavePlayerData();
        }

        #endregion

        #region Helpers

        public bool IsMyTurn(AsyncMatch match)
        {
            return match.CurrentTurnPlayerId == localPlayerId && match.Status == MatchStatus.InProgress;
        }

        public List<AsyncMatch> GetMatchesWhereMyTurn()
        {
            return activeMatches.FindAll(m => IsMyTurn(m));
        }

        public List<AsyncMatch> GetAllActiveMatches()
        {
            return new List<AsyncMatch>(activeMatches);
        }

        public List<MatchChallenge> GetReceivedChallenges()
        {
            return new List<MatchChallenge>(receivedChallenges);
        }

        private string GenerateMatchId()
        {
            return Guid.NewGuid().ToString("N").Substring(0, 12).ToUpper();
        }

        private string GetLocalPlayerId()
        {
            string id = PlayerPrefs.GetString("PlayerId", "");
            if (string.IsNullOrEmpty(id))
            {
                id = Guid.NewGuid().ToString();
                PlayerPrefs.SetString("PlayerId", id);
                PlayerPrefs.Save();
            }
            return id;
        }

        private string GetLocalPlayerName()
        {
            return PlayerPrefs.GetString("PlayerName", "Player");
        }

        #endregion

        #region Persistence & Networking (Stubs)

        private void LoadActiveMatches()
        {
            // TODO: Load from local storage and sync with server
            string json = PlayerPrefs.GetString("ActiveMatches", "[]");
            // Deserialize matches
        }

        private void SaveMatch(AsyncMatch match)
        {
            // TODO: Save to local storage
        }

        private void SyncMatchToServer(AsyncMatch match)
        {
            // TODO: Sync with backend (Firebase, PlayFab, custom server, etc.)
        }

        private void SubmitToMatchmaking(AsyncMatch match)
        {
            // TODO: Submit to matchmaking queue
        }

        private void SendChallenge(MatchChallenge challenge)
        {
            // TODO: Send challenge notification to opponent
        }

        private void NotifyOpponent(AsyncMatch match, string message)
        {
            // TODO: Send push notification to opponent
        }

        private void NotifyChallengeDeclined(MatchChallenge challenge)
        {
            // TODO: Notify challenger that challenge was declined
        }

        private void CheckForUpdates()
        {
            // TODO: Check server for match updates, new challenges, etc.
        }

        private CourseData LoadCourse(string courseId)
        {
            return Resources.Load<CourseData>($"Courses/{courseId}");
        }

        private string GetRandomBallSkin(ItemRarity rarity) => "ball_" + rarity.ToString().ToLower();
        private string GetRandomClub(ItemRarity rarity) => "club_" + rarity.ToString().ToLower();
        private string GetRandomPowerUp(ItemRarity rarity) => "powerup_" + rarity.ToString().ToLower();
        private int GetCardQuantity(ItemRarity rarity)
        {
            switch (rarity)
            {
                case ItemRarity.Common: return Random.Range(2, 5);
                case ItemRarity.Rare: return Random.Range(1, 3);
                case ItemRarity.Epic: return 1;
                case ItemRarity.Legendary: return 1;
                default: return 1;
            }
        }

        private void AddBonusItemToInventory(PlayerData player, BonusItemReward item)
        {
            // TODO: Add to player's inventory based on item type
        }

        #endregion
    }

    #region Data Classes

    [Serializable]
    public class AsyncMatch
    {
        public string MatchId;
        public string CourseId;
        public string CourseName;
        public MatchStatus Status;

        public string Player1Id;
        public string Player1Name;
        public string Player2Id;
        public string Player2Name;

        public int[] Player1Scores;
        public int[] Player2Scores;
        public int Player1TotalScore;
        public int Player2TotalScore;

        public List<HoleShotData> Player1ShotData = new List<HoleShotData>();
        public List<HoleShotData> Player2ShotData = new List<HoleShotData>();

        public string CurrentTurnPlayerId;
        public int CurrentHoleIndex;
        public int TotalHoles;
        public int TotalPar;

        public int EntryFee;
        public int PotentialReward;

        public string WinnerId;
        public string WinnerName;

        public DateTime CreatedTime;
        public DateTime LastPlayedTime;
        public DateTime TurnExpiresTime;
    }

    public enum MatchStatus
    {
        WaitingForOpponent,
        InProgress,
        Completed,
        Expired,
        Forfeited
    }

    [Serializable]
    public class MatchChallenge
    {
        public string ChallengeId;
        public string ChallengerId;
        public string ChallengerName;
        public string OpponentId;
        public string OpponentName;
        public string CourseId;
        public string CourseName;
        public int EntryFee;
        public DateTime CreatedTime;
        public DateTime ExpiresTime;
        public ChallengeStatus Status;
    }

    public enum ChallengeStatus
    {
        Pending,
        Accepted,
        Declined,
        Expired
    }

    [Serializable]
    public class HoleShotData
    {
        public int HoleIndex;
        public int TotalStrokes;
        public List<ShotRecord> Shots = new List<ShotRecord>();
    }

    [Serializable]
    public class ShotRecord
    {
        public Vector3 StartPosition;
        public Vector3 Direction;
        public float Power;
        public string ClubUsed;
        public string PowerUpUsed;
        public Vector3 EndPosition;
        public float Duration;
    }

    [Serializable]
    public class MatchReward
    {
        public string MatchId;
        public bool Won;
        public bool Tied;
        public int ScoreDifference;
        public int ScoreVsPar;
        public int XPEarned;
        public int CoinsEarned;
        public int GemsEarned;
        public int TrophiesEarned;
        public BonusItemReward BonusItem;
    }

    [Serializable]
    public class BonusItemReward
    {
        public BonusItemType ItemType;
        public ItemRarity Rarity;
        public string ItemId;
        public int Quantity;
    }

    public enum BonusItemType
    {
        GolfBall,
        ClubCards,
        PowerUp
    }

    public enum ItemRarity
    {
        Common,
        Rare,
        Epic,
        Legendary
    }

    #endregion
}
