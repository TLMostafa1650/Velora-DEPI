const BASE =
  'block w-full rounded-lg border bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition duration-150 focus:outline-none focus:ring-2'

/** Shared look for inputs, selects and textareas, matching the dashboard filters. */
export function getControlClass(hasError: boolean, multiline = false): string {
  const size = multiline ? 'py-2' : 'h-10'
  const color = hasError
    ? 'border-red-500 hover:border-red-600 focus:border-red-500 focus:ring-red-500/20'
    : 'border-slate-300 hover:border-slate-400 focus:border-slate-900 focus:ring-slate-900/10'

  return `${BASE} ${size} ${color}`
}
