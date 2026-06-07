/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 007 - auditLogger
 * Secure Chained Audit Logs Engine preventing unauthorized deletion of system logs
 */

import { generateAuditHMAC } from "./cryptography";

export interface TacticalAuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  classification: string;
  previousHash: string;
  hash: string;
}

/**
 * Builds a secure cryptographically chained log structure
 */
export function createChainedAuditLog(
  logs: TacticalAuditLog[],
  user: string,
  action: string,
  classification: "SECRET" | "TOP_SECRET" | "CONFIDENTIAL"
): TacticalAuditLog {
  const previousLog = logs[0]; // Fetch latest head log
  const prevHash = previousLog ? previousLog.hash : "ROOT_SECURE_HASH_0000";
  const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
  
  const id = `AUD_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
  const unhashedBody = `${id}|${timestamp}|${user}|${action}|${classification}|${prevHash}`;
  
  // Create secure hash key based on OPSEC salt seed
  const hash = generateAuditHMAC(unhashedBody, "SOU_SECURE_OPSEC_KEY_CHAIN_2026");

  return {
    id,
    timestamp,
    user,
    action,
    classification,
    previousHash: prevHash,
    hash
  };
}

/**
 * Verifies the integrity of the audit log chain. Returns true if fully intact.
 */
export function verifyChainIntegrity(chain: TacticalAuditLog[]): boolean {
  if (chain.length <= 1) return true;
  
  // Traverse logs from bottom to top to confirm previous hash links
  for (let i = 0; i < chain.length - 1; i++) {
    const current = chain[i];
    const previous = chain[i + 1]; // Chain is sorted anti-chronologically (latest first)
    
    // Check if the previous hash strictly matches
    if (current.previousHash !== previous.hash) {
      return false; // Interrupted block chain!
    }

    // Verify self-hash integrity
    const body = `${current.id}|${current.timestamp}|${current.user}|${current.action}|${current.classification}|${current.previousHash}`;
    const calculated = generateAuditHMAC(body, "SOU_SECURE_OPSEC_KEY_CHAIN_2026");
    if (current.hash !== calculated) {
      return false; // Tampered content!
    }
  }

  return true;
}
