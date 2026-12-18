<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../assets/js/login.js'
import { notyf } from '../assets/js/main.js'
import '../assets/css/auth.css'

const router = useRouter()
const isPasswordVisible = ref(false)
const userName = ref('')
const password = ref('')
const isLoading = ref(false)

async function onSubmit() {
  isLoading.value = true

  try {
    await login(userName.value, password.value)
    await router.push('/')
  } catch (error) {
    notyf.error(error.message)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <header class="logo-container">
    <h1><a href="/" id="logo-we">We</a></h1>
    <h1><a href="/" id="logo-text">Text</a></h1>
  </header>
  
  <div class="auth-page">
    <main>
      <div class="auth-content">
        <div class="auth-title-container">
          <h1 class="title" id="login-title">Content de te revoir !</h1>
          <p class="auth-sub-title">Connecte-toi pour retrouver tes salons et tes serveurs.</p>
        </div>

        <form @submit.prevent="onSubmit">
          <div class="auth-input-group">
            <label class="auth-label" for="login-identifiant">Identifiant</label>
            <div class="auth-input-container">
              <input
                class="auth-input"
                type="text"
                id="login-identifiant"
                name="userName"
                v-model.trim="userName"
                placeholder="Votre identifiant unique"
                required
              >
            </div>
          </div>

          <div class="auth-input-group">
            <label class="auth-label" for="login-password">Mot de passe</label>
            <div class="auth-input-container">
              <input
                class="auth-input"
                :type="isPasswordVisible ? 'text' : 'password'"
                id="login-password"
                name="password"
                v-model="password"
                placeholder="Saisis ton mot de passe"
                autocomplete="current-password"
                required
              >
              <button
                class="auth-password-toggle"
                type="button"
                :aria-pressed="isPasswordVisible"
                aria-controls="login-password"
                @click="isPasswordVisible = !isPasswordVisible"
              >
                {{ isPasswordVisible ? 'Masquer' : 'Afficher' }}
              </button>
            </div>
          </div>

          <div class="auth-options">
            <label class="auth-remember" for="login-remember">
              <input id="login-remember" type="checkbox" name="remember" value="1" checked>
              <span>Rester connecté</span>
            </label>
            <a class="auth-link-secondary" href="/forgot-password">Mot de passe oublié ?</a>
          </div>

          <button type="submit" class="auth-btn-connect" :disabled="isLoading">
            {{ isLoading ? 'Connexion…' : 'Se connecter' }}
          </button>

          <div class="auth-link">
            Nouveau sur WeTexte ? <a href="/register">Créer un compte</a>
          </div>
        </form>
      </div>
    </main>

    <footer class="auth-footer">
      <a href="/privacy">Confidentialité</a>
      <span aria-hidden="true">·</span>
      <a href="/terms">Conditions d'utilisation</a>
      <span aria-hidden="true">·</span>
      <a href="/help">Aide</a>
    </footer>
  </div>
</template>