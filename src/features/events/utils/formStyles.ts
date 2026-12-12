const BASE =
  'block w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-muted transition duration-150 focus:outline-none focus:ring-2'

/** Shared look for inputs, selects and textareas, matching the dashboard filters. */
export function getControlClass(hasError: boolean, multiline = false): string {
  const size = multiline ? 'py-2' : 'h-10'
  const color = hasError
    ? 'border-red-500 hover:border-red-600 focus:border-red-500 focus:ring-red-500/20'
    : 'border-champagne-dark hover:border-burgundy focus:border-burgundy focus:ring-burgundy/25'

  return `${BASE} ${size} ${color}`
}
