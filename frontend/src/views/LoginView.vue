<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/services/api'

const router = useRouter()
const route = useRoute()

const form = reactive({
  userName: '',
  password: '',
})

const isLoading = ref(false)
const errorMessage = ref('')

async function onSubmit() {
  errorMessage.value = ''
  isLoading.value = true
  try {
    await login(form.userName, form.password)
    // Cookie « jwt » déposé : direction la page des serveurs publics
    // (ou la page initialement demandée par le guard).
    router.replace(route.query.redirect?.toString() || '/servers')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <form
      class="login-card galss-morphism"
      aria-label="Formulaire de connexion"
      @submit.prevent="onSubmit"
    >
      <h1 class="login-title">Connexion</h1>
      <p class="login-subtitle">Accédez aux serveurs WeText avec votre compte.</p>

      <p v-if="errorMessage" class="login-error" role="alert">{{ errorMessage }}</p>

      <div class="login-field">
        <label for="userName">Nom d'utilisateur</label>
        <input
          id="userName"
          v-model.trim="form.userName"
          name="userName"
          type="text"
          autocomplete="username"
          placeholder="votre identifiant"
          required
        />
      </div>

      <div class="login-field">
        <label for="password">Mot de passe</label>
        <input
          id="password"
          v-model="form.password"
          name="password"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
          required
        />
      </div>

      <button class="login-submit" type="submit" :disabled="isLoading">
        {{ isLoading ? 'Connexion…' : 'Se connecter' }}
      </button>
    </form>
  </main>
</template>

<style scoped>
.login-page {
  min-height: calc(100vh - 120px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
}

.login-card {
  width: min(420px, 100%);
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: 2.5rem 2.25rem;
  border-radius: 16px;
}

.login-title {
  font-size: 1.8rem;
  color: var(--color-heading);
  margin: 0;
}

.login-subtitle {
  margin: 0;
  font-size: 0.95rem;
  color: var(--color-text);
  opacity: 0.8;
}

.login-error {
  margin: 0;
  padding: 0.6rem 0.9rem;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #b3261e;
  background: rgba(179, 38, 30, 0.08);
  border: 1px solid rgba(179, 38, 30, 0.35);
}

.login-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.login-field label {
  font-size: 0.85rem;
  color: var(--color-heading);
}

.login-field input {
  /* main.css désactive user-select globalement : les champs doivent rester saisissables */
  user-select: text;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: var(--color-background-soft);
  color: var(--color-text);
  font-size: 1rem;
}

.login-field input:focus-visible {
  outline: 2px solid var(--color-heading);
  outline-offset: 1px;
}

.login-submit {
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

.login-submit:hover:not(:disabled) {
  opacity: 0.9;
}

.login-submit:disabled {
  opacity: 0.6;
  cursor: wait;
}
</style>
