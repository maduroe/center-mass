/** Rounds to the 0.1 kg shown everywhere, without producing -0. */
export function roundKg(value: number): number {
  return Math.round(value * 10) / 10 || 0;
}

/** A signed change such as "+0.4 kg" or "−0.2 kg". */
export function formatChange(changeKg: number): string {
  const rounded = roundKg(changeKg);
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";

  return `${sign}${Math.abs(rounded).toFixed(1)} kg`;
}
