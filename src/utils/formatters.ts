/**
 * Standardized money, gain/loss, and percentage formatting utilities for KidStock
 */

export interface FormattedGainLoss {
  isPositive: boolean;
  isZero: boolean;
  amountFormatted: string; // e.g. "+$1.57", "-$0.04", "$0.00"
  percentFormatted: string; // e.g. "+7.5%", "-0.2%", "0.0%"
  combined: string; // e.g. "+$1.57 (+7.5%)"
  badgeClasses: string; // CSS classes for badges/pills
  textClasses: string; // CSS classes for plain text
}

let activeCurrencySymbol = '$';

export function setActiveCurrencySymbol(symbol: string): void {
  activeCurrencySymbol = symbol || '$';
}

export function getActiveCurrencySymbol(): string {
  return activeCurrencySymbol;
}

export function formatCurrency(amount: number, currencySymbol = getActiveCurrencySymbol()): string {
  const isNegative = amount < -0.005;
  const abs = Math.abs(amount).toFixed(2);
  return isNegative ? `\u200E-${currencySymbol}${abs}` : `${currencySymbol}${abs}`;
}

/**
 * Consistently format Gain/Loss values with correct minus signs, plus signs, and currencies.
 * Prevents glitchy combinations like "$-0.04" or "-$0.00" -> ensures "-$0.04", "$0.00", or "+$1.57".
 */
export function formatGainLoss(
  amount: number,
  percent?: number,
  currencySymbol = getActiveCurrencySymbol()
): FormattedGainLoss {
  const isZero = Math.abs(amount) < 0.005;
  const isPositive = amount > 0 && !isZero;
  const isNegative = amount < 0 && !isZero;

  const sign = isPositive ? '+' : isNegative ? '-' : '';
  const absAmount = isZero ? '0.00' : Math.abs(amount).toFixed(2);
  // Prepend \u200E (LTR mark) to lock standard financial notation regardless of RTL context
  const amountFormatted = `\u200E${sign}${currencySymbol}${absAmount}`;

  let percentFormatted = '';
  if (percent !== undefined) {
    const pIsZero = Math.abs(percent) < 0.05;
    const pSign = !pIsZero && percent > 0 ? '+' : !pIsZero && percent < 0 ? '-' : '';
    const absPercent = pIsZero ? '0.0' : Math.abs(percent).toFixed(1);
    percentFormatted = `\u200E${pSign}${absPercent}%`;
  }

  const combined = percentFormatted ? `${amountFormatted} (${percentFormatted})` : amountFormatted;

  const badgeClasses = isPositive
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-bold'
    : isNegative
    ? 'bg-rose-50 text-rose-700 border border-rose-200/80 font-bold'
    : 'bg-slate-50 text-slate-600 border border-slate-200/80 font-bold';

  const textClasses = isPositive
    ? 'text-emerald-600 font-bold'
    : isNegative
    ? 'text-rose-600 font-bold'
    : 'text-slate-600 font-bold';

  return {
    isPositive,
    isZero,
    amountFormatted,
    percentFormatted,
    combined,
    badgeClasses,
    textClasses,
  };
}

/**
 * Formats an ISO date string or Date as dd/mm/yyyy.
 */
export function formatDate(input: string | Date): string {
  const d = input instanceof Date ? input : new Date(input);
  if (!Number.isFinite(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Formats an ISO date string or Date as dd/mm/yyyy HH:MM.
 */
export function formatDateTime(input: string | Date): string {
  const d = input instanceof Date ? input : new Date(input);
  if (!Number.isFinite(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(d)} ${hh}:${min}`;
}
