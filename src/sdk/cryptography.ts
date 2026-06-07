/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 003 - cryptography
 * Military Cryptographic Rotor, Cipher Blocks, and Arabic Custom Substitution Decryption Engine
 */

// Custom substitution alphabet targeting Arabic language frequencies for operations camouflage
const ARABIC_ALPHABET = "أبتثجحخدذرزسشصضطظعغفقكلمنهويءآأؤإئ".split("");
const SHUFFLED_ROTORS = "ضصثقفغعهخحجدشسيبتلنمكطظزوةىلارؤءئإأ".split("");

/**
 * Encrypts custom messages using a simulated military rotor substitution cipher combined with Base64 transposition
 */
export function encryptArabicCipher(text: string, secretKey: string): string {
  // Key hash shift parameter
  let shift = 0;
  for (let i = 0; i < secretKey.length; i++) {
    shift += secretKey.charCodeAt(i);
  }
  shift = shift % ARABIC_ALPHABET.length;

  // Perform substitution and shifting
  const characters = text.split("");
  const cipheredChars = characters.map((char) => {
    const idx = ARABIC_ALPHABET.indexOf(char);
    if (idx !== -1) {
      const rotorIdx = (idx + shift) % SHUFFLED_ROTORS.length;
      return SHUFFLED_ROTORS[rotorIdx];
    }
    return char;
  });

  const cipheredText = cipheredChars.join("");
  
  // Outer layer: Base64 obfuscation for transmission over radio channels
  try {
    return btoa(unescape(encodeURIComponent(cipheredText)));
  } catch (e) {
    return cipheredText;
  }
}

/**
 * Decrypts encrypted Arabic operational notes using rotor inverses
 */
export function decryptArabicCipher(cipherText: string, secretKey: string): string {
  let decodedText = cipherText;
  try {
    decodedText = decodeURIComponent(escape(atob(cipherText)));
  } catch (e) {
    // Treat as raw text if btoa fails
  }

  let shift = 0;
  for (let i = 0; i < secretKey.length; i++) {
    shift += secretKey.charCodeAt(i);
  }
  shift = shift % ARABIC_ALPHABET.length;

  const characters = decodedText.split("");
  const decipheredChars = characters.map((char) => {
    const rotorIdx = SHUFFLED_ROTORS.indexOf(char);
    if (rotorIdx !== -1) {
      let targetIdx = (rotorIdx - shift) % ARABIC_ALPHABET.length;
      if (targetIdx < 0) {
        targetIdx += ARABIC_ALPHABET.length;
      }
      return ARABIC_ALPHABET[targetIdx];
    }
    return char;
  });

  return decipheredChars.join("");
}

/**
 * Generates a mock SHA-256 HMAC representing cryptographic signatures of reports to prevent interception modification
 */
export function generateAuditHMAC(body: string, keySeed: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  
  const content = body + keySeed;
  for (let i = 0; i < content.length; i++) {
    const ch = content.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  
  const signatureBytes = ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")).toUpperCase();
  return `SIG_${signatureBytes}`;
}
