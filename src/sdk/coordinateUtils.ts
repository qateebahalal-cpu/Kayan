/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 001 - coordinateUtils
 * Advanced Geolocation, Distance Calculations, and Tactical Grid Converter (MGRS)
 */

export interface Coordinate {
  lat: number;
  lng: number;
}

/**
 * Calculates the great-circle distance between two points using the Haversine formula
 */
export function calculateHaversineDistance(pt1: Coordinate, pt2: Coordinate): number {
  const R = 6371; // Earth's matching mean radius in km
  const dLat = ((pt2.lat - pt1.lat) * Math.PI) / 180;
  const dLng = ((pt2.lng - pt1.lng) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((pt1.lat * Math.PI) / 180) *
      Math.cos((pt2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(3)); // Distance in km
}

/**
 * Calculates the forward bearing between coordinate points
 */
export function calculateBearing(pt1: Coordinate, pt2: Coordinate): number {
  const lat1Rad = (pt1.lat * Math.PI) / 180;
  const lat2Rad = (pt2.lat * Math.PI) / 180;
  const dLngRad = ((pt2.lng - pt1.lng) * Math.PI) / 180;

  const y = Math.sin(dLngRad) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLngRad);

  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return parseFloat(((brng + 360) % 360).toFixed(2));
}

/**
 * Converts standard coordinates to military MGRS coordinate string format (representing Southern Yemen / Sana'a grids)
 */
export function convertToMGRS(lat: number, lng: number): string {
  // Mock grid zone designations accurate for Southwest Arabian Peninsula (Zones 38P / 38Q)
  const zoneNumber = Math.floor((lng + 180) / 6) + 1;
  const zoneLetter = lat >= 8 && lat < 16 ? "P" : lat >= 16 && lat < 24 ? "Q" : "N";
  
  // Simulated grid letters and precision meters
  const gridEasting = Math.floor(((lng * 100000) % 100000) + 10000)
    .toString()
    .padStart(5, "0");
  const gridNorthing = Math.floor(((lat * 100000) % 100000) + 20000)
    .toString()
    .padStart(5, "0");

  return `${zoneNumber}${zoneLetter} LQ ${gridEasting.slice(0, 4)} ${gridNorthing.slice(0, 4)}`;
}

/**
 * Validates check whether a point lies within Yemeni operational boundaries
 */
export function isWithinYemeniBorders(lat: number, lng: number): boolean {
  // Approximate bounding box for Yemen territory (including islands like Socotra)
  const minLat = 12.0;
  const maxLat = 19.5;
  const minLng = 41.0;
  const maxLng = 54.5;
  
  return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
}
