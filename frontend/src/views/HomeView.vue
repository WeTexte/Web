<script setup>
import Header from '../components/Header.vue'
import { initHeader } from '../assets/js/header.js'
onMounted(() => {
  initHeader()
})
</script>

<template>
  <main>
    <p>test</p>
  </main>
</template>
