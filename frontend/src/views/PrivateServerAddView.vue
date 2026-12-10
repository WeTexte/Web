<script setup>
import { onMounted, reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { addPrivateServer, fetchServersList } from '@/services/api'

const form = reactive({
  ip: '',
  port: '',
})

const isLoading = ref(false)
const errorMessage = ref('')
const addedServer = ref(null)

const savedPrivateServers = ref([])
const isSavedListLoading = ref(true)
const savedListError = ref('')

/** Rafraîchit la liste des serveurs privés enregistrés (POST /api/v1/servers/list). */
async function loadSavedPrivateServers() {
  isSavedListLoading.value = true
  savedListError.value = ''
  try {
    const data = await fetchServersList()
    savedPrivateServers.value = data.savedPrivateServers ?? []
  } catch (error) {
    savedListError.value = error.message
  } finally {
    isSavedListLoading.value = false
  }
}

onMounted(loadSavedPrivateServers)

async function onSubmit() {
  errorMessage.value = ''
  addedServer.value = null

  const port = Number(form.port)
  isLoading.value = true
  try {
    addedServer.value = await addPrivateServer(form.ip.trim(), port)
    form.ip = ''
    form.port = ''
    loadSavedPrivateServers()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="private-add-page">
    <RouterLink class="back-link" to="/servers">&larr; Retour aux serveurs publics</RouterLink>

    <form
      class="private-add-card galss-morphism"
      aria-label="Formulaire d'ajout d'un serveur privé"
      @submit.prevent="onSubmit"
    >
      <h1 class="private-add-title">Ajouter un serveur privé</h1>
      <p class="private-add-subtitle">
        Renseignez l'adresse et le port d'un serveur : il sera enregistré dans votre liste de
        serveurs privés.
      </p>

      <p v-if="errorMessage" class="private-add-error" role="alert">{{ errorMessage }}</p>

      <div v-if="addedServer" class="private-add-success" role="status">
        Serveur ajouté : <code>{{ addedServer.ip }}:{{ addedServer.port }}</code> (id
        {{ addedServer.id }}).
      </div>

      <div class="private-add-field">
        <label for="ip">Adresse (IPv4, IPv6 ou nom d'hôte)</label>
        <input
          id="ip"
          v-model="form.ip"
          name="ip"
          type="text"
          placeholder="172.16.198.254 ou mon-serveur.local"
          autocomplete="off"
          required
        />
      </div>

      <div class="private-add-field">
        <label for="port">Port</label>
        <input
          id="port"
          v-model.trim="form.port"
          name="port"
          type="number"
          min="1"
          max="65535"
          step="1"
          placeholder="7874"
          inputmode="numeric"
          required
        />
      </div>

      <button class="private-add-submit" type="submit" :disabled="isLoading">
        {{ isLoading ? 'Ajout…' : 'Ajouter le serveur' }}
      </button>
    </form>

    <section class="saved-servers galss-morphism" aria-label="Serveurs privés enregistrés">
      <h2 class="saved-title">Mes serveurs privés enregistrés</h2>

      <p v-if="isSavedListLoading" class="saved-state" role="status">Chargement…</p>
      <p v-else-if="savedListError" class="saved-state saved-error" role="alert">
        {{ savedListError }}
      </p>
      <p v-else-if="savedPrivateServers.length === 0" class="saved-state">
        Aucun serveur privé enregistré pour le moment.
      </p>
      <ul v-else class="saved-list">
        <li v-for="server in savedPrivateServers" :key="`${server.ip}:${server.port}`">
          <code>{{ server.ip }}:{{ server.port }}</code>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.private-add-page {
  max-width: 560px;
  margin: 0 auto;
  padding: 2.5rem 1.25rem 4rem;
}

.back-link {
  display: inline-block;
  margin-bottom: 1.25rem;
  color: var(--color-heading);
  font-size: 0.9rem;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.private-add-card {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: 2.5rem 2.25rem;
  border-radius: 16px;
}

.private-add-title {
  margin: 0;
  font-size: 1.7rem;
  color: var(--color-heading);
}

.private-add-subtitle {
  margin: 0;
  font-size: 0.95rem;
  color: var(--color-text);
  opacity: 0.8;
}

.private-add-error {
  margin: 0;
  padding: 0.6rem 0.9rem;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #b3261e;
  background: rgba(179, 38, 30, 0.08);
  border: 1px solid rgba(179, 38, 30, 0.35);
}

.private-add-success {
  margin: 0;
  padding: 0.6rem 0.9rem;
  border-radius: 8px;
  font-size: 0.9rem;
  color: var(--color-heading);
  background: rgba(44, 62, 80, 0.08);
  border: 1px solid var(--color-border);
  overflow-wrap: anywhere;
}

.private-add-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.private-add-field label {
  font-size: 0.85rem;
  color: var(--color-heading);
}

.private-add-field input {
  /* main.css désactive user-select globalement : les champs doivent rester saisissables */
  user-select: text;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: var(--color-background-soft);
  color: var(--color-text);
  font-size: 1rem;
}

.private-add-field input:focus-visible {
  outline: 2px solid var(--color-heading);
  outline-offset: 1px;
}

.private-add-submit {
  margin-top: 0.4rem;
  padding: 0.7rem 1rem;
  border: none;
  border-radius: 8px;
  background: var(--vt-c-indigo);
  color: var(--vt-c-white);
  font-size: 1rem;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.private-add-submit:hover:not(:disabled) {
  opacity: 0.9;
}

.private-add-submit:disabled {
  opacity: 0.6;
  cursor: wait;
}

.saved-servers {
  margin-top: 1.5rem;
  padding: 1.5rem 1.75rem;
  border-radius: 16px;
}

.saved-title {
  margin: 0 0 0.9rem;
  font-size: 1.15rem;
  color: var(--color-heading);
}

.saved-state {
  margin: 0;
  font-size: 0.92rem;
  color: var(--color-text);
}

.saved-error {
  color: #b3261e;
}

.saved-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.saved-list code {
  display: inline-block;
  font-size: 0.85rem;
  padding: 0.25rem 0.6rem;
  border-radius: 6px;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  color: var(--color-text);
  overflow-wrap: anywhere;
}
</style>
