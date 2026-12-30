// The caller validates its own set of suffixes and whether zero is allowed.
export function exactBytes(value: string, suffix: string): number | undefined {
  const unit = suffix.toUpperCase();
  const power = "BKMGT".indexOf(unit[0]);
  if (power < 0) return;
  const multiplier = (unit.includes("I") ? 1024n : 1000n) ** BigInt(power);
  const [whole, decimal = ""] = value.split(".");
  const integer = whole.replace(/^0+/, "") || "0";
  const fraction = decimal.replace(/0+$/, "");
  // No unit exceeds 2^40 bytes. Additional nonzero digits cannot yield whole bytes.
  if (integer.length > 16 || fraction.length > 40) return;
  const scaled = BigInt(integer + fraction) * multiplier;
  const scale = 10n ** BigInt(fraction.length);
  if (scaled % scale) return;
  const bytes = Number(scaled / scale);
  return Number.isSafeInteger(bytes) ? bytes : undefined;
}
