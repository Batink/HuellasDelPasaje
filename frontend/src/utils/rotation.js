/** Número entre 0 y 2^32 que parece aleatorio, pero es siempre el mismo para el mismo texto. */
function hash(text) {
  let value = 2166136261
  for (let i = 0; i < text.length; i++) value = Math.imul(value ^ text.charCodeAt(i), 16777619)
  value = Math.imul(value ^ (value >>> 16), 2246822507)
  value = Math.imul(value ^ (value >>> 13), 3266489909)
  return (value ^ (value >>> 16)) >>> 0
}

/**
 * Desordena los ids al azar. El orden se mantiene durante `periodMs` y es el mismo
 * para todos los visitantes; al cumplirse el período, cambia.
 */
export function shuffleRotating(ids, periodMs, now = Date.now()) {
  const period = Math.floor(now / periodMs)
  return ids
    .map((id) => ({ id, order: hash(`${period}:${id}`) }))
    .sort((a, b) => a.order - b.order)
    .map(({ id }) => id)
}
