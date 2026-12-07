/**
 * Límite de envíos en memoria (ventana deslizante). Suficiente para una sola
 * instancia de Node (Hostinger). Se reinicia al reiniciar el servidor.
 */
const buckets = new Map<string, number[]>()

export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= max) {
    buckets.set(key, recent)
    return false
  }
  recent.push(now)
  buckets.set(key, recent)
  // Limpieza ocasional para que el mapa no crezca sin fin.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k)
  }
  return true
}
