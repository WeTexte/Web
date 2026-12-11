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
                    <div id="logo">
                        <h1>WeText</h1>
                    </div>
                </div>
                <div id="navbar-center">
                    <div id="option" class="screen">
                        <RouterLink to="/about">À propos</RouterLink>
                        <RouterLink to="/login">connexion</RouterLink>
                        <button
                            v-if="isLoggedIn"
                            type="button"
                            class="logout-button"
                            @click="onLogout"
                        >
                            Déconnexion
                        </button>
                        <a href="mailto:contact@1000-sabords.fr" class="contact">Contact</a>
                    </div>
                </div>

                <div id="navbar-right">
                    <div id="icon">
                        <div class="account">
                            <svg class="svg" width="512.000000pt" height="512.000000pt" viewBox="0 0 512.000000 512.000000">
                                <g transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)" fill="currentColor" stroke="none">
                                    <path d="M2380 4625 c-252 -43 -500 -180 -660 -365 -391 -455 -369 -1111 50 -1530 418 -418 1076 -440 1527 -52 140 120 268 315 326 493 169 518 -61 1086 -541 1337 -220 115 -471 156 -702 117z m303 -316 c429 -66 730 -472 668 -899 -84 -571 -719 -871 -1208 -570 -280 172 -430 506 -369 822 84 432 479 713 909 647z"/>
                                    <path d="M3613 2559 c-23 -11 -51 -35 -61 -52 -51 -85 -37 -140 65 -250 224 -244 358 -554 379 -883 9 -131 0 -157 -80 -232 -306 -286 -1206 -420 -1961 -291 -327 55 -616 166 -745 285 -84 79 -94 105 -86 232 20 327 154 645 371 879 80 88 99 123 92 181 -12 107 -133 176 -225 128 -38 -20 -148 -136 -220 -234 -204 -275 -321 -606 -339 -957 -9 -190 25 -289 146 -418 429 -456 1754 -611 2670 -311 251 82 434 186 553 313 120 127 154 226 145 416 -22 422 -191 822 -471 1114 -100 104 -150 121 -233 80z"/>
                                </g>
                            </svg>
                        </div>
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
