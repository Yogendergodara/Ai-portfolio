// Which metric values may count up (DESIGN §9.1): a plain number, optionally with a currency or "~" prefix and a
// simple suffix. Compound values (`0.098 → 0.0086`, `7 of 7`, `1024-d`, `Rank 108`) and zero are never animated.
// `500/500` counts the first part. Erasable TypeScript only.

export interface CountSpec {
  /** The number to count up to. */
  number: number;
  decimals: number;
  grouped: boolean;
  prefix: string;
  suffix: string;
}

const PATTERN = /^([~$]?)(\d[\d,]*)(\.\d+)?((?:\/\d+)?[%×M+]?(?:\s[A-Za-z][A-Za-z -]*)?)$/;

export function parseCount(value: string): CountSpec | null {
  const m = PATTERN.exec(value);
  if (!m) return null;
  const number = Number(m[2].replace(/,/g, "") + (m[3] ?? ""));
  if (!(number > 0)) return null; // 0 -> 0 would not move
  return {
    number,
    decimals: m[3] ? m[3].length - 1 : 0,
    grouped: m[2].includes(","),
    prefix: m[1],
    suffix: m[4],
  };
}
