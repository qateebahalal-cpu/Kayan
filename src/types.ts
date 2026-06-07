/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MilitaryReport {
  id: string;
  title: string;
  classification: "SECRET" | "TOP_SECRET" | "CONFIDENTIAL" | "RESTRICTED" | "UNCLASSIFIED";
  date: string;
  author: string;
  content: string;
  templateType: string;
  coordinates: string[];
  attachments: Attachment[];
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: string;
  url: string;
  capturedAt?: string;
  metadata?: string;
}

export interface MapSymbol {
  id: string;
  type: "infantry" | "armor" | "artillery" | "command" | "ambush" | "obstacle" | "depot" | "airdefense";
  affiliation: "FRIEND" | "HOSTILE" | "NEUTRAL" | "UNKNOWN";
  lat: number;
  lng: number;
  label: string;
  size: number;
}

export interface MapLine {
  id: string;
  type: "route" | "boundary" | "attack" | "defense";
  points: [number, number][];
  label: string;
  affiliation: "FRIEND" | "HOSTILE" | "NEUTRAL";
}

export interface GraphNode {
  id: string;
  label: string;
  type: "person" | "organization" | "location" | "event" | "resource";
  threatLevel: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "NONE";
  details?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: "command" | "communication" | "financial" | "logistical" | "familial";
  strength: number; // 1-10
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  category: "attack" | "movement" | "meeting" | "supply";
  location: string;
  confidence: "CONFIRMED" | "LIKELY" | "POSSIBLE";
}

export interface PdfDocument {
  id: string;
  name: string;
  status: "unprocessed" | "processing" | "processed" | "error";
  pages: number;
  extractedEntitiesCount?: number;
  threatAssessmentScore?: number;
}

export interface ActiveInference {
  id: string;
  title: string;
  probability: number; // 0-100
  description: string;
  evidence: string[];
}

export interface ProactiveAlert {
  id: string;
  type: "match" | "contradiction" | "anomalous_movement" | "threat_spike";
  title: string;
  message: string;
  timestamp: string;
  urgency: "CRITICAL" | "HIGH" | "MEDIUM";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  classification: string;
  status: "SUCCESS" | "WARNING" | "FAILED";
}
