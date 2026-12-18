<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../assets/js/login.js'
import { register } from '../assets/js/register.js'
import { notyf } from '../assets/js/main.js'
import '../assets/css/auth.css'

const router = useRouter()
const isPasswordVisible = ref(false)
const pseudo = ref('')
const userName = ref('')
const password = ref('')
const acceptedTerms = ref(false)
const successMessage = ref('')
const isLoading = ref(false)

async function onSubmit() {
  successMessage.value = ''
  isLoading.value = true

  try {
    await register(pseudo.value, userName.value, password.value)
    await login(userName.value, password.value)
    notyf.success('Compte créé.')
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
          <h1 class="title" id="login-title">Rejoins la communauté.</h1>
          <p class="auth-sub-title">Crée ton compte et trouve ta place sur WeText.</p>
        </div>

        <form @submit.prevent="onSubmit">
          <div class="auth-input-group">
            <label class="auth-label" for="register-pseudo">Pseudo</label>
            <div class="auth-input-container">
              <input
                class="auth-input"
                type="text"
                id="register-pseudo"
                name="pseudo"
                v-model.trim="pseudo"
                placeholder="Le pseudo que tu veux"
                required
              >
            </div>
          </div>
          <div class="auth-input-group">
            <label class="auth-label" for="register-identifiant">Identifiant</label>
            <div class="auth-input-container">
              <input
                class="auth-input"
                type="text"
                id="register-identifiant"
                name="userName"
                v-model.trim="userName"
                placeholder="L'identifiant unique que tu veux"
                required
              >
            </div>
          </div>

          <div class="auth-input-group">
            <label class="auth-label" for="register-password">Mot de passe</label>
            <div class="auth-input-container">
              <input
                class="auth-input"
                :type="isPasswordVisible ? 'text' : 'password'"
                id="register-password"
                name="password"
                v-model="password"
                placeholder="Saisis ton mot de passe"
                autocomplete="new-password"
                required
              >
              <button
                class="auth-password-toggle"
                type="button"
                :aria-pressed="isPasswordVisible"
                aria-controls="register-password"
                @click="isPasswordVisible = !isPasswordVisible"
              >
                {{ isPasswordVisible ? 'Masquer' : 'Afficher' }}
              </button>
            </div>
          </div>

          <div class="auth-options">
            <label class="auth-remember" for="register-privacy">
              <input
                id="register-privacy"
                v-model="acceptedTerms"
                type="checkbox"
                name="privacy"
                value="1"
                required
              >
              <span>J’accepte les conditions d’utilisation et la <a href="/privacy" class="auth-link">politique
de confidentialité</a>.</span>
            </label>
          </div>

          <button type="submit" class="auth-btn-connect" :disabled="isLoading">
            {{ isLoading ? 'Création…' : 'Créer un compte' }}
          </button>

          <div class="auth-link">
            Déjà un compte ? <a href="/login">Se connecter</a>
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