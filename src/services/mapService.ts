// Map and Geolocation services abstraction

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculates distance between two coordinates in kilometers using Haversine formula
 */
export function calculateDistanceKm(
  coord1: GeoCoordinates,
  coord2: GeoCoordinates
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const dLon = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.latitude * Math.PI) / 180) *
      Math.cos((coord2.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10; // Round to 1 decimal place
}

/**
 * Estimates delivery time in minutes based on distance and store prep time
 */
export function estimateDeliveryMinutes(
  distanceKm: number,
  storePrepMinutes: number = 10
): number {
  // Assume average urban bike speed of 18 km/h (approx 3.3 min/km) + 3 min buffer
  const transitTime = Math.ceil(distanceKm * 3.5);
  return storePrepMinutes + transitTime + 2;
}

/**
 * Calculates customer delivery fee according to platform slabs
 */
export function calculateDeliveryFee(
  distanceKm: number,
  slabs: { minKm: number; maxKm: number; fee: number }[]
): number {
  const matchedSlab = slabs.find(
    (s) => distanceKm >= s.minKm && distanceKm < s.maxKm
  );
  if (matchedSlab) {
    return matchedSlab.fee;
  }
  return slabs[slabs.length - 1]?.fee || 35;
}

/**
 * Calculates delivery partner earning for a trip
 */
export function calculatePartnerEarning(
  distanceKm: number,
  baseEarning: number = 20,
  perKmRate: number = 6
): number {
  return Math.round(baseEarning + distanceKm * perKmRate);
}
