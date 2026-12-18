import { getCookie } from '../utils/cookies'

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

function getNodeBaseUrl(server) {
  const host = server.ip.includes(':') && !server.ip.startsWith('[')
    ? `[${server.ip}]`
    : server.ip
  return `http://${host}:${server.port}`
}

async function nodePost(server, path, body) {
  const token = getCookie('jwt')
  if (!token) {
    throw new Error('Authentification requise.')
  }

  const response = await fetch(`${getNodeBaseUrl(server)}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  const data = await parseBody(response)
  if (!response.ok) {
    throw new Error(data?.message ?? 'Impossible de contacter le serveur de messagerie.')
  }
  return data
}

/** Charge le serveur et son salon par défaut (POST /api/v1/node/load). */
export function loadNodeServer(server) {
  return nodePost(server, '/api/v1/node/load', {})
}

/** Charge les derniers messages d'un salon (POST /api/v1/messages/history). */
export function fetchChannelMessages(server, channelId) {
  return nodePost(server, '/api/v1/messages/history', {
    channel_id: channelId,
    start: null,
    count: 50,
  })
}

/** Envoie un message (POST /api/v1/messages/send). */
export function sendMessage(server, channelId, content) {
  return nodePost(server, '/api/v1/messages/send', {
    channel_id: channelId,
    content,
  })
}

/** Supprime un message appartenant à l'utilisateur (POST /api/v1/messages/delete). */
export function deleteMessage(server, messageId) {
  return nodePost(server, '/api/v1/messages/delete', { message_id: messageId })
}

export function getNodeBaseUrlForEvents(server) {
  return getNodeBaseUrl(server)
}
