using UnityEngine;
using UnityEngine.Events;
using System;
using System.Collections.Generic;
using MiniGolfClash.Data;

namespace MiniGolfClash.Systems
{
    /// <summary>
    /// Handles the in-game shop with purchasable items that provide boosts.
    /// Free-to-play friendly with optional purchases.
    /// </summary>
    public class ShopSystem : MonoBehaviour
    {
        public static ShopSystem Instance { get; private set; }

        [Header("Shop Categories")]
        [SerializeField] private List<ShopCategory> categories = new List<ShopCategory>();

        [Header("Special Offers")]
        [SerializeField] private List<SpecialOffer> dailyOffers = new List<SpecialOffer>();
        [SerializeField] private DateTime lastDailyRefresh;

        [Header("Currency Packs (IAP)")]
        [SerializeField] private List<CurrencyPack> coinPacks = new List<CurrencyPack>();
        [SerializeField] private List<CurrencyPack> gemPacks = new List<CurrencyPack>();

        // Events
        public UnityEvent<ShopItem> OnItemPurchased;
        public UnityEvent<CurrencyPack> OnCurrencyPurchased;
        public UnityEvent OnShopRefreshed;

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
            InitializeShop();
            CheckDailyRefresh();
        }

        private void InitializeShop()
        {
            // Initialize shop categories
            categories = new List<ShopCategory>
            {
                CreateClubCategory(),
                CreateBallCategory(),
                CreatePowerUpCategory(),
                CreateBoostCategory(),
                CreateCosmeticCategory()
            };

            // Initialize currency packs
            InitializeCurrencyPacks();
        }

        #region Categories

        private ShopCategory CreateClubCategory()
        {
            return new ShopCategory
            {
                CategoryId = "clubs",
                CategoryName = "Golf Clubs",
                Description = "Upgrade your clubs for better power and accuracy",
                Items = new List<ShopItem>
                {
                    new ShopItem
                    {
                        ItemId = "club_starter_pack",
                        ItemName = "Starter Club Pack",
                        Description = "3 random club cards to get you started",
                        ItemType = ShopItemType.ClubCards,
                        CurrencyType = CurrencyType.Coins,
                        Price = 500,
                        Quantity = 3,
                        Rarity = ItemRarity.Common
                    },
                    new ShopItem
                    {
                        ItemId = "club_rare_pack",
                        ItemName = "Rare Club Pack",
                        Description = "Guaranteed rare club cards",
                        ItemType = ShopItemType.ClubCards,
                        CurrencyType = CurrencyType.Gems,
                        Price = 50,
                        Quantity = 3,
                        Rarity = ItemRarity.Rare
                    },
                    new ShopItem
                    {
                        ItemId = "club_epic_chest",
                        ItemName = "Epic Club Chest",
                        Description = "Contains epic club cards with legendary chance",
                        ItemType = ShopItemType.ClubCards,
                        CurrencyType = CurrencyType.Gems,
                        Price = 200,
                        Quantity = 5,
                        Rarity = ItemRarity.Epic,
                        LegendaryChance = 0.1f
                    }
                }
            };
        }

        private ShopCategory CreateBallCategory()
        {
            return new ShopCategory
            {
                CategoryId = "balls",
                CategoryName = "Golf Balls",
                Description = "Collect unique golf ball designs",
                Items = new List<ShopItem>
                {
                    new ShopItem
                    {
                        ItemId = "ball_flame",
                        ItemName = "Flame Ball",
                        Description = "A fiery golf ball with flame trail",
                        ItemType = ShopItemType.BallSkin,
                        CurrencyType = CurrencyType.Coins,
                        Price = 2000,
                        IsPermanent = true
                    },
                    new ShopItem
                    {
                        ItemId = "ball_galaxy",
                        ItemName = "Galaxy Ball",
                        Description = "A cosmic ball with star particles",
                        ItemType = ShopItemType.BallSkin,
                        CurrencyType = CurrencyType.Gems,
                        Price = 100,
                        IsPermanent = true
                    },
                    new ShopItem
                    {
                        ItemId = "ball_diamond",
                        ItemName = "Diamond Ball",
                        Description = "Sparkle on the green with this luxury ball",
                        ItemType = ShopItemType.BallSkin,
                        CurrencyType = CurrencyType.Gems,
                        Price = 500,
                        IsPermanent = true,
                        Rarity = ItemRarity.Legendary
                    }
                }
            };
        }

        private ShopCategory CreatePowerUpCategory()
        {
            return new ShopCategory
            {
                CategoryId = "powerups",
                CategoryName = "Power-Ups",
                Description = "Consumable items to boost your game",
                Items = new List<ShopItem>
                {
                    new ShopItem
                    {
                        ItemId = "powerup_magnet_3",
                        ItemName = "Magnet Ball x3",
                        Description = "Ball attracts toward the hole",
                        ItemType = ShopItemType.PowerUp,
                        CurrencyType = CurrencyType.Coins,
                        Price = 300,
                        Quantity = 3,
                        PowerUpId = "magnet"
                    },
                    new ShopItem
                    {
                        ItemId = "powerup_power_5",
                        ItemName = "Power Boost x5",
                        Description = "+50% shot power for one shot",
                        ItemType = ShopItemType.PowerUp,
                        CurrencyType = CurrencyType.Coins,
                        Price = 400,
                        Quantity = 5,
                        PowerUpId = "power_boost"
                    },
                    new ShopItem
                    {
                        ItemId = "powerup_precision_3",
                        ItemName = "Precision Shot x3",
                        Description = "Perfect accuracy for one shot",
                        ItemType = ShopItemType.PowerUp,
                        CurrencyType = CurrencyType.Gems,
                        Price = 25,
                        Quantity = 3,
                        PowerUpId = "precision"
                    },
                    new ShopItem
                    {
                        ItemId = "powerup_mulligan_1",
                        ItemName = "Mulligan",
                        Description = "Redo your last shot (no penalty)",
                        ItemType = ShopItemType.PowerUp,
                        CurrencyType = CurrencyType.Gems,
                        Price = 50,
                        Quantity = 1,
                        PowerUpId = "mulligan"
                    }
                }
            };
        }

        private ShopCategory CreateBoostCategory()
        {
            return new ShopCategory
            {
                CategoryId = "boosts",
                CategoryName = "Boosts",
                Description = "Temporary or permanent advantages",
                Items = new List<ShopItem>
                {
                    new ShopItem
                    {
                        ItemId = "boost_xp_double",
                        ItemName = "Double XP (24h)",
                        Description = "Earn double XP for 24 hours",
                        ItemType = ShopItemType.Boost,
                        CurrencyType = CurrencyType.Gems,
                        Price = 75,
                        BoostDuration = 24 * 60, // minutes
                        BoostMultiplier = 2f,
                        BoostType = BoostType.XPMultiplier
                    },
                    new ShopItem
                    {
                        ItemId = "boost_coin_double",
                        ItemName = "Double Coins (24h)",
                        Description = "Earn double coins for 24 hours",
                        ItemType = ShopItemType.Boost,
                        CurrencyType = CurrencyType.Gems,
                        Price = 75,
                        BoostDuration = 24 * 60,
                        BoostMultiplier = 2f,
                        BoostType = BoostType.CoinMultiplier
                    },
                    new ShopItem
                    {
                        ItemId = "boost_vip_week",
                        ItemName = "VIP Week",
                        Description = "2x XP, 2x Coins, No Ads, Daily Gems",
                        ItemType = ShopItemType.Boost,
                        CurrencyType = CurrencyType.Gems,
                        Price = 300,
                        BoostDuration = 7 * 24 * 60,
                        IsVIP = true
                    },
                    new ShopItem
                    {
                        ItemId = "boost_unlock_slot",
                        ItemName = "Extra Gift Slot",
                        Description = "Permanently unlock an additional gift box slot",
                        ItemType = ShopItemType.Boost,
                        CurrencyType = CurrencyType.Gems,
                        Price = 500,
                        IsPermanent = true,
                        BoostType = BoostType.GiftSlot
                    }
                }
            };
        }

        private ShopCategory CreateCosmeticCategory()
        {
            return new ShopCategory
            {
                CategoryId = "cosmetics",
                CategoryName = "Cosmetics",
                Description = "Customize your look",
                Items = new List<ShopItem>
                {
                    new ShopItem
                    {
                        ItemId = "trail_rainbow",
                        ItemName = "Rainbow Trail",
                        Description = "Leave a colorful trail as your ball rolls",
                        ItemType = ShopItemType.Trail,
                        CurrencyType = CurrencyType.Coins,
                        Price = 3000,
                        IsPermanent = true
                    },
                    new ShopItem
                    {
                        ItemId = "emote_pack",
                        ItemName = "Emote Pack",
                        Description = "5 exclusive emotes for multiplayer",
                        ItemType = ShopItemType.Emotes,
                        CurrencyType = CurrencyType.Gems,
                        Price = 150,
                        Quantity = 5,
                        IsPermanent = true
                    }
                }
            };
        }

        #endregion

        #region Currency Packs

        private void InitializeCurrencyPacks()
        {
            coinPacks = new List<CurrencyPack>
            {
                new CurrencyPack { PackId = "coins_small", PackName = "Handful of Coins", Amount = 1000, BonusAmount = 0, RealMoneyPrice = 0.99f },
                new CurrencyPack { PackId = "coins_medium", PackName = "Bag of Coins", Amount = 5000, BonusAmount = 500, RealMoneyPrice = 4.99f },
                new CurrencyPack { PackId = "coins_large", PackName = "Chest of Coins", Amount = 15000, BonusAmount = 3000, RealMoneyPrice = 9.99f },
                new CurrencyPack { PackId = "coins_mega", PackName = "Vault of Coins", Amount = 50000, BonusAmount = 15000, RealMoneyPrice = 24.99f }
            };

            gemPacks = new List<CurrencyPack>
            {
                new CurrencyPack { PackId = "gems_small", PackName = "Gem Pouch", Amount = 50, BonusAmount = 0, RealMoneyPrice = 0.99f, CurrencyType = CurrencyType.Gems },
                new CurrencyPack { PackId = "gems_medium", PackName = "Gem Bag", Amount = 300, BonusAmount = 30, RealMoneyPrice = 4.99f, CurrencyType = CurrencyType.Gems },
                new CurrencyPack { PackId = "gems_large", PackName = "Gem Chest", Amount = 800, BonusAmount = 150, RealMoneyPrice = 9.99f, CurrencyType = CurrencyType.Gems },
                new CurrencyPack { PackId = "gems_mega", PackName = "Gem Vault", Amount = 2500, BonusAmount = 750, RealMoneyPrice = 24.99f, CurrencyType = CurrencyType.Gems }
            };
        }

        #endregion

        #region Daily Offers

        private void CheckDailyRefresh()
        {
            if (DateTime.UtcNow.Date > lastDailyRefresh.Date)
            {
                RefreshDailyOffers();
            }
        }

        public void RefreshDailyOffers()
        {
            dailyOffers.Clear();

            // Generate 3 random daily deals with discounts
            dailyOffers.Add(GenerateRandomOffer(0.3f)); // 30% off
            dailyOffers.Add(GenerateRandomOffer(0.5f)); // 50% off
            dailyOffers.Add(GenerateRandomOffer(0.2f)); // 20% off

            lastDailyRefresh = DateTime.UtcNow;
            OnShopRefreshed?.Invoke();
        }

        private SpecialOffer GenerateRandomOffer(float discount)
        {
            // Pick a random category and item
            int catIndex = UnityEngine.Random.Range(0, categories.Count);
            ShopCategory category = categories[catIndex];

            if (category.Items.Count == 0) return null;

            int itemIndex = UnityEngine.Random.Range(0, category.Items.Count);
            ShopItem baseItem = category.Items[itemIndex];

            return new SpecialOffer
            {
                OfferId = Guid.NewGuid().ToString("N").Substring(0, 8),
                BaseItem = baseItem,
                DiscountPercent = discount,
                DiscountedPrice = Mathf.RoundToInt(baseItem.Price * (1 - discount)),
                ExpiresAt = DateTime.UtcNow.Date.AddDays(1),
                IsPurchased = false
            };
        }

        #endregion

        #region Purchasing

        public bool CanAfford(ShopItem item)
        {
            PlayerData player = ProgressionSystem.Instance?.GetCurrentPlayer();
            if (player == null) return false;

            return item.CurrencyType == CurrencyType.Coins
                ? player.Coins >= item.Price
                : player.Gems >= item.Price;
        }

        public bool PurchaseItem(ShopItem item)
        {
            if (!CanAfford(item)) return false;

            PlayerData player = ProgressionSystem.Instance?.GetCurrentPlayer();
            if (player == null) return false;

            // Deduct currency
            if (item.CurrencyType == CurrencyType.Coins)
            {
                player.Coins -= item.Price;
            }
            else
            {
                player.Gems -= item.Price;
            }

            // Grant item
            GrantItem(player, item);

            ProgressionSystem.Instance?.SavePlayerData();
            OnItemPurchased?.Invoke(item);

            return true;
        }

        public bool PurchaseOffer(SpecialOffer offer)
        {
            if (offer.IsPurchased) return false;

            PlayerData player = ProgressionSystem.Instance?.GetCurrentPlayer();
            if (player == null) return false;

            // Check affordability with discounted price
            bool canAfford = offer.BaseItem.CurrencyType == CurrencyType.Coins
                ? player.Coins >= offer.DiscountedPrice
                : player.Gems >= offer.DiscountedPrice;

            if (!canAfford) return false;

            // Deduct currency
            if (offer.BaseItem.CurrencyType == CurrencyType.Coins)
            {
                player.Coins -= offer.DiscountedPrice;
            }
            else
            {
                player.Gems -= offer.DiscountedPrice;
            }

            // Grant item
            GrantItem(player, offer.BaseItem);
            offer.IsPurchased = true;

            ProgressionSystem.Instance?.SavePlayerData();
            OnItemPurchased?.Invoke(offer.BaseItem);

            return true;
        }

        private void GrantItem(PlayerData player, ShopItem item)
        {
            switch (item.ItemType)
            {
                case ShopItemType.ClubCards:
                    // Add random club cards of specified rarity
                    // TODO: Implement club card granting
                    break;

                case ShopItemType.BallSkin:
                    // Unlock ball skin
                    if (!player.OwnedBallSkins.Contains(GetBallSkinId(item.ItemId)))
                    {
                        player.OwnedBallSkins.Add(GetBallSkinId(item.ItemId));
                    }
                    break;

                case ShopItemType.PowerUp:
                    // Add power-ups to inventory
                    // TODO: Implement power-up inventory
                    break;

                case ShopItemType.Boost:
                    ApplyBoost(player, item);
                    break;

                case ShopItemType.Trail:
                case ShopItemType.Emotes:
                    // Unlock cosmetic
                    // TODO: Implement cosmetic unlocking
                    break;
            }
        }

        private void ApplyBoost(PlayerData player, ShopItem item)
        {
            ActiveBoost boost = new ActiveBoost
            {
                BoostId = item.ItemId,
                BoostType = item.BoostType,
                Multiplier = item.BoostMultiplier,
                ExpiresAt = DateTime.UtcNow.AddMinutes(item.BoostDuration),
                IsPermanent = item.IsPermanent
            };

            ProgressionSystem.Instance?.AddActiveBoost(boost);
        }

        public void PurchaseCurrencyPack(CurrencyPack pack)
        {
            // This would integrate with your IAP system (Unity IAP, etc.)
            // For now, just grant the currency

            PlayerData player = ProgressionSystem.Instance?.GetCurrentPlayer();
            if (player == null) return;

            int totalAmount = pack.Amount + pack.BonusAmount;

            if (pack.CurrencyType == CurrencyType.Gems)
            {
                player.Gems += totalAmount;
            }
            else
            {
                player.Coins += totalAmount;
            }

            ProgressionSystem.Instance?.SavePlayerData();
            OnCurrencyPurchased?.Invoke(pack);
        }

        #endregion

        #region Getters

        public List<ShopCategory> GetCategories() => categories;
        public List<SpecialOffer> GetDailyOffers() => dailyOffers;
        public List<CurrencyPack> GetCoinPacks() => coinPacks;
        public List<CurrencyPack> GetGemPacks() => gemPacks;

        public TimeSpan GetTimeUntilDailyRefresh()
        {
            DateTime nextRefresh = DateTime.UtcNow.Date.AddDays(1);
            return nextRefresh - DateTime.UtcNow;
        }

        private int GetBallSkinId(string itemId)
        {
            // Convert item ID to ball skin ID
            return itemId.GetHashCode();
        }

        #endregion
    }

    #region Data Classes

    [Serializable]
    public class ShopCategory
    {
        public string CategoryId;
        public string CategoryName;
        public string Description;
        public Sprite Icon;
        public List<ShopItem> Items = new List<ShopItem>();
    }

    [Serializable]
    public class ShopItem
    {
        public string ItemId;
        public string ItemName;
        public string Description;
        public Sprite Icon;
        public ShopItemType ItemType;
        public CurrencyType CurrencyType;
        public int Price;
        public int Quantity = 1;
        public ItemRarity Rarity = ItemRarity.Common;
        public float LegendaryChance = 0f;
        public bool IsPermanent = false;

        // For power-ups
        public string PowerUpId;

        // For boosts
        public BoostType BoostType;
        public float BoostMultiplier = 1f;
        public int BoostDuration; // in minutes
        public bool IsVIP = false;
    }

    public enum ShopItemType
    {
        ClubCards,
        BallSkin,
        PowerUp,
        Boost,
        Trail,
        Emotes
    }

    public enum CurrencyType
    {
        Coins,
        Gems
    }

    public enum BoostType
    {
        XPMultiplier,
        CoinMultiplier,
        TrophyMultiplier,
        GiftSlot,
        UnlockSpeed,
        VIP
    }

    [Serializable]
    public class SpecialOffer
    {
        public string OfferId;
        public ShopItem BaseItem;
        public float DiscountPercent;
        public int DiscountedPrice;
        public DateTime ExpiresAt;
        public bool IsPurchased;
    }

    [Serializable]
    public class CurrencyPack
    {
        public string PackId;
        public string PackName;
        public int Amount;
        public int BonusAmount;
        public float RealMoneyPrice;
        public CurrencyType CurrencyType = CurrencyType.Coins;
        public Sprite Icon;
    }

    [Serializable]
    public class ActiveBoost
    {
        public string BoostId;
        public BoostType BoostType;
        public float Multiplier;
        public DateTime ExpiresAt;
        public bool IsPermanent;

        public bool IsActive => IsPermanent || DateTime.UtcNow < ExpiresAt;
        public TimeSpan TimeRemaining => ExpiresAt - DateTime.UtcNow;
    }

    #endregion
}
