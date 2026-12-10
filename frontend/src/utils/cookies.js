/**
 * Lecture d'un cookie côté navigateur.
 *
 * Le cookie « jwt » n'est volontairement pas HttpOnly : le client doit
 * pouvoir le lire pour l'envoyer en « Authorization: Bearer » aux nœuds
 * de messagerie (et le guard de navigation s'en sert).
 */
export function getCookie(name) {
  if (typeof document === 'undefined') return null

  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escapedName}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}
