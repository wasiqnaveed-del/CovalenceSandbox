/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Generates the next serial ID in sequence.
 * Finds the highest numeric suffix for the given prefix among existing IDs and increments it by 1.
 * Default starting sequence is 1001 if no matching elements are found.
 */
export function generateNextId(existingIds: string[], prefix: string, defaultStart: number = 1001): string {
  let maxNum = defaultStart - 1;

  for (const id of existingIds) {
    if (id && id.startsWith(prefix)) {
      const numPart = id.substring(prefix.length);
      const parsed = parseInt(numPart, 10);
      if (!isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  const nextNum = maxNum + 1;
  return `${prefix}${nextNum}`;
}
