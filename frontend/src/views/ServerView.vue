<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchServersList } from '@/services/api'

const servers = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

onMounted(async () => {
  try {
    const data = await fetchServersList()
    servers.value = [
      ...(data.publicServers ?? []).map((server) => ({
        ...server,
        key: `public-${server.id}`,
        kind: 'Serveur public',
        isSaved: (data.savedPublicServerIds ?? []).includes(server.id),
      })),
      ...(data.savedPrivateServers ?? []).map((server) => ({
        ...server,
        name: `${server.ip}:${server.port}`,
        key: `private-${server.id}`,
        kind: 'Serveur privé',
        isSaved: true,
      })),
    ]
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <main class="server-page">
    <header class="server-header">
      <RouterLink class="server-logo" to="/" aria-label="WeText, accueil">WeText</RouterLink>
      <h1>Serveurs</h1>
    </header>

    <p v-if="isLoading" class="server-state" role="status">Chargement des serveurs…</p>
    <p v-else-if="errorMessage" class="server-state server-error" role="alert">
      {{ errorMessage }}
    </p>
    <p v-else-if="servers.length === 0" class="server-state">
      Aucun serveur public ou privé enregistré pour le moment.
    </p>

    <ul v-else class="server-list">
      <li v-for="server in servers" :key="server.key" class="server-card">
        <div class="server-card-heading">
          <h2>{{ server.name }}</h2>
          <span class="server-kind">{{ server.kind }}</span>
          <span v-if="server.isSaved" class="server-saved">Enregistré</span>
        </div>

        <p v-if="server.description" class="server-description">{{ server.description }}</p>
        <p v-if="server.category" class="server-category">{{ server.category.name }}</p>
        <p class="server-address"><code>{{ server.ip }}:{{ server.port }}</code></p>
      </li>
    </ul>
  </main>
</template>

<style scoped>
.server-page {
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 100vh;
  overflow-y: auto;
  padding: 2rem 1.25rem 4rem;
}

.server-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  width: min(100%, 900px);
  margin: 0 auto 1.5rem;
}

.server-logo {
  color: var(--color-special-text);
  font-size: 1.3rem;
  font-weight: 700;
  text-decoration: none;
}

.server-header h1 {
  margin: 0;
  color: var(--color-title);
  font-size: 1.7rem;
}

.server-state,
.server-list {
  width: min(100%, 900px);
  margin: 0 auto;
}

.server-state {
  color: var(--color-sub-title);
}

.server-error {
  color: #b3261e;
}

.server-list {
  display: grid;
  gap: 0.8rem;
  padding: 0;
  list-style: none;
}

.server-card {
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-border-input);
  border-radius: 12px;
  background: var(--color-background-container);
}

.server-card-heading {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.server-card-heading h2 {
  margin: 0;
  color: var(--color-title);
  font-size: 1.1rem;
}

.server-kind,
.server-saved {
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--color-border-input);
  border-radius: 999px;
  color: var(--color-sub-title);
  font-size: 0.75rem;
}

.server-saved {
  color: var(--color-label);
}

.server-description,
.server-category {
  margin: 0.55rem 0 0;
  color: var(--color-text);
  overflow-wrap: anywhere;
}

.server-category {
  font-size: 0.85rem;
}

.server-address {
  margin: 0.55rem 0 0;
}

.server-address code {
  color: var(--color-text);
  overflow-wrap: anywhere;
}

@media (max-width: 600px) {
  .server-page {
    padding: 1.25rem 0.75rem 3rem;
  }
}
</style>
