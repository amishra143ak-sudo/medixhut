import { Store, Product, SmartBasketMatch, PlatformSettings } from '../types';
import { calculateDistanceKm, estimateDeliveryMinutes } from './mapService';

export interface StoreRankingInput {
  store: Store;
  distanceKm: number;
  estimatedMinutes: number;
  availableProductsCount?: number;
  totalRequestedProductsCount?: number;
  averageProductPrice?: number;
}

export interface RankedStore {
  store: Store;
  distanceKm: number;
  estimatedMinutes: number;
  totalScore: number;
  breakdown: {
    availabilityScore: number;
    distanceScore: number;
    speedScore: number;
    ratingScore: number;
    priceScore: number;
  };
}

/**
 * Smart Retailer Ranking Algorithm
 * Default Weights: Availability 40%, Distance 25%, Speed 20%, Rating 10%, Price 5%
 */
export function rankStores(
  stores: Store[],
  userLocation: { latitude: number; longitude: number },
  settings: PlatformSettings,
  filterOpenOnly: boolean = false
): RankedStore[] {
  const eligibleStores = stores.filter((s) => {
    if (s.status !== 'ACTIVE') return false;
    if (filterOpenOnly && !s.isOpen) return false;
    return true;
  });

  const ranked: RankedStore[] = eligibleStores.map((store) => {
    const distanceKm = calculateDistanceKm(userLocation, {
      latitude: store.latitude,
      longitude: store.longitude,
    });
    const estimatedMinutes = estimateDeliveryMinutes(
      distanceKm,
      store.avgPrepTimeMinutes
    );

    // 1. Distance Score (0 to 100): closer = higher
    // Assuming max radius 10km
    const distanceScore = Math.max(0, 100 - (distanceKm / 10) * 100);

    // 2. Delivery Speed Score (0 to 100): faster = higher
    // Assuming 60 min is max acceptable
    const speedScore = Math.max(0, 100 - (estimatedMinutes / 60) * 100);

    // 3. Rating Score (0 to 100): 5.0 = 100
    const ratingScore = (store.rating / 5.0) * 100;

    // 4. Availability Score default
    const availabilityScore = store.isOpen ? 100 : 20;

    // 5. Price / Value baseline score
    const priceScore = 85;

    const weights = settings.rankingWeights;
    const totalScore =
      availabilityScore * weights.availability +
      distanceScore * weights.distance +
      speedScore * weights.deliverySpeed +
      ratingScore * weights.rating +
      priceScore * weights.price;

    return {
      store,
      distanceKm,
      estimatedMinutes,
      totalScore: Math.round(totalScore * 10) / 10,
      breakdown: {
        availabilityScore,
        distanceScore,
        speedScore,
        ratingScore,
        priceScore,
      },
    };
  });

  // Sort descending by total score
  return ranked.sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Smart Basket Algorithm:
 * Evaluates an entire grocery list across all nearby stores to find
 * the "Best Complete Basket" (highest fulfillment, lowest cost, fastest delivery).
 */
export function calculateSmartBaskets(
  queryItemNames: string[],
  allProducts: Product[],
  allStores: Store[],
  userLocation: { latitude: number; longitude: number }
): SmartBasketMatch[] {
  if (queryItemNames.length === 0) return [];

  const results: SmartBasketMatch[] = [];

  allStores.forEach((store) => {
    if (store.status !== 'ACTIVE') return;

    const storeProducts = allProducts.filter(
      (p) => p.storeId === store.id && p.isActive
    );

    const matchedProducts: { queryName: string; product: Product }[] = [];
    const missingItems: string[] = [];
    let totalPrice = 0;
    let mrpTotal = 0;

    queryItemNames.forEach((query) => {
      const qLower = query.toLowerCase().trim();
      const match = storeProducts.find(
        (p) =>
          p.stockStatus !== 'OUT_OF_STOCK' &&
          (p.name.toLowerCase().includes(qLower) ||
            p.category.toLowerCase().includes(qLower) ||
            p.tags?.some((t) => t.toLowerCase().includes(qLower)))
      );

      if (match) {
        matchedProducts.push({ queryName: query, product: match });
        totalPrice += match.sellingPrice;
        mrpTotal += match.mrp;
      } else {
        missingItems.push(query);
      }
    });

    const distanceKm = calculateDistanceKm(userLocation, {
      latitude: store.latitude,
      longitude: store.longitude,
    });
    const estimatedDeliveryMinutes = estimateDeliveryMinutes(
      distanceKm,
      store.avgPrepTimeMinutes
    );

    const availableItemCount = matchedProducts.length;
    const totalItemCount = queryItemNames.length;
    const isCompleteMatch = availableItemCount === totalItemCount;

    // Score calculation
    // Complete match gets big boost (50 pts), price savings gets up to 30 pts, speed gets up to 20 pts
    const completenessRatio = availableItemCount / totalItemCount;
    let score = completenessRatio * 60;
    if (isCompleteMatch) score += 20;
    // Lower price bonus
    if (totalPrice > 0) {
      score += Math.max(0, 10 - (totalPrice / 1000) * 2);
    }
    // Speed bonus
    score += Math.max(0, 10 - distanceKm * 1.5);

    results.push({
      store,
      availableItemCount,
      totalItemCount,
      isCompleteMatch,
      missingItems,
      totalPrice,
      mrpTotal,
      estimatedDeliveryMinutes,
      distanceKm,
      score: Math.round(score * 10) / 10,
      matchedProducts,
    });
  });

  // Sort by completeness first, then highest score
  return results.sort((a, b) => {
    if (a.isCompleteMatch !== b.isCompleteMatch) {
      return a.isCompleteMatch ? -1 : 1;
    }
    if (b.availableItemCount !== a.availableItemCount) {
      return b.availableItemCount - a.availableItemCount;
    }
    return b.score - a.score;
  });
}
