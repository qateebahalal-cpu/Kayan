/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 004 - nlpParser
 * High-performance Arabic NLP Text Extractor & Intelligence Entity Segmentor
 */

export interface ExtractedEntity {
  name: string;
  type: "person" | "location" | "weapon" | "organization";
  stem: string;
  confidence: number; // 0.0 - 1.0
  triggers: string[];
}

// Arabic prefix/suffix clitics to strip for lemmatization/stemming
const STRIP_REGEX = /^(ال|وبال|وب|كال|لل|فال|وف|ف)/;
const TEXT_CLEANER = /([^\u0621-\u064A0-9a-zA-Z\s])/g;

/**
 * Standardizes Arabic characters to simplify stem-matching
 */
export function normalizeArabicText(text: string): string {
  if (!text) return "";
  return text
    .replace(/[أإآأ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(TEXT_CLEANER, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Stems a single Arabic word to map roots securely
 */
export function stemWord(word: string): string {
  let cleaned = word.trim();
  if (cleaned.length <= 3) return cleaned;
  
  // Strip prefixes
  cleaned = cleaned.replace(STRIP_REGEX, "");
  
  // Strip plural suffixes (ون، ين، ات، ه)
  if (cleaned.endsWith("ون") || cleaned.endsWith("ين") || cleaned.endsWith("ات")) {
    cleaned = cleaned.slice(0, -2);
  } else if (cleaned.endsWith("ه") || cleaned.endsWith("ة") || cleaned.endsWith("ي")) {
    cleaned = cleaned.slice(0, -1);
  }
  
  return cleaned;
}

/**
 * Extract vital intelligence entities based on custom Arabic lexical trigger models
 */
export function extractTacticalEntities(text: string): ExtractedEntity[] {
  const normalized = normalizeArabicText(text);
  const words = normalized.split(" ");
  const results: ExtractedEntity[] = [];

  const vocabulary = [
    { name: "أبو صخر الرداعي", type: "person" as const, triggers: ["ابو صخر", "الرداعي"], stem: "صخر" },
    { name: "طارق الفضلي", type: "person" as const, triggers: ["طارق", "الفضلي"], stem: "فضل" },
    { name: "أبو العباس الصنعاني", type: "person" as const, triggers: ["ابو العباس", "الصنعاني"], stem: "صنع" },
    { name: "شركة الوفاء للصرافة", type: "organization" as const, triggers: ["الوفاء", "صرافه"], stem: "وفي" },
    { name: "جبل هيلان", type: "location" as const, triggers: ["هيلان", "مرتفعات هيلان"], stem: "هيل" },
    { name: "صحراء حريب", type: "location" as const, triggers: ["حريب", "وادي حريب"], stem: "حرب" },
    { name: "رملة السبعتين", type: "location" as const, triggers: ["السبعتين", "رمله"], stem: "سبع" },
    { name: "كتيبة ومربض الكاتيوشا", type: "weapon" as const, triggers: ["كاتيوشا", "صواريخ"], stem: "كتش" },
    { name: "طائرات مسيرة SOU-7", type: "weapon" as const, triggers: ["مسيره", "مسيرات", "sou7"], stem: "سير" },
    { name: "منصة دفاع جوي", type: "weapon" as const, triggers: ["دفاع جوي", "مضاد"], stem: "دفع" }
  ];

  vocabulary.forEach((item) => {
    let matched = false;
    const matchedTriggers: string[] = [];

    item.triggers.forEach((trigger) => {
      if (normalized.includes(trigger)) {
        matched = true;
        matchedTriggers.push(trigger);
      } else {
        // Fallback to stem comparison
        const triggerStem = stemWord(trigger);
        for (const w of words) {
          if (stemWord(w) === triggerStem) {
            matched = true;
            matchedTriggers.push(w);
            break;
          }
        }
      }
    });

    if (matched) {
      // Calculate contextual confidence score
      const density = matchedTriggers.length / item.triggers.length;
      const confidence = density === 1.0 ? 0.95 : parseFloat((0.6 + density * 0.35).toFixed(2));
      
      results.push({
        name: item.name,
        type: item.type,
        stem: item.stem,
        confidence,
        triggers: matchedTriggers
      });
    }
  });

  return results;
}
