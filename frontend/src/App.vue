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


</style>
