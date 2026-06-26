export function toDisplay(iso: string): string {
  return new Date(iso)
    .toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    .replace(/\//g, '-')
}

export function toIso(ddMmYyyy: string): string {
  const [day, month, year] = ddMmYyyy.split('-')
  return `${year}-${month}-${day}`
}
