// Mini Golf Clash - Store System
// Handles all in-game purchases and shop functionality

import { clubs, getClubById, getRarityColor } from '../data/clubs.js';
import { powerUps, getPowerUpById } from '../data/powerups.js';

export class StoreSystem {
  constructor(progressionSystem) {
    this.progression = progressionSystem;

    this.storeItems = this.initializeStoreItems();
    this.specialOffers = [];
    this.refreshSpecialOffers();
  }

  initializeStoreItems() {
    return {
      // Club packs
      clubPacks: [
        {
          id: 'starter_pack',
          name: 'Starter Pack',
          description: '3 random common club cards',
          icon: '📦',
          contents: { clubCards: { rarity: 'common', count: 3 } },
          price: { coins: 200 }
        },
        {
          id: 'pro_pack',
          name: 'Pro Pack',
          description: '5 club cards (guaranteed 1 rare)',
          icon: '🎁',
          contents: {
            clubCards: { rarity: 'common', count: 4 },
            guaranteedRare: 1
          },
          price: { coins: 500 }
        },
        {
          id: 'elite_pack',
          name: 'Elite Pack',
          description: '10 club cards (guaranteed 2 rare, chance for epic)',
          icon: '🏆',
          contents: {
            clubCards: { rarity: 'mixed', count: 10 },
            guaranteedRare: 2,
            epicChance: 0.2
          },
          price: { gems: 50 }
        },
        {
          id: 'legendary_pack',
          name: 'Legendary Pack',
          description: '15 club cards (guaranteed epic, chance for legendary)',
          icon: '👑',
          contents: {
            clubCards: { rarity: 'mixed', count: 15 },
            guaranteedEpic: 1,
            legendaryChance: 0.1
          },
          price: { gems: 150 }
        }
      ],

      // Currency packs
      currencyPacks: [
        {
          id: 'coins_small',
          name: 'Coin Pouch',
          description: '1,000 Coins',
          icon: '🪙',
          amount: 1000,
          currency: 'coins',
          price: { gems: 20 }
        },
        {
          id: 'coins_medium',
          name: 'Coin Chest',
          description: '5,000 Coins',
          icon: '💰',
          amount: 5000,
          currency: 'coins',
          price: { gems: 80 },
          bonus: '20% bonus!'
        },
        {
          id: 'coins_large',
          name: 'Coin Vault',
          description: '15,000 Coins',
          icon: '🏦',
          amount: 15000,
          currency: 'coins',
          price: { gems: 200 },
          bonus: '50% bonus!'
        },
        {
          id: 'gems_small',
          name: 'Gem Sack',
          description: '50 Gems',
          icon: '💎',
          amount: 50,
          currency: 'gems',
          price: { realMoney: 0.99 }
        },
        {
          id: 'gems_medium',
          name: 'Gem Crate',
          description: '250 Gems',
          icon: '💎💎',
          amount: 250,
          currency: 'gems',
          price: { realMoney: 4.99 },
          bonus: '25% bonus!'
        },
        {
          id: 'gems_large',
          name: 'Gem Treasure',
          description: '750 Gems',
          icon: '💎💎💎',
          amount: 750,
          currency: 'gems',
          price: { realMoney: 9.99 },
          bonus: '50% bonus!'
        }
      ],

      // Power-up packs
      powerUpPacks: powerUps.map(pu => ({
        id: `pu_${pu.id}`,
        powerUpId: pu.id,
        name: `${pu.name} x3`,
        description: pu.description,
        icon: pu.icon,
        amount: 3,
        price: {
          coins: (pu.cost.coins || 0) * 2.5,
          gems: (pu.cost.gems || 0) * 2.5
        }
      }))
    };
  }

  refreshSpecialOffers() {
    // Generate daily special offers
    this.specialOffers = [];

    // Discounted pack
    const randomPack = this.storeItems.clubPacks[
      Math.floor(Math.random() * this.storeItems.clubPacks.length)
    ];

    this.specialOffers.push({
      id: 'daily_pack',
      type: 'clubPack',
      item: randomPack,
      discount: 0.3, // 30% off
      expiresAt: this.getEndOfDay()
    });

    // Random club offer
    const randomClub = clubs[Math.floor(Math.random() * clubs.length)];
    this.specialOffers.push({
      id: 'featured_club',
      type: 'clubCards',
      club: randomClub,
      cards: 5,
      price: this.calculateClubCardPrice(randomClub, 5),
      expiresAt: this.getEndOfDay()
    });

    // Power-up bundle
    const randomPowerUps = this.getRandomPowerUps(3);
    this.specialOffers.push({
      id: 'powerup_bundle',
      type: 'powerUpBundle',
      powerUps: randomPowerUps,
      discount: 0.25,
      expiresAt: this.getEndOfDay()
    });
  }

  getEndOfDay() {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    return endOfDay.getTime();
  }

  getRandomPowerUps(count) {
    const shuffled = [...powerUps].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count).map(pu => ({
      ...pu,
      amount: 2 + Math.floor(Math.random() * 3)
    }));
  }

  calculateClubCardPrice(club, cardCount) {
    const rarityPrices = {
      common: 20,
      rare: 50,
      epic: 100,
      legendary: 200
    };
    const basePrice = rarityPrices[club.rarity] || 20;
    return {
      coins: basePrice * cardCount
    };
  }

  // Purchase methods
  purchaseClubPack(packId) {
    const pack = this.storeItems.clubPacks.find(p => p.id === packId);
    if (!pack) return { success: false, reason: 'Pack not found' };

    // Check and spend currency
    if (pack.price.coins && !this.progression.spendCoins(pack.price.coins)) {
      return { success: false, reason: 'Not enough coins' };
    }
    if (pack.price.gems && !this.progression.spendGems(pack.price.gems)) {
      return { success: false, reason: 'Not enough gems' };
    }

    // Generate pack contents
    const rewards = this.generatePackContents(pack);

    // Apply rewards
    rewards.clubs.forEach(club => {
      this.progression.addClubCards(club.id, club.cards);
    });

    return { success: true, rewards };
  }

  generatePackContents(pack) {
    const rewards = { clubs: [] };
    const contents = pack.contents;

    // Get club pools by rarity
    const clubsByRarity = {
      common: clubs.filter(c => c.rarity === 'common'),
      rare: clubs.filter(c => c.rarity === 'rare'),
      epic: clubs.filter(c => c.rarity === 'epic'),
      legendary: clubs.filter(c => c.rarity === 'legendary')
    };

    // Add guaranteed cards
    if (contents.guaranteedRare) {
      for (let i = 0; i < contents.guaranteedRare; i++) {
        const club = clubsByRarity.rare[Math.floor(Math.random() * clubsByRarity.rare.length)];
        this.addToRewards(rewards.clubs, club.id, 1);
      }
    }

    if (contents.guaranteedEpic) {
      for (let i = 0; i < contents.guaranteedEpic; i++) {
        const club = clubsByRarity.epic[Math.floor(Math.random() * clubsByRarity.epic.length)];
        this.addToRewards(rewards.clubs, club.id, 1);
      }
    }

    // Add random cards
    const baseCount = contents.clubCards.count -
      (contents.guaranteedRare || 0) -
      (contents.guaranteedEpic || 0);

    for (let i = 0; i < baseCount; i++) {
      let pool;
      const rand = Math.random();

      if (contents.legendaryChance && rand < contents.legendaryChance) {
        pool = clubsByRarity.legendary;
      } else if (contents.epicChance && rand < contents.epicChance + (contents.legendaryChance || 0)) {
        pool = clubsByRarity.epic;
      } else if (contents.clubCards.rarity === 'common') {
        pool = clubsByRarity.common;
      } else {
        // Mixed pool
        pool = rand < 0.6 ? clubsByRarity.common : clubsByRarity.rare;
      }

      if (pool.length > 0) {
        const club = pool[Math.floor(Math.random() * pool.length)];
        this.addToRewards(rewards.clubs, club.id, 1);
      }
    }

    return rewards;
  }

  addToRewards(clubList, clubId, cards) {
    const existing = clubList.find(c => c.id === clubId);
    if (existing) {
      existing.cards += cards;
    } else {
      clubList.push({ id: clubId, cards });
    }
  }

  purchaseCurrencyPack(packId) {
    const pack = this.storeItems.currencyPacks.find(p => p.id === packId);
    if (!pack) return { success: false, reason: 'Pack not found' };

    // Handle real money purchases (would integrate with app store)
    if (pack.price.realMoney) {
      return { success: false, reason: 'Real money purchases not implemented' };
    }

    // Handle gem to coin conversion
    if (pack.currency === 'coins' && pack.price.gems) {
      if (!this.progression.spendGems(pack.price.gems)) {
        return { success: false, reason: 'Not enough gems' };
      }
      this.progression.addCoins(pack.amount);
      return { success: true, received: { coins: pack.amount } };
    }

    return { success: false, reason: 'Invalid purchase' };
  }

  purchasePowerUpPack(packId) {
    const pack = this.storeItems.powerUpPacks.find(p => p.id === packId);
    if (!pack) return { success: false, reason: 'Pack not found' };

    // Check and spend currency
    if (pack.price.coins && pack.price.coins > 0) {
      if (!this.progression.spendCoins(Math.floor(pack.price.coins))) {
        return { success: false, reason: 'Not enough coins' };
      }
    }
    if (pack.price.gems && pack.price.gems > 0) {
      if (!this.progression.spendGems(Math.floor(pack.price.gems))) {
        return { success: false, reason: 'Not enough gems' };
      }
    }

    // Add power-ups
    this.progression.addPowerUp(pack.powerUpId, pack.amount);

    return { success: true, received: { powerUp: pack.powerUpId, amount: pack.amount } };
  }

  purchaseSpecialOffer(offerId) {
    const offer = this.specialOffers.find(o => o.id === offerId);
    if (!offer) return { success: false, reason: 'Offer not found' };

    // Check if expired
    if (Date.now() > offer.expiresAt) {
      return { success: false, reason: 'Offer expired' };
    }

    switch (offer.type) {
      case 'clubPack':
        // Apply discount to pack price
        const discountedPrice = {
          coins: offer.item.price.coins ? Math.floor(offer.item.price.coins * (1 - offer.discount)) : undefined,
          gems: offer.item.price.gems ? Math.floor(offer.item.price.gems * (1 - offer.discount)) : undefined
        };

        if (discountedPrice.coins && !this.progression.spendCoins(discountedPrice.coins)) {
          return { success: false, reason: 'Not enough coins' };
        }
        if (discountedPrice.gems && !this.progression.spendGems(discountedPrice.gems)) {
          return { success: false, reason: 'Not enough gems' };
        }

        const rewards = this.generatePackContents(offer.item);
        rewards.clubs.forEach(club => {
          this.progression.addClubCards(club.id, club.cards);
        });

        return { success: true, rewards };

      case 'clubCards':
        const cardPrice = Math.floor(offer.price.coins * (1 - (offer.discount || 0)));
        if (!this.progression.spendCoins(cardPrice)) {
          return { success: false, reason: 'Not enough coins' };
        }
        this.progression.addClubCards(offer.club.id, offer.cards);
        return { success: true, received: { club: offer.club.id, cards: offer.cards } };

      case 'powerUpBundle':
        let totalCoins = 0;
        offer.powerUps.forEach(pu => {
          totalCoins += (pu.cost.coins || 0) * pu.amount;
        });
        totalCoins = Math.floor(totalCoins * (1 - offer.discount));

        if (!this.progression.spendCoins(totalCoins)) {
          return { success: false, reason: 'Not enough coins' };
        }

        offer.powerUps.forEach(pu => {
          this.progression.addPowerUp(pu.id, pu.amount);
        });

        return { success: true, received: { powerUps: offer.powerUps } };

      default:
        return { success: false, reason: 'Unknown offer type' };
    }
  }

  // Speed up gift box unlock with gems
  speedUpGiftBox(boxId) {
    const boxes = this.progression.getGiftBoxes();
    const box = boxes.find(b => b.id === boxId);

    if (!box || !box.unlockStarted) {
      return { success: false, reason: 'Box not found or not unlocking' };
    }

    const remaining = this.progression.getGiftBoxTimeRemaining(box);
    const gemsRequired = Math.ceil(remaining / (60 * 60 * 1000)); // 1 gem per hour remaining

    if (!this.progression.spendGems(gemsRequired)) {
      return { success: false, reason: 'Not enough gems', required: gemsRequired };
    }

    // Set unlock time to now
    box.unlockStarted = Date.now() - box.unlockDuration;
    this.progression.savePlayerData();

    return { success: true };
  }

  // Get store data for UI
  getStoreData() {
    return {
      clubPacks: this.storeItems.clubPacks,
      currencyPacks: this.storeItems.currencyPacks,
      powerUpPacks: this.storeItems.powerUpPacks,
      specialOffers: this.specialOffers.filter(o => Date.now() < o.expiresAt)
    };
  }

  // Check if offers need refresh (call on app open)
  checkOffersRefresh() {
    const validOffers = this.specialOffers.filter(o => Date.now() < o.expiresAt);
    if (validOffers.length === 0) {
      this.refreshSpecialOffers();
    }
  }
}
