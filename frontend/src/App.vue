<script setup>
import { onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'

onMounted(() => {
  initHeader()
})
</script>

<template>
  <RouterView/>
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
