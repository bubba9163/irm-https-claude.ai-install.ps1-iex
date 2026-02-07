using UnityEngine;
using UnityEngine.Events;
using System.Collections;
using System.Collections.Generic;

namespace MiniGolfClash.Core
{
    public enum GameState
    {
        MainMenu,
        CourseSelect,
        Playing,
        Paused,
        HoleComplete,
        GameOver,
        Results
    }

    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        [Header("Game Settings")]
        [SerializeField] private int maxPlayers = 4;
        [SerializeField] private float turnTimeLimit = 30f;

        [Header("References")]
        [SerializeField] private BallController ballPrefab;
        [SerializeField] private Transform ballSpawnPoint;
        [SerializeField] private HoleController holeController;

        [Header("Current Game State")]
        [SerializeField] private GameState currentState = GameState.MainMenu;
        [SerializeField] private CourseData currentCourse;
        [SerializeField] private int currentHoleIndex = 0;

        // Players
        private List<PlayerData> players = new List<PlayerData>();
        private int currentPlayerIndex = 0;
        private BallController activeBall;

        // Events
        public UnityEvent<GameState> OnGameStateChanged;
        public UnityEvent<PlayerData> OnPlayerTurnStarted;
        public UnityEvent<PlayerData, int> OnPlayerScored;
        public UnityEvent<int> OnHoleCompleted;
        public UnityEvent<List<PlayerData>> OnGameCompleted;

        // Scoring
        private Dictionary<PlayerData, List<int>> playerScores = new Dictionary<PlayerData, List<int>>();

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
            InitializeGame();
        }

        private void InitializeGame()
        {
            // Load player data
            LoadPlayerProgress();
            SetGameState(GameState.MainMenu);
        }

        public void SetGameState(GameState newState)
        {
            currentState = newState;
            OnGameStateChanged?.Invoke(newState);

            switch (newState)
            {
                case GameState.MainMenu:
                    HandleMainMenuState();
                    break;
                case GameState.Playing:
                    HandlePlayingState();
                    break;
                case GameState.HoleComplete:
                    HandleHoleCompleteState();
                    break;
                case GameState.GameOver:
                    HandleGameOverState();
                    break;
            }
        }

        public GameState GetGameState() => currentState;

        #region Game Flow

        public void StartNewGame(CourseData course, List<PlayerData> gamePlayers)
        {
            currentCourse = course;
            players = gamePlayers;
            currentHoleIndex = 0;
            currentPlayerIndex = 0;

            // Initialize scores
            playerScores.Clear();
            foreach (var player in players)
            {
                playerScores[player] = new List<int>();
            }

            SetGameState(GameState.Playing);
            StartHole(0);
        }

        private void StartHole(int holeIndex)
        {
            if (holeIndex >= currentCourse.Holes.Count)
            {
                // All holes completed
                SetGameState(GameState.GameOver);
                return;
            }

            currentHoleIndex = holeIndex;
            currentPlayerIndex = 0;

            HoleData holeData = currentCourse.Holes[holeIndex];

            // Setup the hole
            if (holeController != null)
            {
                holeController.SetupHole(holeData);
            }

            // Reset all player stroke counts for this hole
            foreach (var player in players)
            {
                player.CurrentHoleStrokes = 0;
            }

            StartPlayerTurn(players[0]);
        }

        private void StartPlayerTurn(PlayerData player)
        {
            // Spawn or reposition ball
            if (activeBall == null)
            {
                SpawnBall(player);
            }
            else
            {
                // Position ball at start or last position
                Vector3 startPos = player.LastBallPosition != Vector3.zero
                    ? player.LastBallPosition
                    : currentCourse.Holes[currentHoleIndex].StartPosition;
                activeBall.ResetBall(startPos);
            }

            activeBall.SetPlayerData(player);
            activeBall.EnableInput(true);

            OnPlayerTurnStarted?.Invoke(player);

            // Start turn timer if needed
            if (turnTimeLimit > 0)
            {
                StartCoroutine(TurnTimerCoroutine());
            }
        }

        private void SpawnBall(PlayerData player)
        {
            Vector3 spawnPos = currentCourse.Holes[currentHoleIndex].StartPosition;

            if (ballPrefab != null)
            {
                activeBall = Instantiate(ballPrefab, spawnPos, Quaternion.identity);
                activeBall.OnBallStopped.AddListener(OnBallStopped);
                activeBall.OnBallInHole.AddListener(OnBallInHole);
            }
        }

        private IEnumerator TurnTimerCoroutine()
        {
            float timer = turnTimeLimit;
            while (timer > 0 && currentState == GameState.Playing)
            {
                timer -= Time.deltaTime;
                yield return null;
            }

            // Auto-shoot if timer runs out
            if (currentState == GameState.Playing && activeBall != null)
            {
                activeBall.AutoShoot();
            }
        }

        #endregion

        #region Ball Events

        private void OnBallStopped(Vector3 position)
        {
            PlayerData currentPlayer = players[currentPlayerIndex];
            currentPlayer.LastBallPosition = position;

            // Check if ball is out of bounds
            if (IsOutOfBounds(position))
            {
                // Penalty stroke and reset position
                currentPlayer.CurrentHoleStrokes++;
                currentPlayer.LastBallPosition = currentPlayer.PreviousBallPosition;

                // Show out of bounds message
                Debug.Log("Out of bounds! Penalty stroke added.");
            }
            else
            {
                currentPlayer.PreviousBallPosition = position;
            }

            // Next player's turn or same player continues
            NextTurn();
        }

        private void OnBallInHole()
        {
            PlayerData currentPlayer = players[currentPlayerIndex];
            int strokes = currentPlayer.CurrentHoleStrokes;
            int par = currentCourse.Holes[currentHoleIndex].Par;

            // Calculate score
            int score = strokes - par;
            playerScores[currentPlayer].Add(strokes);

            OnPlayerScored?.Invoke(currentPlayer, strokes);

            // Check if all players have completed the hole
            bool allPlayersFinished = true;
            foreach (var player in players)
            {
                if (!playerScores.ContainsKey(player) ||
                    playerScores[player].Count <= currentHoleIndex)
                {
                    allPlayersFinished = false;
                    break;
                }
            }

            if (allPlayersFinished)
            {
                OnHoleCompleted?.Invoke(currentHoleIndex);
                StartCoroutine(TransitionToNextHole());
            }
            else
            {
                NextTurn();
            }
        }

        private IEnumerator TransitionToNextHole()
        {
            SetGameState(GameState.HoleComplete);

            // Show hole results
            yield return new WaitForSeconds(3f);

            // Move to next hole
            StartHole(currentHoleIndex + 1);
        }

        private void NextTurn()
        {
            // Find next player who hasn't finished the hole
            int startIndex = currentPlayerIndex;
            do
            {
                currentPlayerIndex = (currentPlayerIndex + 1) % players.Count;

                // Check if this player has already finished the hole
                if (!playerScores.ContainsKey(players[currentPlayerIndex]) ||
                    playerScores[players[currentPlayerIndex]].Count <= currentHoleIndex)
                {
                    StartPlayerTurn(players[currentPlayerIndex]);
                    return;
                }
            }
            while (currentPlayerIndex != startIndex);
        }

        private bool IsOutOfBounds(Vector3 position)
        {
            HoleData currentHole = currentCourse.Holes[currentHoleIndex];
            return position.x < currentHole.Bounds.min.x ||
                   position.x > currentHole.Bounds.max.x ||
                   position.z < currentHole.Bounds.min.z ||
                   position.z > currentHole.Bounds.max.z ||
                   position.y < -1f; // Fell off the course
        }

        #endregion

        #region State Handlers

        private void HandleMainMenuState()
        {
            // Cleanup any active game
            if (activeBall != null)
            {
                Destroy(activeBall.gameObject);
                activeBall = null;
            }
        }

        private void HandlePlayingState()
        {
            Time.timeScale = 1f;
        }

        private void HandleHoleCompleteState()
        {
            // Display hole results
        }

        private void HandleGameOverState()
        {
            // Calculate final scores and rankings
            List<PlayerData> rankings = new List<PlayerData>(players);
            rankings.Sort((a, b) => GetTotalScore(a).CompareTo(GetTotalScore(b)));

            OnGameCompleted?.Invoke(rankings);

            // Award rewards
            AwardGameRewards(rankings);
        }

        #endregion

        #region Scoring

        public int GetTotalScore(PlayerData player)
        {
            if (!playerScores.ContainsKey(player))
                return 0;

            int total = 0;
            foreach (int score in playerScores[player])
            {
                total += score;
            }
            return total;
        }

        public int GetHoleScore(PlayerData player, int holeIndex)
        {
            if (!playerScores.ContainsKey(player) || holeIndex >= playerScores[player].Count)
                return 0;
            return playerScores[player][holeIndex];
        }

        public string GetScoreName(int strokes, int par)
        {
            int diff = strokes - par;
            switch (diff)
            {
                case -4: return "Condor";
                case -3: return "Albatross";
                case -2: return "Eagle";
                case -1: return "Birdie";
                case 0: return "Par";
                case 1: return "Bogey";
                case 2: return "Double Bogey";
                case 3: return "Triple Bogey";
                default: return diff > 0 ? $"+{diff}" : diff.ToString();
            }
        }

        #endregion

        #region Rewards

        private void AwardGameRewards(List<PlayerData> rankings)
        {
            // Award coins based on placement
            int[] coinRewards = { 500, 300, 150, 50 };

            for (int i = 0; i < rankings.Count && i < coinRewards.Length; i++)
            {
                rankings[i].Coins += coinRewards[i];

                // Bonus for 1st place
                if (i == 0)
                {
                    rankings[i].Gems += 10;
                    rankings[i].TrophyCount++;
                }
            }

            // Award XP to all players
            foreach (var player in rankings)
            {
                int xpGained = 50 + (players.Count - rankings.IndexOf(player)) * 25;
                player.AddExperience(xpGained);
            }

            // Start gift box timer for winner
            if (rankings.Count > 0)
            {
                ProgressionSystem.Instance?.StartGiftBoxTimer();
            }

            SavePlayerProgress();
        }

        #endregion

        #region Save/Load

        private void LoadPlayerProgress()
        {
            // Load from PlayerPrefs or cloud save
            // Implementation depends on your save system
        }

        private void SavePlayerProgress()
        {
            // Save to PlayerPrefs or cloud save
            foreach (var player in players)
            {
                if (!player.IsAI)
                {
                    PlayerPrefs.SetInt($"Player_{player.PlayerId}_Coins", player.Coins);
                    PlayerPrefs.SetInt($"Player_{player.PlayerId}_Gems", player.Gems);
                    PlayerPrefs.SetInt($"Player_{player.PlayerId}_Level", player.Level);
                    PlayerPrefs.SetInt($"Player_{player.PlayerId}_XP", player.Experience);
                    PlayerPrefs.Save();
                }
            }
        }

        #endregion

        #region Pause/Resume

        public void PauseGame()
        {
            if (currentState == GameState.Playing)
            {
                Time.timeScale = 0f;
                SetGameState(GameState.Paused);
            }
        }

        public void ResumeGame()
        {
            if (currentState == GameState.Paused)
            {
                Time.timeScale = 1f;
                SetGameState(GameState.Playing);
            }
        }

        public void QuitToMenu()
        {
            Time.timeScale = 1f;
            SetGameState(GameState.MainMenu);
        }

        #endregion
    }
}
