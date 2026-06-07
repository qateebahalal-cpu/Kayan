/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 005 - threatCalculators
 * Multi-Variable Threat Assessment scoring systems and Correlation Matrix model
 */

export interface ThreatFactors {
  personnelCount: number;
  armorCount: number;
  artilleryCount: number;
  hasAirSupport: boolean;
  radarJammingLevel: number; // 0-10
  terrainSlopeModifier: number; // 0.0 - 2.0
  communicationReliability: number; // 0.0 - 1.0 (inverse threat)
}

/**
 * Computes direct numerical threat score for a spot or military troop structure
 * Returns a score between 0 and 100
 */
export function calculateTacticalThreatScore(factors: ThreatFactors): number {
  const personnelWeight = 0.15;
  const armorWeight = 0.25;
  const artilleryWeight = 0.30;
  const airSupportWeight = 15.0; // Flat addition
  const jammingWeight = 1.8; // Per point

  let baseScore =
    factors.personnelCount * personnelWeight +
    factors.armorCount * armorWeight +
    factors.artilleryCount * artilleryWeight;

  if (factors.hasAirSupport) {
    baseScore += airSupportWeight;
  }

  baseScore += factors.radarJammingLevel * jammingWeight;
  
  // Apply terrain modifiers (mountains increase defensive stance but degrade mobility)
  baseScore = baseScore * factors.terrainSlopeModifier;

  // Comm stability decreases successful ambushes
  const commFactor = 1.0 - (factors.communicationReliability * 0.4);
  baseScore = baseScore * commFactor;

  // Clamp result between 0 and 100
  return Math.min(100, Math.max(0, parseFloat(baseScore.toFixed(1))));
}

/**
 * Predicts incident likelihood based on correlation indices of surrounding activity
 */
export function evaluateOperationalRiskIndex(
  recentAmbushAlertsCount: number,
  coordinatesProximityKm: number,
  intelligenceSourceReliability: "A" | "B" | "C" | "D" | "F"
): { riskLevel: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW"; score: number } {
  let sourceModifier = 0.5;
  switch (intelligenceSourceReliability) {
    case "A": sourceModifier = 1.0; break;
    case "B": sourceModifier = 0.85; break;
    case "C": sourceModifier = 0.70; break;
    case "D": sourceModifier = 0.50; break;
    case "F": sourceModifier = 0.20; break;
  }

  // Linear assessment
  const spatialImmediacy = Math.max(0, 100 - coordinatesProximityKm * 4); // Risk drops 4% per km
  const activityWeight = recentAmbushAlertsCount * 12;

  const finalScore = parseFloat(((spatialImmediacy + activityWeight) * sourceModifier).toFixed(1));

  let level: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" = "LOW";
  if (finalScore >= 80) {
    level = "CRITICAL";
  } else if (finalScore >= 55) {
    level = "HIGH";
  } else if (finalScore >= 30) {
    level = "MEDIUM";
  }

  return {
    riskLevel: level,
    score: finalScore
  };
}
