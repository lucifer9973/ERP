const INDIAN_UNITS = [
  { value: 1_00_00_00_000, label: 'Cr' },
  { value: 1_00_00_000, label: 'L' },
  { value: 1_00_000, label: 'L' },
  { value: 1_000, label: 'K' },
];

export function formatIndianNumber(value: number, includeSymbol = true): string {
  const sign = value < 0 ? '-' : '';
  const absValue = Math.abs(value);

  if (absValue < 1000) {
    return `${sign}${includeSymbol ? '₹' : ''}${absValue.toLocaleString('en-IN')}`;
  }

  for (const { value: unitValue, label } of INDIAN_UNITS) {
    if (absValue >= unitValue) {
      const formatted = (absValue / unitValue).toFixed(absValue % unitValue === 0 ? 0 : 1);
      return `${sign}${includeSymbol ? '₹' : ''}${formatted}${label}`;
    }
  }

  return `${sign}${includeSymbol ? '₹' : ''}${absValue.toLocaleString('en-IN')}`;
}

export function formatCurrency(value: number): string {
  return formatIndianNumber(value, true);
}

export function formatCompactCurrency(value: number): string {
  const sign = value < 0 ? '-' : '';
  const absValue = Math.abs(value);

  if (absValue < 1000) {
    return `${sign}₹${absValue}`;
  }

  for (const { value: unitValue, label } of INDIAN_UNITS) {
    if (absValue >= unitValue) {
      const formatted = (absValue / unitValue).toFixed(absValue % unitValue === 0 ? 0 : 1);
      return `${sign}₹${formatted}${label}`;
    }
  }

  return `${sign}₹${absValue.toLocaleString('en-IN')}`;
}

export function parseIndianNumber(str: string): number {
  const cleaned = str.replace(/[₹,]/g, '').trim();
  const match = cleaned.match(/^(-?)(\d+(?:\.\d+)?)([KLCr]?)$/i);

  if (!match) return 0;

  const [, sign, numStr, unit] = match;
  const num = parseFloat(numStr);

  const multipliers: Record<string, number> = {
    k: 1_000,
    K: 1_000,
    l: 1_00_000,
    L: 1_00_000,
    c: 1_00_00_000,
    C: 1_00_00_000,
    r: 1_00_00_000,
    R: 1_00_00_000,
  };

  const multiplier = multipliers[unit] || 1;
  const result = num * multiplier;

  return sign === '-' ? -result : result;
}

export function formatFeeAmount(amount: number, showSymbol = true): string {
  if (amount === 0) return showSymbol ? '₹0' : '0';
  return formatIndianNumber(amount, showSymbol);
}

export function formatFeeCompact(amount: number): string {
  return formatCompactCurrency(amount);
}
