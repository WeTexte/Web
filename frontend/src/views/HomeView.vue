<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  addPrivateServer,
  deleteMessage as deleteNodeMessage,
  fetchChannelMessages,
  fetchServersList,
  getNodeBaseUrlForEvents,
  loadNodeServer,
  sendMessage as sendNodeMessage,
  updateMessage as updateNodeMessage,
} from '../services/api'
import { notyf } from '../assets/js/main.js'
import { getCookie } from '../utils/cookies'

const servers = ref([])
const selectedServerKey = ref('')
const server = ref(null)
const channels = ref([])
const users = ref([])
const selectedChannelId = ref(null)
const messages = ref([])
const messageContent = ref('')
const currentUserUuid = ref('')
const isLoadingServers = ref(true)
const isConnecting = ref(false)
const isLoadingMessages = ref(false)
const isSending = ref(false)
const deletingMessageId = ref(null)
const editingMessageId = ref(null)
const editedMessageContent = ref('')
const isUpdatingMessage = ref(false)
const eventSource = ref(null)
const isPrivateServerFormVisible = ref(false)
const privateServerIp = ref('')
const privateServerPort = ref('')
const isAddingPrivateServer = ref(false)

const selectedServer = computed(
  () => servers.value.find((item) => item.key === selectedServerKey.value) ?? null,
)

function readCurrentUserUuid() {
  const token = getCookie('jwt')
  if (!token) return ''

  try {
    const payload = token.split('.')[1]
    const normalizedPayload = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decodedPayload = atob(
      normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, '='),
    )
    const bytes = Uint8Array.from(decodedPayload, (character) => character.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)).uuid ?? ''
  } catch {
    return ''
  }
}

function closeEventSource() {
  eventSource.value?.close()
  eventSource.value = null
}

function upsertMessage(message) {
  const existingIndex = messages.value.findIndex(
    (item) => String(item.id) === String(message.id),
  )

  if (existingIndex === -1) {
    messages.value.push(message)
  } else {
    messages.value[existingIndex] = { ...messages.value[existingIndex], ...message }
  }
}

function parseEventData(event) {
  try {
    return JSON.parse(event.data)
  } catch {
    notyf.error('Le serveur a envoyé un événement de messagerie invalide.')
    return null
  }
}

function connectToEvents(targetServer) {
  const token = getCookie('jwt')
  if (!token) {
    throw new Error('Authentification requise.')
  }

  const source = new EventSource(
    `${getNodeBaseUrlForEvents(targetServer)}/event/?jwt=${encodeURIComponent(token)}`,
  )
  eventSource.value = source

  let connectionErrorNotified = false
  source.onopen = () => {
    connectionErrorNotified = false
  }

  source.addEventListener('new_message', (event) => {
    const message = parseEventData(event)
    if (message && Number(message.channel_id) === Number(selectedChannelId.value)) {
      upsertMessage(message)
    }
  })

  source.addEventListener('update_message', (event) => {
    const message = parseEventData(event)
    if (message && Number(message.channel_id) === Number(selectedChannelId.value)) {
      upsertMessage(message)
    }
  })

  source.addEventListener('delete_message', (event) => {
    const deleted = parseEventData(event)
    if (deleted && Number(deleted.channel_id) === Number(selectedChannelId.value)) {
      const messageId = deleted.id ?? deleted.message_id
      messages.value = messages.value.filter(
        (message) => String(message.id) !== String(messageId),
      )
    }
  })

  source.onerror = () => {
    if (!connectionErrorNotified) {
      notyf.error('La connexion en temps réel au serveur a été interrompue.')
      connectionErrorNotified = true
    }
  }
}

onMounted(async () => {
  currentUserUuid.value = readCurrentUserUuid()

  try {
    const data = await fetchServersList()
    servers.value = [
      ...(data.publicServers ?? []).map((item) => ({
        ...item,
        key: `public-${item.id}`,
        kind: 'Serveur public',
      })),
      ...(data.savedPrivateServers ?? []).map((item) => ({
        ...item,
        name: `${item.ip}:${item.port}`,
        key: `private-${item.id}`,
        kind: 'Serveur privé',
      })),
    ]
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isLoadingServers.value = false
  }
})

onBeforeUnmount(closeEventSource)

async function connectToServer() {
  if (!selectedServer.value) return

  closeEventSource()
  cancelEditingMessage()
  isConnecting.value = true
  server.value = null
  channels.value = []
  messages.value = []
  selectedChannelId.value = null

  try {
    const data = await loadNodeServer(selectedServer.value)
    if (!Array.isArray(data?.channels)) {
      throw new Error('Réponse invalide du serveur de messagerie.')
    }

    server.value = selectedServer.value
    channels.value = data.channels
    users.value = Array.isArray(data.users) ? data.users : []
    selectedChannelId.value = data.server?.defaultChannelId ?? data.channels[0]?.id ?? null
    messages.value = Array.isArray(data.defaultChannelMessages)
      ? data.defaultChannelMessages
      : []

    if (selectedChannelId.value !== null && !Array.isArray(data.defaultChannelMessages)) {
      await loadMessages(selectedChannelId.value)
    }

    connectToEvents(server.value)
    const serverName = server.value.name || `${server.value.ip}:${server.value.port}`
    notyf.success(`Connecté au serveur ${serverName}.`)
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isConnecting.value = false
  }
}

async function addPrivateServerToList() {
  const ip = privateServerIp.value.trim()
  const port = Number(privateServerPort.value)

  isAddingPrivateServer.value = true
  try {
    const addedServer = await addPrivateServer(ip, port)
    const key = `private-${addedServer.id}`
    servers.value = [
      ...servers.value.filter((item) => item.key !== key),
      {
        ...addedServer,
        name: `${addedServer.ip}:${addedServer.port}`,
        key,
        kind: 'Serveur privé',
      },
    ]
    selectedServerKey.value = key
    privateServerIp.value = ''
    privateServerPort.value = ''
    isPrivateServerFormVisible.value = false
    notyf.success('Serveur privé ajouté.')
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isAddingPrivateServer.value = false
  }
}

async function loadMessages(channelId) {
  if (!server.value || channelId === null) return

  isLoadingMessages.value = true
  try {
    const data = await fetchChannelMessages(server.value, Number(channelId))
    messages.value = Array.isArray(data?.messages) ? data.messages : []
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isLoadingMessages.value = false
  }
}

function onChannelChange(event) {
  cancelEditingMessage()
  selectedChannelId.value = Number(event.target.value)
  loadMessages(selectedChannelId.value)
}

async function sendMessage() {
  const content = messageContent.value.trim()
  if (!content || !server.value || selectedChannelId.value === null) return

  isSending.value = true
  try {
    const message = await sendNodeMessage(
      server.value,
      Number(selectedChannelId.value),
      content,
    )
    upsertMessage(message)
    messageContent.value = ''
    notyf.success('Message envoyé.')
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isSending.value = false
  }
}

function startEditingMessage(message) {
  editingMessageId.value = message.id
  editedMessageContent.value = message.content
}

function cancelEditingMessage() {
  editingMessageId.value = null
  editedMessageContent.value = ''
}

async function saveMessageEdit(message) {
  const content = editedMessageContent.value.trim()
  if (!content || !server.value || selectedChannelId.value === null) return

  isUpdatingMessage.value = true
  try {
    await updateNodeMessage(
      server.value,
      Number(selectedChannelId.value),
      message.id,
      content,
    )
    messages.value = messages.value.map((item) =>
      String(item.id) === String(message.id) ? { ...item, content } : item,
    )
    cancelEditingMessage()
    notyf.success('Message modifié.')
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isUpdatingMessage.value = false
  }
}

async function deleteMessage(message) {
  deletingMessageId.value = message.id
  try {
    await deleteNodeMessage(server.value, Number(selectedChannelId.value), message.id)
    messages.value = messages.value.filter(
      (item) => String(item.id) !== String(message.id),
    )
    notyf.success('Message supprimé.')
  } catch (error) {
    notyf.error(error.message)
  } finally {
    deletingMessageId.value = null
  }
}

function authorName(message) {
  const user = users.value.find((item) => item.user_uuid === message.user_uuid)
  return user?.pseudo ?? (message.user_uuid === currentUserUuid.value ? 'Vous' : 'Utilisateur')
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('fr-FR')
}
</script>

<template>
  <main class="home-page">
    <div class="home-content">
      <header class="home-header">
        <RouterLink class="home-logo" to="/" aria-label="WeText, accueil">WeText</RouterLink>
        <h1>Messagerie</h1>
      </header>

      <section class="server-picker" aria-label="Sélection des serveurs">
        <label for="server-select">Choisir un serveur</label>
        <div class="server-picker-controls">
          <select
            id="server-select"
            v-model="selectedServerKey"
            :disabled="isLoadingServers || servers.length === 0 || isConnecting || isUpdatingMessage"
            required
          >
            <option value="" disabled>
              {{ isLoadingServers ? 'Chargement des serveurs…' : 'Sélectionner un serveur' }}
            </option>
            <option v-for="item in servers" :key="item.key" :value="item.key">
              {{ item.name }} — {{ item.kind }}
            </option>
          </select>
          <button
            type="button"
            :aria-expanded="isPrivateServerFormVisible"
            @click="isPrivateServerFormVisible = !isPrivateServerFormVisible"
          >
            {{ isPrivateServerFormVisible ? 'Annuler' : 'Ajouter un serveur privé' }}
          </button>
          <button
            type="button"
            :disabled="!selectedServer || isConnecting || isUpdatingMessage"
            @click="connectToServer"
          >
            {{ isConnecting ? 'Connexion…' : 'Ouvrir' }}
          </button>
        </div>
        <form
          v-if="isPrivateServerFormVisible"
          class="private-server-form"
          @submit.prevent="addPrivateServerToList"
        >
          <label for="private-server-ip">Adresse IP ou nom d’hôte</label>
          <input
            id="private-server-ip"
            v-model.trim="privateServerIp"
            name="ip"
            type="text"
            placeholder="192.168.1.10"
            autocomplete="off"
            required
          >
          <label for="private-server-port">Port</label>
          <input
            id="private-server-port"
            v-model="privateServerPort"
            name="port"
            type="number"
            min="1"
            max="65535"
            step="1"
            placeholder="7874"
            required
          >
          <button type="submit" :disabled="isAddingPrivateServer">
            {{ isAddingPrivateServer ? 'Ajout…' : 'Enregistrer le serveur privé' }}
          </button>
        </form>
        <p v-if="!isLoadingServers && !servers.length" class="home-hint">
          Aucun serveur disponible. Ajoutez un serveur privé ou réessayez plus tard.
        </p>
      </section>

      <section v-if="server && channels.length" class="chat-panel" aria-label="Messagerie">
        <div class="chat-toolbar">
          <div>
            <h2>{{ server.name || `${server.ip}:${server.port}` }}</h2>
            <p>{{ server.ip }}:{{ server.port }}</p>
          </div>
          <label for="channel-select">
            Salon
            <select
              id="channel-select"
              :value="selectedChannelId"
              :disabled="isUpdatingMessage"
              @change="onChannelChange"
            >
              <option v-for="channel in channels" :key="channel.id" :value="channel.id">
                {{ channel.name }}
              </option>
            </select>
          </label>
        </div>

        <div class="message-list" aria-live="polite">
          <p v-if="isLoadingMessages" class="home-hint" role="status">Chargement des messages…</p>
          <p v-else-if="!messages.length" class="home-hint">Aucun message dans ce salon.</p>
          <article v-for="message in messages" :key="message.id" class="message-item">
            <div class="message-body">
              <div class="message-meta">
                <strong>{{ authorName(message) }}</strong>
                <time :datetime="message.creation_date">
                  {{ formatDate(message.creation_date) }}
                </time>
              </div>
              <form
                v-if="editingMessageId === message.id"
                class="edit-message-form"
                @submit.prevent="saveMessageEdit(message)"
              >
                <label class="visually-hidden" :for="`edit-message-${message.id}`">
                  Modifier votre message
                </label>
                <textarea
                  :id="`edit-message-${message.id}`"
                  v-model="editedMessageContent"
                  rows="2"
                  required
                ></textarea>
                <div class="edit-message-actions">
                  <button
                    type="submit"
                    :disabled="isUpdatingMessage || !editedMessageContent.trim()"
                  >
                    {{ isUpdatingMessage ? 'Modification…' : 'Enregistrer' }}
                  </button>
                  <button
                    type="button"
                    :disabled="isUpdatingMessage"
                    @click="cancelEditingMessage"
                  >
                    Annuler
                  </button>
                </div>
              </form>
              <p v-else>{{ message.content }}</p>
            </div>
            <div
              v-if="message.user_uuid === currentUserUuid && editingMessageId !== message.id"
              class="message-actions"
            >
              <button
                class="edit-message"
                type="button"
                :disabled="isUpdatingMessage || deletingMessageId === message.id"
                :aria-label="`Modifier le message de ${formatDate(message.creation_date)}`"
                @click="startEditingMessage(message)"
              >
                Modifier
              </button>
              <button
                class="delete-message"
                type="button"
                :disabled="deletingMessageId === message.id"
                :aria-label="`Supprimer le message de ${formatDate(message.creation_date)}`"
                @click="deleteMessage(message)"
              >
                {{ deletingMessageId === message.id ? 'Suppression…' : 'Supprimer' }}
              </button>
            </div>
          </article>
        </div>

        <form class="message-form" @submit.prevent="sendMessage">
          <label class="visually-hidden" for="message-content">Votre message</label>
          <textarea
            id="message-content"
            v-model="messageContent"
            name="content"
            placeholder="Écrire un message…"
            rows="2"
            required
          ></textarea>
          <button
            type="submit"
            :disabled="isSending || !messageContent.trim()"
          >
            {{ isSending ? 'Envoi…' : 'Envoyer' }}
          </button>
        </form>
      </section>
      <p v-else-if="server && !isConnecting" class="home-hint">
        Ce serveur ne contient aucun salon accessible.
      </p>
    </div>
  </main>
</template>

<style scoped>
.home-page {
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: 100vh;
  min-height: 100vh;
  overflow-y: auto;
  padding: 2rem 1.25rem;
}

.home-content {
  width: min(100%, 900px);
  margin: 0 auto;
}

.home-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.home-logo {
  color: var(--color-special-text);
  font-size: 1.3rem;
  font-weight: 700;
  text-decoration: none;
}

.home-header h1,
.chat-toolbar h2 {
  margin: 0;
  color: var(--color-title);
}

.home-header h1 {
  font-size: 1.7rem;
}

.server-picker,
.chat-panel {
  border: 1px solid var(--color-border-input);
  border-radius: 12px;
  background: var(--color-background-container);
}

.server-picker {
  padding: 1rem;
}

.server-picker label,
.chat-toolbar label {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  color: var(--color-label);
  font-size: 0.9rem;
}

.server-picker-controls {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.server-picker-controls select {
  flex: 1;
  min-width: 0;
  padding: 0.7rem;
  border: 1px solid var(--color-border-input);
  border-radius: 8px;
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
}

.server-picker select,
.chat-toolbar select,
.message-form textarea {
  min-width: 0;
  border: 1px solid var(--color-border-input);
  border-radius: 8px;
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
}

.server-picker button,
.private-server-form button,
.message-form button {
  border: 0;
  border-radius: 8px;
  padding: 0.7rem 1rem;
  background: var(--color-background-button);
  color: var(--wt-black-dark);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.server-picker button:disabled,
.private-server-form button:disabled,
.message-form button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.private-server-form {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr) max-content minmax(0, 0.5fr) auto;
  align-items: center;
  gap: 0.65rem;
  margin-top: 1rem;
}

.private-server-form label {
  color: var(--color-label);
  font-size: 0.85rem;
}

.private-server-form input {
  min-width: 0;
  padding: 0.65rem;
  border: 1px solid var(--color-border-input);
  border-radius: 8px;
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
  user-select: text;
}

.chat-panel {
  display: flex;
  flex-direction: column;
  height: min(65vh, 680px);
  margin-top: 1rem;
}

.chat-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid var(--color-border-input);
}

.chat-toolbar h2 {
  font-size: 1.1rem;
}

.chat-toolbar p {
  margin: 0.3rem 0 0;
  color: var(--color-sub-title);
  font-size: 0.8rem;
}

.chat-toolbar select {
  padding: 0.5rem;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem 1rem;
}

.message-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border-input);
}

.message-body {
  min-width: 0;
}

.message-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem;
  color: var(--color-label);
}

.message-meta time {
  color: var(--color-sub-title);
  font-size: 0.75rem;
}

.message-body p {
  margin: 0.35rem 0 0;
  color: var(--color-text);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.message-actions {
  display: flex;
  flex-shrink: 0;
  gap: 0.6rem;
}

.edit-message,
.delete-message {
  border: 0;
  background: transparent;
  cursor: pointer;
}

.edit-message {
  color: var(--color-special-text);
}

.delete-message {
  color: #ff8b8b;
}

.edit-message:disabled,
.delete-message:disabled {
  opacity: 0.6;
  cursor: wait;
}

.edit-message-form {
  display: grid;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.edit-message-form textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  padding: 0.6rem;
  border: 1px solid var(--color-border-input);
  border-radius: 8px;
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
  user-select: text;
}

.edit-message-actions {
  display: flex;
  gap: 0.5rem;
}

.edit-message-actions button {
  padding: 0.4rem 0.65rem;
  border: 1px solid var(--color-border-input);
  border-radius: 6px;
  background: var(--color-background-container);
  color: var(--color-text);
  cursor: pointer;
}

.edit-message-actions button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.message-form {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  padding: 1rem;
  border-top: 1px solid var(--color-border-input);
}

.message-form textarea {
  flex: 1;
  resize: vertical;
  padding: 0.7rem;
  user-select: text;
}

.home-hint {
  margin: 0.75rem 0;
  color: var(--color-sub-title);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

@media (max-width: 600px) {
  .home-page {
    padding: 1.25rem 0.75rem;
  }

  .chat-panel {
    height: 70vh;
  }

  .server-picker-controls {
    flex-wrap: wrap;
  }

  .server-picker-controls select {
    flex-basis: 100%;
  }

  .private-server-form {
    grid-template-columns: 1fr;
  }

  .chat-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .chat-toolbar label {
    width: 100%;
  }
}
</style>
