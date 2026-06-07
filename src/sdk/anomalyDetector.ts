/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 006 - anomalyDetector
 * Sensor Fusion, Spatial-Temporal Convoy Tracking & Signal Drift Estimator
 */

export interface TrackPoint {
  lat: number;
  lng: number;
  timestamp: string; // ISO or raw clock HH:MM:SS
  altitude: number;
}

export interface ConvoyState {
  points: TrackPoint[];
  estimatedVehicleCount: number;
}

/**
 * Parses track coordinates over time and alerts for anomalous acceleration or course deviation
 */
export function detectMovementAnomaly(convoy: ConvoyState): {
  isAnomalous: boolean;
  rationales: string[];
  calculatedSpeedKmh: number;
} {
  const rationales: string[] = [];
  let isAnomalous = false;

  if (convoy.points.length < 2) {
    return { isAnomalous: false, rationales: ["بيانات تتبع غير كافية للحسم"], calculatedSpeedKmh: 0 };
  }

  // Calculate overall speed between first and last point
  const pStart = convoy.points[0];
  const pEnd = convoy.points[convoy.points.length - 1];

  // Geodesic distance approximation
  const R = 6371; // Earth km
  const dLat = ((pEnd.lat - pStart.lat) * Math.PI) / 180;
  const dLng = ((pEnd.lng - pStart.lng) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((pStart.lat * Math.PI) / 180) * Math.cos((pEnd.lat * Math.PI) / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const distanceKm = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Time diff estimation (mocking 15 min updates if timestamps are HH:MM:SS or parsing)
  const parseSec = (t: string) => {
    const parts = t.split(":").map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return 0;
  };

  const tStartSec = parseSec(pStart.timestamp);
  const tEndSec = parseSec(pEnd.timestamp);
  let timeHours = Math.abs(tEndSec - tStartSec) / 3600;
  if (timeHours === 0) timeHours = 0.25; // default to 15 mins fallback

  const speedKmh = parseFloat((distanceKm / timeHours).toFixed(1));

  // Check 1: Speed exceeding tactical limits for typical desert trails (max 80 km/h)
  if (speedKmh > 85.0) {
    isAnomalous = true;
    rationales.push(`سعر الحركة مشبوه ومتجاوز للسرعة التعبوية القصوى للممرات الوعرة (${speedKmh} كم/ساعة).`);
  }

  // Check 2: Massive sudden vertical offset (altitude jump indicating air dropped cargo or drone flight)
  const altitudeDiff = Math.abs(pEnd.altitude - pStart.altitude);
  if (altitudeDiff > 450) {
    isAnomalous = true;
    rationales.push(`إزاحة رأسية مفاجئة بالارتفاع قد تشير لقفزة بالمظلات أو منصات طيران مسيرة (${altitudeDiff} م).`);
  }

  // Check 3: Vehicle pack exceeds secure cluster limits
  if (convoy.estimatedVehicleCount > 15) {
    isAnomalous = true;
    rationales.push(`حجم الرتل يتجاوز معايير التمويه وحركة الآليات الصامتة (${convoy.estimatedVehicleCount} مركبة).`);
  }

  return {
    isAnomalous,
    rationales,
    calculatedSpeedKmh: speedKmh
  };
}
