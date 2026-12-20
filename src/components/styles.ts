export const inputClass =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums ' +
  'placeholder:text-stone-400 focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20'

export const labelClass = 'mb-1 block text-xs font-medium text-stone-600'

const buttonBase =
  'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame-500/40 disabled:opacity-50'

export const buttonClass = {
  primary: `${buttonBase} bg-stone-900 text-white hover:bg-stone-700`,
  secondary: `${buttonBase} border border-stone-300 bg-white text-stone-800 hover:bg-stone-50`,
  ghost: `${buttonBase} px-2 py-1 text-stone-600 hover:bg-stone-100 hover:text-stone-900`,
  danger: `${buttonBase} px-2 py-1 bg-red-600 text-white hover:bg-red-700`,
}
