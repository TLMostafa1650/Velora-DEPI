export function formatCurrency(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} EGP`
}

export function formatPercent(value: number): string {
  return `${Math.round(Number.isFinite(value) ? value : 0)}%`
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}
