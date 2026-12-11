<script setup>
    import { ref } from 'vue'
    import '../assets/css/auth.css'

    const isPasswordVisible = ref(false)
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

        <form method="post" action="/api/v1/auth/register">
            <div class="auth-input-group">
            <label class="auth-label" for="register-pseudo">Pseudo</label>
            <div class="auth-input-container">
              <input
                class="auth-input"
                type="text"
                id="register-pseudo"
                name="pseudo"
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
                placeholder="L'identifiant unique que tu veux"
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
            <label class="auth-remember" for="login-privacy">
              <input id="login-privacy" type="checkbox" name="privacy" value="1">
              <span>J’accepte les conditions d’utilisation et la <a href="/privacy" class="auth-link">politique
de confidentialité</a>.</span>
            </label>
          </div>

          <button type="submit" class="auth-btn-connect">Se connecter</button>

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