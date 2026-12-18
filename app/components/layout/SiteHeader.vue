<script setup lang="ts">
import logo from '../../assets/images/logo.png'
</script>

<template>
  <header class="mx-auto w-full max-w-content py-control-block">
    <NuxtLink to="/" aria-label="Rick and Morty home" class="logo-link relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-action">
      <img :src="logo" alt="" width="116" height="36" class="absolute top-[-18px] left-[-6px] max-w-none">
    </NuxtLink>
  </header>
</template>

<style scoped>
.logo-link {
  width: 116px;
  height: 36px;
}
</style>
