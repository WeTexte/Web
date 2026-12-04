<script setup>
import { ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'
import { getCookie } from './utils/cookies'

const route = useRoute()
const router = useRouter()

// Le cookie n'est pas réactif : on réévalue sa présence à chaque navigation
// (connexion comme déconnexion déclenchent toujours un changement de route).
const isLoggedIn = ref(false)
watch(
  () => route.fullPath,
  () => {
    isLoggedIn.value = Boolean(getCookie('jwt'))
  },
  { immediate: true },
)

function onLogout() {
  // Expire le cookie jwt (volontairement sans HttpOnly, donc expirable côté client)
  document.cookie = 'jwt=; Path=/; Max-Age=0'
  router.push('/login')
}
</script>

<template>
  <header>
    <div id="header" class="galss-morphism">
            <div id="navbar">
                <div id="navbar-left" onclick="window.location.href = './'", style="cursor: pointer;">
                    <div id="title">
                        <h1>WeText</h1>
                    </div>
                </div>
                <div id="navbar-center">
                    <div id="option" class="screen">
                        <RouterLink to="/">Accueil</RouterLink>
                        <RouterLink to="/sign-in">Se connecter</RouterLink>
                        <RouterLink to="/about">À propos</RouterLink>
                    </div>
                </div>

                <div id="navbar-right">
                    <div id="menu-mobile"> 
                        <svg class="svg" width="350.000000pt" height="350.000000pt" viewBox="0 0 350.000000 350.000000">
                            <g transform="translate(0.000000,350.000000) scale(0.100000,-0.100000)" fill="currentColor" stroke="none">
                                <path class="point-top" d="M396 2910 c-40 -12 -83 -56 -97 -97 -21 -64 10 -136 71 -168 43 -22 388 -22 431 0 41 22 69 71 69 123 0 54 -20 94 -62 124 -31 22 -42 23 -208 25 -96 1 -188 -2 -204 -7z"/>
                                <path class="barre-top" d="M1253 2900 c-106 -48 -112 -200 -11 -254 31 -16 99 -17 960 -14 l927 3 30 29 c61 58 64 139 10 201 -17 19 -47 39 -67 45 -24 6 -351 10 -922 10 -851 0 -887 -1 -927 -20z"/>
                                <path class="point-center" d="M402 1891 c-45 -12 -90 -56 -104 -103 -15 -52 2 -107 47 -146 43 -38 93 -45 281 -40 109 3 146 7 172 21 96 52 96 202 0 254 -27 14 -62 18 -198 20 -91 1 -180 -2 -198 -6z"/>
                                <path class="barre-center" d="M1267 1886 c-68 -25 -97 -66 -97 -138 0 -53 28 -101 72 -125 31 -17 86 -18 950 -18 910 0 917 0 944 21 50 37 69 72 69 124 0 52 -19 87 -69 124 -27 21 -36 21 -929 23 -738 2 -909 0 -940 -11z"/>
                                <path class="point-bottom" d="M359 847 c-90 -60 -88 -172 5 -241 25 -19 41 -21 214 -21 161 0 192 2 220 18 94 52 96 203 3 252 -24 12 -68 15 -219 15 -180 0 -191 -1 -223 -23z"/>
                                <path class="barre-bottom" d="M1236 851 c-91 -60 -88 -197 6 -248 31 -17 88 -18 913 -21 484 -2 899 0 923 3 55 8 108 54 123 106 16 51 0 104 -41 144 l-31 30 -932 3 c-900 2 -933 1 -961 -17z"/>
                            </g>
                        </svg>
                    </div>
                </div>
            </div>
            </div> <div id="accountMenu" style="display: none;">
    </div>
</header>
  <RouterView />
</template>

<style scoped>
/* Bouton Déconnexion : reprend le style des liens de la navbar (#option > a, main.css) */
.logout-button {
    background: none;
    border: none;
    padding: 0;
    color: white;
    text-decoration: none;
    -webkit-text-stroke-width: 0.03rem;
    -webkit-text-stroke-color: black;
    font-family: inherit;
    font-weight: bolder;
    font-size: 18px;
    cursor: pointer;
}
</style>
