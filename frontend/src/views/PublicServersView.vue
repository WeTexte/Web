<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchServersList } from '@/services/api'

const servers = ref([])
const savedPublicServerIds = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

onMounted(async () => {
  try {
    const data = await fetchServersList()
    servers.value = data.publicServers ?? []
    savedPublicServerIds.value = data.savedPublicServerIds ?? []
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
})

const isEmpty = computed(
  () => !isLoading.value && !errorMessage.value && servers.value.length === 0,
)

function isSaved(serverId) {
  return savedPublicServerIds.value.includes(serverId)
}

function initials(name) {
  return (name ?? '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
</script>

<template>
  <main class="servers-page">
    <header class="servers-header">
      <div class="servers-header-row">
        <h1>Serveurs publics</h1>
        <RouterLink class="add-private-link" to="/servers/private/add">
          Ajouter un serveur privé
        </RouterLink>
      </div>
      <p>Annuaire des instances WeText déclarées publiquement.</p>
    </header>

    <p v-if="isLoading" class="servers-state" role="status">Chargement des serveurs…</p>
    <p v-else-if="errorMessage" class="servers-state servers-error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-else-if="isEmpty" class="servers-state">Aucun serveur public disponible pour le moment.</p>

    <ul v-else class="server-list">
      <li v-for="server in servers" :key="server.id" class="server-card galss-morphism">
        <div class="server-avatar" aria-hidden="true">{{ initials(server.name) }}</div>

        <div class="server-body">
          <div class="server-title-row">
            <h2>{{ server.name }}</h2>
            <span v-if="server.category" class="server-category">{{ server.category.name }}</span>
            <span v-if="isSaved(server.id)" class="server-saved" title="Serveur enregistré"
              >Enregistré</span
            >
          </div>

          <p v-if="server.description" class="server-description">{{ server.description }}</p>

          <p class="server-address">
            <code>{{ server.ip }}:{{ server.port }}</code>
          </p>
        </div>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.servers-page {
  max-width: 860px;
  margin: 0 auto;
  padding: 2.5rem 1.25rem 4rem;
}

.servers-header h1 {
  margin: 0;
  font-size: 1.9rem;
  color: var(--color-heading);
}

.servers-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.add-private-link {
  padding: 0.45rem 0.9rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: var(--color-background-soft);
  color: var(--color-heading);
  font-size: 0.88rem;
  text-decoration: none;
  transition: border-color 0.2s ease;
}

.add-private-link:hover {
  border-color: var(--color-heading);
}

.servers-header p {
  margin: 0.35rem 0 1.75rem;
  color: var(--color-text);
  opacity: 0.8;
}

.servers-state {
  color: var(--color-text);
}

.servers-error {
  color: #b3261e;
}

.server-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.server-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 14px;
}

.server-avatar {
  flex-shrink: 0;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--vt-c-indigo);
  color: var(--vt-c-white);
  font-weight: 600;
  font-size: 0.95rem;
}

.server-body {
  min-width: 0;
  flex: 1;
}

.server-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.server-title-row h2 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--color-heading);
}

.server-category,
.server-saved {
  font-size: 0.72rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  color: var(--color-text);
  white-space: nowrap;
}

.server-saved {
  background: rgba(44, 62, 80, 0.12);
}

.server-description {
  margin: 0.4rem 0 0;
  font-size: 0.9rem;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.server-address {
  margin: 0.45rem 0 0;
}

.server-address code {
  font-size: 0.82rem;
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  background: var(--color-background-mute);
  color: var(--color-text);
}
</style>
