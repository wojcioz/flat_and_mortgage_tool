/**
 * Format number as Polish currency (PLN)
 * Example: 1234567.89 -> "1 234 567,89 PLN"
 */
export function formatCurrency(value: number): string {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

/**
 * Format number as Polish currency without symbol
 * Example: 1234567.89 -> "1 234 567,89"
 */
export function formatNumber(value: number, decimals: number = 2): string {
    return new Intl.NumberFormat('pl-PL', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(value);
}

/**
 * Format number as percentage
 * Example: 7.25 -> "7,25%"
 */
export function formatPercent(value: number): string {
    return new Intl.NumberFormat('pl-PL', {
        style: 'percent',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value / 100);
}

/**
 * Format date in Polish locale
 * Example: Date -> "styczeń 2026"
 */
export function formatMonthYear(date: Date): string {
    return date.toLocaleDateString('pl-PL', {
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Format date as short date
 * Example: Date -> "01.2026"
 */
export function formatShortDate(date: Date): string {
    return date.toLocaleDateString('pl-PL', {
        month: '2-digit',
        year: 'numeric',
    });
}

/**
 * Format full date
 * Example: Date -> "15 stycznia 2026"
 */
export function formatFullDate(date: Date): string {
    return date.toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Round to 2 decimal places (for monetary values)
 */
export function roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
}

/**
 * Parse Polish formatted number string to number
 * Example: "1 234 567,89" -> 1234567.89
 */
export function parsePolishNumber(value: string): number {
    const cleaned = value.replace(/\s/g, '').replace(',', '.');
    return parseFloat(cleaned) || 0;
}
