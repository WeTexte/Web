/**
 * Appels HTTP vers le Serveur Web (proxy Vite : /api -> backend:3000).
 * Les requêtes sont envoyées avec credentials: 'include' pour que le
 * cookie « jwt » déposé par le serveur voyage avec la requête.
 */
const API_BASE = '/api/v1'

async function parseBody(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

/**
 * POST /api/v1/auth/login — { userName, password }.
 * En cas de succès, le serveur dépose le cookie « jwt » et retourne
 * { user: { uuid, userName, pseudo, profilePicturePath } }.
 */
export async function login(userName, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userName, password }),
  })

  const data = await parseBody(response)
  if (!response.ok) {
    throw new Error(data?.message ?? 'Connexion impossible. Veuillez réessayer.')
  }
  return data
}

/**
 * POST /api/v1/servers/private/add — { ip, port }.
 * Enregistre le serveur privé (sans doublon) et l'associe à l'utilisateur
 * connecté. Retourne { id, ip, port } (201 Created).
 */
export async function addPrivateServer(ip, port) {
  const response = await fetch(`${API_BASE}/servers/private/add`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ip, port }),
  })

  const data = await parseBody(response)
  if (!response.ok) {
    throw new Error(data?.message ?? "Impossible d'ajouter le serveur privé.")
  }
  return data
}

/**
 * POST /api/v1/servers/list — authentifié via le cookie « jwt ».
 * Retourne { publicServers, savedPublicServerIds, savedPrivateServers }.
 */
export async function fetchServersList() {
  const response = await fetch(`${API_BASE}/servers/list`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  })

  const data = await parseBody(response)
  if (!response.ok) {
    throw new Error(data?.message ?? 'Impossible de charger la liste des serveurs.')
  }
  return data
}
