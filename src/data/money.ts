export function parseDecimalMinorUnits(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(trimmed)) return null;

  const [whole, fraction = ''] = trimmed.replace(',', '.').split('.');
  const wholeBig = BigInt(whole);
  const fractionMinor = Number(fraction.padEnd(2, '0') || '0');
  const minorBig = wholeBig * 100n + BigInt(fractionMinor);
  if (minorBig > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  const minor = Number(minorBig);
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null;
}

export function formatMinorUnits(amountMinor: number, currency = 'TRY', locale = 'tr-TR'): string {
  if (!Number.isSafeInteger(amountMinor)) throw new Error('Amount exceeds the safe integer range');
  const sign = amountMinor < 0 ? -1 : 1;
  const absoluteMinor = Math.abs(amountMinor);
  const whole = Math.floor(absoluteMinor / 100);
  const fraction = absoluteMinor % 100;
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const parts = formatter.formatToParts(sign * whole);
  const decimalSeparator = new Intl.NumberFormat(locale, {
    useGrouping: false,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).formatToParts(1.1).find(part => part.type === 'decimal')?.value ?? '.';
  let lastIntegerIndex = -1;
  parts.forEach((part, index) => {
    if (part.type === 'integer') lastIntegerIndex = index;
  });
  const fractionText = fraction.toString().padStart(2, '0');
  return parts.map((part, index) =>
    index === lastIntegerIndex
      ? `${part.value}${decimalSeparator}${fractionText}`
      : part.value,
  ).join('');
}

export function minorUnitsToDecimal(amountMinor: number): string {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) throw new Error('Amount must be a safe positive minor-unit value');
  return `${Math.floor(amountMinor / 100)}.${(amountMinor % 100).toString().padStart(2, '0')}`;
}
