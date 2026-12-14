export function formatCurrency(amount: number, symbol = '₹'): string {
  const absFormatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(Math.abs(amount));

  return amount < 0 ? `-${symbol}${absFormatted}` : `${symbol}${absFormatted}`;
}

export function formatCompactCurrency(amount: number, symbol = '₹'): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}${symbol}${(abs / 10000000).toFixed(1)}Cr`;
  }
  if (abs >= 100000) {
    return `${sign}${symbol}${(abs / 100000).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}${symbol}${(abs / 1000).toFixed(1)}k`;
  }
  return `${sign}${symbol}${Math.round(abs)}`;
}
