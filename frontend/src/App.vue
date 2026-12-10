<script setup>
import { onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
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
  <RouterView/>
</template>

<style scoped>


</style>
